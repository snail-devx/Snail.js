# 方法

## isPromise

**核心用途**：判断数据是否为 `Promise`。

**解决什么问题**：兼容原生 `Promise` 与原型链被修改过的 Promise 对象（如 `IAsyncScope`），供 `wait`、`polling`、`useAsyncScope` 等内部统一识别异步任务。

```ts
function isPromise(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`data instanceof Promise || getType(data) === "[object Promise]"` 时为 `true`。
- **注意**：**不支持普通 thenable 对象**（源码注释明确说明曾考虑 `likeAs` 参数后放弃）；只有 `instanceof Promise` 或 `[object Promise]` 才算。

## defer

**核心用途**：创建可外部手动 resolve / reject 的延迟对象。

**解决什么问题**：把 `new Promise` 的 `resolve` / `reject` 暴露出来，便于在回调、超时、轮询等场景主动结束异步任务；返回对象被 `Object.freeze` 冻结。

```ts
function defer<T>(): FlatPromise<T>
```

- 返回：`FlatPromise<T>`，包含 `promise`、`resolve`、`reject` 三个字段（类型定义见下方 [FlatPromise](#flatpromise)）。

## delay

**核心用途**：延迟指定毫秒后 resolve。

**解决什么问题**：配合 `await` 实现固定时长等待，替代手写 `new Promise(resolve => setTimeout(...))`。

```ts
function delay(timeout?: number): Promise<boolean>
```

- `timeout`：延迟毫秒数，直接传给 `setTimeout`；省略时为 `0`（下一轮事件循环）。
- 返回：`Promise<boolean>`，始终 resolve 为 `true`。

## wait

**核心用途**：等待任务执行结果，并把成功 / 失败统一转换为 `RunResult<T>`。

**解决什么问题**：调用方 `await` 后无需 `try / catch`；Promise 成功或失败都体现在返回结果对象中，适合统一结果处理链路。

```ts
function wait<T>(task: Promise<T> | T): Promise<RunResult<T>>
```

- `task`：要等待的 Promise 或同步值。
- 返回：`Promise<RunResult<T>>`，**永远不会 reject**：
  - 非 Promise 输入：直接 `{ success: true, data: task }`；
  - Promise resolve：`{ success: true, data }`；
  - Promise reject：经 `buildResultByError` 转换为 `{ success: false, ex?, reason }` 并输出 `console.error`。
- **注意**：`RunResult` 定义见 [function.md](./function.md#runresult)。

# 类型定义

## FlatPromise

```ts
/**
 * Promise 展开对象类型，由 [defer](#defer) 返回。
 */
export type FlatPromise<T> = {
    /**
     * promise对象，可then接收执行结果
     */
    promise: Promise<T>;
    /**
     * 通知 promise 执行成功，`data` 为执行结果数据
     */
    resolve: (data: T) => any;
    /**
     * 通知 Promise 执行失败，`reason` 为失败原因
     */
    reject: <T>(reason: T) => any;
};
```

- reject 的 reason 使用独立泛型，可传任意失败原因。

## AsyncResult

```ts
/**
 * 异步操作结果类型，表示「可主动终止的异步任务」，如 HTTP 请求、弹窗、轮询等。
 */
export type AsyncResult<T> = Promise<T> & {
    /**
     * 调用方，终止操作执行
     */
    stop(): void;
};
```

- [polling](./function.md#polling) 的返回值即使用该类型。

# 示例

```ts
import { defer, delay, wait, isPromise } from "snail.core";

const d = defer<string>();
setTimeout(() => d.resolve("ok"), 100);
await d.promise;

await delay(50);
const result = await wait(Promise.reject(new Error("boom")));
// { success: false, ex: Error("boom"), reason: "boom" }
isPromise(d.promise); // true
```

# 常见错误

- 把类 Promise（仅实现 `then` 的自定义对象）传给 `wait` 或 `useAsyncScope`，`isPromise` 会判为 `false`，`wait` 会把它当成同步数据直接返回。
- 期望 `wait` 的返回 Promise 进入 `catch` 分支；失败已转为 `success: false` 的 `RunResult`。
- 误以为 `delay()` 会等待 1 秒；不传参数时 `timeout` 为 `undefined`，等价于 `0`。

