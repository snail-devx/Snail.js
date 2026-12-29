# snail.rollup-asset — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的资源管理插件。解析 `import` 的资源文件并注入带版本号的 URL，拷贝 `component.root` 下的资源与显式 `component.assets` 到 `distRoot`。
- **适用**：组件依赖图片、HTML 等静态资源，且需要在运行时拿到资源 URL 的场景。
- **不适用**：样式文件（由 `snail.rollup-style` 处理）与视图 HTML 注入脚本（由 `snail.rollup-html` 处理）。

## 2. 使用约束

- 直接依赖 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`、`snail.rollup-url >=3.0.0`；完整命令见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- 只从包名默认导入，禁止 deep import `snail.rollup-asset/src/...` 或 `snail.rollup-asset/dist/...`。
- 必须与 `snail.rollup-url` 配合：`assetPlugin` 返回 `buildUrlResolve(url, true)` 的 `URL_VERSION:` 模块 id，由 `urlPlugin.load` 输出带版本参数的 URL 代码。
- 资产源文件必须在 `srcRoot` 下；`context.mustInSrcRoot` 会阻止越界引用。

## 3. 文档维护规范

- 只为 `src/index.ts` 默认导出的 `assetPlugin` 写文档；内部常量 `PLUGINNAME` 不写文档，不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
