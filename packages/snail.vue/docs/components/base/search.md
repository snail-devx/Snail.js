# 组件

## Search 组件

> 分类：base · 导出：`components.Search` · 源码：`src/base/search.vue` · 属性定义：`src/base/models/search-model.ts`（`SearchOptions`）

### 说明

**核心用途**：搜索输入框，包含文本输入、清空按钮与搜索按钮，按应用环境模式（desktop / mobile）调整操作区交互。

**解决什么问题**：把「输入 + 清空 + 提交搜索 + 自动完成」封装为一个控件，通过 `autoComplete` 在实时搜索与点击/回车提交之间切换，并通过 `readonly` / `clearDisabled` 控制只读与清空能力。

### 属性

`defineProps<SearchOptions>()`；`SearchOptions = ReadonlyOptions & ValueOptions<string> & PlaceholderOptions & { ... }`（`src/base/models/search-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `value?` | `string` | — | 已有值<br>- 用于渲染组件时，传入已有数据；<br>- 具体传值规则，有组件自己决定 |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `autoComplete?` | `boolean` | — | 启用【自动完成】<br>- true 时，只要文本变化了，就触发 search 事件<br>- false 时，只有点击【搜索】按钮，才触发 search 事件 |
| `autoFocus?` | `boolean` | — | 是否自动获得焦点<br>- 为true时，组件加载完成后，文本输入框自动获得焦点 |
| `clearDisabled?` | `boolean` | — | 禁用【清空】功能<br>- 为 true 时，不出 删除 按钮，不能清空已输入的搜索文本 |

### 事件

`defineEmits<SearchEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `search` | `[value: string, old?: string]` | 事件：执行搜索<br>`@param value` 为搜索文本<br>`@param old` 为上一次的搜索文本 |

### 插槽

无插槽。

# 示例

```vue
<template>
    <Search style="margin-top: 10px;" :value="textRef" :placeholder="'搜索'"
        @search="text => (textRef = text, console.log(textRef))" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Search } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/search-test.vue`

# 注意事项与常见错误

- 点击搜索按钮提交时**无论文本是否变化都会触发 `search` 事件**（源码注释说明桌面端点击搜索无值也始终触发）；点击清空按钮会清空文本并立即触发一次 `search`。
- `autoComplete` 为 `true` 时按键即可能触发搜索，源码注释提示组合按键或 Ctrl 等非文本键也会触发，后续版本会优化；如需精确控制提交时机，建议保持 `autoComplete` 关闭。
- `mode` 为 `mobile` 时点击操作区仅聚焦输入框，不直接提交；桌面端点击操作区才执行搜索。
- 组件内部维护 `valueRef` 并通过 `syncValue` 与外部 `value` 同步，传入 `:value` 后需监听 `@search` 更新，否则输入可能被外部值覆盖。
