# snail.rollup AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，TypeScript / ESM，Rollup 4。

## 1. 安装与导入

直接依赖 `snail.core >=3.0.1`，执行构建还须安装 `rollup >=4.39.0`；完整命令、初始化顺序与目录边界见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import { Builder, AssetManager, FLAG } from "snail.rollup";
```

- 全部为具名导出，**无默认导出、无全局安装 API**。
- 禁止 deep import `snail.rollup/src/...` 或 `snail.rollup/dist/...`。
- 公开符号共 19 个（含类型），入口见 [文档总索引](README.md) 与 `llms.txt`。

## 2. 按任务选择入口

### 2.1 选择构建入口

| 场景 | 入口 | 说明 |
| ---- | ---- | ---- |
| 已知组件数组 | `builder.build(components, commonLib?)` | 同步返回 `RollupOptions[]`，适合在自定义脚本中编排 |
| 项目文件驱动 | `builder.buildProject(...projects)` | 异步加载项目文件与 `projectDeps`，依赖项目中的 `isCommonLib` 组件转为公共库 |
| 标准 Rollup CLI | `builder.buildFromCmd()` | 从 `process.argv` 解析 `--project`，内部调用 `buildProject` |

### 2.2 配置路径约束

`getBuilder` 会校验并冻结 `BuilderOptions`；`build` 会校验每个 `ComponentOptions`，自动填充 `format` / `exports` / `dist` / `url` / `root` / `commonLib`，并冻结组件对象。常见报错条件：

- `options.root` 或 `options.srcRoot` 不存在；`distRoot` 不是 `siteRoot` 的子目录。
- `commonLib` 中 `id` 重复、`url` 不是合法网络路径。
- 组件 `src` 不在 `srcRoot` 下、不是文件，或 `root` 不是 `srcRoot` 的子目录。
- `assets` / `views` 的 `dist` 不在 `siteRoot` 下。

### 2.3 配合插件使用

`Builder.getBuilder(options, plugin)` 的 `plugin` 回调在每个组件构建时执行一次，返回 `InputPluginOption[]`。框架自动插入 `startPointPlugin` 与 `endpointPlugin`：

- 未处理 `DMI:` 动态模块 → 提示引入 `snail.rollup-inject` 并调用 `registerDynamicModule`。
- 未处理 `?url` 查询或 `URL:` / `URL_VERSION:` 模块 → 提示引入 `snail.rollup-url`。
- 未处理 asset / script / style 模块 → 分别提示 `snail.rollup-asset` / `-script` / `-style`。
- 资产或视图未写入磁盘 → 分别提示 `snail.rollup-asset` / `snail.rollup-html`。
- 入口 chunk 自动追加 `//@ sourceURL=<component.url>`，便于浏览器调试。

`context.triggerRule` 在非 watch 模式下会 `process.exit(0)`，watch 模式（`ROLLUP_WATCH=true`）仅输出错误规则继续运行。

## 3. 常见错误排查

- **组件输出路径不符合预期**：`component.dist` / `component.url` 由 `srcRoot` → `distRoot` 与 `siteRoot` 自动推导，外部写入无效；见 [ComponentOptions](types.md#componentoptions)。
- **AMD 输出依赖写法异常**：构建器固定 `output.amd.forceJsExtensionForImports = true`、`freeze = false`、`externalLiveBindings = false`、`interop = component.interop || "default"`。
- **构建时提示缺少插件**：按 `endpointPlugin` 的 rule 文本安装对应插件，并确认插件已加入 `PluginBuilder` 返回值。
- **UMD / IIFE 公共库全局变量缺失**：`output.globals` 由 `context.globals[id]?.name` 动态提供，需在 [CommonLibOptions](types.md#commonliboptions) 指定 `name`。

## 4. 文档导航

- [builder.md](builder.md): `Builder` 与 `IRollupBuilder` 方法
- [asset-manager.md](asset-manager.md): `AssetManager`
- [helper.md](helper.md): `FLAG` 与路径助手
- [types.md](types.md): 全部 13 个公开类型定义
