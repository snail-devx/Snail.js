# 方法

## isObject

**核心用途**：判断数据是否为普通对象（`[object Object]`）。

**解决什么问题**：严格区分普通 JSON 对象与数组、Date、RegExp、null 等派生或特殊类型；源码注释说明 Object 的派生类型扩展较少，暂时一并放在本文件。

```ts
function isObject(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`getType(data) === "[object Object]"` 时为 `true`。
- **注意**：数组、Date、Map、Set、null 均返回 `false`；自定义类实例（无 `Symbol.toStringTag`）返回 `true`。

## isWindow

**核心用途**：判断数据是否为 `Window` 对象。

**解决什么问题**：跨运行时区分浏览器全局 `window` 与普通对象。

```ts
function isWindow(win: any): boolean
```

- `win`：待判断的数据。
- 返回：`getType(win) === "[object Window]"` 时为 `true`；Node.js 等非浏览器环境通常返回 `false`。

## mustObject

**核心用途**：校验参数必须是普通对象，否则抛错。

```ts
function mustObject(data: any, paramName: string): boolean
```

- `data`：要验证的数据；必须 `[object Object]`，数组、Date 等均不通过。
- `paramName`：参数名，用于拼接 `${paramName} must be an object.`。
- 返回：校验通过返回 `true`；否则抛 `Error`。

## hasOwnProperty

**核心用途**：安全判断对象是否拥有指定自有属性。

**解决什么问题**：直接调用 `obj.hasOwnProperty` 在 `Object.create(null)` 对象或属性被覆盖时会报错；本方法通过 `Object.prototype.hasOwnProperty.call` 规避，并对 `null` / `undefined` 返回 `false`。

```ts
function hasOwnProperty(data: any, prop: string): boolean
```

- `data`：要判断的对象；`null` / `undefined` 返回 `false`。
- `prop`：要判断的属性名。
- 返回：自有属性存在返回 `true`，否则 `false`（原型链上的属性不算）。

## hasAny

**核心用途**：判断对象是否具有大于 0 的 `length` 属性。

**解决什么问题**：避免对 `null` / `undefined` 读取 `.length` 报错；源码注释提到原名 `isAny`，因与 TS 的 `any` 关键字易混淆而改名。

```ts
function hasAny(data: any): boolean
```

- `data`：要判断的对象。
- 返回：拥有自有 `length` 属性且 `data.length > 0` 时返回 `true`，否则 `false`。
- **注意**：只看自有 `length` 属性；普通对象 `{}`、Map、Set 均返回 `false`，即使有内容。

## getLength

**核心用途**：安全读取对象长度，无效时回退默认值。

**解决什么问题**：减少 `data?.length ?? defaultLen` 这类样板判断，同时校验 `.length` 是否为有限数值。

```ts
function getLength(data: string | Array<any>, defaultLen: number): number
```

- `data`：字符串或数组（实际实现基于 `hasOwnProperty` 读 `length`）。
- `defaultLen`：默认长度；无自有 `length` 属性或 `.length` 不是有限数值时返回此值。
- 返回：长度值或 `defaultLen`。
- **注意**：源码注释提到后期可能集成 Map 长度支持，当前未实现。

## drill

**核心用途**：按 key 路径逐级钻取对象属性。

**解决什么问题**：从嵌套对象（如 `window.snail.script`）安全读取深层值，任一层为 `null` / `undefined` 时返回 `undefined` 而不抛错。

```ts
function drill<T>(data: any, paths?: string[]): T
```

- `data`：要钻取的对象。
- `paths`：key 路径集合，例如 `["snail", "script"]`；未传或空数组时原样返回 `data`。
- 返回：钻取结果 `T | undefined`。
- **注意**：**不支持钻取数组索引**（源码注释明确说明）；路径中每层用 `(data || {})[key]` 访问，遇到 `null` / `undefined` 中断并返回该值。

## extract

**核心用途**：按指定 key 列表从多个数据源提取属性，组装成新对象。

**解决什么问题**：类似 `Object.assign` 但只保留白名单字段，并且只提取自有属性，常用于清理配置对象的无效 key。

```ts
function extract<T>(keys: any[], ...sources: any[]): T
```

- `keys`：要提取的 key 集合。
- `sources`：数据源列表；按顺序遍历，后面的 source 会覆盖同名 key。
- 返回：提取后的对象；`keys` 或 `sources` 为空数组时返回空对象 `{}`。
- **注意**：返回对象由 `Object.create(null)` 创建，**没有原型链**（无 `toString` / `hasOwnProperty` 等方法）；仅提取自有属性，不读取继承属性。

# 示例

```ts
import { drill, extract, hasOwnProperty } from "snail.core";

drill({ snail: { script: { id: "a" } } }, ["snail", "script"]); // { id: "a" }
extract<{ a?: number }>(["a"], { a: 1, b: 2 }, { a: 3 });       // { a: 3 }
hasOwnProperty(Object.create(null), "toString");               // false
```

# 常见错误

- 对 `extract` 的返回值直接调用 `.hasOwnProperty()` 或 `.toString()`，因返回对象无原型会抛错；应使用 `hasOwnProperty(obj, key)`。
- 用 `drill` 传入数组下标路径（如 `["items", "0"]`）期望取出数组元素；不支持数组钻取。
- 用 `hasAny` 判断普通对象是否为空；应结合 `Object.keys(obj).length`。
