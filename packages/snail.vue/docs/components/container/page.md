# 组件

Page 系列包含两个组件：

- **页面容器**：`Page` 基于 `Layout` 渲染，统一页面头部、内容区、底部按钮与滚动配置，兼容 App 打开、桌面端弹窗与嵌入模式。
- **页面壳**：`PageShell` 基于 `Page` 封装，通过 `Dynamic` 加载业务组件作为主内容，并下放 `inPageShell` / `setPage` / `onPage` 句柄，让业务组件自行决定页面配置与事件监听。

## Page 组件

> 分类：container · 导出：`components.Page` · 源码：`src/container/page.vue` · 属性定义：`src/container/models/page-model.ts`（`PageOptions`）

### 说明

**核心用途**：页面容器，兼容 App 打开、桌面端弹窗、嵌入等多种打开方式，按 `desktop` / `mobile` 模式分别配置页面区域。

**解决什么问题**：统一页面头部、内容区、底部按钮与滚动配置，避免各端重复搭建页面骨架；桌面端弹窗模式下提供默认尺寸并支持内容自适应，`mobile` 模式支持默认确定 / 取消按钮与内容滚动；`default` 插槽承载各端共享内容（如表单），`bottom` 区域支持完全自定义。

### 属性

`defineProps<PageOptions>()`；`PageOptions`（`src/container/models/page-model.ts`；基础类型钻取自 `src/base/models/base-model.ts`、`src/container/models/scroll-model.ts`）


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `desktop?` | `PageAreaOptions` | — | desktop 桌面客户端模式下的页面配置<br>- header 头部区域，有配置不禁用才显示<br>- main   内容区域，自动撑开，可配置是否要滚动条<br>- footer 底部区域，有配置不禁用才显示 |
| `mobile?` | `PageAreaOptions` | — | mobile 移动端模式下的页面配置<br>- main   内容区域，自动撑开，可配置是否要滚动条<br>- footer 底部区域，有配置不禁用才显示 |
| `loading?` | `boolean` | — | 显示loading效果<br>- 用于做一些耗时、异步操作时，显示loading提示<br>- 辅助代码，避免在布局组件内部出现滚动条后，loading效果异常<br>@deprecated 已废弃,修改会导致全局重绘，请在`ready`事件后，使用句柄 {@link PageHandle} |

**`PageAreaOptions`**（`desktop` / `mobile` 的区域配置）：


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `"page" \| "dialog"` | `"page"` | 页面类型：基于不同页面类型，进行导航、底部等区分适配<br>- page       【默认】普通页面<br>- dialog     弹窗页面 |
| `header?` | `PageHeaderOptions` | — | 头部区域，有配置不禁用才显示 |
| `main?` | `PageMainOptions` | — | 内容区域，默认自动撑开内容页面，y轴滚动 |
| `footer?` | `PageFooterOptions` | — | 底部区域，有配置不禁用才显示 |

**`PageHeaderOptions`**（`PageAreaOptions.header` 的类型，`Required<TitleOptions> & AlignOptions & DisabledOptions & { ... }`）：


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `string` | — | 标题信息<br>- 根据组件自身逻辑，渲染效果不一样<br>- - html元素的title属性：鼠标移入时的提示消息，如 Icon<br>- - 组件展示的标题文本，如 Confirm |
| `align?` | `"start" \| "center" \| "end"` | — | 内部元素对齐方式<br>- 默认值根据业务不同不一样<br>- start : 开始位置对齐，如左对齐，顶部对齐<br>- center : 居中对齐<br>- end : 结束位置对齐，如右对齐，底部对齐 |
| `disabled?` | `boolean` | — | 是否禁用；<br>- true 时，为禁用状态<br>- 根据组件自身逻辑，禁用效果不一样<br>- - 禁用时：组件不显示，如 TreeNode<br>- - 禁用时：组件不可编辑，如 Input、Switch<br>- - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、 |
| `divider?` | `boolean` | — | 是否启用分割线<br>- 启用后，则组件底部设置边框 |
| `custom?` | `boolean` | — | 是否自定义头部区域<br>- 为true时，则完全自定义头部区域，不使用默认的【返回】按钮、【关闭】按钮、标题文本 |
| `backDisabled?` | `boolean` | `false` | 禁用【返回】按钮<br>- 默认值false<br>- 仅在 {@link AppEnv} 为 移动端 环境时才有【返回按钮】 |
| `closeDisabled?` | `boolean` | `false` | 禁用【关闭】按钮<br>- 默认值false |

**`PageMainOptions`**（`PageAreaOptions.main` 的类型）：


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `scroll?` | `ScrollOptions & EventsType<ScrollEvents>` | y 轴滚动；桌面端 `small`、移动端 `mini` | 滚动视图配置<br>- 视图属性：滚动条大小、显示时机<br>- 滚动事件：滚动条显隐、滚动到顶部、底部、、、<br>- 不传入，则走默认值（滚动时机：y轴滚动；滚动条大小：桌面端small，移动端mini） |

**`PageFooterOptions`**（`PageAreaOptions.footer` 的类型，`AlignOptions & DisabledOptions & { ... }`）：


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `align?` | `"start" \| "center" \| "end"` | — | 内部元素对齐方式<br>- 默认值根据业务不同不一样<br>- start : 开始位置对齐，如左对齐，顶部对齐<br>- center : 居中对齐<br>- end : 结束位置对齐，如右对齐，底部对齐 |
| `disabled?` | `boolean` | — | 是否禁用；<br>- true 时，为禁用状态<br>- 根据组件自身逻辑，禁用效果不一样<br>- - 禁用时：组件不显示，如 TreeNode<br>- - 禁用时：组件不可编辑，如 Input、Switch<br>- - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、 |
| `divider?` | `boolean` | — | 是否启用分割线<br>- 启用后，则组件顶部设置边框 |
| `buttons?` | `PageFooterButton[]` | — | 底部操作按钮<br>- 若传入为空，或者所有按钮都禁用，则底部区域会空白 |

**`PageFooterButton`**（`PageFooterOptions.buttons` 的项类型）：


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | — | 按钮id<br>- 确保唯一；点击时事件触发使用 |
| `name` | `string` | — | 按钮名称 |
| `click?` | `() => any` | — | 按钮点击时的处理方法 |
| `type?` | `"primary" \| "default" \| "link"` | `"default"` | 按钮类型<br>- default: 【默认值】默认按钮：白色背景<br>- primary: 主按钮：蓝色背景<br>- link：链接式按钮：蓝色字体颜色，无边框 |
| `size?` | `"max" \| "middle" \| "normal" \| "small"` | `"normal"` | 按钮尺寸<br>- 默认值：normal<br>- max：120 X 40<br>- middle：90 X 32<br>- normal：54 X 28<br>- small：30 X 20 |
| `disabled?` | `boolean` | — | 是否禁用；<br>- true 时，为禁用状态<br>- 根据组件自身逻辑，禁用效果不一样<br>- - 禁用时：组件不显示，如 TreeNode<br>- - 禁用时：组件不可编辑，如 Input、Switch<br>- - 禁用时：组件核心功能不可用；如 Fold，不再可折叠；Sort，不能再拖拽排序、、、 |

### 事件

`defineEmits<PageEvents>()`。


| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `ready` | `[handle?: PageHandle]` | 组件准备好了<br>`@param handle` 组件暴露的操作句柄 |
| `close` | `[]` | 关闭事件 |
| `back` | `[]` | 页面【返回】事件 |
| `button` | `[id: string, evt: MouseEvent \| TouchEvent \| PointerEvent]` | 按钮点击事件 |

`PageHandle` 即 [LayoutHandle](./layout.md#layouthandle)，提供 `loading()` / `isLoading()`；`PageSlotHandle` 为 `{ mode }`（`Required<Pick<AppEnv, "mode">>`）。

### 插槽


| 插槽 | 参数 | 说明 |
| --- | --- | --- |
| `header` | `PageSlotHandle`（`{ mode }`） | 自定义头部区域。 |
| `desktop` / `mobile` | `{ mode }` | 与当前 `mode` 同名的插槽优先渲染，用于分端定制主内容。 |
| `default` | `{ mode }` | 未提供同名模式插槽时渲染，适合各端共享主内容。 |
| `footer` | `{ mode }` | 自定义底部区域。 |

## PageShell 组件

> 分类：container · 导出：`components.PageShell` · 源码：`src/container/page-shell.vue` · 属性定义：`src/container/models/page-model.ts`（`PageShellOptions`）

### 说明

**核心用途**：页面壳辅助组件，承载 `Page` 布局与导航 / 底部区域，并通过 `Dynamic` 加载业务组件作为主内容。

**解决什么问题**：把「页面布局、导航、底部区域」与「业务逻辑」分离——推荐通过 [usePopup](../../apis/use-popup.md) 弹窗打开 `PageShell` 并指定动态组件，`PageShell` 会向业务组件下放 `inPageShell`、`setPage`、`onPage`，让业务组件自行决定页面配置与事件监听；这样同一个业务组件可复用于不同页面壳场景，避免重复编写导航与底部样板代码。

### 属性

`defineProps<Pick<PageShellOptions, "rootClass">>()`；`Pick<PageShellOptions, "rootClass">`（`src/container/models/page-model.ts`；`PageShellOptions` 完整形态为 `ComponentOptions & ComponentBindOptions<Props, Model> & { rootClass? }`，其余 `Dynamic` 配置通过 attrs 透传）


| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rootClass?` | `CSSClassOptions["class"]`（`string \| string[]`） | — | shell的根类样式<br>- 方便业务组件针对外层shell做自定义样式处理<br>- 直接全局用class，在生成.d.ts文件时会报错，估计是把 class 当成关键字了 |
| `name` / `component` / `url` / `props` | 见 [Dynamic 组件文档](../base/dynamic.md) | — | 其他 attrs 会剔除 `class` / `style` 后整体透传给内部 `Dynamic`，用于指定要加载的业务组件。 |

下放给业务组件的操作句柄见 [PageShellHandle](#pageshellhandle)（`inPageShell` / `setPage` / `onPage`）。

### 事件

无自定义事件；`Page` 的事件通过 `onPage` 句柄由业务组件内部监听。

### 插槽

无插槽；主内容由 `Dynamic` 动态加载的业务组件提供。

# 类型定义

## PageShellHandle

`src/container/models/page-model.ts`；提供给业务组件的操作句柄。

- 下方给业务组件使用

```ts
/**
 * 页面壳 组件操作句柄
 */
export type PageShellHandle = {
    /**
     * 是否在【PageShell】中
     * - 为true时，表示当前页面组件在【PageShell】中渲染
     */
    inPageShell: boolean;
    /**
     * 设置页面布局
     * @param page
     */
    setPage: setPage(page: PageOptions);
    /**
     * 监听Page页面事件
     * @param emits
     */
    onPage: onPage(emits: EventsType<PageEvents>);
};
```

# 示例

## Page

```vue
<template>
    <Page style="width: 100%;height: 200px;border: 1px solid gray;" :desktop="{
        type: 'page',
        main: { scroll: { bar: 'y' } },
        footer: { buttons: [{ id: 'ok', name: '确定', type: 'primary' }] }
    }" @ready="handle => pageHandle = handle" @button="id => console.log(id)">
        <template #default>
            共享主内容区域
        </template>
    </Page>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Page } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/container/page-test.vue`

## PageShell

推荐通过 `usePopup` 弹窗使用：

```vue
<script setup lang="ts">
import { components, MOTION, PageShellOptions, usePopup } from "snail.vue";
import BusinessComponent from "./BusinessComponent.vue";

const { PageShell } = components;
const popup = usePopup();

function openPageShell() {
    popup.dialog<any, PageShellOptions<Record<string, any>>, string>({
        component: PageShell,
        motion: MOTION.scale,
        props: {
            rootClass: "my-shell",
            component: BusinessComponent,
        },
    });
}
</script>
```

业务组件同时接收 `PopupHandle` 与 `PageShellHandle`，通过 `setPage` / `onPage` 配置页面与监听事件，并用 `closePopup()` 关闭弹窗：

```ts
import type { PageShellHandle, PopupHandle } from "snail.vue";
const props = defineProps<PopupHandle<any> & PageShellHandle>();
if (props.inPageShell) {
    props.setPage({
        desktop: { header: { title: "业务页面" } },
        mobile: { type: "page", main: { scroll: { bar: "y" } } }
    });
    props.onPage({
        onBack: () => props.closePopup(),
        onClose: () => props.closePopup(),
        onButton: id => console.log("button", id)
    });
}
```

完整示例：`packages/snail.vue-example/src/components/container/page-test.vue`

# 注意事项与常见错误

## Page

- `Page` 基于 `Layout` 渲染，`loading` 属性已废弃；频繁切换该属性会导致整个页面重绘，应使用 `ready` 句柄控制 loading。
- 插槽优先级：先匹配与当前 `mode` 同名的 `desktop` / `mobile` 插槽，否则回退到 `default`。
- `header` 只有在配置了对应模式（`desktop` 才有 `header`）且未 `disabled` 时才显示；`custom: true` 会移除默认返回 / 关闭按钮与标题，需自行在 `header` 插槽实现。
- `footer.buttons` 未传或全部禁用时底部区域为空白，不会自动补默认按钮。

## PageShell

- `PageShell` 推荐通过 `usePopup` 弹窗使用（如 `popup.dialog({ component: PageShell, props: { component: BusinessComponent } })`），不要直接在模板中当作普通页面容器渲染。
- `PageShell` 自身只声明 `rootClass`，业务组件必须通过 `component` / `name` / `url` 之一指定（见 `Dynamic` 的加载优先级），否则 `Dynamic` 会显示加载错误。
- 传入的 `class` / `style` 应用于 `Page` 根元素，其余 attrs 全部转给 `Dynamic`；不要把业务组件的普通 props 直接写在 `<PageShell>` 上，应放在 `props` 对象中。
- 业务组件应 `defineProps<PopupHandle<any> & PageShellHandle>()`，通过 `inPageShell` 判断后调用 `setPage` / `onPage`，用 `closePopup()` 关闭弹窗；不要假定 `PageShell` 自带默认 header 或 footer。
