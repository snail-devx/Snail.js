---
description: snail.view 包专属文档与维护规则，涉及该包的文档、样式接入或 DOM 工具时参考
alwaysApply: false
enabled: true
---

# snail.view 专属规则

## 1. 定位与真相源

- 视图界面工具包（版本见 [package.json](../../../packages/snail.view/package.json) 的 `version`，MIT），依赖 `snail.core >=3.0.1`；唯一出口 `src/snail.view.ts`，共 58 个公开符号（9 函数、5 常量、44 类型），无默认导出、无全局安装 API。
- 直接依赖安装命令 `pnpm add snail.core` 只写在 `docs/README.md`；根级 `README.md`、`AGENTS.md`、`docs/ai-usage.md`、`llms.txt` 仅保留简述与锚点引用。
- `src/utils/animation-util.ts` 与 `src/utils/link-util.ts` 仅内部消费；`src/utils/` 中除 `HEIGHT` / `WIDTH` 外不写文档。
- 除 `css.parse` / `css.buildStyle` 与 `HEIGHT` / `WIDTH` 外，其余能力依赖 `document` / 浏览器 DOM API。

## 2. 目录组织与忽略项

- `src/components/` 是平铺的 6 个 ts 文件，因此 6 份模块文档直接平铺在 `docs/components/`（`css` / `animation` / `observer` / `scroll` / `elastic` / `link`），**不强制增加 `base` / `dom` / `web` 分类目录**，索引与交叉引用同步按该层级书写。
- **`src/styles_2/` 尚未完成，一律忽略**：文档生成、校验与符号统计跳过该目录，不解析其中的样式或类名（当前仅 5 个 `.less` 实验稿：`base` / `box` / `flex` / `motion` / `text`），待完成后再评估是否纳入。

## 3. 外部接入特例（权威位置：`docs/README.md`）

- `dist/styles/app.less` / `dist/styles/mixins.less` 是 Less 源文件，包内不自动注入；外部项目须自建 `.less` 文件并 `@import "snail.view/dist/styles/app.less";`（混入按需 `@import "snail.view/dist/styles/mixins.less";`），由项目样式入口编译。
- **不得用 `link.register()` 直接加载 `.less`**（该方法只处理已编译 `.css`）；`linkMap` / `link.register` 的真实用法见 `docs/components/link.md`。
- 初始化接入 `IScope` 销毁管理（`onMountScope` 从 `snail.core` 导入）的完整代码见 `docs/README.md` 的「依赖安装与环境初始化」。

## 4. 源码与注释/类型一致性

- 文档以实现为准，不照搬注释；发现差异时如实记录并同步修复源码、类型声明与文档。
- 已修复的历史差异：`scrollIntoView` 的 `delay` 判断、`useScroll` 的 `y-bar` 添加条件、`ScrollStatus.left` / `right` / `top` / `bottom` 无滚动条时返回 `undefined` 且与 `boolean | undefined` 类型声明一致、`useObserver.onOverflow` / `onMutation` 的校验报错前缀。当前无已知未修差异。
