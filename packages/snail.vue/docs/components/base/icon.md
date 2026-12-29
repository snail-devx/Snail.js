# 组件

## Icon 组件

> 分类：base · 导出：`components.Icon` · 源码：`src/base/icon.vue` · 属性定义：`src/base/models/icon-model.ts`（`IconOptions`）

### 说明

**核心用途**：SVG 图标组件，内置常用状态与操作图标，通过 `type` 区分；也支持通过 `custom` + 默认插槽自行绘制 SVG 路径。

**解决什么问题**：以 SVG 而非字体图片实现图标，按需引入、避免字体资源加载问题；把尺寸、颜色、悬停色、旋转、内边距与背景圆角等样式统一为属性，减少业务侧重复写 CSS。

### 属性

`defineProps<IconOptions>()`；`IconOptions = TitleOptions & IconBaseOptions & { ... }`（`src/base/models/icon-model.ts`；`TitleOptions` 钻取自 `src/base/models/base-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title?` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `size?` | `number \| { width?: number, height?: number }` | `14` | 图标大小<br>- 可指定对象，如 { width: 24, height: 24 }，则图标大小为 24 * 24<br>- 可指定数字，如 24，则图标大小为 24 * 24<br>- 默认 14 |
| `color?` | `string` | — | 图标颜色 |
| `hoverColor?` | `string` | 同 `color` | 鼠标移入时的图标颜色<br>- 不指定时，使用 `color` |
| `rotate?` | `number` | `0` | 旋转角度<br>- 默认0<br>- 通过：transform: rotate(1.06); 实现 |
| `custom?` | `boolean` | `false` | 是否为自定义图标<br>- 为true时，外部通过插槽自己绘制图标<br>- 为false时，使用`type`值绘制对应的内置图标<br>- 默认false |
| `type?` | [`IconType`](#icontype) | — | 内置的图标类型<br>- `custom`为false时生效 |
| `button?` | `boolean` | — | 是否是按钮图标<br>- true时，鼠标移入时 cursor:pointer; |
| `opacity?` | `number` | `1` | 图标透明度<br>- 不传入，默认1 |
| `border?` | `string` | — | 图标边样式 |
| `padding?` | `string` | — | 图标内边距样式<br>- 配合 `size` 在不影响图标内容大小的情况下扩大图标点击等区域 |
| `radius?` | `string` | — | 图标圆角样式 |
| `background?` | `string` | — | 图标背景样式 |
| `viewBox?` | `string` | `"0 0 1024 1024"` | 图形伸展<br>- svg.viewBox 属性<br>- 为空则默认“0 0 1024 1024” |

### 事件

`defineEmits<ClickEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[evt?: MouseEvent \| TouchEvent \| PointerEvent]` | 单击事件<br>`@param evt` 事件对象 |

### 插槽

- `default`：仅 `custom` 为 `true` 时渲染，用于自行绘制 SVG 图形（如 `<path>`）。

### DOM 与类路径

根元素为 `svg.snail-icon`，`type`、`useStyle()` 分配的 `namespace` 与 `button` / `custom` 状态类叠加在根类上；直接子元素为 `title` 与图标图形元素。各路径如下：

- 根容器：`.snail-icon`；内置类型类如 `.snail-icon.success` / `.snail-icon.close` / `.snail-icon.plus`（全部取值见 [IconType](#icontype)），`button` 为 true 时叠加 `.button`，`custom` 为 true 时叠加 `.custom`，完整修饰链如 `.snail-icon.success.userspace-1.button`
- 标题元素：`.snail-icon > title`，始终渲染，内容取自 `title`（为空时渲染空字符串）
- 内置图形：`.snail-icon > path`，`custom` 不为 true 时按 `baseRef.path` 逐条渲染多个 `path`
- 自定义图形：`custom` 为 true 时由 `default` 插槽直接渲染在 `svg` 下（如 `.snail-icon.custom > path`），不渲染内置 `path`
- 自定义类锚点：无 `class` / `rootClass` props；`namespace` 来自 `snail.view` 的 `useStyle()`（按实例递增的 `userspace-<n>` 类），由 `color` / `hoverColor` / `rotate` / `opacity` / `border` / `padding` / `radius` / `background` 通过 `svg` 嵌套规则动态注入；组件未关闭 `inheritAttrs`，外部传入的 `class` 合并到根 `svg`（如 `.snail-icon.success.my-icon`）
- 交互约束：`hover` 填色仅在精确指针设备生效

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 类型定义

## IconType

`src/base/models/icon-model.ts`；`IconOptions.type` 的内置图标枚举。

```ts
/**
 * - 状态类：`success` 成功对勾、`error` 错误、`warn` 警告
 * - 操作类：`close` 关闭（用于数据删除 / 弹窗关闭）、`trash` 垃圾桶（删除）、`download` 下载、`print` 打印、`edit` 编辑、`pause` 暂停（两道竖线）
 * - 指向类：`arrow` 向右箭头、`datepicker` 日期选择器、`timepicker` 时间选择器
 * - 其他类：`plus` 加号、`subtract` 减号、`more` 更多（默认垂直三个点）、`stats` 统计、`grip` 紧握（垂直方向，常用于拖动句柄）、`circle-loading` 圆圈 loading
 */
export type IconType = "success" | "error" | "warn"
    | "close" | "trash" | "download" | "print" | "edit" | "pause"
    | "arrow" | "datepicker" | "timepicker"
    | "plus" | "subtract" | "more" | "stats" | "grip" | "circle-loading";
```

# 示例

```vue
<template>
    <Icon :type="'success'" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Icon } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/icon-test.vue`

# 注意事项与常见错误

- `custom` 为 `true` 时不再渲染内置图标，`type` 失效；自定义内容须是可放入 `<svg>` 的图形元素。
- `button` 只影响鼠标指针样式，不会自动绑定点击行为；需要交互时自行监听 `click`。
- `padding` + `background` + `radius` 组合适合制作带背景的圆形图标按钮（如清除按钮），此时 `size` 仍是图标内容尺寸。
