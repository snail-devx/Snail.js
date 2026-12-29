---
description: snail.vue 包专属文档与维护规则，涉及该包组件文档、弹窗、样式映射或 Sort 依赖时参考
alwaysApply: false
enabled: true
---

# snail.vue 专属规则

## 1. 定位与真相源

- Vue 3.5+ / TypeScript UI 组件库（版本见 [package.json](../../../packages/snail.vue/package.json) 的 `version`，MIT），依赖 `vue ^3.5.14`、`snail.core >=3.0.1`、`snail.view >=3.0.1`、`sortablejs >=1.15.6`。**无全局 `app.use()`**，统一通过 `import { components } from "snail.vue"` 解构组件。
- `src/exporter.ts` 是唯一导出清单，`dist/snail.vue.d.ts` 是类型契约；因 `export *` 顺带导出、但只供 `src/` 内部消费的符号（`getBuiltinIcon`、`getBuiltinIconOptions`、`as`、`syncValue`、`buildCommonFooter`、`correctAppEnv`、`useTreeContext` 等）不写文档。
- 直接依赖安装命令 `pnpm add vue snail.core snail.view sortablejs` 只写在 `docs/README.md`；根级 `README.md`、`AGENTS.md`、`docs/ai-usage.md`、`llms.txt` 仅保留简述与锚点引用。
- `src/snail.vue.ts` 入口已内置 `onMountScope(scope => { scope.global != true && getCurrentScope() && onScopeDispose(scope.destroy); })`，正常引入本包不需重复注册；仅单独使用 `snail.core` / `snail.view` 时才需自行注册。

## 2. 文档组织与系列收束

- `docs/components/<分类>/<kebab>.md` 共 33 份，覆盖 36 个组件；分类与 `src/<分类>` 一一对应（base 9 / container 8 / control 6 / other 3 / picker 2 / prompt 5）。`docs/apis/` 共 5 份（覆盖 12 个公开导出）。
- 系列收束：
  - `container/table.md` 收录 Table 系列：`Table` 基础骨架 → `DataTable` 对 `Table` 再次封装提供桌面端数据加载管理、`ElasticTable` 基于 `Elastic` 封装提供移动端数据加载管理；
  - `container/page.md` 收录 Page 系列：`Page` 页面容器 → `PageShell` 基于 `Page` + `Dynamic` 封装的页面壳（示例推荐通过 `usePopup` 弹窗使用）；
  - `ElasticBar` / `ElasticPadding` / `ElasticUpdown` 作为 `Elastic` 的 `#plugin` 配套插件，并入 `container/elastic.md` 的 `# 辅助组件` 章节，不单独建文。
- 按生效范围归并：`configPopup` 并入 `use-popup.md`；`newApp` / `useApp` / `onAppCreated` / `INJECTKEY_AppEnv` / `mount` / `mountByUrl` 归入 `app.md`；`MOTION` 收录在 `base/motion.md` 的 `# 常量` / `## MOTION`。

## 3. 组件文档写法要点

- 顶层章节顺序固定：`# 组件` → `# 辅助组件` → `# 常量` → `# 类型定义` → `# 示例` → `# 注意事项与常见错误`；按属性钻取、表格吸收 JSDoc、删重复块（详见 `.codebuddy/rules/docs-jsdoc-and-tables.md`）。
- `### DOM 与类路径` 小节的归属、触发条件与路径写法见 [docs-dom-class-path.md](../docs-dom-class-path.md)。
- 示例须与源码实际模板结构一致：`DataTable` 的 `header` / `default` / `row` / `footer` 插槽位于已渲染的 `<tr>` 内，**外部必须自行渲染 `<td>`**（序号列 `<td class="index">` 由组件渲染，不要重复渲染或包 `<tr>`）；`Table` 的 `header` / `main` / `footer` 插槽需自行从 `<tr>` 开始。
- 事件表以源码实际 `$emit` 为准：如 `TableEvents = ReadyEvents<void> & Pick<ScrollEvents, "bottom">`，但 `table.vue` 未触发 `ready`，事件表只列 `bottom` 并注明类型差异。

## 4. 外部接入特例（权威位置：`docs/README.md`）

- **样式**：`dist/snail.vue.js` 内部通过 `setTimeout(link.register, 0, "/styles/snail.vue.vue.css")` 动态注册样式。外部项目须把 `snail.vue/dist/styles/snail.vue.vue.css` 导入自己项目产出站点实际 URL，并同步 `linkMap.set("/styles/snail.vue.vue.css", 站点实际样式URL)` 完成映射（在导入 `snail.vue` 前同步调用，不要放进异步回调）；不得再写 `link.register("snail.vue/dist/styles/snail.vue.vue.css")` 的旧用法。
- **`Sort` 依赖脚本**：`src/base/sort.vue` 在 `onMounted` 调用 `script.load("sortablejs")`，未注册时会把 `"sortablejs"` 当作 URL 加载而失败。使用方须在 `Sort` 挂载前通过 `snail.core` 的 `script.register({ id: "sortablejs", url })` 提前注册站点实际的 Sortable UMD/IIFE 脚本（同一 id 不可重复注册）；组件级说明保留在 `docs/components/base/sort.md`。
- `configPopup` 必须在应用启动时、任何弹窗打开之前调用一次。

## 5. 已核实的源码与注释差异（如实记录）

- `FlashNumber` 尚未实现，模板输出「-----还没实现，别用」，禁止生产使用。
- `Spinner` 无 props，注释中「可传入大小」未实现，SVG 固定 `24×24`，需 CSS 覆盖。
- `Empty.imageUrl` 因模板 `<img>` 被注释而不生效。
- `Loading` 动画名不可配置，仅 `show` / `maskDisabled` / `rootClass` 生效。
- `Switch` / `Fold` 非 `v-model`，分别为 `:value` + `@change`、`:status` + `@change`。
- `DragVerify` 成功后不可重置。
- `DateTimePicker` 的 `format` 默认 `"yyyy-MM-dd"` 且不支持 `"HH"`；移动端忽略 `display` 与 `toolbar.disabled` / `toolbar.nowDisabled`。
- `DataTable` 行选择需先 `index: true`，行插槽不做 `v-model`。
