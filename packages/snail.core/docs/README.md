# snail.core 文档总索引

> 纯 TypeScript 基础核心库（版本见 [package.json](../package.json) 的 `version`），无视图框架依赖；全部公开导出由 `src/index.ts` 统一出口，共 141 个符号（含类型）、24 份模块文档。

与 `docs/ai-usage.md` 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.core` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。本包无运行时依赖；安装本包后即可使用，全部为具名导出，无默认导出、无全局安装 API，统一通过 `import { ... } from "snail.core"` 使用。

### IScope 销毁管理（项目初始化）

多数 `useXXX` 管理器返回「管理器 & `IScope`」，需随宿主生命周期销毁。在项目初始化阶段、创建任何作用域之前，调用 [onMountScope](common/scope.md#onmountscope) 监听此后挂载的所有作用域，并绑定到框架卸载钩子自动销毁（`global: true` 的全局作用域除外）。Vue 项目参考 `snail.vue/src/snail.vue.ts`：

```ts
import { getCurrentScope, onScopeDispose } from "vue";
import { onMountScope } from "snail.core";

onMountScope(scope => {
    scope.global != true && getCurrentScope() && onScopeDispose(scope.destroy);
});
```

- `onMountScope` 只通知注册之后挂载的作用域，必须在业务代码创建作用域之前注册。
- 框架无关场景把 `getCurrentScope() && onScopeDispose(...)` 换成对应框架的卸载钩子；`global: true` 应随程序全生命周期存在，不自动销毁。

## 入口速查


| 需求                                             | 推荐入口                                                                   | 文档                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------- |
| 创建可销毁作用域、托管子作用域、异步任务生命周期 | `useScope` / `mountScope` / `useScopes` / `useAsyncScope` / `useScopeCtrl` | [common/scope.md](common/scope.md)              |
| 框架卸载时自动销毁作用域                         | `onMountScope`                                                             | [common/scope.md](common/scope.md#onmountscope) |
| 事件总线                                         | `useEvent` / `event`                                                       | [common/event.md](common/event.md)              |
| 可中断的插件钩子                                 | `useHook`                                                                  | [common/hook.md](common/hook.md)                |
| 对象唯一键缓存                                   | `useKey` / `newId`                                                         | [common/key.md](common/key.md)                  |
| 可清理定时器                                     | `useTimer`                                                                 | [common/timer.md](common/timer.md)              |
| 类型判断 / 校验 / 校正                           | `is*` / `must*` / `correct*`                                               | [base](base/) 下各分类文档                      |
| 日期与时间解析、格式化                           | `correctDate` / `formatDate` / `parseDate` / `isValidTime`                 | [base/date.md](base/date.md)                    |
| 同步 / 异步安全执行、防抖节流、轮询              | `run` / `runAsync` / `debounce` / `throttle` / `polling`                   | [base/function.md](base/function.md)            |
| Promise 与外部 resolve/reject                    | `isPromise` / `defer` / `delay` / `wait`                                   | [base/promise.md](base/promise.md)              |
| HTTP 请求与拦截器                                | `useHttp` / `useHttpByServer` / `configHttp` / `configHttpIntercept`       | [web/http.md](web/http.md)                      |
| 服务器地址管理                                   | `useServer` / `server`                                                     | [web/server.md](web/server.md)                  |
| 动态加载 JS 模块（含锚点钻取）                   | `useScript` / `script` / `configScript`                                    | [web/script.md](web/script.md)                  |
| URL 解析与格式化                                 | `url`                                                                      | [web/url.md](web/url.md)                        |
| 静态资源版本参数                                 | `useVersion` / `version` / `configVersion`                                 | [web/version.md](web/version.md)                |
| 设备 / 操作系统判断                              | `useNavigator`                                                             | [web/navigator.md](web/navigator.md)            |

## base（13 份）

基础类型扩展、校验、校正、格式化与异步工具，不依赖 DOM。

- [array](base/array.md): 数组判断、校正、取值、删除与移动
- [boolean](base/boolean.md): 布尔与假值判断（含 `"0"` 规则）
- [date](base/date.md): 日期 / 时间值校正、解析、格式化、有效性校验与 `DateFormat` / `TimeFormat` / `DateValue` / `TimeValue`
- [error](base/error.md): 异常消息提取、结果构造与条件抛错
- [function](base/function.md): 函数校验、异常安全执行、防抖、节流、轮询及 `RunResult`
- [nullish](base/nullish.md): `null` / `undefined` 判断与兜底
- [number](base/number.md): 数值校验、区间判断与格式化
- [object](base/object.md): 对象判断、提取、路径钻取与原型安全属性判断
- [promise](base/promise.md): Promise 判断、延迟对象、等待与 `FlatPromise` / `AsyncResult`
- [regexp](base/regexp.md): 正则判断与校正
- [stream](base/stream.md): 字节大小格式化
- [string](base/string.md): 字符串判断、校正、清理与补齐
- [type-utils](base/type-utils.md): `getType` 精确类型标识

## common（5 份）

与 UI 框架无关的通用管理器与作用域机制。

- [event](common/event.md): `useEvent` / `event` 及 `IEventManager` / `EventHandle` / `EventSender`
- [hook](common/hook.md): `useHook` 及 `IHookManager` / `HookFunction` / `HookFunctionReturn` / `HookRunOptions`
- [key](common/key.md): `newId` / `useKey` 及 `IKeyManager` / `KeyOptions`
- [scope](common/scope.md): `mountScope` / `onMountScope` / `useScope` / `useScopes` / `useAsyncScope` / `useKeyScope` / `checkScope` / `isScope` / `useScopeCtrl` 及全部作用域类型
- [timer](common/timer.md): `useTimer` 及 `ITimer`

## web（6 份）

网络与浏览器能力；`useNavigator` / `useScript` 依赖浏览器全局对象，`useHttp` 依赖 `fetch` / `Headers` / `AbortController`。

- [http](web/http.md): `useHttp` / `useHttpByServer` / `configHttp` / `configHttpIntercept` 及 HTTP 请求、响应、错误与拦截器类型
- [navigator](web/navigator.md): `useNavigator` 及 `INavigator`
- [script](web/script.md): `useScript` / `script` / `configScript` 及 `IScriptManager` / `ScriptOptions` / `ScriptFile` / `ScriptLoadOptions`
- [server](web/server.md): `useServer` / `server` 及 `IServerManager` / `ServerOptions`
- [url](web/url.md): `url` 及 `IUrlManager` / `UrlParseResult`
- [version](web/version.md): `useVersion` / `version` / `configVersion` 及 `IVersionManager` / `VersionOptions`

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的公开 API 写文档；`thread`、`common/queue`、`common/storage`、`web/utils` 未对外导出，不写文档，也禁止 deep import。
- 每个公开函数 / 常量在各文档中占独立 `#` 一级章节；接口与类型统一归入 `# 类型定义` 章节下以 `##` 区分，以带源码 JSDoc 原文的完整 `ts` 声明块呈现，共用示例与常见错误作为平级 `#` 章节。
- 文档由 AI 直接阅读源码注释撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
