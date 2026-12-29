# snail.rollup-script AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.0`。

## 1. 安装与导入

直接依赖 `vite`、`snail.core`、`snail.rollup`，并确保 `@babel/core` 可解析；完整命令与初始化见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import scriptPlugin, { transformScript } from "snail.rollup-script";
```

- 禁止 deep import `snail.rollup-script/src/...` 或 `snail.rollup-script/dist/...`。

## 2. 按任务选择入口

### 2.1 公共库与边界判定

`resolveId` 按 [ModuleType](../../snail.rollup/docs/types.md#moduletype) 分发：

- `src`：入口脚本不查找 `commonLib`；非入口先按 `module.id` 忽略大小写查 `commonLib`，再排除 `disableCommonLib`。非公共库须为脚本（`.ts` / `.js` / `.cjs` / `.mjs`）且不能形成入口死循环；若属于 `srcRoot` 但不属于 `component.root` 且非公共库，触发规则报错；否则记录到 `transformMap` 并返回 `{ id: module.id, external: false }`。
- `net`：必须是 `commonLib`，否则报 `import network script must be commonLib: cannot load code from network.`。
- `npm`：仅按原样大小写查 `commonLib`。

命中公共库时：`component.commonLibForceUrl === true` 返回 `{ id: lib.url, external: "absolute" }` 并登记 `context.globals[lib.url]`；否则 `src` 类型强制 `.js` 后缀，返回 `{ id: libId, external: true }` 并登记 `context.globals[libId]`。

### 2.2 编译链

`load` 仅读取 `transformMap` 命中的本地脚本；`transform` 对命中模块 `addWatchFile(id)` 并调用 `transformScript`：

1. `.ts` 经 Vite `transformWithEsbuild`：`target: "esnext"`、`loader: "ts"`、`charset: "utf8"`、`legalComments: "inline"`、`sourcemap: component.sourceMap ? "external" : false`、`drop: options.isProduction ? ["debugger"] : []`、`tsconfigRaw` 强制 `strict` / `alwaysStrict`。
2. 再经 Babel `transformAsync`：`configFile: resolve(options.root, ".babelrc.json")`、`comments: false`、`sourceMaps: component.sourceMap == true`，接入上一步 `inputSourceMap`。

## 3. 常见错误排查

- `dead loop import entry script: <importer>`：组件引用自身。
- `import script must be child of componentRoot: it is child of srcRoot but not commonLib.`：跨组件根目录引用源码须配为 `commonLib`。
- `import network script must be commonLib: cannot load code from network.`：网络脚本未登记为公共库。
- `please use "snail.rollup-script" to resolve script file.`：插件链未加入 `scriptPlugin`，由 `snail.rollup` 的 `endpointPlugin` 触发。

## 4. 文档导航

- [api.md](api.md): `scriptPlugin`、`transformScript`
