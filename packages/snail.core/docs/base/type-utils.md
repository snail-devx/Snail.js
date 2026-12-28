# 方法

## getType

**核心用途**：获取传入数据精确的内部类型标记。

**解决什么问题**：基于 `Object.prototype.toString.call(data)` 返回 `[object Object]`、`[object String]`、`[object Date]` 等标记，作为 `base` 模块所有 `isXXX` 类型判断的统一底座；相比 `typeof` 能区分 `null`、数组、日期、Promise 等，也不受跨 iframe 的 `instanceof` 限制。

```ts
function getType(data: any): string
```

- `data`：待判断的数据，任意类型。
- 返回：形如 `[object Object]`、`[object String]`、`[object Array]` 的字符串。
- **注意**：返回的是完整 `[object Xxx]` 字符串，不是简短类型名；实际业务判断推荐直接使用对应的 `isXXX` 方法。

# 示例

```ts
import { getType } from "snail.core";

getType([]);      // "[object Array]"
getType(null);    // "[object Null]"
getType(new Date()); // "[object Date]"
```

# 常见错误

- 直接与 `"Array"` 比较而遗漏 `[object ` 前缀；应使用 `isArray` 等封装方法。
- 对自定义类实例调用时返回 `[object Object]`，除非该类设置了 `Symbol.toStringTag`。
