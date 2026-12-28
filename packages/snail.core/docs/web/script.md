# 方法

## useScript

**核心用途**：创建脚本管理器，支持动态注册与加载 JS 模块，并支持通过 `#锚点` 钻取导出对象。

**解决什么问题**：在运行时按需加载 AMD / UMD / IIFE 脚本，统一处理脚本 origin、版本参数、依赖加载、循环依赖检测、缓存复用与作用域销毁；**不支持 CMD 的 `require`**（同步加载，内部强制报错）与 ES `import()`。

```ts
function useScript(
    options?: Partial<ScriptOptions> & Pick<ScopeOptions, "global">
): IScriptManager & IScope
```

- `options`：见 [ScriptOptions](#scriptoptions) 与 [ScopeOptions](../common/scope.md#scopeoptions)。
- 返回：`IScriptManager & IScope`，`type` 为 `"IScriptManager"`，`Object.freeze` 冻结；销毁时清空本实例注册的脚本与加载任务缓存。
- 实例方法见 [IScriptManager](#iscriptmanager)。实现差异：`register` 返回的 `IScope` 销毁时仅注销本次注册的脚本；`loads` 以 `Promise.all` 并发加载，空数组 reject `"ids must be an array and cannot ben empty"`。
- `load` 解析流程：
  1. 拆分 `#` 锚点：单个 `#components.dialog` 返回钻取结果；多个 `#a#b` 返回 `{ a: ..., b: ... }`；
  2. 当前实例未注册时，尝试委派给全局 [script](#script)；仍未注册则以 `id` 作为脚本 URL 就地注册；
  3. 若 `ScriptFile.exports` 已存在，直接返回（或钻取），不再加载；
  4. 若 `ScriptFile.load` 存在，调用自定义加载函数；否则用 `options.version.formart(file.url)` 附加版本后下载并以 `new Function` 执行；
  5. `LOADTASKMAP` 按脚本 id 缓存加载 Promise，避免重复请求；检测到加载链循环时 reject `dead loop load script[...]`。
- 模块格式支持：`define` 被拦截为 AMD 加载器（支持依赖数组 / 字符串、`exports` 依赖，忽略 `define` 的 id 参数并输出 `console.warn`）；`require` 被拦截并强制 reject；IIFE 从拦截的 `globalThis` 取第一个 key 或函数返回值作为导出；`window` 未拦截以避免 Vue 等库报错。
- **注意**：`register` 传入的字符串 id 会转小写；`formScriptUrl` 同源时 id 取 pathname 小写，跨源时取 `origin + pathname` 小写。

## script

**核心用途**：全局脚本管理器，等价于 `useScript({ global: true })`。

```ts
const script: IScriptManager = useScript({ global: true });
```

- 各实例 `load` 在当前实例未注册脚本时会委派到全局 `script`，实现跨作用域复用。

## configScript

**核心用途**：设置全局脚本配置，并返回全局管理器。

```ts
function configScript(options: Partial<ScriptOptions>): IScriptManager
```

- `options`：见 [ScriptOptions](#scriptoptions)；清洗后 `Object.assign` 到全局 `SCRIPT_CONFIG`。
- 返回：全局 [script](#script)。
- **注意**：已创建的 `useScript` 实例在构造时已冻结自身 options，不受后续修改影响。

# 类型定义

## IScriptManager

```ts
/**
 * 脚本管理器接口。
 */
export interface IScriptManager {
    /**
     * 注册脚本
     * - 重复注册同一脚本，报错
     * @param files 脚本文件数组（为 string 时为脚本 url，脚本 id 则转小写）
     * 返回脚本句柄，支持对注册的脚本做销毁等操作
     */
    register(...files: (string | ScriptFile)[]): IScope;
    /**
     * 指定脚本是否已注册
     * - id（去除锚点）未注册，则id作为脚本url构建脚本Id（转小写）再次判断
     * @param id 脚本id；传入模块名（如：vue），或者脚本url地址（如：/xx/xhs/test.js）
     * @param referUrl 参照url地址。当id为脚本url为相对路径时，基于referUrl分析具体的绝对路径
     */
    has(id: string, referUrl?: string): boolean;
    /**
     * 加载指定脚本：获取脚本内容并执行，返回export对象信息
     * - 若id（去除锚点）未注册，则id作为脚本url地址就地注册脚本（id为url转小写）
     * - 若当前scope未注册此脚本，则尝试从全局的scipt执行加载
     * @param id 脚本id；传入模块名（如：vue），或者脚本url地址（如：/xx/xhs/test.js）
     * - id 支持锚点模式，逐级钻取export下的key信息，如 #components.dialog
     * - id 锚点支持批量，使用#号分隔，如 #components.dialog#components.follow#components.isFunction
     * @remarks 若脚本依赖其他脚本，依赖脚本在当前scope未注册，则会从global中查找
     * @returns 解析后的脚本对象
     */
    load<T>(id: string, loadOptions?: Partial<ScriptLoadOptions>): Promise<T>;
    /**
     * 批量加载脚本：获取脚本内容并执行，返回export对象信息
     * - 若id（去除锚点）未注册，则id作为脚本url地址就地注册脚本（id为url转小写）
     * - 若当前scope未注册此脚本，则尝试从全局的scipt执行加载
     * @param ids 脚本id集合：传入模块名（如：vue），或者脚本url地址（如：/xx/xhs/test.js）
     * - id 支持锚点模式，逐级钻取export下的key信息，如 #components.dialog
     * - id 锚点支持批量，使用#号分隔，如 #components.dialog#components.follow#components.isFunction
     * @remarks 若脚本依赖其他脚本，依赖脚本在当前scope未注册，则会从global中查找
     * @returns 解析后的脚本对象，按照 ids 顺序返回
     */
    loads(ids: string[], loadOptions?: Partial<ScriptLoadOptions>): Promise<any[]>;
}
```

## ScriptOptions

```ts
/**
 * 脚本管理器配置选项。
 */
export type ScriptOptions = {
    /**
     * 脚本文件所在的服务器
     * - 优先级：`scope → global → location.origin`
     */
    origin: string;
    /**
     * 脚本的版本管理器；不传入则使用全局 [version](./version.md#version)
     */
    version: IVersionManager;
};
```

## ScriptFile

```ts
/**
 * 脚本文件描述。
 */
export type ScriptFile = {
    /**
     * 脚本id；可选值：
     * - node_modules下的模块名，如vue
     * - null，此时取url值的路径值小写
     */
    id?: string;
    /**
     * 脚本文件网络路径地址
     * - 脚本推荐umd模式
     * - 最终和orign配合得到最终的下载地址
     */
    url?: string;
    /**
     * 脚本导出模块
     * - 可在register时传入，即可避免load时重复加载
     * - 为undefined时，基于load动态获取脚本解析exports对象
     */
    exports?: object | undefined;
    /**
     * 自定义的脚本加载
     * - 可在register时传入，进行脚本的自定义加载
     * - 为undefined时，基于url动态加载脚本
     * @returns 脚本加载任务
     */
    load?: () => Promise<any>;
};
```

- exports 与 load 同时存在时以 exports 为准，并清空 url。

## ScriptLoadOptions

```ts
/**
 * 脚本加载配置选项，通常由内部维护，调用方一般无需传。
 */
export type ScriptLoadOptions = {
    /**
     * 加载过的脚本id集合，用于判断 循环加载 使用
     */
    ids: string[];
    /**
     * 参照url地址
     * - 当加载脚本id为脚本url为相对路径时，基于referUrl分析具体的绝对路径
     */
    refer?: string;
};
```

- 加载脚本内部依赖时会传入当前脚本 `url` 作为 `refer`。

# 示例

```ts
import { useScript, configScript } from "snail.core";

configScript({ origin: "https://cdn.example.com" });

const sm = useScript();
const handle = sm.register(
    "vue",
    { id: "utils", exports: { formatDate: () => "2026-12-28" } }
);

const Vue = await sm.load("vue");
const fmt = await sm.load("utils#formatDate");
const [a, b] = await sm.loads(["vue", "utils"]);

handle.destroy(); // 注销本次注册的脚本
sm.destroy();     // 清空管理器
```

# 常见错误

- 用 CMD 写法（`define(function(require, exports, module) { require("./a.js") })`）加载脚本；`require` 被强制拦截并 reject，且 `module` 为 `undefined`。
- 期望 ES Module 的 `import()` 动态导入可用；当前不支持。
- 重复 `register` 同一个脚本 id，期望覆盖；源码明确报错 `files[${id}] has been registered`，需先销毁旧注册作用域。
- 锚点写成 `#a#b` 期望返回第一个匹配值；多个 `#` 会返回以锚点名称为键的对象，单个锚点才直接返回钻取值。
- `ScriptFile` 同时提供 `exports` 和 `load`，期望执行 `load`；`exports` 优先，注册时会清空 `load` 与 `url`。
- 依赖脚本形成环（A 依赖 B、B 依赖 A）期望自动跳过；会 reject `dead loop load script[...]`。

