# 组件

## Number 组件

> 分类：control · 导出：`components.Number` · 源码：`src/control/number.vue` · 属性定义：`src/control/models/number-model.ts`（`NumberOptions`）

### 说明

**核心用途**：数值输入控件，支持精度控制、前后缀、千分位、中文大写、格式化放大系数与加减步长按钮。

**解决什么问题**：把金额等场景常见的数值格式化与输入校验统一收敛；最大值 / 最小值默认仅通过 `belowMin` / `exceedMax` 事件提示，由外部决定处理方式（也可设 `clamp: "clamp"` 自动截断）；数值通过 `v-model`（`defineModel<number>`）双向绑定。

### 属性

`defineProps<NumberOptions>()`；`NumberOptions = PlaceholderOptions & ReadonlyOptions & NumberBaseOptions`（`src/control/models/number-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `minValue?` | `number` | — | 最小值 |
| `maxValue?` | `number` | — | 最大值 |
| `clamp?` | `"keep" \| "clamp"` | `"keep"` | 值超过阈值（最大值、最小值）时的处理模式<br>- 默认值为 `keep`；可选取值范围：<br>- - `keep` 保持原样值显示，不做任何处理<br>- - `clamp` 截断超出阈值值，低于最小值时直接取最小值，超过最大值时，强制值为最大值<br>- 值超过阈值时，会自动触发事件，事件名`NumberEvents`的`belowMin`和`exceedMax` |
| `precision?` | `number` | — | 精度，保留几位小数<br>- 要求0、正整数,输入小数则强制整数<br>- 负数、不传入则不处理 |
| `thousands?` | `"disabled" \| "inline" \| "below"` | `"disabled"` | 对数值进行千分位格式处理<br>- 默认值为 `disabled`；可选值范围：<br>- `disabled` 禁用千分位功能<br>- `inline`  内联千分位功能<br>- `below`  下拉千分位功能 |
| `upper?` | `boolean` | — | 是否启用数值大写格式化处理<br>- 为true时，转成中文大写值<br>- 单位自动为“元”，不支持美元等<br>- 如金额时，自动转为壹仟壹佰壹拾壹元叁角叁分<br>- 小数点后面只处理两位（角分）；剩余不处理 |
| `formatMultiplier?` | `number` | `1` | 格式化时的放大系数<br>- 用于在格式化千分位、大写时，对实际值进行系数放大，value*formatMultiplier<br>- 仅接收正整数，取值规则为10^n，默认1<br>- 千分位格式化时，仅`thousands`为`below`时才进行放到系数处理<br>- 使用示例例：金额是为万元单位时，这里的放大系数就为 “10000” |
| `prefix?` | `string` | — | 前缀字符串<br>- 如金额时，可配置前缀 ￥ |
| `suffix?` | `string` | — | 后缀字符串<br>- 如金额时，可配置后缀 元/美元、、 |
| `controls?` | `"disabled" \| "default" \| "right"` | `"disabled"` | 数值控制器<br>- 便捷加减调整数值的控制按钮<br>- 默认值`disabled`；可选值范围：<br>- - `disabled` 时禁用<br>- - `default` 默认模式，左侧 — 右侧 +<br>- - `right`   右侧模式，+ - 都在右侧 |
| `step?` | `number` | — | 数值步长值<br>- `controls` 未禁用时生效<br>- 每次+、- 的步长值 |

**`v-model`**：`defineModel<number>()`，绑定当前数值。

### 事件

`defineEmits<NumberEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[newValue: number, oldValue?: number]` | 值改变；约束新旧值<br>`@param newValue` 新值<br>`@param oldValue` 旧值 |
| `error` | `[reason: string]` | 数值发生错误时<br>- 若超过最大的精度范围<br>- 其他未知异常等<br>`@param reason` 错误原因 |
| `belowMin` | `[value: number, minValue: number]` | 小于最小值<br>`@param value` 当前值<br>`@param minValue` 最小值 |
| `exceedMax` | `[value: number, maxValue: number]` | 超过最大值<br>`@param value` 当前值<br>`@param maxValue` 最大值 |

### 插槽

无插槽。

### DOM 与类路径

根元素为 `.snail-number`，`prefix` 非空时附加 `has-prefix`、`suffix` 非空时附加 `has-suffix`；前缀、输入面板、后缀、大写与千分位提示均为其直接子元素。各区域 CSS 路径与名称如下：

- 根容器：`.snail-number`；有前缀 `.snail-number.has-prefix`，有后缀 `.snail-number.has-suffix`
- 前缀区域（`.number-prefix`）：`.snail-number > div.number-prefix`，仅 `prefix` 非空时渲染，内部为 `> span.ellipsis`
- 数值输入面板（`.input-panel`）：`.snail-number > div.input-panel`，叠加 `controls` 计算值对应的 `disabled` / `default` / `right` 类（`readonly: true` 时强制为 `disabled`）
- 原生输入框：`.snail-number > div.input-panel.disabled > input`、`.snail-number > div.input-panel.default > input` 或 `.snail-number > div.input-panel.right > input`
- 步长按钮（`.controls`）：默认模式为 `.snail-number > div.input-panel.default > div.controls.default.subtract`（减）与 `.snail-number > div.input-panel.default > div.controls.default.plus`（加）；右侧模式为 `.snail-number > div.input-panel.right > div.controls.right.plus`（加）与 `.snail-number > div.input-panel.right > div.controls.right.subtract`（减），仅 `controls` 为 `default` / `right` 且非只读时渲染，内部为 `<Icon>` 的 `svg.snail-icon`
- 后缀区域（`.number-suffix`）：`.snail-number > div.number-suffix`，仅 `suffix` 非空时渲染，内部为 `> span.ellipsis`
- 大写提示（`.number-util`）：`.snail-number > div.number-util.ellipsis`，仅 `upper: true` 时渲染
- 千分位提示（`.number-util`）：`.snail-number > div.number-util.ellipsis`，仅 `thousands: "below"` 时渲染，可与大写提示同时存在
- 自定义类锚点：无 `class` props；默认 `inheritAttrs: true`，外部在 `<Number>` 上传入的 `class` 追加到根元素，可写全为 `.snail-app.desktop .snail-number.my-number > div.input-panel > input`

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)；例如 PC 端输入面板写全为 `.snail-app.desktop .snail-number > div.input-panel.default`，移动端把 `.desktop` 换成 `.mobile` 即可（Number 自身不输出 mode 类）。

# 示例

```vue
<template>
    <Number v-model="amountRef" :precision="2" :min-value="0" prefix="￥" :controls="'default'"
        :step="1" @exceedMax="console.log" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
import { ref } from "vue";
const { Number } = components;
const amountRef = ref(0);
</script>
```

# 注意事项与常见错误

- `minValue` / `maxValue` 默认只发事件不自动改值；希望自动截断需显式设置 `clamp: "clamp"`。
- `formatMultiplier` 只影响格式化显示（且千分位仅 `below` 模式生效），不改变 `v-model` 中的实际数值。
- `upper` 固定以「元」为单位且仅处理小数点后两位，不适合外币或多位小数场景。
- `step` 只有在 `controls` 非 `disabled` 时才起作用。
