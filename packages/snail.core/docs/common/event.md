# 方法

## useEvent

**核心用途**：创建全新、隔离的事件管理器实例，并挂载 [IScope](./scope.md#iscope)。

**解决什么问题**：把事件的注册、一次性监听、注销、触发与销毁收拢到一个闭包实例中；刻意不用 `class`，避免编译为 JS 后私有属性挂载到 `this` 上被外部直接篡改事件数组。

```ts
function useEvent(options?: Pick<ScopeOptions, "global">): IEventManager & IScope
```

- `options`：见 [ScopeOptions](./scope.md#scopeoptions)。
- 返回：`IEventManager & IScope`，且被 `Object.freeze` 冻结；销毁时清空所有事件句柄。
- 实例方法见 [IEventManager](#ieventmanager)。实现差异：`on` 以 `name + handle` 为唯一键，重复注册以第一次为准；`once` 触发后先 `off` 再调用原句柄；`trigger` 默认以 `setTimeout(runHandles, 0, ...)` 异步触发，传 `sync = true` 则同步执行。
- 运行细节：`trigger` 构造冻结的 `EventSender`（含 `newId()`、`type`、`data`、`stopPropagation()`），逐个以 `run(handle, data, sender)` 执行；单个句柄抛异常时输出 `console.error("trigger error;", "evtName:", sender.type, ";ex:", rt.ex)` 并继续后续句柄；调用 `sender.stopPropagation()` 后中断剩余句柄。
- **注意**：所有方法在管理器销毁后调用会抛 `on: event manager destroyed.` / `once: ...` / `trigger: ...` 异常（`off` 的错误文案也是 `once: event manager destroyed.`）。

## event

**核心用途**：全局事件管理器，等价于 `useEvent({ global: true })`。

**解决什么问题**：为跨模块通信提供免初始化的共享事件总线；仍可通过 `event.destroy()` 清理，但按 `global` 语义不应随意销毁。

```ts
const event: IEventManager = useEvent({ global: true });
```

# 类型定义

## IEventManager

```ts
/**
 * 事件管理器接口，由 [useEvent](#useevent) 与 [event](#event) 实现。
 */
export interface IEventManager {
    /**
     * 监听事件；`name + handle` 重复注册以第一次为准
     * 返回自身，方便链式调用
     */
    on<T>(name: string, handle: EventHandle<T>): IEventManager;
    /**
     * 监听事件；仅监听一次，触发一次后自动销毁监听
     * 返回自身，方便链式调用
     */
    once<T>(name: string, handle: EventHandle<T>): IEventManager;
    /**
     * 销毁事件；`handle` 传 `null` 则清空此事件的所有句柄
     * 返回自身，方便链式调用
     */
    off(name: string, handle?: EventHandle<any>): IEventManager;
    /**
     * 触发事件
     * @param sync 是否同步触发，默认异步（`setTimeout`）
     * 返回自身，方便链式调用
     */
    trigger<T>(name: string, data?: T, sync?: boolean): IEventManager;
}
```

## EventHandle

```ts
/**
 * 事件处理句柄类型：`data` 为触发时传入的事件数据，`sender` 见 [EventSender](#eventsender)。
 */
export type EventHandle<T> = (data: T, sender: EventSender<T>) => void;
```

## EventSender

```ts
/**
 * 事件对象信息，由 `trigger` 构造并 `Object.freeze` 冻结后传给每个句柄。
 */
export type EventSender<T> = {
    /**
     * 事件唯一id值
     */
    id: string;
    /**
     * 事件名
     */
    type: string;
    /**
     * 事件数据
     */
    data: T;
    /**
     * 阻止事件冒泡；继续执行
     */
    stopPropagation(): void;
};
```

- 实现差异：`id` 由 `newId()` 生成；`stopPropagation()` 实际会 break 当前事件的句柄循环，并非源码注释所说的「继续执行」。

# 示例

```ts
import { useEvent, event } from "snail.core";

const bus = useEvent();
bus.on("login", (user, sender) => console.log(sender.id, user))
   .once("logout", () => console.log("bye"));

bus.trigger("login", { name: "Tom" }, true); // 同步触发
bus.trigger("logout");
bus.destroy(); // 清空所有监听

event.on("global:refresh", () => console.log("refresh"));
```

# 常见错误

- 期望 `trigger` 默认同步执行；默认是 `setTimeout` 异步触发，需要同步时传第三个参数 `sync = true`。
- 对同一个事件名重复 `on` 同一个函数引用，期望触发两次；`name + handle` 为唯一键，重复注册以第一次为准。
- 调用 `sender.stopPropagation()` 只期望阻止冒泡而继续执行当前事件的其余句柄；实际会中断当前事件剩余句柄。
- 在管理器 `destroy()` 后继续 `on` / `once` / `trigger`，会直接抛错。
