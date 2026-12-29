# 1、基础简介

1. 作为 `snail.rollup` 的样式管理插件，编译 `.css` / `.less` / `.scss` / `.sass` 等样式文件，自动提取 `url()` 引用的静态资源并做版本管理，钻取 `@import` 依赖并校验边界；版本见 [package.json](package.json) 的 `version`，MIT
2. 预处理器基于 `@vue/compiler-sfc` 的样式预处理实现（默认支持 `less`，`sass` / `scss` / `styl` 需使用方安装对应编译器）；PostCSS 链包含 `buildUrlCheckerPlugin` → `postcss-nested` → `autoprefixer`，生产环境追加 `cssnano`
3. 提供 `getStyleProcessor` 与 `buildAddLinkCode` / `MODULE_INJECT_LINK`，供 `snail.rollup-vue` 复用样式编译与运行时动态注入 `<link>` 标签

安装与导入（默认导出 + 具名导出，无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import stylePlugin, { getStyleProcessor, buildAddLinkCode, STYLE_EXTEND_PATHS, MODULE_INJECT_LINK } from "snail.rollup-style";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 2 份 API 文档与全部 7 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：样式编译、资源与 `@import` 边界校验、常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| components | 处理器实现 | `processor.ts` 导出 `STYLE_EXTEND_PATHS` / `getStyleProcessor`；`preprocessors.ts` 为内部预处理器实现，未从 `src/index.ts` 导出 |
| models | 类型定义 | `style-model.ts` 导出 `StyleTransformResult` / `IStyleProcessor` |
| src/index.ts | 插件入口 | 默认导出 `stylePlugin`，并导出 `MODULE_INJECT_LINK` / `buildAddLinkCode`；模块加载时自动注册 `MODULE_INJECT_LINK` 动态模块 |
| test | 测试与样本 | `test/root.less`、`test/asset.png`、`test/web/` 与 `rollup-style.test.ts` |

`stylePlugin` 与 `snail.rollup-url` / `snail.rollup-inject` 配合：`resolveId` 以 `buildUrlResolve(url, false)` 输出样式 URL，`buildAddLinkCode` 依赖 `snail.rollup-inject` 解析动态模块。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
