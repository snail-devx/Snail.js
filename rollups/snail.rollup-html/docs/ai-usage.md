# snail.rollup-html AI 使用指南

> 面向三方项目中的 AI 编码助手。包版本见 [package.json](../package.json) 的 `version`，配合 `snail.rollup >=3.0.0`。

## 1. 安装与导入

直接依赖 `snail.core`、`snail.rollup`；完整命令与初始化见 [依赖安装与环境初始化](README.md#依赖安装与环境初始化)。

```ts
import htmlPlugin from "snail.rollup-html";
```

- 禁止 deep import `snail.rollup-html/src/...` 或 `snail.rollup-html/dist/...`。

## 2. 按任务选择入口

### 2.1 注入组件脚本标签

在 [ComponentOptions](../../snail.rollup/docs/types.md#componentoptions) 的 `views` 中填写模板路径或 [ViewOptions](../../snail.rollup/docs/types.md#viewoptions)；模板中使用 `${InjectScript}` 标记脚本插入位置：

```html
<html>
<body>
${InjectScript}
</body>
</html>
```

`generateBundle` 阶段将首个 `${InjectScript}`（不区分大小写）替换为 `injectScript`，移除其余同类标记，再通过 `context.writeFile(view.dist, content)` 输出。

### 2.2 自定义 HTML 内容

通过 `ViewOptions.handle(src, content, component, options, context)` 返回加工后的内容，在脚本注入之后执行。

### 2.3 watch 模式

`buildStart` 对 `component.views` 调用 `addWatchFile`；`watchChange(id)` 将匹配视图的 `writed` 置为 `undefined`，`generateBundle` 仅处理 `writed !== true` 的视图。

## 3. 常见错误排查

- `injectScript must be a non-empty string.`：第 4 参数缺失或为空字符串；注意需在 `PluginBuilder` 中包装调用而不能直接传 `htmlPlugin`。
- `please use "snail.rollup-html" to write view file.`：插件链未加入 `htmlPlugin`，由 `snail.rollup` 的 `endpointPlugin` 在 `generateBundle` 阶段触发。
- 模板标记未替换：确认使用 `${InjectScript}` 拼写，且视图 `src` / `dist` 在 `srcRoot` / `siteRoot` 边界内。

## 4. 文档导航

- [api.md](api.md): `htmlPlugin`
