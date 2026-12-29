# 方法

## Builder.getDefaultOptions

```ts
/**
 * 获取默认的构建器配置对象
 * @param root 项目根目录；用于构建siteRoot等参数
 * @returns 构建器配置对象；构建规则
 * - srcRoot 为 root+src
 * - siteRoot 为 root+dist
 * - distRoot 为 root+dist
 * - isProduction 为 process.env.NODE_ENV === "production"
 */
static getDefaultOptions(root: string): BuilderOptions;
```

返回经 `checkBuilder` 校验的默认配置，不冻结；`root` 必须存在，`srcRoot` 必须存在。

## Builder.getFileOptions

```ts
/**
 * 获取基于文件的构建器配置对象
 * - root必填；若srcRoot、siteRoot、distRoot为空，则构建默认，规则和getDefaultOptions一致
 * @param file 文件路径，绝对路径，如 snail.rollup.js
 * @returns 构建器配置对象
 */
static async getFileOptions(file: string): Promise<BuilderOptions>;
```

通过动态 `import` 加载配置文件；支持 `export default` 或直接导出配置对象。

## Builder.getBuilder

```ts
/**
 * 获取构建器对象
 * @param options   打包全局配置选项
 * @param plugin    插件构建器：组件打包时，执行此方法，构建组件打包所需插件
 * @returns 构建器对象
 */
static getBuilder(options: BuilderOptions, plugin: PluginBuilder): IRollupBuilder;
```

校验并冻结 `options`（`Object.freeze(Object.assign(Object.create(null), options))`），`plugin` 必须为函数；返回实现 [IRollupBuilder](types.md#irollupbuilder) 的实例。校验失败条件见 [常见错误](#常见错误)。

## build

见 [IRollupBuilder.build](types.md#irollupbuilder) 与实现增量：

- 先校验 `components` 与 `commonLib`（详见 [BuilderOptions](types.md#builderoptions) / [CommonLibOptions](types.md#commonliboptions)），再合并公共库，顺序为：组件自身 `isCommonLib` 转换项 → 参数 `commonLib` → `options.commonLib`。
- 按 [ComponentOptions](types.md#componentoptions) 的默认值与路径规则整理每个组件，为每个组件创建独立 [IComponentContext](types.md#icomponentcontext) 并调用 `component.init.call(component, component, options, context)`，随后冻结组件。
- 插件数组顺序固定为 `startPointPlugin` → `plugin(...)` → `endpointPlugin`。
- 输出固定 `amd: { forceJsExtensionForImports: true }`、`freeze: false`、`externalLiveBindings: false`、`interop: component.interop || "default"`、`globals: (id) => context.globals[id]?.name`；`onwarn` 忽略 `UNKNOWN_OPTION`。

## buildProject

见 [IRollupBuilder.buildProject](types.md#irollupbuilder) 与实现增量：

- 按顺序遍历 `projects`（避免并发日志交错），先 `resolve(options.root, project)`，再加载项目文件与 `projectDeps`。
- `projectDeps` 相对项目文件所在目录解析，只加载一层依赖、不递归钻取依赖项目的依赖配置；依赖项目中 `isCommonLib: true` 的组件经路径标准化后作为 `commonLib` 传入 `build`。

## buildFromCmd

见 [IRollupBuilder.buildFromCmd](types.md#irollupbuilder) 与实现增量：

- 使用 `minimist(process.argv.slice(2))` 解析 `--project`，支持单个字符串或空格分隔的多个值，内部调用 `buildProject`。
- 未传有效 `--project` 时报错：`--project argument invalid. example: --project ./.projects/common.js ./.projects/service.js`。

# 示例

```js
// rollup.config.js（ESM）
import { Builder } from "snail.rollup";

const options = await Builder.getFileOptions("./snail.builder.js");
const builder = Builder.getBuilder(options, (component, context, options) => []);
export default await builder.buildFromCmd();
```

# 常见错误

- `options must be an object.` / `options.root must be a non-empty string.` / `options.root not exists.`
- `options.srcRoot not exists.`
- `distRoot must be child of siteRoot.`
- `options.commonLib[i] invalid: id`/`id is duplicated.`/`url must be a valid url.`
- `plugin must be a function`
- `components[i] invalid: src must be child of srcRoot.`/`root must be child of srcRoot.`/`format must be one of amd,cjs,es,iife,system,umd.`
- `components[i].assets[j] invalid: dist must be child of siteRoot.`
- `projects must be a non-empty array.` / `projects[i] is invalid: must be a non-empty string.` / `project not exists.`
