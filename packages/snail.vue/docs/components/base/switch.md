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

### DOM 与类路径

根元素为 `div.snail-switch`，开关状态 `on` / `off`、`readonly` 与 `type` 对应的类叠加在根类上（`type` 缺省 `switch`）；直接子元素随 `type` 分两套结构。各路径如下：

- 根容器：`.snail-switch`；状态 `.snail-switch.on` / `.snail-switch.off`，只读 `.snail-switch.readonly`（`readonly` 为 true），类型 `.snail-switch.switch` / `.snail-switch.radio` / `.snail-switch.checkbox`，完整修饰链如 `.snail-switch.on.readonly.switch`
- `switch` 模式（默认，`type` 非 `checkbox` / `radio`）直接子元素：`.snail-switch.switch > div.wh-fill.on`、`.snail-switch.switch > div.wh-fill.off`、`.snail-switch.switch > div.status`；状态链如 `.snail-switch.switch.on > div.status`、`.snail-switch.switch.off > div.status`、`.snail-switch.switch.on > div.wh-fill.off`、`.snail-switch.switch.off > div.wh-fill.off`
- `checkbox` / `radio` 模式直接子元素：`.snail-switch.checkbox > svg.snail-icon.success` / `.snail-switch.radio > svg.snail-icon.success`（内置 Icon，通过 `v-show="valueRef"` 控制显隐，关闭时保留在 DOM 中）；对应状态链如 `.snail-switch.checkbox.on > svg.snail-icon.success`、`.snail-switch.radio.off > svg.snail-icon.success`
- 自定义类锚点：无 `class` / `rootClass` props；组件 `inheritAttrs: true`，外部传入的 `class` 合并到根元素（如 `.snail-switch.off.switch.my-switch`）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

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
