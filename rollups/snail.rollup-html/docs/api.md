# 方法

## htmlPlugin

```ts
/**
 * 资源管理插件
 * - 自动管理组件视图文件，将js内容注入到html页面中
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @param injectScript js注入到html页面的脚本片段
 * - 打包组件时自动分析html页面中的特定标记，将器替换成js代码
 * - 特定标记为“${InjectScript}”，不区分大小写
 * @returns rollup插件实例
 */
export default function htmlPlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions, injectScript: string): InputPluginOption;
```

前 3 个参数与 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 一致，但多了必填的 `injectScript`，须在回调中包装调用。实现增量：

- `buildStart`：对 `component.views` 逐个 `addWatchFile(view.src)`。
- `watchChange(id)`：清除 `viewMgr.find(id)` 命中视图的 `writed`。
- `generateBundle`：无视图时直接返回；读取模板，替换首个 `${InjectScript}`（`/i`）为 `injectScript` 并移除后续匹配，再调用可选 `view.handle`，最后 `context.writeFile(view.dist, content)` 并置 `writed = true`。不使用 `emitFile`。

# 示例

```ts
import { Builder } from "snail.rollup";
import { version } from "snail.core";
import htmlPlugin from "snail.rollup-html";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    htmlPlugin(component, context, options, `<script src="${version.formart(component.url)}"></script>`)
]);
export default await builder.buildFromCmd();
```

# 常见错误

- `injectScript must be a non-empty string.`：`injectScript` 为空。
- `please use "snail.rollup-html" to write view file.`：缺少插件或视图输出路径不存在。
