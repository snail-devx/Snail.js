# 组件

## Spinner 组件

> 分类：prompt · 导出：`components.Spinner` · 源码：`src/prompt/spinner.vue`

### 说明

**核心用途**：持续旋转的等待提示图标，用于表示操作进行中。

**解决什么问题**：提供一个零配置的轻量转圈图标（8 根放射状线条，2s 线性无限旋转），无需自行编写 CSS 动画即可嵌入按钮、列表项或状态区域。

**注意事项**：
- 顶部注释提到「默认 24 尺寸，外部可传入大小」，但**当前组件没有定义任何 props**，模板中 SVG 的 `width="24" height="24"` 为固定值，不能通过属性传入尺寸。如需改变大小，请在外部通过 CSS 覆盖 `.snail-spinner` 的 `width` / `height`（或对其父元素做缩放）。
- 组件无自定义事件、无插槽，模板仅渲染一个固定 SVG；非 props 属性按 Vue 默认规则透传到该 SVG 根元素。

### 属性

无 props 定义（虽然源码顶部注释称「外部可传入大小」，但尚未实现）。

### 事件

无自定义事件。

### 插槽

无自定义插槽。

### DOM 与类路径

根元素为 `<svg class="snail-spinner" width="24" height="24">`，内部仅一个 `path` 子元素，通过 `.snail-spinner` 上的 `snail-spinner` 动画持续旋转；无状态 / 方向 / 模式类。各区域 CSS 路径与名称如下：

- 根容器：`.snail-spinner`（SVG 根元素，模板固定 `width="24" height="24"`）
- 绘制路径：`.snail-spinner > path`（8 根放射状线条合并为单个 `path`）
- 自定义类锚点：组件无 props；非 props 的 `class` 属性按 Vue 默认规则透传到 SVG 根元素（如 `.snail-spinner.my-spinner`），可用于覆盖 `width` / `height` 等样式，写法参见 [示例](#示例)

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <Spinner />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Spinner } = components;
</script>
```

自定义尺寸（通过 CSS 覆盖，非属性）：

```vue
<template>
    <Spinner class="my-spinner" />
</template>
<style scoped>
:deep(.my-spinner) {
    width: 36px;
    height: 36px;
}
</style>
```

完整示例：`packages/snail.vue-example/src/components/prompt/loading-test.vue`

# 注意事项与常见错误

- 传入 `:size="36"` 或 `width="36"` 期望改变尺寸 → 组件无 props，属性只会透传到 SVG 上且被模板上的固定 `width="24" height="24"` 覆盖或无法生效；应使用 CSS 覆盖。
- 期望通过 `show` 控制显隐 → 该组件无 `show` 属性，需由外层用 `v-if` / `v-show` 控制；带遮罩的加载提示请使用 [Loading](./loading.md)。
