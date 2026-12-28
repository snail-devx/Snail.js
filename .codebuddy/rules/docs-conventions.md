---
description: Snail.js 全仓文档结构、章节容器、公开符号边界与入口索引的通用约定
alwaysApply: true
enabled: true
---

# Snail.js 文档通用约定

> 适用于 `packages/snail.core`、`packages/snail.view`、`packages/snail.vue`。各包专属规则见 `.codebuddy/rules/packages/`；各包 `AGENTS.md` 是包内协作规范的权威补充，本目录不替代它。

## 1. 总体决策（不得推翻）

1. **每库独立 docs，不拆独立 docs 包**：各包把 `docs/` 随自己的 npm 包发布，不做 `snail.docs` 聚合包，避免版本漂移与发现路径变长。
2. **只写明确对外公开的 API / 组件 / 常量**：以各包唯一出口为准（`snail.core` → `src/index.ts`、`snail.view` → `src/snail.view.ts`、`snail.vue` → `src/exporter.ts` + `dist/snail.vue.d.ts`）。因 `export *` 顺带暴露、但只供 `src/` 内部消费的实现符号不写文档。
3. **纯 AI 阅读源码撰写，不维护文档生成脚本**：不得编写脚本批量产出样板代码或留 `<!-- TODO -->` 占位；必须阅读源码注释、类型定义与实际模板后提炼核心用途、增量说明与注意事项。
4. **如实记录实现现状**：源码注释与实现不一致时以实现为准并点明，不照搬注释；优先修复源码与类型声明使其一致并同步文档，暂未修的如实记录；未实现的能力明确标注不可用于生产。

## 2. 章节层级与顺序

- 类别容器为一级 `#` 章节，成员为二级 `##`；组件内部小节为三级 `###`。类别之间平级，不嵌套；无对应内容不建空占位。
- 纯 TS 文档（`snail.core` / `snail.view`）：方法收进 `# 方法` / `## <name>`，常量收进 `# 常量` / `## <name>`，公开类型收进 `# 类型定义` / `## <TypeName>`；建议顺序 `# 方法` → `# 常量` → `# 类型定义` → `# 示例` → `# 常见错误`。
- `snail.vue` API 文档：与纯 TS 文档同构（`# 方法` / `# 常量` / `# 类型定义`）。
- `snail.vue` 组件文档顶层顺序固定：`# 组件` → `# 辅助组件` → `# 常量` → `# 类型定义` → `# 示例` → `# 注意事项与常见错误`（按需出现，`# 常量` 置于 `# 类型定义` 之前，末尾统一用 `# 注意事项与常见错误`）。
- 共用章节（`# 示例`、`# 常见错误`、`# 注意事项与常见错误`、`# 生命周期与约束`）与类别容器平级。

## 3. 目录与索引

- 文档目录跟随源码结构，不臆造分类目录（如 `snail.view/src/components/` 平铺，则 `docs/components/` 直接平铺 6 份文档，不建 `base` / `dom` / `web`）。
- 系列组件收束到同一文档：同一继承/封装谱系的组件合并成一份，说明中明确两条实现线（如 `DataTable` 封装 `Table`、`ElasticTable` 封装 `Elastic`；`PageShell` 基于 `Page` + `Dynamic`）；宿主组件的配套插件并入宿主文档的 `# 辅助组件` 章节，不单独建文。
- 按生效范围归并根级 API：同功能域的全局方法与常量写进同一份文档（如 `configPopup` 并入 `use-popup.md`、`MOTION` 并入 `motion.md`），不按导出符号逐个建文。
- 入口索引共 5 份：`README.md`、`AGENTS.md`、`llms.txt`、`docs/README.md`、`docs/ai-usage.md`。索引中的链接、锚点与计数须与文档实际一致。

## 4. 依赖安装与环境初始化单一真相源

- **各包直接依赖的完整安装命令（如有）、版本约束、初始化顺序、`IScope` 销毁管理、外部接入特例，统一写在各包 `docs/README.md` 的 `## 依赖安装与环境初始化` 章节**，作为唯一权威步骤。
- 根级 `README.md`、`AGENTS.md`、`docs/ai-usage.md`、`llms.txt` 只保留简明约束与锚点引用，不重复贴安装命令或初始化代码块。
- 依赖安装段只列该包 `package.json` 的直接依赖（pnpm 严格依赖树下不可只用传递依赖），**一律不得安装自身**；`snail.core` 无运行时依赖，不提供安装命令，其 `docs/README.md` 仅说明无运行时依赖与具名导出方式：
  - `snail.core`：无安装命令（无运行时依赖，安装本包即可使用）
  - `snail.view`：`pnpm add snail.core`
  - `snail.vue`：`pnpm add vue snail.core snail.view sortablejs`
- 初始化时，凡使用 `snail.core` / `snail.view` 的作用域，须在创建任何作用域之前通过 `onMountScope` 监听新挂载作用域并绑定框架卸载钩子自动销毁（非 `global: true`）；Vue 参考 `snail.vue/src/snail.vue.ts` 的 `scope.global != true && getCurrentScope() && onScopeDispose(scope.destroy)`。

## 5. 交叉引用与增量说明

- 已归入 `# 类型定义` 的 Options / 接口成员，调用主体章节不得逐条复述；改为「见 [TypeName](#typename) 与实现增量」，默认值、优先级、清洗规则、报错条件等实现差异收敛进对应类型声明块。
- 正文提及具名类型必须挂锚点链接，同一内容不重复列成员；整段行内代码即具名类型（含泛型 / 数组形式）时整段包成链接，复合类型表达式保持代码原样并在相邻说明给出链接。
- 锚点写法遵循 GitHub 风格：中文标题保留、标点移除、空格转 `-`；改标题后必须同步校验所有指向它的链接。
