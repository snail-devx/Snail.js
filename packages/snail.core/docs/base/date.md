# 方法

## isDate

**核心用途**：判断数据是否为 `Date` 对象。

**解决什么问题**：基于 `getType` 精确识别 `[object Date]`，不依赖 `instanceof`（跨 iframe 仍有效）。

```ts
function isDate(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`[object Date]` 时返回 `true`，否则 `false`；注意 `Invalid Date` 也会返回 `true`。

## isValidTime

**核心用途**：校验时间值是否有效，并可选地校验是否落在最小 / 最大时间范围内。

**解决什么问题**：把「时分秒合法性 + 区间比较」合并为一次判断；按 `HHmmss` 数值比较，避免字符串比较误差。

```ts
function isValidTime(
    format: "HH:mm" | "HH:mm:ss",
    time: TimeValue,
    min: TimeValue,
    max: TimeValue
): boolean
```

- `format`：`"HH:mm"` 或 `"HH:mm:ss"`；为 `"HH:mm"` 时秒数按 `0` 参与比较。
- `time`：待校验的时间值，经 `correctTimeValue(time, "min")` 校正；无效返回 `false`。
- `min`：最小值，`undefined` 时不校验下限；内部对副本调用 `correctTimeValue({ ...min }, "min")` 补全。
- `max`：最大值，`undefined` 时不校验上限；同样按 `"min"` 策略补全。
- 返回：合法且在范围内返回 `true`，否则 `false`。

## correctDate

**核心用途**：校正日期——`data` 非有效日期时返回 `newValue`。

**解决什么问题**：有效日期的条件是「是 `Date` 对象」且「不是 `Invalid Date`」（`isNaN(data.getTime()) === false`），弥补 `isDate` 无法识别非法日期的不足。

```ts
function correctDate(data: any, newValue: Date): Date
```

- `data`：待校正的日期。
- `newValue`：`data` 无效时的替代日期。
- 返回：有效时返回 `data` 自身，否则返回 `newValue`。

## correctTimeValue

**核心用途**：校正时间值，补全缺失部分并校验各字段区间。

**解决什么问题**：时间选择器等场景常只给出部分字段（如 `12:20`），需要按策略补齐后再校验，同时拒绝「前面缺失、后面有值」的非法组合。

```ts
function correctTimeValue(time: Partial<TimeValue>, missing?: "min" | "max"): TimeValue | undefined
```

- `time`：时间值；`hour` 必须在 `0-23`，否则整体无效；`minute` / `second` 必须在 `0-59`。
- `missing`：缺失部分补齐策略，`"min"` 补最小值（默认，分钟 / 秒钟补 `0`）；`"max"` 补最大值（分钟 / 秒钟补 `59`）。
- 返回：验证通过返回 `time` **自身**（原地补全缺失字段）；验证失败返回 `undefined`。
- **注意**：`hour` 缺失时无法补全，直接判无效；`minute` 缺失但 `second` 有值、或 `hour`/`second` 缺失但 `minute` 有值，均判无效。传入 `undefined` 时返回 `undefined`。

## correctDateFormat

**核心用途**：校正日期格式，非枚举值时返回 `newValue`。

```ts
function correctDateFormat(format: DateFormat, newValue: DateFormat): DateFormat
```

- `format`：待校验格式，合法值见 [DateFormat](#dateformat)。
- `newValue`：格式无效时的替代值。
- 返回：合法时返回 `format`，否则返回 `newValue`。

## correctTimeFormat

**核心用途**：校正时间格式，非枚举值时返回 `newValue`。

```ts
function correctTimeFormat(format: TimeFormat, newValue: TimeFormat): TimeFormat
```

- `format`：待校验格式，合法值见 [TimeFormat](#timeformat)。
- `newValue`：格式无效时的替代值。
- 返回：合法时返回 `format`，否则返回 `newValue`。

## formatUtcStr

**核心用途**：把带时区信息的 UTC 日期时间字符串格式化为指定日期格式。

```ts
function formatUtcStr(utcStr: string, format?: DateFormat): string | undefined
```

- `utcStr`：世界协调时间字符串，带有时区信息，如 `T+08`；内部交由 `new Date(utcStr)` 解析。
- `format`：输出格式，默认 `"yyyy-MM-dd"`。
- 返回：格式化后的字符串；`utcStr` 无效或解析抛错时输出 `console.error("format utc str failed. utcStr:", utcStr, ex)` 并返回 `undefined`。

## formatDate

**核心用途**：把 `Date` 对象格式化为指定格式的字符串。

```ts
function formatDate(date: Date, format?: DateFormat): string | undefined
```

- `date`：日期对象；先经 `getDateValue` 校验，无效返回 `undefined`。
- `format`：输出格式，通过 `correctDateFormat(format, "yyyy-MM-dd")` 兜底，默认 `"yyyy-MM-dd"`。
- 返回：格式化字符串，年份固定补 4 位，月 / 日 / 时 / 分 / 秒固定补 2 位；日期无效返回 `undefined`。

## formatDateValue

**核心用途**：把日期值对象格式化为字符串。

```ts
function formatDateValue(value: Partial<DateValue>, format?: DateFormat): string | undefined
```

- `value`：日期值；先经 `getDateByValue` 转成 `Date` 再调用 `formatDate`。
- `format`：输出格式，默认 `"yyyy-MM-dd"`。
- 返回：格式化字符串；`value` 无效返回 `undefined`。

## formatTimeValue

**核心用途**：把时间值对象格式化为字符串。

```ts
function formatTimeValue(time: Partial<TimeValue>, format?: TimeFormat): string | undefined
```

- `time`：时间值；先按 `correctTimeValue({ ...time })`（`"min"` 策略）校正，避免修改入参。
- `format`：输出格式，默认 `"HH:mm:ss"`；非法格式按默认处理。
- 返回：格式化字符串；`time` 无效返回 `undefined`。

## parseDate

**核心用途**：解析日期字符串为 `Date` 对象，缺失部分按策略补齐。

**解决什么问题**：把不完整的日期文本（如 `"2025-12"`）转换为确定边界的 `Date`，便于做区间查询与比较。

```ts
function parseDate(text: string, missing?: "min" | "max"): Date | undefined
```

- `text`：日期字符串，格式 `"yyyy-MM-dd HH:mm:ss"`，可省略后半部分。
- `missing`：`"min"` 补最小值（默认），`"max"` 补最大值；如 `"2025-12"` 分别补为 `2025-12-01 00:00:00` 与 `2025-12-31 23:59:59`。
- 返回：`Date` 对象；`text` 无效返回 `undefined`。

## parseDateValue

**核心用途**：解析日期字符串为 `DateValue`，缺失部分按策略补齐。

```ts
function parseDateValue(text: string, missing?: "min" | "max"): DateValue | undefined
```

- `text`：日期字符串，格式 `"yyyy-MM-dd HH:mm:ss"`；以空格分隔年月日与时分秒，年月日部分不能为空。
- `missing`：`"min"` 补最小值（默认，月 / 日补 `1`，时分秒补 `0`）；`"max"` 补最大值（月补 `12`、日补当月最后一天、时分秒补 `23:59:59`）。
- 返回：`DateValue`；以下情况整体返回 `undefined`：年份非数值；月份不在 `1-12`；日不在 `1-当月最大天数`；年月日或时分秒「前面缺失、后面有值」；任意数值越界；时分秒解析失败。
- **注意**：非数值片段按「未传入」处理（如 `"2025--01"` 的月份视为缺失），缺失策略与 [correctTimeValue](#correcttimevalue) 一致。

## parseTimeValue

**核心用途**：从文本解析时间值，规则参照 [correctTimeValue](#correcttimevalue)。

```ts
function parseTimeValue(text: string, missing?: "min" | "max"): TimeValue | undefined
```

- `text`：时间文本，按 `":"` 切分为时、分、秒；空片段视为 `undefined`。
- `missing`：`"min"` 补最小值（默认），`"max"` 补最大值；如 `"12:20"` 补为 `12:20:00` / `12:20:59`。
- 返回：`TimeValue`，无效返回 `undefined`。

## getDateByValue

**核心用途**：将日期值对象转换为标准 `Date` 对象，缺失部分补最小值。

**解决什么问题**：规避 `new Date(0-99, ...)` 把年份 `0-99` 映射到 `1900-1999` 的问题，改用 `new Date("0000-01-01T00:00:00")` 后逐字段 `setFullYear` / `setMonth` / `setDate` / `setHours` 等。

```ts
function getDateByValue(value: Partial<DateValue>): Date | undefined
```

- `value`：日期值；`year` 必须存在，否则返回 `undefined`。
- 返回：`Date` 对象，月 / 日默认 `1`，时分秒默认 `0`；结果经 `correctDate` 校验，无效返回 `undefined`。

## getDateValue

**核心用途**：提取 `Date` 对象的年月日时分秒为 `DateValue`。

```ts
function getDateValue(date: Date): DateValue | undefined
```

- `date`：日期对象，经 `correctDate(date, undefined)` 校验。
- 返回：`DateValue`（月份为 `getMonth() + 1`）；`date` 无效返回 `undefined`。

## getTimeValue

**核心用途**：提取 `Date` 对象的时分秒部分为 `TimeValue`。

```ts
function getTimeValue(date: Date): TimeValue | undefined
```

- `date`：日期对象，经 `correctDate(date, undefined)` 校验。
- 返回：`TimeValue`；`date` 无效返回 `undefined`。

## getTimeNumber

**核心用途**：按 `HHmmss` 组装可比大小的时间数值。

**解决什么问题**：供 [isValidTime](#isvalidtime) 等做时间先后比较；如 `12:34:56` 转为 `123456`。

```ts
function getTimeNumber(hour: number, minute: number, second: number): number
```

- `hour`、`minute`、`second`：时、分、秒；`undefined` 按 `0` 处理。
- 返回：`(hour || 0) * 10000 + (minute || 0) * 100 + (second || 0)`。

## getLastDayInMonth

**核心用途**：获取指定年月的最后一天。

```ts
function getLastDayInMonth(year: number, month: number): number | undefined
```

- `year`：年份。
- `month`：月份，**从 1 开始**；内部通过 `date.setMonth(month)` 再减一天计算。
- 返回：最后一天的数值；传入无效返回 `undefined`。

# 类型定义

## DateFormat

```ts
/**
 * 日期格式联合类型，见 [correctDateFormat](#correctdateformat) 与 [formatDate](#formatdate)。
 */
export type DateFormat = "yyyy-MM-dd" | "yyyy-MM" | "yyyy" | "yyyy-MM-dd HH:mm:ss" | "yyyy-MM-dd HH:mm";
```

- yyyy-MM-dd             ：年月日
- yyyy-MM                ：年月
- yyyy                   ：年
- yyyy-MM-dd HH:mm:ss    ：年月日 时分秒
- yyyy-MM-dd HH:mm       ：年月日 时分

- 默认格式为 "yyyy-MM-dd"。

## TimeFormat

```ts
/**
 * 时间格式联合类型，见 [correctTimeFormat](#correcttimeformat) 与 [formatTimeValue](#formattimevalue)。
 */
export type TimeFormat = "HH:mm:ss" | "HH:mm" | "HH";
```

- HH:mm:ss ： 时分秒
- HH:mm ： 时分
- HH ： 时

- 默认格式为 "HH:mm:ss"。

## DateValue

```ts
/**
 * 日期值类型，描述年月日时分秒；由 `DateValue = { year; month; day } & TimeValue` 组合而成。
 */
export type DateValue = {
    /**
     * 年
     */
    year: number;
    /**
     * 月
     */
    month: number;
    /**
     * 日
     */
    day: number;
};
```

- month 取值 1-12、day 为日；同时继承 [TimeValue](#timevalue) 的 hour、minute、second。

## TimeValue

```ts
/**
 * 时间值类型，描述时分秒。
 */
export type TimeValue = {
    /**
     * 小时
     */
    hour: number;
    /**
     * 分钟
     */
    minute: number;
    /**
     * 秒钟
     */
    second: number;
};
```

- 取值范围：hour 0-23、minute 0-59、second 0-59。

# 示例

```ts
import { parseDate, formatDate, getLastDayInMonth, isValidTime } from "snail.core";

const start = parseDate("2025-12", "min");   // 2025-12-01 00:00:00
const end = parseDate("2025-12", "max");     // 2025-12-31 23:59:59
formatDate(start, "yyyy-MM-dd HH:mm:ss");    // "2025-12-01 00:00:00"
getLastDayInMonth(2025, 2);                  // 28
isValidTime("HH:mm:ss", { hour: 12, minute: 30, second: 0 },
    { hour: 9, minute: 0, second: 0 }, undefined); // true
```

# 常见错误

- 把 `getLastDayInMonth` 的 `month` 传成 `0-11`（JS `Date` 习惯），会导致算错月份的最后一天；本方法月份从 `1` 开始。
- 把 `parseDate` / `parseDateValue` 的 `missing` 理解为「补当天 / 当前时刻」；实际只按 `"min"`（最小边界）或 `"max"`（最大边界）补齐。
- 用 `isDate` 判断日期有效性：`Invalid Date` 的 `isDate` 仍为 `true`，应使用 `correctDate(date, undefined)` 或 `getDateValue(date)` 判断。
- 把 `"yyyy-MM-dd HH:mm:ss"` 误当成 `parseDate` 的必填格式；可只传日期部分，甚至 `"2025"`，缺失部分按 `missing` 补齐。
- 直接修改 `correctTimeValue` 的入参期望不污染原对象；该方法在 `time` 非空时**原地补全** `minute` / `second`（`formatTimeValue` 则传了 `{ ...time }` 副本）。

