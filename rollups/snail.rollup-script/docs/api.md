# 方法

## scriptPlugin

```ts
/**
 * 脚本管理插件：
 * - 完成ts、js等脚本管理和编译
 * - 完成脚本依赖资源管理
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function scriptPlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): InputPluginOption;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名。实现增量：构造时固化 `component.commonLib`，以 `component.src.toLowerCase()` 作为入口 key；`resolveId` 做公共库 / 边界校验并填充 `context.globals`，`load` 读取 `transformMap` 中的本地脚本，`transform` 监视文件并调用 `transformScript`。

## transformScript

```ts
/**
 * 转译js脚本：
 * - 使用esbuild进行ts编译
 * - 使用babel进行js编译
 * @param code 代码脚本
 * @param id 模块id
 * @param component 打包组件配置选项
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns 转码编译结果
 */
export async function transformScript(code: string, id: string, component: ComponentOptions, options: BuilderOptions): Promise<ModuleTransformResult>;
```

仅 `.ts` 扩展名走 esbuild；随后无论扩展名均执行 Babel（`configFile` 为 `options.root/.babelrc.json`）。返回 `{ code, map }`，不含 `dependencies`。

# 示例

```ts
import { Builder } from "snail.rollup";
import scriptPlugin, { transformScript } from "snail.rollup-script";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    scriptPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

# 常见错误

- `dead loop import entry script: <importer>`：出现指向入口脚本自身的引用。
- `import script must be child of componentRoot: it is child of srcRoot but not commonLib.`
- `import network script must be commonLib: cannot load code from network.`
