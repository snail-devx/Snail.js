# 组件

## Choose 组件

> 分类：control · 导出：`components.Choose` · 源码：`src/control/choose.vue` · 属性定义：`src/control/models/choose-model.ts`（`ChooseOptions`）

### 说明

**核心用途**：单选 / 复选选项组，支持原生浏览器样式与美化样式、水平 / 垂直布局及选项自定义样式。

**解决什么问题**：统一多个选项的选择交互与值同步；源码注释明确「不作为表单组件对外提供」，适合用于选项展示与非表单型选择场景。`v-model` 双向绑定选中值（单选为单个值，多选为值数组），同时通过 `change` 事件通知变化。

### 属性

`defineProps<ChooseOptions<any>>()`；`ChooseOptions<T> = ReadonlyOptions & { ... }`（`src/control/models/choose-model.ts`；`ReadonlyOptions` 钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `multi?` | `boolean` | `false` | 是否为多选模式<br>- true 多选模式，可以选中items中多个选项<br>- false 单选模式，只能选中items中的一个选项 |
| `type` | `"radio" \| "checkbox"` | — | 选项类型<br>- radio:     单选框样式<br>- checkbox:  多选框样式 |
| `mode?` | `"native" \| "beautiful"` | — | 显示模式<br>- native     原生默认，浏览器自己渲染；不同浏览器效果不一致<br>- beautiful  美化模式，不同浏览器下效果通义 |
| `layout?` | `"horizontal" \| "vertical"` | `"horizontal"` | 选项布局<br>- 默认值：horizontal<br>- 可选值：<br>- - horizontal 水平布局；所有选项一行<br>- - vertical   垂直布局；每个选项一行 |
| `items` | [`ChooseItem<T>[]`](#chooseitem) | — | 待选项目<br>text 可不传入 |
| `itemStyle?` | `WidthStyle & HeightStyle & MarginStyle` | — | 选项自定义样式<br>- 可指定选项宽度、高度、外边距 |

`items` 的项结构见 [ChooseItem](#chooseitem)。

**`v-model`**：组件通过 `defineModel<any | any[]>` 绑定选中值，单选为单个 `T`，多选为 `T[]`。

### 事件

`defineEmits<ChooseEvents<any>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[values: T \| T[]]` | 值改变 事件<br>- values 为当前选中值；单选时为单个值，多选时为值数组 |

### 插槽

无插槽。

### DOM 与类路径

根元素为 `.snail-choose`，叠加 `type` 对应的 `radio` / `checkbox`、`mode` 对应的 `native` / `beautiful`、`layout` 对应的 `horizontal` / `vertical`，以及 `readonly` 为 true 时的 `readonly` 类；选项均为其直接子元素。各区域 CSS 路径与名称如下：

- 根容器：`.snail-choose`；水平 `.snail-choose.horizontal`，垂直 `.snail-choose.vertical`，只读 `.snail-choose.readonly`
- 选项（`.choose-item`）：`.snail-choose > div.choose-item`，选中时附加 `selected`（`.snail-choose > div.choose-item.selected`）；`itemStyle` 以行内样式写入此元素
- 原生模式选择框：`.snail-choose > div.choose-item > input`，仅 `mode: "native"` 时渲染，`:type="type"`
- 美化模式状态框：`.snail-choose.beautiful > div.choose-item > div.status`，选中时附加 `selected`；按 `type` 进一步写全为 `.snail-choose.beautiful.radio > div.choose-item > div.status` 或 `.snail-choose.beautiful.checkbox > div.choose-item > div.status`，只读状态叠加为 `.snail-choose.beautiful.readonly > div.choose-item > div.status`
- 选项文本（`.item-text`）：`.snail-choose > div.choose-item > span.item-text`，仅 `item.text` 非空时渲染
- 选项描述（`.item-des`）：`.snail-choose > div.choose-item > span.item-des`，仅 `item.description` 非空时渲染
- 自定义类锚点：无 `class` props；`inheritAttrs: true`，外部在 `<Choose>` 上传入的 `class` 追加到根元素，可写全为 `.snail-app.desktop .snail-choose.horizontal.my-choose > div.choose-item`

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)；例如 PC 端选项写全为 `.snail-app.desktop .snail-choose.horizontal > div.choose-item`，移动端把 `.desktop` 换成 `.mobile` 即可（Choose 自身不输出 mode 类）。

# 类型定义

## ChooseItem

`src/control/models/choose-model.ts`。

```ts
/**
 * 选择项
 */
export type ChooseItem<T> = {
    /**
     * 选项文本
     */
    text: string;
    /**
     * 选项值
     */
    value: T;
    /**
     * 选项描述信息，一般作为解释使用
     */
    description: string;
};
```

# 示例

```vue
<template>
    <Choose :multi="false" :type="'checkbox'" :items="chooseItems" style="width: 200px;"
        v-model="checked" @change="console.log" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Choose } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/control/choose-test.vue`

# 注意事项与常见错误

- 该组件不作为表单组件对外提供；如需表单字段标题、必填标记与错误提示，请用 `Field` 包裹。
- `multi` 为 `true` 时 `v-model` 应绑定数组；为 `false` 时绑定单个值，类型不匹配会导致显示异常。
- `type` 是必填属性，决定单选框还是多选框样式；`multi` 决定实际能否多选，两者需根据场景搭配。
