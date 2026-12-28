Vue 应用创建、环境注入与动态挂载相关的根导出合并于此：`newApp()` 创建 app 并注入 `AppEnv`，`useApp()` 在后代组件中读取环境，`onAppCreated()` 监听 app 创建事件，`INJECTKEY_AppEnv` 是 `AppEnv` 的 Vue 注入键；`mount()` 将组件挂载到指定 DOM 节点，`mountByUrl()` 按 URL 加载并挂载组件或自定义挂载函数。关联类型见 [AppEnv](#appenv)、[AppType](#apptype)、[CommentMountFunction](#commentmountfunction)。

# 方法

## newApp

> 导入：`import { newApp } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/app-util.ts`

**核心用途**：创建 Vue app 实例并把校正后的 `AppEnv` 通过 `provide` 注入到该实例，同时触发 `onAppCreated` 回调。

**解决什么问题**：避免每个接入方重复写 `createApp` + `provide(INJECTKEY_AppEnv, ...)` + 环境校正，并给全局监听提供统一的 app 创建时机；`snail.vue` 自身打开弹窗时也会用它创建类型为 `"popup"` 的独立 app。

**注意事项**：返回的只是 `App` 实例，**尚未调用 `app.mount()`**，需由外部自行挂载；内部会经 `correctAppEnv()` 校正 `env`（冻结只读对象，补齐 `script`），并触发已注册的 `onAppCreated` 回调。

**声明**

```ts
/**
 * @param type 见 [AppType](#apptype)
 * @param env 见 [AppEnv](#appenv)
 */
function newApp<T extends Record<string, any>>(type: AppType, env: AppEnv, component: Component, props: T)
```

**返回**：新的 `App` 实例对象。

## useApp

> 导入：`import { useApp } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/app-util.ts`

**核心用途**：在后代组件中通过 `inject(INJECTKEY_AppEnv)` 读取上级提供的 `AppEnv`。

**解决什么问题**：免去逐级传递 `mode` / `script` 的 props  drilling，组件据 `mode` 自行做桌面端 / 移动端适配；即使上级未注入，也会经 `correctAppEnv()` 强制补齐默认值，保证返回值始终有效。

**注意事项**：返回 `Required<AppEnv>`（冻结的只读对象）；未注入时得到 `mode: "desktop"` 与全局 `script`。组件调用需在 `setup` 中执行以正确取到 `inject` 上下文。

**声明**

```ts
function useApp(): Required<AppEnv>
```

无参数。

**返回**：校正后的 Vue 应用环境信息（`mode` + `script`），见 [AppEnv](#appenv)。

## onAppCreated

> 导入：`import { onAppCreated } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/app-util.ts`

**核心用途**：注册 app 创建完成后的全局通知回调，返回可销毁监听的 `IScope`。

**解决什么问题**：允许在 `newApp()`（包括弹窗管理器内部创建的 `"popup"` app）创建实例时统一注入全局能力或做统计，而不必侵入每个入口；回调接收 `app`、校正后的 `env` 与 `type`，可区分普通 app 与弹窗 app。

**注意事项**：回调保存在模块级数组 `appCreatedFns` 中；`fn` 必须为函数，否则抛错；必须在 `newApp()` 之前注册，否则错过创建事件。

**声明**

```ts
function onAppCreated(fn: (app: App, env: Readonly<Required<AppEnv>>, type: AppType) => void): IScope
```

**返回**：通知句柄，调用 `destroy()` 移除回调，一般在外部销毁时执行。

## mount

> 导入：`import { mount } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/component-util.ts`

**核心用途**：把指定的 Vue 组件以**全新独立的 app 实例**挂载到给定 `HTMLElement` 上，并返回可卸载该实例的 `IScope`。

**解决什么问题**：在不受主应用控制的 DOM 节点（如动态插入的容器、第三方页面插槽）中挂载组件，同时自动注入 `AppEnv`、注册 `onAppCreated` 通知，并给目标节点加上 `snail-app` 类以便样式与生命周期统一管理；销毁作用域即自动 `app.unmount()`。

**注意事项**：内部以 `newApp("normal", env, Dynamic, props)` 构建，因此第三个参数是 `DynamicOptions<Props>`（含 `component` / `name` / `url` 与 `props`），**不是**直接传组件属性；`target` 必须是真实 `HTMLElement`，`props` 必须是对象，否则抛错。

**声明**

```ts
/**
 * @param props 见 [Dynamic 组件文档](../components/base/dynamic.md)
 */
function mount<Props>(env: AppEnv, target: HTMLElement, props: DynamicOptions<Props>): IScope
```

**返回**：作用域对象，调用 `destroy()` 即 unmount 内部 app。

## mountByUrl

> 导入：`import { mountByUrl } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/component-util.ts`

**核心用途**：按 `mountUrl` 远程加载脚本并把加载结果挂载到 `target`，支持「Vue 组件」与「自定义挂载函数」两种形态。

**解决什么问题**：为远程模块 / 微前端部件提供统一入口——通过校正后的 `env.script.load(mountUrl)` 加载脚本实现隔离；若加载结果是 [`CommentMountFunction<T>`](#commentmountfunction) 函数则按其约定执行自定义挂载，否则作为组件交给 `mount()`；内部作用域与挂载结果作用域双向绑定销毁，避免双重挂载泄漏。

**注意事项**：
- `mountUrl` 必须是字符串、`target` 必须是 `HTMLElement`，参数校验失败会 `scope.destroy()` 并返回已销毁作用域，不抛异常。
- 加载失败（`success != true` 或 `data == undefined`）会 `alert("组件加载失败：...")` 并销毁作用域；挂载函数抛错会 `alert("组件挂载失败：...")` 并销毁作用域。
- 若挂载函数返回的对象不是 `IScope`，内部作用域会立即销毁；是 `IScope` 时与加载作用域双向绑定销毁（兼容 `Promise<IScope>`）。
- `props` 为 `PropsType<T>`（直接传给组件或挂载函数的属性对象），与 `mount()` 不同，**不需要**再包一层 `{ component, props }`；不传时使用空对象。
- 内部使用 `useScope()`，应在组件 `setup` 或已有作用域中调用。

**声明**

```ts
async function mountByUrl<T>(env: AppEnv, target: HTMLElement, mountUrl: string, props: PropsType<T>): Promise<IScope>
```

**返回**：`Promise<IScope>`，与内部挂载作用域双向绑定销毁。

# 常量

## INJECTKEY_AppEnv

> 导入：`import { INJECTKEY_AppEnv } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/app-util.ts`

**核心用途**：`AppEnv` 对应的 Vue `InjectionKey`（`Symbol()`），作为 `provide` / `inject` 的统一键。

**解决什么问题**：`newApp()` 用它注入环境、`useApp()` 用它读取环境；如果不使用 `newApp` 而是自行调用 `createApp`，可用该键手动 `provide`，从而与组件库内部的环境读取保持一致。

**注意事项**：注入值类型为 `Readonly<Required<AppEnv>>`，应提供完整的 `mode` 与 `script`；只传 `{ mode }` 在 TypeScript 下不满足类型约束，可自行用 `correctAppEnv()` 类似逻辑补齐（或使用 `newApp`）。子组件覆盖子树环境可直接使用 [Env 组件](../components/base/env.md)。

**声明**

```ts
const INJECTKEY_AppEnv = Symbol() as InjectionKey<Readonly<Required<AppEnv>>>;
```

# 类型定义

## AppEnv

`src/base/models/app-model.ts`；Vue 应用环境信息。

```ts
/**
 * Vue 应用环境信息，用于 `createApp` 后通过 `provide` 注入，方便后代组件直取
 */
export type AppEnv = {
    /**
     * 应用模式（必填）
     * - `desktop` 为默认值，适合 PC、笔记本等大屏
     * - `mobile` 适合小屏 H5 或嵌入 App 的页面
     * - 决定组件多端适配分支（如 `DateTimePicker` 弹窗形态、`Toast` 动画）
     */
    mode: "desktop" | "mobile";

    /**
     * 脚本管理器，用于后代组件中隔离加载 / 卸载脚本，避免全部堆到 `snail.core` 的全局 `script`；不指定时默认使用全局 `script`。
     */
    script?: IScriptManager;
};
```

## AppType

`src/base/models/app-model.ts`；应用类型。

```ts
/**
 * 应用类型
 * - `normal` 普通 app 实例
 * - `popup` 弹窗 app 实例（包含 Dialog、Follow 等所有弹窗）
 * - `newApp` / `onAppCreated` 中使用，`mount` 固定传 `"normal"`，弹窗管理器内部固定传 `"popup"`
 */
export type AppType = "normal" | "popup";
```

## CommentMountFunction

`src/base/models/component-model.ts`；`mountByUrl` 远程脚本加载结果的函数形态。

```ts
/**
 * 远程脚本导出的自定义挂载函数，接收环境、挂载根节点与属性，返回可销毁的作用域
 */
export type CommentMountFunction<T> = (env: AppEnv, root: HTMLElement, props: PropsType<T>) => IScope | Promise<IScope>;
```

# 示例

```ts
import { createApp } from "vue";
import { script } from "snail.core";
import { INJECTKEY_AppEnv, mount, mountByUrl, newApp, onAppCreated, useApp } from "snail.vue";
import App from "./App.vue";

// 方式一（推荐）：用 newApp 创建并注入 AppEnv
// 监听回调须在 newApp 之前注册，否则错过创建事件
const scope = onAppCreated((app, env, type) => {
    console.log("app created", env.mode, type);
});
const app = newApp("normal", { mode: "desktop" }, App, {});
app.mount("#app");

// 后代组件中读取环境
const env = useApp();
if (env.mode === "mobile") { /* 移动端分支 */ }
// 不再需要监听时：scope.destroy();

// 方式二：不使用 newApp，自行 createApp 时用注入键手动提供 AppEnv
createApp(App)
    .provide(INJECTKEY_AppEnv, { mode: "desktop", script })
    .mount("#app");

// 方式三：将组件挂载到指定节点，scope.destroy() 会 unmount 内部 app
const appEnv = { mode: "desktop", script };
const host = document.getElementById("host")!;
const mountScope = mount(appEnv, host, {
    component: App,
    props: { title: "Hello" }
});
// mountScope.destroy();

// 方式四：按 URL 动态加载并挂载组件或自定义挂载函数（CommentMountFunction）
const remoteScope = await mountByUrl(appEnv, document.getElementById("remote")!, "/assets/remote-widget.js", {});
// remoteScope.destroy();
```

# 生命周期与约束

- `env.mode` 决定桌面端 / 移动端分支（如 `usePicker` 的弹窗形态），务必按实际平台传入；`correctAppEnv()` 只把 `"mobile"` 识别为移动端，其余一律回退 `"desktop"`。
- `useApp()` 返回冻结的 `Required<AppEnv>`；在 app 创建之前调用会得到默认 desktop 环境与全局 `script`。
- `onAppCreated()` 应在调用 `newApp()` 之前注册，否则错过创建事件；弹窗管理器内部也用 `newApp("popup", ...)`，因此回调会收到 `type === "popup"` 的弹窗 app。返回的 `IScope` 可 `destroy()` 移除监听。
- 优先用 `newApp()` 注入环境；手动 `provide(INJECTKEY_AppEnv, ...)` 时值类型为 `Readonly<Required<AppEnv>>`，须同时提供 `mode` 与 `script`（`script` 可从 `snail.core` 导入）。子组件覆盖子树环境可直接使用 [Env 组件](../components/base/env.md)。
- `mount()` / `mountByUrl()` 的 `target` 必须是 `HTMLElement`，`env` 应提供 `script`（用于远程脚本隔离加载）。`mount()` 的第三个参数为 `DynamicOptions<Props>`（见 [Dynamic 组件文档](../components/base/dynamic.md)）；`mountByUrl()` 的 `props` 为 `PropsType<T>`，即直接传给目标组件或挂载函数的属性对象，不需要再包一层 `component`。
- `mountByUrl()` 内部使用 `useScope()`，应在组件 `setup` 或已有作用域中调用；它通过 `env.script.load(mountUrl)` 加载脚本，加载结果若为函数则按 `CommentMountFunction<T>(env, target, props)` 执行自定义挂载，返回的 `IScope` 与内部作用域双向绑定销毁。

# 常见错误

- 未使用 `newApp` 且未通过 `INJECTKEY_AppEnv` provide → `useApp()` 回退到默认 desktop 环境，移动端分支不生效。
- `onAppCreated` 写在 `newApp` 之后 → 回调不会触发（也不会收到后续弹窗 app 的通知）。
- `mount` / `mountByUrl` 的 `target` 传了选择器字符串 → 抛出 `target must be a HTMLElement`，须传入 DOM 元素。
- `mount` 的 `props` 直接传组件属性而非 `{ component, props }` → 根组件无法解析，参见 `DynamicOptions`。
- `mountByUrl` 的 `props` 误包成 `{ component, props }` → 该参数会原样传给组件或挂载函数，属性名不匹配。
- `mountByUrl` 加载失败或加载结果既非组件也非 `CommentMountFunction` → 弹出 `alert` 并销毁作用域；需检查 `mountUrl` 与 `env.script` 配置。
