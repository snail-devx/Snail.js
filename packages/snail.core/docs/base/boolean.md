# 方法

## isBoolean

**核心用途**：判断数据是否为布尔值。

**解决什么问题**：区分真正的 `boolean` 原始值 / 包装对象与「 truthy / falsy 值」，避免 `typeof` 之外的误判。

```ts
function isBoolean(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`getType(data) === "[object Boolean]"` 时为 `true`，否则 `false`。

## isFalsey

**核心用途**：判断数据是否为「假值」。

**解决什么问题**：集中封装业务上需要视为「无值 / 未填」的判断规则，比 `!data` 更明确地列出哪些值算假值。

```ts
function isFalsey(data: any): boolean
```

- `data`：待判断的数据。
- 返回：满足以下任一条件返回 `true`：
  - `null`、`undefined`；
  - `false`、`""`；
  - `0`、字符串 `"0"`；
  - `number` 类型且 `isNaN(data)` 为 `true` 的 `NaN`。
- **注意**：源码注释中重复写了两次 `NaN`，实际实现同时把字符串 `"0"` 判为假值；而空白字符串 `" "`、`[]`、`{}` 均为 `false`（非假值）。

# 示例

```ts
import { isBoolean, isFalsey } from "snail.core";

isBoolean(false);      // true
isBoolean(0);          // false
isFalsey("0");         // true
isFalsey(NaN);         // true
isFalsey(" ");         // false
```

# 常见错误

- 误以为 `isFalsey` 等价于 JS 的 `!data`：它会额外把字符串 `"0"` 判为假值，且不把空数组 / 空对象判为假值。
- 把 `isFalsey` 与 `isNullish`（仅 `null` / `undefined`）混用；只想判空值时应使用 `correctNullish` / `isNullish`。
