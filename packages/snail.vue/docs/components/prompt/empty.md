# 组件

## Empty 组件

> 分类：prompt · 导出：`components.Empty` · 源码：`src/prompt/empty.vue` · 属性定义：`src/prompt/models/empty-model.ts`（`EmptyOptions`）

### 说明

**核心用途**：无数据时的空状态提醒，展示图标与提示文案。

**解决什么问题**：统一「数据加载完毕但无结果」「搜索无匹配」等场景的占位展示，避免页面空白；默认给出图标与「无数据」文案，同时提供 `default` 插槽供业务替换提示内容（如追加「重新加载」按钮）。

**注意事项**：
- 根元素带 `mode` class（由 `useApp()` 提供，区分桌面端 / 移动端），宽度 100%、最小高度 `250px`，内容垂直水平居中。
- 模板中 `<img :src="imageUrl || defaultImageBase64" />` 已被注释，当前固定渲染内置 50px SVG 图标；`imageUrl` 虽保留在类型定义中，**当前版本传入不会生效**。
- `inheritAttrs: true`，其他属性透传到根元素；无自定义事件。

### 属性

`defineProps<EmptyOptions>()`；`EmptyOptions`（`src/prompt/models/empty-model.ts`）= `MessageOptions & { imageUrl?: string }`

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `message?` | `string` | `"无数据"` | 消息内容<br>- 如 Confirm 显示的 确认信息<br>- 如 Empty 中显示的 空状态消息 |
| `imageUrl?` | `string` | — | 提醒图标Url地址<br>- 不传入则使用默认的 |

### 事件

无自定义事件。

### 插槽

| 插槽 | 说明 |
| --- | --- |
| `default` | 自定义提示内容，替换默认的 `message` 文本区域；内置图标仍保留在上方。 |

# 示例

```vue
<template>
    <Empty :message="'无数据提醒'" />
    <Empty>
        <div>没有找到匹配结果</div>
    </Empty>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Empty } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/prompt/empty-test.vue`

# 注意事项与常见错误

- 传入 `imageUrl` 期望替换图标 → 不生效，模板中的图片渲染已注释，当前固定显示内置 SVG 图标。
- 传入 `message=""` 期望隐藏提示文字 → 模板使用 `message || '无数据'`，会回退显示「无数据」；如需完全自定义提示区请使用 `default` 插槽。
- 使用 `default` 插槽期望连内置图标一起替换 → 不会，插槽只替换图标下方的消息区域。
