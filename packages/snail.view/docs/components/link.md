# 方法

## useLink

**核心用途**：创建与 `IScope` 绑定的 `<link rel="stylesheet">` 管理器，负责样式文件注册、版本追加、主题切换与引用计数销毁。

**解决什么问题**：避免重复插入相同样式表、手工拼接服务器地址与版本参数，以及在主题切换时逐个操作 `disabled`；多实例间作用域隔离。

```ts
function useLink(options?: Partial<LinkOptions> & Pick<ScopeOptions, "global">): ILinkManager & IScope
```

- `options`：见 [LinkOptions](#linkoptions)（仅传需要的字段）与 `global`（来自 `snail.core` 的 `ScopeOptions`），默认 `global: false`。
- 返回 `ILinkManager & IScope`，被 `Object.freeze` 冻结；销毁时移除主题事件监听并按引用计数清理全部 link 元素。
- 实例方法见 [ILinkManager](#ilinkmanager)。实现差异：
  - `register` 支持字符串（公共 link）或 [LinkFile](#linkfile)（通过 `theme` 指定主题）；先经全局 [linkMap](#linkmap) 映射，再按 `options.origin || LINK_CONFIG.origin` 用 `new URL(href, origin)` 组装全路径（未配置时用相对路径），最后经 `(options.version || LINK_CONFIG.version || version).formart(file)` 追加版本参数。
  - 按「href（忽略 query / hash）+ theme」去重，重复注册只递增 `ref` 引用计数，不重复创建 `<link>`；元素带 `data-theme`（有主题时）与 `data-ref` 属性，初始 `disabled = true`，再按当前主题启用。
  - 挂载容器优先级：`options.container` → `configLink` 配置的 `container` → 默认容器（body 下 id 为 `snail_link_container` 的元素）。
  - 返回的 `IScope` 销毁时仅减少本次注册的引用计数（`ref` 归零才移除元素），不影响其他注册。
  - `theme(code)` 必须为字符串，切换后禁用非当前主题的 link（公共 link 除外），返回管理器自身；全局 [link](#link) 切换主题会同步触发 `EVENT_ChangeTheme` 事件，其余实例监听该事件保持主题一致。

## configLink

**核心用途**：设置 `<link>` 管理器的全局默认配置。

**解决什么问题**：统一整站样式文件的默认主题、容器、服务器地址与版本管理器，避免每次 `useLink` 重复传入。

```ts
function configLink(options: Partial<LinkOptions>): ILinkManager
```

- `options`：见 [LinkOptions](#linkoptions)，仅覆盖传入字段；返回全局 [link](#link)。
- 全局默认值优先于 `location.origin` / `snail.core` 的 `version`，但低于 `useLink` 实例级 `options`。

# 常量

## link

全局【link 管理器】，等价于 `useLink({ global: true })`，并已移除自身对 `EVENT_ChangeTheme` 的监听以避免自触发死循环。

```ts
const link: ILinkManager
```

实例方法见 [ILinkManager](#ilinkmanager)。切换全局主题请直接调用 `link.theme(code)`。

## linkMap

全局 link 文件映射表，将源 link 文件地址映射为新的 link 文件地址。

```ts
const linkMap: Map<string, string>
```

- key 为源地址、value 为新地址；**key 区分大小写**，外部写入时需自行控制。
- 在 `register` 组装路径前生效，命中时输出 `console.log("map to new link file. ...")`。

# 类型定义

## ILinkManager

```ts
/**
 * 接口：link标签管理器
 */
export interface ILinkManager {
    /**
     * 注册link文件
     * - 基于配置origin组装link文件全路径；未配置origin则使用location.origin
     * - 自动基于version追加版本到querystring中
     * @param files link文件；可通过theme指定link，不指定则是公共link
     * @returns link句柄，支持切换主题，销毁link等操作
     */
    register(...files: Array<LinkFile | string>): IScope;
    /**
     * 切换主题；自动将非当前主题的link禁用掉(公共link除外)
     * @param code 主题编码字符串
     * @returns 管理器自身
     */
    theme(code: string): ILinkManager;
}
```

## LinkOptions

```ts
/** link配置选项 */
export type LinkOptions = {
    /**
     * 默认主题；未指定或不支持指定主题时，以此主题为准
     */
    theme: string;
    /**
     * link注入的容器元素
     * - 不传入则采用默认的
     * - 传入则需外部确保存在性，且在元素销毁时执行link的destroy方法同步销毁管理器
     */
    container: HTMLElement;
    /**
     * link文件的所在的服务器
     * - 优先级： scope -> global-> location
     * @see https://developer.mozilla.org/zh-CN/docs/Web/API/URL/URL#base
     */
    origin: string;
    /**
     * link版本管理器
     * - 用于注册link时，格式化link文件url地址
     */
    version: IVersionManager;
}
```

## LinkFile

```ts
/** link文件 */
export type LinkFile = {
    /** link文件路径 */
    file: string;
    /** 匹配的主题code，若为undefined表示为公共link */
    theme: string | undefined;
}
```

## LinkElement

```ts
/** link标签元素对象 */
export type LinkElement = LinkFile & {
    /**
     * 此元素的引用次数：为0时强制禁用掉
     */
    ref: number;
    /** link元素信息 */
    element?: HTMLLinkElement;
}
```

# 示例

```ts
import { useLink, configLink, link, linkMap } from "snail.view";

configLink({ theme: "light", origin: "https://cdn.example.com" });
linkMap.set("theme.css", "theme-v2.css");

const manager = useLink();
const scope = manager.register(
    "styles/app.css",
    { file: "theme.css", theme: "dark" }
);
manager.theme("dark");
scope.destroy(); // 减少引用计数，归零时移除 <link>
link.theme("light");
```

# 常见错误

- 传入自定义 `container` 时，需由外部保证元素存在；容器销毁前必须销毁对应管理器，否则 `<link>` 元素成为游离节点。
- `linkMap` 的 key 区分大小写，写错大小写不会命中映射。外部接入 `snail.vue` 时，须 `linkMap.set("/styles/snail.vue.vue.css", 站点实际样式URL)` 映射其内置注册的样式路径；`app.less` 等 Less 源文件不通过 `linkMap` / `link.register` 加载。
- `theme(code)` 只切换带 `theme` 标记的 link；公共 link（字符串或 `theme: undefined`）始终启用，不会随主题禁用。
