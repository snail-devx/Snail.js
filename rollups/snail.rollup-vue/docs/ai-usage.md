# snail.rollup-vue AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.1` 与 `snail.rollup-script` / `-style` / `-inject` / `-url`。

## 1. 安装与导入

直接依赖与运行时配套依赖见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import vuePlugin from "snail.rollup-vue";
```

- 禁止 deep import `snail.rollup-vue/src/...` 或 `snail.rollup-vue/dist/...`。

## 2. 按任务选择入口

### 2.1 Vue SFC 规则

`vuePlugin` 返回 `{ ...originPlugin, ...rullupPlugin }`，其中 `originPlugin` 为固定 `isProduction: true` 的 `@vitejs/plugin-vue` 实例（未跟随 `options.isProduction`），并拦截 `compiler.parse` 做以下校验：

- `<style>` 标签未显式指定 `lang` → `.vue file must set lang attribute value in style tag.`
- `<script>` 标签未显式指定 `lang` → `.vue file must set lang attribute value in script tag.`
- 按 `<style>` 顺序维护 `cssChunkMap`，记录 `scoped`（依据 `attrs.scoped` 是否存在）以支持 watch 模式复用未变化的片段。

`resolveId` 对无 query 且 `.vue` 的模块：`net` 触发 `import vue component failed: cannot load from network path.`；`src` 须位于 `component.root` 下，否则触发 `import vue component failed: file must be child of componentRoot.`；记录 `transformMap` 并返回物理路径。其余情况转交 `@vitejs/plugin-vue`。

### 2.2 样式与脚本处理

`transform` 仅处理 `transformMap` 命中的模块，并使用内部 `parseVueRequest` 解析 `lang.xxx` 查询：

- `query.vue && query.type === "style"`：用 `getStyleProcessor` 的 `transform` 编译（`scopeId` 为 `query.scoped ? "data-v-" + query.scopeId : undefined`），结果存入 `cssChunkMap` 并监视 `@import` 依赖；返回 `buildAddLinkCode(href)`，非 watch 模式全局只注入一次（watch 模式每次都生成注入代码以覆盖多组件场景）。
- `query.vue && query.type === "script"`：用 [transformScript](../../snail.rollup-script/docs/api.md#transformscript) 编译。
- 其余：调用 `@vitejs/plugin-vue` 原生 `transform`，若 id 为 `.vue` 再执行一次 `transformScript`。

### 2.3 CSS 合并输出

`buildEnd` 无错误时先删除已存在的 `cssChunkDist`，再按 `cssChunkMap` 顺序拼接各片段（含 `/* src:<相对路径> index:<序号> */` 注释）写入。输出位置为 `dirname(component.src)` + `options.cssChunkFolder || "./styles"` + `<组件文件名>.vue.css`。**实现现状**：多片段 sourcemap 合并尚未实现。

## 3. 常见错误排查

- `.vue file must set lang attribute value in style tag.` / `script tag`：补上 `lang="less"` / `lang="ts"` 等属性。
- `import vue component failed: file must be child of componentRoot.`：引用了 `component.root` 外的 `.vue` 文件。
- `please use "snail.rollup-inject" to resolve dynamic module.`：`buildAddLinkCode` 生成的 `DMI:SNAIL_ADD_LINK` 未被 `injectPlugin` 解析。

## 4. 文档导航

- [api.md](api.md): `vuePlugin`
