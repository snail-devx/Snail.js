# snail.rollup-inject AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.1`。

## 1. 安装与导入

直接依赖 `snail.core`、`snail.rollup`；完整命令与初始化见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import injectPlugin, { hasDynamicModule, registerDynamicModule, removeDynamicModule } from "snail.rollup-inject";
```

- 禁止 deep import `snail.rollup-inject/src/...` 或 `snail.rollup-inject/dist/...`。

## 2. 按任务选择入口

### 2.1 注册并引用动态模块

```ts
import { registerDynamicModule } from "snail.rollup-inject";

registerDynamicModule("DMI:AddStyle", `export default 100;`);
// 组件源码中可直接 import addStyle from "DMI:AddStyle";
```

`injectPlugin.resolveId` 仅处理有 `importer` 且 id 已在 `DYNAMIC_MODULES` 中注册的模块，返回 `{ id: source, external: false }` 并输出 `dynamic` 跟踪日志；`load(id)` 返回注册的代码字符串。入口模块（`!importer`）不参与注入判断。

### 2.2 生命周期管理

- `hasDynamicModule(id)` 判断注册状态，id 区分大小写。
- `registerDynamicModule(id, code)` 重复注册抛 `module[${id}] has been registered.`；需更新代码时先 `removeDynamicModule(id)`。
- `removeDynamicModule(id)` 移除注册；移除后仍被 import 会触发 `snail.rollup` 的 `endpointPlugin` 规则提示。

## 3. 常见错误排查

- `please use "snail.rollup-inject" to resolve dynamic module.`：遇 `DMI:` 前缀模块但插件链未加入 `injectPlugin`，或 id 未注册；提示调用 `registerDynamicModule`。
- `id must be a non-empty string.` / `code must be a non-empty string.`：三个管理函数均通过 `snail.core` 的 `mustString` 校验去空格后的值。
- `module[DMI:xxx] has been registered.`：重复注册；先调用 `removeDynamicModule`。

## 4. 文档导航

- [api.md](api.md): `injectPlugin`、`hasDynamicModule`、`registerDynamicModule`、`removeDynamicModule`
