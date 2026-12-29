# 1、基础简介

1. 作为 `snail` 系列的 Rollup 打包工具，基于项目化方式管理文件依赖边界，脚本输出为独立组件，适合大型 Library 项目；版本见 [package.json](package.json) 的 `version`，MIT
2. 封装 `RollupOptions` 批量构建：支持按组件数组构建、按项目文件与项目依赖构建、从命令行 `--project` 参数构建；输出路径由 `srcRoot` → `distRoot` 映射，网络路径由 `siteRoot` 推导
3. 标准化组件打包能力，提供 `IComponentContext` 上下文与起点 / 终点内置插件，辅助 `snail.rollup-*` 系列插件共享构建信息并检查缺失插件

安装与导入（全部为具名导出，无默认导出、无全局安装 API；完整安装命令、版本约束与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import { Builder, AssetManager, FLAG, buildDist, buildNetPath, forceExt } from "snail.rollup";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 6 份模块文档与全部 19 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：构建流程、插件上下文与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| components | 构建器与内置插件 | `rollup-builder.ts`（`Builder`）、`asset-manager.ts`（`AssetManager`）、`component-context.ts`（`getContext`，内部）、`point-plugin.ts`（起点 / 终点插件，内部） |
| models | 公开类型定义 | `builder-model.ts` / `component-model.ts` / `module-model.ts` / `project-model.ts`，经 `src/index.ts` 统一导出 |
| utils | 路径与日志助手 | `helper.ts` 导出 `FLAG` / `buildDist` / `buildNetPath` / `forceExt`；其余 `checkSrc` / `isNetPath` / `log` 等为内部实现，禁止 deep import |

`src/index.ts` 是唯一对外出口；`getContext`、`startPointPlugin`、`endpointPlugin` 及 `utils` 中其余方法仅供 `snail.rollup-*` 插件内部消费，不写文档。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
