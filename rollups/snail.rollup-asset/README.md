# 1、基础简介

1. 作为 `snail.rollup` 的资源管理插件，自动管理组件依赖的资产文件（`.png` / `.jpg` / `.jpeg` / `.gif` / `.svg` / `.html`），将 `component.root` 下的资源拷贝到输出目录；版本见 [package.json](package.json) 的 `version`，MIT
2. 通过 `snail.rollup-url` 的 `buildUrlResolve(url, true)` 为 `import` 的资产注入带版本参数的 URL 字符串，版本参数由 `snail.core` 的 `version` 管理
3. 借助 `AssetManager` 去重与 `writed` 标记支持 watch 模式增量拷贝，并在 `buildStart` 拦截 `context.assets.push` 自动注册监视文件

安装与导入（仅默认导出，无具名导出、无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import assetPlugin from "snail.rollup-asset";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与公开入口
- [AI 使用指南](docs/ai-usage.md)：资源拷贝、版本 URL 与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src | 插件入口 | `src/index.ts` 默认导出 `assetPlugin` |
| test | 测试与样本 | `test/asset.png`、`test/web/` 样本与 `rollup-asset.test.ts` 验证显式资产与 import 资产输出 |

`assetPlugin` 须与 `snail.rollup-url` 一同加入 `PluginBuilder` 返回值（且 `urlPlugin` 在前），负责 `URL_VERSION:` 模块的实际加载。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
