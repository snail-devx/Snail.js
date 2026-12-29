# snail.rollup-asset AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.1` 与 `snail.rollup-url >=3.0.1`。

## 1. 安装与导入

直接依赖 `snail.core`、`snail.rollup`、`snail.rollup-url`；完整命令与初始化见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import assetPlugin from "snail.rollup-asset";
```

- 禁止 deep import `snail.rollup-asset/src/...` 或 `snail.rollup-asset/dist/...`。

## 2. 按任务选择入口

### 2.1 源码中引用资产

```ts
import img from "./images/favicon.png";
// 输出：const img = "/images/favicon.png?_snv=..."（版本参数由 snail.core 的 version 决定）
```

`resolveId` 仅处理有 `importer` 且 `context.isAsset(module)` 为 `true` 的模块；`type: "net"` 直接对 `module.id` 调用 `buildUrlResolve(module.id, true)`；`type: "src"` 先 `mustInSrcRoot`，再按 `context.buildPath(module.id)` 得到 `{ dist, url }`，当 `context.isChild(component.root, module.id)` 为真时将 `{ src: module.id, dist }` 推入 `context.assets`，并返回 `buildUrlResolve(url, true)`。

### 2.2 显式指定资产拷贝

在 [ComponentOptions](../../snail.rollup/docs/types.md#componentoptions) 的 `assets` 中填入字符串或 [AssetOptions](../../snail.rollup/docs/types.md#assetoptions)，`buildStart` 将其注册到 `AssetManager` 并 `addWatchFile`；`buildEnd` 无错误时按 `writed` 标记拷贝未写入文件。

### 2.3 watch 模式

`buildStart` 拦截 `context.assets.push`，新增资产自动 `AssetManager.add` 并 `addWatchFile`；`watchChange(id)` 将匹配资产的 `writed` 置为 `undefined`，使下次 `buildEnd` 重新拷贝。

## 3. 常见错误排查

- `import file must be child of srcRoot: cannot analysis url of outside file.`：资产路径超出 `srcRoot`。
- `resolve asset failed: not support module.type value. type:npm`：npm 包无法作为资产解析。
- `please use "snail.rollup-asset" to write asset file.`：插件链未加入 `assetPlugin`，由 `snail.rollup` 的 `endpointPlugin` 在 `generateBundle` 阶段触发。
- **已知限制**：`src` 类型资产即使位于 `component.root` 外也会生成 URL（但不会自动加入 `context.assets` 拷贝）；`component.assets` 显式指定的资产可能位于 `component.root` 外仍被拷贝，见 `test/rollup-asset.test.ts` 的既有说明。

## 4. 文档导航

- [api.md](api.md): `assetPlugin`
