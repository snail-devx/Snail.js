# snail.rollup-url 文档总索引

> `snail.rollup` 的 URL 注入插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 统一出口，共 3 个公开符号（默认插件函数、1 个常量、1 个函数）、1 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-url` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add snail.core snail.rollup
```

直接依赖为 `snail.core >=3.0.1` 与 `snail.rollup >=3.0.1`（pnpm 严格依赖树下不可只用传递依赖）；不得安装自身。无默认安装 API，只从包名导入。

### 初始化顺序

在 `Builder.getBuilder` 的 `PluginBuilder` 中返回 `urlPlugin(component, context, options)`；若同一组件还引入资源文件，需将 `urlPlugin` 置于 `snail.rollup-asset` / `snail.rollup-style` 之前：

```js
import { Builder } from "snail.rollup";
import urlPlugin from "snail.rollup-url";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 解析 `?url` 模块 | `urlPlugin` | [api.md](api.md#urlplugin) |
| 自定义 URL 生成规则 | `URL_HANDLES` | [api.md](api.md#url_handles) |
| 构建 `URL:` / `URL_VERSION:` 模块 id | `buildUrlResolve` | [api.md](api.md#buildurlresolve) |

## 模块文档（1 份）

- [api](api.md): `urlPlugin` / `URL_HANDLES` / `buildUrlResolve` 及示例、常见错误

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的 3 个公开符号写文档；未导出内部常量 `PLUGINNAME` 不写文档，也禁止 deep import。
- 公开函数 / 常量各占独立 `#` 一级章节；签名承载参数，说明只写增量。文档由 AI 直接阅读源码注释撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
