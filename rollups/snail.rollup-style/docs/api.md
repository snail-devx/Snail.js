# 方法

## stylePlugin

```ts
/**
 * 样式管理插件：
 *  - 编译css、less等样式文件
 *  - 自动提取使用到的图片等静态资源，并做版本管理
 *  - 自动钻取依赖样式文件，并进行依赖校正
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function stylePlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): InputPluginOption;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名，须与 `snail.rollup-url` 配合使用。实现增量：

- `resolveId`：仅处理有 `importer` 的样式模块；`net` 返回 `buildUrlResolve(module.id, false)`；`src` 强校验 `srcRoot` 边界、强制 `.css` 后缀，仅 `component.root` 下模块加入 `transformMap`；其余类型触发规则报错。
- `watchChange(id)`：自身或 `dependencies` 命中时清除 `writed` / `css` / `map`。
- `transform`：仅处理 `transformMap` 命中的模块，编译结果缓存到 `StyleTransformResult`，并监视自身与 `@import` 依赖文件。
- `buildEnd(error)`：无错误时写 `.css` 与可选 `.css.map`，随后清空缓存。

## buildAddLinkCode

```ts
/**
 * 构建添加link标签的代码
 * - 内部使用 import addLink from "${MODULE_INJECT_LINK}"; addLink(url);
 * @param url 样式文件 URL
 * @returns 注入代码；url为空时返回 undefined
 */
export function buildAddLinkCode(url: string): string;
```

生成的 importing 语句依赖 `snail.rollup-inject` 解析 [MODULE_INJECT_LINK](#module_inject_link)。

# 常量

## MODULE_INJECT_LINK

```ts
/** 模块名：动态注入link标签 */
export const MODULE_INJECT_LINK = `${FLAG.DYNAMIC_MODULE}SNAIL_ADD_LINK`;
```

模块加载时若 `snail.rollup-inject` 的 `hasDynamicModule(MODULE_INJECT_LINK)` 为 `false`，自动 `registerDynamicModule` 注册运行时 `addLink` 代码：按 `href` 小写缓存 `<link>` 元素，自动追加 `version.getVersion(true)` 版本参数。

# 示例

```ts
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

# 常见错误

- `resolve style failed: not support module.type value. type:npm.`：npm 样式无法推导 URL。
- `@import file in style file is not exists`：`url()` 引用的物理文件不存在。
- `please use "snail.rollup-style" to resolve style file.`：缺少 `stylePlugin`。
