# 方法

## isString

**核心用途**：判断数据是否为 `String` 类型。

**解决什么问题**：基于 `getType()` 的 `[object String]` 判定，可识别 `new String("x")` 包装对象。

```ts
function isString(data: any): boolean
```

- `data`：待判断的数据。
- 返回：是字符串返回 `true`，否则 `false`。

## isStringNotEmpty

**核心用途**：判断是否为非空字符串（`String` 且 `length > 0`）。

**解决什么问题**：合并类型与长度判断；注意空白字符串 `" "` 长度大于 0，会被判为非空。

```ts
function isStringNotEmpty(data: any): boolean
```

- `data`：待判断的数据。
- 返回：是字符串且长度大于 0 返回 `true`，否则 `false`。

## mustString

**核心用途**：校验参数必须是非空字符串，否则抛出 `Error`。

**解决什么问题**：统一入口参数校验，错误消息自动带上参数名 `${paramName} must be a non-empty string.`。

```ts
function mustString(data: any, paramName: string): boolean
```

- `data`：要验证的数据。
- `paramName`：参数名，用于拼接报错信息。
- 返回：校验通过返回 `true`；否则抛 `Error`。

## correctString

**核心用途**：字符串校正——非字符串或内容为空时返回 `newValue`，可选先 `trim()`。

**解决什么问题**：把「类型校验 + 去空格 + 空值兜底」合并，适合解析表单或配置中的文本字段。

```ts
function correctString(str: any, newValue: string, trim: boolean): string
```

- `str`：要校正的字符串。
- `newValue`：无值时的替代值（非字符串或 `length === 0`）。
- `trim`：是否先去除首尾空格；**必填参数，无默认值**，需显式传 `true` / `false`。
- 返回：校正后的字符串。
- **注意**：`trim === true` 时先 trim 再判空，因此 `"  "` 会返回 `newValue`；`trim !== true` 时 `"  "` 视为非空并返回自身。

## tidyString

> **已废弃（`@deprecated`）**：请使用 `correctString`。

**核心用途**：整理字符串——非字符串或 trim 后为空时返回 `undefined`。

```ts
function tidyString(str: any): string | undefined
```

- `str`：要处理的字符串数据。
- 返回：去除首尾空格的非空字符串；否则 `undefined`。
- **注意**：内部固定执行 trim，无法通过参数关闭；源码中多处内部逻辑仍在使用。

## padStart

**核心用途**：在字符串起始位置填充至指定长度（先强制转字符串）。

**解决什么问题**：日期、编号等定长补零场景；对非字符串输入先 `String(data)`，避免 `padStart is not a function`。

```ts
function padStart(data: any, maxLength: number, fillString: string): string
```

- `data`：要处理的数据，内部执行 `String(data)`。
- `maxLength`：目标长度；小于等于原字符串长度时不填充。
- `fillString`：填充内容。
- 返回：填充后的字符串。

## padEnd

**核心用途**：在字符串结束位置填充至指定长度（先强制转字符串）。

```ts
function padEnd(data: any, maxLength: number, fillString: string): string
```

- `data`：要处理的数据，内部执行 `String(data)`。
- `maxLength`：目标长度。
- `fillString`：填充内容。
- 返回：填充后的字符串。

# 示例

```ts
import { correctString, mustString, padStart } from "snail.core";

correctString("  ", "默认值", true); // "默认值"
correctString("  ", "默认值", false); // "  "
padStart(7, 4, "0");               // "0007"
mustString("", "name");            // 抛 Error: name must be a non-empty string.
```

# 常见错误

- 调用 `correctString` 时漏传第三个参数 `trim`，导致 TypeScript 报错或运行行为不符预期。
- 用 `isStringNotEmpty("   ")` 判断用户是否填写内容，空白字符串会返回 `true`；应先 `correctString(str, "", true)` 再判空。
- 在新代码中继续调用已废弃的 `tidyString`。
