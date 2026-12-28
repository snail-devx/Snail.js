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
