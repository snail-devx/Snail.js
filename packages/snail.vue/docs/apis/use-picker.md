# 方法

## usePicker

> 导入：`import { usePicker } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/picker/manager.ts` · 选项定义：`src/picker/models/picker-model.ts`、`src/picker/models/action-model.ts`、`src/picker/models/datetime-model.ts`、`src/picker/models/scroll-piker-model.ts`；接口定义见 [IPickerManager](#ipickermanager)

### 说明

**核心用途**：命令式选择器管理器，提供日期时间、滚动、动作三种选择器。

**解决什么问题**：统一三种常见选择交互的弹窗形态与生命周期，内部基于 `usePopup()`，根据 `AppEnv.mode` 自动分发桌面端 / 移动端表现，并把 `picker` 与 `popup` 管理器注入选择器组件，使嵌套选择（如日期选择器中再选时间）共用同一套作用域管理；业务代码只需 `await` 返回的 `IAsyncScope<string>` 即可拿到选择值。

**注意事项**：
- 每次调用返回一个全新的管理器实例，同时是 `IScope`；对象被 `Object.freeze` 冻结，销毁时连带销毁内部 `usePopup()` 管理器。
- 环境默认继承 `useApp()`，可通过 `options` 覆盖 `mode` / `script` 或传 `{ global: true }`。
- 桌面端跟随弹窗默认策略：`followX = ["center", "start", "end", "before", "after"]`、`spaceX = 2`、`spaceY = 2`、`spaceClient = 10`、`closeOnMask = true`；移动端底部弹窗默认 `motion: MOTION.bottom`、`closeOnEscape: true`、`closeOnMask: true`。

### 声明

```ts
function usePicker(options?: Pick<ScopeOptions, "global"> & AppEnv): IPickerManager & IScope
```

### 返回

`IPickerManager & IScope`（选择器实例 + 作用域对象）；实例方法见 [IPickerManager](#ipickermanager)。

### 示例

```ts
import { usePicker } from "snail.vue";

const picker = usePicker();
// 桌面端 follow 弹窗、移动端底部 dialog
const date = await picker.showDateTime(targetEl, { format: "yyyy-MM-dd" });
const actionId = await picker.showAction(targetEl, {
    title: "动作选择",
    actions: [{ id: "delete", name: "删除" }],
});
const scrollValue = await picker.showScroll({
    title: "选择城市",
    items: [{ id: "bj", name: "北京" }, { id: "sh", name: "上海" }],
});
```

### 生命周期与约束

- `showDateTime` / `showAction` 在桌面端需要传真实 `HTMLElement` 作为 `target` 用于跟随定位；源码校验为 `target instanceof Element`。
- `showScroll` 强制底部 dialog 弹出，无需 `target`。
- 三个方法均返回 `IAsyncScope<string>`，可直接 `await` 取得选择值，取消时返回 `undefined`（`showScroll` 点击【清空】返回 `''`），也可调用 `destroy()` 提前关闭。
- 弹窗业务组件会通过 `props` 收到 `picker: manager` 与 `popup: popup`，下级选择器应复用这两个管理器以保持生命周期一致。

### 常见错误

- 桌面端未传 `target` 或传了 ref / 选择器字符串 → 抛 `showPicker: target must be an Element`。
- `showDateTime` 的 `format` 传 `"HH"` → 不支持，会回退为日期选择器；只选时间请用 `"HH:mm"` 或 `"HH:mm:ss"`。
- `showAction` 的 `actions` 中 `id` 不唯一，或 `click` 回调抛错 → 返回值无法区分动作项，或影响弹窗正常关闭。

# 类型定义

## IPickerManager

`src/picker/models/picker-model.ts`；选择器管理器接口。

```ts
/**
 * 命令式选择器管理器
 */
export interface IPickerManager {
    /**
     * 显示【日期时间】选择器。根据 `format` 自动选择日期或时间选择器：桌面端出 `follow` 弹窗（在当前位置跟随选择），移动端出 `dialog` 弹窗在底部滚动选择。
     */
    showDateTime(target: HTMLElement, props?: DateTimePickerBaseOptions, options?: Pick<PickerPopupOptions, "follow" | "dialog">): IAsyncScope<string>;

    /**
     * 显示【滚动】选择器，通过滚动选择数据项；默认强制在底部弹出 dialog，无需 `target`；清空时返回空字符串 `''`。
     */
    showScroll(options: ScrollPickerOptions & ScrollPickerPopupOptions): IAsyncScope<string>;

    /**
     * 显示【动作】选择器，适配桌面端和移动端：桌面端 follow 弹窗、移动端 ActionSheet 模式；选择动作后返回动作项的 `id` 值。
     */
    showAction(target: HTMLElement, props: ActionPickerOptions, options?: Pick<PickerPopupOptions, "follow" | "dialog">): IAsyncScope<string>;
}
```

## PickerPopupOptions

`src/picker/models/picker-model.ts`；选择器弹窗选项。

```ts
/**
 * 选择器弹窗选项
 */
export type PickerPopupOptions = {
    /**
     * 弹窗类型
     * - `dialog` 模态弹窗
     * - `follow` 跟随弹窗
     */
    type: "dialog" | "follow";
    /** 跟随效果，跟随弹窗时生效（如客户端弹出日期选择器跟随弹窗时），见 [usePopup](./use-popup.md) */
    follow?: FollowExtendOptions;
    /** 弹窗配置，模态弹窗时生效（如移动端弹出日期滚动选择器时） */
    dialog?: Pick<DialogOptions, "motion" | "motionDuration" | "closeOnEscape" | "closeOnMask" | "rootClass">;
};
```

## ActionPickerOptions

`src/picker/models/action-model.ts`；配合 `showAction` 使用。

```ts
/**
 * 动作选择器选项（`TitleOptions & ValueOptions<string> & { actions: ActionPickerItem[] }`）
 * - `title?`：标题信息，来自 `TitleOptions`；**在移动端生效**
 * - `value?`：已有值，来自 `ValueOptions<string>`
 */
export type ActionPickerOptions = TitleOptions & ValueOptions<string> & {
    /** 可用动作项数组（必填） */
    actions: ActionPickerItem[];
};
```

## ActionPickerItem

`src/picker/models/action-model.ts`；动作项结构。

```ts
/**
 * 动作项
 */
export type ActionPickerItem = {
    /** Id，确保唯一；作为 `showAction` 的返回值为选择结果 */
    id: string;
    /** 名称，用作显示渲染 */
    name: string;
    /** 颜色，无则默认色 */
    color?: string;
    /** 鼠标移入时颜色，无则使用 `color` 属性值 */
    hoverColor?: string;
    /** 图标，支持 vue 组件和内置支持图标；vue 组件时须以 svg 为根节点 */
    icon?: Component | IconType;
    /** 点击动作时的回调；外部需确保执行不报错，否则影响弹窗关闭 */
    click?: () => void;
};
```

`DateTimePickerBaseOptions`（`format`、`value`、`minDate`、`maxDate`、`minTime`、`maxTime`、`toolbar`）详见 [DateTimePicker 组件文档](../components/picker/datetime-picker.md)；`ScrollPickerOptions & ScrollPickerPopupOptions`（`items`、`value`、`suffix`、`suffixOffset`、`title`、`clearDisabled`）详见 [ScrollPicker 组件文档](../components/picker/scroll-picker.md)。
