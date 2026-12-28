# 组件

## Progress 组件

> 分类：prompt · 导出：`components.Progress` · 源码：`src/prompt/progress.vue` · 属性定义：`src/prompt/models/progress-model.ts`（`ProgressOptions`）

### 说明

**核心用途**：水平进度条，展示任务已完成比例。

**解决什么问题**：以单个 `progress` 数值驱动进度展示，颜色与高度可通过属性覆盖，宽度变化自带 `0.2s ease-in-out` 过渡与斜纹填充效果；内部通过 CSS 变量 `--progress`、`--size`、`--background`、`--foreground` 传递配置，便于样式定制。

**注意事项**：
- `progress` 取值范围为 `0-1`（比例值而非百分比），组件用 `correctNumber(progress, 0)` 归一后计算 `width: calc(100% * var(--progress))`，非法值回退为 `0`。
- 顶部注释说明「后期支持圆形效果进度条」，**当前仅实现水平条**；`size` 目前表示条的高度。
- 无自定义事件与插槽，纯展示型组件。

### 属性

`defineProps<ProgressOptions>()`；`ProgressOptions`（`src/prompt/models/progress-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `progress` | `number` | — | 进度值<br>- 已完成多少了<br>- 取值范围：0-1 |
| `background?` | `string` | `"#f0f0f0"` | 整体背景色 |
| `foreground?` | `string` | `"#4caf50"` | 进度前景色<br>- 已完成区域的颜色 |
| `size?` | `string` | `"10px"` | 进度条尺寸<br>- 进度条尺寸，目前为水平条，所以为高度值；后期支持圆形滚动条时，此值为源半径<br>- 不传入则默认 10px |

### 事件

无自定义事件。

### 插槽

无自定义插槽。

# 示例

```vue
<template>
    <Progress :progress="currentRef / total" :size="'12px'" />
</template>
<script setup lang="ts">
import { ref } from "vue";
import { components } from "snail.vue";
const { Progress } = components;
const currentRef = ref(3);
const total = 10;
</script>
```

完整示例：`packages/snail.vue-example/src/components/prompt/progress-test.vue`

# 注意事项与常见错误

- `progress` 传 `0-100` 的百分比（如 `progress="50"`）→ 宽度按 `calc(100% * 50)` 计算，超出容器被 `overflow: hidden` 裁切，表现为一直满格；应传 `0.5`。
- `progress` 传负数 → 宽度计算为负，进度不可见；应钳制在 `0-1`。
- `:size="20"` 传数字 → 类型是 `string`，生成的 CSS 变量无单位导致高度无效；应传 `"20px"`。
- 期望圆形进度条 → 尚未实现，当前只支持水平条。
