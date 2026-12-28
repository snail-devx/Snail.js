# 方法

## useAnimation

**核心用途**：创建与 `IScope` 绑定的动画管理器，按 `from → to → end` 顺序对元素执行过渡样式动画。

**解决什么问题**：把 class / inline style 的过渡执行与清理包进独立作用域，组件销毁时可提前终止动画并复位样式；刻意不提供全局动画管理器，避免大量子作用域长期挂在全局。

```ts
function useAnimation(options?: Pick<ScopeOptions, "global">): IAnimationManager & IScope
```

- `options`：仅支持 `global`（来自 `snail.core` 的 `ScopeOptions`），默认 `false`。
- 返回 `IAnimationManager & IScope`，被 `Object.freeze` 冻结；销毁时级联销毁所有动画子作用域。
- 实例方法见 [IAnimationManager](#ianimationmanager)。实现差异：`transition` 的 `effect` 非对象会抛 `transition: effect must be an object.`；`time` 仅 `> 0` 时生效，否则按 `200` ms；先清理 `to` / `end` 样式，设置 `from`，1 ms 后异步设置 `to`，到时或提前销毁作用域时清理 `from` / `to` 并保留 `end`，同时清理两个定时器。

## useAnimationFrame

**核心用途**：用 `requestAnimationFrame` 调度 DOM 视图更新，支持单例节流与队列两种执行模式。

**解决什么问题**：把拖拽、弹性滚动等高频视图更新合并到动画帧中执行，避免每帧多次重排；回调异常不会中断后续帧。

```ts
function useAnimationFrame<T>(mode: "singleton" | "queue", fn: (data: T) => void): IAnimationFrameManager<T> & IScope
```

- `mode`：`"singleton"` 只取当前队列最新数据执行一次（节流）；其他值一律按 `"queue"` 处理，依次执行本帧全部数据。
- `fn` 必须为函数，否则抛错；`fn` 抛异常时由内部 `run()` 捕获并输出 `console.error("run animation frame error", ex)`。
- 返回 `IAnimationFrameManager<T> & IScope`，被 `Object.freeze` 冻结；实例方法见 [IAnimationFrameManager](#ianimationframemanager)。
- 销毁时若有待执行帧，调用 `cancelAnimationFrame` 取消。
- 推荐只用于 DOM 视图操作，不要在回调中执行耗时任务，否则会阻塞动画帧。

# 类型定义

## IAnimationManager

```ts
/**
 * 动画管理器
 */
export interface IAnimationManager {
    /**
     * 过渡动画：从初始样式变为目标样式
     * - 执行顺序 from - to - end
     * - 开始动画时，清理 to end 操作样式，设置 from 再设异步置 to 样式
     * - 动画结束后，清理 from to 操作样式，保留 end 样式
     * @param time 动画持续时长，单位ms，默认200ms；动画结束后销毁作用域
     * @returns 动画作用域
     * @example 将div的高度在1s内从100px变为200px。动画结束后保持200px高度，则可以使用如下代码：
     * transition(el,{
     *      from: { transition: "height 1s ease", "overflow": "hidden", height: "100px" },
     *      to: { height: "200px" },
     *      end: { height: "200px" }
     * }, 1000);
     */
    transition(el: HTMLElement, effect: TransitionEffect<CSS>, time?: number): IScope;
}
```

## IAnimationFrameManager

```ts
/**
 * 动画帧管理器
 * - 封装 requestAnimationFrame 方法，进行一些css，视图更新操作
 * - 如拖拽、弹性滚动时的视图更新，在requestAnimationFrame中执行更顺滑
 * @typeparam T 要使用动画帧数据类型
 */
export interface IAnimationFrameManager<T> {
    /** 添加要使用动画帧的数据 */
    add(data: T): void;
}
```

## TransitionEffect

```ts
/**
 * 过渡动画效果配置信息
 * - 执行顺序 from - to - end
 * - 支持泛型，扩展更通用的过渡表述场景
 */
export type TransitionEffect<T> = {
    /**
     * 过渡动画开始样式
     * - 支持 class 、style 样式属性
     * - 如 高度 从 100 到 200；100 则为动画开始样式
     */
    from: T;
    /**
     * 过渡动画目标样式
     * - 支持 class 、style 样式属性
     * - 如 高度 从 100 到 200；200 则为动画目标样式
     */
    to: T;
    /**
     * 动画结束样式
     * - 支持 class 、style 样式属性
     */
    end?: T;
}
```

# 示例

```ts
import { useAnimation, useAnimationFrame } from "snail.view";

const animation = useAnimation();
const scope = animation.transition(el, {
    from: { transition: "height 1s ease", overflow: "hidden", height: "100px" },
    to: { height: "200px" },
    end: { height: "200px" }
}, 1000);
scope.destroy(); // 提前结束：清理 from/to，保留 end

// 高频位置更新：合并到动画帧
const frame = useAnimationFrame<{ x: number; y: number }>("queue", ({ x, y }) => {
    el.style.transform = `translate(${x}px, ${y}px)`;
});
frame.add({ x: 10, y: 20 });
frame.destroy();
```

# 常见错误

- `transition` 的 `effect` 传 `null` 或非对象会抛错；`from` / `to` 需为 [CSS](css.md#css) 合法值。
- 期望动画结束后回到初始样式时不要配置 `end`，否则 `end` 样式会保留在元素上。
- `useAnimationFrame` 的 `fn` 内部抛错不会向外抛出，只输出 `console.error`，需自行排查控制台。
