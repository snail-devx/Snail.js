# 组件

## DateTimePicker 组件

> 分类：picker · 导出：`components.DateTimePicker` · 源码：`src/picker/datetime-picker.vue` · 属性定义：`src/picker/models/datetime-model.ts`（`DateTimePickerOptions`、`DateTimePickerBaseOptions`、`DateTimePickerToolbarOptions`）

### 说明

**核心用途**：日期 / 时间 / 日期时间选择器，点击后在弹窗中完成选择并把结果回显到文本框。

**解决什么问题**：统一桌面端与移动端的选取交互——桌面端通过 `usePicker().showDateTime()` 在当前点击位置弹出跟随（`follow`）弹窗，移动端弹出底部滚动的 `dialog` 弹窗；组件负责把 `value` 按 `format` 格式化回显、控制只读态与图标，并把弹窗结果以 `change` 事件通知外部，外部无需自行组装弹窗与格式化逻辑。

**注意事项**：
- 当前显示模式由 `useApp().mode` 决定，桌面端与移动端的能力并非完全一致（见下方 `display`、`toolbar` 说明）。
- 组件内部维护 `valueRef` 并通过 `props.value` 变化同步刷新，**不是 `v-model` 组件**；用户选择结果通过 `change` 事件抛出。
- 点击根元素为切换行为：弹窗已打开时再次点击会关闭当前弹窗，而不是重复打开。
- `readonly` 为 `true` 时不显示右侧图标、不显示手型光标，点击也不会打开选择器；根元素 `title` 属性绑定当前回显值。

### 属性

`defineProps<DateTimePickerOptions>()`；`DateTimePickerOptions`（`src/picker/models/datetime-model.ts`）= `ReadonlyOptions & PlaceholderOptions & DateTimePickerBaseOptions & { display?: "default" | "simple" }`

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `readonly?` | `boolean` | — | 是否只读<br>- true 时，为只读状态 |
| `placeholder?` | `string` | — | 提示语<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的placeholder属性：如 Input、Search<br>- - 独立占位提示语，作为说明文字存在；如排序时，可提示“拖拽元素可排序” |
| `format?` | `DateFormat \| "HH:mm" \| "HH:mm:ss"` | `"yyyy-MM-dd"` | 日期时间格式<br>- 默认为日期格式 “yyyy-MM-dd"<br>- 不支持 “HH” 格式,容易和“yyyy”冲突，后期看情况考虑 |
| `value?` | `string` | — | 已选日期时间值<br>- 传入和`formart`格式对应值<br>- 传入值和格式不对应时，会忽略 |
| `minDate?` | `string` | — | 日期最小值<br>- 格式为 "年-月-日"<br>- 选择年月日时，早于此值的年月日不可选<br>- `formart`为日期`DateFormat`格式时生效 |
| `maxDate?` | `string` | — | 日期最大值<br>- 格式为 "年-月-日"<br>- 选择年月日时，晚于此值的年月日不可选<br>- `formart`为日期`DateFormat`格式时生效 |
| `minTime?` | `string` | — | 时间最小值<br>- 格式为 "时:分:秒"<br>- 选择时分秒时，早于此值的时间不可选<br>- `formart`为时间`TimeFormat`格式、或者`DateFormat`包含时间部分时生效 |
| `maxTime?` | `string` | — | 时间最大值<br>- 格式为 "时:分:秒"<br>- 选择时分秒时，晚于此值的时间不可选<br>- `formart`为时间`TimeFormat`格式、或者`DateFormat`包含时间部分时生效 |
| `toolbar?` | `DateTimePickerToolbarOptions` | — | 工具条配置 |
| `display?` | `"default" \| "simple"` | `"default"` | 显示风格<br>- default    默认模式，文本框+图标，文本框填充满+边框<br>- simple     简单模式，有值时才显示文本框，且无边框+不填充满<br>@remarks     移动端时，此配置项无效，始终显示为 default 模式 |

**关联类型 `DateTimePickerToolbarOptions`**（定义于 `src/picker/models/datetime-model.ts`）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `disabled?` | `boolean` | 禁用【工具条】<br>- 为true则不显示【确定】、【现在】等按钮的工具条区域<br>- 移动端时，此配置项无效，工具条区域始终显示 |
| `nowDisabled?` | `boolean` | 禁用【现在】按钮<br>- 为true时不显示【现在】按钮<br>- 移动端时，此配置项无效，始终不显示【现在】按钮 |
| `clearDisabled?` | `boolean` | 禁用【清空】按钮<br>- 为true时不显示【清空】按钮 |

### 事件

`defineEmits<ChangeEvents<string>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `change` | `[newValue: string, oldValue?: string]` | 值改变；约束新旧值<br>`@param newValue` 新值<br>`@param oldValue` 旧值 |

### 插槽

无自定义插槽；模板仅渲染回显文本与内置 `Icon`（桌面端按是否时间格式显示 `timepicker` / `datepicker`，移动端显示 `arrow`）。根元素为 `div`，非 props 属性按 Vue 默认规则透传。

# 示例

```vue
<template>
    <DateTimePicker :format="'yyyy'" :placeholder="'测试提示语'" @change="onChange" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { DateTimePicker } = components;
function onChange(newValue: string, oldValue?: string) {
    console.log(newValue, oldValue);
}
</script>
```

完整示例：`packages/snail.vue-example/src/components/picker/datetime-test.vue`

# 注意事项与常见错误

- `format` 传 `"HH"` → 不支持，会按无效格式回退为 `"yyyy-MM-dd"`；只选时间请使用 `"HH:mm"` 或 `"HH:mm:ss"`。
- `value` 与 `format` 不匹配（如 `format="yyyy-MM-dd"` 却传 `"12:30:00"`）→ 解析后会被忽略，回显为空或占位语。
- 纯时间格式下设置 `minDate` / `maxDate`，或纯日期格式下设置 `minTime` / `maxTime` → 对应限制不生效，需按格式选择对应的最小/最大值属性。
- 移动端设置 `display="simple"`、`toolbar.disabled` 或 `toolbar.nowDisabled` → 均无效，移动端始终使用 `default` 显示并展示工具条、不展示【现在】按钮。
- 使用 `v-model` 或监听 `update:value` → 不会生效，组件只派发 `change`；如需受控回显，请在 `change` 中更新传入的 `value`。
