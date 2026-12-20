<!-- 布局组件的隔离组件
    1、将一些需要频繁更新的状态渲染独立到此组件中 
    2、然后将状态更新接口，通过Handle暴露出去，避免直接在Layout组件中更新导致整体页面重绘
-->
<template>
    <Loading :="loadingRef" />
</template>

<script setup lang="ts">
import { onMounted, shallowRef, ShallowRef } from 'vue';
import { ReadyEvents } from '../../base/models/base-event';
import Loading from '../../prompt/loading.vue';
import { LoadingOptions } from '../../prompt/models/loading-model';
import { LayoutHandle } from '../models/layout-model';

// *****************************************   👉  组件定义    *****************************************
//  1、props、event、model、components
const emits = defineEmits<ReadyEvents<LayoutHandle>>();
//  2、组件交互变量、常量
/**     loading配置选项 */
const loadingRef: ShallowRef<LoadingOptions> = shallowRef(undefined);

// *****************************************   👉  方法+事件    ****************************************
/**
 * 设置loading状态
 * @param show 是否显示loading提示
 * @param options show 为true时生效，用于设置loading提示的配置选项
 */
function loading(show: boolean, options?: Pick<LoadingOptions, "maskDisabled" | "rootClass">): void {
    show = show === true;
    loadingRef.value = { maskDisabled: true, ...options, show };
}

// *****************************************   👉  组件渲染    *****************************************
//  1、数据初始化、变化监听
//  2、生命周期响应
onMounted(() => {
    const handle: LayoutHandle = Object.freeze<LayoutHandle>({
        loading,
        isLoading: () => loadingRef.value
            ? loadingRef.value.show
            : false,
    });
    emits("ready", handle);
});
</script>

<style lang="less">

</style>