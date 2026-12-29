# snail.view 文档总索引

> 视图界面工具包（版本见 [package.json](../package.json) 的 `version`），依赖 `snail.core`；全部公开导出由 `src/snail.view.ts` 统一出口，共 58 个符号（9 个函数、5 个常量、44 个类型）、6 份模块文档。

与 `docs/ai-usage.md` 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.view` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
# 安装 snail.view 后，显式安装其直接依赖（pnpm 严格依赖树下不可只用传递依赖）
pnpm add snail.core
```

本包运行时依赖为 `snail.core >=3.0.1`；初始化时需从 `snail.core` 导入 `onMountScope`，因此须显式安装。包内无默认导出、无全局安装 API，只从包名具名导入。

### IScope 销毁管理（项目初始化）

本包多数 `useXXX` 返回「管理器 & `IScope`」，需随宿主生命周期销毁。在项目初始化阶段、创建任何作用域之前，通过 `snail.core` 的 `onMountScope` 监听此后挂载的所有作用域，并绑定到框架卸载钩子自动销毁（`global: true` 的全局作用域除外）。Vue 项目参考 `snail.vue/src/snail.vue.ts`：

```ts
import { getCurrentScope, onScopeDispose } from "vue";
import { onMountScope } from "snail.core";

onMountScope(scope => {
    scope.global != true && getCurrentScope() && onScopeDispose(scope.destroy);
});
```

- `onMountScope` 只通知注册之后挂载的作用域，必须在业务代码创建作用域之前注册。
- 框架无关场景把 `getCurrentScope() && onScopeDispose(...)` 换成对应框架的卸载钩子；`global: true` 应随程序全生命周期存在，不自动销毁。

### 外部接入特例处理（必须遵守）

`app.less` / `mixins.less` 为 Less 源文件，包内不会自动注入。外部项目须自建 `.less` 文件并 `@import` npm 包中的样式，再由项目样式入口编译：

```less
// 外部项目自建 styles/index.less
@import "snail.view/dist/styles/app.less";
// 按需引入混入：@import "snail.view/dist/styles/mixins.less";
```

不得用 `link.register()` 直接加载 `.less`（该方法只处理已编译的 `.css`）。

## 入口速查


| 需求                                        | 推荐入口                                      | 文档                                                      |
| --------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| CSS 类 / 内联样式转换与操作、结构化样式构建 | `css`                                         | [css.md](components/css.md#css)                           |
| 动态注入隔离 scope 的临时 `<style>`         | `useStyle`                                    | [css.md](components/css.md#usestyle)                      |
| 常用宽高内容适配值                          | `HEIGHT` / `WIDTH`                            | [css.md](components/css.md#height)                        |
| `from → to → end` 过渡动画                | `useAnimation`                                | [animation.md](components/animation.md#useanimation)      |
| `requestAnimationFrame` 节流 / 队列调度     | `useAnimationFrame`                           | [animation.md](components/animation.md#useanimationframe) |
| 事件、触摸、尺寸、溢出、位置、DOM 突变观察  | `useObserver`                                 | [observer.md](components/observer.md#useobserver)         |
| 滚动状态映射与滚动操作                      | `useScroll`                                   | [scroll.md](components/scroll.md#usescroll)               |
| 将元素滚动到可视区                          | `scrollIntoView`                              | [scroll.md](components/scroll.md#scrollintoview)          |
| 触摸弹性滚动、惯性补偿与停靠                | `useElastic`                                  | [elastic.md](components/elastic.md#useelastic)            |
| `<link>` 注册、版本追加、主题切换与引用计数 | `useLink` / `link` / `configLink` / `linkMap` | [link.md](components/link.md)                             |

## 模块文档（6 份）

与 `src/components/` 一一对应，平铺在 `docs/components/`；除 `css.parse` / `css.buildStyle` 与 `HEIGHT` / `WIDTH` 外均依赖浏览器 DOM / `document`。

- [css](components/css.md): `css`、`useStyle`、`HEIGHT` / `WIDTH` 及 `ICSSManager` / `IStyleManager` / `StyleClassItem` / `CSS` / `AllStyle` 等 18 个类型
- [animation](components/animation.md): `useAnimation`、`useAnimationFrame` 及 `IAnimationManager` / `IAnimationFrameManager` / `TransitionEffect`
- [observer](components/observer.md): `useObserver` 及 `IObserver` / `TouchOptions` / `TouchDetail` / `TouchStatus` / `ElementSize` 等 9 个类型
- [scroll](components/scroll.md): `scrollIntoView`、`useScroll` 及 `IScrollManager` / `ScrollBaseOptions` / `ScrollbarOptions` / `ScrollDetail` / `ScrollStatus`
- [elastic](components/elastic.md): `useElastic` 及 `IElasticManager` / `ElasticBaseOptions` / `ElasticDetail` / `ElasticStatus` / `ElasticDockOptions`
- [link](components/link.md): `useLink`、`configLink`、`link`、`linkMap` 及 `ILinkManager` / `LinkOptions` / `LinkFile` / `LinkElement`

## 随包分发的样式与代码片段

以下文件不经 JS 导出，由构建产物随包分发：

- `snail.view/dist/styles/app.less`：基础样式、全局变量与动画库（配合 `.snail-app` 类）；CSS 变量、38 个通用类与默认样式的完整清单见 [通用 CSS 类样式](styles/app.md)
- `snail.view/dist/styles/mixins.less`：Less 混入集（以 `()` 结尾，不直接输出）
- `app.code-snippets` / `mixins.code-snippets`：对应上述样式与混入的编辑器代码片段

外部接入方式见上文 [外部接入特例处理](#外部接入特例处理必须遵守)。

`src/styles_2/` 为尚未完成的样式实验稿，暂忽略：文档生成、校验与统计一律跳过该目录，不解析其中的样式或类名，待完成后再评估是否纳入。
