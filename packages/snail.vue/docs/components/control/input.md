# 组件

## Input 组件

> 分类：control · 导出：`components.Input` · 源码：`src/control/input.vue` · 属性定义：`src/control/models/input-model.ts`（`InputOptions`）

### 说明

**核心用途**：带标题区的文本输入框，支持 `text` / `number` / `password` 输入类型与标题区域样式定制。

**解决什么问题**：把「标题 + 必填星号 + 输入框」组合成统一控件，标题不传时不渲染标题区、仅显示输入框；输入框内容通过 `v-model`（`defineModel<string>`）双向同步，同时在内容变更后触发 `change` 事件。

### 属性

`defineProps<InputOptions>()`；`InputOptions = ReadonlyOptions & PlaceholderOptions & TitleOptions & { ... }`（`src/control/models/input-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `title?` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `type?` | `"text" \| "number" \| "password"` | — | 输入框类型<br>- text: 文本输入框<br>- number: 数字输入框<br>- password: 密码输入框 |
| `required?` | `boolean` | — | 输入框是否必填<br>- 必填，则验证不通过时，显示错误信息<br>- 必填时，显示必填标记，红色 * 号 |
| `titleStyle?` | `BaseStyle & WidthStyle & FlexBoxStyle` | — | 标题区域样式<br>- 对齐方式<br>- 标题区域宽度 |

**`v-model`**：`defineModel<string>({ default: "" })`，绑定输入框文本值。

### 事件

`defineEmits<InputEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[]` | 输入框点击时 |
| `change` | `[value: string]` | 输入框内容发生改变时<br>`@param value` 输入框内容 |

### 插槽

无插槽。

### DOM 与类路径

根元素为 `.snail-input`，`readonly` 为 true 时附加 `readonly` 类；标题区与输入框区均为其直接子元素，标题区仅在 `title` 非空时渲染。各区域 CSS 路径与名称如下：

- 根容器：`.snail-input`；只读 `.snail-input.readonly`
- 标题区域（`.input-title`）：`.snail-input > div.input-title`，仅 `title` 非空时渲染，`titleStyle` 以行内样式写入此元素
- 标题文本（`.text`）：`.snail-input > div.input-title > span.text`
- 必填标记（`.required`）：`.snail-input > div.input-title > span.required`，仅 `readonly != true` 且 `required == true` 时渲染
- 输入框区域（`.input-body`）：`.snail-input > div.input-body`，始终渲染
- 原生输入框：`.snail-input > div.input-body > input`，`type` 未传入时默认 `"text"`
- 验证失败提示（`.validate`）：`.snail-input > div.input-body > span.validate`，仅 `validateRef` 非空时渲染（当前源码未实现验证逻辑，该元素不会渲染）
- 自定义类锚点：无 `class` props；`inheritAttrs: true`，外部在 `<Input>` 上传入的 `class` 追加到根元素，可写全为 `.snail-app.desktop .snail-input.my-input > div.input-body > input`

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)；例如 PC 端输入框写全为 `.snail-app.desktop .snail-input > div.input-body > input`，移动端把 `.desktop` 换成 `.mobile` 即可（Input 自身不输出 mode 类）。

# 示例

```vue
<template>
    <Input v-model="textRef" :title="'用户名'" :placeholder="'请输入'" required @change="console.log" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
import { ref } from "vue";
const { Input } = components;
const textRef = ref("");
</script>
```

# 注意事项与常见错误

- 通过 `v-model` 获取输入值，不要只读 `change` 事件而不维护模型值。
- 源码注释中「暂不提供 disabled 逻辑」「自定义验证方法 `validate`」「`validate` 事件」均未开放（类型中已注释），不要使用这些属性 / 事件。
- 源码注释提到「最大最小值（number 范围验证、文本长度验证）」为后续支持能力，当前版本未提供。
