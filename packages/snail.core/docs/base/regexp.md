# 方法

## isRegexp

**核心用途**：判断数据是否为 `RegExp` 实例。

**解决什么问题**：`typeof /abc/` 返回 `"object"`，在配置校验（如 HTTP 拦截器 `match` 字段）中需要区分正则表达式与普通对象。

```ts
function isRegexp(data: any): boolean
```

- `data`：待判断的数据。
- 返回：`data instanceof RegExp` 时为 `true`，否则 `false`。
- **注意**：使用 `instanceof`，跨 realm（如 iframe、Node vm）创建的正则对象可能返回 `false`。

# 示例

```ts
import { isRegexp } from "snail.core";

isRegexp(/^\/api\//);   // true
isRegexp("^/api/");     // false
```

# 常见错误

- 在跨 iframe 场景下依赖本方法校验正则，建议同时兼容 `Object.prototype.toString.call(data) === "[object RegExp]"`。
