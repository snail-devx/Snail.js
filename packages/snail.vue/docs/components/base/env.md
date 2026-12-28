# 组件

## Env 组件

> 分类：base · 导出：`components.Env` · 源码：`src/base/env.vue` · 属性定义：`Required<Pick<AppEnv, "mode">>`（`src/base/models/app-model.ts`）

### 说明

**核心用途**：按应用环境模式渲染对应插槽，并通过 `provide` 截断覆盖子树环境配置。

**解决什么问题**：需要在特定环境下渲染不同子组件（例如在桌面端嵌入移动端组件、或局部强制切换模式）时，无需重建 app，只需用 `Env` 包裹子树：后代组件调用 `useApp()` 会取到被覆盖后的 `mode`，其余环境字段（如 `script`）继承上级环境。

### 属性

`defineProps<Required<Pick<AppEnv, "mode">>>()`，仅使用 `AppEnv.mode` 且必填（`src/base/models/app-model.ts`）：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `mode` | `"desktop" \| "mobile"` | — | 应用模式<br>- 当前处于哪种模式，方便组件进行多端适配<br>- 有效取值：<br>- - desktop 【默认值】面端页面应用，适合pc、笔记本等大屏幕渲染<br>- - mobile 移动端页面应用，适合小屏幕，如h5页面，嵌入app中的页面 |

### 事件

无自定义事件。

### 插槽

- `desktop` / `mobile`：与 `mode` 同名的插槽存在时渲染该插槽；否则渲染默认插槽 `default`。所有插槽都会把组件 attrs（`inheritAttrs: false`）透传下去。

# 示例

```vue
<template>
    <Env mode="mobile">
        <template #mobile>
            <MobileWidget />
        </template>
        <template #default>
            <DesktopWidget />
        </template>
    </Env>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Env } = components;
</script>
```

# 注意事项与常见错误

- `mode` 为必填项，未传时无法匹配对应命名插槽，也不会产生覆盖效果。
- 只渲染 `mode` 对应插槽（或默认插槽），不是同时渲染；若未提供同名插槽，会回退到 `default`。
- 覆盖仅作用于子树：组件内部 `provide(INJECTKEY_AppEnv, correctAppEnv({ ...useApp(), mode }))`，`script` 等其他字段沿用当前环境；外部 app 的 `mode` 不受影响。
