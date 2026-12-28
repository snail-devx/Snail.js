# 方法

## isFunction

**核心用途**：判断数据是否为函数。

**解决什么问题**：`getType` 同时识别 `[object Function]` 与 `[object AsyncFunction]`，因此同步函数与 `async` 函数都返回 `true`。

```ts
function isFunction(data: any): boolean
```

- `data`：待判断的数据。
- 返回：同步函数或异步函数返回 `true`，否则返回 `false`。

## mustFunction

**核心用途**：校验参数必须是函数，否则抛错。

```ts
function mustFunction(data: any, paramName: string): boolean
```

- `data`：要验证的数据。
- `paramName`：参数名，用于拼接 `${paramName} must be a function.`。
- 返回：校验通过返回 `true`；否则抛 `Error`。

## correctFunction

**核心用途**：校正函数——`func` 不是函数时返回 `newValue`。

```ts
function correctFunction<T extends Function>(func: any, newValue?: T): T
```

- `func`：要校正的方法。
- `newValue`：`func` 无值时的替代函数；可选。
- 返回：校正后的函数；未传 `newValue` 且 `func` 非函数时实际返回 `undefined`（类型标注未体现）。

## run

**核心用途**：同步执行函数并自动捕获异常，返回 `RunResult<T>`。

**解决什么问题**：把 `try / catch` 收敛为统一结果对象，避免业务代码为每个函数调用写异常分支；同时校验 `func` 必须是函数。

```ts
function run<T>(func: (...args: any[]) => T, ...args: any[]): RunResult<T>
```

- `func`：要运行的方法。
- `args`：传递给 `func` 的参数；内部通过 `func.apply(this, args)` 调用，保留当前 `this`。
- 返回：成功 `{ success: true, data }`；失败由 `buildResultByError` 生成 `{ success: false, ex?, reason }`，并输出 `console.error("run func failed:", ex)`。
- **注意**：只捕获同步异常；若 `func` 返回 rejected Promise，`run` 不会等待它，需用 [runAsync](#runasync)。

## runAsync

**核心用途**：异步执行函数（兼容同步 / 异步返回）并自动捕获异常，返回 `Promise<RunResult<T>>`。

**解决什么问题**：与 `run` 对称，用于 `async` 函数或不确定是否异步的回调；`await` 后统一拿 `RunResult`。

```ts
async function runAsync<T>(
    func: (...args: any[]) => Promise<T> | T,
    ...args: any[]
): Promise<RunResult<T>>
```

- `func`：要运行的异步或同步方法。
- `args`：传递给 `func` 的参数。
- 返回：成功 `{ success: true, data }`；异常或 Promise reject 转为 `{ success: false, ex?, reason }`，并输出 `console.error("async run func failed:", ex)`。

## debounce

**核心用途**：防抖——在 `delay` 毫秒内重复触发会重新计时，只执行最后一次。

**解决什么问题**：输入框搜索、窗口 resize 等高频事件降频，避免每次事件都执行昂贵逻辑。

```ts
function debounce(fn: Function, delay: number): (...args: any[]) => void
```

- `fn`：要执行的函数；通过 `fn.apply(this, arguments)` 保留调用时的 `this` 与全部参数。
- `delay`：延迟毫秒数。
- 返回：包装后的函数，返回类型为 `void`（不透传 `fn` 的返回值）。

## throttle

**核心用途**：节流——`delay` 毫秒内最多执行一次，间隔内的后续触发被忽略。

**解决什么问题**：滚动、拖拽等连续事件的频率限制；与 `debounce` 的区别是首次立即执行、无尾调用。

```ts
function throttle(fn: Function, delay: number): (...args: any[]) => void
```

- `fn`：要执行的函数；保留调用时的 `this` 与全部参数。
- `delay`：时间窗口，单位毫秒。
- 返回：包装后的函数，返回类型为 `void`。
- **注意**：内部 `last` 初始值为 `0`，首次调用必然满足 `now - last >= delay` 并立即执行。

## polling

**核心用途**：定时轮询执行 `fn`，直到 `check` 检测通过、执行报错或超时。

**解决什么问题**：把「反复请求 + 结果判定 + 超时控制 + 主动取消」封装为一个可 `await` 的 [AsyncResult](./promise.md#asyncresult)；支持同步与异步 `fn`。

```ts
function polling<T>(
    fn: (...args: any[]) => T | Promise<T> | undefined,
    check: (data: T | undefined) => boolean,
    interval: number,
    timeout: number,
    ...args: any[]
): AsyncResult<T>
```

- `fn`：要轮询的方法，可返回同步值或 Promise。
- `check`：结果检测函数，返回 `true` 结束轮询并 resolve 当前数据，返回 `false` 继续下一轮。
- `interval`：轮询间隔，单位**秒**；`<= 0` 时强制为 `2` 秒。
- `timeout`：轮询超时，单位**秒**；超时 reject `"polling timeout"`；`<= 0` 表示不超时、始终等待。
- `args`：传递给 `fn` 的额外参数。
- 返回：`AsyncResult<T>`（Promise<T> 与 `stop()` 的组合），可通过 `.stop()` 主动终止并 reject `"polling stopped"`。
- 执行细节：首次调用以 `setTimeout(runFunc, 0)` 立即触发，不等待一个 `interval`；`fn` 抛同步异常时输出 `console.trace("polling error:", ex)` 并 reject `polling error: ${getMessage(ex)}`；`fn` 返回 rejected Promise 时直接 reject 该原因。
- **注意**：`interval` 与 `timeout` 的单位是秒而非毫秒；`check` 返回 `false` 后才会安排下一次 `setTimeout`，因此实际间隔是「执行耗时 + interval」。

# 类型定义

## RunResult

```ts
/**
 * 运行结果类型，由 [run](#run) / [runAsync](#runasync) 返回，也用于 [wait](./promise.md#wait) 的统一结果。
 */
export type RunResult<T = void> = {
    /**
     * 是否成功
     */
    success: boolean;
    /**
     * 运行结果数据
     */
    data?: T;
    /**
     * 运行时发生的异常
     */
    ex?: Error;
    /**
     * 运行失败的原因
     */
    reason?: any;
};
```

# 示例

```ts
import { run, runAsync, debounce, throttle, polling } from "snail.core";

const r1 = run(() => JSON.parse("bad"));
// { success: false, ex: SyntaxError, reason: ... }

const r2 = await runAsync(async () => 42);
// { success: true, data: 42 }

const onInput = debounce((v: string) => console.log(v), 300);
const onScroll = throttle(() => console.log("scroll"), 100);

const task = polling(() => fetch("/status").then(r => r.json()),
    data => data?.done === true, 1, 30);
// 需要提前取消时：task.stop();
const done = await task;
```

# 常见错误

- 把 `interval` / `timeout` 当成毫秒传入（例如传 `1000` 表示 1 秒，实际是 1000 秒）；两者单位均为秒。
- 给 `polling` 的 `check` 写成异步函数：`check` 的返回值直接按布尔值判断，返回 Promise 恒为真值，会立即结束轮询。
- 用 `run` 包裹 `async` 函数期待捕获 reject；`run` 只捕获同步异常，应使用 `runAsync` 或 `wait`。
- 期望 `debounce` / `throttle` 返回被包装函数的返回值；两者返回类型均为 `void`。

