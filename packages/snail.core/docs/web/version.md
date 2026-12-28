# 方法

## useVersion

**核心用途**：创建版本管理器，自动为 URL 追加版本查询参数，并支持按文件配置固定版本地址。

**解决什么问题**：静态资源刷新缓存的常见做法是给 URL 附加版本号；本管理器统一处理「全局版本」「单文件版本」「已有版本跳过」三种规则，并可与 [script](./script.md#script) 联动做脚本版本控制。

```ts
function useVersion(
    options?: Partial<VersionOptions> & Pick<ScopeOptions, "global">
): IVersionManager & IScope
```

- `options`：见 [VersionOptions](#versionoptions) 与 [ScopeOptions](../common/scope.md#scopeoptions)。
- 返回：`IVersionManager & IScope`，`type` 为 `"IVersionManager"`，`Object.freeze` 冻结；销毁时清空文件级版本配置。
- 实例方法见 [IVersionManager](#iversionmanager)；**方法名源码即拼写为 `formart`**（非 `format`）。
- `formart` 规则：
  1. 若 `file` 已包含版本查询参数（`queryMap.get(query) !== null`），原样返回 `file`；
  2. 若存在文件级配置，以配置 URL 的 `file` 为文件地址，合并 query / hash（不覆盖原有键），再返回；
  3. 否则在现有 query 上追加 `query=version`；
  4. 最终拼接为 `${file}?${queryMap}` 或 `${file}?${queryMap}#${hash}`。
- **注意**：三个方法在管理器销毁后调用均抛 `xxx: manager destroyed.`。

## version

**核心用途**：全局版本管理器，等价于 `useVersion({ global: true })`。

```ts
const version: IVersionManager = useVersion({ global: true });
```

## configVersion

**核心用途**：设置全局版本默认配置。

```ts
function configVersion(options: Partial<VersionOptions>): IVersionManager
```

- `options`：见 [VersionOptions](#versionoptions)；经 `checkVersionOptions` 清洗后 `Object.assign` 到全局 `VERSION_CONFIG`。
- 返回：全局 [version](#version) 管理器。
- **注意**：已创建的 [useVersion](#useversion) 实例在构造时已冻结自身 options，不受后续 `configVersion` 影响；全局 `version` 实例读取 `VERSION_CONFIG` 是在每次调用时读取，会受到影响。

# 类型定义

## IVersionManager

```ts
/**
 * 版本管理器接口。
 */
export interface IVersionManager {
    /**
     * 获取版本值
     * @param needQuery `false` 返回 `version`；`true` 返回 `query=version`
     * @returns 版本值，未设置则返回全局的
     */
    getVersion(needQuery?: boolean): string;
    /**
     * 添加文本版本；满足特定文件走固定版本规则
     * @param file 文件路径：绝对路径，不区分大小写；忽略 url 的 query 和 hash
     * @param url 带有版本的 url 地址
     * 返回管理器自身
     */
    addFile(file: string, url: string): IVersionManager;
    /**
     * 格式化url，自动加上版本查询参数
     * - 已配置文件版本（忽略file的query、hash），则直接返回对应的fileUrl
     * - 未配置文本版本，则将配置的version信息追加到url中
     */
    formart(url: string): string;
}
```

## VersionOptions

```ts
/**
 * 版本配置选项。
 */
export type VersionOptions = {
    /**
     * 版本的查询参数名，默认_sv
     */
    query: string;
    /**
     * 版本的默认值，默认new Date().getTime()
     */
    version: string;
};
```

- 实现默认：`query` 为 `"_snv"`（注释写 `_sv`），`version` 为模块加载时生成一次的时间戳字符串。

# 示例

```ts
import { useVersion, configVersion, version } from "snail.core";

configVersion({ query: "_v", version: "20261228" });
version.getVersion();      // "20261228"
version.getVersion(true);  // "_v=20261228"

version.addFile("/app.js", "https://cdn.example.com/app.js?v=fixed");
version.formart("/app.js?a=1#top");
// "https://cdn.example.com/app.js?a=1&v=fixed#top"

const isolated = useVersion({ version: "1.0.0" });
isolated.formart("/assets/a.css"); // "/assets/a.css?_snv=1.0.0"
```

# 常见错误

- 把方法名写成 `format`；源码接口与实现均为 `formart`（历史拼写），调用 `format` 会报方法不存在。
- 期望 `configVersion` 改变已通过 `useVersion()` 创建的实例版本；实例配置在创建时即冻结，需用 `options` 或在创建前调用 `configVersion`。
- 传相对路径给 `addFile` 却期望区分大小写匹配；`addFile` 内部按 `url.parse(file).file.toLowerCase()` 存储，匹配不区分大小写。
- 期望 `formart` 覆盖 URL 中已有的版本参数；已存在该 query 参数时会直接原样返回，不重复追加。

