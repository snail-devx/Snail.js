# 方法

## urlPlugin

```ts
/**
 * url注入插件：
 * - 支持通过在 import 模块时，指定 url参数，然后返回url地址字符串
 * - url地址，基于siteRoot和srcRoot进行动态分析构建
 * - 如 import cssUrl from "./xxx/styles/x.css?url" ；最终生成代码 const cssUrl="/xxx/styles/x.css";
 * @param component 打包组件配置选项
 * @param context 组件打包上下文；用于一些资源共享
 * @param options 全局打包配置选项：约束siteRoot、srcRoot等
 * @returns rollup插件实例
 */
export default function urlPlugin(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): any;
```

符合 [PluginBuilder](../../snail.rollup/docs/types.md#pluginbuilder) 签名，可直接作为 `Builder.getBuilder` 的插件回调返回值。实现增量：

- `resolveId`：忽略入口模块（`!importer`）；仅处理 `query.url` 存在的模块，且仅支持 `type: "src"`；句柄链全部未返回非空字符串时回退 `context.forceFileExt(url)`。
- `load`：处理 `FLAG.URLVERSION_MODULE`（`version.formart` 追加版本）与 `FLAG.URL_MODULE`（原样输出）前缀的 id。

## buildUrlResolve

```ts
/**
 * 构建URL注入解析结果
 * @param id 模块id
 * @param needVersion 是否需要追加版本号，针对资源文件时返回url时需要
 * @returns rollup模块解析结果
 */
export function buildUrlResolve(id: string, needVersion: boolean): { id: string, external: false };
```

`needVersion` 为 `true` 时给 `id` 加 `FLAG.URLVERSION_MODULE`（`"URL_VERSION:"`）前缀，否则加 `FLAG.URL_MODULE`（`"URL:"`）前缀；由 `urlPlugin.load` 接管输出。

# 常量

## URL_HANDLES

```ts
/**
 * URL处理句柄
 * - 对生成的URL地址做二次处理
 * - 升序执行句柄方法，返回『非空字符串』则中断执行；否则继续执行下一个句柄方法
 * - 若数组中所有方法未返回『非空字符串』，则使用内置规则处理： context.forceFileExt(url);
 */
export const URL_HANDLES: Array<((url: string) => string | undefined)> = [];
```

进程级可变数组；非函数项被跳过。

# 示例

```ts
import { Builder } from "snail.rollup";
import urlPlugin, { URL_HANDLES } from "snail.rollup-url";

URL_HANDLES.push(url => `/static${url}`);
const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => [
    urlPlugin(component, context, options)
]);
export default await builder.buildFromCmd();
```

# 常见错误

- `resolve url failed: not support module.type value. type:net.`：网络路径或 npm 包不应附加 `?url`。
- `resolve module failed: src module not exists.`：相对路径文件在 `srcRoot` 下不存在（含扩展名补偿规则，见 [resolveModule](../../snail.rollup/docs/types.md#icomponentcontext)）。
