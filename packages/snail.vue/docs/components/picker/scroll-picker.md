# 组件

## ScrollPicker 组件

> 分类：picker · 导出：`components.ScrollPicker` · 源码：`src/picker/scroll-picker.vue` · 属性定义：`src/picker/models/scroll-piker-model.ts`（`ScrollPickerOptions`、`ScrollPickerPopupOptions`、`ScrollPickItem`、`ScrollPickerEvents`）

### 说明

**核心用途**：以纵向弹性滚动方式从一组选项中选取一项，选中项居中高亮显示。

**解决什么问题**：提供移动端常见的滚轮选择交互——使用 `snail.view` 的 `useElastic` 实现 y 轴惯性滚动、`useObserver` 监听容器尺寸自动计算上下留白使选中行居中，滚动结束时自动对齐整行并跳过禁用项；支持两种使用形态：作为弹窗内容固定到底部显示（带取消 / 清空 / 标题 / 确定头部），或直接嵌入普通组件容器中使用（无头部、高度填满父容器）。该组件也是日期时间选择器移动端底部滚动与 `usePicker().showScroll()` 的基础实现。

**注意事项**：
- 每个选项高度固定为 `32px`，滚动结束后会把位置校正到整行，并通过 `select` 事件异步通知外部。
- `select` 只在「滚动结束且选中值发生变化」时触发，滚动过程中不触发；弹窗中点击【确定】是通过 `closePopup(id)` 关闭并传回结果，不触发 `select`。
- `items` 或 `value` 变化时会重新滚动定位；`value` 在 `items` 中找不到时默认定位到第 0 项。
- 属性的后半部分（`inPopup`、`popupStatus`、`closePopup`、`zIndex`、`popup`、`picker`）来自 `PopupHandle<string> & PickerExtend`，是弹窗框架向弹窗业务组件注入的桥接属性，直接内嵌使用无需传入。

### 属性

`defineProps<ScrollPickerOptions & ScrollPickerPopupOptions & Partial<PopupHandle<string> & PickerExtend>>()`；`ScrollPickerOptions & ScrollPickerPopupOptions & Partial<PopupHandle<string> & PickerExtend>`

**`ScrollPickerOptions`**（`src/picker/models/scroll-piker-model.ts`）：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `ScrollPickItem[]` | — | 选择项 数组 |
| `value?` | `string` | — | 选中值<br>- 选择项的`id`值 |
| `suffix?` | `string` | — | 选中项的后缀值<br>- 如年月日选择，在选中值后面追加 年 月 日 |
| `suffixOffset?` | `number` | `0` | 选中项的后缀值偏移量<br>- 解决选项文本较多的时候，后缀和选项文本重合问题 |

**`ScrollPickerPopupOptions`**（`src/picker/models/scroll-piker-model.ts`）：

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title?` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `clearDisabled?` | `boolean` | — | 禁用【清空】按钮 |

**弹窗注入属性**（`PopupHandle<string>` 定义于 `src/base/models/popup-model.ts`，`PickerExtend` 定义于 `src/picker/models/picker-model.ts`）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `inPopup?` | `PopupType` | 组件是否在【弹出窗口】中，有值表示具体弹窗类型：`"popup"` 普通弹出、`"dialog"` 模态对话、`"follow"` 跟随弹窗。有值时渲染头部工具条（取消 / 清空 / 标题 / 确定）。 |
| `popupStatus?` | `Readonly<ShallowRef<PopupStatus>>` | 弹窗状态响应式只读副本，不可修改：`open` 打开、`active` 激活、`unactive` 非激活、`closed` 关闭。 |
| `closePopup?` | `(data?: string) => void` | 关闭弹窗并传递结果；【取消】传 `undefined`，【清空】传 `''`，【确定】传当前选中项 `id`。 |
| `zIndex?` | `number` | 弹窗的 z-index 值。 |
| `popup?` | `IPopupManager` | 弹窗管理器，供下级再弹窗时共用生命周期管理。 |
| `picker?` | `IPickerManager` | 选择器管理器，方便内部继续弹出选择器（如日期选择器中再选时间）。 |

**关联类型 `ScrollPickItem`**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 选项id值<br>- 确保唯一 |
| `name` | `string` | 选项名称 |
| `disabled?` | `boolean` | 是否禁用<br>- 为true,表示禁用此选项，不能被选中 |

### 事件

`defineEmits<ScrollPickerEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `select` | `[code: string]` | 滚动选择后 |

### 插槽

无自定义插槽；选项文本、`suffix` 与弹窗头部按钮均由模板固定渲染。

### DOM 与类路径

根元素为 `.snail-scroll-picker`；通过 `usePicker().showScroll()`（底层走 `usePopup().dialog`）以弹窗呈现时，由 `dialog-root.vue` 在根元素附加 `dialog-body` 与动效类，内嵌使用时为 `.snail-scroll-picker:not(.dialog-body)` 并隐藏头部。各区域 CSS 路径与名称如下：

- 根容器：`.snail-scroll-picker`；弹窗态 `.snail-dialog > .snail-scroll-picker.dialog-body`（底部对齐、固定高度 230px），内嵌态 `.snail-scroll-picker:not(.dialog-body)`（`height: 100%`，`> div.pick-header` 强制隐藏）
- 头部区域（`.pick-header`）：`.snail-scroll-picker > div.pick-header`，`inPopup` 有值时渲染（内嵌态由 CSS 隐藏）；按钮 `.snail-scroll-picker > div.pick-header > span.pick-button`（【取消】与【确定】始终显示，【清空】仅 `clearDisabled != true`）及标题 `.snail-scroll-picker > div.pick-header > span.pick-title.ellipsis`（`title`）
- 内容区域（`.pick-body`）：`.snail-scroll-picker > div.pick-body`，始终渲染
- 选项列表（`.pick-items`）：`.snail-scroll-picker > div.pick-body > div.pick-items > span.pick-item`，选中项附加 `selected`，禁用项附加 `disabled`
- 选中高亮层（`.pick-layer`）：`.snail-scroll-picker > div.pick-body > div.pick-layer > span.layer-top`、`.snail-scroll-picker > div.pick-body > div.pick-layer > span.layer-selection`、`.snail-scroll-picker > div.pick-body > div.pick-layer > span.layer-bottom`
- 后缀（`.pick-suffix`）：`.snail-scroll-picker > div.pick-body > span.pick-suffix`，仅 `suffix` 非空时渲染，`left` 由 `suffix` 与 `suffixOffset` 以行内样式写入
- 自定义类锚点：`ScrollPickerOptions` / `ScrollPickerPopupOptions` 无自定义类 props；非 props 的 `class` 属性按 Vue 默认规则透传到根元素 `.snail-scroll-picker`（如 `.snail-scroll-picker.my-scroll-picker`）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <ScrollPicker :items="items" :value="value" @select="onSelect" />
</template>
<script setup lang="ts">
import { ref } from "vue";
import { components } from "snail.vue";
const { ScrollPicker } = components;
const value = ref("bja00");
const items = [
    { id: "bja00", name: "北京01" },
    { id: "bja01", name: "北京02" },
    { id: "bja02", name: "北京03", disabled: true },
];
function onSelect(code: string) {
    value.value = code;
}
</script>
```

完整示例：`packages/snail.vue-example/src/components/picker/scrollpikcer-test.vue`

# 注意事项与常见错误

- 使用 `v-model` 或监听 `update:value` → 不生效，组件只派发 `select`；内嵌场景需自行在 `select` 中更新 `value`。
- `items` 中 `id` 不唯一 → 选中态高亮、滚动定位与事件回传都会错乱。
- 期望滚动过程中实时触发 `select` → 不会，仅在滚动结束且值变化时触发一次。
- 弹窗模式下点击【确定】期望同时收到 `select` → 不会，【确定】直接通过 `closePopup(id)` 返回结果；【取消】返回 `undefined`，【清空】返回空字符串 `''`。
- 把初始 `value` 指向 `disabled: true` 的选项 → 初始定位不会自动跳过禁用项（禁用跳过逻辑只在滚动结束的选举中执行），建议传入可用项 `id`。
- 手动传入 `inPopup` 等弹窗桥接属性 → 头部工具条与关闭逻辑依赖弹窗框架注入的 `closePopup`，普通内嵌使用不要传这些属性。
