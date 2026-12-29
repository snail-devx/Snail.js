# snail.vue AI 使用指南

> 版本见 [package.json](../package.json) 的 `version` · Vue 3.5+ · TypeScript · MIT
> 本页是给编码 Agent 与开发者共用的纯 Markdown 任务指南；权威 API 以 `dist/snail.vue.d.ts` 为准。

## 1. 何时使用 / 何时不要用

- **用**：Vue 3 项目需要表单控件、表格/树/容器、弹窗与提示、日期选择器，且项目已使用或可接受 `snail.core` 的作用域机制与 `snail.view` 的样式体系。
- **不要用**：React / Angular / Vue 2 项目；只想引入单个轻量组件而不愿带入 `snail.core` / `snail.view`；需要完整无障碍或 Material/Ant Design 风格体系的项目（本包为自研桌面/移动端组件风格）。

## 2. 依赖安装

安装 `snail.vue` 后须显式安装其直接依赖；完整命令、版本约束与包产物见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

## 3. 最常见任务：在页面中使用组件

本包**没有全局 `app.use()` 安装方式**，从 `components` 解构：

```vue
<template>
    <Button type="primary" size="normal" @click="onClick">确定</Button>
    <Input v-model="keyword" />
</template>

<script setup lang="ts">
import { components } from "snail.vue";
const { Button, Input } = components;
</script>
```

`Button` 的 `type` 取值为 `"primary" | "default" | "link"`（默认 `"default"`），`size` 取值为 `"max" | "middle" | "normal" | "small"`（默认 `"normal"`），可用 `width` / `height` 覆盖 size 默认尺寸。定义见 `ButtonOptions`。

## 4. 应用环境与样式初始化

初始化顺序：**先**完成 `linkMap` 样式映射与 `Sortable` 脚本注册，**再**导入并挂载 `snail.vue` 应用；`snail.vue` 入口已通过 `onMountScope` 内置 `IScope` 自动销毁。

完整初始化代码、外部接入特例处理（样式映射与 `Sort` 脚本注册）及 `IScope` 销毁管理见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

## 5. 命令式弹窗、提示与选择器

```ts
import { usePopup, usePrompt, usePicker } from "snail.vue";
import { onScopeDispose } from "vue";

const popup = usePopup();      // popup / dialog / follow
const prompt = usePrompt();    // confirm / toast
const picker = usePicker();    // showDateTime 等

prompt.toast("保存成功");
const ok = await prompt.confirm("删除确认", "确定删除这条记录吗？");
```

- 这些管理器基于 `snail.core` 的 `IScope` / `IAsyncScope`：在 `setup` 中创建的非全局作用域会在组件卸载时自动销毁；`{ global: true }` 的作用域需手动 `destroy()`。
- `popup.popup` / `popup.dialog` / `popup.follow` 要求 `options.name`、`options.component`、`options.url` 至少有一个有效，否则返回 rejected 的 `IAsyncScope`。
- `follow` 的第一个参数必须是 `HTMLElement`。
- 日期/时间选择器会根据 `AppEnv.mode` 自动分发桌面端或移动端弹窗。
- 每个管理器的完整签名、参数、方法表与生命周期约束见 `docs/apis/use-popup.md`（含 `configPopup` 全局配置）、`use-prompt.md`、`use-picker.md`、`use-reactive.md`。

## 6. 查 props 与类型

所有组件配置类型导出自 `dist/snail.vue.d.ts`，命名规律 `*Options`，源码位于 `src/<分类>/models/*-model.ts`。类型注释中标注了默认值与枚举含义，例如：

- `ButtonOptions`、`IconOptions`、`SearchOptions`、`SwitchOptions`、`FieldOptions`
- `InputOptions`、`SelectOptions`、`TreeOptions`、`ChooseOptions`、`NumberOptions`
- `TableOptions`、`LayoutOptions`、`PageOptions`、`TabsOptions`、`ScrollOptions`
- `PopupOptions`、`DialogOptions`、`FollowOptions`、`ToastOptions`、`ConfirmOptions`、`PickerPopupOptions`、`ActionPickerOptions`、`DateTimePickerOptions`、`ScrollPickerOptions`
- `LoadingOptions`、`ProgressOptions`、`EmptyOptions`、`DragVerifyOptions`

写调用代码前先读对应 `*Options` 定义，不要猜测 props、事件名或内部 `.snail-*` 类名。

## 7. 组件清单（按 `src/exporter.ts` 的 `components`）


| 分类      | 组件                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| base      | Button, Dynamic, Env, Field, Icon, Motion, Sort, Search, Switch                                                                       |
| container | Flex, Fold, Layout, Page, PageShell, Scroll, Tabs, Elastic, ElasticTable, Table, DataTable, ElasticBar, ElasticPadding, ElasticUpdown |
| control   | Choose, Input, Number, Select, Textarea, Tree                                                                                         |
| other     | Action, Card, FlashNumber                                                                                                             |
| picker    | DateTimePicker, ScrollPicker                                                                                                          |
| prompt    | DragVerify, Empty, Loading, Progress, Spinner                                                                                         |

`ElasticBar`、`ElasticPadding`、`ElasticUpdown` 虽在 `components` 中导出，但只是 `Elastic` 的 `#plugin` 配套插件而非独立组件，不单独成文，统一收录在 `docs/components/container/elastic.md` 的 `# 辅助插件` 章节中。

## 8. 常见错误与排查


| 现象                                                    | 原因与处理                                                                                                                                       |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 组件渲染无样式                                          | 未把 `snail.vue/dist/styles/snail.vue.vue.css` 导入自己项目，或未用 `linkMap.set("/styles/snail.vue.vue.css", 站点实际样式URL)` 映射内置注册路径 |
| `Sort` 无法拖拽 / 加载 `sortablejs` 失败                | 未在初始化阶段通过 `script.register({ id: "sortablejs", url })` 提前注册 Sortable 脚本                                                           |
| 弹窗层级与页面冲突                                      | 未在启动时调用 `configPopup({ zIndex })`，或调用时机过晚                                                                                         |
| 提示"component/url/name cannot be invalid at same time" | `popup/dialog` 配置缺少组件、名称或 URL                                                                                                          |
| `follow` 报错 target must be an HTMLElement             | 传了选择器字符串或 ref 对象，应传真实 DOM 元素                                                                                                   |
| 从 `snail.vue/src/...` 导入失败                         | 仅支持从包名 `snail.vue` 导入；导出清单见 `src/exporter.ts`                                                                                      |
| TS 找不到 props 类型                                    | 确认 `dist/snail.vue.d.ts` 存在，引用 `*Options` 类型                                                                                            |
| 使用 `FlashNumber` 无效果                               | 组件尚未实现，模板仍输出「-----还没实现，别用」，请勿用于生产                                                                                    |
| `Switch` / `Fold` 用 `v-model` 不生效                   | 这两者均为 `:value` / `:status` + `@change` 受控写法，非 `v-model`                                                                               |

## 9. 更多文档

- 总索引：`docs/README.md`（与本文档平级，含依赖安装与环境初始化的权威步骤，以及 33 份组件文档与根级公开 API 的入口），机器可读索引见 `llms.txt`。
- 组件级说明（说明 / 属性 / 事件 / 插槽 / 示例）：`docs/components/<分类>/<组件名>.md`，按源码目录分 6 类（如 `base/button.md`）。
- 根级公开 hooks 与常量（签名 / 参数 / 管理器方法 / 生命周期）：`docs/apis/` 下按生效范围归并的 5 份文档（如 `use-popup.md` 同时覆盖 `usePopup` 与 `configPopup`，`app.md` 覆盖 `newApp` / `useApp` / `onAppCreated` / `INJECTKEY_AppEnv` / `mount` / `mountByUrl`）；这些 API 从 `snail.vue` 根模块导入，不属于 `components`。公开常量 `MOTION` 作为独立一级章节收录在 `docs/components/base/motion.md`。仅收录对外公开 API，包内部实现符号不写文档。
- 包内 `README.md` 提供包定位与按生效范围划分的入口导航。
- 集成示例与回归验证工程：`packages/snail.vue-example`（含各组件的 `*-test.vue` 用例）。
