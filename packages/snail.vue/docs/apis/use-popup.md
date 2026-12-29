弹窗管理器的创建与全局默认配置。相同功能域的两个根导出合并于此：`usePopup()` 获取命令式弹窗管理器，`configPopup()` 在应用启动时设置其默认行为。

# 方法

## usePopup

> 导入：`import { usePopup } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/popup.ts` · 接口定义见 [IPopupManager](#ipopupmanager)

**核心用途**：创建命令式弹窗管理器，封装通用弹窗（`popup`）、模态对话框（`dialog`）与跟随弹窗（`follow`）三类打开方式。

**解决什么问题**：把弹窗的 app 创建、挂载容器、作用域管理、层级校正、动画与状态同步收敛到一处；业务代码无需手工 `createApp` / `provide(env)` / 管理遮罩激活关系，只需传入组件（`name` / `component` / `url` 三选一）并 `await` 返回的 `IAsyncScope<T>` 即可拿到关闭结果。

**注意事项**：
- 每次调用返回一个**全新**的管理器实例，同时是 `IScope`， destroy 时会销毁其下所有弹窗作用域；管理器对象被 `Object.freeze` 冻结。
- 环境默认继承 `useApp()`，可通过 `options` 覆盖 `mode` / `script`；`{ global: true }` 使作用域脱离组件树自动清理，需自行 `destroy()`。
- 三个打开方法在参数校验失败或管理器已销毁时，返回一个已 reject 的 `IAsyncScope<T>`（不会同步抛异常），需用 `await` 或 `.catch` 处理。
- 三类弹窗均通过 `Dynamic` 在业务组件根元素上附加类：`dialog` 加 `dialog-body`（外层为 `.snail-dialog`）、`popup` 加 `snail-popup`、`follow` 加 `snail-follow` 与初始化 `initial`（首次定位后移除）；同时叠加状态类（`open` / `active` / `unactive` / `closed`）与短暂动效类，详见 [组件 DOM 与类路径通用规则](../README.md#组件-dom-与类路径通用规则)。

**声明**

```ts
function usePopup(options?: Pick<ScopeOptions, "global"> & AppEnv): IPopupManager & IScope
```

**返回**：全新的【弹窗管理器】实例 + 作用域对象。`mode` 为当前应用模式；实例方法见 [IPopupManager](#ipopupmanager)。

## configPopup

> 导入：`import { configPopup } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/popup-util.ts`

**核心用途**：设置弹窗的全局默认配置，影响后续由 `usePopup()` 打开的所有弹窗。

**解决什么问题**：统一整站弹窗的起始层级与动画参数，不必在每个 `popup()` / `dialog()` / `follow()` 调用中重复传递 `zIndex` / `motion` / `motionDuration`；单个弹窗仍可通过自身选项覆盖。

**注意事项**：
- 只覆盖有效值：`zIndex > 0`、`motionDuration > 0`、`motion` 为非空时才写入全局默认对象；传 `undefined` 不会清除已有配置。
- 动画 fallback 顺序为「单个弹窗 `motion` → 全局 `DEFAULT.motion` → `"fade"`」，时长 fallback 顺序为「单个弹窗 `motionDuration` → 全局 `DEFAULT.motionDuration` → `200`」。
- `zIndex` 仅作为下限参考值：新弹窗会取 `max(传入 zIndex, 现存未关闭弹窗最大 zIndex, DEFAULT.zIndex)`，全部无效时取内置 `2000`。

**声明**

```ts
/**
 * @param options 见 [PopupExtendOptions](#popupextendoptions)
 */
function configPopup(options: PopupExtendOptions)
```

**返回**：无。

# 类型定义

## IPopupManager

`src/base/models/popup-model.ts`；弹窗管理器接口。

```ts
/**
 * 弹窗管理器
 */
export interface IPopupManager {
    /** 应用模式：当前处于哪种模式，方便组件进行多端适配 */
    readonly mode: AppEnv["mode"];

    /** 弹出，弹窗位置、大小、动画效果等由组件自己完成；内部 `inPopup: "popup"`。 */
    popup<T, Props = void, Model = void>(options: PopupOptions<Props, Model>): IAsyncScope<T>;

    /** 对话框，支持模态和非模态，默认垂直水平居中；内部 `inPopup: "dialog"`，并维护多层 dialog 的激活 / 失焦与级联关闭。 */
    dialog<T, Props = void, Model = void>(options: DialogOptions<Props, Model>): IAsyncScope<T>;

    /** 跟随弹窗，跟随指定 `target` 的位置与大小；内部 `inPopup: "follow"`。 */
    follow<T, Props = void, Model = void>(target: HTMLElement, options: FollowOptions<Props, Model>): IAsyncScope<T>;
}
```

## ComponentOptions

`src/base/models/component-model.ts`；`PopupOptions` / `DialogOptions` / `FollowOptions` 的公共基础。

```ts
/**
 * 组件定位选项（`PopupOptions` / `DialogOptions` / `FollowOptions` 的公共基础）
 */
export type ComponentOptions = {
    /** 组件名称；须确保组件已注册。优先级最高。 */
    name?: string;
    /** Vue 组件对象；`name` 未传入时生效。推荐用 `shallowRef` 包裹避免响应式性能问题。 */
    component?: Component;
    /** 组件 js 文件 url 地址，支持 `#` 锚点钻取；`name`、`component` 均未传入时生效。 */
    url?: string;
};
```

> 校验规则（`checkPopup`）：`name` / `component` / `url` 三者不能同时无效；`props` 与 `model` 分别按 `ComponentBindOptions` 绑定（`props` 用 `v-bind`，`model` 用 `v-model`，推荐 `ShallowRef`）。

## PopupExtendOptions

`src/base/models/popup-model.ts`；控制动画与层级，也是 `configPopup` 的参数类型。

```ts
/**
 * 弹窗扩展配置选项（控制动画与层级）
 */
export type PopupExtendOptions = {
    /** 弹窗动画：对象显式指定 `in` / `out`（应使用 `animation` 实现，可直接传 `MOTION` 成员）；字符串按 `${motion}-in` / `${motion}-out` 拼接；函数按弹窗类型与状态返回完整 class（内部不追加 in/out）。**不建议对 `follow` 弹窗使用缩放、转场类动画**，可能导致跟随定位异常。默认 `"fade"`。 */
    motion?: MotionEffectOptions | string | ((popupType: PopupType, status: PopupStatus) => string);
    /** 动画持续时间，单位 ms；默认 `200`，传入自定义动画时需一并传入，否则效果可能异常。 */
    motionDuration?: number;
    /** 弹窗的 z-index 值；内部默认 `2000`，不低于 `configPopup` 配置值。仅作参考，实际值会与现存弹窗比较并动态调整，确保新弹窗在最前面。无特殊情况建议不指定。 */
    zIndex?: number;
};
```

## DialogExtendOptions

`src/base/models/popup-model.ts`；模态弹窗扩展配置。

```ts
/**
 * 模态弹窗扩展配置（DialogOptions）
 */
export type DialogExtendOptions = {
    /** 点击遮罩层（无遮罩层时点击非弹窗区域）是否关闭弹窗。 */
    closeOnMask?: boolean;
    /** 按下 ESC 键是否关闭弹窗。 */
    closeOnEscape?: boolean;
    /** 模态弹窗的自定义 class，绑定到模态弹窗根元素（仅 `DialogOptions`）。 */
    rootClass?: string | string[];
};
```

## FollowExtendOptions

`src/base/models/popup-model.ts`；跟随弹窗扩展配置。

```ts
/**
 * 跟随弹窗扩展配置（FollowOptions）
 */
export type FollowExtendOptions = {
    /** 是否与 `target` 宽 / 高保持一致；无论 true/false，超出浏览器尺寸都会强制干预（仅 `FollowOptions`）。 */
    followWidth?: boolean;
    /** 是否与 `target` 宽 / 高保持一致；无论 true/false，超出浏览器尺寸都会强制干预（仅 `FollowOptions`）。 */
    followHeight?: boolean;
    /**
     * 跟随策略，可传多个依次尝试选举最优位置
     * - x 默认 `["start","end","after","before","center","ratio"]`
     * - y 默认 `["after","before","start","end","center","ratio"]`
     * - 策略值：
     *   - `start` 起点对齐
     *   - `end` 终点对齐
     *   - `center` 中心对齐
     *   - `before` 之前展示
     *   - `after` 之后展示
     *   - `ratio` 按 target 中心点比例锚定
     */
    followX?: FollowStrategy | FollowStrategy[];
    /**
     * 跟随策略，可传多个依次尝试选举最优位置
     * - x 默认 `["start","end","after","before","center","ratio"]`
     * - y 默认 `["after","before","start","end","center","ratio"]`
     * - 策略值：
     *   - `start` 起点对齐
     *   - `end` 终点对齐
     *   - `center` 中心对齐
     *   - `before` 之前展示
     *   - `after` 之后展示
     *   - `ratio` 按 target 中心点比例锚定
     */
    followY?: FollowStrategy | FollowStrategy[];
    /** 与 `target` 之间 x / y 方向的留白空间，默认 `0`；策略为 `center`、`ratio` 时间距失效。 */
    spaceX?: number;
    /** 与 `target` 之间 x / y 方向的留白空间，默认 `0`；策略为 `center`、`ratio` 时间距失效。 */
    spaceY?: number;
    /** 与浏览器窗口之间的留白空间，仅在计算位置紧贴窗口时生效。 */
    spaceClient?: number;
    /** 点击遮罩层（无遮罩层时点击非弹窗区域）是否关闭弹窗。 */
    closeOnMask?: boolean;
    /** 按下 ESC 键是否关闭弹窗。 */
    closeOnEscape?: boolean;
    /** window resize 时是否关闭弹窗（仅 `FollowOptions`）。 */
    closeOnResize?: boolean;
    /** `target` 尺寸位置或点击变化时是否关闭弹窗（仅 `FollowOptions`）。 */
    closeOnTarget?: boolean;
};
```

## PopupHandle

`src/base/models/popup-model.ts`；弹窗上下文。弹窗业务组件可通过 `props.context` 访问 `inPopup`、`popupStatus`、`closePopup(data?: T)`、`zIndex` 等；`PopupExtendOptions.motion` / `motionDuration` / `zIndex` 会在分发给业务组件前从 props 中剔除并加工到 context 中。

```ts
/**
 * 弹窗上下文（由业务组件 `props.context` 访问）
 */
export type PopupHandle<T> = {
    /** 弹窗类型：`"popup" | "dialog" | "follow"` */
    readonly inPopup: PopupType;
    /** 弹窗状态：`"open" | "active" | "unactive" | "closed"` */
    readonly popupStatus: Readonly<ShallowRef<PopupStatus>>;
    /** 关闭弹窗并回传数据 */
    readonly closePopup: (data?: T) => void;
    /** 弹窗层级 */
    readonly zIndex: number;
};
```

## PopupStatus

`src/base/models/popup-model.ts`；弹窗状态枚举。

```ts
/**
 * 弹窗状态
 * - `open` 打开
 * - `active` 激活
 * - `unactive` 失焦
 * - `closed` 已关闭
 */
export type PopupStatus = "open" | "active" | "unactive" | "closed";
```

# 示例

```ts
import { linkMap } from "snail.view";
import { configPopup, MOTION, usePopup } from "snail.vue";
import App from "./App.vue";

// 外部接入样式：把包内 /styles/snail.vue.vue.css 导入自己项目后，映射内置注册路径
linkMap.set("/styles/snail.vue.vue.css", "/your/site/styles/snail.vue.vue.css");
// 入口初始化：必须在任何弹窗打开之前调用一次
configPopup({ zIndex: 4000, motionDuration: 300, motion: MOTION.scale });

// 业务代码中：获取弹窗管理器
const popup = usePopup();
// popup.popup / popup.dialog 的参数至少提供 component、name、url 之一
const result = await popup.dialog<string>({
    component: MyDialog,
    props: { title: "编辑" },
    motion: MOTION.bottom, // 单个弹窗覆盖全局默认动画
});
// 提前关闭弹窗：result.destroy()
```

# 生命周期与约束

- `configPopup()` **必须在站点启动时、任何弹窗打开之前调用一次**；源码注释明确指出已使用弹窗后再配置会导致容器层级混乱，不要放在点击回调里。
- `zIndex` 仅作为参考值，实际层级由管理器动态调整，不要当作固定值依赖。
- `usePopup()` 在 setup 中创建的非全局作用域在组件卸载时自动销毁；需要长期存活时传 `{ global: true }` 并自行 `destroy()`。销毁管理器会连带销毁其下所有弹窗作用域。
- `follow` 的第一个参数必须是真实 `HTMLElement`（源码判断 `target instanceof Element`），不能传选择器字符串或 ref 对象，否则返回 reject 的异步作用域。
- `dialog` 支持多层模态：新 dialog 打开时前一个置为 `unactive`，关闭当前 dialog 会级联销毁其后的所有 dialog 并激活上一个；通过 `scope.destroy()` 强制关闭时，未 resolve 的任务会补 resolve `undefined` 并打印 `force close after scope.destroy called.` 警告。
- 弹窗 app 挂载在 `document.body` 下自动创建的 `#snail-popup-apps` 容器中，每个弹窗有独立的 `popup-N` DOM 节点；销毁时延迟 `motionDuration` 再移除节点以播放退场动画。
- 不建议对 `follow` 弹窗使用缩放、转场类动画（如 `MOTION.scale`），可能导致跟随定位异常；`MOTION` 成员见 [Motion 组件文档（MOTION 常量）](../components/base/motion.md#motion)。

# 常见错误

- 写成 `components.usePopup()` 或 `<usePopup />` → 这是根导出函数，应 `import { usePopup } from "snail.vue"` 后调用。
- 在点击回调里调用 `configPopup` → 弹窗层级与页面冲突，应移到入口初始化。
- `popup` / `dialog` 的参数 `name`、`component`、`url` 全空 → 返回 reject 的异步作用域，错误信息 `checkPopup: options.name/component/url cannot be invalid at same time.`。
- 管理器已销毁后继续调用 `popup` / `dialog` / `follow` → 返回 reject 的异步作用域，错误信息 `checkOptions: manager destroyed.`。
- 未 `await` 也未处理 `follow` 的非法 `target` → 产生未处理的 Promise rejection；应传入真实 DOM 元素。
