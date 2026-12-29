# 组件

## Fold 组件

> 分类：container · 导出：`components.Fold` · 源码：`src/container/fold.vue` · 属性定义：`src/container/models/fold-model.ts`（`FoldOptions`）

### 说明

**核心用途**：折叠面板，支持展开 / 收起状态管理、自定义标题头部与内容区。

**解决什么问题**：把折叠状态、头部箭头与过渡动画封装起来，外部可通过 `status` 属性与 `change` 事件管理状态，也可通过插槽句柄 [`FoldSlotHandle`](#foldslothandle) 在自定义头部中读取或切换状态；`disabled` 时禁用折叠效果并保持展开。

### 属性

`defineProps<FoldOptions>()`；`FoldOptions = DisabledOptions & TitleOptions & { ... }`（`src/container/models/fold-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `disabled?` | `boolean` | — | 是否禁用；<br>- true 时，为禁用状态<br>- 根据组件自身逻辑，禁用效果不一样<br>- - 禁用时：组件不显示，如 TreeNode<br>- - 禁用时：组件不可编辑，如 Input、Switch<br>- - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、 |
| `title?` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `subtitle?` | `string` | — | 副标题<br>- 跟随在title后 |
| `header?` | `CSSClassOptions` | — | 面板头部区域配置<br>- 如指定特定的css式 |
| `body?` | `CSSClassOptions` | — | 面板内容区域配置<br>- 如指定特定的css样式 |
| `status?` | `FoldStatus` | — | 初始状态 |

### 事件

`defineEmits<FoldEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[status: FoldStatus]` | 折叠状态发生改变时<br>`@param status` 折叠状态 |

**插槽句柄 [`FoldSlotHandle`](#foldslothandle)**（`header` / `default` 插槽参数）：`getStatus(): FoldStatus` 获取当前状态、`setStatus(status: FoldStatus)` 设置状态、`toggle(): FoldStatus` 切换状态并返回新状态。

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `header` | [`FoldSlotHandle`](#foldslothandle) | 自定义头部区域，传入后替换默认标题 / 副标题 / 箭头。 |
| `default` | [`FoldSlotHandle`](#foldslothandle) | 面板内容区域。 |

### DOM 与类路径

根元素为 `.snail-fold`，状态类 `expand` / `fold` 叠加在根类上；头部与内容区均为其直接子元素。折叠时根元素还会写入行内 `height` 与 `overflow: hidden` 控制动画。各路径如下：

- 根容器：`.snail-fold`；展开 `.snail-fold.expand`，折叠 `.snail-fold.fold`（默认展开，`status` 仅 `"fold"` 视为折叠）。
- 头部区域：`.snail-fold > div.fold-header`（始终渲染）；默认头部子元素为 `.snail-fold > div.fold-header > div.title.ellipsis`（`title` 非空时）、`.snail-fold > div.fold-header > div.subtitle.ellipsis`（`subtitle` 非空时）、`.snail-fold > div.fold-header > div.status`（`disabled != true` 时，内含 `svg.snail-icon.arrow.button` 箭头图标）；提供 `header` 插槽时替换这些默认子元素。
- 内容区域：`.snail-fold > div.fold-body`（始终渲染，承载 `default` 插槽）。
- 自定义类锚点：`class` / `$attrs.class` 作用于 `.snail-fold`；`header.class`（`CSSClassOptions`）作用于 `.snail-fold > div.fold-header`，如 `.snail-fold.expand > div.fold-header.my-header`；`body.class` 作用于 `.snail-fold > div.fold-body`，如 `.snail-fold.fold > div.fold-body.my-body`。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 类型定义

## FoldSlotHandle

`src/container/models/fold-model.ts`；插槽句柄类型。
- 将折叠面板状态和操作共享给插槽中自定义组件使用

```ts
/**
 * 折叠面板组件插槽句柄
 */
export type FoldSlotHandle = {
    /**
     * 获取折叠面板状态
     */
    getStatus: () => FoldStatus;
    /**
     * 设置折叠面板状态
     * @param status 新的状态
     */
    setStatus: (status: FoldStatus) => void;
    /**
     * 切换面板状态
     * @returns 新的状态
     */
    toggle: () => FoldStatus;
};
```

# 示例

```vue
<template>
    <Fold :title="'测试Fold'" style="margin:10px" :header="{ class: ['dddd'] }">
        <template #default="{ toggle }">
            <div style="height:200px;background: gray;" @click="toggle()" />
        </template>
    </Fold>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Fold } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/fold-test.vue`

# 注意事项与常见错误

- 组件通过 `status` + `change` 同步展开状态，未定义 `v-model` 的 `modelValue`；源码注释中的「v-model」指受控状态管理，直接写 `v-model` 不会生效。
- `disabled` 为 `true` 时始终展开且点击头部不触发 `change`。
- 源码注释提到「后续支持内容区域最大高度，从而支持滚动条」，当前版本尚未提供该能力。
