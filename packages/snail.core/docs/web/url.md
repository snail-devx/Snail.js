# 方法

## url

**核心用途**：URL 地址判断、格式化、解析与 origin 提取工具集（单例对象）。

**解决什么问题**：统一处理 Windows 反斜杠、连续斜杠、末尾斜杠、站点 URL 与查询参数 / 锚点拆分，供 [version](./version.md#version)、[script](./script.md#script) 等模块复用。源码注释注明「目前仅提供静态方法」，且 `useUrl()` 为内部未导出函数，外部直接使用 `url` 单例。

```ts
const url: IUrlManager = useUrl();
```

- 返回对象被 `Object.freeze` 冻结，包含 5 个方法，见 [IUrlManager](#iurlmanager)。
- 无作用域（`IScope`），无需销毁。

## isSite

**核心用途**：判断是否为带协议头的完整站点 URL。

```ts
function isSite(url: string): boolean
```

- 规则：`/^[a-zA-z]+:\/\/[^\s]+$/` 且非空字符串；如 `http://www.baidu.com/xxxxxx`。
- **注意**：当前用正则匹配，源码注释提及后续若不准会改用 `new URL`；例如 `a://b` 也会判为站点 URL。

## isAbsolute

**核心用途**：判断是否为以 `/` 开头的绝对路径 URL。

```ts
function isAbsolute(url: string): boolean
```

- 规则：先把 `\` 替换为 `/`，再判断首字符是否为 `/`；空或非字符串返回 `false`。

## format

**核心用途**：规范化 URL 字符串。

```ts
function format(url: string): string | undefined
```

- 处理顺序：
  1. 空 / 非字符串返回 `undefined`；
  2. 若为站点 URL，先用 `new URL(url)` 拆出 `origin` 与 `pathname + search + hash`；
  3. `\` 替换为 `/`、连续 `/` 合并为单个 `/`、去掉末尾所有 `/`；
  4. 若有 `origin`，拼回 `${origin}${url}`。
- **注意**：仅有查询参数或锚点时（如 `?a=1`），`format` 会返回 `"?a=1"`（首字符非空）；结果不会补前导 `/`。

## parse

**核心用途**：把 URL 拆分为文件地址、查询串、查询参数字典与锚点。

```ts
function parse(url: string): UrlParseResult | undefined
```

- 先按 `?` 拆出 `file` 与 `query`，再按 `#` 拆出 `hash`；无 `?` 时直接从 `file` 拆 `#`。
- `file` 再经 [format](#format) 规范化（无效时保留原 `file`）。
- `queryMap` 为 `new URLSearchParams(query)`；`query` 与 `hash` 均不含 `?` / `#`。
- 空 / 非字符串返回 `undefined`。

## getOrigin

**核心用途**：获取服务器地址的 origin（协议 + 域名 + 端口）。

```ts
function getOrigin(server: string): string | undefined
```

- 内部 `new URL(server)` 后返回 `url.origin`；解析抛错时输出 `console.error(\`getOrigin[${server}] throw an exception:${ex.message}\`)` 并返回 `undefined`。
- **注意**：传入相对路径（如 `/api`）会解析失败；须传完整站点地址。

# 类型定义

## IUrlManager

```ts
/**
 * URL 管理器接口，目前仅提供静态方法。
 */
export interface IUrlManager {
    /**
     * 是否是站点url；如:http://www.baidu.com/xxxxxx
     */
    isSite(url: string): boolean;
    /**
     * 是否是绝对路径url地址；以“/”开头
     */
    isAbsolute(url: string): boolean;
    /**
     * 格式化url
     * - “\”换成“/”
     * - 连续“/”换成"/""
     * - 去掉末尾的“/”
     * @returns 格式化好的url地址；无效url（空、非string）返回undefined
     */
    format(url: string): string | undefined;
    /**
     * 转换url
     * @returns 转换结果值，若url无效，则返回undefined
     */
    parse(url: string): UrlParseResult | undefined;
    /**
     * 获取url源：返回 协议://域名：端口
     * @returns 格式化好的服务器地址：无效则返回undefined
     */
    getOrigin(server: string): string | undefined;
}
```

## UrlParseResult

```ts
/**
 * URL 解析结果类型，由 [parse](#parse) 返回。
 */
export type UrlParseResult = {
    /**
     * 文件地址
     */
    file: string;
    /**
     * 查询字符串；不带"?"
     */
    query?: string;
    /**
     * 查询参数字典；key为查询参数，value为参数值
     */
    queryMap: URLSearchParams;
    /**
     * 锚点字符串：不带“#”
     */
    hash?: string;
};
```

# 示例

```ts
import { url } from "snail.core";

url.isSite("https://cdn.example.com/a.js");   // true
url.isAbsolute("/assets/app.js");             // true
url.format("C:\\assets\\\\app.js\\");          // "C:/assets/app.js"
url.parse("https://cdn.example.com/a.js?v=2#top");
// { file: "https://cdn.example.com/a.js", query: "v=2",
//   queryMap: URLSearchParams { "v" => "2" }, hash: "top" }
url.getOrigin("https://cdn.example.com/a.js"); // "https://cdn.example.com"
```

# 常见错误

- 把 `url.getOrigin("/api")` 传相对路径期望得到当前站点 origin；`new URL` 会抛错并返回 `undefined`，应先拼接 `location.origin` 或使用 `new URL("/api", location.origin).origin`。
- 期望 `format("/assets//app.js/")` 保留末尾斜杠或前导双斜杠；均会被规范化。
- 误以为 `parse().queryMap` 是普通对象；它是 `URLSearchParams`，取值需用 `.get(key)` 而非 `queryMap[key]`。

