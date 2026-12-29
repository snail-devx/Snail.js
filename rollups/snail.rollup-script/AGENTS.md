# snail.rollup-script — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的脚本编译插件。解析 `src` / `net` / `npm` 模块，按公共库规则转为 external，对 `component.root` 下的脚本执行 esbuild + Babel 转译。
- **适用**：TS / JS 组件脚本编译、公共库 external 管理，以及作为 `snail.rollup-vue` 的脚本编译底座。
- **不适用**：样式文件（由 `snail.rollup-style` 处理）与资产拷贝（由 `snail.rollup-asset` 处理）。

## 2. 使用约束

- 直接依赖 `vite ^6.3.0`、`snail.core >=3.0.1`、`snail.rollup >=3.0.1`；完整命令见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- 源码还导入 `@babel/core`（包内未声明为直接依赖，依赖环境提供），使用时须确保可解析。
- 只从包名导入，禁止 deep import `snail.rollup-script/src/...` 或 `snail.rollup-script/dist/...`。
- `src` 类型模块若属于 `srcRoot` 但不属于 `component.root`，且未列为 `commonLib`，触发规则报错；`net` 类型脚本也必须是 `commonLib`。
- Babel 配置固定取 `resolve(options.root, ".babelrc.json")`；TS 编译强制 `strict: true`、`charset: "utf8"`，生产环境 `drop: ["debugger"]`。

## 3. 文档维护规范

- 只为 `src/index.ts` 导出的默认 `scriptPlugin` 与 `transformScript` 写文档；内部常量 `PLUGINNAME` 不写文档，不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
