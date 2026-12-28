# 方法

## useServer

**核心用途**：创建服务器地址管理器，按 `code` 注册与查询多类型服务器地址（`web` / `api` / `socket`）。

**解决什么问题**：把环境相关的服务地址集中管理，并支持新建隔离作用域，与全局 [server](#server) 配置互不干扰；[useHttpByServer](./http.md#usehttpbyserver) 即基于本管理器获取 `origin`。

```ts
function useServer(options?: Pick<ScopeOptions, "global">): IServerManager & IScope
```

- `options`：见 [ScopeOptions](../common/scope.md#scopeoptions)。
- 返回：`IServerManager & IScope`，`type` 为 `"IServerManager"`，`Object.freeze` 冻结；销毁时清空所有已注册服务器。
- 实例方法见 [IServerManager](#iservermanager)。实现差异：`register` 对配置做 `Object.freeze({ ...server })` 快照，要求 `code` 为非空字符串、`server` 为对象（`mustString(code, "code")` 清洗首尾空白）；`remove` **不检查管理器是否已销毁**。

## server

**核心用途**：全局服务器管理器，等价于 `useServer({ global: true })`。

```ts
const server: IServerManager = useServer({ global: true });
```

# 类型定义

## IServerManager

```ts
/**
 * 服务器地址管理器接口。
 */
export interface IServerManager {
    /**
     * 注册全局服务器配置
     * @param code 服务器编码；若已存在，则覆盖
     * 返回管理器自身，方便链式调用
     */
    register(code: string, server: ServerOptions): IServerManager;
    /**
     * 移除全局服务器配置
     * 返回管理器自身，方便链式调用
     */
    remove(code: string): IServerManager;
    /**
     * 判断全局服务器配置是否存在
     */
    has(code: string): boolean;
    /**
     * 获取全局服务器配置；不存在返回 `undefined`
     */
    get(code: string): ServerOptions | undefined;
    /**
     * 获取全局服务器配置的服务器地址
     * @param code 服务器编码；若code对应服务器不存在报错
     * @param type 类型值，不传入则走默认的"DEFAULT_ServerType"；不存在报错
     */
    getUrl(code: string, type?: keyof (ServerOptions)): string;
}
```

- getUrl 的 type 不传时走默认 "api"。

## ServerOptions

```ts
/**
 * 服务器配置选项。
 */
export type ServerOptions = {
    /**
     * web服务器地址；用于进行html、js、css文件加载
     */
    web?: string;
    /**
     * api请求地址：用于进行api请求，完成api逻辑
     */
    api?: string;
    /**
     * socket通信地址
     */
    socket?: string;
};
```

# 示例

```ts
import { server, useServer, useHttpByServer } from "snail.core";

server.register("main", {
    web: "https://cdn.example.com",
    api: "https://api.example.com",
    socket: "wss://ws.example.com"
});

server.getUrl("main");         // "https://api.example.com"
server.getUrl("main", "web");  // "https://cdn.example.com"

const http = useHttpByServer("main", "api");

const isolated = useServer();
isolated.register("main", { api: "https://sandbox.example.com" });
isolated.getUrl("main");       // "https://sandbox.example.com"
```

# 常见错误

- 调用 `getUrl(code)` 但未注册对应 `type`（默认 `"api"`）地址，会抛 `the server[${code}] has not this type[${type}] server address`。
- 对未注册的 `code` 调用 `getUrl`，会抛 `the server[${code}] is not registered`；应先用 `has` / `get` 判断。
- 期望修改 `register` 时传入的原对象即可改变已注册配置；内部做了 `{ ...server }` 浅拷贝并冻结，需重新 `register` 覆盖。
- 以为全局 `server` 与 `useServer()` 实例共享配置；二者作用域隔离，除非显式从全局读取再注册。

