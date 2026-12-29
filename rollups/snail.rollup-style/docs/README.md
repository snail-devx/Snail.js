# snail.rollup-style 文档总索引

> `snail.rollup` 的样式编译插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 统一出口，共 7 个公开符号（默认插件函数、2 个函数、2 个常量、2 个类型）、2 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-style` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add @vue/compiler-sfc autoprefixer cssnano less merge-source-map postcss postcss-nested postcss-url snail.core snail.rollup snail.rollup-asset snail.rollup-inject snail.rollup-url source-map
```

以上为 `package.json` 的全部直接运行依赖，不得安装自身。`sass` / `scss` / `styl` 由预处理器动态 `require`，使用对应语法时须另行安装编译器。包内无全局安装 API，只从包名导入。

### 初始化顺序

在 `Builder.getBuilder` 的 `PluginBuilder` 中依次返回 `urlPlugin`、`injectPlugin` 与 `stylePlugin`，以便解析样式 URL 与 `MODULE_INJECT_LINK` 动态模块：

```js
import { Builder } from "snail.rollup";
import urlPlugin from "snail.rollup-url";
import injectPlugin from "snail.rollup-inject";
import stylePlugin from "snail.rollup-style";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options),
    injectPlugin(component, context, options),
    stylePlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 编译 import 的样式文件 | `stylePlugin` | [api.md](api.md#styleplugin) |
| 生成动态注入 `<link>` 的代码 | `buildAddLinkCode` | [api.md](api.md#buildaddlinkcode) |
| 动态注入模块 id 常量 | `MODULE_INJECT_LINK` | [api.md](api.md#module_inject_link) |
| 获取样式处理器（Vue 复用） | `getStyleProcessor` | [processor.md](processor.md#getstyleprocessor) |
| 追加 `@import` 备选查找路径 | `STYLE_EXTEND_PATHS` | [processor.md](processor.md#style_extend_paths) |
| 样式编译结果与处理器接口 | `StyleTransformResult` / `IStyleProcessor` | [processor.md](processor.md#styletransformresult) |

## 模块文档（2 份）

- [api](api.md): `stylePlugin` / `MODULE_INJECT_LINK` / `buildAddLinkCode` 及示例、常见错误
- [processor](processor.md): `getStyleProcessor` / `STYLE_EXTEND_PATHS` / `StyleTransformResult` / `IStyleProcessor`

## 文档范围与约定

- 只为 `src/index.ts` 明确导出的 7 个公开符号写文档；`src/components/preprocessors.ts` 未导出符号不写文档，也禁止 deep import。
- 文档由 AI 直接阅读源码注释、类型定义与测试撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
