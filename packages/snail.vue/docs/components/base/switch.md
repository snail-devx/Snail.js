# 组件

## Switch 组件

> 分类：base · 导出：`components.Switch` · 源码：`src/base/switch.vue` · 属性定义：`src/base/models/switch-model.ts`（`SwitchOptions`）

### 说明

**核心用途**：开关控件，通过 `value` 与 `change` 事件实现开关状态的双向同步，只读时禁用切换。

**解决什么问题**：提供 switch / radio / checkbox 三种开 / 关渲染效果，统一处理受控值同步与只读禁用逻辑，避免为每个开关重复编写状态切换代码。

### 属性

`defineProps<SwitchOptions>()`；`SwitchOptions = ReadonlyOptions & ValueOptions<boolean> & { ... }`（`src/base/models/switch-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `value?` | `boolean` | `false` | 已有值<br>- 用于渲染组件时，传入已有数据；<br>- 具体传值规则，有组件自己决定 |
| `type?` | `"switch" \| "radio" \| "checkbox"` | `"switch"` | 类型，决定开启/关闭状态的渲染效果<br>- switch     开关类型，默认效果<br>- radio      单选框效果，圆角边框<br>- checkbox   复选框效果，矩形边框 |

### 事件

`defineEmits<SwitchEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[value: boolean]` | 开关 状态变化时<br>`@param value` 开启、还是关闭 |

### 插槽

无插槽。

# 示例

```vue
<template>
    <Switch :value="bValueRef" @change="vl => bValueRef = vl" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Switch } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/switch-test.vue`

# 注意事项与常见错误

- 组件通过 `:value` + `@change` 同步状态，并未定义 `v-model` 的 `modelValue`，直接写 `v-model` 不会生效。
- `readonly` 只阻止交互切换，不会阻止外部修改 `value` 更新显示。
- 源码注释中标注「后续支持指定开启、关闭状态的文字、颜色」，当前版本尚未提供该能力，不要凭注释预设对应属性。
