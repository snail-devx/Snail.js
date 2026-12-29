# 常量

## FLAG

```ts
/**
 * 常量：一些基础的标记信息，作为固化规则对外提供
 */
export const FLAG = Object.freeze({
    /** 动态模块标识 */
    DYNAMIC_MODULE: "DMI:",
    /** URL模块标识 */
    URL_MODULE: "URL:",
    /** 带有URL+版本号的模块标记 */
    URLVERSION_MODULE: "URL_VERSION:"
});
```

`DMI:` 由 `snail.rollup-inject` 消费，`URL:` / `URL_VERSION:` 由 `snail.rollup-url` 消费；`endpointPlugin` 直接以 `source.startsWith(...)` 判定，防止外部绕过插件直接使用。

# 方法

## buildDist

```ts
/**
 * 构建输出路径
 * - 基于options的srcRoot和src路径比对构建
 * @param options 构建器配置选项；约束了srcRoot和distRoot
 * @param src 要构建输出路径的文件；绝对路径，或者相对srcRoot路径
 * @returns 输出路径
 */
export function buildDist(options: BuilderOptions, src: string): string;
```

相对路径按 `srcRoot` 解析，再求相对 `srcRoot` 的路径并映射到 `distRoot`，保持同目录结构。

## buildNetPath

```ts
/**
 * 构建文件的网络地址
 * - 基于options.siteRoot做路径构建
 * - 用于生成网络路径，方便组件动态加载
 * @param options 构建器配置选项；约束了siteRoot
 * @param dist 要构建网络路径的文件；绝对路径，或者相对distRoot路径；确保在siteRoot路径下
 * @returns 格式化好的网络路径
 */
export function buildNetPath(options: BuilderOptions, dist: string): string;
```

`dist` 不在 `siteRoot` 下时抛错；返回值以 `/` 开头、分隔符统一为 `/`。

## forceExt

```ts
/**
 * 强制文件路径；若不是则替换掉
 * @param file 要换或追的文件
 * @param extName 期望的输出文件后缀名，如“.ts” ；不传则使用src中的后缀名
 */
export function forceExt(file: string, extName: string): string;
```

用正则替换 `file` 中首次出现的扩展名；`extName` 为空时原样返回，传入时自动补足前导 `.`。

# 示例

```ts
import { Builder, FLAG, buildDist, buildNetPath, forceExt } from "snail.rollup";

const options = Builder.getDefaultOptions("/proj");
const dist = forceExt(buildDist(options, "./src/index.ts"), ".js");
const url = buildNetPath(options, dist); // "/index.js"
FLAG.DYNAMIC_MODULE; // "DMI:"
```
