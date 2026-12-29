---
description: snail.core 包专属文档与维护规则，涉及该包的文档、初始化或作用域约定时参考
alwaysApply: false
enabled: true
---

# snail.core 专属规则

## 1. 定位与真相源

- 纯 TypeScript 基础核心库（版本见 [package.json](../../../packages/snail.core/package.json) 的 `version`，MIT），与视图框架无关；`base` / `common` 不依赖 DOM 可用于 Node，`web` 依赖浏览器或现代 Web API。
- `src/index.ts` 是唯一对外出口，全部为具名导出，无默认导出、无全局安装 API；共 141 个公开符号（含类型），24 份模块文档。
- 无运行时依赖；安装本包的命令 `pnpm add snail.core` 只写在 `docs/README.md`（与 `.view` / `.vue` 的「依赖安装段只列直接依赖、不安装自身」不同）。
- 包内 `AGENTS.md` §2.2 与 `docs/ai-usage.md` §2.1 已有 `IScope` + `onMountScope` 说明，属既有内容，不重复添加；完整初始化代码统一见 `docs/README.md` 的「依赖安装与环境初始化」。

## 2. 文档组织

- `docs/` 按 `base` / `common` / `web` 三模块组织，24 份模块文档；每个公开函数 / 常量各占一个 `#` 一级章节，相关接口与类型收拢在该文档的 `# 类型定义` 下以 `##` 说明。
- 108 个方法统一收进 `# 方法` / `## <name>`（与 `# 常量`、`# 类型定义` 平级，锚点不变）；40 个公开类型统一归入 `# 类型定义` 并以 `ts` + JSDoc 声明块呈现。
- 类型成员说明只写增量；可调用主体章节不再逐条复述 Options 字段与成员职责，实现默认值 / 优先级收敛进对应 Options 类型声明块。
- 未导出的 `thread`、`common/queue`、`common/storage`、`web/utils` 不写文档。

## 3. 校验注意

- `AGENTS.md` 规则正文中的 `#typename`、`#xxxoptions`、`./scope.md#scopeoptions` 是写法示例，校验断链时按既有例外处理。
- `release/snail.core/docs` 尚未重建，核对源码目录 `packages/snail.core/docs`；要比较发布产物必须带 `--prepublish` 预发布，不得直接执行 `release core`。
