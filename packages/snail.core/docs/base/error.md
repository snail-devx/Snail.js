# 方法

## throwError

**核心用途**：抛出 `Error` 对象。

**解决什么问题**：主要解决表达式中无法直接写 `throw` 的问题（源码注释示例：`bValue == true && throw new Error()` 在 JS 中非法，改为 `bValue && throwError(msg)`）；并且对非字符串消息做归一化，保证 `Error.message` 是字符串。

```ts
function throwError(msg: any): void
```

- `msg`：报错信息；仅当 `isString(msg)` 为 `true` 时原样作为 `message`，否则使用空字符串 `''`。
- 返回：不返回，直接 `throw new Error(msg)`。

## throwIfTrue

**核心用途**：条件严格等于 `true` 时抛错。

```ts
function throwIfTrue(bValue: boolean, msg: string): void
```

- `bValue`：判断条件；只有 `bValue === true` 才触发。
- `msg`：报错信息（非字符串会被 `throwError` 置空）。
- **注意**：使用 `=== true`，传 `1`、`"true"` 等真值不会抛错。

## throwIfFalse

**核心用途**：条件严格等于 `false` 时抛错。

```ts
function throwIfFalse(bValue: boolean, msg: string): void
```

- `bValue`：判断条件；只有 `bValue === false` 才触发。
- `msg`：报错信息。
- **注意**：源码注释中 `@param msg` 误写为「bValue为true时的报错信息」，实际是 `bValue === false` 时的报错信息；同样使用严格比较，传 `0`、`""` 不会抛错。

## throwIfUndefined

**核心用途**：数据为 `undefined` 时抛错。

```ts
function throwIfUndefined(data: any, msg: string): void
```

- `data`：要判断的数据；仅 `=== undefined` 触发，`null` 不触发。
- `msg`：报错信息。

## throwIfNull

**核心用途**：数据为 `null` 时抛错。

```ts
function throwIfNull(data: any, msg: string): void
```

- `data`：要判断的数据；仅 `=== null` 触发，`undefined` 不触发。
- `msg`：报错信息。

## throwIfNullish

**核心用途**：数据为空值（`undefined` 或 `null`）时抛错。

```ts
function throwIfNullish(data: any, msg: string): void
```

- `data`：要判断的数据；`isNullish(data)` 为 `true` 时触发。
- `msg`：报错信息。
- **注意**：不检查 `""`、`0`、`false`、`NaN`。

## getMessage

**核心用途**：从任意异常对象提取错误消息，并可选拼接前置消息。

**解决什么问题**：`catch` 到的 `reason` 可能是 `Error`、字符串或普通对象，统一转成可读消息便于日志与 Promise reject。

```ts
function getMessage(error: Error | any, preMessage: string = ''): string
```

- `error`：错误对象。`Error` 及其子类取 `error.message`；字符串取自身；其他类型执行 `JSON.stringify(error)`。
- `preMessage`：前置消息，默认 `''`；结果为 `${preMessage}${message}`（无自动分隔符）。
- 返回：组装后的消息字符串。
- **注意**：对循环引用对象 `JSON.stringify` 会抛 `TypeError`；`preMessage` 与 `message` 之间不会自动加空格或冒号。

## buildResultByError

**核心用途**：把捕获到的异常转换为统一的 `RunResult<T>` 失败结果。

**解决什么问题**：供 `run`、`runAsync`、`wait` 等「不抛异常、以结果对象表达失败」的 API 复用；同时输出 `console.error(title, error)` 便于排查。

```ts
function buildResultByError<T>(error: any, title: string): RunResult<T>
```

- `error`：错误信息。
- `title`：日志输出时的标题。
- 返回：`{ success: false, ex, reason }`：
  - `error instanceof Error` 时：`ex = error`，`reason = error.message`；
  - 否则：`ex = undefined`，`reason = error` 原值。
- **注意**：会向控制台输出错误日志；`RunResult` 类型定义见 [function.md](./function.md#runresult)。

# 示例

```ts
import { throwIfNullish, getMessage, buildResultByError } from "snail.core";

throwIfNullish(null, "id 不能为空"); // 抛 Error: id 不能为空
getMessage(new Error("超时"), "请求失败:"); // "请求失败:超时"
buildResultByError<string>("网络异常", "load failed:");
// 控制台输出后返回 { success: false, ex: undefined, reason: "网络异常" }
```

# 常见错误

- 依赖 `throwIfTrue` / `throwIfFalse` 对非布尔真值做判断，因严格比较而不会触发。
- 期望 `getMessage` 在 `preMessage` 后自动补空格；需自行在 `preMessage` 末尾加分隔符。
- 把 `throwIfNull` 当作「同时判 null 与 undefined」使用；应使用 `throwIfNullish`。
