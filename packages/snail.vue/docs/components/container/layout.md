# 组件

## Layout 组件

> 分类：container · 导出：`components.Layout` · 源码：`src/container/layout.vue` · 属性定义：`src/container/models/layout-model.ts`（`LayoutOptions`）

### 说明

**核心用途**：页面骨架布局，支持水平方向（左中右）与垂直方向（上中下）五区域组合，并可按区域单独配置滚动。

**解决什么问题**：统一多区域布局与局部滚动配置；某区域未启用 `scroll` 时不渲染 `Scroll` 组件（直接用 `div` + `overflow: hidden`），避免不必要的滚动容器；异步 loading 通过 `ready` 句柄独立控制，避免直接改属性触发全局重绘。

### 属性

`defineProps<LayoutOptions>()`；`LayoutOptions`（`src/container/models/layout-model.ts`；样式类型钻取自 `snail.view` 的 `src/models/css-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `direction?` | `"horizontal" \| "vertical"` | `"horizontal"` | 布局方向<br>- horizontal 水平布局：左中右<br>- vertical 垂直布局：上中下<br>- 默认为 `horizontal` |
| `main?` | `Pick<LayoutAraeOptions<void>, "scroll" \| "class">` | — | 主内容区域配置<br>- 对应插槽名：main；主要内容显示区域，处于布局中的【中】区域<br>- 配置主内容区域的滚动条配置 |
| `left?` | [`LayoutAraeOptions<WidthStyle>`](#layoutaraeoptions) | — | 【左侧】区域配置<br>- 对应插槽名`left` ；`mode` 为 `horizontal` 时生效<br>- 配置滚动条和宽度；宽度不配置时，默认 `fit-content` |
| `right?` | [`LayoutAraeOptions<WidthStyle>`](#layoutaraeoptions) | — | 【右测】区域配置<br>- 对应插槽名`right` ；`mode` 为 `horizontal` 时生效<br>- 配置滚动条和宽度；宽度不配置时，默认 `fit-content` |
| `top?` | [`LayoutAraeOptions<HeightStyle>`](#layoutaraeoptions) | — | 【顶部】区域配置<br>- 对应插槽名`top`；`mode` 为 `vertical` 时生效<br>- 配置滚动条和高度；高度不配置时，默认 `fit-content` |
| `bottom?` | [`LayoutAraeOptions<HeightStyle>`](#layoutaraeoptions) | — | 【底部】区域配置<br>- 对应插槽名`bottom`；`mode` 为 `vertical` 时生效<br>- 配置滚动条和高度；高度不配置时，默认 `fit-content` |
| `loading?` | `boolean` | — | 显示loading效果<br>- 用于做一些耗时、异步操作时，显示loading提示<br>- 辅助代码，避免在布局组件内部出现滚动条后，loading效果异常<br>@deprecated 已废弃,修改会导致全局重绘，请在`ready`事件后，使用句柄 {@link LayoutHandle} |

各区域配置类型见 [LayoutAraeOptions](#layoutaraeoptions)；`ready` 事件句柄见 [LayoutHandle](#layouthandle)。

### 事件

`defineEmits<ReadyEvents<LayoutHandle>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle: LayoutHandle]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |

### 插槽

- `top` / `left` / `main` / `right` / `bottom`：按方向使用；只有对应区域配置了选项且提供了插槽时才渲染。

# 类型定义

## LayoutAraeOptions

`src/container/models/layout-model.ts`；`main` / `left` / `right` / `top` / `bottom` 属性的类型（源码类型名即拼写为 `LayoutAraeOptions`）。`left` / `right` 附加 `WidthStyle`、`top` / `bottom` 附加 `HeightStyle`（来自 `snail.view`）。

```ts
/**
 * 布局组件子区域 配置选项
 */
export type LayoutAraeOptions<Style extends WidthStyle | HeightStyle | void> = Style & CSSClassOptions & {
    /**
     * 滚动视图配置
     * - 视图属性：滚动条大小、显示时机
     * - 滚动事件：滚动条显隐、滚动到顶部、底部、、、
     * - 不传入则当前区域`overflow:hidden`溢出隐藏
     */
    scroll: ScrollOptions & EventsType<ScrollEvents>;
};
```

## LayoutHandle

`src/container/models/layout-model.ts`；`ready` 事件参数。

```ts
/**
 * 布局组件对外操作句柄
 */
export type LayoutHandle = {
    /**
     * 设置loading状态
     * @param show 是否显示loading提示
     * @param options show 为true时生效，用于设置loading提示的配置选项
     */
    loading: (show: boolean, options?: Pick<LoadingOptions, "maskDisabled" | "rootClass">) => void;
    /**
     * 是否显示loading提示
     * @returns true时显示loading提示，false时隐藏loading提示
     */
    isLoading: () => boolean;
};
```

# 示例

```vue
<template>
    <Layout :direction="'horizontal'" style="width: 100%;height: 30%;" :top="{ height: '40px' }"
        @ready="handle => layoutHandle = handle">
        <template #main>main</template>
        <template #top>top</template>
        <template #bottom>bottom</template>
        <template #left>left</template>
        <template #right>right</template>
    </Layout>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Layout } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/layout-test.vue`

# 注意事项与常见错误

- `left` / `right` 只在 `direction: "horizontal"` 下生效，`top` / `bottom` 只在 `direction: "vertical"` 下生效；示例同时写五个插槽时，未生效方向的插槽不会渲染。
- 避免使用 `loading` 属性切换 loading 状态，改用 `ready` 句柄的 `loading()`，否则会触发整个布局重绘。
- 区域未配置 `scroll` 时内容溢出将被隐藏，不会自动出现滚动条。
