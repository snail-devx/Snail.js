# 方法

## vuePlugin

```ts
/**
 * 编译vue文件：
 * - 编译script脚本：支持js、ts等脚本
 * - 样式文件独立文件编译输出：依赖的静态资源自动管理
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function vuePlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): InputPluginOption;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名，返回 `{ ...originPlugin, ...rullupPlugin }`（`originPlugin` 为 `@vitejs/plugin-vue` 实例，强制 `isProduction: true`）。实现增量：

- `cssChunkSrc` = `dirname(component.src)` + `options.cssChunkFolder || "./styles"` + `<组件文件名>.vue.css`；`cssChunkDist` / `cssChunkUrl` 由 `context.buildPath` 推导。
- `compiler.parse` 拦截：强制 `<style>` 与 `<script>` 声明 `lang`，维护 `cssChunkMap`。
- `resolveId`：无 query 的 `.vue` 模块按 `component.root` 与 `net` 规则校验后直接返回物理路径；其他走原生插件。
- `transform`：style 片段经 [getStyleProcessor](../../snail.rollup-style/docs/processor.md#getstyleprocessor) 编译并返回 [buildAddLinkCode](../../snail.rollup-style/docs/api.md#buildaddlinkcode)；script 片段与 `.vue` 编译结果经 [transformScript](../../snail.rollup-script/docs/api.md#transformscript) 转译。
- `buildEnd`：按 `cssChunkMap` 合并写入 `cssChunkDist`；源码注释指出 CSS sourcemap 合并未实现。

# 示例

```ts
import { Builder } from "snail.rollup";
import urlPlugin from "snail.rollup-url";
import injectPlugin from "snail.rollup-inject";
import stylePlugin from "snail.rollup-style";
import vuePlugin from "snail.rollup-vue";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options),
    injectPlugin(component, context, options),
    stylePlugin(component, context, options),
    vuePlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

# 常见错误

- `.vue file must set lang attribute value in style tag.` / `.vue file must set lang attribute value in script tag.`
- `import vue component failed: cannot load from network path.`
- `import vue component failed: file must be child of componentRoot.`
