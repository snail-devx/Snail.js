# snail.rollup — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · Rollup 4 · MIT

## 1. 包定位与适用边界

- **是什么**：基于 Rollup 封装的项目化打包工具。以 `BuilderOptions` 约束 `srcRoot` / `siteRoot` / `distRoot` 目录边界，将每个 `ComponentOptions` 转换为一份 `RollupOptions`，并通过 `IComponentContext` 与起点 / 终点插件协调 `snail.rollup-*` 系列插件。
- **适用**：需要输出独立组件脚本、按项目文件组织构建与依赖边界的大型 Library 项目；作为 `snail.rollup-asset` / `-html` / `-inject` / `-script` / `-style` / `-url` / `-vue` 的宿主核心。
- **不适用**：常规单入口应用打包（直接使用 Rollup 或 Vite 更合适）。本包只产出 `RollupOptions[]`，实际编译由调用方交给 Rollup CLI / API 执行。

## 2. 在三方项目中使用（必须遵守）

### 2.1 安装与导入

直接依赖 `snail.core >=3.0.0`，构建时需安装 `rollup >=4.39.0`；完整命令与初始化见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。

只从包名具名导入，禁止 deep import `snail.rollup/src/...` 或 `snail.rollup/dist/...`：

```ts
import { Builder, FLAG } from "snail.rollup";
```

### 2.2 目录边界是核心约束

- `srcRoot` 默认 `root/src`，必须存在；`siteRoot` 与 `distRoot` 默认 `root/dist`，且 `distRoot` 必须是 `siteRoot` 的子目录。
- 组件 `src`、资产 `src`、`root` 必须在 `srcRoot` 下；输出 `dist` 必须在 `siteRoot` 下，资产 `dist` 可填 `_SITEROOT_` 输出到站点根目录。
- 输出路径按 `srcRoot` → `distRoot` 同目录结构映射，`url` 按 `siteRoot` 推导为 `/` 开头网络路径。

### 2.3 插件协作约定

- `Builder.getBuilder(options, plugin)` 的 `plugin` 是 `PluginBuilder`：每个组件调用一次，返回 `InputPluginOption[]`；框架自动在其前后插入 `startPointPlugin` 与 `endpointPlugin`。
- `endpointPlugin` 是缺失插件的保护网：遇到 `DMI:` 动态模块、`?url` 查询、`URL:` / `URL_VERSION:` 模块或未处理的 asset / script / style 模块时，通过 `context.triggerRule` 提示所需插件；非 watch 模式会 `process.exit(0)`。
- `context.assets` 由插件收集；`generateBundle` 阶段校验 `context.assets` 与 `component.assets` / `component.views` 是否写入，并给入口 chunk 追加 `//@ sourceURL=<component.url>`。

## 3. 文档维护规范

- 只为 `src/index.ts` 明确导出的 19 个公开符号写文档；`getContext` / `startPointPlugin` / `endpointPlugin` 及 `utils` 未导出成员不写文档，也不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`，链接与计数须与文档实际一致。
