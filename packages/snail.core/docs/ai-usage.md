# snail.core AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，纯 TypeScript，无视图框架依赖。

## 1. 安装与导入

本包无运行时依赖；项目初始化（含 `IScope` 销毁管理）见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import { useScope, useEvent, useHttp, runAsync, correctDate } from "snail.core";
```

- 全部为具名导出，**无默认导出、无全局安装 API**。
- 禁止 deep import `snail.core/src/...` 或 `snail.core/dist/...`。
- 类型定义随包发布在 `dist/index.d.ts`；公开符号共 141 个（含类型），入口见 [文档总索引](README.md) 与 `llms.txt`。

## 2. 按任务选择入口

### 2.1 资源生命周期与销毁

所有 `useXXX` 管理器大多返回「管理器 & `IScope`」，用 `destroy()` 清理、`onDestroy(fn)` 注册回调（详见 [common/scope.md](common/scope.md)）：

```ts
import { useScope, useScopes, useAsyncScope, useScopeCtrl, onMountScope } from "snail.core";

const scope = useScope();
scope.onDestroy(() => console.log("cleanup"));
scope.destroy();

const group = useScopes();
group.get();           // 创建并托管子作用域
group.destroy();       // 级联销毁子作用域

const task = useAsyncScope(fetch("/api").then(r => r.json()));
await task;            // 完成后 task.destroyed === true

// 框架集成：监听后续挂载的所有作用域
onMountScope(s => frameworkOnDispose(() => s.destroy()));
```

- `global: true` 表示全局作用域，应随程序全生命周期存在，不要随意销毁。
- `useKeyScope` 已废弃，并发 / 节流控制改用 `useScopeCtrl().run(key, () => useAsyncScope(...))`。
- `useAsyncScope(task).destroy()` **不会取消底层 Promise**，只触发清理回调。

### 2.2 事件与钩子

```ts
import { useEvent, useHook } from "snail.core";

const bus = useEvent();
bus.on("login", (user, sender) => console.log(sender.id, user));
bus.trigger("login", { name: "Tom" }, true); // 第三个参数 true 才同步触发
bus.destroy();

type Hooks = "beforeSubmit";
const hooks = useHook<Hooks>();
hooks.register("beforeSubmit", async () => false); // 返回 false 中断后续钩子
const r = await hooks.runHookAsync("beforeSubmit", { mode: "all", order: "asc" });
```

- `useEvent` 默认异步触发（`setTimeout`）；`sender.stopPropagation()` 中断当前事件剩余句柄。
- `useHook` 的异步钩子必须用 `runHookAsync`，`runHook` 不会 `await`。
- `register` 返回独立 `IScope`，可只注销本次注册；`remove(code)` 移除某编码全部钩子。

### 2.3 定时器与唯一键

```ts
import { useTimer, useKey } from "snail.core";

const timer = useTimer();
const t = timer.onTimeout(() => console.log("done"), 1000);
t.destroy(); // 提前取消
timer.onInterval(() => console.log("tick"), 500);
timer.destroy(); // 清理全部

const keys = useKey<{ id: number }>({ idFunc: item => `item-${item.id}` });
keys.getKey({ id: 1 }); // 以对象引用为缓存键，未传 idFunc 时自动生成 32 位 id
```

### 2.4 基础工具

```ts
import { run, runAsync, polling, correctDate, formatDate, parseDate, defer, wait } from "snail.core";

const r = run(() => JSON.parse("bad")); // { success: false, ex, reason }
const r2 = await runAsync(async () => 42); // { success: true, data: 42 }

const task = polling(() => fetch("/status").then(r => r.json()),
    data => data?.done === true, 1, 30); // interval / timeout 单位：秒
task.stop();

const start = parseDate("2025-12", "min"); // 2025-12-01 00:00:00
formatDate(start);                         // "2025-12-01"
correctDate(new Date("bad"), new Date());  // 回退新日期
```

- `isFalsey` 会把字符串 `"0"` 判为假值，但不把 `[]` / `{}` 判为假值。
- `isNumber` 不排除 `NaN`，需排除时用 `isNumberNotNaN` 或 `correctNumber`。
- `isStringNotEmpty("   ")` 返回 `true`，判空用户内容前先 `correctString(str, "", true)`。
- `wait` 永不 reject，失败转为 `success: false` 的 `RunResult`。

### 2.5 HTTP、服务器与版本

```ts
import { server, useHttpByServer, configHttp, configHttpIntercept, version, configVersion } from "snail.core";

server.register("main", { api: "https://api.example.com", web: "https://cdn.example.com" });
configHttp({ origin: server.getUrl("main") });
const auth = configHttpIntercept({
    match: /\/api\//,
    request(req) { req.headers = { ...req.headers, Authorization: "Bearer token" }; }
});
const http = useHttpByServer("main", "api");
const data = await http.get<{ id: number }>("/user/1");
auth.destroy();

configVersion({ query: "_v", version: "20261228" });
version.format("/app.js?a=1#top"); // "/app.js?a=1&_v=20261228#top"
```

- `HttpOptions.origin` 优先级：`request.origin` → 实例 `options.origin` → 全局配置；都未配置时 URL 必须完整。
- `request.timeout` 默认 `60000` ms，`0` 表示不超时；`method` 默认 `GET`。
- 拦截器 `request` 返回 `false` 或 Promise 才中断真实请求；失败 reject 为 `HttpError` 对象（`type` / `status` / `message` / `request`）。
- `IVersionManager.format` 追加版本参数；URL 已含版本参数时原样返回。

### 2.6 动态脚本与 URL

```ts
import { useScript, configScript, url } from "snail.core";

configScript({ origin: "https://cdn.example.com" });
const sm = useScript();
sm.register("utils", { exports: { sum: (a: number, b: number) => a + b } });
const sum = await sm.load<Function>("utils#sum");
const [a, b] = await sm.loads(["utils", "/vendor/lib.js"]);
sm.destroy();

const parsed = url.parse("https://cdn.example.com/a.js?v=2#top");
parsed.queryMap.get("v"); // "2"
```

- 支持 AMD / UMD / IIFE；**不支持 CMD `require` 与 ES `import()`**。
- 锚点单个 `#components.dialog` 返回钻取值，多个 `#a#b` 返回以锚点名为键的对象。
- 当前实例未注册脚本时会委派给全局 `script`；循环依赖会 reject `dead loop load script[...]`。
- `url.getOrigin` 只接受完整站点地址，传相对路径会返回 `undefined`。

## 3. 分类索引


| 分类   | 目录                   | 内容                                                                                                        |
| -------- | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| base   | [docs/base](base/)     | array, boolean, date, error, function, nullish, number, object, promise, regexp, stream, string, type-utils |
| common | [docs/common](common/) | event, hook, key, scope, timer                                                                              |
| web    | [docs/web](web/)       | http, navigator, script, server, url, version                                                               |

## 4. 常见错误与排查


| 现象                                              | 原因与排查                                                                                     |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 找不到 `xxx` 导出                                 | 仅从 `snail.core` 具名导入；`thread` / `common/queue` / `common/storage` / `web/utils` 未导出  |
| `polling` 等待时间过长                            | `interval` / `timeout` 单位为**秒**，`<=0` 的 interval 强制 2 秒，`<=0` 的 timeout 永不超时    |
| `useTimer` 延迟与预期不一致                       | `onTimeout` / `onInterval` 的 `timeout` 单位为**毫秒**                                         |
| `version.format` 报错                            | 方法名已更正为 `format`（旧版 `formart` 不再可用）；或管理器已销毁                              |
| `getLastDayInMonth` 结果错月                      | `month` 从 `1` 开始，不是 JS `Date` 的 `0-11`                                                  |
| `useNavigator` 在 Node 报错                       | 依赖 `window.navigator.userAgent`，仅浏览器可用；微信 UA 优先返回 `"wechat"`                   |
| `useScript` 加载模块失败                          | 检查是否用了 CMD `require` / ES `import()`，或存在循环依赖、重复注册同一 id                    |
| HTTP 请求 reject 且不是 Error                     | reject 原因是 `HttpError` 对象，检查 `type`（`interceptor` / `send` / `response`）与 `message` |
| `useScopes.add` / `useScopeCtrl.run` 抛 destroyed | 作用域已销毁，需重新创建管理器                                                                 |
| `run(...)` 未捕获异步异常                         | `run` 只捕获同步异常，改用 `runAsync` 或 `wait`                                                |

- 总索引：[docs/README.md](README.md)（与本文档平级，汇总 24 份模块文档与全部公开 API 的入口），机器可读索引见 `llms.txt`。
