# 方法

## useReactive

> 导入：`import { useReactive } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/reactive.ts` · 接口定义：`src/base/models/reactive-model.ts`（[`IReactiveManager`](#ireactivemanager)、[`ReactiveVar`](#reactivevar)）

### 说明

**核心用途**：响应式任务管理器，提供过渡变量、加载态与简化监听器三个便捷方法，返回的管理器同时是 `IScope`。

**解决什么问题**：针对 Vue 响应式开发中重复的「临时改变一个值再恢复」「异步任务期间开关 loading」「带生命周期清理的 watch」三类代码做封装，减少样板代码，并统一挂到作用域树上，组件卸载时自动清理定时器与监听。

**注意事项**：
- **必须在 Vue 组件的 `setup` 中调用**，否则 `useScopes()` 依赖的 `getCurrentScope()` 取不到值，作用域无法随组件销毁自动清理。
- 返回对象被 `Object.freeze` 冻结，同时是 `IScope`，`destroy()` 时会销毁其内部 `scopes` 组（清理所有由它创建的作用域）。
- [`ReactiveVar<T>`](#reactivevar) 为 `ShallowRef<T> | Ref<T>`；对仅读写 `.value` 的场景推荐 `ShallowRef`。

### 声明

```ts
function useReactive(): IReactiveManager & IScope
```

无参数。

### 返回

`IReactiveManager & IScope`（全新的【响应式管理器】+ 作用域）；实例方法见 [IReactiveManager](#ireactivemanager)。

### 示例

```ts
import { shallowRef } from "vue";
import { useReactive } from "snail.vue";

const { load, watcher, transition } = useReactive();
const loading = shallowRef(false);
const color = shallowRef("white");

await load(fetchData(), loading, 300); // 结束时延迟 300ms 再关闭 loading
watcher(() => loading.value, (newVal, oldVal) => console.log(oldVal, newVal));
transition(color, { from: "red", to: "white" }, 1000); // 1s 后自动恢复 white
```

### 生命周期与约束

- **必须在 Vue 组件的 `setup` 中调用**，否则 `getCurrentScope()` 无法取到值，作用域不会随组件销毁自动清理。
- `transition()` 的 `time` 到点后强制销毁内部作用域；若外部提前销毁返回的 `IScope`，也会立即把 `rv.value` 置为 `to`。
- `load()` 不吞掉任务异常：内部通过 `task.finally` 复位 `loading`，返回值来自 `wait<T>(task)`，调用方仍需按 `RunResult<T>` 或异常路径处理结果。

### 常见错误

- 在普通函数或组件外调用导致作用域泄漏 → 移到 `setup` 中调用，或手动 `destroy()`。
- `transition` 的 `effect` 传非对象 → 抛 `transition: effect must be an object.`。
- `load` 的 `task` 传非 Promise（如直接传普通函数调用结果）→ 抛 `task: task must be a Promise.`。
- 把 `watcher` 当作 Vue `watch` 的完全替代（如多源监听、immediate、flush 配置）→ 仅实现简化版本，复杂场景请直接使用 Vue `watch`。

# 类型定义

## IReactiveManager

`src/base/models/reactive-model.ts`；响应式任务管理器。

```ts
/**
 * 响应式任务管理器
 */
export interface IReactiveManager {
    /**
     * 响应式【过渡】变量值：`effect` 必须为对象；开始时立即设置 `rv.value = effect.from`，延迟 `time` ms 后强制销毁内部作用域；作用域销毁时（含提前调用返回的 `IScope.destroy()`）强制将 `rv.value` 置为 `effect.to` 并清理定时器。执行顺序为 `from` → `to`。
     */
    transition<T>(rv: ReactiveVar<T>, effect: { from: T, to: T }, time: number): IScope;

    /**
     * 响应式【加载】任务：`task` 必须是 Promise；任务开始时 `loading.value = true`，任务 `finally` 后（可选延迟 `delay` ms，仅 `delay > 0` 时生效）置 `loading.value = false`；返回 `wait<T>(task)` 的 `Promise<RunResult<T>>`，适合驱动 Loading 组件显隐。
     */
    load<T>(task: Promise<T>, loading: ReactiveVar<boolean>, delay: number): Promise<RunResult<T>>;

    /**
     * 监听器：基于 Vue `watch` 实现单个监听源的简化监听，`deep` 默认 `false`；自动进行生命周期管理，作用域销毁时自动 `stop`；返回监听作用域，可单独 `destroy()`。复杂监听逻辑请直接使用 Vue 的 `watch`。
     */
    watcher<T>(source: WatchSource<T>, callback: (newValue: T, oldValue: T) => void, deep?: boolean): IScope;
}
```

## ReactiveVar

`src/base/models/reactive-model.ts`；响应式变量类型。

```ts
/**
 * 响应式变量类型；对仅读写 `.value` 的场景推荐 `ShallowRef`
 */
export type ReactiveVar<T> = ShallowRef<T> | Ref<T>;
```
