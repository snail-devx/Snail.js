# 方法

## mountScope

**核心用途**：通过 `Object.defineProperties` 把 [IScope](#iscope) 只读、不可枚举地挂载到任意对象上。

**解决什么问题**：让 `IEventManager`、`IHttpClient`、`IScriptManager` 等接口实例获得统一的生命周期与销毁能力，而不改变其原有结构。

```ts
function mountScope<T>(target: T, options?: ScopeOptions): T & IScope
```

- `target`：要挂载作用域的对象；非 `object` 时抛 `mountScope: target must be an Object.`。
- `options`：见 [ScopeOptions](#scopeoptions)。
- 挂载的属性与方法见 [IScope](#iscope)，均 `enumerable: false`：`global` / `destroyed` 为只读 getter；`onDestroy(fn)` 在已销毁时立即以 `run(fn)` 执行并返回 target 自身；`destroy()` 先置 `destroyed = true`，再清空句柄数组后遍历执行 `run`（先清空避免回调中再注册导致死循环）。
- 挂载时会触发 `onMountScope` 注册的所有监听回调。

## onMountScope

**核心用途**：监听所有新挂载的作用域。

**解决什么问题**：便于框架层（如 Vue）在组件销毁时自动托管新创建的 scope，无需逐个手动登记。

```ts
function onMountScope(fn: (scope: IScope) => void): void
```

- `fn`：挂载完成后执行的回调，参数为当前的 `scope` 实例；非函数抛 `onMountScope: fn`。
- **注意**：监听数组为模块级全局数组，无取消注册方法；`mountScope` 内部以 `run(fn, scope)` 执行，回调异常被捕获不影响后续挂载。

## useScope

**核心用途**：创建全新的独立作用域对象。

```ts
function useScope(options?: ScopeOptions): IScope
```

- 内部以 `Object.create(null)` 创建无原型对象，再执行 `mountScope`，`type` 默认 `"IScope"`。
- `options`：见 [ScopeOptions](#scopeoptions)。

## useScopes

**核心用途**：创建作用域组，统一管理多个子作用域，父销毁时级联销毁所有子作用域。

```ts
function useScopes(options?: ScopeOptions): IScopes
```

- 实例方法见 [IScopes](#iscopes)。实现差异：`add` 监听子作用域的 `onDestroy` 自动从组中移除，重复添加直接返回 `child`，父已销毁时抛 `useScopes.add: scopes destroyed.`；销毁时先备份 `[...children.keys()]` 并 `children.clear()`，再逐个 `destroy()`，避免遍历过程中 `remove` 影响 Map 索引。

## useAsyncScope

**核心用途**：给 Promise 挂载作用域，并在任务结束时自动销毁。

**解决什么问题**：把异步任务与取消 / 清理能力绑定（`scope.destroy()` 可提前终止），任务完成或失败后通过 `task.finally(scope.destroy)` 自动释放。

```ts
function useAsyncScope<T>(task: Promise<T>): IAsyncScope<T>
```

- `task`：必须是原生 `Promise`（`isPromise` 校验），否则抛 `useAsyncScope: task must be a Promise.`。
- 返回：`IAsyncScope<T>`，既是 `Promise<T>` 又具备 `IScope` 能力；`type` 为 `"IAsyncScope"`。
- **注意**：`destroy()` 只是触发清理回调并标记 `destroyed = true`，**不会取消底层 Promise 的执行**。

## useKeyScope

**核心用途**：按 key 维护至多一个活动作用域，支持复用或先销毁旧作用域再创建。

**解决什么问题**：同一业务 key 的并发控制，避免重复创建资源；**已废弃**，推荐使用 [useScopeCtrl](#usescopectrl)。

```ts
/** @deprecated 推荐使用 useScopeCtrl */
function useKeyScope<T>(key: T, reuse: boolean): KeyScopeUseResult
```

- `key`：作用域 Key，同 key 至多存在一个作用域。
- `reuse`：`true` 复用已存在的 scope；`false` 先销毁旧 scope 再新建。
- 返回：`{ scope, reuse: !isNew }`，其中 `reuse` 表示本次是否复用了已有作用域。
- 作用域销毁时自动从 `KEY_SCOPE_MAP` 删除对应 key。

## checkScope

**核心用途**：检测作用域是否已销毁，已销毁则抛异常。

```ts
function checkScope(scope: IScope, message: string): true
```

- `scope`：要检测的 `IScope` 对象。
- `message`：抛错文案；未销毁时返回 `true`。

## isScope

**核心用途**：判断对象是否为 [IScope](#iscope) 对象。

```ts
function isScope(scope: any): boolean
```

- 判断依据：对象存在 `onDestroy` 与 `destroy` 两个函数属性；传入假值返回 `false`。

## useScopeCtrl

**核心用途**：作用域控制器，确保同一时间只运行一个异步任务作用域（同 key 复用、异 key 抢占）。

**解决什么问题**：为弹窗、重复点击等并发 / 节流场景提供统一的作用域管理，业务代码不必为每个弹窗单独维护临时 scope 变量与并发状态。

```ts
function useScopeCtrl(): IScopeController & IScope
```

- `run` 签名见 [IScopeController](#iscopecontroller)；实现按 `key` 分三种情况：当前无活动作用域时执行 `fn()` 并保存 `key`，返回 `wait(curScope)`；`key` 相同则直接返回 `{ success: false, data: undefined, reason: "same key scope is running" }`；`key` 不同则先 `curScope.destroy()`，再执行 `fn()`。
- 控制器自身也是 `IScope`，销毁时会销毁当前仍在运行的作用域。
- 返回值被 `Object.freeze` 冻结。

# 类型定义

## IScope

```ts
/**
 * 作用域接口，约束资源销毁能力。
 */
export interface IScope {
    /**
     * 是否是全局作用域
     * - 为 `true` 时：标记为全局作用域，不要随意销毁，应该在程序全生命周期中存在
     * - 为 `false` 时：表示临时作用域，调用结束后即时销毁
     */
    global: Readonly<boolean>;
    /**
     * 【作用域】是否已经销毁；外部只读，不可修改
     */
    destroyed: Readonly<boolean>;
    /**
     * 监听【作用域】销毁，`destroy` 方法执行时触发
     * 返回【作用域】自身，方便链式调用
     */
    onDestroy(fn: () => void): IScope;
    /**
     * 销毁【作用域】
     */
    destroy(): void;
}
```

## ScopeOptions

```ts
/**
 * 构建作用域时的配置选项，用于 `useXXX` 与 [mountScope](#mountscope)。
 */
export type ScopeOptions = {
    /**
     * 见 [IScope](#iscope) 的 `global`；默认 `false`
     */
    global?: IScope["global"];
    /**
     * 作用域的类型，作为 `Object.prototype.toString.call(target)` 的返回值（实际作为 `Symbol.toStringTag` 使用）
     * 不传入则忽略
     */
    type?: string;
};
```

## IScopes

```ts
/**
 * 作用域组接口，继承 `IScope`，内部管理多个子作用域，在自身销毁时自动销毁所有子作用域。
 */
export interface IScopes extends IScope {
    /**
     * 添加【子作用域】；当前作用域销毁时自动执行子作用域的 `destroy` 方法
     * 返回传入的 `child` 对象，方便链式调用
     */
    add<T extends IScope>(child: T): T;
    /**
     * 移除【子作用域】，不再由当前作用域管理
     */
    remove(child: IScope): void;
    /**
     * 获取全新的【子作用域】，内部执行 `add` 加入当前【作用域组】
     */
    get(): IScope;
}
```

## IAsyncScope

```ts
/**
 * 异步作用域接口，继承 `Promise<T>` 与 `IScope`，异步任务完成后自动执行 `destroy` 销毁作用域。
 */
export interface IAsyncScope<T> extends Promise<T>, IScope { }
```

## KeyScopeUseResult

[useKeyScope](#usekeyscope) 的返回结果。

```ts
export type KeyScopeUseResult = {
    /**
     * 作用域对象
     */
    scope: IScope;
    /**
     * scope 是复用的吗
     * - `true` 复用已存在的
     * - `false` 新创建的
     */
    reuse: boolean;
};
```

## IScopeController

- 组件有多个弹窗业务时，不用每个弹窗业务拿一个临时变量管理 scope 状态和并发控制
- 事件重复点击节流场景，避免重复点击导致的作用域滥用问题

```ts
/**
 * 作用域控制器接口，由 [useScopeCtrl](#usescopectrl) 实现：同一时间只有一个作用域运行，适用于并发 / 节流控制场景（如多个弹窗业务、重复点击节流）。
 */
export interface IScopeController {
    /**
     * 运行任务
     * @param key 作用域 Key：相同 key 的作用域对象复用直到销毁；不同 key 的作用域，先销毁之前运行的，再执行当前运行
     * @returns 运行情况，`success` 为 `true` 时表示本次成功运行了，此时可从 `data` 取本次运行结果数据
     */
    run<T>(key: string, fn: () => IAsyncScope<T>): Promise<RunResult<T>>;
}
```

- run 返回 [RunResult](../base/function.md#runresult)；注释提及后期支持配置并发数量，当前实现固定为 1。

# 示例

```ts
import { useScope, useScopes, useAsyncScope, useScopeCtrl, mountScope } from "snail.core";

const scope = useScope();
scope.onDestroy(() => console.log("cleanup"));
scope.destroy();

const group = useScopes();
const child = group.get();
group.destroy(); // 自动销毁 child

const task = useAsyncScope(Promise.resolve("done"));
await task; // 完成后 task.destroyed === true

const ctrl = useScopeCtrl();
const r = await ctrl.run("dialog", () => useAsyncScope(Promise.resolve(123)));
// { success: true, data: 123 }

const custom = mountScope({ name: "service" }, { type: "IMyService" });
custom.destroy();
```

# 常见错误

- 把 `useAsyncScope(...).destroy()` 当成取消 Promise 的手段；`destroy()` 只触发清理回调并标记 `destroyed`，底层异步任务仍会继续运行。
- 在 `useScopeCtrl().run` 的 `fn` 中返回普通 Promise 而非 `IAsyncScope`；`fn` 应返回 `useAsyncScope(...)` 包装后的对象，否则无法参与抢占与销毁控制。
- 在新代码中继续调用已废弃的 `useKeyScope`；应改用 `useScopeCtrl`。
- 在 `useScopes` 已销毁后调用 `add` / `get`，会抛 `useScopes.add: scopes destroyed.` / `useScopes.get: scopes destroyed.`。
