# 组件

## Action 组件

> 分类：other · 导出：`components.Action` · 源码：`src/other/action.vue` · 属性定义：`src/other/models/action-model.ts`（`ActionOptions`）

### 说明

**核心用途**：包裹自定义内容，按触发方式显示一组可操作项（通过 follow 弹窗或滚动选择器展示）。

**解决什么问题**：把「悬停 / 长按 / 整体点击触发 → 弹出操作列表 → 回传操作项 code」的流程统一封装，适用于列表行操作、卡片菜单等场景；源码注释中提到的点击、右键菜单触发与内联显示方式为后续规划，当前未实现。

### 属性

`defineProps<ActionOptions>()`；`ActionOptions = DisabledOptions & ValueOptions<string> & { ... }`（`src/other/models/action-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`、`src/base/models/popup-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled?` | `boolean` | — | 是否禁用；<br>- true 时，为禁用状态<br>- 根据组件自身逻辑，禁用效果不一样<br>- - 禁用时：组件不显示，如 TreeNode<br>- - 禁用时：组件不可编辑，如 Input、Switch<br>- - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、 |
| `value?` | `string` | — | 已有值<br>- 用于渲染组件时，传入已有数据；<br>- 具体传值规则，有组件自己决定 |
| `actions` | [`ActionItem[]`](#actionitem) | — | 可用操作项 |
| `mode?` | `"icon" \| "whole" \| "press"` | `"icon"` | 操作项触发模式<br>- icon   （默认值）点击图标弹出操作项<br>- press  长摁直接弹出操作项，此时隐藏触发icon<br>- whole  整体触发：action组件点击时弹出操作项 |
| `icon?` | `"hover" \| "always"` | `"hover"` | 触发图标相关配置<br>- hover   （默认值）鼠标移入显示一个触发图标，点击图标弹出操作项<br>- always  始终显示一个触发图标，点击图标弹出操作项 |
| `popup?` | `"follow" \| "picker"` | — | 选择操作项时的弹出方式<br>- follow     跟随模式：跟随弹窗效果<br>- picker     选择器模式：滚动选择器效果 |
| `follow?` | `Pick<FollowExtendOptions, "followX" \| "followY" \| "spaceX" \| "spaceY">` | — | 跟随弹窗配置<br>- mode 为 `follow`时生效 |

`default` / `trigger` 插槽参数见 [ActionSlotHandle](#actionslothandle)。

### 事件

`defineEmits<ActionEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `trigger` | `[code: string]` | 操作项激活时<br>`@param code` 操作项的code |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | [`ActionSlotHandle`](#actionslothandle) | 默认内容；无值时显示 `value` 对应的选项文本。 |
| `trigger` | [`ActionSlotHandle`](#actionslothandle) | 自定义触发区域。 |

### DOM 与类路径

根元素为 `.snail-action`（同时带 `flex-cross-center`），`mode: "whole"` 且 `disabled != true` 时叠加 `button` 类；直接子元素为内容插槽区域与触发图标区域，后者仅在 `disabled != true` 且 `mode != "press"` 时渲染。各区域 CSS 路径与名称如下：

- 根容器：`.snail-action`；可点击态 `.snail-action.button`（仅 `mode: "whole"` 且 `disabled != true`）
- 内容区域（`.action-slot`）：`.snail-action > div.action-slot.flex-cross-center`，始终渲染；未提供 `default` 插槽时内部默认渲染 `.snail-action > div.action-slot > span.ellipsis`（显示 `value` 对应的操作项文本，找不到时取首项）
- 触发图标区域（`.trigger-slot`）：`.snail-action > div.trigger-slot`，仅 `disabled != true` 且 `mode != "press"` 时渲染；`icon: "hover"`（默认）附加 `hover-show` 类，即 `.snail-action > div.trigger-slot.hover-show`（默认 `display: none`），鼠标移入根元素时通过 `.snail-action:hover > div.trigger-slot` 显示；`icon: "always"` 不附加 `hover-show`，始终显示
- 跟随弹窗操作项（`popup` 默认 `follow` 加载的内部 `ActionItems`）：`.snail-action-items.in-popup.vertical > div.action-item`，内部为 `.snail-action-items.in-popup.vertical > div.action-item > svg`（配置了 `icon` 时）与 `.snail-action-items.in-popup.vertical > div.action-item > span.ellipsis`；单个操作项的 `color` / `hoverColor` 以行内 CSS 变量 `--color` / `--hcolor` 写入该元素，非类锚点
- 自定义类锚点：`ActionOptions` 无自定义类 props；非 props 的 `class` 属性按 Vue 默认规则透传到根元素 `.snail-action`（如 `.snail-action.my-action`）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 类型定义

## ActionItem

`src/other/models/action-model.ts`。

```ts
/**
 * 一个操作项的配置
 */
export type ActionItem = {
    /**
     * 操作项id值
     * - 确保唯一
     */
    id: string;
    /**
     * 操作项名称
     * - 确保唯一
     */
    name: string;
    /**
     * 操作项颜色
     */
    color: string;
    /**
     * 操作项移入时颜色
     */
    hoverColor: string;
    /**
     * 操作项图标
     */
    icon: Pick<IconOptions, "type" | "size" | "title">;
};
```

## ActionSlotHandle

`src/other/models/action-model.ts`；插槽句柄类型。

```ts
/**
 * 可操作向组件 插槽句柄
 */
export type ActionSlotHandle = {
    /**
     * 操作项是否激活显示
     */
    isActived: () => boolean;
    /**
     * 触发操作项显示
     */
    trigger: () => void;
};
```

# 示例

```vue
<template>
    <Action :icon="'hover'" :actions="actions" @trigger="code => console.log(code)">鼠标移入</Action>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Action } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/other/action-test.vue`

# 注意事项与常见错误

- `ActionItem.id` 与 `name` 均要求唯一；`trigger` 事件回传的 `code` 对应操作项标识。
- `mode: "press"` 会隐藏触发图标，须通过长摁内容触发；`mode: "whole"` 点击整个组件触发。
- 源码注释中「点击、右键菜单激活」与「内联显示」为后续支持能力，当前版本未实现。
