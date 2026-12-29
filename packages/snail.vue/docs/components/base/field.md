# 组件

## Field 组件

> 分类：base · 导出：`components.Field` · 源码：`src/base/field.vue` · 属性定义：`src/base/models/field-model.ts`（`FieldOptions`）

### 说明

**核心用途**：表单字段容器，负责渲染字段标题、必填标记、描述与错误信息，具体输入控件由默认插槽提供。

**解决什么问题**：把表单项的标题 / 必填星号 / 描述 / 错误提示的布局与渲染统一收敛，避免每个表单控件重复编写外壳；支持水平与垂直两种排列方向，并允许通过 `header` 插槽重写标题区。

### 属性

`defineProps<FieldOptions>()`；`FieldOptions = Required<TitleOptions> & { ... }`（`src/base/models/field-model.ts`；`TitleOptions` 定义于 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `required?` | `boolean` | — | 是否是必填字段 |
| `direction?` | `"horizontal" \| "vertical"` | `"horizontal"` | 标题、控件的排列方向<br>- horizontal: 水平排列，标题和字段同在一样<br>- vertical: 垂直排列，标题和字段分两行<br>- 默认值 horizontal |
| `description?` | `string` | — | 字段描述信息 |
| `error?` | `string` | — | 字段错误提示信息 |

### 事件

无自定义事件。

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `header` | `{ mode }` | 字段头部，默认渲染 `title` 与必填星号；传入即整体重写标题区。 |
| `default` | `{ mode }` | 字段主体，放置实际输入控件；未提供时显示占位提示「无default插槽渲染实际控件」。 |

### DOM 与类路径

根元素为 `div.snail-field`，`useApp().mode` 与 `direction` 对应的类叠加在根类上；四个具名子区域均为其直接子元素，且 `.field-desc` 与 `.field-error` 都以 `error` 非空为渲染条件（`.field-desc` 显示 `description`）。各路径如下：

- 根容器：`.snail-field`；端别 `.snail-field.desktop` / `.snail-field.mobile`（`useApp().mode` 为 `"mobile"` 时输出 `mobile`，否则输出 `desktop`），方向 `.snail-field.horizontal` / `.snail-field.vertical`（`direction == 'vertical'` 为 `vertical`，其余为 `horizontal`）；完整修饰链如 `.snail-field.desktop.horizontal`、`.snail-field.mobile.vertical`
- 头部区域：`.snail-field.desktop.horizontal > div.field-header`（按端别与方向补全为 `.snail-field.desktop.horizontal` / `.snail-field.desktop.vertical` / `.snail-field.mobile.horizontal` / `.snail-field.mobile.vertical`）；默认内容中标题为 `.snail-field.desktop.horizontal > div.field-header > span.title`，必填星号（`required` 为 true 时）为 `.snail-field.desktop.horizontal > div.field-header > span.required`
- 主体区域：`.snail-field.desktop.horizontal > div.field-body`，控件由 `default` 插槽提供；源码对直属子元素 `.snail-field > .field-body > input`、`.snail-field > .field-body > textarea`、`.snail-field > .field-body > div` / `> span`、`.snail-field > .field-body > .row-item` 及 `.snail-field.mobile > .field-body > input` / `> textarea` 设置了样式，重写时按端别与方向补全修饰链
- 描述与错误区域：`.snail-field.desktop.horizontal > div.field-desc`、`.snail-field.desktop.horizontal > div.field-error`，仅在 `error` 非空时渲染；移动端为 `.snail-field.mobile.horizontal > div.field-desc` / `.snail-field.mobile.horizontal > div.field-error`（`grid-column: span 2` 独占一行）
- 自定义类锚点：无 `class` / `rootClass` props；组件未关闭 `inheritAttrs`，外部传入的 `class` 合并到根元素（如 `.snail-field.desktop.horizontal.my-field`）；`header` / `default` 插槽内容的类由外部自行提供
- 端别标记：`.snail-field.desktop` / `.snail-field.mobile` 由 `useApp().mode` 决定（仅 `"mobile"` 识别为移动端）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <Field :title="'反馈时间'" required>
        <input type="text" />
    </Field>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Field } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/field-test.vue`

# 注意事项与常见错误

- `title` 在类型上是必填的，即使通过 `header` 插槽重写标题区也应传入。
- 组件通过 `useApp()` 读取 `mode` 参与样式渲染，插槽作用域参数中的 `mode` 即当前应用环境模式。
- `Field` 只负责展示与布局，不管理控件的值或校验状态；`required` 仅控制星号显示，不会自动校验。
