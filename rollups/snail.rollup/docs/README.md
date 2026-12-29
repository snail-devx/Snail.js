# snail.rollup 文档总索引

> 项目化 Rollup 打包工具（版本见 [package.json](../package.json) 的 `version`），全部公开导出由 `src/index.ts` 统一出口，共 19 个符号（2 个类、1 个常量、3 个函数、13 个类型）、4 份模块文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add snail.core rollup
```

运行时依赖为 `snail.core >=3.0.0`；`rollup >=4.39.0` 在包内声明为 `devDependency`，但 `Builder` 产出的是 `RollupOptions[]`，实际执行编译须由使用方安装 Rollup。包内无默认导出、无全局安装 API，只从包名具名导入。

### 初始化顺序

1. 准备构建器配置 `snail.builder.js`（与 [BuilderOptions](types.md#builderoptions) 同构），至少指定 `root`；`srcRoot` / `siteRoot` / `distRoot` 省略时默认 `root/src`、`root/dist`、`root/dist`。
2. 准备项目文件 `.projects/common.project.js`（与 [ProjectOptions](types.md#projectoptions) 同构），列出要打包的 `components` 与可选 `projectDeps`。
3. 在 Rollup 配置文件中调用 `Builder` 获取 `RollupOptions[]`。

```js
// rollup.config.js（ESM）
import { Builder } from "snail.rollup";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    // 返回 snail.rollup-script / -style / -asset / -url / -html / -inject / -vue 等插件
]);
export default await builder.buildFromCmd();
```

命令行通过 `--project` 传入项目文件（多个用空格分开）：

```bash
rollup -c ./rollup.config.js --project ./.projects/common.js ./.projects/service.js
```

### 目录边界与规则

- `srcRoot` 必须存在；`distRoot` 必须是 `siteRoot` 的子目录，否则 `getBuilder` 抛错。
- 组件 `src`、资产 `src`、`root` 必须在 `srcRoot` 下；所有输出 `dist` 必须在 `siteRoot` 下。
- 资产 `dist` 填写固定值 `_SITEROOT_` 时输出到 `siteRoot` 下（如站点首页 HTML）。

## 入口速查


| 需求                            | 推荐入口                                                       | 文档                                              |
| --------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------- |
| 默认构建器配置                  | `Builder.getDefaultOptions`                                    | [builder.md](builder.md#buildergetdefaultoptions) |
| 从文件加载构建器配置            | `Builder.getFileOptions`                                       | [builder.md](builder.md#buildergetfileoptions)    |
| 创建构建器实例                  | `Builder.getBuilder`                                           | [builder.md](builder.md#buildergetbuilder)        |
| 批量构建组件配置                | `build`                                                        | [builder.md](builder.md#build)                    |
| 按项目文件构建                  | `buildProject`                                                 | [builder.md](builder.md#buildproject)             |
| 从 `--project` 构建             | `buildFromCmd`                                                 | [builder.md](builder.md#buildfromcmd)             |
| 资产去重与遍历                  | `AssetManager`                                                 | [asset-manager.md](asset-manager.md)              |
| 模块标记常量                    | `FLAG`                                                         | [helper.md](helper.md#flag)                       |
| 输出路径与网络路径推导          | `buildDist` / `buildNetPath` / `forceExt`                      | [helper.md](helper.md#builddist)                  |
| 构建器 / 组件 / 模块 / 项目类型 | `BuilderOptions` / `ComponentOptions` / `IComponentContext` 等 | [types.md](types.md)                              |

## 模块文档（4 份）

与 `src/` 公开导出对应，遵循纯 TS 文档结构（`# 方法` → `# 常量` → `# 类型定义` → `# 示例` → `# 常见错误`）。

- [builder](builder.md): `Builder` 三个静态工厂方法、`IRollupBuilder` 三个实例方法实现与构建产物默认值
- [asset-manager](asset-manager.md): `AssetManager` 及 `add` / `find` / `size` / `forEach`
- [helper](helper.md): `FLAG` 与 `buildDist` / `buildNetPath` / `forceExt`
- [types](types.md): `BuilderOptions` / `CommonLibOptions` / `IRollupBuilder` / `ComponentOptions` / `ComponentFormatOptions` / `AssetOptions` / `ViewOptions` / `IComponentContext` / `PluginBuilder` / `ModuleOptions` / `ModuleType` / `ModuleTransformResult` / `ProjectOptions`

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的 19 个公开符号写文档；`getContext`、`startPointPlugin`、`endpointPlugin` 与 `utils` 其余成员未对外导出，不写文档，也禁止 deep import。
- 每个公开函数 / 常量在各文档中占独立 `#` 一级章节；接口与类型统一归入 `# 类型定义` 章节下以 `##` 区分，以带源码 JSDoc 原文的完整 `ts` 声明块呈现。
- 文档由 AI 直接阅读源码注释撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
