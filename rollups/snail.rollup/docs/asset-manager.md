# 方法

## AssetManager.add

```ts
/**
 * 添加资产文件；若添加成功，会将writed强制设置为undefined
 * @param file 资产文件信息
 * @returns 添加成功则返回true；flase（已经存在此资产文件了）
 */
add(file: T): boolean;
```

以 `src` 与 `dist` 的小写形式作为去重键（两者均需匹配才判定为已存在）。**实现偏差**：`add` 内 `dKey` 误取 `file.src.toLowerCase()` 而非 `file.dist.toLowerCase()`，因此实际按 `src` 去重；构造方法的初始缓存仍按 `src` + `dist` 建键。

## AssetManager.find

```ts
/**
 * 查找指定资产src对应的资产数据
 * @param src src绝对路径
 * @returns 存在返回数组；不存在返回空数组
 */
find(src: string): T[];
```

按 `src` 小写匹配，可能返回多条（同一 `src` 对应不同 `dist`）。

## AssetManager.size

```ts
/**
 * 资源数量
 * @returns 资产文件数量
 */
size(): number;
```

## AssetManager.forEach

```ts
/**
 * 遍历所有的资产文件
 * @param func 遍历句柄
 */
forEach(func: (file: T) => void): void;
```

`func` 非函数时静默跳过。

# 类型定义

## AssetManager

```ts
/**
 * 资产文件管理器
 */
export class AssetManager<T extends AssetOptions> {
    /**
     * 构造方法；内部会自动把writed强制置为undefined
     * @param assets 资产文件信息
     */
    constructor(assets: T[]);
}
```

内部以 `sKey`（`src` 小写）与 `dKey`（`dist` 小写）缓存条目；`assets` 为空时构造空管理器。见 [AssetOptions](types.md#assetoptions)。

# 示例

```ts
import { AssetManager } from "snail.rollup";

const manager = new AssetManager([{ src: "/proj/src/a.png", dist: "/proj/dist/a.png" }]);
manager.add({ src: "/proj/src/b.png", dist: "/proj/dist/b.png" });
manager.forEach(file => console.log(file.src, file.dist));
```

# 常见错误

- 同一 `src` 重复 `add` 返回 `false`，且不会重置已有条目的 `writed`；需要重新写入时直接修改已有条目的 `writed` 或重建管理器。
