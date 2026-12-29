# snail.rollup-vue 文档总索引

> `snail.rollup` 的 Vue SFC 编译插件（版本见 [package.json](../package.json) 的 `version`），`src/index.ts` 仅默认导出 `vuePlugin`，1 份 API 文档。

与 [AI 使用指南](ai-usage.md) 平级；机器可读索引见包根目录 `llms.txt`，AI 协作规则见 `AGENTS.md`。

## 依赖安装与环境初始化

本节是三方项目接入 `snail.rollup-vue` 的**唯一权威步骤**，包内 `README.md`、`AGENTS.md` 与 [AI 使用指南](ai-usage.md) 均引用此处，不再重复展开。

### 依赖安装

```bash
pnpm add @vitejs/plugin-vue @vue/compiler-sfc snail.core snail.rollup snail.rollup-script snail.rollup-style vue snail.rollup-inject snail.rollup-url snail.rollup-asset
```

`package.json` 的直接 `dependencies` 为 `@vitejs/plugin-vue ^5.2.3`、`@vue/compiler-sfc ^3.5.13`、`snail.core >=3.0.1`、`snail.rollup >=3.0.1`、`snail.rollup-script >=3.0.1`、`snail.rollup-style >=3.0.1`；`vue` 与 `snail.rollup-inject` / `-url` / `-asset` 在包内声明为 `devDependencies`，但运行时分别用于 `vue/compiler-sfc`、`buildAddLinkCode` 注入与资源处理，须由使用方安装。不得安装自身，无全局安装 API。

### 初始化顺序

在 `Builder.getBuilder` 的 `PluginBuilder` 中组合 url、inject、asset、script、style 与 vue 插件：

```js
import { Builder } from "snail.rollup";
import urlPlugin from "snail.rollup-url";
import injectPlugin from "snail.rollup-inject";
import assetPlugin from "snail.rollup-asset";
import scriptPlugin from "snail.rollup-script";
import stylePlugin from "snail.rollup-style";
import vuePlugin from "snail.rollup-vue";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options),
    injectPlugin(component, context, options),
    assetPlugin(component, context, options),
    scriptPlugin(component, context, options),
    stylePlugin(component, context, options),
    vuePlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

## 入口速查


| 需求 | 推荐入口 | 文档 |
| ---- | -------- | ---- |
| 编译 Vue 组件并提取合并 CSS | `vuePlugin` | [api.md](api.md#vueplugin) |

## 模块文档（1 份）

- [api](api.md): `vuePlugin` 及示例、常见错误

## 文档范围与约定

- 只为 `src/index.ts` 默认导出的 `vuePlugin` 写文档；`VueStyleTransformResult` 与 `parseVueRequest` 未导出，不写文档，也禁止 deep import。
- 文档由 AI 直接阅读源码注释、类型定义与测试撰写，不维护生成脚本；注释与实现冲突时以实现为准并注明。
