# 方法

## useHttp

**核心用途**：创建独立的 HTTP 客户端实例（基于 `fetch`），支持默认配置、请求 / 响应拦截器与作用域销毁。

**解决什么问题**：把 `origin`、默认请求头、拦截器链和实例生命周期封装到同一个对象；同 key 拦截器优先级为「全局配置 → 全局拦截器 → 实例拦截器」，并在 `data == undefined` 时自动省略 `content-type`，避免 GET 请求触发 CORS 预检。

```ts
function useHttp(
    options?: Partial<HttpOptions> & Pick<ScopeOptions, "global">
): IHttpClient & IScope
```

- `options`：见 [HttpOptions](#httpoptions) 与 [ScopeOptions](../common/scope.md#scopeoptions)。
- 返回：`IHttpClient & IScope`，`Object.freeze` 冻结；销毁时清空实例级拦截器。
- 实例方法见 [IHttpClient](#ihttpclient)；`get` / `post` 内部转为 `send({ url, method: "GET" | "POST", data })`。
- 响应解析规则：`text/event-stream` 直接返回 `Response` 对象；`application/json` 调 `hr.json()`；`text/*` 与 `application/javascript` 调 `hr.text()`；其他类型返回 `hr.body`（`ReadableStream`）。
- 请求体序列化：`content-type` 含 `application/json` 时 `JSON.stringify`；含 `application/x-www-form-urlencoded` 时序列化为表单字符串（过滤 `$$hashkey`、支持数组与对象递归）；其余原样传给 `fetch`。
- **注意**：非 2xx 响应 reject 为 `HttpError`（`type: "response"`）。

## useHttpByServer

**核心用途**：基于 [server](./server.md#server) 中注册的服务器地址创建 HTTP 客户端。

```ts
function useHttpByServer(
    code: string,
    type: keyof ServerOptions = "api",
    options?: Omit<Partial<HttpOptions>, "origin">
): IHttpClient & IScope
```

- `code`：服务器编码；通过 `server.get(code)` 查找配置，未注册时得到 `{}`，`origin` 为 `undefined`。
- `type`：服务器地址类型，默认 `"api"`；可选键见 [ServerOptions](./server.md#serveroptions)。
- `options`：见 [HttpOptions](#httpoptions)（不含 `origin`），最终由内部 `useHttp({ ...options, origin })` 构造。

## configHttp

**核心用途**：设置全局 HTTP 默认配置。

```ts
function configHttp(options: Partial<HttpOptions>): void
```

- `options`：见 [HttpOptions](#httpoptions)；经 `checkHttpOptions` 清洗后 `Object.assign` 到全局 `HTTP_CONFIG`。
- **注意**：影响之后创建的所有 [useHttp](#usehttp) 实例；已创建实例在构造时已冻结配置，不受后续修改影响。

## configHttpIntercept

**核心用途**：注册全局 HTTP 拦截器，并返回可注销的作用域。

```ts
function configHttpIntercept(interceptor: HttpInterceptor): IScope
```

- `interceptor`：见 [HttpInterceptor](#httpinterceptor)；`match` 必须为非空字符串或正则，否则抛错。
- 返回：全局作用域（`global: true`），调用 `destroy()` 会从全局拦截器数组中移除该拦截器。
- **注意**：拦截器执行顺序为全局拦截器先于实例拦截器；`request` 返回 Promise 或 `false` 会中断实际 HTTP 请求，返回 `false` 时 reject 的 `HttpError` 为 `{ type: "interceptor", status: -200, message: "request intercepted with false", ... }`。

# 类型定义

## IHttpClient

```ts
/**
 * HTTP 客户端接口，负责 http 请求发送和结果响应解析，由 [useHttp](#usehttp) / [useHttpByServer](#usehttpbyserver) 实现。
 */
export interface IHttpClient {
    /**
     * 配置客户端 HTTP 拦截器
     * 返回客户端自身，方便链式调用
     */
    intercept(interceptor: HttpInterceptor): IHttpClient;
    /**
     * 发送 HTTP 请求
     * @returns 请求结果，基于响应 content-type 做转换
     */
    send<T>(request: HttpRequest): Promise<T>;
    /**
     * 发送 HTTP.GET 请求
     * @returns 请求结果，基于响应 content-type 做转换
     */
    get<T>(url: string): Promise<T>;
    /**
     * 发送 HTTP.POST 请求
     * @returns 请求结果，基于响应 content-type 做转换
     */
    post<T, Data>(url: string, data?: Data): Promise<T>;
}
```

## HttpOptions

```ts
/**
 * HTTP 客户端配置选项，如配置默认的 header。
 */
export type HttpOptions = {
    /**
     * 默认服务器地址
     * - 请求 `origin` 优先级：`request.origin` → 实例 `options.origin` → 全局 `HTTP_CONFIG.origin`
     * - 三者都未配置时，`request.url` 必须是完整站点地址
     */
    origin: string;
    /**
     * 默认 `content-type`；实现兜底为 `"application/json"`（类型注释写 `application/json;charset=utf-8`，以实现为准）
     */
    contentType: string;
    /**
     * 默认 `accept`；实现兜底为 `"application/json, text/plain, */*"`
     */
    accept: string;
};
```

## HttpInterceptor

```ts
/**
 * HTTP 请求拦截器。
 */
export type HttpInterceptor = {
    /**
     * 拦截规则，匹配请求url
     * - string时固定等值匹配，不区分大小写
     * - 正则表达式匹配，外部定制度较高，推荐
     */
    match: RegExp | string;
    /**
     * 进行 HTTP 请求时调用
     * @returns 基于返回结果判断是否需要继续往下执行
     * - boolean值时：===false 中断执行，并触发reject
     * - promise时，中断http请求，此promise将作为回调结果；如从缓存直取数据
     * - 其他值，继续执行；不做任何处理
     */
    request(request: HttpRequest): boolean | Promise<any>;
    /**
     * HTTP 请求成功后调用
     * @param data 请求结果，基于响应 content-type 做转换
     * @returns 响应结果；取值可选
     * - any时，作为http请求响应结果数据
     * - Promise时，等待执行完成，内部修改是返回给调用方成功还是失败，并给出具体值
     */
    resolve(data: any, response: HttpResponse<any>, request: HttpRequest): any | Promise<any>;
    /**
     * HTTP 请求失败后调用
     * @returns 可选返回值如下：
     * - any时，作为http请求失败原因
     * - Promise时，等待执行完成，内部修改是返回给调用方成功还是失败，并给出具体值
     */
    reject(reason: any, response: HttpResponse<any>, request: HttpRequest): any | Promise<any>;
};
```

- 实现细节：match 字符串转小写写入原对象、正则每次重置 lastIndex；注册时 checkInterceptor 冻结对象并忽略非函数回调。

## HttpRequest

```ts
/**
 * HTTP 请求描述对象，描述请求 url 地址、header 等信息。
 */
export type HttpRequest = {
    /**
     * 请求 url 地址
     */
    url: string;
    /**
     * 请求 Method 值，默认 `GET`
     */
    method: "GET" | "POST" | "PUT" | "DELETE" | "HEAD" | "OPTIONS" | "PATCH";
    /**
     * 请求发送数据
     * - 仅 post 时生效
     */
    data?: any;
    /**
     * 当前 url 请求服务器地址；不指定时取 [HttpOptions](#httpoptions) 的 `origin`
     */
    origin?: string;
    /**
     * 请求头
     */
    headers?: { [keyof in string]: string };
    /**
     * 超时时间；单位ms
     * - 默认60000（1分钟）
     * - 为0时不设置超时时间
     */
    timeout?: number;
    /**
     * 是否保持练级
     */
    keepalive?: boolean;
    /**
     * 是否禁用默认Headers
     * - true时，仅发送`headers`中的请求头
     * - false时，将合并全局和http实例配置的请求头
     */
    defaultHeadersDisabled?: boolean;
};
```

- 实现差异：data 在 data != undefined 且 method 允许 body 时就会写入 fetch 的 body（类型注释称仅 POST 生效）；headers 中已存在的键不会被默认值覆盖。
- timeout 默认 60000（1 分钟），0 表示不超时；超时 reject HttpError（type: "response", message: "request is timeout"）。
- keepalive 为 true 时传 fetch 的 keepalive 并附加 connection: keep-alive 请求头。

## HttpResponse

```ts
/**
 * HTTP 响应结果对象。
 */
export type HttpResponse<T> = {
    /**
     * 请求响应结果数据
     * - 基于body和header分析出来的数据
     */
    data?: T;
    /**
     * 响应状态码
     */
    status: number;
    /**
     * 请求响应内容
     */
    body?: ReadableStream;
    /**
     * 响应头
     */
    headers?: Headers;
};
```

## HttpError

```ts
/**
 * HTTP 错误对象，作为 `send` / `get` / `post` 失败时的 reject 原因。
 */
export type HttpError = {
    /**
     * 错误类型
     */
    type: "interceptor" | "send" | "response";
    /**
     * 响应状态码
     */
    status: number;
    /**
     * 错误消息
     */
    message: string;
    /**
     * 错误异常
     */
    ex?: Error;
    /**
     * HTTP请求对象
     */
    request: HttpRequest;
};
```

- type 含义："interceptor" 拦截器中断、"send" 请求格式化失败、"response" fetch 失败或状态码非 ok；失败时 status 通常为 -200，响应非 ok 时为真实状态码。

# 示例

```ts
import { useHttp, configHttp, configHttpIntercept } from "snail.core";

configHttp({ origin: "https://api.example.com" });
const auth = configHttpIntercept({
    match: /\/api\//,
    request(req) {
        req.headers = { ...req.headers, Authorization: "Bearer token" };
    }
});

const http = useHttp();
const user = await http.get<{ id: number }>("/api/user/1");
await http.post("/api/user", { name: "Tom" });
http.intercept({
    match: "/api/health",
    request: () => Promise.resolve({ ok: true }) // 命中缓存，跳过真实请求
});
auth.destroy(); // 注销全局拦截器
http.destroy(); // 清空实例拦截器
```

# 常见错误

- `request.url` 传相对路径且未配置任何 `origin`，导致 `new URL(request.url)` 抛错并 reject `type: "send"` 的 `HttpError`。
- 期望 `content-type` 默认带 `charset=utf-8`；实现兜底为 `application/json`，需要字符集请在 `configHttp` 或 `request.headers` 显式指定。
- GET 请求设置了 `request.data` 导致自动附加 `content-type: application/json` 并触发 CORS 预检；不带 `data` 时实现会主动删除该默认头。
- 拦截器 `request` 返回 `true` 或其他真值期望拦截请求；只有 `false` 与 Promise 会中断实际请求。
- 期望 `useHttp` 的 `send` reject 被捕获为常规 `Error`；失败原因是 `HttpError` 结构，需读取 `type` / `message` / `status`。
