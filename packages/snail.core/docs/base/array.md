# 方法

## isArray

**核心用途**：判断数据是否为数组。

**解决什么问题**：`typeof []` 返回 `"object"`，无法区分数组与普通对象；本方法基于 `getType()` 的 `[object Array]` 判定，跨 iframe / 跨运行时更稳定。

```ts
function isArray(data: any): boolean
```

- `data`：待判断的数据。
- 返回：是数组返回 `true`，否则 `false`。

## isArrayNotEmpty

**核心用途**：判断数据是否为**非空数组**（数组且 `length > 0`）。

**解决什么问题**：把「类型判断」与「非空判断」合并为一次调用，避免业务代码反复写 `Array.isArray(x) && x.length > 0`。

```ts
function isArrayNotEmpty(data: any): boolean
```

- `data`：待判断的数据。
- 返回：是数组且长度大于 0 返回 `true`，否则 `false`。

## mustArray

**核心用途**：校验参数必须是非空数组，否则抛出 `Error`。

**解决什么问题**：统一入口参数校验，报错信息自动带上参数名，避免每个函数手写 `if` 与错误消息。

```ts
function mustArray(data: any, paramName: string): boolean
```

- `data`：要验证的数据。
- `paramName`：参数名，用于拼接报错信息 `${paramName} must be a non-empty array.`。
- 返回：校验通过返回 `true`；否则抛 `Error`。

## removeFromArray

**核心用途**：从数组中移除指定元素（按引用 / `indexOf` 匹配）。

**解决什么问题**：封装 `indexOf` + `splice`，并返回原索引供调用方判断元素是否存在，避免两次查找。

```ts
function removeFromArray<T>(array: T[], item: T): number
```

- `array`：数组对象；非数组或空数组直接返回 `-1`，不抛错。
- `item`：要移除的元素，使用严格相等（`indexOf`）匹配。
- 返回：元素移除前在数组中的索引；不存在返回 `-1`。
- **注意**：原地修改传入数组，只移除第一个匹配项；对象元素需传入同一引用。

## moveFromArray

**核心用途**：把数组中 `from` 位置的元素移动到 `to` 位置。

**解决什么问题**：拖拽排序等场景下封装 `splice` 的两步操作，返回原数组便于链式调用。

```ts
function moveFromArray<T>(array: T[], from: number, to: number): T[]
```

- `array`：数组对象；非数组或空数组原样返回。
- `from`：元素旧位置；`to`：元素新位置。
- 返回：传入的同一个数组对象（原地修改）。
- **注意**：源码注释明确要求 `from` 和 `to` 必须有效，否则 `splice` 可能操作失败；若 `from` 越界导致 `splice` 未取出元素，不会执行第二次 `splice`。

## getFromArray

**核心用途**：按索引安全读取数组元素，支持负数从末尾取值。

**解决什么问题**：与 `Array.prototype.at` 类似，但额外做了数组类型与空数组判断，非法输入直接返回 `undefined` 不抛错。

```ts
function getFromArray<T>(array: T[], from: number): T | undefined
```

- `array`：数组对象；非数组或空数组返回 `undefined`。
- `from`：索引位置；负数表示从后往前取（`-1` 为最后一个元素）。
- 返回：取到的元素；越界或无此元素返回 `undefined`。

# 示例

```ts
import { isArrayNotEmpty, removeFromArray, moveFromArray, getFromArray } from "snail.core";

const items = ["a", "b", "c"];
isArrayNotEmpty(items);        // true
getFromArray(items, -1);       // "c"
removeFromArray(items, "b");   // 1，items 变为 ["a", "c"]
moveFromArray(items, 0, 1);    // ["c", "a"]
```

# 常见错误

- 把 `removeFromArray` 当成不可变方法使用：它会原地修改数组，若要保留原数组需自行 `[...arr]`。
- 用 `moveFromArray` 传入越界索引而未校验，可能导致移动结果不符合预期。
- 对包含 `undefined` 稀疏位的数组调用 `getFromArray`，返回值可能与「不存在」混淆；需要区分时应结合索引长度判断。
