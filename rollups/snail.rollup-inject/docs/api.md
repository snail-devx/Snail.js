# 方法

## injectPlugin

```ts
/**
 * 动态脚本注入插件：
 * - 全局注入脚本module
 * - 内置脚本module管理
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function injectPlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): InputPluginOption;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名。实现增量：

- `resolveId(source, importer)`：仅当 `importer` 存在且 `source` 已在 `DYNAMIC_MODULES` 中注册时返回 `{ id: source, external: false }`，并调用 `context.traceModule(PLUGINNAME, "dynamic", ...)`。
- `load(id)`：已注册时返回 `DYNAMIC_MODULES[id]` 代码字符串。

## hasDynamicModule

```ts
/**
 * 动态模块是否已注册
 * @param id 模块id，区分大小写，确保唯一
 * @returns 已注册返回true；否则返回false
 */
export function hasDynamicModule(id: string): boolean;
```

`id` 去空格后须为非空字符串，否则抛错。

## registerDynamicModule

```ts
/**
 * 注册动态注入模块
 * - 解决某些插件需要动态注入一些代码的情况
 * - 重复引入时，抽取成模块，方便代码复用
 * @param id 模块id，区分大小写，确保唯一
 * @param code 动态模块代码
 */
export function registerDynamicModule(id: string, code: string): void;
```

`id` 与 `code` 均须为非空字符串；重复注册抛 `module[${id}] has been registered.`。不校验 `FLAG.DYNAMIC_MODULE` 前缀，但建议与 `snail.rollup` 的保护规则保持一致使用 `DMI:` 前缀。

## removeDynamicModule

```ts
/**
 * 移除动态注入的模块
 * @param id 模块id，区分大小写，确保唯一
 */
export function removeDynamicModule(id: string): void;
```

`id` 去空格后须为非空字符串；移除不存在的 id 不报错。

# 示例

```ts
import { Builder } from "snail.rollup";
import injectPlugin, { registerDynamicModule } from "snail.rollup-inject";

registerDynamicModule("DMI:AddStyle", `export default 100;`);
const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    injectPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

# 常见错误

- `please use "snail.rollup-inject" to resolve dynamic module.`：缺少插件或未注册对应 id。
- `module[DMI:AddStyle] has been registered.`：重复注册，需先 `removeDynamicModule`。
