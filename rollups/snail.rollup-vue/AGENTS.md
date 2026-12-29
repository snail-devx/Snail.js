# snail.rollup-vue — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的 Vue SFC 编译插件。基于 `@vitejs/plugin-vue`（固定 `isProduction: true`）编译 `.vue`，强制源码规则并将组件内所有 `<style>` 合并提取为独立 `.vue.css` 文件。
- **适用**：以组件化方式输出独立 Vue 组件脚本与配套 CSS 的 Library 项目。
- **不适用**：常规 Vite 应用构建；或直接编译非 `component.root` 下的 Vue 文件。

## 2. 使用约束

- 直接依赖见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)；不得安装自身。
- 只从包名默认导入，禁止 deep import `snail.rollup-vue/src/...` 或 `snail.rollup-vue/dist/...`。
- `<style>` 与 `<script>` 标签必须显式写 `lang` 属性（如 `<script lang="ts">`、`<style lang="less">`），否则触发规则报错。
- `.vue` 文件只能来自 `component.root`，禁止从网络路径加载；`net` 类型直接触发规则报错。
- CSS 输出路径基于 `dirname(component.src)` + `options.cssChunkFolder || "./styles"` + `<组件文件名>.vue.css`；运行时通过 `buildAddLinkCode` 注入 `<link>` 标签，需 `snail.rollup-inject` 解析 `DMI:SNAIL_ADD_LINK`。

## 3. 文档维护规范

- 只为 `src/index.ts` 默认导出的 `vuePlugin` 写文档；`VueStyleTransformResult`、`parseVueRequest` 未导出，不写文档，不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
