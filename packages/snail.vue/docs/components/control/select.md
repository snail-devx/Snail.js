# 组件

## Select 组件

> 分类：control · 导出：`components.Select` · 源码：`src/control/select.vue` · 属性定义：`src/control/models/select-model.ts`（`SelectOptions`）

### 说明

**核心用途**：选项菜单，支持基础选项、多级级联、搜索、多选与选中结果插槽展示。

**解决什么问题**：源码注释明确「取消通过 `v-model` 绑定已选数据；在单选、多选等传递参数时坑太多，都通过 `change` 传递参数」，以 `value` 传入已选项、`change` 回传选中项列表；选中结果的显示区域可通过默认插槽自定义（插槽句柄提供 `clear` 方法）。

### 属性

`defineProps<SelectOptions<any>>()`；`SelectOptions<T> = ReadonlyOptions & PlaceholderOptions & SelectBaseOptions<T> & ValueOptions<SelectItem<T>[]> & { separator? }`（`src/control/models/select-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`、`src/control/models/tree-base.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `items` | [`SelectItem<T>[]`](#selectitem) | — | 【选择项】集合 |
| `search?` | `SearchOptions` | — | 搜索功能配置<br>- 不配置则不启用【搜索】功能 |
| `multiple?` | `boolean` | — | 是否【多选模式】<br>- 为true时，多选，【选择项】后面出【选择】框；底部出【全选】和【清空已选】<br>- items为多级时，不支持【多选模式】；传入会报错 |
| `showPath?` | `boolean` | — | 是否显示【路径】<br>- 为true时，显示选项的父级文本路径，用“ / ”分割<br>- 仅针对【单选模式】生效 |
| `showClear?` | `boolean` | — | 是否显示【清空已选】按钮<br>- true：则在弹窗的底部显示【清空已选】按钮，点击时清空所有已选选项<br>- 若存在多级选项，仅在第一级弹窗中显示 |
| `popupStyle?` | `HeightStyle` | — | 选择项 follow弹窗样式<br>- 支持指定弹窗高度，如最大高度，不指定则默认尽可能展示全 |
| `value?` | [`SelectItem<T>[]`](#selectitem) | — | 已有值<br>- 用于渲染组件时，传入已有数据；<br>- 具体传值规则，有组件自己决定<br>- 已选的【选择项】：单选时为【选择项】路径（父->子）；其他情况为已选的【选择项】 |
| `separator?` | `string` | `"/"` 或 `"、"` | 选项分隔符<br>- 单选有多级时的分割路径；默认为 /<br>- 多选时分割多个选项；默认为 、 |

`search` 的 `SearchOptions` 见 [Search 组件文档](../base/search.md#属性)。

### 事件

`defineEmits<SelectEvents<any>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[values: SelectItem<T>[]]` | 选中的【选择项】改变时<br>- `@param values` 已选的【选择项】，未选中则为空数组：单选时，为【选择项】路径（父->子）；其他情况为已选的【选择项】 |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | [`SelectSlotOptions`](#selectslotoptions) | 自定义选中结果显示；参数提供 `clear(closeFollow: boolean, stopPropagation: boolean)` 清空已选选择项。 |

### DOM 与类路径

根元素为 `.snail-select`，`readonly` 为 true 时附加 `readonly` 类、`items` 为空时附加 `empty` 类；已选结果、占位提示与下拉图标均为其直接子元素。各区域 CSS 路径与名称如下：

- 根容器：`.snail-select`；只读 `.snail-select.readonly`，无可选项 `.snail-select.empty`
- 已选结果区域（`.select-result`）：`.snail-select > div.select-result`，仅 `items` 非空且已有选中项时渲染；默认插槽未重写时内容为 `.snail-select > div.select-result > div.select-text.ellipsis`
- 占位提示（`.placeholder`）：`.snail-select > div.placeholder`，`items` 非空但无选中项，或 `items` 为空（显示「暂无可选项」）时渲染
- 下拉箭头图标：`.snail-select > svg.snail-icon`，仅 `items` 非空且 `readonly != true` 时渲染
- 自定义类锚点：无 `class` props；`inheritAttrs: true`，外部在 `<Select>` 上传入的 `class` 追加到根元素，可写全为 `.snail-app.desktop .snail-select.my-select > div.select-result`

样式中另有 `.snail-select > div.no-items` 规则，当前模板未渲染该元素（无选项时渲染 `div.placeholder`）。选项 Follow 弹窗通过 `usePopup().follow` 在独立弹窗 app 中渲染，不在 `.snail-select` DOM 内。

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)；例如 PC 端根容器写全为 `.snail-app.desktop .snail-select > div.select-result`，移动端把 `.desktop` 换成 `.mobile` 即可（Select 自身不输出 mode 类）。

# 类型定义

## SelectItem

`src/control/models/select-model.ts`；`items` / `value` 与 `change` 事件的项类型，`SelectItem<T> = TreeNode<T, TreeNodeExtend & { type?: "group" | "item" }>`（`TreeNode` / `TreeNodeExtend` 钻取自 `src/control/models/tree-base.ts`，已展开合并）。

```ts
/**
 * 选项菜单组件的【选择项】
 */
export type SelectItem<T> = TreeNode<T, TreeNodeExtend & {
    /**
     * 展示文本
     */
    text: string;
    /**
     * 附带数据
     */
    data?: T;
    /**
     * 子选择项 数据源
     */
    children?: SelectItem<T>[];
    /**
     * 节点Id，确保唯一
     * - 不传入则内部自动 newId()
     */
    id?: string;
    /**
     * 是否可点击
     * - true 此节点可点击，点击时触发 click 事件
     * - false 此节点不可点击
     */
    clickable?: boolean;
    /**
     * 是否可搜索
     * - 为true时，此节点可搜索
     */
    searchable?: boolean;
    /**
     * 是否隐藏
     * - true 隐藏 节点 和 子节点
     * - 隐藏组件，不参与点击、搜索等
     */
    hidden?: boolean;
    /**
     * 是否固定
     * - true 固定 节点；则节点不参与 搜索、移动等动态操作
     */
    fixed?: boolean;
    /**
     * 节点类型
     * - group  分组选择项；可包含子节点
     * - item   选择项；默认值；不可包含子节点，即使传入也会忽略
     */
    type?: "group" | "item";
};
```

## SelectSlotOptions

`src/control/models/select-model.ts`；插槽句柄类型。

```ts
/**
 * 选项菜单 组件的Slot配置选项
 */
export type SelectSlotOptions = {
    /**
     * 清空已选【选择项】
     * @param closeFollow 是否关闭【选择项】Follow弹窗
     * @param stopPropagation 是否停止事件冒泡
     */
    clear: (closeFollow: boolean, stopPropagation: boolean) => void;
};
```

# 示例

```vue
<template>
    <Select style="width: 200px;" :search="{ autoComplete: true }" :items="items"
        @change="values => selectValues = values" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Select } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/control/select-test.vue`

# 注意事项与常见错误

- 本组件**不支持 `v-model`**，通过 `:value` 传入已选、监听 `@change` 更新。
- 多级 `items` 与 `multiple: true` 互斥，同时传入会报错；多级结构需使用 `type: "group"` 标记分组节点。
- 单选多级时 `change` 返回的是「父 → 子」路径数组，不是单个 [`SelectItem`](#selectitem)，取值时需注意层级。
