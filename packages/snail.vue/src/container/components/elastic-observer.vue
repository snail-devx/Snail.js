<!-- 弹性容器组件的观察者
    1、作为弹性容器的辅助组件存在，将弹性滚动相关逻辑抽取过来作为独立组件
        1、避免useElastic实时更新滚动信息，导致 main-area 中内容跟着重新渲染，浪费性能不说，还可能导致一些其他问题
    2、将弹性滚动相关信息，通过插槽共享出去，外部需要使用时，通过插槽绑定的 ElasticSlotHandle 获取
    3、组件接收 target 属性，将其绑定给 useElastic 的第一个参数，实现弹性滚动维护
    4、此组件不对外使用，仅作为【elastic.vue】私有组件存在
-->
<template>
    <template v-if="readyRef">
        <slot :="slotHandle" :detail="detailRef" />
    </template>
</template>

<script setup lang="ts">
import { ElasticDetail, useElastic } from 'snail.view';
import { onMounted, shallowRef, ShallowRef } from 'vue';
import { ReadyEvents } from '../../base/models/base-event';
import { ElasticHandle, ElasticOptions, ElasticSlotHandle } from '../models/elastic-model';

// *****************************************   👉  组件定义    *****************************************
//  1、props、event、model、components
const { target, options } = defineProps<{ target: HTMLDivElement, options: ElasticOptions }>();
const emits = defineEmits<ReadyEvents<ElasticHandle>>();
//  2、组件交互变量、常量
const readyRef = shallowRef(false);
/**     插槽句柄：初始化中赋值并锁定 */
const slotHandle: ElasticSlotHandle = Object.create(null);
/**     弹性滚动的详情信息：感知滚动状态 */
const detailRef: ShallowRef<ElasticDetail> = shallowRef(undefined);

// *****************************************   👉  方法+事件    ****************************************

// *****************************************   👉  组件渲染    *****************************************
//  1、数据初始化、变化监听
//  2、生命周期响应
onMounted(() => {
    const em = useElastic(target, options, detail => detailRef.value = detail);
    //  插槽句柄初始化
    Object.assign<ElasticSlotHandle, ElasticSlotHandle>(slotHandle, {
        elastic: options.elastic,
        target: target,
        dock: em.dock,
        refresh: em.refresh,
        scrollTo: em.scrollTo,
        //  这属性直接绑定
        detail: undefined,
    });
    Object.freeze(slotHandle);

    //  准备完毕，通知父组件
    emits("ready", em);
    readyRef.value = true;
});
</script>