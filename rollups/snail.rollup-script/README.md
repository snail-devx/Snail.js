# 1、基础简介

1. 作为 `snail.rollup` 的脚本编译插件，完成 `.ts` / `.js` / `.cjs` / `.mjs` 等脚本的解析、公共库 external 判定与编译；版本见 [package.json](package.json) 的 `version`，MIT
2. 使用 Vite 的 `transformWithEsbuild` 编译 TS、使用 Babel（读取 `options.root/.babelrc.json`）编译 JS，输出 `ModuleTransformResult`
3. 按 `component.commonLib` / `disableCommonLib` / `commonLibForceUrl` 规则将公共库转为 external 并登记到 `context.globals`，同时校验 `componentRoot` 边界与入口死循环引用

安装与导入（默认导出 + 具名导出，无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import scriptPlugin, { transformScript } from "snail.rollup-script";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与全部 2 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：公共库判定、编译链与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src | 插件入口 | `src/index.ts` 默认导出 `scriptPlugin`，具名导出 `transformScript` |
| test | 测试与样本 | `test/web/` 脚本样本、`test/.babelrc.json` 与 `rollup-script.test.ts` 验证公共库与编译结果 |

`transformScript` 也被 `snail.rollup-vue` 复用于 `.vue` 的 `<script>` 与模板编译结果转译。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
