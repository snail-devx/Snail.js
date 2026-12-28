# 组件

## Motion 组件

> 分类：base · 导出：`components.Motion` · 源码：`src/base/motion.vue` · 属性定义：`src/base/models/motion-model.ts`（`MotionOptions`）

### 说明

**核心用途**：封装元素的显隐切换动画，内部按场景使用 Vue 的 `Transition`（单元素）或 `TransitionGroup`（多元素）。

**解决什么问题**：Vue 内置动画组件自定义 class 样式较繁琐，本组件把入场 / 退场 class 映射收敛成 `effect` 一个配置，并允许通过 CSS `animation` 样式控制动画效果；组件已开启 `appear`，首次渲染即执行入场动画。内置 11 种效果常量见 [MOTION 常量](#motion)。

### 属性

`defineProps<MotionOptions>()`；`MotionOptions`（`src/base/models/motion-model.ts`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `multiple?` | `boolean` | `false` | 是否是多元素模式<br>- 为true时，则使用 TransitionGroup 组件实现多元素间动画控制<br>- 为false时，则使用 Transition 组件实现单元素动画控制 |
| `effect?` | `MotionEffectOptions \| string` | `MOTION.fade` | 动画效果<br>- 为Object时，显式指定 `enter`和`leave`样式，此时应使用`animation`实现动画样式<br>- - 可访问 {@link MOTION}使用内置动画效果<br>- 为string时，为动画的根样式，实现动画效果时：<br>- - 入场动画：`${effect}.enter-active` `${effect}.enter-from` `${effect}.enter-to`<br>- - 退场动画：`${effect}.leave-active` `${effect}.leave-from` `${effect}.leave-to`<br>- 为空时，使用`MOTION.fade`值； |
| `duration?` | `number` | `200` | 动画持续时间，单位ms，默认200ms<br>- `>0`时生效，否则禁用动画 |
| `mode?` | `"in-out" \| "out-in" \| "default"` | `"default"` | 动画模式<br>- default（默认） 入场和退场动画同时执行<br>- in-out 入场动画先执行，退场动画后执行<br>- out-in 退场动画先执行，入场动画后执行<br>- 在多个元素之间切换时生效，一个元素的显隐切换无效果 |

**关联类型 `MotionEffectOptions`**（定义于 `src/base/models/motion-model.ts`）：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `in?` | `string` | 入场进入时的动画效果<br>- 用于初始化入场动画；<br>- 如 `Motion.vue`组件最终映射成 Transition 组件的 `enter-active-class` 属性 |
| `out?` | `string` | 退场离开时的动画效果<br>- 用于初始化退场动画；<br>- 如 `Motion.vue`组件最终映射成 Transition 组件的 `leave-active-class` 属性 |

### 事件

无自定义事件；复用 Vue `Transition` / `TransitionGroup` 的原生行为。

### 插槽

- `default`：默认插槽，包裹需要执行显隐动画的元素或元素列表。

# 常量

## MOTION

> 导入：`import { MOTION } from "snail.vue"`（根导出，非 `components` 成员） · 源码：`src/base/utils/motion-util.ts`

**核心用途**：提供 11 种内置显隐动画效果，每个成员是 `{ in, out }` 两个 class 名，可直接传给 `components.Motion` 的 `effect`，也可用于 `configPopup({ motion })` 或单个弹窗的 `motion` 选项。

**注意事项**：常量本身及其每个成员对象均被 `Object.freeze` 冻结，不可修改；弹窗全局配置与单个弹窗的用法、调用时机及 `follow` 弹窗动画约束见 [usePopup / configPopup](../../apis/use-popup.md)。

**声明**

```ts
/**
 * 运行效果常量；常量本身及其每个成员对象均被 `Object.freeze` 冻结
 */
export const MOTION = Object.freeze({
    /** 淡入淡出；进入时 `opacity:0~1`；退出时 `opacity:1~0` */
    fade: { in: "fade-in", out: "fade-out" },
    /** 缩放进入：进入时 `scale:0~1`；退出时 `scale:1~0` */
    scale: { in: "scale-in", out: "scale-out" },
    /** 旋转：进入时 `rotate:360deg~0`；退出时 `rotate:0~360deg` */
    rotate: { in: "rotate-in", out: "rotate-out" },
    /** 顶部进入退出：进入时 `translateY:-100%~0`；退出时 `translateY:0~-100%` */
    top: { in: "top-in", out: "top-out" },
    /** 顶部进入底部退出：进入时 `translateY:-100%~0`；退出时 `translateY:0~100%` */
    topBottom: { in: "top-in", out: "bottom-out" },
    /** 底部进入退出：进入时 `translateY:100%~0`；退出时 `translateY:0~100%` */
    bottom: { in: "bottom-in", out: "bottom-out" },
    /** 底部进入顶部退出：进入时 `translateY:100%~0`；退出时 `translateY:0~-100%` */
    bottomTop: { in: "bottom-in", out: "top-out" },
    /** 左侧进入退出：进入时 `translateX:-100%~0`；退出时 `translateX:0~-100%` */
    left: { in: "left-in", out: "left-out" },
    /** 左侧进入右侧退出：进入时 `translateX:-100%~0`；退出时 `translateX:0~100%` */
    leftRight: { in: "left-in", out: "right-out" },
    /** 右侧进入右侧退出：进入时 `translateX:100%~0`；退出时 `translateX:0~100%` */
    right: { in: "right-in", out: "right-out" },
    /** 右侧进入左侧退出：进入时 `translateX:100%~0`；退出时 `translateX:0~-100%` */
    rightLeft: { in: "right-in", out: "left-out" },
});
```

**示例**

```vue
<template>
    <Motion :effect="MOTION.fade">
        <div v-show="showRef">内容</div>
    </Motion>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { components, MOTION } from "snail.vue";
const { Motion } = components;
const showRef = ref(true);
</script>
```

# 示例

```vue
<template>
    <Motion :effect="effectRef">
        <div v-show="showRef" style="height: 100%;background-color: gray;">测试项目</div>
    </Motion>
</template>
<script setup lang="ts">
import { components } from "snail.vue";
const { Motion } = components;
</script>
```

完整示例：`packages/snail.vue-example/src/components/base/motion-test.vue`

# 注意事项与常见错误

- `duration` 传 `0` 或负数 → 动画被禁用（组件内部 `durationRef` 归零），不是时长极短。
- `mode` 用于单个元素的 `v-show` 显隐 → 不生效；该属性只在多元素切换时起作用，且 `multiple` 为 `true` 时不会透传。
- `effect` 传对象但未配置 `in` / `out` 对应的 `animation` 样式 → 动画无效果；非字符串对象会直接取 `in` / `out` 作为 `enter-active-class` / `leave-active-class`，不做字符串 class 拼接。
