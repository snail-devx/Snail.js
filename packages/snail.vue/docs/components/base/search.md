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

### DOM 与类路径

根元素为 `div.snail-search`，`useApp().mode` 与 `readonly` / `focus` / `has-value` 状态类叠加在根类上；两个具名子区域均为其直接子元素。各路径如下：

- 根容器：`.snail-search`；端别 `.snail-search.desktop` / `.snail-search.mobile`（`useApp().mode` 为 `"mobile"` 时输出 `mobile`，否则输出 `desktop`），状态 `readonly`（`readonly` 为 true）、`focus`（输入框聚焦）、`has-value`（`valueRef` 非空），完整修饰链如 `.snail-search.desktop.focus.has-value`
- 输入区域：`.snail-search.desktop > div.input-area`，直接子元素为 `form` 与清空按钮 `svg`（`readonly != true && clearDisabled != true` 时渲染，默认 `display: none`，在 `.snail-search.focus.has-value` 或 `.snail-search.desktop.has-value:hover` 下显示）；输入框真实路径为 `.snail-search.desktop > div.input-area > form > input`（`type="search"`），清空按钮为 `.snail-search.desktop > div.input-area > svg.snail-icon.button.plus`（源码 `> input` 样式规则与实际 DOM 不符，重写时应写全 `> form > input`）
- 操作区域：`.snail-search.desktop > div.operate-area`，仅 `readonly != true` 时渲染；直接子元素为搜索图标 `.snail-search.desktop > div.operate-area > svg.snail-icon.custom.button.search-button`（内含 `> path`）与占位文案 `.snail-search.mobile > div.operate-area > span`（仅 `mode == 'mobile'` 时渲染）
- 状态与端别完整路径：`focus` 且 `has-value` 时桌面端为 `.snail-search.desktop.focus.has-value > div.input-area`，移动端为 `.snail-search.mobile.focus > div.operate-area` / `.snail-search.mobile.has-value > div.operate-area`（未聚焦且无值时移动端操作区绝对居中）
- 自定义类锚点：无 `class` / `rootClass` props；组件 `inheritAttrs: true`，外部传入的 `class` 合并到根元素（如 `.snail-search.desktop.my-search`），搜索按钮上的 `search-button` 类可作为子级锚点
- 端别标记：`.snail-search.desktop` / `.snail-search.mobile` 由 `useApp().mode` 决定（仅 `"mobile"` 识别为移动端）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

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
