# snail.rollup-url — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · TypeScript / ESM · 宿主 `snail.rollup` 版本约束见 [package.json](package.json) · MIT

## 1. 包定位与适用边界

- **是什么**：`snail.rollup` 的 URL 注入插件。将 `import ... from "./x.css?url"` 解析为网络 URL 字符串，并对外提供 `buildUrlResolve` 供其他插件构建 `URL:` / `URL_VERSION:` 模块 id。
- **适用**：组件源码需要引用运行时资源 URL（如 CSS、图片路径）而不把资源合并进 JS 的场景；以及需要自定义 URL 生成规则的场景。
- **不适用**：`net` / `npm` 类型模块附加 `?url`（`resolveId` 会触发规则报错）；资源文件拷贝须配合 `snail.rollup-asset`。

## 2. 使用约束

- 直接依赖 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`、`snail.rollup-url` 不承担文件拷贝；完整命令见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- 只从包名导入，禁止 deep import `snail.rollup-url/src/...` 或 `snail.rollup-url/dist/...`。
- `URL_HANDLES` 为进程级可变数组，按注册顺序执行；返回非空字符串即采用，全部未命中时回退 `context.forceFileExt(url)`。
- `buildUrlResolve(id, needVersion)` 返回 `{ id: "URL:" | "URL_VERSION:" + id, external: false }`；`URL_VERSION:` 加载时经 `snail.core` 的 `version.formart` 处理，版本参数可由 `configVersion` 配置。

## 3. 文档维护规范

- 只为 `src/index.ts` 导出的默认 `urlPlugin`、`URL_HANDLES`、`buildUrlResolve` 写文档；不维护文档生成脚本。
- 纯 AI 阅读源码注释、类型定义与测试撰写；注释与实现冲突时以实现为准并注明。入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。
