<!-- 布局组件：
    1、支持横向布局（左中右）、垂直布局（上中下）
    2、通过插槽插入内容，默认插槽为中间区域
    3、若对应区域未启用滚动配置，则是不使用Scroll组件，通过template做一下v-if；
-->
<template>
    <div :="$attrs" class="snail-layout" :class="direction || 'horizontal'">
        <template v-for="item in ['top', 'left', 'main', 'right', 'bottom']" :key="item">
            <template v-if="areaMap[item] && $slots[item]">
                <Scroll v-if="areaMap[item].scrollable" :class="areaMap[item].class" :style="areaMap[item].style"
                    :="props[item].scroll">
                    <slot :name="item" />
                </Scroll>
                <div v-else :class="areaMap[item].class" :style="areaMap[item].style">
                    <slot :name="item" />
                </div>
            </template>
        </template>
        <LayoutIsolation @ready="onIsolationReady" />
    </div>
</template>

<script setup lang="ts">
import { isArray, isStringNotEmpty } from "snail.core";
import { css, CSSClassOptions, HeightStyle, WidthStyle, } from "snail.view";
import { computed } from "vue";
import { ReadyEvents } from "../base/models/base-event";
import { SlotsType } from "../base/models/component-model";
import { useReactive } from "../base/reactive";
import LayoutIsolation from "./components/layout-isolation.vue";
import { LayoutAreaItem, LayoutHandle, LayoutOptions } from "./models/layout-model";
import Scroll from "./scroll.vue";

// *****************************************   👉  组件定义    *****************************************
//  1、props、event、model、components
defineOptions({ inheritAttrs: false });
const props = defineProps<LayoutOptions>();
const emits = defineEmits<ReadyEvents<LayoutHandle>>();
defineSlots<SlotsType<Pick<LayoutOptions, "main" | "top" | "bottom" | "left" | "right">>>();
const { watcher } = useReactive();
//  2、组件交互变量、常量
/** 布局区域映射，key为插槽名称，value为对应的布局配置项相关信息 */
const areaMap = computed(() => {
    const map: Record<"main" | "top" | "bottom" | "left" | "right", LayoutAreaItem> = Object.create(null);

    map.main = {
        scrollable: props.main && props.main.scroll != undefined,
        class: buildAreaClass("main-area", props.main),
        style: undefined,
    };
    //  垂直布局时，顶部、底部区域
    if (props.direction == "vertical") {
        map.top = {
            scrollable: props.top && props.top.scroll != undefined,
            class: buildAreaClass("top-area", props.top),
            style: buildHeightStyle(props.top),
        };
        map.bottom = {
            scrollable: props.bottom && props.bottom.scroll != undefined,
            class: buildAreaClass("bottom-area", props.bottom),
            style: buildHeightStyle(props.bottom),
        }
    }
    //  水平布局时，左侧、右侧区域
    else {
        map.left = {
            scrollable: props.left && props.left.scroll != undefined,
            class: buildAreaClass("left-area", props.left),
            style: buildWidthStyle(props.left),
        };
        map.right = {
            scrollable: props.right && props.right.scroll != undefined,
            class: buildAreaClass("right-area", props.right),
            style: buildWidthStyle(props.right),
        }
    }
    return map;
});

// *****************************************   👉  方法+事件    ****************************************
/**
 * 构建布局区域的class类样式
 * @param fixedClass 
 * @param cssClass 
 */
function buildAreaClass(fixedClass: string, cssClass: CSSClassOptions): string[] {
    const classArray: string[] = [fixedClass];
    if (cssClass != undefined) {
        if (isArray(cssClass.class) == true) {
            classArray.push(...cssClass.class);
        }
        else if (isStringNotEmpty(cssClass.class) == true) {
            classArray.push(cssClass.class as any);
        }
    }
    return classArray;
}

/**
 * 构建宽度样式
 * @param style 
 */
function buildWidthStyle(style: WidthStyle) {
    return style
        ? css.buildStyle({ minWidth: style.minWidth, width: style.width, maxWidth: style.maxWidth })
        : undefined;
}
/**
 * 构建高度样式
 * @param style 
 */
function buildHeightStyle(style: HeightStyle) {
    return style
        ? css.buildStyle({ minHeight: style.minHeight, height: style.height, maxHeight: style.maxHeight })
        : undefined;
}

/**
 * 准备好了
 * @param handle 
 */
function onIsolationReady(handle: LayoutHandle) {
    //  监听loading状态变化，后期移除 loading 属性时，废弃此监听
    handle.loading(props.loading);
    watcher(() => props.loading, vl => handle.loading(vl));
    //  对外暴露句柄使用
    emits("ready", handle);
}
// *****************************************   👉  组件渲染    *****************************************
//  1、数据初始化、变化监听
//  2、生命周期响应
</script>

<style lang="less">
// 引入Mixins样式
@import "snail.view/dist/styles/mixins.less";

.snail-layout {
    position: relative;
    display: flex;
    flex-wrap: nowrap;
    overflow: hidden;

    &.vertical {
        flex-direction: column;
    }
}

// 各区域特定样式：顶部、底部、左侧、右侧、主内容区域。不增加 .vertical / .horizontal 规则约束，避免外部适配时，样式覆盖优先级太高
.snail-layout {

    //  非滚动视图区域，强制溢出隐藏
    >div:not(.snail-scroll) {
        overflow: hidden;
    }

    // 左侧、右侧
    >div.left-area,
    >div.right-area {
        flex-shrink: 0;
        width: fit-content;
    }

    // 主内容区域
    >div.main-area {
        flex: 1;
    }

    // 顶部、底部
    >div.top-area,
    >div.bottom-area {
        flex-shrink: 0;
        height: fit-content;
    }
}
</style>