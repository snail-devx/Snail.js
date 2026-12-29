# 组件

## Flex 组件

> 分类：container · 导出：`components.Flex` · 源码：`src/container/flex.vue` · 属性定义：`src/container/models/flex-model.ts`（`FlexOptions`）

### 说明

**核心用途**：Flex 布局容器，把 `flex-direction` / `flex-wrap` / `justify-content` / `align-items` / `align-content` / `gap` 收敛为语义化属性。

**解决什么问题**：除了常规 flex 布局配置，针对多行等宽 / 等高子项在 `space-between`、`space-around` 下最后一行子项不足导致间距被拉大的问题，提供 `repairItem` 自动补全占位子项，实现均分布局。

### 属性

`defineProps<FlexOptions>()`；`FlexOptions`（`src/container/models/flex-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction?` | `"row" \| "column" \| "row-reverse" \| "column-reverse"` | `"row"` | 主轴方向<br>- css属性：flex-direction<br>- 取值范围：<br>- - row（默认值） 水平主轴，起点在左端<br>- - row-reverse 水平主轴，起点在右端<br>- - column 垂直主轴，起点在上沿<br>- - column-reverse 垂直主轴，起点在下沿 |
| `wrap?` | `"nowrap" \| "wrap" \| "wrap-reverse"` | `"nowrap"` | 是否换行<br>- css属性：flex-wrap<br>- 取值范围：<br>- - nowrap（默认值） 不换行，所有 flex 项都排在一行<br>- - wrap 换行，第一行在上方<br>- - wrap-reverse 换行，第一行在下方 |
| `gap?` | `string` | — | 行与列之间的间隙（网格间距）<br>- css属性：gap<br>- row-gap、column-gap的缩写<br>- 举例：gap: "10px 20px" 表示行间距为10px，列间距为20px；gap: "10px" 表示行间距和列间距都为10px |
| `main?` | `"start" \| "end" \| "center" \| "between" \| "around" \| "evenly"` | `"start"` | 主轴对齐方式<br>- css属性：justify-content<br>- 取值范围：<br>- - start（默认值） 主轴起点对齐<br>- - end 主轴终点对齐<br>- - center 主轴居中对齐<br>- - between 主轴两端对齐，项目之间间隔平均分布<br>- - around 主轴每个项目两侧间隔平均分布<br>- - evenly 主轴每个项目之间间隔平均分布 |
| `cross?` | `"start" \| "end" \| "center" \| "stretch" \| "baseline"` | `"stretch"` | 交叉轴对齐方式<br>- css属性：align-items<br>- 取值范围：<br>- - stretch（默认值） 交叉轴拉伸对齐（如果项目未设置高度或设为 auto，将占满整个交叉轴）<br>- - start 交叉轴起点对齐<br>- - end 交叉轴终点对齐<br>- - center 交叉轴居中对齐<br>- - baseline 交叉轴第一行文字基线对齐 |
| `content?` | `"start" \| "end" \| "center" \| "stretch" \| "between" \| "around" \| "evenly"` | `"stretch"` | 多行时的交叉轴对齐方式<br>- css属性：align-content<br>- 取值范围：<br>- - stretch（默认值） 交叉轴拉伸对齐（如果项目未设置高度或设为 auto，将占满整个交叉轴）<br>- - start 交叉轴起点对齐<br>- - end 交叉轴终点对齐<br>- - center 交叉轴居中对齐<br>- - between 交叉轴两端对齐，行之间间隔平均分布<br>- - around 交叉轴每行两侧间隔平均分布<br>- - evenly 交叉轴每行之间间隔平均分布 |
| `repairItem?` | `boolean` | — | 启用子项修复<br>- 在`justify-content`启用`space-`相关属性时，子项之间会有间隔，当子项数量较少时，可能出现空间过大的问题，特别时多行的最后一样时<br>- 启动后，会基于子项数量补全最后一行缺失的子项数量，来修复空间过大的问题<br>- 推荐仅在所有子项主轴方向尺寸一样时，否则修复可能不准确 |
| `itemCount?` | `number` | — | flex容器的子项数量<br>- 配合 `repairSpace` 构建修复空间的子项数量<br>- 当 `repairSpace` 启用时，自动监听子项数量变化来动态调整修复空间的子项数量；不启用时忽略 |
| `itemTag?` | `string` | `"div"` | flex容器的子项标签名<br>- 配合 `repairSpace` 构建修复空间的子项元素标签名<br>- 默认值为`div`，即子项元素为`<div>`标签<br>- 可配置为其他标签名，如`span`，则子项元素为`<span>`标签 |
| `itemClass?` | `string` | — | flex容器的子项类样式名<br>- 配合 `repairSpace` 构建修复空间的子项元素类样式名<br>- 推荐设置为一个固定值的类样式名，如`flex-item`，来方便用户通过该类样式名来设置子项元素的样式<br>- 构建的子项，会自动追加一个 "repair-item”的类样式名，来方便用户通过该类样式名来设置修复空间子项元素的样式 |

### 事件

无自定义事件。

### 插槽

- `default`：flex 子项内容；启用 `repairItem` 时会在末尾追加占位元素。

### DOM 与类路径

根元素为 `.snail-flex`，`direction` / `wrap` / `main` / `cross` / `content` 解析出的方向、换行与对齐类叠加在根类上；`default` 插槽子项与 `repairItem` 追加的占位元素均为其直接子元素。各路径如下：

- 根容器：`.snail-flex`；方向类 `.snail-flex.row` / `.snail-flex.row-reverse` / `.snail-flex.column` / `.snail-flex.column-reverse`（`repairItem` 启用且 `direction` 为空时强制补为 `row`）；换行类 `.snail-flex.nowrap` / `.snail-flex.wrap` / `.snail-flex.wrap-reverse`；主轴对齐类 `.snail-flex.justify-start` / `.snail-flex.justify-center` / `.snail-flex.justify-end` / `.snail-flex.justify-between` / `.snail-flex.justify-around` / `.snail-flex.justify-evenly`；交叉轴对齐类 `.snail-flex.items-start` / `.snail-flex.items-center` / `.snail-flex.items-end` / `.snail-flex.items-stretch` / `.snail-flex.items-baseline`；多行对齐类 `.snail-flex.content-start` / `.snail-flex.content-center` / `.snail-flex.content-end` / `.snail-flex.content-stretch` / `.snail-flex.content-between` / `.snail-flex.content-around` / `.snail-flex.content-evenly`。
- 间距：`gap` 以行内 CSS 变量 `--gap` 写入根元素，不输出类名。
- 插槽子项：`.snail-flex > *`（`default` 插槽直接子元素，无固定类名）。
- 修复占位子项：`.snail-flex > .repair-item`（标签取 `itemTag`，默认 `div`，并叠加 `itemClass`），仅在 `repairItem` 生效且计算出需补齐数量时渲染；方向特例路径为 `.snail-flex.row > .repair-item`、`.snail-flex.row-reverse > .repair-item`、`.snail-flex.column > .repair-item`、`.snail-flex.column-reverse > .repair-item`。
- 自定义类锚点：`class` / `$attrs.class` 作用于 `.snail-flex`；`itemClass` 作用于 `.snail-flex > .repair-item`。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <Flex class="flex-test" :main="'between'" :wrap="'wrap'" :gap="'10px'" :repairItem="true" :item-count="7"
        :item-class="'item'">
        <div class="item">1</div>
        <div class="item">2</div>
        <div class="item">3</div>
        <div class="item">4</div>
        <div class="item">5</div>
        <div class="item">6</div>
        <div class="item">7</div>
    </Flex>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Flex } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/flex-test.vue`

# 注意事项与常见错误

- `repairItem` 仅推荐在所有子项主轴方向尺寸相同时启用；子项宽度不一致时自动补全的占位数量可能不准确。
- 占位元素带 `repair-item` 类，若通过 `itemClass` 给子项设置边框 / 背景等可见样式，占位元素也会继承，需用 `.repair-item` 单独隐藏或区分。
- `gap` 是 CSS 字符串，须带单位（如 `"10px"`）；`main` / `cross` / `content` 使用简写值（`between` 而非 `space-between`）。
