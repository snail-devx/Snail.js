# 文档索引

组件与根级公开 API 的总入口，与 [任务式使用指南](ai-usage.md) 平级。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.vue` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
# 安装 snail.vue 后，显式安装其直接依赖（pnpm 严格依赖树下不可只用传递依赖）
pnpm add vue snail.core snail.view sortablejs
```

运行时依赖：`vue ^3.5.14`、`snail.core >=3.0.1`、`snail.view >=3.0.1`、`sortablejs >=1.15.6`。包内**无全局 `app.use()` 安装方式**；样式通过 `snail.view` 注册，作用域生命周期依托 `snail.core` 的 `IScope`，`Sort` 的排序库脚本由使用方另行注册。

### 初始化顺序

**先**完成 `linkMap` 样式映射与 `Sortable` 脚本注册，**再**导入并挂载 `snail.vue` 应用。

```ts
// init-setup.ts：须在导入 snail.vue 之前执行，映射与注册均须同步调用
import { script } from "snail.core";
import { linkMap } from "snail.view";
import Sortable from "./Libraries/Sortable/Sortable.min.js?url";

linkMap.set("/styles/snail.vue.vue.css", "/your/site/styles/snail.vue.vue.css");
//  排序组件
script.register({ id: "sortablejs", url: `${Sortable}?${VERSION_QUERY}=1.15.6` });
```

```ts
import "./init-setup";
import { configPopup, MOTION, newApp } from "snail.vue";
import App from "./App.vue";

// 1. 弹窗全局配置：必须在应用启动时、任何弹窗打开之前调用一次
configPopup({ zIndex: 4000, motionDuration: 300, motion: MOTION.scale });

// 2. 创建 Vue app 并注入 AppEnv（mode: "desktop" | "mobile"）
const app = newApp("normal", { mode: "desktop" }, App, {});
app.mount("#app");
```

后代组件通过 `useApp()` 获取 `AppEnv`。若不通过 `newApp` 创建 app，可自行 `createApp()` 后用根导出的 `INJECTKEY_AppEnv` 手动 `provide` 环境；两者都未注入时，`useApp()` 回退到默认环境（`mode: "desktop"`）。

### 外部接入特例处理（必须遵守）

1. **样式映射**：`snail.vue` 构建产物内部通过 `setTimeout(link.register, 0, "/styles/snail.vue.vue.css")` 动态注册样式。外部项目须先把 npm 包中的 `/styles/snail.vue.vue.css`（即 `snail.vue/dist/styles/snail.vue.vue.css`）导入自己项目，产出站点下实际可访问的样式 URL，再用 `linkMap.set("/styles/snail.vue.vue.css", 站点实际样式URL)` 映射内置路径；映射须在内部 `link.register` 执行前同步完成，不要放进异步回调。若还需 `snail.view` 的 `.snail-app` 基础样式与动画库，需在自建 `.less` 文件中 `@import "snail.view/dist/styles/app.less";`（混入按需 `@import "snail.view/dist/styles/mixins.less";`），不得用 `link.register()` 加载 `.less`。
2. **`Sort` 组件依赖脚本**：`Sort` 在 `onMounted` 中调用 `script.load("sortablejs")`，本包不会自动打包或注册该脚本。使用方须在 `Sort` 挂载前通过 `snail.core` 的 `script.register` 提前注册 `id: "sortablejs"`，指向站点下实际可访问的 Sortable UMD/IIFE 脚本地址（示例中的 `VERSION_QUERY` 为站点版本参数名，对应 `sortablejs >=1.15.6`）；同一 `id` 重复注册会报错。

### IScope 销毁管理

`snail.core` / `snail.view` 的多数 `useXXX` 返回「管理器 & `IScope`」，需随宿主生命周期销毁。`snail.vue` 入口 `src/snail.vue.ts` 已内置 `onMountScope` 监听，在 Vue `setup` 中创建的作用域会在组件卸载时自动 `destroy()`（`global: true` 除外）：

```ts
import { getCurrentScope, onScopeDispose } from "vue";
import { onMountScope } from "snail.core";

onMountScope(scope => {
    scope.global != true && getCurrentScope() && onScopeDispose(scope.destroy);
});
```

正常引入 `snail.vue` 时无需重复注册；仅当项目只用 `snail.core` / `snail.view` 时，才需在创建任何作用域之前自行注册。`onMountScope` 只通知注册之后挂载的作用域；框架无关场景把 `getCurrentScope() && onScopeDispose(...)` 换成对应框架的卸载钩子。

## 组件 DOM 与类路径通用规则

组件样式定制统一遵循以下规则：

- 仅对有自身 DOM 且有实际样式规则的组件附「DOM 与类路径」小节；无自身 DOM（仅渲染插槽或动态组件）或无实际 CSS 样式规则时不强制添加。
- 组件根为其他组件时，只写本组件自身施加的根类与 DOM 路径，忽略被包裹组件输出的根类与根样式（如 Table 根为 Scroll，不列 `.snail-scroll`、`scroll-xy`、滚动条尺寸与溢出状态类），需要时交叉引用对应组件文档。
- 根元素带 `snail-*` 固定类，状态 / 方向 / 模式类叠加在根类上；子区域多为直接子元素，重写时**尽量写全样式修饰**（父级作用域 + 根类 + 状态/方向类 + `>` 直属子区域类），以 `>` 限定直属子元素并提高选择器优先级，避免命中嵌套组件的同名区域。
- 端别适配可通过 `useApp().mode`（`"desktop" | "mobile"`，仅 `"mobile"` 识别为移动端）在父容器挂 `desktop` / `mobile` 类，再按上述路径补全端别前缀；组件自身不一定输出 mode 类。
- 经 `usePopup()` 打开的弹窗组件，根元素会被附加弹窗类：`dialog` 加 `dialog-body`（写全如 `.snail-dialog > .snail-xxx.dialog-body`）、`popup` 加 `snail-popup`、`follow` 加 `snail-follow`（首次定位前另有 `initial`）；三者同时叠加状态类（`open` / `active` / `unactive` / `closed`）与短暂动效类，`usePicker().showScroll()` 等 dialog 模式底层同样走 `popup.dialog`。
- 组件若自身在 DOM 上带有桌面 / 移动端区分标记（如根元素或子区域的 `desktop` / `mobile` 类），须在组件文档的「DOM 与类路径」小节明确标出类名与生效条件；无此标记的组件不标注（如 Layout 仅输出 `horizontal` / `vertical`）。
- 组件尺寸类 props 以行内样式写入时，应直接通过 props 配置，不要用 CSS 重写；确需覆盖时须在完整选择器上使用 `!important`。样式重写适合处理背景、边框、内边距等非行内属性。

<!-- COMPONENTS_INDEX:START -->
## 组件索引（33 份文档，覆盖 36 个组件）

按 `src/exporter.ts` 的 `components` 导出清单生成，目录与 `src/<分类>` 一一对应；其中 `ElasticBar`、`ElasticPadding`、`ElasticUpdown` 是 `Elastic` 的 `#plugin` 配套插件，不单独成文，合并收录在 [Elastic 文档](components/container/elastic.md)；`Table` / `DataTable` / `ElasticTable` 作为 Table 系列合并收录在 [Table 系列文档](components/container/table.md)；`Page` / `PageShell` 作为 Page 系列合并收录在 [Page 系列文档](components/container/page.md)。

### base

- [Button](components/base/button.md): 按钮，封装 type/size 常用样式，支持 width/height 覆盖
- [Dynamic](components/base/dynamic.md): 按 name/url/Component 动态加载组件，绑定 props、事件、model 与插槽
- [Env](components/base/env.md): 按 AppEnv 条件渲染子组件，并通过 provide 覆盖环境配置
- [Field](components/base/field.md): 字段容器，渲染标题、描述与错误信息，控件由插槽提供
- [Icon](components/base/icon.md): SVG 图标，内置常用类型并支持自定义绘制路径
- [Motion](components/base/motion.md): 显隐切换动画，封装 Transition/TransitionGroup；含根级公开常量 MOTION 的 11 种动画效果（独立一级章节）
- [Sort](components/base/sort.md): 基于 sortablejs 的拖拽排序包裹组件
- [Search](components/base/search.md): 搜索输入框，含搜索按钮与自动完成
- [Switch](components/base/switch.md): 开关，通过 :value + @change 同步状态，支持只读禁用

### container

- [Flex](components/container/flex.md): flex 弹性布局，支持 row/column 方向与换行
- [Fold](components/container/fold.md): 折叠面板，通过 status 属性与 change 事件管理展开收起，标题支持插槽
- [Layout](components/container/layout.md): 上中下 / 左中右布局，通过插槽插入各区域
- [Page 系列（Page / PageShell）](components/container/page.md): Page 基于 Layout 统一各端页面骨架；PageShell 基于 Page 封装，通过 Dynamic 加载业务组件并下放 setPage / onPage 句柄
- [Scroll](components/container/scroll.md): 滚动视图，封装滚动条状态与事件
- [Tabs](components/container/tabs.md): 标签页，标签栏支持四个方位，支持单渲染或全部渲染
- [Elastic](components/container/elastic.md): 弹性容器，自动出现滚动条并支持触顶、触底事件；含 ElasticBar / ElasticPadding / ElasticUpdown 三个配套插件章节
- [Table 系列（Table / DataTable / ElasticTable）](components/container/table.md): 基础表格骨架；DataTable 对 Table 再次封装提供桌面端数据加载管理，ElasticTable 基于 Elastic 封装提供移动端数据加载管理

### control

- [Choose](components/control/choose.md): 单选/复选选项组，不作为表单控件对外提供
- [Input](components/control/input.md): 输入框，支持标题、提示语与 text/number/password 类型
- [Number](components/control/number.md): 数值控件，支持精度、前后缀、大写、千位符与步长
- [Select](components/control/select.md): 选项菜单，支持多级选择与搜索，通过 change 传出结果
- [Textarea](components/control/textarea.md): 文本输入框，支持单行与多行模式
- [Tree](components/control/tree.md): 树形结构展示，支持本地不区分大小写搜索节点

### other

- [Action](components/other/action.md): 可操作项包裹层，鼠标移入等方式显示操作
- [Card](components/other/card.md): 信息卡片，含标题、状态、信息项与操作
- [FlashNumber](components/other/flash-number.md): 闪动数字，设计目标为从 0 滚动到目标数值；当前尚未实现，勿用于生产

### picker

- [DateTimePicker](components/picker/datetime-picker.md): 日期/时间/日期时间选择，桌面端 follow 弹窗、移动端底部滚动 dialog
- [ScrollPicker](components/picker/scroll-picker.md): 滚动选择器，支持弹窗底部与内嵌两种形态，滚动结束派发 select

### prompt

- [DragVerify](components/prompt/drag-verify.md): 滑块拖拽验证，支持 PC 与移动端
- [Empty](components/prompt/empty.md): 空状态提醒，支持提示插槽（imageUrl 当前未生效）
- [Loading](components/prompt/loading.md): 加载提示，可配置根样式与遮罩，支持默认插槽
- [Progress](components/prompt/progress.md): 水平进度条，进度取值 0-1
- [Spinner](components/prompt/spinner.md): 转圈等待提示，固定 24 尺寸（无 props）

<!-- COMPONENTS_INDEX:END -->

<!-- APIS_INDEX:START -->
## 根级 API / Hooks（5 份）

只收录明确提供给三方项目使用的根模块 API（`import { xxx } from "snail.vue"`，非 `components` 成员）。
同一功能域的全局方法与常量按生效处归并到同一份文档；因 `export *` 暴露、但仅供包内部实现的符号不在此列。

### 命令式管理器

- [usePopup / configPopup](apis/use-popup.md): 命令式弹窗管理器 popup / dialog / follow，以及须在应用启动时调用的弹窗全局配置 configPopup
- [usePrompt](apis/use-prompt.md): 确认弹窗与消息提示管理器，confirm / toast
- [usePicker](apis/use-picker.md): 命令式选择器管理器，showDateTime / showScroll / showAction
- [useReactive](apis/use-reactive.md): 响应式任务管理器，transition / load / watcher

### Vue 应用实例与环境

- [Vue 应用实例、环境管理与动态挂载（newApp / useApp / onAppCreated / INJECTKEY_AppEnv / mount / mountByUrl）](apis/app.md): 创建 Vue app 并注入 AppEnv、读取环境、监听 app 创建事件、AppEnv 注入键，以及向指定节点挂载组件或按 URL 动态挂载

### 归入组件文档的公开常量

- [MOTION](components/base/motion.md): 内置动画效果常量，作为独立一级章节随 Motion 组件文档收录

<!-- APIS_INDEX:END -->

