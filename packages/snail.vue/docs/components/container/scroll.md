# 组件

## Scroll 组件

> 分类：container · 导出：`components.Scroll` · 源码：`src/container/scroll.vue` · 属性定义：`src/container/models/scroll-model.ts`（`ScrollOptions`）

### 说明

**核心用途**：滚动视图容器，封装滚动条尺寸 / 出现时机与滚动状态事件。

**解决什么问题**：把滚动状态判断（是否溢出、是否到达上下左右边缘）与滚动句柄（`getStatus` / `scroll` / `scrollTo`）统一收敛，外部通过事件即可实现触底加载、滚动条显隐联动等逻辑；通用滚动逻辑封装在 `snail.view` / `src/container/utils/scroll-util.ts` 中。

### 属性

`defineProps<ScrollOptions>()`；`ScrollOptions = ScrollBaseOptions`（`src/container/models/scroll-model.ts`；基础类型钻取自 `snail.view` 的 `src/models/scroll-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `bar` | `"x" \| "y" \| "both" \| "none"` | `"both"` | 滚动条出现时机：`both` 支持水平与垂直滚动、内容超出时出横向 / 纵向滚动条；`x` 仅水平；`y` 仅垂直；`none` 无滚动条。 |
| `barSize?` | `"normal" \| "small" \| "mini" \| "none"` | `"small"` | 滚动条尺寸：`normal` 常规 10px、`small` 小尺寸 6px、`mini` 迷你 4px、`none` 不显示滚动条但仍可滚动。 |

### 事件

`defineEmits<ScrollEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle?: ScrollHandle]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |
| `change` | `[now: ScrollStatus, pre: ScrollStatus]` | 滚动视图状态变化时<br>`@param now` 当前状态<br>`@param pre` 之前状态 |
| `xbar` | `[show: boolean]` | 【x轴方向】滚动条变化时<br>`@param show` 是否显示。true 滚动条显示；false 滚动条隐藏 |
| `left` | `[]` | 【x轴方向】滚到【最左侧】了 |
| `right` | `[]` | 【x轴方向】滚到【最右侧】了 |
| `ybar` | `[show: boolean]` | 【y轴方向】滚动条变化时<br>`@param show` 是否显示。true 滚动条显示；false 滚动条隐藏 |
| `top` | `[]` | 【y轴方向】滚到【最顶部】了 |
| `bottom` | `[]` | 【y轴方向】滚到【最底部】了 |

### 插槽

- `default`：滚动内容。

### DOM 与类路径

根元素为 `.snail-scroll`，滚动方向、滚动条尺寸与溢出状态类由 `useScroll` 实时写入并叠加在根类上；组件没有固定子区域，仅渲染 `default` 插槽。各路径如下：

- 根容器：`.snail-scroll`；方向类 `.snail-scroll.scroll-xy`（`bar: "both"`）、`.snail-scroll.scroll-x`、`.snail-scroll.scroll-y`、`.snail-scroll.scroll-none`；滚动条尺寸类 `.snail-scroll.normal-scrollbar` / `.snail-scroll.small-scrollbar` / `.snail-scroll.mini-scrollbar` / `.snail-scroll.none-scrollbar`（由 `barSize` 直接映射）；溢出状态类 `.snail-scroll.x-bar`（水平内容溢出）、`.snail-scroll.y-bar`（垂直内容溢出）——`x-bar` / `y-bar` 在 Scroll 中挂于根元素，而非子元素。
- 内容：`.snail-scroll > *`（`default` 插槽内容直接渲染，无固定子区域类名）。
- 自定义类锚点：`class` / `$attrs.class` 作用于 `.snail-scroll`；`bar` / `barSize` 只映射上述类名，无独立类选项。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <Scroll style="width: 100%;height: 200px;" :bar="'both'" :bar-size="'small'"
        @bottom="onBottom" @ybar="show => console.log('ybar', show)">
        <div style="height: 500px;">滚动内容</div>
    </Scroll>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Scroll } = components;
function onBottom() { /* 触底加载更多 */ }
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/scroll-test.vue`

# 注意事项与常见错误

- 控制滚动方向的属性是 `bar`，不是 `scroll`；`bar: "none"` 表示不显示滚动条且不允许滚动，而 `barSize: "none"` 是不显示滚动条但仍可滚动。
- 容器需有明确的高度或宽度限制（如 `height: 200px`），否则内容不会溢出，滚动条与 `bottom` / `top` 等事件不会触发。
- `left` / `right` 仅在 `xbar` 为 `true` 时生效，`top` / `bottom` 仅在 `ybar` 为 `true` 时生效。
