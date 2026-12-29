# 方法

## assetPlugin

```ts
/**
 * 资源管理插件
 * - 自动进行组件资源依赖管理、相同项目下资源copy
 * - 资源版本管理,import时返回带有版本的url地址，方便外部使用
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function assetPlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): InputPluginOption;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名，须与 `snail.rollup-url` 的 `urlPlugin` 配合使用。实现增量：

- `buildStart`：注册 `component.assets` 到 [AssetManager](../../snail.rollup/docs/asset-manager.md) 并监视，拦截 `context.assets.push` 以自动监视后续追加的资产。
- `watchChange(id)`：清除 `assetMgr.find(id)` 命中条目的 `writed` 标记。
- `resolveId(source, importer)`：入口模块（`!importer`）与非资产模块直接跳过；`net` 返回 `buildUrlResolve(module.id, true)`；`src` 校验 `srcRoot` 边界，仅 `component.root` 下资源推入 `context.assets`，返回 `buildUrlResolve(url, true)`。
- `buildEnd(error)`：无错误且资产非空时，逐个复制 `writed !== true` 的资产并置 `writed = true`。

# 示例

```ts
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

# 常见错误

- `resolve asset failed: not support module.type value. type:npm`：仅 `net` / `src` 资产可解析。
- 版本参数未生效：确认 `urlPlugin` 在 `assetPlugin` 之前，且 `snail.core` 的 `configVersion` 在构建前调用。
