# snail.rollup-asset 文档总索引

> `snail.rollup` 的资源管理插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 仅默认导出 `assetPlugin`，1 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-asset` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add snail.core snail.rollup snail.rollup-url
```

直接依赖为 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`、`snail.rollup-url >=3.0.0`；不得安装自身。仅默认导出，无全局安装 API。

### 初始化顺序

在 `Builder.getBuilder` 的 `PluginBuilder` 中依次返回 `urlPlugin` 与 `assetPlugin`：

```js
import { Builder } from "snail.rollup";
import urlPlugin from "snail.rollup-url";
import assetPlugin from "snail.rollup-asset";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options),
    assetPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 解析资产 import 并拷贝文件 | `assetPlugin` | [api.md](api.md#assetplugin) |

## 模块文档（1 份）

- [api](api.md): `assetPlugin` 及示例、常见错误

## 文档范围与约定

- 只为 `src/index.ts` 默认导出的 `assetPlugin` 写文档；内部常量 `PLUGINNAME` 不写文档，也禁止 deep import。
- 文档由 AI 直接阅读源码注释、类型定义与测试撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
