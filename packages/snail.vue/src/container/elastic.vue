<!-- 弹性容器：
    1、根据内容变化，自动出现滚动条
    2、支持触顶、底部等事件，从而实现加载更多功能；
    3、支持移动端橡皮筋效果，支持上拉加载更多、下拉刷新数据等功能
  -->
<template>
    <div class="snail-elastic">
        <!-- 主内容区域 -->
        <div class="main-area" ref="main-area" :style="css.buildStyle(main)">
            <slot />
        </div>
        <!-- 弹性观察者：监听内容变化，并进行插件挂载；提取成独立组件，避免弹性滚动实时更新导致 Elastic 整体重新渲染 -->
        <ElasticObserver v-if="mainAreaDom != null" :target="mainAreaDom" :options="props"
            @ready="h => emits('ready', h)">
            <template #="handle">
                <!-- 默认挂载插件：滚动条，在bar为true时生效 -->
                <ElasticBar v-if="bar" :="handle" />
                <!-- 对外自定义插件挂载 -->
                <slot name="plugin" :="handle" />
            </template>
        </ElasticObserver>
    </div>
</template>

<script setup lang="ts">
import { css } from "snail.view";
import { useTemplateRef } from "vue";
import { ReadyEvents } from "../base/models/base-event";
import ElasticBar from "./components/elastic-bar.vue";
import ElasticObserver from "./components/elastic-observer.vue";
import { ElasticHandle, ElasticOptions } from "./models/elastic-model";

// *****************************************   👉  组件定义    *****************************************
//  1、props、event、model、components
defineOptions({ name: "Elastic" });
const props = defineProps<ElasticOptions>();
const emits = defineEmits<ReadyEvents<ElasticHandle>>();
const mainAreaDom = useTemplateRef("main-area");
//  2、组件交互变量、常量

// *****************************************   👉  方法+事件    ****************************************

// *****************************************   👉  组件渲染    *****************************************
//  1、数据初始化、变化监听
//  2、生命周期响应
// onMounted(() => {});
</script>

<style lang="less">
// 引入基础Mixins样式
@import "snail.view/dist/styles/mixins.less";

.snail-elastic {
    position: relative;
    background-color: #f7f8f9;
    max-width: 100%;
    max-height: 100%;
    overflow: hidden;

    //  主内容区域
    >div.main-area {
        position: relative;
        background-color: #f7f8f9;
        z-index: 1;
        user-select: none;

        //  在main-area区域使用display: flow-root建立BFC，解决“main-area计算高度时，内部margin没包含”的问题
        //      设置默认值，会影响衍生的ElasticTable组件，所以这里不设置默认值
        // display: flow-root; 
    }
}
</style>
