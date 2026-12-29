# 组件

## Button 组件

> 分类：base · 导出：`components.Button` · 源码：`src/base/button.vue` · 属性定义：`src/base/models/button-model.ts`（`ButtonOptions`）

### 说明

**核心用途**：常见按钮样式的封装，渲染为 `<div class="snail-button">`，支持预置尺寸、类型与自定义宽高。

**解决什么问题**：避免在业务页面重复编写按钮的基础样式类；通过 `size` / `type` 组合覆盖常见按钮外观，需要精细控制时可用 `width` / `height` 覆盖尺寸，标题文本由 `title` 提供鼠标移入提示，按钮显示内容由默认插槽提供（缺省为「按钮」）。

### 属性

`defineProps<ButtonOptions>()`；`ButtonOptions = TitleOptions & { ... }`（`src/base/models/button-model.ts`、`src/base/models/base-model.ts`）。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title?` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `size?` | `"max" \| "middle" \| "normal" \| "small"` | `"normal"` | 按钮尺寸<br>- 默认值：normal<br>- max    ： 120 X 40<br>- middle ： 90 X 32<br>- normal ： 54 X 28<br>- small  ： 30 X 20 |
| `type?` | `"primary" \| "default" \| "link"` | `"default"` | 按钮类型<br>- default: 【默认值】默认按钮：白色背景<br>- primary: 主按钮：蓝色背景<br>- link   ：链接式按钮：蓝色字体颜色，无边框 |
| `width?` | `string` | — | 按钮宽度<br>- 覆盖size的默认配置 |
| `height?` | `string` | — | 按钮高度<br>- 覆盖size的默认配置 |

- 在 Button 中 `title` 作为 HTML `title` 属性，不是按钮显示文本；按钮文字请写在默认插槽中。

### 事件

`defineEmits<ClickEvents>()`；`ClickEvents`（`src/base/models/base-event.ts`），事件：点击。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[evt?: MouseEvent \| TouchEvent \| PointerEvent]` | 单击事件<br>`@param evt` 事件对象 |

### 插槽

- `default`：按钮显示内容，缺省渲染「按钮」。

### DOM 与类路径

根元素为 `div.snail-button`，`size` 与 `type` 对应的类叠加在根类上（`size` 缺省 `normal`，`type` 缺省 `default`）；组件无具名子区域，默认插槽内容直接作为根元素的子节点渲染。各路径与锚点如下：

- 根容器：`.snail-button`；尺寸 `.snail-button.max` / `.snail-button.middle` / `.snail-button.normal` / `.snail-button.small`，类型 `.snail-button.primary` / `.snail-button.default` / `.snail-button.link`，完整修饰链如 `.snail-button.normal.default`
- 插槽内容：无内部包裹元素，默认插槽内容作为 `.snail-button` 的直属子节点渲染，按实际内容写全为 `.snail-button.normal.default > ...`
- 自定义类锚点：无 `class` / `rootClass` 类 props；组件 `inheritAttrs: true`，外部传入的 `class` 合并到根元素（如 `.snail-button.normal.default.my-button`）；`width` / `height` 以行内样式写入根元素，`title` 作为原生 `title` 属性

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <Button type="default" size="max">max</Button>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Button } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/button-test.vue`

# 注意事项与常见错误

- `title` 是原生 `title` 提示，按钮上的文字请写在默认插槽中，不要误用 `title` 传按钮文案。
- 仅覆盖 `width` 或 `height` 时，另一方向仍沿用 `size` 的默认值；两个方向都要自定义时建议同时设置。
- 组件根元素是 `div` 而非原生 `button`，不要在表单中依赖其原生 submit 行为。
