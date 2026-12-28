# 组件

## Card 组件

> 分类：other · 导出：`components.Card` · 源码：`src/other/card.vue` · 属性定义：`src/other/models/card-model.ts`（`CardOptions`）

### 说明

**核心用途**：信息卡片，显示一条信息的标题、详情信息项与底部信息 / 操作。

**解决什么问题**：把「头部标题 + 多条名称/值详情 + 尾部汇总/操作」的卡片结构统一渲染，支持按项自定义插槽与点击回调；源码注释中「最多显示几个数据项、超出展开收起」为后续规划能力，当前未提供。

### 属性

`defineProps<CardOptions>()`；`CardOptions`（`src/other/models/card-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 卡片标题 |
| `details` | `Array<CardInfoItem & DisabledOptions>` | — | 卡片详情信息项 |
| `footer?` | [`CardInfoItem`](#cardinfoitem) | — | 卡片底部信息项 |

`details` / `footer` 的项结构见 [CardInfoItem](#cardinfoitem)；`details` 项另含 [DisabledOptions](#disabledoptions) 的 `disabled` 字段。

### 事件

`defineEmits<ClickEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[evt?: MouseEvent \| TouchEvent \| PointerEvent]` | 单击事件<br>`@param evt` 事件对象 |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `header` | — | 自定义头部区域，传入即替换默认标题渲染。 |
| `detail-item` | `{ item: CardInfoItem }` | 当 `details[].custom === true` 时渲染该信息项内容。 |
| `footer` | `{ item: CardInfoItem }` | 当 `footer.custom === true` 时渲染底部区域内容。 |

# 类型定义

## CardInfoItem

`src/other/models/card-model.ts`；`details` 与 `footer` 的项类型。

```ts
/**
 * 卡片信息项
 */
export type CardInfoItem = {
    /**
     * 信息项标题
     */
    title: string;
    /**
     * 信息项文本
     */
    text: string;
    /**
     * 是否是自定义信息项
     * - 为true时，使用slot自定义内容
     */
    custom?: boolean;
    /**
     * 信息项点击时的回调函数
     * - 非null时，标记此信息项可点击，右侧出现箭头图标
     * - 若此触发，则不会触发 Card 组件的click事件
     */
    click?: () => void;
};
```

## DisabledOptions

`src/base/models/base-model.ts`。
- 抽取出来，方便外部复用

```ts
/**
 * 禁用 配置选项
 */
export type DisabledOptions = {
    /**
     * 是否禁用；
     * - true 时，为禁用状态
     * - 根据组件自身逻辑，禁用效果不一样
     * - - 禁用时：组件不显示，如 TreeNode
     * - - 禁用时：组件不可编辑，如 Input、Switch
     * - - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、
     */
    disabled: boolean;
};
```

# 示例

```vue
<template>
    <Card style="width: 300px;" :title="'测试默认'" :details="[
        { title: '事项名称', text: 'snail' },
        { title: '可点击', text: '点击', click: onCardItemClick },
    ]" :footer="{ title: '合计', text: '100', click: onFooterClick }" @click="console.log" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Card } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/other/card-test.vue`

# 注意事项与常见错误

- 给 `details` 或 `footer` 配置 `click` 后，该项会显示可点击箭头，且点击不会冒泡触发 Card 自身的 `click` 事件。
- 想用插槽渲染某一项内容，需同时把该项的 `custom` 设为 `true`，否则使用默认标题 / 文本渲染。
- 源码注释提到的「限制最多显示条数、超出展开收起」当前版本未实现。
