# snail.rollup-html — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的视图 HTML 管理插件。读取 `component.views` 模板，替换 `${InjectScript}` 为脚本片段，经可选 `view.handle` 加工后写入 `view.dist`。
- **适用**：组件打包时同步生成承载该组件的 HTML 页面，并注入带版本参数的 `<script>` 标签。
- **不适用**：普通资产拷贝（由 `snail.rollup-asset` 处理）与 HTML 内容中其他自定义变量替换（应在 `view.handle` 中处理）。

## 2. 使用约束

- 直接依赖 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`；完整命令见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- 只从包名默认导入，禁止 deep import `snail.rollup-html/src/...` 或 `snail.rollup-html/dist/...`。
- `injectScript` 为必填非空字符串，否则 `mustString` 抛错；因多出第 4 参数，须在 `PluginBuilder` 回调中包装调用。
- `${InjectScript}` 仅替换首个匹配（不区分大小写），其余匹配项被移除；视图输出使用 `context.writeFile` 直接写盘，不走 Rollup `emitFile`。

## 3. 文档维护规范

- 只为 `src/index.ts` 默认导出的 `htmlPlugin` 写文档；不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
