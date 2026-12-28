# 组件

## Tree 组件

> 分类：control · 导出：`components.Tree` · 源码：`src/control/tree.vue` · 属性定义：`src/control/models/tree-model.ts`（`TreeOptions`）

### 说明

**核心用途**：树形结构展示，支持本地节点搜索与自定义节点插槽渲染。

**解决什么问题**：把树节点的层级缩进、折叠展开、搜索过滤与路径补丁逻辑（`tree-base.ts` 中的 `ITreeBaseContext` / `TreeSearchResult`）统一封装；搜索仅匹配节点 `.text` 且不区分大小写，命中子节点时自动补显示父级路径，避免命中节点不可见；默认插槽可自定义单个树节点渲染。

### 属性

`defineProps<TreeOptions<any>>()`；`TreeOptions<T>`（`src/control/models/tree-model.ts`；节点基础类型钻取自 `src/control/models/tree-base.ts`）。

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `nodes` | [`TreeNodeModel<T>[]`](#treenodemodel) | — | 树节点 集合 |
| `search?` | `SearchOptions` | — | 树节点搜索配置<br>- 不配置则不启用【搜索】功能 |
| `nodeOptions?` | [`TreeNodeRenderOptions`](#treenoderenderoptions) | — | 树节点的配置选项 |

`search` 的 `SearchOptions` 见 [Search 组件文档](../base/search.md#属性)。

### 事件

`defineEmits<TreeEvents<any>>()`。

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `click` | `[node: TreeNodeModel<T>, parents?: TreeNodeModel<T>[]]` | 树节点 点击事件<br>`@param node` 点击的树节点<br>`@param parents` node的父节点路径，从【顶级父节点】->【直属父节点】 |
| `searched` | `[text: string]` | 搜索完成后<br>`@param text` 搜索文本 |

### 插槽

| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `default` | [`TreeNodeSlotOptions<Node>`](#treenodeslotoptions) | 自定义单个树节点渲染；参数含 `node`、`parent?`、`level`、`click()` 点击节点、`toggle()` 切换子节点折叠状态。 |

# 类型定义

## TreeNodeModel

`src/control/models/tree-model.ts`；`nodes` 属性与 `click` 事件共用的树节点数据结构，`TreeNodeModel<T> = TreeNode<T, TreeNodeExtend>`（`TreeNode` / `TreeNodeExtend` 钻取自 `src/control/models/tree-base.ts`，已展开合并）。
- 简化外部使用 树节点 时需要频繁写 `TreeNode<T, TreeNodeExtend>`
- 避免和 Vue 组件 "tree-node.vue" 命名重复
- 推荐使用时，将此对象做响应式，否则 `.hidden` 等更新时，无法实时反应到树上

```ts
/**
 * 树节点数据结构
 */
export type TreeNodeModel<T> = TreeNode<T, TreeNodeExtend> {
    /**
     * 展示文本
     */
    text: string;
    /**
     * 附带数据
     */
    data?: T;
    /**
     * 子选择项 数据源
     */
    children?: TreeNodeModel<T>[];
    /**
     * 节点Id，确保唯一
     * - 不传入则内部自动 newId()
     */
    id?: string;
    /**
     * 是否可点击
     * - true 此节点可点击，点击时触发 click 事件
     * - false 此节点不可点击
     */
    clickable?: boolean;
    /**
     * 是否可搜索
     * - 为true时，此节点可搜索
     */
    searchable?: boolean;
    /**
     * 是否隐藏
     * - true 隐藏 节点 和 子节点
     * - 隐藏组件，不参与点击、搜索等
     */
    hidden?: boolean;
    /**
     * 是否固定
     * - true 固定 节点；则节点不参与 搜索、移动等动态操作
     */
    fixed?: boolean;
};
```

## TreeNodeRenderOptions

`src/control/models/tree-model.ts`；`TreeOptions.nodeOptions` 的类型。

```ts
/**
 * 树节点 渲染配置选项
 */
export type TreeNodeRenderOptions = {
    /**
     * 节点展开层级
     * - 不传入则默认展开所有
     * - 否则展开传入的层级；从2开始；第一级始终展开；如2则1、2层级展开
     */
    expandLevel: number;
    /**
     * 是否禁用【折叠】子节点操作
     * - true 时禁用 折叠操作
     */
    foldDisabled: boolean;
    /**
     * 重写树节点
     * - true 时，插槽作为完整树节点对象；
     * - false 时，插槽仅作为扩展元素，如自定义操作等
     */
    rewrite: boolean;
};
```

## TreeNodeSlotOptions

`src/control/models/tree-model.ts`；`default` 插槽参数类型。

```ts
/**
 * 树节点 插槽配置选项
 */
export type TreeNodeSlotOptions<Node> = {
    /**
     * 当前节点
     */
    node: Node;
    /**
     * 父节点
     */
    parent: Node;
    /**
     * 所处层级
     */
    level: number;
    /**
     * 点击节点
     */
    click: () => void;
    /**
     * 切换【子节点】折叠窗台
     */
    toggle: () => void;
};
```

# 示例

```vue
<template>
    <Tree style="width: 100%;height: 100%;" :nodes="nodes" :search="{ placeholder: '搜索节点' }"
        @click="onNodeClick">
        <template #default="{ node, toggle }">
            <div @click.stop="toggle()">{{ node.text }}</div>
        </template>
    </Tree>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Tree } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/control/tree-test.vue`

# 注意事项与常见错误

- 源码注释推荐将节点数据对象做成响应式，否则 `.hidden` 等属性更新时无法实时反映到树上。
- 搜索仅本地匹配节点 `.text`（不区分大小写），且需节点 `searchable` 允许；`hidden: true` 的节点及其子节点不参与点击与搜索。
- `nodeOptions.rewrite` 决定默认插槽是「完全重写节点」还是「在默认节点上追加扩展元素」，写自定义节点前先确认该值。
