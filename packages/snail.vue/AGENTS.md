# snail.vue — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · Vue 3.5+ · TypeScript · MIT · 无全局 install 插件

## 1. 包定位与适用边界

- **是什么**：基于 `snail.core`（作用域/脚本/样式机制）与 `snail.view`（基础样式），封装的 Vue 3 常用 UI 组件库，并提供命令式弹窗、选择器、提示管理器。
- **适用**：Vue 3 + TypeScript 项目，桌面端或移动端，接受 `snail.core` / `snail.view` 作为运行时依赖。
- **不适用**：React / Angular / Vue 2；不愿引入 `snail.core` / `snail.view` 的项目。不要在不支持的环境中强行套用本包。

## 2. 在三方项目中使用（必须遵守）

### 2.1 依赖安装与外部接入（必须遵守）

- 显式安装直接依赖（pnpm 严格依赖树下不可只用传递依赖），完整命令与版本约束见下方链接。
- **样式映射**：须把 `snail.vue/dist/styles/snail.vue.vue.css` 导入自己项目，并同步 `linkMap.set("/styles/snail.vue.vue.css", 站点实际样式URL)`；不得用 `link.register()` 加载 `.less`。
- **`Sort` 脚本注册**：须在 `Sort` 挂载前通过 `script.register({ id: "sortablejs", url })` 提前注册 Sortable 脚本，同一 id 不可重复注册。
- 完整命令、版本约束、初始化顺序与代码示例见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。

### 2.2 组件取用方式

本包**没有** `app.use(SnailVue)` 这类全局安装 API。统一从 `components` 对象解构使用：

```ts
import { components } from "snail.vue";
const { Button, Table, Select } = components;
```

在 `<script setup>` 中解构出的变量可直接用于模板；不要发明 `<SnailButton>` 等不存在的组件名。

### 2.3 应用环境与生命周期

- 用 `newApp(type, env, RootComponent, props)` 创建 Vue app，它会通过 `provide` 注入 `AppEnv`（`mode: "desktop" | "mobile"`，`script`）。若不使用 `newApp`，可自行 `createApp()` 后通过根导出的 `INJECTKEY_AppEnv` 手动 `provide` 环境。
- 子组件中通过 `useApp()` 获取环境（返回值已校正，字段完整）。
- 需要在指定 DOM 节点挂载独立组件时，用根导出的 `mount(env, target, { component, props })` 或 `mountByUrl(env, target, mountUrl, props)`，两者均返回可销毁的 `IScope`（详见 `docs/apis/app.md`）。
- 命令式管理器（`usePopup` / `usePrompt` / `usePicker` / `useReactive`）返回 `IScope` / `IAsyncScope`，支持 `destroy()`；在 Vue `setup` 中创建的非全局作用域会由 `onMountScope` 注册 `onScopeDispose` 自动销毁。需要长期存活时传 `{ global: true }` 并自行管理销毁。

### 2.4 命令式能力


| 入口          | 主要方法                                        | 说明                                                                                       |
| --------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `usePopup()`  | `popup` / `dialog` / `follow`                   | 通用弹窗、模态对话框、跟随弹窗；返回 `IAsyncScope<T>`；全局配置 `configPopup()` 见同一文档 |
| `usePrompt()` | `confirm` / `toast`                             | 确认弹窗与消息提示，内部基于 `usePopup`                                                    |
| `usePicker()` | `showDateTime` / `showScroll` / `showAction` 等 | 基于 `IPopupManager` 的日期、时间、滚动、动作选择器                                        |

`configPopup` **必须在应用启动时、任何弹窗打开之前调用一次**；不要放在点击回调里，否则弹窗层级会混乱。`zIndex` 仅作为参考值，实际层级由管理器动态调整。

### 2.5 类型与属性

- 所有 props / 配置类型集中在 `dist/snail.vue.d.ts`，命名规律为 `*Options`（如 `ButtonOptions`、`TableOptions`、`PopupOptions`）；事件类型如 `ClickEvents`。
- **写组件调用前先查 `dist/snail.vue.d.ts` 中对应的 `*Options` 定义**，以注释中的默认值和枚举值为准，不要凭经验猜 props、事件名或 CSS 类名。
- 组件分类：`base`（Button/Dynamic/Env/Field/Icon/Motion/Search/Sort/Switch）、`container`（Flex/Fold/Layout/Page/PageShell/Scroll/Tabs/Elastic/ElasticTable/Table/DataTable）、`control`（Choose/Input/Number/Select/Textarea/Tree）、`other`（Action/Card/FlashNumber）、`picker`（DateTimePicker/ScrollPicker）、`prompt`（DragVerify/Empty/Loading/Progress/Spinner）。`ElasticBar` / `ElasticPadding` / `ElasticUpdown` 是 `Elastic` 的 `#plugin` 配套插件，合并在 [Elastic 文档](docs/components/container/elastic.md) 中，不单独建文档。完整导出清单见 `src/exporter.ts`。

### 2.6 禁止事项

- 禁止 deep import `snail.vue/src/...`；只从包名 `snail.vue` 导入。
- 禁止虚构全局注册、不存在的组件名、props、事件或 CSS 变量。
- 禁止绕过组件类型直接硬编码颜色/尺寸覆盖内部 `.snail-*` 样式；优先用组件自身的 `type` / `size` / `width` / `height` 属性。
- 禁止在 `configPopup` 之前依赖弹窗默认层级，或把 `zIndex` 当成固定值。

## 3. 维护本包源码时

- 目录：`src/<分类>/xxx.vue` 为组件；`src/<分类>/models/xxx-model.ts` 为 `*Options` 类型；`src/<分类>/utils/` 为工具方法。
- **`src/exporter.ts` 是唯一导出清单**：新增组件、类型或方法必须在此登记，并同步加入文件末尾的 `components` 对象，否则不会进入发布产物。
- 组件约定：`<script setup lang="ts">` + `defineOptions({ name: "Xxx", inheritAttrs: true })` + `defineProps<XxxOptions>()` + `defineEmits<...>()`；专属样式写在组件 `<style lang="less">` 内，类名以 `.snail-` 开头。
- 构建与发布（在仓库根目录执行）：`pnpm run "build vue"` 开发构建；`pnpm run "release vue"` 生成 `release/snail.vue` 发布目录（pnpm 10 下带空格的脚本名需 `pnpm run "<脚本名>"`）。根级随包分发文件由 `scripts/release.js` 的 `DEFAULT_FILES` 控制，需同步登记；`docs/` 目录由脚本递归全量复制（仅用 Node 原生 API，不调用系统命令），新增文档无需额外配置。
- 产物：`dist/snail.vue.js`（ES）、`dist/snail.vue.umd.js`（UMD）、`dist/snail.vue.d.ts`（合并类型）、`dist/styles/snail.vue.vue.css`、`vue.code-snippets`。
- 回归验证：`packages/snail.vue-example` 是示例与集成验证工程，改动组件后在此验证渲染与交互；不要只依赖类型检查。
- **文档范围原则**：只为明确提供给三方项目使用的公开 API / 组件 / 常量写文档，且只给独立使用的组件单独建文。因 `export *` 顺带出现在 `dist/snail.vue.d.ts` 中、但只被 `src/` 内部消费的实现符号（如 `getBuiltinIcon`、`getBuiltinIconOptions`、`as`、`syncValue`、`buildCommonFooter`、`correctAppEnv`、`useTreeContext`），不写入 `docs/apis/`、`llms.txt` 或 `AGENTS.md` 的使用说明；新增对外 API 时按生效范围归并到对应文档（如 `configPopup` 并入 `use-popup.md`、`MOTION` 并入 `docs/components/base/motion.md`、`ElasticBar` / `ElasticPadding` / `ElasticUpdown` 并入 `docs/components/container/elastic.md`）。**章节组织原则**：按类别容器组织顶层 `#` 章节，与 `snail.core` 一致——API 文档将可调用方法收进 `# 方法` / `## <name>`、公开常量收进 `# 常量` / `## <name>`；组件文档将组件主体收进 `# 组件` / `## <Name> 组件`（其 `### 说明` / `### 属性` / `### 事件` / `### 插槽` 降为三级），公开常量收进 `# 常量` / `## <name>`；所有接口、Options、句柄、枚举等具名类型统一收进 `# 类型定义` / `## <TypeName>`，以 `ts` 代码块 + JSDoc 声明块呈现，**不使用表格**；表格仅用于 Vue 组件的属性 / 事件 / 插槽。共用的 `# 示例`、`# 常见错误` / `# 注意事项与常见错误`、`# 生命周期与约束` 与类别容器平级，建议顺序 `# 方法` 或 `# 组件` → `# 常量` → `# 类型定义` → `# 示例` → `# 常见错误`（无对应内容不建空占位）。宿主组件的配套插件作为例外，统一归入该文档的 `# 辅助插件` 章节，各插件以 `##` 区分（如 `docs/components/container/elastic.md`）。**组件文档采用「按属性钻取、表格吸收 JSDoc、删重复块」**：`### 属性` 表格只从 `defineProps` 实际声明的属性出发，逐个钻取到最终类型——属性是内联 / 字面量类型时，直接在属性表吸收该字段的源码 JSDoc 原文（换行用 `<br>`，`@param` / `@returns` 等标签保留）；属性的值是具名类型时，引入该具名类型的定义表格（继承 / 交叉组合类型如 `SelectItem = TreeNode<T, TreeNodeExtend & {...}>`、`DataTableColumnOptions = TableColumnOptions<T> & {...}`、`PageHeaderOptions = Required<TitleOptions> & ...` 须把最终成员合并为一张表，不拆成多个割裂章节）。若组件只通过 `Pick<>` / `Omit<>` 使用某类型的部分字段，只列实际使用的字段，**不得机械引入整个父类型**（如 `Required<Pick<AppEnv, "mode">>` 不引入 `AppEnv` 的 `script`）；通用工具类型（如 `EventsType`）、内部上下文（如 `ITreeBaseContext`）、与属性 / 事件表内容重复的成员定义、已在其他公开文档完整说明的类型（改为交叉引用链接）也不单独成节。属性是具名类型时，在 `### 属性` / `### 事件` / `### 插槽` 章节内以加粗小表就近钻取展开；插槽参数、句柄、数据结构、枚举、函数签名等无法与属性/事件表一对一映射、需要独立成节的具名类型，**不得与 `### 属性` / `### 事件` / `### 插槽` 平级混排**，统一收拢到 `# 类型定义` 一级章节下以 `## <TypeName>` + `ts` 代码块 JSDoc 声明块呈现（按属性 → 事件 → 插槽的引用顺序排列，保留源码 JSDoc），正文引用处必须挂锚点链接且不重复列成员：整段行内代码即具名类型（含泛型 / 数组形式）时整段包成链接，复合类型表达式（联合 / 交叉 / `Pick<>` / 事件参数元组 / 函数签名）保持代码原样并在相邻说明列或章节引导语挂链，不把链接插进行内代码内部。不单独抽集中式基础类型文档，同一类型信息只出现一次，以 AI 阅读顺畅为准。**属性排列顺序**：可判断业务生效 / 匹配优先级时按优先级排（如 `Dynamic` 的 `name > component > url`、必填核心属性在前）；无法判断时严格按源码类型定义顺序排列。交叉类型 `&` 从左到右展开：位于前面的类型成员优先、位于后面的类型成员降级（如 `ElasticBaseOptions = TouchOptions & { elastic, distance?, factor?, dock? }` 中 `preventDefault` 排在最前，`ElasticTableOptions = DataTableBaseOptions<T> & { refresh? }` 中 `refresh` 降级在末尾）；钻取展开的子类型表格同样适用。
- **文档生成方式**：所有文档均由 AI 直接阅读源码注释撰写，**不维护任何文档生成脚本，也不得使用脚本批量产出样板代码**。必须做到：(1) 阅读组件 `.vue` 顶部注释、方法 JSDoc 与 `*Options` 类型注释，提炼出核心用途、解决什么问题、注意事项，而非照抄一句摘要或留 `<!-- TODO -->` 占位；(2) 涉及组件属性时，钻取到属性定义的原始位置读取逐条用途注释，包括交叉类型、`Pick<>` / `Omit<>` 继承的属性以及 `snail.view` 等外部包的基础类型定义，写明用途、默认值、枚举含义与生效条件；(3) 核实示例与源码实际模板结构一致（如插槽内应自行渲染 `<td>` / `<tr>`），不凭惯性套用旧示例。

## 4. 文档入口

- 机器可读索引：`llms.txt`（含 33 份组件文档、覆盖 36 个组件的 `Components / *` 与根级 hooks 的 `APIs / Hooks` 分类索引，随包发布）
- 组件级文档：`docs/components/<分类>/<kebab>.md`（分类与 `src/<分类>` 一一对应，如 `base/button.md`、`container/table.md`），一组件一份说明、属性表、事件、插槽与示例，属性说明钻取至原始类型定义注释；`Table` / `DataTable` / `ElasticTable` 作为 Table 系列收束在 `container/table.md`（基础骨架 → 桌面线 DataTable 封装 Table → 移动线 ElasticTable 封装 Elastic）；`Page` / `PageShell` 作为 Page 系列收束在 `container/page.md`（PageShell 基于 Page 封装）；`Elastic` 的配套插件作为独立章节并入 `container/elastic.md`
- 组件文档顶层章节顺序：`# 组件` → `# 辅助组件` → `# 常量` → `# 类型定义` → `# 示例` → `# 注意事项与常见错误`（按需出现，不建空占位；`# 常量` 置于 `# 类型定义` 之前；`Elastic` 的配套插件章节名为 `# 辅助组件`）
- 根级 API / hooks 文档：`docs/apis/` 下 5 份按生效范围归并的文档（`use-popup.md` 含 `usePopup` + `configPopup`、`app.md` 含 `newApp` + `useApp` + `onAppCreated` + `INJECTKEY_AppEnv` + `mount` + `mountByUrl`），只收录公开 API 的导入方式、签名、参数、类型定义与生命周期，依据源码 JSDoc 撰写。公开常量 `MOTION` 收录在 [Motion 组件文档](docs/components/base/motion.md)（`# 常量` / `## MOTION`）
- 文档总索引：`docs/README.md`（依赖安装与环境初始化的权威步骤，以及 33 份组件文档与根级公开 API 的入口，与 `docs/ai-usage.md` 平级）
- 任务式使用指南：`docs/ai-usage.md`
- 人类文档：包内 `README.md`（包定位与按生效范围的入口导航）
