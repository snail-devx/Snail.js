# snail.view — AI 协作指南

> 本文件同时供三方项目中的 AI 编码助手和本包维护者使用。
> 包版本见 [package.json](package.json) 的 `version` · 纯 TypeScript + Less · 依赖 `snail.core` · MIT

## 1. 包定位与适用边界

- **是什么**：`snail` 系列的视图工具包，提供 CSS 类 / 内联样式处理、结构化样式构建、临时 `<style>` 隔离、过渡动画与动画帧调度、DOM 观察、滚动与弹性滚动、`<link>` 样式表与主题管理，以及 Less 混入与代码片段。
- **适用**：浏览器环境的 TypeScript / Vue 等前端项目；样式辅助函数 `css.parse` / `css.buildStyle` 与 `HEIGHT` / `WIDTH` 可在无 DOM 环境调用，其余能力依赖 `document` / `window`。
- **不适用**：现成 UI 组件（`snail.vue`）或框架无关的基础工具（`snail.core`）。

## 2. 在三方项目中使用（必须遵守）

### 2.1 依赖安装与环境初始化（必须遵守）

- 显式安装直接依赖 `snail.core`（pnpm 严格依赖树下不可只用传递依赖），完整命令与版本约束见 [docs/README.md 依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)。
- **IScope 销毁管理**：须在创建任何作用域之前通过 `snail.core` 的 `onMountScope` 监听此后挂载的作用域，并绑定框架卸载钩子自动销毁（`global: true` 除外）；完整代码见 [docs/README.md](docs/README.md#iscope-销毁管理项目初始化)。
- **外部接入特例处理**：`app.less` / `mixins.less` 为 Less 源文件，须外部自建 `.less` 并 `@import`，不得用 `link.register()` 加载 `.less`；详见 [docs/README.md](docs/README.md#外部接入特例处理必须遵守)。
- **只从包名导入，禁止 deep import `snail.view/src/...` 或 `snail.view/dist/...`**：

```ts
import { css, useStyle, useObserver, useScroll, useElastic, useLink, configLink } from "snail.view";
```

`src/snail.view.ts` 是唯一对外出口，共 58 个具名导出（9 个函数、5 个常量、44 个类型），无默认导出、无 `app.use()` 这类全局安装 API。`src/utils/animation-util.ts` 与 `src/utils/link-util.ts` 仅内部消费，不写文档。

### 2.2 作用域（IScope）是贯穿全包的核心约定

- 多数 `useXXX` 返回「管理器 & `IScope`」，支持 `destroy()` 与 `onDestroy(fn)`；`global: true` 表示全局作用域，应随程序全生命周期存在。自动销毁接入见 [docs/README.md](docs/README.md#iscope-销毁管理项目初始化)。
- `useAnimation` / `useObserver` 不提供全局管理器；只有 `link` 是全局实例（等价于 `useLink({ global: true })` 并移除自身主题事件监听）。
- 由 `useObserver` 创建的监听作用域可单独销毁，也可随 observer 级联销毁；`useScroll` / `useElastic` 销毁时自动清理内部 observer 与定时器。

### 2.3 主要能力入口


| 入口                                          | 说明                                                      | 文档                           |
| ----------------------------------------------- | ----------------------------------------------------------- | -------------------------------- |
| `css` / `useStyle` / `HEIGHT` / `WIDTH`       | CSS 描述符转换、样式操作、结构化样式构建与临时 style 标签 | `docs/components/css.md`       |
| `useAnimation` / `useAnimationFrame`          | 过渡动画与动画帧调度                                      | `docs/components/animation.md` |
| `useObserver`                                 | 事件、触摸、尺寸、溢出、客户端位置与 DOM 突变观察         | `docs/components/observer.md`  |
| `useScroll` / `scrollIntoView`                | 滚动状态映射与元素滚动                                    | `docs/components/scroll.md`    |
| `useElastic`                                  | 触摸弹性滚动与停靠                                        | `docs/components/elastic.md`   |
| `useLink` / `configLink` / `link` / `linkMap` | `<link>` 注册、版本追加与主题切换                         | `docs/components/link.md`      |

### 2.4 样式与代码片段

- `snail.view/dist/styles/app.less`：`.snail-app` 基础样式、全局变量与动画库；CSS 变量、38 个通用类与默认样式清单见 [通用 CSS 类样式](docs/styles/app.md)
- `snail.view/dist/styles/mixins.less`：Less 混入集，以 `()` 结尾，仅作混入定义不直接输出样式
- `app.code-snippets` / `mixins.code-snippets`：对应上述内容的编辑器代码片段
- 外部接入方式见 [docs/README.md 外部接入特例处理](docs/README.md#外部接入特例处理必须遵守)。
- `src/styles_2/` 为尚未完成的样式实验稿，暂忽略：生成、校验与统计文档时一律跳过该目录，不解析其中的样式或类名，待完成后再评估是否纳入

## 3. 文档维护规范（必须遵守）

1. **每库独立 docs，随 npm 包发布**：`scripts/release.js` 的 `DEFAULT_FILES` 复制根级 `README.md`、`AGENTS.md`、`llms.txt`，`docs/` 由 `copyDirRecursive()` 递归全量复制。
2. **只写明确对外公开 API**：以 `src/snail.view.ts` 为唯一导出真相源；未导出的内部工具（如 `getLinkDefaultContainer`、`EVENT_ChangeTheme`、`useCSS`）不写文档。
3. **类别容器统一章节**：顶层 `#` 按 `# 方法` → `# 常量` → `# 类型定义` → `# 示例` → `# 常见错误` 组织，按需出现、不建空占位；方法与常量下用 `## <name>`，类型定义下用 `## <TypeName>`。
4. **类型定义统一 `ts` + JSDoc 声明块**：直接给出源码 `export interface` / `export type` 声明与 `/** ... */` 注释，含 `@param` / `@returns` / `@typeParam` 等标签；**不使用表格**。源码 JSDoc 中的取值列表、场景举例等增量内容须保留。
5. **说明只写增量**：签名已承载参数名、参数类型与返回类型，不得再用 `@param <name> <同义中文>` 复述签名；只保留默认值与单位、特殊取值含义、数据来源、约束与副作用、报错条件及返回语义。可调用主体章节不逐条复述已归入 `# 类型定义` 的 Options 字段，统一改为交叉引用 + 实现增量。
6. **纯 AI 生成文档，不维护生成脚本**：不得用脚本批量产出样板代码或留 `<!-- TODO -->` 占位。
7. **如实记录实现现状**：源码注释与实现不一致时以实现为准并点明，不照搬注释。已核实的差异见 `docs/ai-usage.md` 第 3 节。
8. **忽略 `src/styles_2/`**：该目录尚未完成，文档生成、校验与符号统计一律跳过，不解析其中的样式或类名；待完成后再评估是否纳入。

## 4. 校验基线

- 6 份模块文档平铺在 `docs/components/`，与 `src/components/` 6 个 ts 文件一一对应，覆盖 9 个函数、5 个常量、44 个类型，共 58 个公开符号；另有 1 份样式类文档 `docs/styles/app.md`。
- 类型定义与常量 0 表格、0 未闭合围栏、0 复述型 `@param`、0 JSDoc 换行 / `<br>` / 标签异常。
- 全部相对链接与锚点 0 失效；入口索引 `README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md` 一致。
- 发布目录 `D:/12_我的源码/Snail.js/release/snail.view`：按用户要求不执行会触发 `npm publish` 的发布脚本；需要验证发布产物时可使用 `scripts/release.js` 的 `--prepublish` 预发布参数（此时一律跳过 `npm publish`）。
