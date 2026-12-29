# snail.rollup-script 文档总索引

> `snail.rollup` 的脚本编译插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 统一出口，共 2 个公开符号（默认插件函数 + 1 个函数）、1 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-script` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add vite snail.core snail.rollup @babel/core
```

直接依赖为 `vite ^6.3.0`、`snail.core >=3.0.0`、`snail.rollup >=3.0.0`；`transformScript` 还导入 `@babel/core`，须在项目中可解析（包内未声明为直接依赖）。不得安装自身、无全局安装 API。

### 初始化顺序

在 `Builder.getBuilder` 的 `PluginBuilder` 中返回 `scriptPlugin(component, context, options)`，并在 `options.root` 下准备 `.babelrc.json`：

```js
import { Builder } from "snail.rollup";
import scriptPlugin from "snail.rollup-script";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    scriptPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 解析脚本与公共库 external | `scriptPlugin` | [api.md](api.md#scriptplugin) |
| 单独转译 TS / JS 代码 | `transformScript` | [api.md](api.md#transformscript) |

## 模块文档（1 份）

- [api](api.md): `scriptPlugin`、`transformScript` 及示例、常见错误

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的 2 个公开符号写文档；内部常量 `PLUGINNAME` 不写文档，也禁止 deep import。
- 文档由 AI 直接阅读源码注释、类型定义与测试撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
