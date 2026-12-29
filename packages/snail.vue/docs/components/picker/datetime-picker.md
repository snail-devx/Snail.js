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

### DOM 与类路径

根元素为 `.snail-datetime-picker`，叠加 `useApp().mode` 的 `desktop` / `mobile` 端别类、`readonly` 类（仅 `readonly: true`）与 `simple` 类（仅 `display: "simple"`）；桌面端与移动端仅图标类型与样式分支不同，弹窗内容分别由 `DateDesktopPopup` / `TimeDesktopPopup` 与 `DatetimeMobilePopup` 渲染。各区域 CSS 路径与名称如下：

- 根容器：`.snail-datetime-picker`；桌面端 `.snail-datetime-picker.desktop`（`useApp().mode === "desktop"`，为 `useApp()` 默认环境），移动端 `.snail-datetime-picker.mobile`（`useApp().mode === "mobile"`）
- 只读态：`.snail-datetime-picker.readonly`（`readonly: true`，不显示右侧图标、无手型光标）；与端别组合如 `.snail-datetime-picker.desktop.readonly`、`.snail-datetime-picker.mobile.readonly`
- 简化模式：`.snail-datetime-picker.desktop.simple`（仅桌面端 `display: "simple"` 生效，移动端 `display` 无效）；非简化模式为 `.snail-datetime-picker.desktop:not(.simple)`
- 回显文本：`.snail-datetime-picker > span.ellipsis`，无有效回显值时附加 `empty` 类，写全为 `.snail-datetime-picker > span.ellipsis.empty`（显示 `placeholder`）；桌面端简化模式下 `.snail-datetime-picker.desktop.simple > span.ellipsis.empty` 隐藏，非简化模式为 `.snail-datetime-picker.desktop:not(.simple) > span.ellipsis`，移动端为 `.snail-datetime-picker.mobile > span.ellipsis`
- 选择图标：`.snail-datetime-picker.desktop > svg`（非只读时渲染 `datepicker` / `timepicker` 图标）、`.snail-datetime-picker.mobile > svg`（非只读时渲染 `arrow` 图标）
- 桌面端日期跟随弹窗（`DateDesktopPopup`，`mode != "mobile"` 且非纯时间格式，底层走 `usePopup().follow`，根元素叠加 `snail-follow`、初始 `initial`、状态类与动效类）：根为 `.snail-date-desktop-picker`（垂直 `Layout`）；顶部 `.snail-date-desktop-picker > div.top-area > div.header-content`（按选择步骤附加 `year` / `month` / `day` 类）；主区域选项 `.snail-date-desktop-picker > div.main-area > div.year-item`、`.snail-date-desktop-picker > div.main-area > div.month-item`、`.snail-date-desktop-picker > div.main-area > div.day-item`（状态类 `active` / `disabled` / `now-month`，星期标题附加 `week`），选项文本写全如 `.snail-date-desktop-picker > div.main-area > div.day-item > span`；底部 `.snail-date-desktop-picker > div.bottom-area > div.time-area`（无时间值时附加 `placeholder`）与 `.snail-date-desktop-picker > div.bottom-area > div.snail-button`（确定按钮无效时附加 `disabled`）；打开时间选择时根附加 `time-now` 类（`.snail-date-desktop-picker.time-now`），时间弹窗以 `.snail-date-desktop-picker > div.bottom-area > div.snail-time-desktop-picker.time-picker` 挂在该区域下
- 桌面端时间跟随弹窗（`TimeDesktopPopup`，`mode != "mobile"` 且为纯时间格式，底层走 `usePopup().follow`，根元素叠加 `snail-follow`、初始 `initial`、状态类与动效类）：根为 `.snail-time-desktop-picker`（垂直 `Layout`），`format != "HH:mm:ss"` 时附加 `second-disabled` 类（`.snail-time-desktop-picker.second-disabled`）；列路径 `.snail-time-desktop-picker > div.main-area > div.tz-item > div.tzi-number`（状态类 `active` / `disabled`）；底部按钮 `.snail-time-desktop-picker > div.bottom-area > div.snail-button`（确定按钮无效时附加 `disabled`）
- 移动端底部弹窗（`DatetimeMobilePopup`，`mode == "mobile"`，底层走 `usePopup().dialog`，根元素附加 `dialog-body`）：根为 `.snail-datetime-mobile-picker`（弹窗态写全为 `.snail-dialog > .snail-datetime-mobile-picker.dialog-body`）；头部 `.snail-datetime-mobile-picker > div.header-area > span.button` 与 `.snail-datetime-mobile-picker > div.header-area > span.title.ellipsis.flex-1`；内容区 `.snail-datetime-mobile-picker > div.main-area` 内按 `format` 渲染多个 `ScrollPicker`
- 自定义类锚点：`DateTimePickerOptions` 无自定义类 props；非 props 的 `class` 属性按 Vue 默认规则透传到根元素 `.snail-datetime-picker`（如 `.snail-datetime-picker.my-picker`）

本组件自身在根元素输出 `desktop` / `mobile` 类，重写时应补全端别前缀与修饰链（如 `.snail-app.desktop .snail-datetime-picker.desktop:not(.simple) > span.ellipsis`、`.snail-app.mobile .snail-datetime-picker.mobile > svg`）；其余约定见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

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
