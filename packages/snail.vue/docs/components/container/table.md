# 组件

Table 系列包含三个组件，按两条线组织：

- **基础骨架**：`Table` 使用原生 `<table>` 渲染，负责列宽计算、表头与滚动骨架，不管理数据行。
- **桌面线**：`DataTable` 对 `Table` 再次封装，补充数据加载、行操作、选择模式与排序状态管理能力。
- **移动线**：`ElasticTable` 基于 `Elastic` 容器封装（不继承 `Table`），同样提供数据加载、选择、增删行与句柄能力，面向移动端触摸滚动。

## Table 组件

> 分类：container · 导出：`components.Table` · 源码：`src/container/table.vue` · 属性定义：`src/container/models/table-model.ts`（`TableOptions`）

### 说明

**核心用途**：基础表格组件，使用原生 `<table>` 渲染，外部传入列配置后自动管理列宽并生成表头；行内容由插槽自定义。

**解决什么问题**：把列宽计算、表头渲染、滚动触底与空数据提示收敛为统一骨架；本组件只负责结构性渲染，不管理数据行。

### 属性

`defineProps<TableOptions<any>>()`；`TableOptions<T> = { ... } & Pick<ScrollBaseOptions, "barSize">`（`src/container/models/table-model.ts`；`ScrollBaseOptions` 钻取自 `snail.view` 的 `src/models/scroll-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | [`TableColumnOptions<T>[]`](#tablecolumnoptions) | — | 列配置选项<br>- 索引序号列不用配置 |
| `display?` | `"default" \| "simple"` | `"default"` | 表格显示模式<br>- default    默认模式，会自动加上行下划线和一些阴影效果<br>- simple     简单模式，不显示行下划线和阴影效果，纯净的表格渲染 |
| `index?` | `boolean` | — | 是否启用【索引序号列】<br>- 为true时，计算宽度会排除序号列的60px宽度<br>- 序号列仍然由外部自己渲染，这里只是为了计算宽度时使用 |
| `border?` | `boolean` | — | 是否启用边框<br>- 为true时，每列都显示边框， |
| `header?` | [`TableRowOptions`](#tablerowoptions) | — | 表头配置<br>- 固定到表格头部的一行区域，用于展示表头信息<br>- 约束行高、背景边框等<br>- 不配置则走默认配置 |
| `main?` | [`TableRowOptions`](#tablerowoptions) | — | 主内容区域配置选项<br>- 约束行高，边框等<br>- 不配置则走默认配置 |
| `footer?` | [`TableRowOptions`](#tablerowoptions) | — | 表格尾部区域配置选项<br>- 固定到表格底部的一行区域，用于展示统计汇总信息<br>- 约束行高、背景色边框等<br>- 不配置则不显示 |
| `emptyMessage?` | `string` | — | 空数据时，显示的提示信息<br>- 非空时，不进行数据行渲染<br>- 为空则不显示，进行数据行渲染<br>`@remark` 这是一个辅助代码，减少外部使用Table组件时【为空】提示的样板代码 |
| `barSize?` | `"normal" \| "small" \| "mini" \| "none"` | `"small"` | 滚动条尺寸，来自 `snail.view` 的 `ScrollBaseOptions`；表格固定使用 `bar: "both"`。 |

### 事件

`defineEmits<TableEvents>()`；`TableEvents = ReadyEvents<void> & Pick<ScrollEvents, "bottom">`，实际只触发 `bottom`（`table.vue` 未触发 `ready` 事件，也不提供操作句柄；需要数据加载与句柄请使用 `DataTable`）。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `bottom` | `[]` | 滚动到底部时触发，来自 `Pick<ScrollEvents, "bottom">`。 |

### 插槽

插槽内容从 `<tr>` 标签开始渲染：

| 插槽 | 说明 |
| --- | --- |
| `header` | 表头行渲染，插槽内容从 `<tr>` 开始（外部自行渲染 `<tr>` / `<td>`）；未提供时按 `columns` 生成默认表头。 |
| `main` | 表格主体行渲染；未提供时提示无 `main` 插槽。 |
| `default` | `main` 未提供时的回退插槽。 |
| `footer` | 表格底部行渲染；未提供时提示无 `footer` 插槽。 |

### DOM 与类路径

根元素由 [Scroll](./scroll.md) 输出，本组件在根上附加 `.snail-table`、`border` / `display` 对应类与 `useStyle()` 生成的 `userspace-<n>` 命名空间类（承载列宽样式）；Scroll 自身输出的根类与根样式此处忽略。组件不管理数据行，行内容由插槽直接写入 `<tbody>`。各路径如下：

- 根容器：`.snail-table`；`border: true` 追加 `.start-border`，`display: "simple"` 追加 `.simple`，并附加 `userspace-<n>`。
- 直接子元素：`.snail-table > div.snail-empty`（`columns` 为空时），或 `.snail-table > table`（`columns` 非空，`index: true` 时追加 `.start-index`）与 `.snail-table > div.column-assist > span`（列宽辅助元素）。
- 表格结构：`.snail-table > table > tbody`（`emptyMessage` 非空时含 `> tr.empty-message > td > .snail-empty`，否则由 `main` / `default` 插槽渲染行或占位行）、`.snail-table > table > thead > tr`（`header` 插槽或默认 `<td><span>`）、`.snail-table > table > tfoot > tr`（仅配置 `footer` 时渲染）。
- 自定义类锚点：`class` / `$attrs.class` 作用于根元素 `.snail-table`；`userspace-<n>` 对应 `table>*>tr>td:nth-child(n)` 列宽样式。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

## DataTable 组件

> 分类：container · 导出：`components.DataTable` · 源码：`src/container/data-table.vue` · 属性定义：`src/container/models/table-model.ts`（`DataTableOptions`）

### 说明

**核心用途**：桌面端数据表，在 `Table` 基础上提供数据加载、滚动触底加载更多、行选择、行拖拽排序、列排序与数据操作句柄。

**解决什么问题**：统一「数据加载 + 行操作 + 选择模式 + 排序状态」的完整数据管理能力，外部通过 `load` 回调供给数据、通过插槽自定义行渲染，通过 `ready` 句柄完成增删查改与选择控制；仅支持桌面客户端渲染，移动端请使用 `ElasticTable`。

### 属性

`defineProps<DataTableOptions<any>>()`；`DataTableOptions<T> = DataTableBaseOptions<T> & { ... } & Pick<ScrollBaseOptions, "barSize">`（`src/container/models/table-model.ts`；`ScrollBaseOptions` 钻取自 `snail.view` 的 `src/models/scroll-model.ts`）

**基础配置（`DataTableBaseOptions<T>`）**：

| 属性            | 类型                                                | 默认值                          | 说明                                                                                                                                                                                             |
| ----------------- | ----------------------------------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns` | [`DataTableColumnOptions<T>[]`](#datatablecolumnoptions) | — | 列配置选项<br>- 索引序号列不用配置 |
| `load` | `(type: DataTableLoadType) => DataTableRow<T>[] \| Promise<DataTableRow<T>[]>` | — | 加载数据的接口<br>- 组件决定加载数据时，调用此方法完成数据加载<br>`@param type` 加载触发类型，外部可根据类型做特定区分处理<br>`@returns` 数据行数组，支持异步返回 |
| `page?` | `number` | `30` | 页大小：每页数据条数<br>- 判断是否需要触发加载更多数据<br>- 不配置则默认30 |
| `more?` | `boolean` | `false` | 是否启用【加载更多】功能<br>- 为true时，滚动到底部时，触发加载更多数据<br>- 默认为false<br>`@remark` 桌面端为滚动条滚动到底部，移动端为上拉滚动到底部 |
| `motion?` | `MotionOptions["effect"]` | 无动画 | 动效配置<br>- 在添加、删除等操作数据行时起作用<br>- 可访问 {@link MOTION}使用内置动画效果<br>- 默认无动画 |
| `canSelect?` | `(action: string, row: DataTableRow<T>) => boolean` | 所有行可选 | 判断行是否能够选择<br>- 在进入选择模式时，调用此方法判断行是否可被选择<br>- 若此方法为undefined,则表示所有行都可选<br>`@param action` 是什么动作进入的选择模式，如打印、分享、删除等动作<br>`@param row` 行数据<br>`@param rowIndex` 行索引<br>`@returns` 为true是表示可被选择，否则不可选择（如无权限） |
| `emptyMessage?` | `string` | `"暂无数据"` | 空数据时，显示的提示信息<br>- 不配置则默认：暂无数据 |

**表格外观与扩展配置**：

| 属性          | 类型                                            | 默认值   | 说明                                                                                                                            |
| --------------- | ------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `index?` | `boolean` | — | 是否启用[索引序号列]<br>- true时启用,强制固定在左侧<br>- 只有启用了序号列,才能启用行选择,否则无法选择 |
| `border?` | `boolean` | — | 是否启用边框<br>- 为true时，每列都显示边框， |
| `header?` | [`DataTableRowOptions`](#datatablerowoptions) | — | 头部行区域配置选项<br>- 固定到头部的一行区域，用于展示表头信息<br>- 约束行高、背景边框等<br>- 不配置则走默认配置 |
| `main?` | `DataTableRowOptions & DataTableRowDragOptions` | — | 主内容数据行区域配置选项<br>- 约束行高，边框等<br>- 约束行拖拽配置<br>- 不配置则走默认配置 |
| `footer?` | [`DataTableRowOptions`](#datatablerowoptions) | — | 尾部行配置选项<br>- 固定到底部的一行区域，用于展示统计汇总信息<br>- 约束行高、背景色边框等<br>- 不配置则不显示 |
| `columnSort?` | `"none" \| "single" \| "multiple"` | `"none"` | 列排序：点击表头列时，切换升序、降序<br>- none:【默认值】不支持列排序<br>- single:单列排序，仅保留一列的排序状态<br>- multiple:多列排序，可保留多列的排序状态 |
| `barSize?` | `"normal" \| "small" \| "mini" \| "none"` | `"small"` | 滚动条尺寸（钻取自 `snail.view` 的 `ScrollBaseOptions`）<br>- normal：常规，10px<br>- small：【默认值】小尺寸，宽度 6px<br>- mini：迷你尺寸，宽度 4px<br>- none：无，不显示滚动条，但仍然能够滚动 |

`load` 的触发类型见 [DataTableLoadType](#datatableloadtype)，`main` 的拖拽配置类型见 [DataTableRowDragOptions](#datatablerowdragoptions)，数据行结构见 [DataTableRow](#datatablerow)，`ready` 事件操作句柄见 [DataTableHandle](#datatablehandle)。

### 事件

`defineEmits<DataTableEvents>()`。

| 事件     | 参数                                                           | 说明                           |
| ---------- | ---------------------------------------------------------------- | -------------------------------- |
| `ready` | `[handle: DataTableHandle<any>]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |
| `row` | `[row: DataTableRow<any>]` | 数据行点击事件<br>`@param row` 行数据 |
| `move` | `[row: DataTableRow<any>, oldIndex: number, newIndex: number]` | 数据行移动了<br>- 拖拽调整行位置时触发<br>`@param row` 行数据<br>`@param oldIndex` 原始索引<br>`@param newIndex` 新索引 |
| `select` | `[result: Readonly<DataTableSelectResult>]` | 选择模式下选择数据时<br>`@param result` 选择结果<br>结果结构见 [DataTableSelectResult](#datatableselectresult) |

### 插槽

**三个插槽都位于组件已渲染的 `<tr>` 内部，外部必须自己渲染 `<td>` 元素**（按 `columns` 逐列输出），不要在插槽内再包裹 `<tr>` 或 `<table>`；启用 `index: true` 时序号列 `<td class="index">` 由组件在插槽之前自动渲染，插槽只负责 `columns` 对应的单元格。

| 插槽              | 参数                    | 说明                                                                                                                                                                                    |
| ------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `header`          | `{ columns }`           | 自定义表头单元格，需自行渲染 `<td>`；未提供时按 `columns` 生成默认表头 `<td>`。                                                                                                         |
| `default` / `row` | [`DataTableRowSlotProps`](#datatablerowslotprops) | 数据行单元格渲染，`default` 优先于 `row`，需自行渲染 `<td>`；参数包含 `columns`、`row`、`rowIndex` 与 `stopPropagation()`（用于行内列点击时阻止触发行点击事件，但不阻断继续向上冒泡）。 |
| `footer`          | `{ columns }`           | 自定义尾部单元格，需自行渲染 `<td>`；未提供时渲染占满 `columns.length` 的提示 `<td>`。                                                                                                  |

### DOM 与类路径

基于 [Table 组件](#table-组件) 渲染，本组件在根上附加 `.snail-data-table` 与选择模式类，表格骨架同 Table；Table / Scroll 自身输出的根类与根样式此处忽略。各路径如下：

- 根容器：`.snail-data-table`，选择模式（`selectModeRef` 非 `"none"`）追加 `.select-mode`；子区域同 Table。
- 表头：`.snail-data-table > table > thead > tr > td.index`（`index: true` 时，多选全选时其内部为 `div.row-select.on` / `.off`），其余 `<td>` 来自 `header` 插槽或默认表头。
- 数据行：`.snail-data-table > table > tbody > tr.empty-message`（已加载且无数据时）或 `.snail-data-table > table > tbody > tr.tbody-row`（聚焦时追加 `.force-row`）；行内 `td.index > div.row-select.on` / `.off` / `.disabled`（`index: true` 时），其余 `<td>` 来自 `default` / `row` 插槽。
- 底部行：`.snail-data-table > table > tfoot > tr > td.index`（`index: true` 时含统计图标）+ `footer` 插槽 `<td>`；选择模式下 `.snail-data-table.select-mode > table > tbody > tr > td.operate` 禁用交互，另有 `td.link:hover` / `td.title:hover` 样式锚点。
- 拖拽状态类：`.snail-data-table > table > tbody.sortable > tr.snail-sort-drag`、`.snail-data-table > table > tbody.sortable > tr.snail-sort-ghost`（`Sort` 启用拖拽时给 `tbody` 加 `sortable`，拖拽时给行加对应类）。
- 自定义类锚点：`class` / `$attrs.class` 作用于根元素 `.snail-data-table`；`main.dragHandle` 作为拖拽手柄类名挂在行内元素上。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

## ElasticTable 组件

> 分类：container · 导出：`components.ElasticTable` · 源码：`src/container/elastic-table.vue` · 属性定义：`src/container/models/table-model.ts`（`ElasticTableOptions`）

### 说明

**核心用途**：移动端弹性数据表，基于 `Elastic` 容器实现数据管理，支持上拉加载更多与下拉刷新。

**解决什么问题**：对标 `DataTable` 的数据加载、选择、增删行与句柄能力，但面向移动端触摸滚动场景；每行默认按列配置渲染（标题列占整行，其他列按配置宽度渲染），也可通过插槽完全自定义行与行尾内容。

### 属性

`defineProps<ElasticTableOptions<any>>()`；`ElasticTableOptions<T> = DataTableBaseOptions<T> & { refresh?: boolean }`（`src/container/models/table-model.ts`；基础配置详见 [DataTable 组件](#datatable-组件)）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `DataTableColumnOptions<T>[]` | — | 列配置，每项含 `name`、`width?`、`data?`、`sortable?`（排序仅桌面端生效，本组件不适用）。 |
| `load` | `(type: DataTableLoadType) => DataTableRow<T>[] \| Promise<DataTableRow<T>[]>` | — | 加载数据接口，`type` 为 `init` / `search` / `refresh` / `more`，支持异步返回。 |
| `page?` | `number` | `30` | 页大小，用于判断是否需要触发加载更多。 |
| `more?` | `boolean` | `false` | 是否启用加载更多；为 `true` 时上拉滚动到底部触发 `load("more")`。 |
| `motion?` | `MotionOptions["effect"]` | 无动画 | 添加、删除数据行时的动效，可访问 `MOTION` 内置效果。 |
| `canSelect?` | `(action: string, row: DataTableRow<T>) => boolean` | 所有行可选 | 进入选择模式时判断行是否可选，`action` 区分选择动作。 |
| `emptyMessage?` | `string` | `"暂无数据"` | 空数据时显示的提示信息。 |
| `refresh?` | `boolean` | `false` | 是否启动【刷新数据】功能<br>- 为true时，下拉滚动到顶部时，触发刷新数据<br>- 默认为false |

> 与 `DataTableOptions` 不同，`ElasticTableOptions` **不包含** `index`、`border`、`header`、`main`、`footer`、`columnSort`、`barSize` 属性。

### 事件

`defineEmits<DataTableEvents>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle?: DataTableHandle<any>]` | 组件就绪，暴露数据加载、行 CRUD、选择模式等句柄（详见 [DataTable 组件](#datatable-组件)）。 |
| `row` | `[row: DataTableRow<any>]` | 数据行点击事件。 |
| `move` | `[row: DataTableRow<any>, oldIndex: number, newIndex: number]` | 数据行移动事件。 |
| `select` | `[result: Readonly<DataTableSelectResult>]` | 选择模式下选择结果变化事件。 |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` / `row` | `DataTableRowSlotProps` | 数据行渲染，`default` 优先于 `row`；参数含 `columns`、`row`、`rowIndex`、`stopPropagation()`。未提供时走默认模板：标题列占整行，其他列按配置宽度渲染。 |
| `row-footer` | `DataTableRowSlotProps` | 每行尾部的附加渲染区域。 |

### DOM 与类路径

根元素由 [Elastic](./elastic.md) 输出，本组件在根上附加 `.snail-elastic-table`、选择模式类与 `useStyle()` 生成的 `userspace-<n>` 命名空间类（承载列宽样式）；Elastic 自身输出的根类与根样式此处忽略。与 `Table` / `DataTable` 的 `<table>` 骨架不同，数据行按 `<div>` 渲染，`Sort` / `Motion` 均为无包裹渲染。各路径如下：

- 根容器：`.snail-elastic-table`，`useStyle()` 生成 `userspace-<n>` 命名空间类，选择模式追加 `.select-mode`。
- 主内容区域：`.snail-elastic-table > div.main-area`（始终渲染，`main` 行内样式设为 100% 宽）；直接子元素为 `.snail-empty`（已加载且无数据时）或 `div.data-row`（聚焦时追加 `.force-row`）。
- 数据行结构：`.snail-elastic-table > div.main-area > div.data-row > div.row-select.on` / `.off` / `.disabled`（`v-show` 控制选择模式显示）、`> div.row-body`（`default` / `row` 插槽或默认列渲染，其直接子元素按 `columns` 写入列宽样式）、`> div.row-footer`（提供 `row-footer` 插槽时）。
- 插件区域：`#plugin` 挂载 `ElasticUpdown`，输出 `.snail-elastic-table > div.down-refresh`（`refresh: true` 且下拉状态存在时）与 `.snail-elastic-table > div.up-more`（`more: true` 且上拉状态存在时）。
- 自定义类锚点：`class` / `$attrs.class` 作用于根元素 `.snail-elastic-table`；`userspace-<n>` 对应 `div.main-area>div.data-row>div.row-body>*:nth-child(n)` 列宽样式。

见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 类型定义

## TableColumnOptions

`src/container/models/table-model.ts`。

```ts
/**
 * 表格的列配置选项
 * @typeParam T 列附带数据的数据类型
 */
export type TableColumnOptions<T> = {
    /**
     * 列名称
     */
    name: string;
    /**
     * 列宽度
     * - 不指定则自适应
     */
    width: string;
    /**
     * 列数据
     * - 列的自定义数据，方便自定义渲染时做区分
     * - 如传入列的编码，插槽中基于此编码做区分template
     */
    data: T;
};
```

## TableRowOptions

`src/container/models/table-model.ts`；`HeightStyle` 钻取自 `snail.view`。

```ts
/**
 * 表格行的配置选项
 */
export type TableRowOptions = HeightStyle & {
    /**
     * 背景颜色
     * - 默认白色
     */
    background: string;
};
```

## DataTableLoadType

```ts
/**
 * 数据表的加载数据的类型
 * - `init` 初始化加载，组件首次加载数据
 * - `search` 搜索加载，用户触发搜索，重新加载数据
 * - `refresh` 刷新数据，重新加载数据
 * - `more` 加载更多数据
 */
export type DataTableLoadType = "init" | "search" | "refresh" | "more";
```

`src/container/models/table-model.ts`；`load` 回调的触发类型。

## DataTableColumnOptions

`src/container/models/table-model.ts`；`columns` 属性的项类型，继承 [TableColumnOptions](#tablecolumnoptions) 并已展开其成员。

```ts
/**
 * 数据表列配置选项
 * @typeParam T 列附带数据的数据类型
 */
export type DataTableColumnOptions<T> = TableColumnOptions<T> & {
    /**
     * 列名称
     */
    name: string;
    /**
     * 列宽度
     * - 不指定则自适应
     */
    width?: string;
    /**
     * 列数据
     * - 列的自定义数据，方便自定义渲染时做区分
     * - 如传入列的编码，插槽中基于此编码做区分template
     */
    data?: T;
    /**
     * 是否支持排序
     * - 仅【桌面客户端】生效
     * - true时，此列支持切换排序（升级、降序）
     * - false时，此列不支持排序
     */
    sortable?: boolean;
};
```

## DataTableRow

`src/container/models/table-model.ts`。

```ts
/**
 * 数据表行数据
 */
export type DataTableRow<T> = {
    /**
     * 行主键Id
     * - 避免行重复加载
     */
    id: string;
    /**
     * 行附带数据
     * - 可基于此数据进行渲染配置
     */
    data: T;
};
```

## DataTableRowOptions

`src/container/models/table-model.ts`；`header` / `main` / `footer` 属性的类型，继承 [TableRowOptions](#tablerowoptions) 并已展开其成员（`HeightStyle` 钻取自 `snail.view`）。

```ts
/**
 * 数据表行的配置选项
 */
export type DataTableRowOptions = TableRowOptions & {
    /**
     * 高度
     */
    height?: string;
    /**
     * 最小高度
     */
    minHeight?: string;
    /**
     * 最大高度
     */
    maxHeight?: string;
    /**
     * 背景颜色
     * - 默认白色
     */
    background?: string;
};
```

## DataTableRowDragOptions

`src/container/models/table-model.ts`。

```ts
/**
 * 数据表行的拖拽配置
 */
export type DataTableRowDragOptions = {
    /**
     * 是否可拖拽
     * - true时，可拖拽调整行位置
     * - false时，不支持调整行位置
     */
    draggable: boolean;
    /**
     * 拖拽时，拖拽手柄的类名
     * - 不传入则默认 整行 可拖拽
     */
    dragHandle: string;
};
```

## DataTableSelectResult

`src/container/models/table-model.ts`；`select` 事件参数。

```ts
/**
 * 数据表的选择结果信息
 */
export type DataTableSelectResult = {
    /**
     * 是否全选
     * - 为true时，表示全选选中了
     * - 多选模式启用【全选】时有效
     */
    isSelectAll: boolean;
    /**
     * 已选中的数据Id
     * - 【全选】未选中时有效，表示选中了那些数据
     */
    selectedIds: string[] | undefined;
    /**
     * 取消选中的数据行Id
     * - 多选模式启用【全选】时有效
     * - 表示：全选后，有哪些数据行取消选中了
     */
    unSelectedIds: string[] | undefined;
};
```

## DataTableSortStatus

`src/container/models/table-model.ts`；`getSortStatus` 返回值。

```ts
/**
 * 数据表的排序状态信息
 * @typeParam T 排序列附带数据的数据类型
 */
export type DataTableSortStatus<T> = {
    /**
     * 排序状态
     * - asc 升序
     * - desc 降序
     */
    status: "asc" | "desc";
    /**
     * 要排序的列配置
     */
    column: DataTableColumnOptions<T>;
};
```

## DataTableHandle

`src/container/models/table-model.ts`；`ready` 事件参数。
- 暴露给使用方进行数据操作使用

```ts
/**
 * 数据表的操作句柄
 * @typeParam T 数据行附带数据的数据类型
 */
export type DataTableHandle<T> = {
    /**
     * 加载数据
     * - 组件准备好以后，实际调用 {@link TableOptions}.load 方法加载数据
     * - 备注：组件第一次初始化时，不用外部调用，组件内部会自动调用
     * @param type 类型，可基于此类型做特定区分处理
     * @returns 异步任务，外部可感知加载进度
     */
    loadData: (type: DataTableLoadType) => Promise<void>;
    /**
     * 遍历数据行
     * @param earch 遍历函数，传入参数（row和rowIndex）；返回值为false时终止遍历
     */
    eachRow: (earch?: (row: DataTableRow<T>, rowIndex: number) => false | any) => void;
    /**
     * 获取符合条件的所有数据行索引
     * @param predicate 断言函数，返回true时，表示符合条件；若为undefined，则返回所有数据行
     * @returns 符合条件的数据行详情数组；不存在则返回undefined
     */
    getRows: (predicate?: (row: DataTableRow<T>) => boolean) => DataTableRowDetail<T>[];
    /**
     * 获取行
     * @param position 数据行位置
     * @returns 数据行详情,包含行索引位置和行对象；不存在则返回undefined
     */
    getRow: (position: DataTableRowPosition<T>) => DataTableRowDetail<T> | undefined;
    /**
     * 聚焦数据行
     * - 将行显示到可视区域
     * - 高亮效果（如加个边框，过一会儿自动取消）
     * @param position 数据行位置
     * @returns 数据行详情; 不存在则返回undefined
     */
    forceRow: (position: DataTableRowPosition<T>) => DataTableRowDetail<T> | undefined;
    /**
     * 添加数据行
     * @param index 索引位置，为undefined时，添加到最后一行
     * @param id 行数据主键Id之
     * @param data 行附带数据
     * @param autoForce 是否自动聚焦行：为true时，执行 {@link DataTableHandle.forceRow} 方法
     * @returns 数据行详情; 不存在则返回undefined
     */
    addRow: (index: number | undefined, id: string, data?: T, autoForce?: boolean) => DataTableRowDetail<T>;
    /**
     * 刷新数据行：重新渲染对应数据行
     * @param position 数据行位置
     * @param data 行附带的数据
     * @param autoForce 是否自动聚焦行：为true时，刷新后执行 {@link DataTableHandle.forceRow} 方法聚焦行
     * @returns 数据行详情; 不存在则返回undefined
     */
    refreshRow: (position: DataTableRowPosition<T>, data?: T, autoForce?: boolean) => DataTableRowDetail<T> | undefined;
    /**
     * 移动行到指定位置
     * @param oldPosition 旧位置
     * @param newPosition 新位置
     * @param autoForce 是否自动聚焦行：为true时，添加后执行 {@link DataTableHandle.forceRow} 方法
     * @returns 数据行移动后的详情；否则返回undefined
     */
    moveRow: (oldPosition: DataTableRowPosition<T>, newPosition: DataTableRowPosition<T>, autoForce?: boolean) => DataTableRowDetail<T> | undefined;
    /**
     * 删除数据行
     * @param position 数据行位置
     * @param autoForce 是否自动聚焦行：为true时，先执行 {@link DataTableHandle.forceRow} 方法聚焦行，再删除
     * @returns 数据行详情; 不存在则返回undefined
     */
    deleteRow: (position: DataTableRowPosition<T>, autoForce?: boolean) => DataTableRowDetail<T> | undefined;
    /**
     * 清空数据行
     */
    clearRows: () => void;
    /**
     * 开启选择模式
     * - 可通过 {@link TableEvents}的 select 事件监听选择变化
     * @param mode 选择模式，单选还是多选
     * @param action 是什么动作进入的选择模式，用于判断此行是否支持选择时区分使用
     * @param ext 选择数据时的扩展配置选项
     */
    startSelectMode: (mode: "single" | "multiple", action: string, ext?: DataTableSelectExtendOptions) => void;
    /**
     * 切换行的选择
     * - 处于【选择模式】时才生效
     * - 【多选模式】下，可传undefined表示切换【全选】按钮
     * @param position 数据行详情，传undefined表示切换全选
     */
    toggleRowSelect: (position?: DataTableRowPosition<T>) => void;
    /**
     * 获取选择结果
     * - 启用选择模式时生效
     * @returns 选择结果
     */
    getSelectResult: () => DataTableSelectResult;
    /**
     * 停止选择模式
     * - 退出前，可使用 {@link TableHandle.getSelectResult}获取选择结果
     */
    stopSelectMode: () => void;
};
```

- `DataTableRowDetail` / `DataTableRowPosition` / `DataTableSelectExtendOptions` 见 `src/container/models/table-model.ts`；`getSortStatus` 的排序状态项类型见 [DataTableSortStatus](#datatablesortstatus)。

## DataTableRowSlotProps

`src/container/models/table-model.ts`；`default` / `row` 插槽参数。

```ts
/**
 * 数据表的行渲染插槽绑定属性
 */
export type DataTableRowSlotProps<Col, Row> = {
    /**
     * 当前列配置
     */
    columns: DataTableColumnOptions<Col>[];
    /**
     * 当前行数据
     * - 为undefined则表示渲染的是header和footer中的列
     */
    row: DataTableRow<Row>;
    /**
     * 当前行索引
     * - 为undefined则表示渲染的是header和footer中的列
     */
    rowIndex: number;
    /**
     * 阻止冒泡
     * - 用于行中列的点击事件响应时，避免触发行点击事件
     * - 不会阻断click事件继续往上冒泡，但会阻止触发当前行的click事件
     */
    stopPropagation: () => void;
};
```

# 示例

## Table

```vue
<template>
    <Table style="height: 200px;" :border="true" :columns="columns" :empty-message="'暂无数据'"
        @bottom="console.log('到底了')">
        <template #main>
            <tr v-for="index in 20" :key="index">
                <td v-for="col in columns" :key="col.name">
                    <span>{{ index }}:{{ col.name }}</span>
                </td>
            </tr>
        </template>
    </Table>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Table } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/table-test.vue`

## DataTable

```vue
<template>
    <DataTable style="width: 100%;height: 250px;" index :load="loadData" :columns="columns"
        :main="{ draggable: true }" :footer="{}" @row="console.log" @move="console.log" @select="console.log">
        <template #default="{ columns, row, rowIndex, stopPropagation }">
            <td v-for="(column, columnIndex) in columns" :key="columnIndex"
                @click="columnIndex === columns.length - 1 && stopPropagation()">
                {{ rowIndex }} - {{ column.name }}：{{ row?.id }} / {{ row?.data }}
            </td>
        </template>
        <template #footer="{ columns }">
            <td v-for="(column, columnIndex) in columns" :key="columnIndex">
                {{ columnIndex === 0 ? "合计" : "" }}
            </td>
        </template>
    </DataTable>
</template>
<script setup lang="ts">
import { components, DataTableColumnOptions, DataTableLoadType, DataTableRow } from "snail.vue";
const { DataTable } = components;

const columns: DataTableColumnOptions<{ name: string }>[] = [
    { name: "标题" },
    { name: "数量" },
    { name: "操作" },
];

async function loadData(type: DataTableLoadType): Promise<DataTableRow<{ name: string }>[]> {
    return [{ id: "1", data: { name: "示例" } }];
}
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/datatable-test.vue`

## ElasticTable

```vue
<template>
    <ElasticTable style="width: 100%;height: 250px;" :load="loadData" :columns="columns"
        :more="true" :refresh="true" @row="console.log" @select="console.log">
        <template #default="{ row, columns }">
            <div v-for="col in columns" :key="col.name">{{ row?.data?.[col.name] }}</div>
        </template>
    </ElasticTable>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { ElasticTable } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/elastictable-test.vue`

# 注意事项与常见错误

## Table

- `columns` 未配置或为空时，组件显示「无columns配置，无法进行表格渲染」提示，不会渲染表格内容。
- `header` / `main` / `footer` 插槽内的内容应从 `<tr>` 开始（外部自行渲染 `<tr>` / `<td>`），不要在插槽里再包一层 `<table>`。
- 提供 `emptyMessage` 后，组件会在空数据时不渲染数据行；若自行在 `main` 插槽中处理空态，不要同时传 `emptyMessage`。

## DataTable

- 仅适用于桌面客户端；移动端数据列表请使用 `ElasticTable`。
- `header`、`default` / `row`、`footer` 插槽内容必须自己渲染 `<td>`（对应 `columns`），组件只提供 `<tr>`；直接写 `<span>` 等文本节点会导致表格列错位，包裹 `<tr>` 会产生非法嵌套行。启用 `index: true` 时不要重复渲染序号列。
- 要使用行选择能力，必须先设置 `index: true`（启用索引序号列），否则无法选择。
- 拖拽排序需同时配置 `main: { draggable: true }`（可选 `dragHandle` 指定手柄类名），并监听 `move` 事件同步数据顺序。
- 列头排序需 `columnSort` 非 `"none"` 且对应列 `sortable: true`；源码注释中「后续支持固定列」尚未实现。
- 行渲染完全交给插槽，未提供 `default` / `row` 插槽时不会展示数据行内容（只显示占位提示 `<td>`）。

## ElasticTable

- 移动端场景使用本组件，桌面端请使用 `DataTable`；不要给 `ElasticTable` 传 `index` / `columnSort` / `main` 等 `DataTable` 专属属性，这些属性不在 `ElasticTableOptions` 中。
- 上拉加载需 `more: true`，下拉刷新需 `refresh: true`；二者分别触发 `load("more")` 与 `load("refresh")`。
- `columns[].sortable` 仅桌面端生效，在本组件中不会触发列排序。
- 未提供 `default` / `row` 插槽时采用默认行模板：第一列（标题列）占整行，其余列按 `width` 渲染。
