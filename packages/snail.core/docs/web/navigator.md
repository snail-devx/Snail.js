# 方法

## useNavigator

**核心用途**：基于 `navigator.userAgent` 判断设备类型与操作系统，并挂载 [IScope](../common/scope.md#iscope)。

**解决什么问题**：为 PC / 移动端 / 微信浏览器及常见操作系统的差异化适配提供统一判断入口；注释中提及「设备获取（如录音、蓝牙等）」目前尚未实现，当前仅提供 `getDevice` 与 `getOS`。

```ts
function useNavigator(options?: Pick<ScopeOptions, "global">): INavigator & IScope
```

- `options`：见 [ScopeOptions](../common/scope.md#scopeoptions)。
- 返回：`INavigator & IScope`，`type` 为 `"INavigator"`；未做 `Object.freeze`。
- **注意**：依赖浏览器的 `window.navigator.userAgent`；无 `window` 或非浏览器环境（SSR / Node）直接调用会抛 `ReferenceError`，源码中 `if (window.navigator && window.navigator.userAgent)` 未做 `typeof window` 保护。

## getDevice

**核心用途**：获取设备类型。

**解决什么问题**：把微信浏览器作为特殊设备类型单独识别，方便微信生态适配；其余按移动端与 PC 区分。

```ts
function getDevice(): "pc" | "mobile" | "wechat" | "unknown"
```

- `"wechat"`：UA 含 `micromessenger`（**优先于移动端判断**）。
- `"mobile"`：UA 匹配 `Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini` 或 `Mobi`（MDN 推荐做法）。
- `"pc"`：以上都不匹配时的默认结果。
- `"unknown"`：`window.navigator` 或 `userAgent` 不存在时返回。

## getOS

**核心用途**：获取操作系统类型。

```ts
function getOS(): "Windows" | "MacOS" | "Linux" | "Android" | "iOS" | "Unknown"
```

- 匹配顺序：`Windows` → `iOS`（`iPhone|iPad|iPod`，先于 macOS 判断）→ `MacOS`（`Macintosh|Mac OS X`）→ `Android`（先于 Linux 判断）→ `Linux`。
- 无 `userAgent` 或均不匹配时兜底 `"Unknown"`。
- **注意**：源码把 `userAgent` 转为小写后再用含大写字母的正则匹配（`/Windows/i`、`/iPhone|iPad|iPod/i` 等均带 `i` 标志，故仍可匹配）。

# 类型定义

## INavigator

```ts
/**
 * 导航器接口；源码注释「导航相关：提供设配类型判断，设备获取（如录音、蓝牙等）」，其中录音、蓝牙等设备能力尚未实现。
 */
export interface INavigator {
    /**
     * 获取设备类型
     * - pc pc客户端
     * - mobile 移动端设备
     * - wechat 微信浏览器；作为特殊情况设备类型，方便进行微信生态下的特定适配
     * - unknown 未知客户端
     */
    getDevice(): "pc" | "mobile" | "wechat" | "unknown";
    /**
     * 获取操作系统
     * - Windows    windows系统
     * - MacOS      苹果macOS系统
     * - Linux      linux系统
     * - Android    安卓系统
     * - iOS        苹果iOS系统
     * - Unknown    未知系统
     */
    getOS(): "Windows" | "MacOS" | "Linux" | "Android" | "iOS" | "Unknown";
}
```

# 示例

```ts
import { useNavigator } from "snail.core";

const nav = useNavigator();
if (nav.getDevice() === "mobile" || nav.getDevice() === "wechat") {
    // 移动端 / 微信适配
}
if (nav.getOS() === "iOS") {
    // iOS 特定处理
}
nav.destroy();
```

# 常见错误

- 在 Node / SSR 环境直接调用 `useNavigator().getDevice()` 或 `getOS()`；会访问 `window` 抛错，需自行做环境判断。
- 期望 `getDevice()` 在微信内置浏览器中返回 `"mobile"`；微信 UA 优先返回 `"wechat"`，需同时判断两者。
- 期望通过 `INavigator` 获取录音、蓝牙等设备能力；接口注释提及但当前未实现。

