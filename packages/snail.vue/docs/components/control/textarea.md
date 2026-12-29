# 组件

## Textarea 组件

> 分类：control · 导出：`components.Textarea` · 源码：`src/control/textarea.vue` · 属性定义：`src/control/models/textarea-model.ts`（`TextareaOptions`）

### 说明

**核心用途**：多行文本输入框，支持按内容自适应高度与最小 / 最大行数限制。

**解决什么问题**：封装原生 `<textarea>` 的 `v-model`、`readonly`、`placeholder` 与自适应行高；源码注释说明「对外属性和事件先仅支持用得上的，其余属性、事件外部需要时通过属性绑定即可」（组件未关闭 attrs 继承，可透传原生属性与事件）。

### 属性

`defineProps<TextareaOptions>()`；`TextareaOptions = ReadonlyOptions & PlaceholderOptions & { ... }`（`src/control/models/textarea-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `autoHeight` | `boolean` | — | 是否自适应高度<br>- 传入true时，根据文本框内容，自动调整高度<br>- 若传入maxRows，则自动高度不会超过maxRows |
| `minRows?` | `number` | `4` | 最小行数<br>- 作为默认行数<br>- 不传入则默认4 |
| `maxRows?` | `number` | `10` | 最大行数<br>- 不传入则默认10<br>- `autoHeight`为true时生效； |

**`v-model`**：`defineModel<string>({ default: undefined })`，绑定文本内容。

### 事件

`defineEmits<TextareaEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `focus` | `[]` | 获取焦点时 |
| `input` | `[value: string]` | 输入时<br>`@param value` 输入框内容 |
| `blur` | `[value: string]` | 失焦时<br>`@param value` 输入框内容 |
| `change` | `[value: string]` | 输入框内容发生改变时<br>`@param value` 输入框内容 |

### 插槽

无插槽。

### DOM 与类路径

根元素即原生 `<textarea class="snail-textarea">`，无状态 / 方向 / 模式类，也无内部子区域；`readonly`、`placeholder`、`rows` 均以原生属性写入。CSS 路径如下：

- 根元素：`textarea.snail-textarea`
- 自定义类锚点：无 `class` props；`inheritAttrs: true`，外部在 `<Textarea>` 上传入的 `class` 追加到根元素，可写全为 `.snail-app.desktop textarea.snail-textarea.my-textarea`

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)；例如 PC 端写全为 `.snail-app.desktop textarea.snail-textarea`，移动端把 `.desktop` 换成 `.mobile` 即可（Textarea 自身不输出 mode 类）。

# 示例

```vue
<template>
    <Textarea v-model="textRef" :auto-height="true" :max-rows="10" :placeholder="'请输入内容'"
        @change="value => console.log('change', value)" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
import { ref } from "vue";
const { Textarea } = components;
const textRef = ref("");
</script>
```

完整示例：`packages/snail.vue-example/src/components/control/textarea-test.vue`

# 注意事项与常见错误

- `autoHeight` 是必填属性，需显式传 `true` / `false`；`maxRows` 仅在 `autoHeight: true` 时生效。
- 原生属性与事件（如 `@keypress.enter.shift.prevent`）可通过 attrs 透传直接写在 `<Textarea>` 上。
- 源码注释提到「支持单行和多行文本框效果」，当前模板固定渲染 `<textarea>`，单行输入请使用 `Input`。
