# 方法

## isNumber

**核心用途**：判断数据是否为 `Number` 类型。

**解决什么问题**：基于 `getType()` 的 `[object Number]` 判定，可识别 `new Number(1)` 包装对象；注意 `NaN` 也是 `Number` 类型。

```ts
function isNumber(data: any): boolean
```

- `data`：待判断的数据。
- 返回：是 `Number` 返回 `true`，否则 `false`。

## isNumberNotNaN

**核心用途**：判断数据是否为**有效数值**（`Number` 且非 `NaN`）。

**解决什么问题**：`isNumber(NaN)` 返回 `true`，需要额外排除 `NaN` 时用本方法一步完成。

```ts
function isNumberNotNaN(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`isNumber(data) && !isNaN(data)`。
- **注意**：`Infinity` / `-Infinity` 仍是 `Number` 且非 `NaN`，本方法返回 `true`；若要排除无穷大请使用 `correctNumber` 判断有限性。

## isNumberInRange

**核心用途**：判断数值是否落在闭区间 `[min, max]` 内。

**解决什么问题**：把「参数有效性校验」与「区间比较」合并；传入非有限数值时直接返回 `false`，不会因 `undefined` 参与比较产生误判。

```ts
function isNumberInRange(data: any, min: number, max: number): boolean
```

- `data`：要判断的数值。
- `min`：最小值（闭区间下界）。
- `max`：最大值（闭区间上界）。
- 返回：`data`、`min`、`max` 三者都是有限数值且 `min <= data <= max` 时返回 `true`，否则 `false`。
- **注意**：三者都经 `correctNumber(..., undefined)` 校正，因此字符串数字如 `"5"` 也会被判为无效并返回 `false`。

## correctNumber

**核心用途**：数值校正——仅当 `data` 是有限数值时返回自身，否则返回 `newValue`。

**解决什么问题**：把 `NaN`、`Infinity`、非数值统一兜底，避免脏数据进入计算或区间判断。

```ts
function correctNumber(data: any, newValue: number): number
```

- `data`：待校正的数据。
- `newValue`：`data` 不是有限数值时的返回值；常传 `undefined` 以表达「无有效值」。
- 返回：有限数值返回 `data`，否则返回 `newValue`。
- **注意**：
  - 源码注释提到有效范围为 `[Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER]`，但**实际实现只调用 `isFinite`**，不校验安全整数边界。
  - 类型标注为 `number`，但允许传入 `undefined` 作为 `newValue`，实际返回值也可能是 `undefined`（`date.ts` 等内部大量使用这种用法）。

# 示例

```ts
import { isNumberInRange, correctNumber, isNumberNotNaN } from "snail.core";

isNumberNotNaN(NaN);              // false
isNumberInRange(5, 1, 10);        // true
isNumberInRange("5", 1, 10);      // false（非 number 类型）
correctNumber(NaN, 0);            // 0
correctNumber(Infinity, 0);       // 0
```

# 常见错误

- 以为 `isNumber` 会排除 `NaN`，应使用 `isNumberNotNaN` 或 `correctNumber`。
- 以为 `correctNumber` 会校验安全整数范围；超大有限整数仍会通过，需要时用 `Number.isSafeInteger` 自行校验。
- 传入字符串数字给 `isNumberInRange`，会被当作无效值返回 `false`。
