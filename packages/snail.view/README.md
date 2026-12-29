# 1、基础简介

1. 作为 `snail` 系列的视图界面工具包，提供样式计算助手方法、常用 Less 混入与变量、DOM 观察、滚动、弹性与 `<link>` 管理等助手类；依赖 `snail.core`（>=3.0.1），版本见 [package.json](package.json) 的 `version`，MIT
2. 全部公开导出由 `src/snail.view.ts` 统一出口，共 58 个符号（9 个函数、5 个常量、44 个类型），对应 6 份模块文档
3. 无默认导出、无全局安装 API；除 `css.parse` / `css.buildStyle` 与 `HEIGHT` / `WIDTH` 外均依赖浏览器 DOM

安装与导入（全部为具名导出；安装命令、初始化代码与外部接入特例见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import { css, useStyle, useAnimation, useObserver, useScroll, useElastic, useLink, configLink } from "snail.view";
```

- [AGENTS.md](AGENTS.md)：AI 协作规则与使用边界
- [llms.txt](llms.txt)：机器可读模块索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 6 份模块文档与全部 58 个公开符号的入口
- [AI 使用指南](docs/ai-usage.md)：导入、作用域约定、分类用法与已知源码差异
- [通用 CSS 类样式](docs/styles/app.md)：`app.less` 的 CSS 变量、38 个通用类与默认样式清单

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| components | 功能组件 | `css`（CSS 描述符转换与操作、结构化样式构建）、`useStyle`（隔离作用域临时 `<style>`）、`useAnimation` / `useAnimationFrame`、`useObserver`、`useScroll` / `scrollIntoView`、`useElastic`、`useLink` / `configLink` / `link` / `linkMap`；对应 6 份模块文档 |
| models | 类型定义 | 与各功能组件对应的 `I*Manager`、Options、Detail、Status 等公开类型，由 `src/snail.view.ts` 统一导出 |
| utils | 内部工具 | `animation-util` / `css-util` / `link-util`，仅 `HEIGHT` / `WIDTH` 经 `src/snail.view.ts` 对外导出，其余为内部实现，禁止 deep import |
| styles | 随包样式 | `app.less`（`.snail-app` 基础样式、全局变量与动画库，通用类清单见 [通用 CSS 类样式](docs/styles/app.md)）、`mixins.less`（Less 混入集，以 `()` 结尾不直接输出）；另有 `app.code-snippets` / `mixins.code-snippets` 代码片段。外部须自建 `.less` 文件 `@import`，不得用 `link.register()` 加载，见 [外部接入特例处理](docs/README.md#外部接入特例处理必须遵守) |
| styles_2 | 样式实验稿 | 尚未完成，暂忽略：文档生成、校验与统计一律跳过该目录，待完成后再评估是否纳入 |

`src/snail.view.ts` 是唯一对外出口；`onMountScope` 销毁管理须在创建任何作用域之前接入，见 [IScope 销毁管理](docs/README.md#iscope-销毁管理项目初始化)。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
