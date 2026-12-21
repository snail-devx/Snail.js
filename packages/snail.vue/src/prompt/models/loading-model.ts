import { Reactive } from "vue";

/**
 * loading提示框的配置选项
 */
export type LoadingOptions = {
    /**
     * 是否显示loading效果
     * - 默认值：false
     */
    show: boolean;

    /**
     * 禁用【遮罩层】
     * - false  显示遮罩层
     * - true   不显示遮罩层
     */
    maskDisabled?: boolean;
    /**
     * loading的根样式
     * - 外部传入后，可进行自由定制loading样式
     */
    rootClass?: string | string[];
}

/**
 * loading提示框的控制句柄
 * - 通过 ready 事件分发给外部组件使用，解决外部props控制时，引起整体外部组件重绘的问题
 */
export type LoadingHandle = {
    /**
     * loading状态值
     * - 外部可直接使用该值进行控制
     */
    readonly loading: Reactive<LoadingOptions>;
}