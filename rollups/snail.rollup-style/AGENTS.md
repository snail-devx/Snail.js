# snail.rollup-style — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的样式编译插件。将 `import` 的样式文件编译为独立 `.css`（可选 `.map`）输出，注入样式 URL 字符串，并把 `url()` 引用的图片、网络资源做版本化与拷贝登记。
- **适用**：组件样式独立编译输出、样式依赖检查与 Vue 组件 `<style>` 编译复用（通过 `getStyleProcessor`）。
- **不适用**：在 JS 中直接内联样式字符串（样式始终输出为独立文件并返回 URL）。

## 2. 使用约束

- 直接依赖见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)；`sass` / `scss` / `styl` 编译器为动态 `require`，需用这些语言时由使用方另行安装，不得安装本包自身。
- 只从包名导入，禁止 deep import `snail.rollup-style/src/...` 或 `snail.rollup-style/dist/...`。
- 样式 `import` 仅支持 `net` / `src` 类型；`npm` 包样式无法推导 URL，触发规则报错。
- `src` 类型样式在 `component.root` 下的才编译输出；`@import` 文件若属于 `srcRoot` 但不属于 `component.root`，触发规则报错；`STYLE_EXTEND_PATHS` 可追加 `@import` 备选查找路径（如 `node_modules`）。
- 样式 URL 默认不加版本参数（`buildUrlResolve(url, false)`）；`url()` 中的资源 URL 经 `version.formart` 追加版本。

## 3. 文档维护规范

- 只为 `src/index.ts` 明确导出的 7 个公开符号写文档；`preprocessors.ts` 的 `processors` 等实现成员未导出，不写文档，不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
