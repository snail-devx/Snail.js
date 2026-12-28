# 方法

## useElastic

**核心用途**：为内容元素提供基于 `transform` 的弹性滚动（触摸拖动、惯性补偿、边界回弹与停靠），并随 `IScope` 自动清理监听。

**解决什么问题**：移动端触摸滚动到顶 / 到底后需要弹性阻尼与下拉刷新停靠位，原生 `overflow` 无法满足；本方法把触摸计算、惯性估算、停靠与尺寸变化刷新收敛到一个管理器。

```ts
function useElastic(target: HTMLElement, options: ElasticBaseOptions, fn?: (detail: ElasticDetail) => void): IElasticManager & IScope
```

- `target` 必须为 `Element`，且**必须有 `parentElement`**：触摸事件监听挂在 `target.parentElement` 上，滚动边界也按父容器与 `target` 的 `getBoundingClientRect()` 计算。
- `options`：见 [ElasticBaseOptions](#elasticbaseoptions)，含 [TouchOptions](observer.md#touchoptions) 的 `preventDefault`。初始化时做浅拷贝并 `Object.freeze`，默认值：`elastic: "both"`、`distance: 200`（取绝对值）、`factor: 0.8`（限定 `0.1–1`，超出回退 `0.8`）、`dock` 四边均为 `0`。
- `fn` 可选，回调传入冻结的 [ElasticDetail](#elasticdetail)；回调抛异常只输出 `console.error`，不中断滚动流程。
- 实例方法见 [IElasticManager](#ielasticmanager)。实现差异：
  - `scrollTo(x, y)`：先按 `elastic` 方向过滤与边界校正，再以 `transform 0.4s ease-out` 动画更新位置。
  - `scrollIntoView(el)`：仅当 `target.contains(el)` 时按两者 `getBoundingClientRect()` 差值调用 `scrollTo`。
  - `dock(options?)`：重置四边停靠值，未传或无效值按 `0` 处理；用于下拉刷新 / 上拉加载时二次控制。
  - `refresh()`：按当前位置重新计算停靠点并带动画更新，避免容器尺寸变化后漂移。
- 状态流转：`start`（触摸开始，清动画并记录起点）→ `scroll`（移动中，按 `detail.total` 无动画更新）→ 可选 `inertia`（结束距上次 move < 10 ms 时按 `vx * 400` / `vy * 400` 估算惯性）→ `end`（有惯性延迟 400 ms，否则立即停靠到 `end` 位置）。
- 内部使用 `useObserver()` 监听 `onTouch(target.parentElement, ...)` 与 `onSize(target, refresh)`，销毁时级联销毁观察者。

# 类型定义

## IElasticManager

```ts
/**
 * 接口：弹性滚动管理器
 * - 自动实现弹性滚动效果管理
 * - 外部可基于管理器暴露方法，操作滚动效果
 */
export interface IElasticManager {
    /**
     * 滚动到指定位置
     * @param x x轴位置，为空不滚动x轴
     * @param y y轴位置，为空不滚动y轴
     */
    scrollTo(x: number | undefined, y: number | undefined): void;
    /** 将子元素滚动到视图内 */
    scrollIntoView(el: HTMLElement): void;
    /**
     * 重置dock配置
     * - 用于在下拉刷新和上拉加载时，进行二次控制
     * @param options 新的dock配置，不传入则取消dock控制
     */
    dock(options?: ElasticDockOptions): void;
    /**
     * 刷新
     * - 重新计算位置，避免漂移出去
     * - 如在滚动区域大小发生变化时刷新位置
     */
    refresh(): void;
}
```

## ElasticBaseOptions

```ts
/** 弹性滚动基础配置选项 */
export type ElasticBaseOptions = TouchOptions & {
    /**
     * 弹性效果启动配置
     * - x 仅在x轴方向上启用弹簧效果
     * - y 仅在y轴方向上启用弹簧效果
     * - both ：同时启用x轴和y轴的弹簧效果
     */
    elastic: "x" | "y" | "both";
    /**
     * 弹性效果距离
     * - 到顶、到底后，还能滚动多长距离
     * - 默认200
     */
    distance?: number;
    /**
     * 弹性因子
     * - 到顶、到底后触发弹簧效果，此时移动距离的弹性因子
     * - 取值范围 0.1-1，值越大，弹性越小，移动距离越短
     * - 默认 0.8
     */
    factor?: number;
    /**
     * 弹性停靠配置
     * - 在滚动结束后，根据配置项，将滚动位置停靠到指定位置
     * - 不传入则默认；无特殊需求不建议传入
     */
    dock?: ElasticDockOptions;
}
```

## ElasticDetail

```ts
/**
 * 弹性滚动的详情
 * - 在回调通知使用方时的参数对象
 */
export type ElasticDetail = {
    /** 弹性滚动状态 */
    status: ElasticStatus;
    /**
     * 滚动位置
     * - 内容元素相对容器元素的位置
     */
    position: ElementPosition;
    /**
     * 当前的触摸滚动信息
     * - 外部可给基于此判断滚动方向等细节
     */
    touch: TouchDetail;
}
```

## ElasticStatus

```ts
/**
 * 弹性滚动的状态
 * - start      开始滚动：触摸开始
 * - scroll     正在滚动：触摸移动移动中
 * - inertia    惯性补偿偏移解阶段：触摸滚动已结束，但速度触摸速度较快，会做一个补偿偏移量
 * - end        弹性滚动结束
 */
export type ElasticStatus = "start" | "scroll" | "inertia" | "end";
```

## ElasticDockOptions

```ts
/** 弹性滚动时的停靠配置 */
export type ElasticDockOptions = {
    /**
     * 弹性滚动到最左侧停靠位置
     * - 等于0：则贴合容器左侧
     * - 大于0：则左侧留白指定距离
     * - 小于0：则左侧遮住指定距离
     * - 无效/未设置：按等于0处理
     */
    left?: number;
    /**
     * 弹性滚动到最右侧时的停靠位置
     * - 等于0：则贴合容器右侧
     * - 大于0：则右侧留白指定距离
     * - 小于0：则右侧遮住指定距离
     * - 无效/未设置：按等于0处理
     */
    right?: number;
    /**
     * 弹性滚动到最顶部时的停靠位置
     * - 等于0：则贴合容器顶部
     * - 大于0：则顶部留白指定距离
     * - 小于0：则顶部遮住指定距离
     * - 无效/未设置：按等于0处理
     */
    top?: number;
    /**
     * 弹性滚动到最底部时的停靠位置
     * - 等于0：则贴合容器底部
     * - 大于0：则底部留白指定距离
     * - 小于0：则底部遮住指定距离
     * - 无效/未设置：按等于0处理
     */
    bottom?: number;
}
```

# 示例

```ts
import { useElastic } from "snail.view";

const manager = useElastic(el, { elastic: "y", distance: 200, factor: 0.8 }, ({ status, position }) => {
    if (status === "end" && position.y > 60) {
        // 下拉刷新：临时给顶部留白，完成后复位
        manager.dock({ top: 60 });
        loadData().finally(() => manager.dock());
    }
});
manager.scrollTo(undefined, 0);
manager.refresh();
manager.destroy();
```

# 常见错误

- `target` 没有父元素（如尚未挂载到 DOM）时调用 `useElastic` 会在计算边界时报错，应在挂载后调用。
- `dock()` 修改的是初始化时创建的 `dock` 对象；`scrollIntoView` 对不在 `target` 子树内的元素静默忽略。
- `elastic` 为 `"x"` 或 `"y"` 时另一轴的位置会被强制置 `undefined`，不会更新对应轴的 `transform`。
