# 方法

## isNull

**核心用途**：判断数据是否为 `null`。

**解决什么问题**：提供与 `isUndefined` / `isNullish` 对称的显式判空方法，避免手写 `=== null`。

```ts
function isNull(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`data === null` 时为 `true`。

## isUndefined

**核心用途**：判断数据是否为 `undefined`。

**解决什么问题**：与 `isNull` 对称，明确区分「未定义」与「空对象引用」。

```ts
function isUndefined(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`data === undefined` 时为 `true`。

## isNullish

**核心用途**：判断数据是否为「空值」（`undefined` 或 `null`）。

**解决什么问题**：统一处理两种「无值」状态，常用于空值兜底前的判断。

```ts
function isNullish(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`data === undefined || data === null` 时为 `true`。
- **注意**：不把 `0`、`""`、`false`、`NaN` 判为空值；源码注释中「是否时空值」为笔误，实际含义为「是否是空值」。

## correctNullish

**核心用途**：空值兜底——值为 `undefined` 或 `null` 时返回 `newValue`，否则返回原值。

**解决什么问题**：等同于 `??` 运算符，但作为独立函数供需要兼容低版本 JS 运行时或回调式调用的场景使用。

```ts
function correctNullish<T>(value: T, newValue: T): T
```

- `value`：要修正的值。
- `newValue`：空值时的替代值。
- 返回：`value` 非空时返回 `value` 自身，否则返回 `newValue`。
- **注意**：与 `??` 一致，仅对 `null` / `undefined` 生效，不会把 `0`、`""`、`false` 替换为新值。

# 示例

```ts
import { isNullish, correctNullish } from "snail.core";

isNullish(null);              // true
isNullish(0);                 // false
correctNullish(undefined, 8); // 8
correctNullish(0, 8);         // 0
```

# 常见错误

- 用 `isNullish` 判断空字符串或 `0`，导致本应兜底的「未填写」值被放行；这类需求请使用 `isFalsey`。
- 期望 `correctNullish` 像 `||` 一样替换 `""` / `0`，实际不会替换。
