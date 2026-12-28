# 方法

## scrollIntoView

**核心用途**：把指定元素滚动到可视区域，支持传 DOM 元素或元素 id。

**解决什么问题**：兼容「元素尚未渲染完再滚动」的场景，并统一 id 查找与错误提示。

```ts
function scrollIntoView(target: HTMLElement | string, options?: ScrollIntoViewOptions, delay?: number): void
```

- `target` 传字符串时按 `document.getElementById` 查找；找不到或非 `HTMLElement` 时输出 `console.error("scrollIntoView: target must be a HTMLElement or a id of HTMLElement")`。
- `delay > 0` 时以 `setTimeout(run, delay)` 延迟执行，否则立即执行；适用于等待 Vue 等组件渲染完成后再滚动。

## useScroll

**核心用途**：管理元素滚动状态，自动把滚动条出现、方向到边等状态映射到 `target` 的 `class`，并回调状态变化详情。

**解决什么问题**：把滚动事件、尺寸变化与内容变化引起的滚动条变化统一收敛为 [ScrollDetail](#scrolldetail) 通知，避免业务自行轮询与比对状态。

```ts
function useScroll(target: HTMLElement, options: ScrollBaseOptions, fn?: (detail: ScrollDetail) => void): IScrollManager & IScope
```

- `target` 必须为 `Element`，否则抛 `useScroll: target must be an Element`。
- `options`：见 [ScrollBaseOptions](#scrollbaseoptions) / [ScrollbarOptions](#scrollbaroptions)；`bar` 为 `"both"` 时加 `scroll-xy`，为 `"x"` / `"y"` / `"none"` 时加 `scroll-${bar}`；`barSize` 默认 `"small"`，加 `${barSize}-scrollbar`。
- 实例方法见 [IScrollManager](#iscrollmanager)。实现差异：
  - `scroll(x, y)` 为相对增量（`scrollLeft += x` / `scrollTop += y`），`scrollTo(x, y)` 为绝对位置；均调用 `refresh("other")`。
  - `refresh` 未传 `fn` 时输出 `console.log(detail)`；状态无变化时静默。
  - `getStatus()` 返回冻结的 [ScrollStatus](#scrollstatus)，`xbar` / `ybar` 以 `+1` 像素容差判定。
  - 监听来源：100 ms 定时器（`action: "other"`）、`onSize`（`action: "size"`）、`scroll` 事件（`action: "scroll"`）；初始化立即 `refresh("initial")`。
  - 销毁时清理定时器与内部 `useObserver()`。
- `getStatus()` 中 `x-bar` / `y-bar` 分别按 `now.xbar` / `now.ybar` 判定；`ScrollStatus` 的 `left` / `right` / `top` / `bottom` 在无对应滚动条时返回 `undefined`，与类型声明的 `boolean | undefined` 一致。

# 类型定义

## IScrollManager

```ts
/** 接口：滚动视图管理器 */
export interface IScrollManager {
    /**
     * 滚动条滚动
     * @param x x轴方向滚动距离，单位px；不传则不滚动
     * @param y y轴方向滚动距离，单位px；不传则不滚动
     */
    scroll(x: number | undefined, y: number | undefined): void;
    /**
     * 滚动到制定位置
     * @param x x轴位置，单位px；不传则不滚动
     * @param y y轴位置，单位px；不传则不滚动
     */
    scrollTo(x: number | undefined, y: number | undefined): void;
    /**
     * 刷新滚动视图
     * - 重新映射滚动容器上的class信息
     */
    refresh(): void;
    /** 获取滚动状态 */
    getStatus(): Readonly<ScrollStatus>;
}
```

## ScrollBaseOptions

```ts
/** 滚动视图基础配置选项 */
export type ScrollBaseOptions = ScrollbarOptions & {

}
```

## ScrollbarOptions

```ts
/** 滚动条配置选项 */
export type ScrollbarOptions = {
    /**
     * 滚动条出现时机
     * - both   【默认值】支持水平和垂直方向滚动，内容超出时出横向纵向滚动条
     * - x      支持水平方向滚动，内容超出时出横向滚动条
     * - y      支持垂直方向滚动，内容超出时出纵向滚动条
     * - none   无滚动条
     */
    bar: "x" | "y" | "both" | "none";
    /**
     * 滚动条尺寸
     * - normal ：常规，10px
     * - small ：【默认值】小尺寸，宽度 6px
     * - mini ：迷你尺寸，宽度 4px
     * - none ：无，不显示滚动条，但仍然能够滚动
     */
    barSize?: "normal" | "small" | "mini" | "none";
}
```

## ScrollDetail

```ts
/**
 * 滚动视图详情
 * - 用于 触发滚动视图回调时，传递的回调参数
 */
export type ScrollDetail = {
    /**
     * 当前动作，什么原因触发的回调
     * - initial ：初始化视图
     * - size ：滚动视图大小变化
     * - scroll ：滚动条滚动时
     * - other ：其他情况触发；如视图内部内容变化导致的滚动条变化，执行scroll、scrollTo方法滚动
     */
    action: "initial" | "size" | "scroll" | "other";
    /**
     * 前一次状态
     * - 初始化时，为`now`的值
     */
    pre: ScrollStatus;
    /** 当前状态 */
    now: ScrollStatus;
}
```

## ScrollStatus

```ts
/**
 * 滚动状态信息
 * - 缓存滚动状态 和下次做比对，触发对应事件
 */
export type ScrollStatus = {
    /**
     * 体现视图当前滚动状态的一些自定义样式
     * - 通知外部后，自己加到视图class属性中
     * - 多个类样式以空格分隔
     */
    class: string;
    /** 可视宽度 */
    clientWidth: number;
    /** 可视高度 */
    clientHeight: number;
    /** 宽度，包含溢出部分 */
    scrollWidth: number;
    /** 高度，包含溢出部分 */
    scrollHeight: number;
    /** x轴滚动条的位置 */
    scrollLeft: number;
    /** y轴滚动条的位置 */
    scrollTop: number;
    /** 水平方向是否溢出出滚动条了 */
    xbar: boolean;
    /** 垂直方向是否溢出出滚动条了 */
    ybar: boolean;
    /**
     * 水平方向滚动条是否在最【左侧】
     * - true表示在；false表示不在；无水平滚动条时为undefined
     * - {@link ScrollStatus.xbar}为true时生效
     */
    left: boolean | undefined;
    /**
     * 水平方向滚动条是否在最【右侧】
     * - true表示在；false表示不在；无水平滚动条时为undefined
     * - {@link ScrollStatus.xbar}为true时生效
     */
    right: boolean | undefined;
    /**
     * 垂直方向滚动条是否在最【顶部】
     * - true表示在；false表示不在；无垂直滚动条时为undefined
     * - {@link ScrollStatus.ybar}为true时生效
     */
    top: boolean | undefined;
    /**
     * 垂直方向滚动条是否在最【底部】
     * - true表示在；false表示不在；无垂直滚动条时为undefined
     * - {@link ScrollStatus.ybar}为true时生效
     */
    bottom: boolean | undefined;
}
```

# 示例

```ts
import { useScroll, scrollIntoView } from "snail.view";

const manager = useScroll(el, { bar: "y", barSize: "small" }, ({ action, now }) => {
    if (action === "scroll" && now.bottom) console.log("到底了");
});
manager.scrollTo(undefined, 0);
manager.scroll(undefined, 100);
console.log(manager.getStatus().class);
manager.destroy();

scrollIntoView("target-id");
```

# 常见错误

- `scrollIntoView` 需要等待渲染完成时传入 `delay > 0`，内部以 `setTimeout(run, delay)` 执行；`delay` 为 0 或未传时立即执行。
- `scroll` 是相对增量、`scrollTo` 是绝对位置；只滚动单一方向时另一方向传 `undefined`。
- `useScroll` 不会把 `class` 写到元素上，只通过 `ScrollStatus.class` 告知外部，需由调用方自行同步到 `target.className`。
