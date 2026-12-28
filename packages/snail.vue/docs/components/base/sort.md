# 组件

## Sort 组件

> 分类：base · 导出：`components.Sort` · 源码：`src/base/sort.vue` · 属性定义：`src/base/models/sort-model.ts`（`SortOptions`）

### 说明

**核心用途**：基于 Sortable.js 的拖拽排序包裹组件，将 Sortable.js 配置收敛为 Vue props，并把拖拽过程与结果以事件形式暴露。

**解决什么问题**：只开放排序所需的常用配置项，屏蔽 Sortable.js 细节；当列表元素增减时通过 `changer` 自动刷新排序面板，避免新增元素无法拖拽的问题，并支持跨组拖拽与句柄限制。

**外部依赖**：组件在 `onMounted` 中调用 `script.load<any>("sortablejs")`（`snail.core`），未随 `snail.vue` 自动打包或注册。使用方须在项目初始化阶段通过 `script.register` 提前注册 `id: "sortablejs"`：

```ts
import { script } from "snail.core";

//  排序组件
import Sortable from "./Libraries/Sortable/Sortable.min.js?url";
script.register({ id: "sortablejs", url: `${Sortable}?${VERSION_QUERY}=1.15.6` });
```

### 属性

`defineProps<SortOptions<any>>()`；`SortOptions<T>`（`src/base/models/sort-model.ts`，注释说明「整理部分 SortableJs 中的配置，部分逻辑不开放」）

| 属性            | 类型                        | 默认值               | 说明                                                                                                                                                                                           |
| ----------------- | ----------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `changer` | `T` | — | 变化器<br>- 在此元素值发生变化时，重新刷新排序面板<br>- 如在增加元素时，改变此值实现 新元素 可拖拽排序 |
| `draggable` | `string` | — | 拖动哪个元素<br>- 传入类样式选择器；如 .table-row |
| `handle?` | `string` | 同 `draggable` | 哪个元素启动拖拽<br>- 传入类样式选择器；如 .sort-handle<br>- 不传入则默认 draggable<br>- 若自定义，则传入 draggable 下的dom元素作为启动拖拽的句柄 |
| `dragClass?` | `string` | `"snail-sort-drag"` | 拖动的元素上增加的类样式<br>- 执行拖拽时随着鼠标移动元素，脱离文档流了<br>- 可自定义一些样式实现拖动元素的高度、宽度自定义等<br>- 默认：snail-sort-drag |
| `ghostClass?` | `string` | `"snail-sort-ghost"` | 幽灵元素类样式名称<br>- 拖动时在面板上占位的元素<br>- 默认：snail-sort-ghost |
| `filter?` | `string` | — | 过滤器，不需要进行拖动的元素<br>- 传入类样式选择器；如 .sort-handle<br>- 实现特定子元素不触发拖动排序功能 |
| `group?` | `string \| SortGroupOptions` | 内部生成 guid | 排序组<br>- 组相同时，可跨组拖拽排序<br>- 不传入，则内部生成guid<br>- 为 |
| `animation?` | `number` | `150` | 动画时间<br>- 单位ms；默认150ms |
| `disabled?` | `boolean` | — | 禁用排序效果<br>- 为true时，此容器内元素不能拖动，此不构建sortable实例 |
| `sortDisabled?` | `boolean` | — | 在当前容器内是否禁用拖拽排序<br>- 为true时，此容器内部不能拖拽，但可拖动到其他同名group内<br>- 初期想用sort，但作Vue组件属性时，bool类型不传值会自动默认false，和初衷不符 |

**关联类型 `SortGroupOptions`**（`src/base/models/sort-model.ts`）：

| 属性   | 类型                                               | 说明                                                                                                                                                     |
| -------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name` | `string` | 排序组名称；<br>- 不传入时自动生成 |
| `pull` | `true \| false \| "clone" \| SortGroupHook` | 定义从这个列表容器移动出去的设置<br>- true:列表容器内的列表单元可以被移出；<br>- false：列表容器内的列表单元不可以被移出；<br>- "clone"：列表单元移出，移动的为该元素的副本；<br>- function：用来进行pull的函数判断，可以进行复杂逻辑，在函数中return false/true来判断是否移出； |
| `put` | `true \| false \| string \| string[] \| SortGroupHook` | 用来定义往这个列表容器放置列表单元的的设置<br>- true:列表容器可以从其他列表容器内放入列表单元；<br>- false：与true相反；<br>- string\|string[]：代表的是group配置项里定义的name值。如['foo','bar']<br>- function：用来进行put的函数判断，可以进行复杂逻辑，在函数中return false/true来判断是否放入； |

`pull` / `put` 的函数形式见 [SortGroupHook](#sortgrouphook)。

### 事件

`defineEmits<SortEvents>()`。

| 事件     | 参数                                         | 说明                                           |
| ---------- | ---------------------------------------------- | ------------------------------------------------ |
| `start` | `[evt: SortEvent]` | 开始拖拽 |
| `move` | `[evt: SortEvent, originalEvent: SortEvent]` | 移动中 |
| `add` | `[evt: SortEvent]` | 移动到新容器时 |
| `remove` | `[evt: SortEvent]` | 从当前容器移除时 |
| `end` | `[evt: SortEvent]` | 结束拖拽 |
| `update` | `[oldIndex: number, newIndex: number]` | 元素排序顺序变化<br>`@param oldIndex` 旧位置索引值<br>`@param newIndex` 新顺序索引值 |

`SortEvent` 结构见 [SortEvent](#sortevent)。

### 插槽

- `default`：包裹需要排序的列表元素。

# 类型定义

## SortGroupHook

`src/base/models/sort-model.ts`；`SortGroupOptions.pull` / `put` 的函数形式。

```ts
/**
 * 用于 pull 和 put 中使用，返回 false 时不执行 pull、put 操作（源码注释中返回值类型标注为 `void`，实际以返回 `false` 表示拒绝）。
 * @param item 移动的元素
 * @param to 目标容器 dom 元素
 * @param from 来源容器 dom 元素
 */
export type SortGroupHook = (item: HTMLElement, to: HTMLElement, from: HTMLElement) => void;
```

## SortEvent

`src/base/models/sort-model.ts`。

```ts
/**
 * 排序事件对象
 */
export type SortEvent = {
    /**
     * 目标容器
     */
    to: HTMLElement;
    /**
     * 来源容器
     */
    from: HTMLElement;
    /**
     * 被移动的元素
     * - 在`group.pull`配置为 clone 时，此值为原始元素，复制元素放到原来位置了
     */
    item: HTMLElement;
    /**
     * 副本的元素
     * - 在`group.pull`配置为 clone 时
     */
    clone: HTMLElement;
    /**
     * 容器中的原序号
     */
    oldIndex: number | undefined;
    /**
     * 容器中的新序号
     */
    newIndex: number | undefined;
};
```

# 示例

```vue
<template>
    <Sort :changer="itemsRef.length" :draggable="'.item'"
        @update="(oldIndex, newIndex) => moveFromArray(itemsRef, oldIndex, newIndex)">
        <div class="item" v-for="(item, index) in itemsRef" style="width: 100%;height: 32px;line-height: 32px;"
            :key="item.id">
            <span v-text="index" />
            <span v-text="item.name" />
        </div>
    </Sort>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Sort } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/base-test.vue`

# 注意事项与常见错误

- 动态增删列表元素后必须更新 `changer` 的值，否则新增元素不会纳入排序面板。
- `disabled` 与 `sortDisabled` 的区别：`disabled` 完全不构建 Sortable 实例；`sortDisabled` 仍允许把元素拖出到同名 `group` 的其他容器。
- `draggable` 与 `filter` / `handle` 都使用 CSS 选择器，应确保选择器能匹配到插槽内的实际 DOM 元素。
- `update` 事件只给出索引变化，组件不负责修改数据数组，需在回调中自行调整（如 `moveFromArray`）。
- 未提前通过 `script.register({ id: "sortablejs", url })` 注册 Sortable 脚本时，`script.load("sortablejs")` 会把 `"sortablejs"` 当作 URL 加载而失败；同一 `id` 重复注册也会报错。
