# 方法

## newId

**核心用途**：生成一个 32 位小写十六进制的唯一 id 字符串。

**解决什么问题**：基于 UUID v4 模板（`xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx`）生成随机 id，去除连字符并转小写，用于事件、缓存键等需要唯一标识的场景。

```ts
function newId(): string
```

- 返回：32 位 lowercase hex 字符串（如 `a1b2c3d4e5f64a8b9c0d1e2f3a4b5c6d`）。

## useKey

**核心用途**：为数据对象分配并缓存唯一 Key，支持自定义 id 生成器。

**解决什么问题**：在 `Map` / 列表渲染等场景中，同一对象反复获取 key 时保持稳定；`idFunc` 未提供或返回空值时自动回退到 [newId](#newid)。

```ts
function useKey<T>(
    options?: KeyOptions<T> & Pick<ScopeOptions, "global">
): IKeyManager<T> & IScope
```

- `options`：见 [KeyOptions](#keyoptions) 与 [ScopeOptions](./scope.md#scopeoptions)。
- 返回：`IKeyManager<T> & IScope`，被 `Object.freeze` 冻结；销毁时 `keyCache.clear()`。
- 实例方法见 [IKeyManager](#ikeymanager)；管理器销毁后调用 `getKey` / `deleteKey` 会抛 `key manager destroyed.` 异常（`clear()` 不检查销毁状态）。
- **注意**：内部用 `Map<T, string>` 以**对象引用**作为缓存键；`clear()` 和 `deleteKey()` 不会检查作用域是否已销毁。

# 类型定义

## IKeyManager

```ts
/**
 * 唯一标记管理器接口，由 [useKey](#usekey) 实现。
 */
export interface IKeyManager<T> {
    /**
     * 获取数据的唯一 Key 值
     */
    getKey(data: T): string;
    /**
     * 删除数据的 key
     */
    deleteKey(data: T): void;
    /**
     * 清空所有的key
     */
    clear(): void;
}
```

- getKey 首次调用时生成并缓存 key。

## KeyOptions

```ts
/**
 * 唯一标记配置选项。
 */
export type KeyOptions<T> = {
    /**
     * 唯一 id 生成器，若无需自定义则忽略
     * @param data 外部调用 `getKey` / `deleteKey` 时传入的数据
     * @returns 基于 `data` 生成的唯一 id
     */
    idFunc?: (data: T) => string;
};
```

# 示例

```ts
import { useKey, newId } from "snail.core";

const keys = useKey<{ id: number; name: string }>({
    idFunc: item => `user-${item.id}`
});
const user = { id: 1, name: "Tom" };
keys.getKey(user);    // "user-1"
keys.deleteKey(user); // 下次 getKey 会重新生成

const auto = useKey<object>();
auto.getKey(user);    // 自动生成 32 位 id
newId();              // 独立生成 id
```

# 常见错误

- 期望 `useKey` 按对象内容（如 `id` 字段）识别同一条数据；未传 `idFunc` 时以对象引用为键，两个内容相同但引用不同的对象会得到不同 key。
- 让 `idFunc` 返回空字符串期望作为合法 key；空值会被当作「未生成」并回退 `newId()`。
- 在管理器 `destroy()` 后调用 `getKey` / `deleteKey`，会抛出作用域已销毁异常。

