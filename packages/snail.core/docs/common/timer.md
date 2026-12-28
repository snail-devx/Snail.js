# 方法

## useTimer

**核心用途**：创建与 [IScope](./scope.md#iscope) 绑定的定时器管理器，销毁时自动清理内部 `setTimeout` / `setInterval`。

**解决什么问题**：组件或业务销毁后遗留定时器是常见内存泄漏来源；本管理器每次创建的定时器都有独立作用域，既可单独取消，也可随管理器整体销毁。源码注释明确**不提供全局定时器对象**，因为涉及大量子 scope 的销毁，全局挂载不安全。

```ts
function useTimer(options?: Pick<ScopeOptions, "global">): ITimer & IScope
```

- `options`：见 [ScopeOptions](./scope.md#scopeoptions)。
- 返回：`ITimer & IScope`，被 `Object.freeze` 冻结；销毁时调用内部 `useScopes().destroy()` 级联销毁所有子定时器作用域。
- 实例方法见 [ITimer](#itimer)。实现差异：`onTimeout` 的 `destroy()` 调用 `clearTimeout`，回调经 `run()` 执行，异常会被捕获而不抛出；`onInterval` 的 `destroy()` 调用 `clearInterval`，回调直接调用，异常不受 `run()` 保护。
- **注意**：源码注释提示「还没有补充单元测试」，使用前建议自行验证边界场景。

# 类型定义

## ITimer

```ts
/**
 * 定时器接口，由 [useTimer](#usetimer) 实现。
 */
export interface ITimer {
    /**
     * 执行 timeout 操作，内部使用 `setTimeout` 实现；操作执行完成后自动销毁【作用域】
     * @param timeout 延迟时间，单位 ms
     * @param args 执行 `fn` 时传递的参数
     * 返回作用域，支持销毁定时器
     */
    onTimeout(fn: (...args: any[]) => void, timeout?: number, ...args: any[]): IScope;
    /**
     * 执行 interval 操作，内部使用 `setInterval` 实现
     * @param timeout 定时轮询时间，单位 ms
     * @param args 执行 `fn` 时传递的参数
     * 返回作用域，支持销毁定时器
     */
    onInterval(fn: (...args: any[]) => void, timeout?: number, ...args: any[]): IScope;
}
```

# 示例

```ts
import { useTimer } from "snail.core";

const timer = useTimer();

const t1 = timer.onTimeout((msg: string) => console.log(msg), 1000, "done");
t1.destroy(); // 提前取消

timer.onInterval(() => console.log("tick"), 500);

// 组件/业务结束时整体清理
timer.destroy();
```

# 常见错误

- 期望 `onInterval` 像 `onTimeout` 一样自动销毁；`onInterval` 会持续运行，必须手动 `destroy()` 返回的 `IScope` 或销毁管理器。
- 期望 `onInterval` 的回调异常被内部捕获；`onInterval` 直接调用函数（未包 `run`），而 `onTimeout` 包了 `run`。
- 期待导出全局定时器单例；源码注释明确不提供全局对象。
