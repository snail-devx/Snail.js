<!-- loading提示组件：默认行为，支持外部传入插槽
    1、支持外部指定 动画名称，loading根class名称，不指定则默认  snail-loading
    2、可禁止mask遮罩层
    3、支持插槽定制类容，插槽名称default
 -->
<template>
    <Motion :effect="MOTION.fade">
        <div class="snail-loading" :class="options.rootClass"
            v-bind:class="{ 'show-mask': options.maskDisabled != true }" v-if="options.show">
            <slot v-bind="$attrs"></slot>
        </div>
    </Motion>
</template>

<script setup lang="ts">
import { onMounted, Reactive, reactive } from 'vue';
import { ReadyEvents } from '../base/models/base-event';
import Motion from '../base/motion.vue';
import { useReactive } from '../base/reactive';
import { MOTION } from '../base/utils/motion-util';
import { LoadingHandle, LoadingOptions } from './models/loading-model';

// *****************************************   👉  组件定义    *****************************************
//  1、props、event、model、components
defineOptions({ name: "Loading", inheritAttrs: true });
const props = defineProps<LoadingOptions>();
const emits = defineEmits<ReadyEvents<LoadingHandle>>();
const { watcher } = useReactive();
//  2、组件交互变量、常量
/**     loading配置选项：响应式,不使用ref和shallowRef，减少外部使用时的.value操作*/
const options: Reactive<LoadingOptions> = reactive<LoadingOptions>({
    show: props.show === true,
    maskDisabled: props.maskDisabled === true,
    rootClass: props.rootClass
});

// *****************************************   👉  方法+事件    ****************************************

// *****************************************   👉  组件渲染    *****************************************
//  1、数据初始化、变化监听
{
    watcher(() => props.show, show => options.show = show === true);
    watcher(() => props.maskDisabled, maskDisabled => options.maskDisabled = maskDisabled === true);
    watcher(() => props.rootClass, rootClass => options.rootClass = rootClass);
}
//  2、生命周期响应
onMounted(() => {
    const handle: LoadingHandle = Object.freeze<LoadingHandle>({
        loading: options,
    });
    emits("ready", handle);
}); 
</script>

<style lang="less">
.snail-loading {
    position: absolute;
    z-index: 10000;
    //  使用坐标点撑开高度和宽度，避免wh的100%修饰
    left: 0;
    right: 0;
    top: 0;
    bottom: 0;

    &.show-mask {
        background-color: rgba(0, 0, 0, 0.15);
    }

    &::before,
    &::after {
        position: absolute;
        top: 50%;
        left: 50%;
        display: block;
        content: "";
        margin-top: -6px;
        margin-left: -18px;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        display: inline-block;
        animation: snail-loading-stretch 1s infinite ease-in-out;
    }

    &::before {
        background-color: #279bf1;
    }

    &::after {
        margin-left: 0;
        margin-right: -18px;
        background: #64d214;
        animation-delay: -0.5s;
    }
}

//  默认的loading动画：拉伸效果
@keyframes snail-loading-stretch {

    0%,
    100% {
        transform: scale(1);
    }

    50% {
        transform: scale(2);
    }
}
</style>