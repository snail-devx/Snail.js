# 组件

## DragVerify 组件

> 分类：prompt · 导出：`components.DragVerify` · 源码：`src/prompt/drag-verify.vue` · 属性定义：`src/prompt/models/drag-verify-model.ts`（`DragVerifyOptions`、`DragVerifyInfo`）

### 说明

**核心用途**：滑块拖拽验证组件，用户把滑块拖到轨道最右端即完成一次验证。

**解决什么问题**：提供 PC 与移动端通用的前端滑块交互验证，内部自动区分触摸设备与鼠标设备（`ontouchstart in window`），完成验证后切换为绿色成功态并把文案改为「验证成功」，外部只需监听 `success` 事件即可接续业务逻辑。

**注意事项**：
- 内部状态为 `none`（未开始）→ `dragging`（拖拽中）→ `success`（验证成功），对应根元素 class；未拖到终点时松手会回退到 `none`，滑块归零。
- 只有 `status === "none"` 时才响应开始拖拽；一旦验证成功，组件**不会自动重置**，也没有提供重置属性或方法，需销毁重建实例才能再次验证。
- PC 端在滑块上 `mousedown` 后，通过 `document` 的 `mousemove` / `mouseup` 完成拖拽与松手判定，鼠标移出组件范围仍可继续拖动；移动端使用滑块自身的 `touchstart` / `touchmove` / `touchend`。
- 成功判定为拖拽距离等于最大可拖距离（容器宽度减去滑块宽度）；该组件仅做前端交互，不包含任何服务端校验。

### 属性

`defineProps<DragVerifyOptions>()`；`DragVerifyOptions`（`src/prompt/models/drag-verify-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `message` | `string` | `"拖动滑块以完成验证"` | 验证提示消息 |

**关联类型 `DragVerifyInfo`**（组件内部状态结构，非对外属性）：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `status` | `"none" \| "dragging" \| "success"` | 状态：无、拖拽中、成功。 |
| `startX` | `number` | 拖拽开始位置。 |
| `endX` | `number` | 拖拽结束位置。 |
| `distance` | `number` | 拖拽距离，控制进度条宽度与滑块 `left`。 |

### 事件

| 事件 | 参数 | 说明 |
| --- | --- | --- |
| `success` | 无 | 拖拽到右端、验证成功时触发一次；未拖到终点松手不触发任何失败事件。 |

### 插槽

无自定义插槽；提示文字与滑块图标由模板固定渲染（成功态显示内置 `success` 图标，其他状态显示内置双箭头自定义图标）。`inheritAttrs: true`，其他属性透传到根元素。

### DOM 与类路径

根元素为 `.snail-drag-verify`，叠加 `dragInfoRef.status` 对应的 `none` / `dragging` / `success` 状态类；`'ontouchstart' in window` 为 true 时附加 `touch-mode` 类（来自触摸设备能力检测）。各区域 CSS 路径与名称如下：

- 根容器：`.snail-drag-verify`；初始 `.snail-drag-verify.none`，拖拽中 `.snail-drag-verify.dragging`，验证成功 `.snail-drag-verify.success`，触摸设备 `.snail-drag-verify.touch-mode`（源码中该类对应的样式规则已注释，当前无额外样式）
- 进度条（`.drag-progress`）：`.snail-drag-verify > div.drag-progress`，`width` 由拖拽距离以行内样式写入
- 提示文案（`.verify-message`）：`.snail-drag-verify > div.verify-message`，成功态样式路径 `.snail-drag-verify.success > div.verify-message`
- 滑块（`.drag-handle`）：`.snail-drag-verify > div.drag-handle`，`left` 由拖拽距离以行内样式写入，内部图标路径 `.snail-drag-verify > div.drag-handle > svg`；拖拽中禁用过渡的路径为 `.snail-drag-verify.dragging > div.drag-progress` 与 `.snail-drag-verify.dragging > div.drag-handle`，成功态图标路径 `.snail-drag-verify.success > div.drag-handle > svg`
- 自定义类锚点：`DragVerifyOptions` 无自定义类 props；`inheritAttrs: true`，非 props 的 `class` 属性透传到根元素 `.snail-drag-verify`（如 `.snail-drag-verify.my-verify`）

重写时的修饰链、端别前缀与行内样式约束见 [组件 DOM 与类路径通用规则](../../README.md#组件-dom-与类路径通用规则)。

# 示例

```vue
<template>
    <DragVerify @success="onSuccess" />
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { DragVerify } = components;
function onSuccess() {
    console.log("拖拽验证通过");
}
</script>
```

完整示例：`packages/snail.vue-example/src/components/prompt/drag-verify-test.vue`

# 注意事项与常见错误

- 只展示组件、不监听 `success` → 无法感知验证结果，组件也不会自行提交或校验。
- 期望验证成功后可再次拖拽或提供「重置」属性 → 当前实现无重置能力，成功后 `onStartDrag` 直接返回，需重新挂载组件。
- 期望失败回调、`disabled` 或容差配置 → 均未提供；仅有 `message` 一个配置项与 `success` 一个事件。
- 把该组件当作安全校验 → 仅在前端比对拖拽距离，后端仍需独立校验。
