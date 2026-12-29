# snail.rollup-style AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.0`、`snail.rollup-url`、`snail.rollup-inject`。

## 1. 安装与导入

直接依赖见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import stylePlugin, { getStyleProcessor, buildAddLinkCode, STYLE_EXTEND_PATHS, MODULE_INJECT_LINK } from "snail.rollup-style";
```

- 禁止 deep import `snail.rollup-style/src/...` 或 `snail.rollup-style/dist/...`。

## 2. 按任务选择入口

### 2.1 样式 import 与输出

`stylePlugin.resolveId` 仅处理 `context.isStyle(module)` 为真的模块；`net` 直接返回 `buildUrlResolve(module.id, false)`；`src` 先 `mustInSrcRoot`，按 `context.buildPath(module.id)` 将扩展名强制 `.css`，仅在 `component.root` 下时加入 `transformMap` 等待编译，返回 `buildUrlResolve(url, false)`。`npm` 模块样式不支持，触发规则报错。

`transform` 调用 `styleProcessor.transformFile(style.src)` 编译；`buildEnd` 无错误时写 `.css` 与可选 `.css.map`，并清理内存缓存。`watchChange` 对自身或 `dependencies`（`@import` 文件）变化清除 `writed` / `css` / `map`。

### 2.2 资源与 `@import` 规则

`getStyleProcessor` 的 PostCSS 链内置 `buildUrlCheckerPlugin`：

- `data:image/` 直接返回；网络路径经 `version.formart` 追加版本。
- 物理路径须存在且位于 `srcRoot` 下，位于 `component.root` 下时推入 `context.assets` 供拷贝，输出 URL 经 `version.formart` 追加版本。
- `preprocessStyle` 按扩展名选择预处理器（见 [STYLE_EXTEND_PATHS](processor.md#style_extend_paths)），`less` 配置 `syncImport: true`、`rewriteUrls: true`、`processImports: true`；`@import` 文件若属于 `srcRoot` 但不属于 `component.root`，触发规则报错。

### 2.3 动态注入 link 标签

模块加载时若 `MODULE_INJECT_LINK` 未注册，自动通过 `snail.rollup-inject` 的 `registerDynamicModule` 注册运行时 `addLink` 代码（按 href 小写去重，自动追加 `version.getVersion(true)` 参数）。调用 `buildAddLinkCode(url)` 生成 `import addLink from "DMI:SNAIL_ADD_LINK"; addLink(url);`，由 `snail.rollup-vue` 用于注入合并后的 CSS 文件。

## 3. 常见错误排查

- `resolve style failed: not support module.type value. type:npm.`：npm 包样式无法推导站点 URL。
- `import style file must be child of componentRoot when it is child of srcRoot.`：样式 `@import` 了 `component.root` 外的源码文件。
- `@import file in style file is not exists`：`url()` 引用的物理文件不存在。
- `please use "snail.rollup-style" to resolve style file.`：插件链未加入 `stylePlugin`，由 `snail.rollup` 的 `endpointPlugin` 触发。

## 4. 文档导航

- [api.md](api.md): `stylePlugin`、`MODULE_INJECT_LINK`、`buildAddLinkCode`
- [processor.md](processor.md): `getStyleProcessor`、`STYLE_EXTEND_PATHS`、`StyleTransformResult`、`IStyleProcessor`
