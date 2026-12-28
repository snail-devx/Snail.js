# 组件

## Dynamic 组件

> 分类：base · 导出：`components.Dynamic` · 源码：`src/base/dynamic.vue` · 属性定义：`src/base/models/dynamic-model.ts`（`DynamicOptions`）

### 说明

**核心用途**：按 `name` / `component` / `url` 三种方式动态加载并渲染组件，同时把父级的 attrs、props 与全部插槽透传给目标组件。

**解决什么问题**：统一「已注册组件名、本地组件对象、远程脚本 URL」三种动态加载入口，并在 URL 加载阶段自动展示 Loading、捕获加载错误并渲染错误提示；支持向动态组件传递插槽内容。

### 属性

`defineProps<DynamicOptions<Record<string, any>>>()`；`DynamicOptions<Props> = ComponentOptions & Pick<ComponentBindOptions<Props>, "props">`（`src/base/models/dynamic-model.ts`；基础类型钻取自 `src/base/models/component-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name?` | `string` | — | 组件名称；<br>- 确保组件已注册，否则会加载不出来 |
| `component?` | `Component` | — | Vue组件对象<br>- name未传入时生效<br>- 推荐外部使用 shallowRef 包裹对象，避免响应式的性能问题 |
| `url?` | `string` | — | 组件js文件url地址<br>- 支持#号锚点钻取<br>- name、component未传入时生效 |
| `props?` | `Record<string, any>` | `{}` | 传递给组件的属性值，执行 v-bind 绑定<br>- key为属性名称，遵循vue解析规则；若绑定事件，则key为 on事件名称 ，事件名称首字母大写<br>- 通过泛型类型 Props 约束，有效类型：Props extends Record<string, any><br>@see EventsType<Events> 获取组件事件类型 |

### 事件

无自定义事件；目标组件的事件通过 `props` 中的 `onXxx` 键或以 `@事件名` 在 `<Dynamic>` 上透传（组件关闭了 `inheritAttrs`，由内部 `v-bind="$attrs"` 转发）。

### 插槽

- 任意命名插槽：通过 `v-for` 遍历 `$slots` 逐个转发，并把插槽数据 `slotData` 传回（`undefined` 时传 `{}`）。

# 示例

```vue
<template>
    <Dynamic :component="dynamicComponent" :props="{ title: '动态内容' }" />
</template>
<script setup lang="ts">
import { ref } from "vue";
import { components } from "snail.vue";
import MyWidget from "./MyWidget.vue";
const { Dynamic } = components;
const dynamicComponent = ref(MyWidget);
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/dynamic-test.vue`

# 注意事项与常见错误

- 加载优先级固定为 `name > component > url`；三者都为空时显示 `load error: name component、url are all empty.` 错误提示。
- `url` 加载期间先显示 `Loading`（无遮罩），加载失败或返回非组件对象时显示 `.snail-dynamic-error` 错误信息。
- 组件只捕获 **URL 加载阶段** 的异常（含地址错误）；动态组件自身 `setup` 中抛出的错误不会在此处理，须由被加载组件自行消化。
- `name` / `component` / `url` 变化时重新构建目标组件；URL 方式会经过 `script.load` 并有 200ms 延迟用于展示 Loading。
