# 方法

## usePrompt

> 导入：`import { usePrompt } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/prompt/manager.ts` · 选项定义：`src/prompt/models/prompt-model.ts`；接口定义见 [IPromptManager](#ipromptmanager)

### 说明

**核心用途**：确认弹窗与消息提示（Toast）管理器，提供 `confirm()` 与 `toast()` 两个命令式方法。

**解决什么问题**：把常用的「确认 / 取消」和「短消息提示」封装成开箱即用的交互，避免业务重复组装弹窗组件与动画；内部基于 `usePopup()` 实现，自动继承或覆盖 `AppEnv`，并由管理器作用域统一销毁其下的弹窗。

**注意事项**：
- `confirm()` 内部固定以 `popup.dialog()` 打开 `ConfirmPopup`，设置 `closeOnEscape: true`、`motion: MOTION.scale`；`message` 支持 html 片段。
- `toast()` 内部固定以 `popup.popup()` 打开 `ToastPopup`，`motionDuration: 200`，桌面端用 `MOTION.fade`、移动端用 `"toast"` 动画；`message` 支持 html 片段。
- 管理器返回对象被 `Object.freeze` 冻结，同时是 `IScope`，销毁时连带销毁内部 `usePopup()` 管理器；环境默认继承 `useApp()`，可通过 `options` 覆盖 `mode` / `script` 或传 `{ global: true }`。

### 声明

```ts
function usePrompt(options?: Pick<ScopeOptions, "global"> & AppEnv): IPromptManager & IScope
```

### 返回

`IPromptManager & IScope`（提示管理器 + 作用域对象）；实例方法见 [IPromptManager](#ipromptmanager)。

### 示例

```ts
import { usePrompt } from "snail.vue";

const prompt = usePrompt();
const ok = await prompt.confirm("删除确认", "确定删除这条记录吗？");
if (ok) {
    // 执行删除
}
prompt.toast("保存成功", { type: "success", duration: 2000 });
```

### 生命周期与约束

- `confirm` 返回 `IAsyncScope<boolean>`，可直接 `await` 获取用户选择结果；`toast` 返回 `IScope`，用于提前销毁提示。
- 可传 `{ mode: "mobile" }` 覆盖当前 `AppEnv.mode`，不传则继承 `useApp()`；不传 `{ global: true }` 时，在组件 `setup` 中创建的作用域会随组件卸载自动销毁。

### 常见错误

- 直接 `await prompt.toast(...)` 得到的是作用域对象而非业务结果；需要等待用户确认请用 `confirm`。
- 在移动端设置 `toast` 的 `type` 或 `closeDisabled` → 会被强制忽略，仅桌面端生效。
- 在 `confirm` 的 `message` 中传入用户原样文本且含 html 标签 → 支持 html 片段，需自行转义以防注入。

# 类型定义

## IPromptManager

`src/prompt/models/prompt-model.ts`；提示管理器接口。

```ts
/**
 * 确认弹窗与消息提示管理器
 */
export interface IPromptManager {
    /**
     * 打开【确认】弹窗，返回异步作用域，可 `await` 得到用户确认结果（`true` / `false`），也可 `destroy()` 提前关闭。
     */
    confirm(title: string, message: string, options?: Omit<ConfirmOptions, "title" | "message">): IAsyncScope<boolean>;

    /**
     * Toast 提示框，返回作用域对象（非业务结果 Promise）。
     */
    toast(message: string, options?: Omit<ToastOptions, "message">): IScope;
}
```

## ConfirmOptions

`TitleOptions & MessageOptions`（定义于 `src/base/models/base-model.ts`）。

```ts
/**
 * 确认弹窗选项（`TitleOptions & MessageOptions`）
 * - `title`：弹窗标题，默认 `"提示"`
 * - `message`：确认提示信息，支持 html 片段，默认 `"请确认？"`
 */
export type ConfirmOptions = TitleOptions & MessageOptions;
```

## ToastOptions

`src/prompt/models/prompt-model.ts`；Toast 提示选项。

```ts
/**
 * Toast 提示选项
 */
export type ToastOptions = {
    /** 提示消息，支持 html 格式 */
    message: string;
    /** 提示显示时间，单位毫秒；默认 `1500` */
    duration?: number;
    /** 提示类型，基于类型展示图标；**仅桌面端生效，移动端强制忽略** */
    type?: IconType;
    /** 关闭按钮是否禁用；**仅桌面端生效，移动端强制忽略** */
    closeDisabled?: boolean;
};
```
