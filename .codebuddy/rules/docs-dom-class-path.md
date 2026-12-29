---
description: snail.vue 组件文档「DOM 与类路径」章节的编写规则，涉及 DOM 结构、CSS 类路径、端别标记与样式重写时参考
alwaysApply: false
enabled: true
---

# 组件「DOM 与类路径」编写规则

> 权威适用范围：`packages/snail.vue/docs/components/**/*.md` 的 `### DOM 与类路径` 小节；对外简版见 `packages/snail.vue/docs/README.md` 的「组件 DOM 与类路径通用规则」。

## 1. 章节归属与触发条件

- 标题固定为 `### DOM 与类路径`，置于对应 `## <组件> 组件` 内的 `### 插槽` 之后。
- 系列组件收束在同一份文档时（如 `container/table.md`、`container/page.md`），**每个组件各写一节**，不得把多条实现线合并挂在最后一个组件下；共用同一 DOM 的组件（如 `Page` 与 `PageShell`）各自写明复用关系与自身追加的类锚点，不重复整段路径清单。
- 仅对有自身 DOM 且有实际样式规则的组件附该小节；无自身 DOM（仅渲染插槽或动态组件）或无实际 CSS 样式规则时不强制添加（如 `Env`、`Motion`、`Dynamic`、`Sort`、`FlashNumber`）。
- 组件根为其他组件时，只写本组件自身施加的根类与 DOM 路径，**忽略被包裹组件输出的根类与根样式**（如 `Table` 根为 `Scroll`，不列 `.snail-scroll`、`scroll-xy`、滚动条尺寸与溢出状态类；`DataTable` 忽略 `Table` / `Scroll` 根类；`ElasticTable` 忽略 `Elastic` 根类；`Page` 忽略 `Layout` 根类；`PageShell` 忽略 `Page` 根类），需要时交叉引用被包裹组件文档。

## 2. 路径、选择器与标记写法

- 先写根元素与叠加的状态 / 方向 / 模式类，再按 `>` 直属子关系逐层列出具名子区域与 CSS 路径；**写全样式修饰链**（父级作用域 + 根类 + 状态/方向类 + `>` 直属子区域类），提高选择器优先级并避免命中嵌套组件的同名区域。
- 写清各区域渲染条件（props、插槽、状态）、`class` / `rootClass` 自定义类锚点及行内样式约束；尺寸类 props 以行内样式写入时，应通过 props 配置，确需覆盖时使用 `!important`，样式重写适合背景、边框、内边距等非行内属性。
- 端别适配可通过 `useApp().mode`（`"desktop" | "mobile"`，仅 `"mobile"` 识别为移动端）在父容器挂 `desktop` / `mobile` 类，再按上述路径补全端别前缀；组件自身不一定输出 mode 类。
- 经 `usePopup()` 打开的弹窗组件，根元素由对应根组件经 `<Dynamic :class="...">` 附加弹窗类；`usePrompt().confirm`、`usePicker().showScroll()` 及 `showDateTime()` / `showAction()` 的 dialog 模式底层同样走 `popup.dialog`。相关组件须在根容器路径中标出对应弹窗类：
  - `dialog`（`src/base/components/dialog-root.vue`）：附加 `dialog-body`、状态类 `open` / `active` / `unactive` / `closed` 与动效类，外层容器为 `.snail-dialog`，写全如 `.snail-dialog > .snail-scroll-picker.dialog-body`；
  - `popup`（`src/base/components/popup-root.vue`）：附加 `snail-popup`、状态类与动效类，并写入行内 `z-index`；
  - `follow`（`src/base/components/follow-root.vue`）：附加 `snail-follow`、`initial`（首次定位完成后移除）、状态类与动效类，并写入行内 `z-index`。
  动效类由 `context.motion.value` 在打开 / 关闭阶段短暂附加（如 `fade-in` / `scale-in` / `bottom-in`），不作稳定样式锚点。
- 组件若自身在 DOM 上带有桌面 / 移动端区分标记（如根元素或子区域的 `desktop` / `mobile` 类），须在该小节明确标出类名与生效条件；无此标记的组件不标注否定说明（如 Layout 仅输出 `horizontal` / `vertical`）。内嵌组件带端别标记时（如 `Tree` 内嵌 `Search`）可注明来源。
- 不单独建 `styles` 目录、不写媒体查询重写示例、不贴整段 Less 样式代码；以类名与影响路径清单为主。
- 每节末尾交叉引用 `packages/snail.vue/docs/README.md` 的「组件 DOM 与类路径通用规则」（锚点 `#组件-dom-与类路径通用规则`，相对路径按文档层级调整）。
