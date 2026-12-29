# snail.view AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，依赖 `snail.core`，提供 CSS 样式助手、DOM 观察、滚动 / 弹性视图与 `<link>` 主题管理。

## 1. 依赖安装与环境初始化

安装命令、版本约束、`IScope` 销毁管理与外部接入特例统一见 [文档总索引 依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import { css, useStyle, useAnimation, useObserver, useScroll, useElastic, useLink, configLink } from "snail.view";
```

- 全部为具名导出，**无默认导出、无全局安装 API**。
- 禁止 deep import `snail.view/src/...`；类型定义随包发布在 `dist/snail.view.d.ts`。
- `src/snail.view.ts` 是唯一导出真相源，共 58 个公开符号（9 个函数、5 个常量、44 个类型）；`src/utils/` 中除 `HEIGHT` / `WIDTH` 外均为内部实现，不写文档。
- 类型入口见 [文档总索引](README.md) 与 `llms.txt`。

## 2. 按任务选择入口

### 2.1 样式与动画

```ts
import { css, useStyle, useAnimation, useAnimationFrame } from "snail.view";

const descriptor = css.parse("panel-active");
css.operate(el, "add", descriptor);
css.operate(el, "clear", descriptor);

const sheet = useStyle();
document.body.classList.add(sheet.namespace);
sheet.build([{ rule: ".panel", style: { width: "200px" } }]);
sheet.destroy();

const animation = useAnimation();
const scope = animation.transition(el, {
    from: { transition: "height 1s ease", height: "100px" },
    to: { height: "200px" },
    end: { height: "200px" }
}, 1000);
scope.destroy();

const frame = useAnimationFrame<number>("singleton", x => (el.style.left = `${x}px`));
frame.add(10);
frame.destroy();
```

- `css.buildStyle` 只映射 [AllStyle](components/css.md#allstyle) 列举的 key；未列举的 CSS 属性用 `css.operate` 直接设置。
- `useStyle().namespace` 必须加到上层 DOM 的 `class` 上，否则样式不生效。

### 2.2 作用域（IScope）约定

多数 `useXXX` 返回「管理器 & `IScope`」，用 `destroy()` 清理、`onDestroy(fn)` 注册回调（详见 `snail.core` 的 `IScope`）：

```ts
const observer = useObserver();
const s1 = observer.onSize(el, ({ width }) => console.log(width));
const s2 = observer.onEvent(el, "click", () => console.log("click"));
s1.destroy();          // 只销毁单个监听
observer.destroy();    // 级联销毁全部监听
```

- `options.global: true` 表示全局作用域，应随程序全生命周期存在，不要随意销毁；非全局作用域的自动销毁接入见 [IScope 销毁管理（项目初始化）](README.md#iscope-销毁管理项目初始化)。
- `useAnimation` / `useObserver` 刻意**不提供全局管理器**；只有 `link` 是全局实例。
- 监听器 `onTouch` / `onSize` / `onOverflow` / `onClient` / `onMutation` 内部使用 `useAnimationFrame`、100 ms 定时器或 `ResizeObserver` / `MutationObserver`，不调用 `destroy()` 会持续占用资源。

### 2.3 DOM 观察与滚动

- [observer](components/observer.md)：`onEvent` 封装 `addEventListener`；`onTouch` 同时支持 touch 与 mouse 且互斥；`onSize` / `onOverflow` / `onClient` 在不支持 `ResizeObserver` 时降级为 100 ms 轮询。
- [scroll](components/scroll.md)：`useScroll(target, options, fn)` 把状态写入 `ScrollStatus.class`（不直接改 `target.className`）；`scroll` 是相对增量，`scrollTo` 是绝对位置。
- [elastic](components/elastic.md)：`useElastic(target, options, fn)` 必须有 `target.parentElement`，通过 `transform` 移动内容并可动态 `dock()` 设置停靠位；适用于移动端触摸滚动。

### 2.4 `<link>` 样式与主题

```ts
import { configLink, useLink, link, linkMap } from "snail.view";

configLink({ theme: "light", origin: "https://cdn.example.com" });
linkMap.set("theme.css", "theme-v2.css");

const manager = useLink();
const scope = manager.register("app.css", { file: "theme.css", theme: "dark" });
manager.theme("dark");
link.theme("light"); // 触发全局主题同步
scope.destroy();
```

- `register` 重复注册同一「href + theme」只递增 `ref` 引用计数，销毁时减计数，归零才移除 `<link>`。
- 公共 link（字符串或 `theme: undefined`）不会随主题切换被禁用。
- `origin` 优先级：实例 `options` → `configLink` 全局配置 → `location`；`version` 优先级同样先实例后全局，默认使用 `snail.core` 的 `version`。

## 3. 校验基线

- 公开符号：9 函数 + 5 常量 + 44 类型 = 58 个，与 `src/snail.view.ts` 导出一致；`src/utils/animation-util.ts`、`src/utils/link-util.ts` 仅内部消费。
- 模块文档 6 份，与 `src/components/` 一一对应、平铺在 `docs/components/`；类型定义统一 `ts` + JSDoc 声明块，无表格。另有 1 份样式类文档 [通用 CSS 类样式](styles/app.md)，覆盖 `app.less` 的 3 个 CSS 变量与 38 个通用类。
- 源码与注释/类型一致性：历史上核实的差异（`scrollIntoView.delay`、`useScroll` 的 `y-bar` 判定、`ScrollStatus` 无滚动条时的边界值与类型、`onOverflow` / `onMutation` 报错前缀）均已修复，文档以实现为准。

## 4. 外部接入特例处理

`app.less` / `mixins.less` 为 Less 源文件，须由外部项目自建 `.less` 并 `@import`，不得用 `link.register()` 加载。完整示例与约束见 [外部接入特例处理](README.md#外部接入特例处理必须遵守)；CSS 变量、38 个通用类与默认样式清单见 [通用 CSS 类样式](styles/app.md)。
