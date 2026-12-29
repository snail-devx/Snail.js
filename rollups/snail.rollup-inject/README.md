# 1、基础简介

1. 作为 `snail.rollup` 的动态脚本注入插件，支持在打包过程中向模块图注入动态注册的代码模块，用于插件间代码复用与高阶定制；版本见 [package.json](package.json) 的 `version`，MIT
2. 提供 `registerDynamicModule` / `hasDynamicModule` / `removeDynamicModule` 管理进程级动态模块表，默认导出 `injectPlugin` 负责解析与加载
3. 与 `snail.rollup` 的 `FLAG.DYNAMIC_MODULE`（`"DMI:"`）保护规则配合：未注册的 `DMI:` 模块由 `endpointPlugin` 提示引入本插件并注册

安装与导入（默认导出 + 具名导出，无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import injectPlugin, { hasDynamicModule, registerDynamicModule, removeDynamicModule } from "snail.rollup-inject";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与全部 4 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：动态模块注册、解析与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src | 插件入口 | `src/index.ts` 默认导出 `injectPlugin`，具名导出 3 个动态模块管理函数 |
| test | 测试与样本 | `test/web/inject.ts` 引入 `DMI:AddStyle` 等动态模块，`rollup-inject.test.ts` 验证注册、重复注册与移除 |

`injectPlugin` 须作为 `PluginBuilder` 返回值插入 `snail.rollup` 的插件链；动态模块表为进程级共享状态，区分大小写。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
