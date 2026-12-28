# 方法

## useHook

**核心用途**：创建钩子函数管理器，按编码（code）注册并执行一组可中断的处理函数。

**解决什么问题**：把「插件式扩展点 + 执行顺序 / 数量选举 + 短路中断 + 异常隔离」封装为统一入口；注册关系本身也是 [IScope](./scope.md#iscope)，便于随组件或业务生命周期自动清理。

```ts
function useHook<HookCodes>(): IHookManager<HookCodes> & IScope
```

- `HookCodes`：钩子编码泛型，如联合字符串类型，用于约束 `register` / `runHook` 的 `code`。
- 返回：`IHookManager<HookCodes> & IScope`，被 `Object.freeze` 冻结；销毁时 `hookMap.clear()`。
- 实例方法见 [IHookManager](#ihookmanager)。实现差异：`register` 返回**独立作用域**，销毁该作用域仅将对应槽位置为 `undefined`（而非删除数组元素），避免外部 fn 多次注册时被一次清理误伤；管理器已销毁时 `runHook` 返回 `{ success: false, reason: "runHook: hook manager destroyed." }`，`runHookAsync` 逐个 `await` 后返回结果。
- 中断规则：单个钩子抛异常返回 `{ success: false, reason: "interrupted: hook function[index] run failed. reason: ...", ex }`；钩子返回 `false` 返回 `{ success: false, data: false, reason: "interrupted: hook function[index] return false." }`；全部正常返回 `{ success: true }`。
- **注意**：`runHook` 与 `runHookAsync` 每次执行都会输出 `console.log("start to run hook function. code: ...")`；中断时会输出 `console.error` 或 `console.warn`。

# 类型定义

## IHookManager

```ts
/**
 * 钩子函数管理器接口，由 [useHook](#usehook) 实现。
 */
export interface IHookManager<HookCodes> {
    /**
     * 注册钩子处理函数
     * @param fn 处理函数返回 `false` 时，终止后续钩子处理函数执行
     * 返回 scope 作用域，支持销毁处理函数
     */
    register(code: HookCodes, fn: HookFunction): IScope;
    /**
     * 移除指定的钩子；销毁此钩子的所有处理函数
     */
    remove(code: HookCodes);
    /**
     * 执行已注册的钩子
     * - 钩子处理函数无异步逻辑时，使用此方法
     * @param args 传递给钩子处理函数的参数
     * @returns 执行结果，不同情况返回值不一样，注意区分：
     * - 处理函数返回false： { success: false, data: false, reason }
     * - 处理函数发生异常：  { success: false, reason, ex};
     * - 其他情况正常执行：  { success: true };
     */
    runHook(code: HookCodes, options?: HookRunOptions, ...args: any[]): RunResult<false | undefined>;
    /**
     * 执行已注册的钩子
     * - 当钩子处理函数有异步逻辑时，等待结束再返回
     * - 不确定钩子函数是否异步时，推荐使用此方法，内部兼容同步、异步钩子处理函数
     * @param args 传递给钩子处理函数的参数
     * @returns 执行结果，不同情况返回值不一样，注意区分：
     * - 处理函数返回false： { success: false, data: false, reason }
     * - 处理函数发生异常：  { success: false, reason, ex};
     * - 其他情况正常执行：  { success: true };
     */
    runHookAsync(code: HookCodes, options?: HookRunOptions, ...args: any[]): Promise<RunResult<false | undefined>>;
}
```

- 执行选项见 [HookRunOptions](#hookrunoptions)，返回值 [RunResult](../base/function.md#runresult) 见基础模块说明。

## HookFunction

```ts
/**
 * 钩子处理函数类型。
 */
export type HookFunction = (...args: any[]) => HookFunctionReturn;
```

## HookFunctionReturn

```ts
/**
 * 钩子处理函数返回值类型：返回 `false` 终止后续钩子；返回 `Promise<false>` 时外部需使用 `runHookAsync`；返回其他值继续执行。
 */
export type HookFunctionReturn = false | undefined | Promise<false | undefined>;
```

## HookRunOptions

```ts
/**
 * 执行钩子时的配置选项。
 */
export type HookRunOptions = {
    /**
     * 钩子处理函数的执行模式：
     * - One：单个，运行钩子的一个处理函数，注册多个时，根据order模式选举
     * - All：所有：运行钩子的所有处理函数，执行顺序根据order模式选举
     * - 默认值：All
     */
    mode?: "one" | "all";
    /**
     * 钩子处理函数的执行顺序
     * - Asc：按照注册顺序执行；mode为One模式时，仅取第一个执行
     * - Desc：按照注册顺序反序执行：mode为One模式时，仅取最后一个执行
     * - 默认值：Asc
     */
    order?: "asc" | "desc";
};
```

- **注意**：`options` 仅在注册数超过 1 时才参与选举；未传 `options` 时始终按注册顺序执行全部。

# 示例

```ts
import { useHook } from "snail.core";

type Hooks = "beforeSubmit" | "afterSubmit";
const hooks = useHook<Hooks>();

const scope = hooks.register("beforeSubmit", () => {
    console.log("validate");
});

hooks.register("beforeSubmit", async () => false); // 中断后续钩子

const r1 = await hooks.runHookAsync("beforeSubmit", { order: "desc" });
// { success: false, data: false, reason: "interrupted: hook function[0] return false." }

scope.destroy(); // 仅注销第一个注册
hooks.destroy(); // 清空全部
```

# 常见错误

- 注册了异步钩子（返回 `Promise<false>`）却调用 `runHook`：同步方法不会 `await`，返回的 Promise 恒不等于 `false`，中断失效；应使用 `runHookAsync`。
- 把 `register` 返回的 `IScope` 当成管理器本身销毁；该作用域只注销本次注册，销毁管理器需调用 `useHook()` 返回值的 `destroy()`。
- 传入 `HookRunOptions` 但只有 1 个处理函数时期待 `mode: "one"` 或 `order: "desc"` 产生差异；选举在数量 ≤ 1 时直接跳过。
- 把 `runHook` 的成功等同于「所有钩子都返回了数据」；正常结束时 `data` 为 `undefined`，`success: true` 仅表示未被中断。

