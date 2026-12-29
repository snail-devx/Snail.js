# snail.rollup-inject — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的动态模块注入插件。通过进程级 `DYNAMIC_MODULES` 表把 `import` 的虚拟模块 id 映射到源码字符串，供其他插件在打包时动态注入公共逻辑。
- **适用**：多个插件需要复用同一段注入代码，或需要在构建期按条件生成模块内容（如样式注入辅助函数）。
- **不适用**：静态文件读取（应直接在插件 `load` 中处理）或真实物理模块解析（由 `snail.rollup-script` / `-style` 处理）。

## 2. 使用约束

- 直接依赖 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`；完整命令见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- 只从包名导入，禁止 deep import `snail.rollup-inject/src/...` 或 `snail.rollup-inject/dist/...`。
- 动态模块 id 区分大小写、须唯一；与 `snail.rollup` 的 `FLAG.DYNAMIC_MODULE`（`"DMI:"`）约定配合时建议使用 `DMI:` 前缀，但 `injectPlugin` 自身不校验前缀。
- `registerDynamicModule` 重复注册抛错；`removeDynamicModule` 后再次 `import` 该 id 会触发 `snail.rollup` 的 `endpointPlugin` 规则提示。

## 3. 文档维护规范

- 只为 `src/index.ts` 导出的默认 `injectPlugin` 与 3 个管理函数写文档；内部常量 `PLUGINNAME`、`DYNAMIC_MODULES` 不写文档，不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
