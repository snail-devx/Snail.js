# 组件

## Loading 组件

> 分类：prompt · 导出：`components.Loading` · 源码：`src/prompt/loading.vue` · 属性定义：`src/prompt/models/loading-model.ts`（`LoadingOptions`）

### 说明

**核心用途**：在容器上覆盖加载提示，显示半透明遮罩与默认双点伸缩动画，并支持通过插槽自定义提示内容。

**解决什么问题**：为局部区域提供统一的「加载中」覆盖层，避免每个页面重复编写遮罩、层级与动画；显隐过渡由内置 `Motion` 组件配合 `MOTION.fade` 完成，根部默认 class 为 `snail-loading`，可通过 `rootClass` 继续扩展样式，通过 `maskDisabled` 关闭遮罩背景。

**注意事项**：
- 根元素样式为 `position: absolute; z-index: 10000`，通过 `left/right/top/bottom: 0` 撑满最近已定位祖先；因此**父容器需要有定位上下文**（如 `position: relative`），否则会相对更外层容器铺开。
- 默认动画由 `.snail-loading::before` / `::after` 两个圆点的 `@keyframes snail-loading-stretch` 实现，传入 `default` 插槽时圆点动画仍会保留，插槽内容与默认动画叠加而非替换。
- 顶部注释提到「支持外部指定动画名称」，但 `LoadingOptions` 中**并没有动画名称属性**；如需更换动画效果，请通过 `rootClass` 覆写样式或完全用 `default` 插槽 + 自定义 CSS 控制。
- `inheritAttrs: true`，并且 `default` 插槽会绑定 `$attrs`，非 props 属性可在插槽作用域中访问。

### 属性

`defineProps<LoadingOptions>()`；`LoadingOptions`（`src/prompt/models/loading-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `show` | `boolean` | `false` | 是否显示loading效果<br>- 默认值：false |
| `maskDisabled?` | `boolean` | `false` | 禁用【遮罩层】<br>- false  显示遮罩层<br>- true   不显示遮罩层 |
| `rootClass?` | `string \| string[]` | — | loading的根样式<br>- 外部传入后，可进行自由定制loading样式 |

### 事件

无自定义事件；仅单向受控于 `show`，不派发 `update:show`。

### 插槽

| 插槽 | 绑定属性 | 说明 |
| --- | --- | --- |
| `default` | `$attrs` | 自定义 loading 内容，与默认圆点动画同时显示。 |

### DOM 与类路径

根元素为 `.snail-loading`（外层仅由 `Motion` 提供的 Vue `Transition` 包裹，不产生额外容器），仅 `show: true` 时渲染；`maskDisabled != true` 时叠加 `show-mask` 类，`rootClass` 追加到根元素。各区域 CSS 路径与名称如下：

- 根容器：`.snail-loading`；遮罩态 `.snail-loading.show-mask`（`maskDisabled != true`，为默认行为），无遮罩态 `.snail-loading:not(.show-mask)`（`maskDisabled: true`）
- 自定义类锚点：`rootClass`（`string | string[]`，亦可通过 `ready` 句柄 `LoadingHandle.loading.rootClass` 动态设置）追加到根元素，写全如 `.snail-loading.show-mask.my-loading`
- 默认双点动画：无子元素节点，由 `.snail-loading::before` 与 `.snail-loading::after` 伪元素实现（`@keyframes snail-loading-stretch`）；提供 `default` 插槽时插槽内容作为根元素子节点渲染，无固定类名，且与默认伪元素动画叠加
- `src/prompt/components/` 下的 `toast-popup.vue` / `confirm-popup.vue` 是独立的提示与确认弹窗，分别以 `.snail-toast` / `.snail-confirm` 为根，不属于 `.snail-loading` 的 DOM 路径

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <div style="position: relative; height: 200px;">
        <Loading :show="showLoading" />
    </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { components } from "snail.vue";
const { Loading } = components;
const showLoading = ref(true);
</script>
```

完整示例：`packages/snail.vue-example/src/components/prompt/loading-test.vue`

# 注意事项与常见错误

- 父容器未设置 `position: relative` → `.snail-loading` 以 `absolute` 铺到更外层已定位祖先（甚至整个页面），遮罩范围错误。
- 传入 `animationName` 等属性期望切换动画 → 未提供该属性，动画名称不可配置；只能通过 `rootClass` 或自定义样式覆盖。
- 使用 `default` 插槽期望替换默认双点动画 → 不会替换，`::before` / `::after` 动画仍存在，需通过 `rootClass` 覆盖或隐藏伪元素。
- 使用 `v-model:show` → 不生效，仅支持单向 `:show` 控制。
