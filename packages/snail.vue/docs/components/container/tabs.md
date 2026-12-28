# 组件

## Tabs 组件

> 分类：container · 导出：`components.Tabs` · 源码：`src/container/tabs.vue` · 属性定义：`src/container/models/tabs-model.ts`（`TabsOptions`）

### 说明

**核心用途**：标签页组件，标签栏可位于上 / 下 / 左 / 右四个方位，标签内容支持动态组件或插槽渲染，切换前可挂载钩子拦截。

**解决什么问题**：把标签栏布局、激活态切换、句柄控制（`active` / `next` / `prev`）与离开前校验统一封装；业务组件可通过 `TabsItemHandle.onBeforeLeave` 阻止未保存表单等场景下的页签切换，也可隐藏标签栏由外部句柄控制流程步骤。

### 属性

`defineProps<TabsOptions>()`；`TabsOptions`（`src/container/models/tabs-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `position?` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 标签栏位置<br>- top: 【默认值】标签在顶部，内容在下方<br>- bottom: 标签在底部，内容在上方<br>- left: 标签在左侧，内容在右侧<br>- right: 标签在右侧，内容在左侧 |
| `align?` | `"start" \| "center" \| "end"` | `"start"` | 标签栏中标签对齐方式（标签总宽不足时生效）<br>- start: 【默认值】靠左/靠上<br>- center: 居中<br>- end: 靠右/靠下 |
| `tabs` | `TabsItemOptions[]` | — | 要显示的标签选项卡 |
| `tabWidth?` | `string` | 见说明 | 单个标签宽度<br>- `position`为`left`或`right`时；默认为 200px，且为整个header区域宽度<br>- `position`为`top`或`bottom`时；默认为 100px |
| `tabHeight?` | `string` | 见说明 | 单个标签高度<br>- `position`为`left`或`right`时；默认为 40px<br>- `position`为`top`或`bottom`时；默认为 44px；且为整个header区域高度 |
| `loading?` | `boolean` | — | 显示loading效果<br>- 用于做一些耗时、异步操作时，显示loading提示 |
| `hideHeader?` | `boolean` | — | 是否隐藏标签头部<br>- true 时不显示标签栏，外部通过 handle 控制切换 |

**`TabsItemOptions`**：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 标签项主键 |
| `name` | `string` | 标签项名称 |
| `icon?` | `Component \| IconType` | 图标<br>- 支持 vue组件和内置支持图标<br>- vue 组件时，传入自定义图标的渲染组件，svg为根节点 |
| `content` | `ComponentOptions \| string` | 标签项内容<br>- object时为组件配置，使用 {@link Dynamic} 渲染<br>- string时为插槽名称，使用 `slot` 插槽渲染 |
| `props?` | `Record<string, any>` | 标签项参数<br>- 通过 v-bind 绑定给组件/插槽 |

`icon` 的内置图标取值见 [IconType](../base/icon.md#icontype)；`content` 的组件配置类型见 [ComponentOptions](#componentoptions)。

### 事件

`defineEmits<TabsEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle?: TabsHandle]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |
| `click` | `[id: string]` | 点击标签页时<br>- 点击后触发，但是会否激活标签页，由组件内部控制<br>`@param id` 激活的标签页id |
| `active` | `[id: string]` | 激活标签页时<br>`@param id` 激活的标签页id<br>`@param index` 激活的标签页索引 |
| `change` | `[id: string, oldId: string]` | 标签页切换时<br>`@param id` 激活的标签页id<br>`@param oldId` 旧的标签页id |

`ready` 事件句柄见 [TabsHandle](#tabshandle)；挂载给标签项内容组件 / 插槽的句柄见 [TabsItemHandle](#tabsitemhandle)。

### 插槽

- 以 `tabs[].content` 字符串为名的插槽：渲染对应标签内容，插槽参数为 `tabs[].props`；未匹配时按 `content` 对象交给 `Dynamic` 渲染。

# 类型定义

## ComponentOptions

`src/base/models/component-model.ts`。

```ts
/**
 * 组件配置选项
 */
export type ComponentOptions = {
    /**
     * 组件名称；
     * - 确保组件已注册，否则会加载不出来
     */
    name: string;
    /**
     * Vue组件对象
     * - name未传入时生效
     * - 推荐外部使用 shallowRef 包裹对象，避免响应式的性能问题
     */
    component: Component;
    /**
     * 组件js文件url地址
     * - 支持#号锚点钻取
     * - name、component未传入时生效
     */
    url: string;
};
```

## TabsHandle

`src/container/models/tabs-model.ts`。

```ts
/**
 * Tab 标签页组件的操作句柄
 */
export type TabsHandle = {
    /**
     * 激活指定的标签
     * - 若当前标签钩子函数阻止激活，将失效
     * @param position 标签页id或索引
     * @returns 是否激活成功
     */
    active: (position: string | number) => Promise<boolean>;
    /**
     * 激活下一个标签
     * - 若当前标签钩子函数阻止激活，将失效
     * @returns 是否激活成功
     */
    next: () => Promise<boolean>;
    /**
     * 激活上一个标签
     * - 若当前标签钩子函数阻止激活，将失效
     * @returns 是否激活成功
     */
    prev: () => Promise<boolean>;
};
```

## TabsItemHandle

`src/container/models/tabs-model.ts`。
- 挂载给标签项的内容组件、插槽中的一些方法、属性

```ts
/**
 * Tab 标签页组件标签项的操作句柄
 */
export type TabsItemHandle = {
    /**
     * 监听：离开激标签页之前
     * - 要切换到其他标签页时，会触发该钩子函数
     * @param fn 钩子函数，若返回false或者异步false，则不会切换到其他页签
     * @returns 作用域，可以根据需要销毁，则注销钩子函数
     */
    onBeforeLeave: (fn: () => HookFunctionReturn) => IScope;
};
```

# 示例

```vue
<template>
    <Tabs style="flex: 1;" :position="'top'" :tabs="tabs" @ready="handle => tabsHandle = handle">
        <template #tab1="{ title }">
            插槽内容：{{ title }}
        </template>
    </Tabs>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Tabs } = components;
const tabs = [
    { id: "tab1", name: "标签一", content: "tab1", props: { title: "第一个" } },
    { id: "tab2", name: "标签二", content: { name: "MyWidget" } }
];
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/tabs-test.vue`

# 注意事项与常见错误

- `click` 事件只表示点击行为，不代表切换成功；需要感知切换完成应监听 `active` / `change` 或等待 [TabsHandle](#tabshandle) 的 `active()` 返回的 `Promise<boolean>`。
- `content` 为字符串时按插槽名匹配，不会当作组件名加载；`content` 为对象时走 `Dynamic` 的 `name` / `component` / `url` 加载逻辑。
- 隐藏标签栏（`hideHeader: true`）时须通过 `ready` 句柄的 `active` / `next` / `prev` 切换，否则用户无法交互切换。
