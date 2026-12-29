# snail.rollup-url AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.0`。

## 1. 安装与导入

直接依赖 `snail.core >=3.0.0`、`snail.rollup >=3.0.0`；完整命令与初始化见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import urlPlugin, { URL_HANDLES, buildUrlResolve } from "snail.rollup-url";
```

- 禁止 deep import `snail.rollup-url/src/...` 或 `snail.rollup-url/dist/...`。

## 2. 按任务选择入口

### 2.1 在源码中引用资源 URL

```ts
import cssUrl from "./styles/x.css?url";
// 输出：const cssUrl = "/styles/x.css";
```

`urlPlugin.resolveId` 仅处理有 `importer` 且 `context.resolveModule` 解析出 `query.url` 的模块；`type: "src"` 时先调用 `context.mustInSrcRoot`，再按 `context.buildPath(module.id)` 得到 `{ url }`，依次执行 `URL_HANDLES`，未命中则 `context.forceFileExt(url)`。

### 2.2 自定义 URL 处理

向 `URL_HANDLES` 追加句柄（升序执行，返回非空字符串即中断）：

```ts
import { URL_HANDLES } from "snail.rollup-url";

URL_HANDLES.push(url => url.startsWith("/cdn/") ? url : `/static${url}`);
```

### 2.3 注入带版本号的 URL

其他插件可调用 `buildUrlResolve(url, true)` 返回 `{ id: "URL_VERSION:<url>", external: false }`；`urlPlugin.load` 对 `URL_VERSION:` 前缀调用 `snail.core` 的 `version.formart` 后输出 `export default "<带版本参数url>"`，版本参数可通过 `configVersion` 配置。`buildUrlResolve(url, false)` 则输出 `URL:` 前缀、不追加版本。

## 3. 常见错误排查

- `resolve url failed: not support module.type value. type:net.` / `type:npm.`：仅 `src` 类型模块支持 `?url`。
- `import file must be child of srcRoot: cannot analysis url of outside file.`：模块超出 `srcRoot`，由 `context.mustInSrcRoot` 触发。
- `please use "snail.rollup-url" to resolve url module.`：插件链未加入 `urlPlugin`，由 `snail.rollup` 的 `endpointPlugin` 触发。

## 4. 文档导航

- [api.md](api.md): `urlPlugin`、`URL_HANDLES`、`buildUrlResolve`
