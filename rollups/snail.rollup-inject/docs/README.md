# snail.rollup-inject 文档总索引

> `snail.rollup` 的动态脚本注入插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 统一出口，共 4 个公开符号（默认插件函数 + 3 个函数）、1 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-inject` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add snail.core snail.rollup
```

直接依赖为 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`；不得安装自身。无全局安装 API，只从包名导入。

### 初始化顺序

先注册动态模块，再将 `injectPlugin` 加入 `Builder.getBuilder` 的 `PluginBuilder` 返回值：

```js
import { Builder } from "snail.rollup";
import injectPlugin, { registerDynamicModule } from "snail.rollup-inject";

registerDynamicModule("DMI:AddStyle", `export default 100;`);

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    injectPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 解析与加载动态模块 | `injectPlugin` | [api.md](api.md#injectplugin) |
| 判断动态模块是否已注册 | `hasDynamicModule` | [api.md](api.md#hasdynamicmodule) |
| 注册动态模块 | `registerDynamicModule` | [api.md](api.md#registerdynamicmodule) |
| 移除动态模块 | `removeDynamicModule` | [api.md](api.md#removedynamicmodule) |

## 模块文档（1 份）

- [api](api.md): 默认插件与 3 个动态模块管理函数及示例、常见错误

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的 4 个公开符号写文档；内部常量 `PLUGINNAME`、`DYNAMIC_MODULES` 不写文档，也禁止 deep import。
- 文档由 AI 直接阅读源码注释、类型定义与测试撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
