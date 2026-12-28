# 方法

## useObserver

**核心用途**：创建与 `IScope` 绑定的视图观察者，统一监听事件、触摸、尺寸、溢出、客户端位置与 DOM 突变。

**解决什么问题**：把浏览器各类观察 API 与定时器降级方案收敛为一个可销毁实例，所有监听随作用域自动清理；刻意不提供全局观察者对象，避免大量子作用域长期挂在全局。

```ts
function useObserver(options?: Pick<ScopeOptions, "global">): IObserver & IScope
```

- `options`：仅支持 `global`（来自 `snail.core` 的 `ScopeOptions`），默认 `false`。
- 返回 `IObserver & IScope`，被 `Object.freeze` 冻结；销毁时级联销毁所有监听子作用域。
- 实例方法见 [IObserver](#iobserver)。实现差异：
  - `onEvent`：基于 `addEventListener` / `removeEventListener`，校验 `target`、`name`、`fn`；销毁时自动移除监听。
  - `onTouch`：回调经 `useAnimationFrame("queue", fn)` 在动画帧中分发，传入冻结的 [TouchDetail](#touchdetail)；`touchstart` 在 `el` 上监听，`touchmove` / `touchend` / `touchcancel` 及对应 mouse 事件在 `document` 上监听；用 `startType` 互斥 touch 与 mouse，避免 PC 触摸屏重复触发；`preventDefault` 仅在 `start` 且配置 `preventDefault: true` 时作用于 touch 事件。`move` 同时有 `move` / `total`，`end` / `cancel` 只有 `total`（以 `pre` 作为结束位置）。
  - `onSize`：优先 `ResizeObserver`，不支持时降级为 100 ms 定时器；首次通过 `setTimeout` 立即计算一次，仅尺寸变化时回调。
  - `onOverflow`：100 ms 定时器 + `requestAnimationFrame` 首次计算，以 `+1` 像素容差防 sub-pixel 抖动；首次始终回调（`pre` 为 `undefined`），之后仅溢出状态变化时回调。因 `overflow: hidden` 下 `ResizeObserver` 无法感知变化，故使用定时器。
  - `onClient`：100 ms 定时器比较 `x` / `y` / `width` / `height`，变化时回调 `DOMRectReadOnly.fromRect(...)`。
  - `onMutation`：基于 `MutationObserver`，销毁时 `disconnect()`。
- 管理器销毁后调用任意方法会抛作用域异常；各方法校验报错均使用自身前缀（如 `onSize:` / `onOverflow:` / `onClient:` / `onMutation:`）。

# 类型定义

## IObserver

```ts
/**
 * 视图观察者接口
 */
export interface IObserver {
    /**
     * 监听指定事件
     * - scope销毁时自动移除监听
     * - 内部使用addEventListener 方法监听事件，销毁时自动执行removeEventListener
     * @returns 作用域，可销毁监听
     */
    onEvent(target: Element | Window | Document, name: string, fn: (...args: any[]) => void, useCapture?: boolean): IScope;
    /**
     * 监听元素触摸事件
     * - 支持 touch 相关事件
     * - 兼容 mouse 相关事件
     * @returns 作用域，可销毁监听
     */
    onTouch(el: Element, options: TouchOptions, fn: (detail: TouchDetail) => void): IScope;
    /**
     * 监听元素尺寸变化
     * - scope销毁时自动移除监听
     * @returns 作用域，可销毁监听
     */
    onSize(el: Element, fn: (size: Readonly<ElementSize>) => void): IScope;
    /**
     * 监听元素的溢出状态
     * @returns 作用域，可销毁监听
     */
    onOverflow(el: Element, fn: (now: ElementOverflowStatus, pre?: ElementOverflowStatus) => void): IScope;
    /**
     * 监听元素客户端位置、大小变化
     * - 位置计算规则：相对window屏幕
     * - scope销毁时自动移除监听
     * @returns 作用域，可销毁监听
     */
    onClient(el: Element, fn: (rect: DOMRectReadOnly) => void): IScope;
    /**
     * 监听元素的突变
     * - 通过options配置支持元素自身属性、子元素、子元素属性等；如支持子元素发生变化时（添加、删除、属性变化）等
     * - 内部通过 MutationObserver 实现；详细参照：https://developer.mozilla.org/zh-CN/docs/Web/API/MutationObserver
     * - scope销毁时自动移除监听
     * @returns 作用域，可销毁监听
     */
    onMutation(el: Element, options: MutationObserverInit, fn: (record: MutationRecord[], observer: MutationObserver) => void): IScope;
}
```

## ElementSize

```ts
/** 元素尺寸 */
export type ElementSize = {
    /** 宽度 */
    width: number;
    /** 高度 */
    height: number
};
```

## ElementPosition

```ts
/** 元素位置 */
export type ElementPosition = {
    /** x轴位置 */
    x: number;
    /** y轴位置 */
    y: number;
}
```

## ElementOverflowStatus

```ts
/** 元素溢出状态 */
export type ElementOverflowStatus = {
    /** x方向是否溢出 */
    overflowX: boolean;
    /** y方向是否溢出 */
    overflowY: boolean;
};
```

## TouchOptions

```ts
/**
 * 触摸配置选项
 * 配合 `onTouch` 使用
 */
export type TouchOptions = {
    /**
     * 阻止默认事件
     * - 为true时，触摸事件触发时，阻止默认事件；此时若在滚动容器中可阻止页面滚动
     */
    preventDefault?: boolean;
}
```

## TouchDetail

```ts
/**
 * 触摸详情
 * - `onTouch`回调方法中使用
 */
export type TouchDetail = {
    /** 当前状态 */
    status: TouchStatus;
    /**
     * 触摸启动时的对象信息
     * - 包含位置、时间戳、事件目标对象等
     */
    start: TouchTarget;
    /**
     * 上一次触摸事件对象信息
     * - 包含位置、时间戳、事件目标对象等
     */
    pre: TouchTarget;
    /**
     * 当前触摸事件对象信息
     * - 包含位置、时间戳、事件目标对象等
     */
    now: TouchTarget;
    /**
     * 移动距离信息
     * - 上次回调到现在
     * - 仅 status 为 move 时有值
     */
    move?: TouchDistance;
    /**
     * 整体移动距离信息
     * - 启动到现在
     * - status 为 start 时无值
     */
    total?: TouchDistance;
}
```

## TouchTarget

```ts
/** 触摸的目标对象信息 */
export type TouchTarget = {
    /**
     * 时间戳
     * - 单位毫秒
     */
    timestamp: number;
    /** 触发触摸事件的事件对象 */
    target: EventTarget;
    /**
     * 触摸点x轴位置
     * - 触摸结束、取消时，可能无值
     * - 触摸开始、移动时，有值
     */
    x: number;
    /**
     * 触摸点y轴位置
     * - 触摸结束、取消时，可能无值
     * - 触摸开始、移动时，有值
     */
    y: number;
};
```

## TouchStatus

```ts
/**
 * 触摸状态
 * - start      启动
 * - move       移动中
 * - end        已结束
 * - cancel     已取消
 */
export type TouchStatus = "start" | "move" | "end" | "cancel";
```

## TouchDistance

```ts
/**
 * 触摸移动距离
 * - 包含 时间、xy轴距离，xy轴速度
 */
export type TouchDistance = {
    /**
     * 当前时间戳
     * - 单位毫秒
     */
    timestamp: number;
    /**
     * 耗费时间
     * - 单位毫秒
     */
    time: number;
    /**
     * x轴移动距离
     * - 正负表示方向
     */
    x: number;
    /**
     * x轴移动速度
     * - `x` / `time`
     */
    vx: number;
    /**
     * y轴移动距离
     * - 正负表示方向
     */
    y: number;
    /**
     * y轴移动速度
     * - `y` / `time`
     */
    vy: number;
}
```

# 示例

```ts
import { useObserver } from "snail.view";

const observer = useObserver();
const scope = observer.onTouch(el, { preventDefault: true }, detail => {
    if (detail.status === "move") {
        console.log("本次移动", detail.move?.x, "总移动", detail.total?.x);
    }
});
const sizeScope = observer.onSize(el, ({ width, height }) => console.log(width, height));
scope.destroy();
sizeScope.destroy();
observer.destroy();
```

# 常见错误

- `onTouch` 绑定的 `options.preventDefault: true` 仅对 touch 事件生效，mouse 事件不调用 `preventDefault`。
- `onOverflow` / `onClient` 采用 100 ms 定时器轮询，不适合要求帧级实时的场景。
- 只销毁单个监听作用域而忘记销毁 observer 本身时，管理器上仍挂有子作用域引用；结束时调用 `observer.destroy()` 级联清理。
