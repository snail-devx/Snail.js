# snail.core — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本：2.0.36 · 纯 TypeScript · 无视图框架依赖 · MIT

## 1. 包定位与适用边界

- **是什么**：`snail` 系列的核心基础包，提供与 UI 框架无关的数据类型扩展、校验 / 校正、作用域生命周期、事件 / 钩子 / 定时器 / 唯一键、HTTP 客户端、服务器地址、URL、脚本动态加载与资源版本管理。
- **适用**：任意 TypeScript / JavaScript 项目（Vue、React、Node 等），作为 `snail.vue` / `snail.view` 等包的底层依赖，也可独立使用。
- **不适用**：需要现成 UI 组件或视图渲染的项目（应使用 `snail.vue`）。`web` 模块中的 `useNavigator` 与 `useScript` 依赖浏览器全局对象（`window`、`location`），`useHttp` 依赖 `fetch` / `Headers` / `AbortController`；`base` 与 `common` 模块不依赖 DOM，可在 Node 中使用。

## 2. 在三方项目中使用（必须遵守）

### 2.1 安装与导入

显式安装本包 `snail.core`（无运行时依赖）；项目初始化（含 `IScope` 销毁管理）见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。

**只从包名导入，禁止 deep import `snail.core/src/...` 或 `snail.core/dist/...`**：

```ts
import { useScope, useEvent, useHttp, useVersion, isNullish, correctDate } from "snail.core";
```

`src/index.ts` 是唯一对外出口（`export * from "./base"`、`"./common"`、`"./web"`），全部为具名导出，没有默认导出，也没有 `app.use()` 这类全局安装 API。所有函数与类型均为一级挂载，例如 `isNull`、`isDate`、`IEventManager`、`IScope`。

### 2.2 作用域（IScope）是贯穿全包的核心约定

- 多数 `useXXX` / `mountScope` 返回「管理器 & [IScope](docs/common/scope.md#iscope)」，支持 `destroy()` 与 `onDestroy(fn)`；创建时传 `{ global: true }` 标记为全局作用域（应在程序全生命周期存在，不随意销毁）。
- `global` / `destroyed` 为只读属性；`onDestroy` 在已销毁时立即执行回调。
- 组件 / 框架集成：用 [onMountScope](docs/common/scope.md#onmountscope) 监听所有新挂载的作用域，在框架卸载钩子中统一 `destroy()`（`snail.vue` 即通过它对接 `onScopeDispose`）；初始化接入代码见 [docs/README.md](docs/README.md#依赖安装与环境初始化)。
- [useScopes](docs/common/scope.md#usescopes) 管理子作用域组，父销毁时级联销毁子；[useAsyncScope](docs/common/scope.md#useasyncscope) 给 Promise 挂作用域并在 `finally` 自动销毁（**`destroy()` 不取消底层异步任务**）；[useScopeCtrl](docs/common/scope.md#usescopectrl) 做同 key 复用 / 异 key 抢占的并发控制。

### 2.3 主要能力入口

| 分类 | 入口 | 说明 |
| --- | --- | --- |
| base | `is*` / `must*` / `correct*` / `format*` / `parse*` / `run` / `runAsync` / `debounce` / `throttle` / `polling` 等 | 基础类型判断、校验、校正与格式化，详见 `docs/base/` |
| common | `useEvent` / `event` | 隔离或全局事件总线，默认异步触发，`sender.stopPropagation()` 中断后续句柄 |
| common | `useHook` | 按编码注册与执行钩子，支持顺序 / 数量选举与返回 `false` 中断 |
| common | `useKey` / `newId` | 对象到唯一 key 的缓存映射，支持自定义 `idFunc` |
| common | `useTimer` | 与 `IScope` 绑定的 `onTimeout` / `onInterval`，销毁时自动清理 |
| common | `useScope` / `mountScope` / `useScopes` / `useAsyncScope` / `useScopeCtrl` / `checkScope` / `isScope` | 作用域生命周期管理 |
| web | `useHttp` / `useHttpByServer` / `configHttp` / `configHttpIntercept` | 基于 `fetch` 的 HTTP 客户端与请求 / 响应拦截器 |
| web | `useServer` / `server` | 按 `code` 管理 `web` / `api` / `socket` 地址，默认 `api` |
| web | `useScript` / `script` / `configScript` | 动态加载 AMD / UMD / IIFE 脚本，支持 `#锚点` 钻取导出 |
| web | `url` | URL 判断、格式化、解析与 origin 提取 |
| web | `useVersion` / `version` / `configVersion` | URL 版本查询参数与单文件固定版本（方法名 `formart`） |

### 2.4 类型与默认值

- 所有接口与配置类型均随包导出，命名规律为 `I*Manager` / `*Options` / `*Result` / `*Handle` 等（如 `IScope`、`HttpOptions`、`ScriptFile`、`RunResult`、`AsyncResult`）。
- **写调用代码前先查对应 `docs/<分类>/<文件>.md` 与源码注释**，以默认值与生效条件为准，不要凭经验猜方法名、参数单位或枚举值。尤其注意：
  - `polling` 的 `interval` / `timeout` 单位为**秒**，`useTimer` 的 `timeout` 单位为**毫秒**；
  - `version.formart` 源码拼写为 `formart`（非 `format`）；
  - `getLastDayInMonth` 的 `month` 从 `1` 开始；
  - `HttpOptions.contentType` 类型注释写 `application/json;charset=utf-8`，实现兜底为 `application/json`；
  - `VersionOptions.query` 类型注释写 `_sv`，实现兜底为 `_snv`。

### 2.5 禁止事项

- 禁止 deep import `snail.core/src/...`；只从 `snail.core` 导入。
- 禁止把已废弃的 `useKeyScope` 用于新代码，应使用 `useScopeCtrl`。
- 禁止指望 `useAsyncScope(task).destroy()` 取消底层 Promise；它只触发作用域清理回调。
- 禁止在 `useScript` 加载的脚本中使用 CMD `require` 或 ES `import()`；均不支持。
- 禁止把 `web/utils` 中的内部助手（如 `HTTP_CONFIG`、`checkInterceptor`、`buildScriptByUrl`、`DEFAULT_VERSION`）当作公开 API 使用，它们未从 `src/index.ts` 导出。

## 3. 维护本包源码时

- 目录：`src/base`、`src/common`、`src/web` 下 `components/*.ts` 为实现，`models/*-model.ts` 为类型定义，`utils/` 为内部助手。
- **`src/index.ts` 及三个模块 `index.ts` 是导出真相源**：新增公开 API 必须在对应 `index.ts` 中 `export *`，并同步文档；未导出的目录（`thread`、`common/queue`、`common/storage`、`web/utils`）不写文档。
- 构建（在包目录执行）：`pnpm build` 生成 `dist/index.js`，`pnpm types` 生成 `dist/_types`。
- 根级随包分发文件由仓库根目录 `scripts/release.js` 的 `DEFAULT_FILES` 控制；`docs/` 目录由脚本递归全量复制（仅用 Node 原生 API，不调用系统命令），新增文档无需额外登记。
- **文档范围原则**：只为明确从 `src/index.ts` 导出的公开函数、接口、类型写文档；因 `export *` 顺带出现在类型产物中但仅被 `src/` 内部消费的实现符号不写入 `docs/`、`llms.txt` 或本文件使用说明。
- **章节组织原则**：同一份 md 按类别收拢到平级一级章节：**方法统一放入 `# 方法`、以 `## <name>` 区分**，常量放 `# 常量`、以 `## <name>` 区分，**接口与类型定义放 `# 类型定义`、以 `## <TypeName>` 区分**；共用示例与常见错误作为平级 `# 示例` / `# 常见错误`，建议顺序为 `# 方法` → `# 常量` → `# 类型定义` → `# 示例` → `# 常见错误`（无对应内容的章节不建空占位）。类别容器平级、成员统一二级标题，锚点不随层级变化；类型章节统一采用 `ts` 代码块 + JSDoc 声明块，直接给出 `export interface` / `export type` 源码声明与 `/** ... */` 注释（含顶部说明、逐字段 / 方法 `@param` / `@returns` / `@remarks` / `@typeParam` 等标签）；**表格仅用于 `snail.vue` 组件的属性 / 事件 / 插槽，不用于 `# 类型定义`**；代码块后只保留源码注释未覆盖的实现差异与交叉引用，不重复罗列字段；无成员的联合 / 别名 / 空接口也以 `export type` / `export interface` 声明块呈现。类型成员 JSDoc **只写增量**：签名已承载参数名、参数类型与返回类型，不得再用 `@param <name> <同义中文>` 复述签名（如 `@param request 请求对象`、`@param url url地址`），也不写空的 `@param` / `@returns`；只保留签名读不出来的信息——默认值与单位、特殊取值与含义、数据来源、约束与副作用、报错条件、返回值需区分的多种情况，以及「返回自身 / 返回传入对象 / 返回可销毁作用域」这类返回语义；提及参数时一律以签名中的参数名为准（源码 JSDoc 与签名参数名不一致时以签名为准，如 `IEventManager.on` 的 `handle` 而非注释里的 `handler`）。类型级说明与声明块顶部注释重复时只保留一处，源码 JSDoc 中的取值列表、场景举例等增量内容须保留。**可调用主体章节同样不得逐条复述已归入 `# 类型定义` 的成员职责**，统一改为「实例方法见 [TypeName](#typename) + 实现差异」的写法；**也不得逐条复述 `# 类型定义` 中已有 Options 类型的字段**（如 `options.origin` / `options.global`，以及 `config*` 里的「仅接受 xx / yy 两键」），统一改为「`options`：见 [XxxOptions](#xxxoptions) 与 [ScopeOptions](./scope.md#scopeoptions)」并只保留实现增量（默认值与注释冲突、清洗规则、冻结时机、优先级、报错条件）；默认值或优先级若仅写在主体章节，须先收敛进对应 Options 类型声明块再删除主体复述。
- **文档生成方式**：所有文档均由 AI 直接阅读源码注释撰写，**不维护任何文档生成脚本，也不得使用脚本批量产出样板代码**。必须做到：(1) 阅读函数顶部 JSDoc、接口与类型字段注释，提炼核心用途、解决什么问题、注意事项，而非照抄一句摘要或留 `<!-- TODO -->` 占位；(2) 涉及交叉类型、`Pick<>` / `Omit<>` 或引用的外部类型时，钻取到原始定义读取逐条注释，写明用途、默认值、枚举含义与生效条件；(3) 核实示例与源码实现一致（含方法拼写、参数单位与默认值），注释与实现冲突时以实现为准并在文档中说明。

## 4. 文档入口

- 机器可读索引：`llms.txt`（按 `base` / `common` / `web` 分类列出 24 份模块文档，随包发布）
- 模块级文档：`docs/<分类>/<模块>.md`，每个文件对应源码目录中的一组实现与类型，每个公开函数 / 常量一个 `#` 一级章节，相关接口与类型统一归入该文档的 `# 类型定义` 章节
- 文档总索引：`docs/README.md`（与 `docs/ai-usage.md` 平级）
- 任务式使用指南：`docs/ai-usage.md`
- 人类文档：包内 `README.md`（基础简介与功能目录）
