# 1、基础简介

1. 作为 `snail.rollup` 的 URL 插件，支持在 `import` 模块时附加 `?url` 查询，将模块路径转换为基于 `srcRoot` / `siteRoot` 推导的网络 URL 字符串；版本见 [package.json](package.json) 的 `version`，MIT
2. 提供 `URL_HANDLES` 句柄数组，允许按升序对生成的 URL 做二次处理；返回非空字符串即中断，否则回退 `context.forceFileExt(url)`
3. 提供 `buildUrlResolve`，生成 `URL:` / `URL_VERSION:` 内部模块 id 供其他插件注入 URL，其中 `URL_VERSION:` 由 `snail.core` 的 `version.formart` 追加版本参数

安装与导入（全部为具名导出及默认导出，无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import urlPlugin, { URL_HANDLES, buildUrlResolve } from "snail.rollup-url";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与全部 3 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：URL 句柄、版本注入与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src | 插件入口 | `src/index.ts` 导出默认 `urlPlugin`、`URL_HANDLES` 与 `buildUrlResolve` |
| test | 测试与样本 | `test/web/` 提供 `src` / `net` / `npm` / `version` 引入样本，`rollup-url.test.ts` 验证解析结果 |

`urlPlugin` 须作为 `PluginBuilder` 返回值插入 `snail.rollup` 的插件链；`snail.rollup-asset` 与 `snail.rollup-style` 依赖本包提供的 `buildUrlResolve`。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
