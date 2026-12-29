# 1、基础简介

1. 作为 `snail.rollup` 的 Vue 单文件组件编译插件，基于 `@vitejs/plugin-vue` 编译 `.vue` 的模板与脚本，并将 `<style>` 合并输出为独立 `.vue.css` 文件；版本见 [package.json](package.json) 的 `version`，MIT
2. 要求 `<script>` 与 `<style>` 标签显式声明 `lang` 属性，限制 `.vue` 模块只能在 `component.root` 下引入，禁止网络路径加载
3. 复用 `snail.rollup-script` 的 `transformScript` 编译脚本与模板结果，复用 `snail.rollup-style` 的 `getStyleProcessor` 编译样式，并通过 `buildAddLinkCode` 动态注入合并后的 CSS 文件

安装与导入（仅默认导出，无具名导出、无全局安装 API；完整安装命令与初始化步骤见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import vuePlugin from "snail.rollup-vue";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 1 份 API 文档与公开入口
- [AI 使用指南](docs/ai-usage.md)：Vue 编译规则、CSS 合并输出与常见错误排查

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| src/index.ts | 插件入口 | 默认导出 `vuePlugin`，合并 `@vitejs/plugin-vue` 与自定义规则插件 |
| src/models | 类型定义 | `vue-style-model.ts` 的 `VueStyleTransformResult` 仅模块内部使用，未从 `src/index.ts` 导出 |
| test | 测试与样本 | `test/web/` Vue 样本、`vitest.config.ts` 与 `rollup-vue.test.ts` |

`vuePlugin` 须与 `snail.rollup-url` / `snail.rollup-inject` / `snail.rollup-asset` / `snail.rollup-script` / `snail.rollup-style` 一同加入插件链。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
