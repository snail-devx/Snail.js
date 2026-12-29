# 1、基础简介

1. 作为 `snail.rollup` 的视图管理插件，将 `component.views` 指定的 HTML 模板中的 `${InjectScript}` 标记替换为脚本片段后输出到 `distRoot`；版本见 [package.json](package.json) 的 `version`，MIT
2. 支持通过 [ViewOptions](../snail.rollup/docs/types.md#viewoptions) 的 `handle` 句柄对生成的 HTML 内容做二次处理，并借助 `AssetManager` 与 `writed` 标记支持 watch 模式增量写入
3. 使用 `context.writeFile` 直接写文件（不使用 `emitFile`），因此输出 `dist` 可为站点内任意绝对路径，不受 `emitFile` 文件名限制

安装与导入（仅默认导出，无具名导出、无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import htmlPlugin from "snail.rollup-html";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与公开入口
- [AI 使用指南](docs/ai-usage.md)：视图注入、自定义句柄与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src | 插件入口 | `src/index.ts` 默认导出 `htmlPlugin` |
| test | 测试与样本 | `test/web/views/index.html` 模板与 `rollup-html.test.ts` 验证 `${InjectScript}` 替换与 `handle` 调用 |

`htmlPlugin` 比 [PluginBuilder](../snail.rollup/docs/types.md#pluginbuilder) 多一个 `injectScript` 参数，需在 `PluginBuilder` 回调中包装调用。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
