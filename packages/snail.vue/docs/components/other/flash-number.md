# 组件

## FlashNumber 组件

> 分类：other · 导出：`components.FlashNumber` · 源码：`src/other/flash-number.vue` · 属性定义：`ValueOptions<string | number>`（`src/base/models/base-model.ts`）

### 说明

**核心用途**：闪动数字组件，设计目标是自动识别传入数值并拆分成多个数字，从 0 闪动到最终目标值。

**当前状态**：**组件尚未实现完成**，模板中仍保留红色提示「-----还没实现，别用」，请勿在生产环境使用。文档仅记录其公开导出与当前实现状态，避免 AI 或开发者误用。

### 属性

`defineProps<ValueOptions<string | number>>()`；`ValueOptions<string | number>`（`src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value?` | `string \| number` | — | 已有值<br>- 用于渲染组件时，传入已有数据；<br>- 具体传值规则，有组件自己决定 |

### 事件

无自定义事件。

### 插槽

无插槽。

# 示例

```vue
<template>
    <FlashNumber :value="'1020.333'" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { FlashNumber } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/other/flash-number-test.vue`

# 注意事项与常见错误

- 当前实现会在组件内直接输出「-----还没实现，别用」提示文本，闪动动画效果不可用；如需数字滚动效果，请自行实现或等待该组件完成。
