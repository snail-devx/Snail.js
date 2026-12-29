# 组件

## Elastic 组件

> 分类：container · 导出：`components.Elastic` · 源码：`src/container/elastic.vue` · 属性定义：`src/container/models/elastic-model.ts`（`ElasticOptions`）

### 说明

**核心用途**：弹性滚动容器，根据内容变化自动出现滚动条，并支持移动端橡皮筋效果、上拉加载更多与下拉刷新。

**解决什么问题**：把滚动检测、触摸弹性与插件扩展拆开——`Elastic` 负责主内容区渲染与 `ready` 事件，滚动逻辑下沉到私有组件 `ElasticObserver`，避免实时滚动状态更新导致主内容区反复重绘；滚动条、边缘填充、上拉下拉等能力通过 `#plugin` 插槽句柄交给 `ElasticBar`、`ElasticPadding`、`ElasticUpdown` 三个配套插件实现，这几个插件不是独立组件，须放在 `Elastic` 的 `#plugin` 插槽内使用（见 [辅助组件](#辅助组件) 章节）。

### 属性

`defineProps<ElasticOptions>()`；`ElasticOptions = ElasticBaseOptions & { ... }`（`src/container/models/elastic-model.ts`；基础类型钻取自 `snail.view` 的 `src/models/elastic-model.ts` 与 `src/models/observer-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `preventDefault?` | `boolean` | — | 触摸事件触发时阻止默认事件，可阻止滚动容器内连带页面滚动（来自 `TouchOptions`）。 |
| `elastic` | `"x" \| "y" \| "both"` | — | 弹性效果启用方向：`x` 仅水平、`y` 仅垂直、`both` 双向。 |
| `distance?` | `number` | `200` | 到顶 / 到底后还能继续滚动的距离（来自 `ElasticBaseOptions`）。 |
| `factor?` | `number` | `0.8` | 弹性因子，取值 `0.1~1`，值越大弹性越小、移动距离越短。 |
| `dock?` | `ElasticDockOptions` | — | 滚动结束后的停靠位置，可分别设置 `left` / `right` / `top` / `bottom`：`0` 贴合容器、正数留白、负数遮住；无特殊需求不建议传入。 |
| `bar` | `boolean` | — | 弹性视图滚动时是否显示滚动条 |
| `main?` | `HeightStyle & WidthStyle` | — | 主内容区域配置<br>- 可指定高度、宽度样式<br>- 如在进行面包屑导航时，需要显式指定 width：max-content ，否则main宽度最大只能是100% |

**`ElasticHandle`（`ready` 事件参数，来自 `snail.view` 的 `IElasticManager`）**：`scrollTo(x, y)` 滚动到指定位置、`scrollIntoView(el)` 将子元素滚动到视图内、`dock(options?)` 重置停靠配置（不传则取消 dock 控制，用于下拉刷新 / 上拉加载二次控制）、`refresh()` 重新计算位置避免漂移。

配套插件 `ElasticPadding` / `ElasticUpdown` 的属性与事件见 [辅助组件](#辅助组件)。

### 事件

`defineEmits<ReadyEvents<ElasticHandle>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle?: ElasticHandle]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |

`ElasticUpdown` 的事件与句柄见 [辅助组件](#辅助组件)。

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | — | 主内容区域。 |
| `plugin` | [`ElasticSlotHandle`](#elasticslothandle) | 插件插槽，绑定 `elastic`、`target`、`detail`、`dock`、`refresh`、`scrollTo`；用于放置 `ElasticBar`、`ElasticPadding`、`ElasticUpdown`。 |

### DOM 与类路径

根元素为 `.snail-elastic`，无状态类或端别类；`main-area` 与 `#plugin` 渲染出的节点均为其直接子元素（私有组件 `ElasticObserver` 与三个插件都是无包裹的片段），插件样式挂载在 `.snail-elastic` 下。各路径如下：

- 根容器：`.snail-elastic`（可由 `class` / `$attrs.class` 追加自定义类）。
- 主内容区域：`.snail-elastic > div.main-area`，始终渲染并承载 `default` 插槽；`main` 的宽高由 `css.buildStyle` 写成行内样式，不输出类名。
- 滚动条插件 `ElasticBar`（见 [ElasticBar](#elasticbar)）：`.snail-elastic > div.x-bar`（`elastic` 为 `both` / `x` 时渲染）、`.snail-elastic > div.y-bar`（`elastic` 为 `both` / `y` 时渲染）；`bar` 为 `true` 时 `Elastic` 会默认挂载 `ElasticBar`，若 `#plugin` 中再放一个会重复输出这些节点；滚动条尺寸与位置由行内样式写入，滚动结束后延迟 400ms 附加行内 `opacity: 0`。
- 填充插件 `ElasticPadding`（见 [ElasticPadding](#elasticpadding)）：`.snail-elastic > div.padding.left`、`.snail-elastic > div.padding.right`、`.snail-elastic > div.padding.top`、`.snail-elastic > div.padding.bottom`，分别仅在 `left` / `right` / `top` / `bottom` 属性非空时渲染，尺寸与 `background` 为行内样式。
- 上拉下拉插件 `ElasticUpdown`（见 [ElasticUpdown](#elasticupdown)）：`.snail-elastic > div.down-refresh`（`down: true` 且下拉状态存在时渲染）、`.snail-elastic > div.up-more`（`up: true` 且上拉状态存在时渲染，`bottom` 为行内定位）；两者内部的加载图标带 `.circle-infinite`，提示文案在 `span` 中；下拉 / 上拉状态不写成类名。
- 自定义类锚点：`class` / `$attrs.class` 作用于 `.snail-elastic`；三个插件只提供上述固定类名，无自定义类属性。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 辅助组件

三个插件均从 `components` 导出，但不是独立组件，须放在 `Elastic` 的 `#plugin` 插槽中并通过 `:="handle"` 整体绑定插槽句柄（`elastic`、`target`、`detail?`、`dock`、`refresh`、`scrollTo`），单独使用无法获取滚动状态。

## ElasticBar

> 导出：`components.ElasticBar` · 源码：`src/container/components/elastic-bar.vue` · 属性定义：[`ElasticSlotHandle`](#elasticslothandle)（`src/container/models/elastic-model.ts`）

`Elastic` 的滚动条扩展插件，在容器拖拽时实时渲染横向 / 纵向滚动条。把滚动条 UI 从 `Elastic` 主体解耦，样式挂载到 `.snail-elastic` 下；无自定义事件、无插槽。

- **方向约束**：`elastic` 为 `both` / `x` 时渲染 `.x-bar`，`both` / `y` 时渲染 `.y-bar`；是否显示还取决于 `Elastic` 的 `bar` 配置，而非 `ElasticBar` 自身属性。

## ElasticPadding

> 导出：`components.ElasticPadding` · 源码：`src/container/components/elastic-padding.vue` · 属性定义：`ElasticPaddingOptions`（`src/container/models/elastic-model.ts`）

`Elastic` 的填充插件，在上下左右四边渲染静态盖板以模拟固定内边距。普通 padding 会随滚动内容位移，盖板遮住 `main-area` 边缘可实现不随内容移动的留白；无自定义事件、无插槽。

**属性**（`ElasticPaddingOptions`，`src/container/models/elastic-model.ts`；填充尺寸将遮盖住 `main-area` 区域）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `background?` | `string` | 盖板背景色<br>- 不设置则默认和Elastic组件背景色保持一致 |
| `left?` | `string` | 左侧内边距宽度 |
| `right?` | `string` | 右侧内边距宽度 |
| `top?` | `string` | 顶部内边距高度 |
| `bottom?` | `string` | 底部内边距高度 |

- **约束**：填充尺寸会遮盖 `main-area` 边缘，因此 `Elastic` 必须配合 `dock` 配置，否则靠近边框的内容会被遮住显示不出来；盖板背景色与容器不一致时需显式传 `background`。

## ElasticUpdown

> 导出：`components.ElasticUpdown` · 源码：`src/container/components/elastic-updown.vue` · 属性定义：`ElasticUpdownOptions & ElasticSlotHandle`（`src/container/models/elastic-model.ts`）

`Elastic` 的上拉加载、下拉刷新插件，统一封装下拉箭头、释放提示、loading 圆圈与触发时机；无插槽。

**属性**（`ElasticUpdownOptions & ElasticSlotHandle`，`src/container/models/elastic-model.ts`；`ElasticSlotHandle` 成员见 [ElasticSlotHandle](#elasticslothandle)）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `up?` | `boolean` | 是否启用【上拉加载】功能<br>- {@link ElasticOptions.elastic}  为 `y/both`时生效<br>- 满足上拉加载条件后，触发`more`事件，处理完成后调用resolve函数，通知完成加载数据操作 |
| `down?` | `boolean` | 是否启用【下拉刷新】功能<br>- {@link ElasticOptions.elastic} 为 `y/both`时生效<br>- 满足下拉刷新条件后，触发`refresh`事件，处理完成后调用resolve函数，通知完成刷新数据操作 |

**事件**（`ElasticUpdownEvents`，`scope` 参数需在回调中销毁）：

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `refresh` | `[scope: IScope]` | 下拉刷新事件<br>`@param scope` 刷新完成后，销毁此作用域，取消刷新效果 |
| `more` | `[scope: IScope]` | 上拉加载更多事件<br>`@param scope` 加载完成后，销毁此作用域，取消加载效果 |

**`ready` 句柄**（`ElasticUpdownHandle`）：

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `show` | `(mode: "refresh" \| "more", message?: string) => void` | 显示上拉加载和下拉刷新效果<br>`@param mode` 模式：具体显示下拉刷新还是上拉加载<br>`@param message` refresh 模式时生效（可制定刷新提示语，不传入则使用默认的) |
| `clear` | `() => void` | 清理上拉加载和下拉刷新状态 |

- **约束**：`Elastic` 必须在 `y` 轴启用弹性（`elastic: "y" | "both"`）且配置 `dock`（常见 `top: 40`、`bottom: 40`），否则插件无法正常使用。

# 类型定义

## ElasticSlotHandle

`src/container/models/elastic-model.ts`；插槽句柄类型。

```ts
/**
 * 弹性组件的插槽句柄
 */
export type ElasticSlotHandle = {
    /**
     * 弹性配置
     */
    elastic: ElasticBaseOptions["elastic"];
    /**
     * 要进行弹性滚动的目标dom元素
     */
    target: HTMLDivElement;
    /**
     * 弹性滚动的详情
     * - 可监听此对象变化实时获取滚动状态
     */
    detail: ElasticDetail;
};
```

# 示例

```vue
<template>
    <Elastic :elastic="'both'" :bar="true" :dock="{ top: 40, bottom: 40 }" @ready="onReady">
        <div>滚动内容</div>
        <template #plugin="handle">
            <ElasticBar :="handle" />
            <ElasticPadding top="10px" bottom="10px" />
            <ElasticUpdown :="handle" up :down="true" @refresh="onRefresh" @more="onMore" />
        </template>
    </Elastic>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Elastic, ElasticBar, ElasticPadding, ElasticUpdown } = components;
function onReady(handle?: { refresh(): void }) { /* 就绪后可调用句柄方法 */ }
function onRefresh(scope: { destroy(): void }) { /* 请求完成后 scope.destroy() */ }
function onMore(scope: { destroy(): void }) { /* 请求完成后 scope.destroy() */ }
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/elastic-test.vue`

# 注意事项与常见错误

- 三个配套插件必须在 `Elastic` 的 `#plugin` 插槽内使用并整体绑定插槽句柄（`:="handle"`），不要当作独立组件单独渲染。
- `bar` 仅表示是否显示滚动条，实际滚动条渲染由 `#plugin` 中的 `ElasticBar` 完成；同理上拉下拉需要 `ElasticUpdown`。
- 使用 `ElasticUpdown` 时 `elastic` 必须包含 `y`（`y` 或 `both`），且需配置 `dock`（`top: 40`、`bottom: 40`），否则无法正常使用；`refresh` / `more` 回调中的 `scope` 必须在数据加载完成后调用 `destroy()`。
- `ElasticPadding` 覆盖 `main-area` 边缘实现内边距效果，此时 `main-area` 需配合 `dock` 配置，否则靠近边框的内容会被遮住显示不出来。
