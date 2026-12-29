# 1、基础简介

1. 作为 `snail` 系列的 Vue 3 UI 组件库，基于 Vue 3.5+ 与 TypeScript（版本见 [package.json](package.json) 的 `version`，MIT），依赖 `snail.core` 与 `snail.view`
2. 提供 36 个页面组件及命令式弹窗、提示、选择器管理器（另有 `ElasticBar` / `ElasticPadding` / `ElasticUpdown` 三个 `Elastic` 配套插件，见 [Elastic 文档](docs/components/container/elastic.md)）；**无全局 `app.use()` 安装方式**
3. 组件统一从 `components` 对象解构使用；权威类型声明为 `dist/snail.vue.d.ts`，组件配置类型以 `*Options` 命名

安装与导入（全部为具名导出；完整命令、版本约束、初始化代码与外部接入特例见 [依赖安装与环境初始化](docs/README.md#依赖安装与环境初始化)）：

```ts
import { components, usePopup, configPopup, usePrompt, usePicker, newApp } from "snail.vue";
const { Button } = components;
```

- [AGENTS.md](AGENTS.md)：三方项目 AI 协作约束
- [llms.txt](llms.txt)：面向 AI 的机器可读索引
- [文档总索引](docs/README.md)：依赖安装与环境初始化权威步骤 + 33 份组件文档 + 5 份根级 API 文档
- [AI 使用指南](docs/ai-usage.md)：按任务选择入口

# 2、功能目录

| 目录名称 | 用途说明 | 备注说明 |
| -------- | -------- | -------- |
| base | 基础组件与根级能力 | Button / Dynamic / Env / Field / Icon / Motion / Sort / Search / Switch；含弹窗管理器 `usePopup` / `configPopup`、响应式任务管理器 `useReactive` 与动画常量 `MOTION`（见 [Motion 文档](docs/components/base/motion.md#motion)） |
| container | 容器组件 | Flex / Fold / Layout / Page / PageShell / Scroll / Tabs / Elastic / Table / DataTable / ElasticTable；`ElasticBar` / `ElasticPadding` / `ElasticUpdown` 为 `Elastic` 配套插件，合并收录在 [Elastic 文档](docs/components/container/elastic.md) |
| control | 表单控件 | Choose / Input / Number / Select / Textarea / Tree；`Choose` 不作为表单控件对外提供 |
| other | 其他组件 | Action / Card / FlashNumber；`FlashNumber` 尚未实现，勿用于生产 |
| picker | 选择器组件 | DateTimePicker / ScrollPicker；命令式入口见 [usePicker](docs/apis/use-picker.md) |
| prompt | 提示组件 | DragVerify / Empty / Loading / Progress / Spinner；确认弹窗与消息提示见 [usePrompt](docs/apis/use-prompt.md) |

`src/exporter.ts` 汇总组件与各模块导出，`src/snail.vue.ts` 为包入口（内置 `onMountScope` 自动销毁非全局作用域）；根级 API 索引见 [文档总索引](docs/README.md)。

# 3、开源协议

MIT License，Copyright (c) 2025-present, Snai <snail_dev@163.com>；完整条款见仓库根目录 `LICENSE`（随 npm 包发布时位于包根目录）。
