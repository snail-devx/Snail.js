import { CSSClassOptions } from "snail.view";
import { AppEnv } from "../../base/models/app-model";
import { CloseEvents, ReadyEvents } from "../../base/models/base-event";
import { AlignOptions, DisabledOptions, TitleOptions } from "../../base/models/base-model";
import { ButtonOptions } from "../../base/models/button-model";
import { ComponentBindOptions, ComponentOptions, EventsType } from "../../base/models/component-model";
import { LayoutHandle } from "./layout-model";
import { ScrollEvents, ScrollOptions } from "./scroll-model";

/**
 * 页面组件配置选项
 */
export type PageOptions = {
    /**
     * desktop 桌面客户端模式下的页面配置
     * - header 头部区域，有配置不禁用才显示
     * - main   内容区域，自动撑开，可配置是否要滚动条
     * - footer 底部区域，有配置不禁用才显示
     */
    readonly desktop?: PageAreaOptions;
    /**
     * mobile 移动端模式下的页面配置
     * - main   内容区域，自动撑开，可配置是否要滚动条
     * - footer 底部区域，有配置不禁用才显示
     */
    readonly mobile?: PageAreaOptions;

    /**
     * 显示loading效果
     * - 用于做一些耗时、异步操作时，显示loading提示框
     * - 推荐仅作为初始化值，修改值会触发组件整体重绘，后续修改请在`ready`事件后，使用句柄 {@link PageHandle}操作
     * - 解决问题：内容插槽中构建loading效果时，滚动溢出时loading显示异常
     */
    loading?: boolean;
}

/**
 * 页面组件渲染区域 配置选项
 */
export type PageAreaOptions = {
    /**
     * 页面类型：基于不同页面类型，进行导航、底部等区分适配
     * - page       【默认】普通页面
     * - dialog     弹窗页面
     */
    readonly type: "page" | "dialog";

    /**
     * 头部区域，有配置不禁用才显示
     */
    readonly header?: PageHeaderOptions;
    /**
     * 内容区域，默认自动撑开内容页面，y轴滚动
     */
    readonly main?: PageMainOptions;
    /**
     * 底部区域，有配置不禁用才显示
     */
    readonly footer?: PageFooterOptions;
}
/**
 * 页面头部区域配置选项
 * - title      标题文本
 * - align      标题在头部的对齐方式
 * - disabled   是否禁用头部区域
 */
export type PageHeaderOptions = Required<TitleOptions> & AlignOptions & DisabledOptions & {
    /**
     * 是否启用分割线
     * - 启用后，则组件底部设置边框
     */
    divider?: boolean;

    /**
     * 是否自定义头部区域
     * - 为true时，则完全自定义头部区域，不使用默认的【返回】按钮、【关闭】按钮、标题文本
     */
    custom?: boolean;

    /**
     * 禁用【返回】按钮
     * - 默认值false
     * - 仅在 {@link AppEnv} 为 移动端 环境时才有【返回按钮】
     */
    backDisabled?: boolean;
    /** 禁用【关闭】按钮
     * - 默认值false 
     */
    closeDisabled?: boolean;
}
/**
 * 页面主内容区域配置选项
 * - 约束是否滚动
 */
export type PageMainOptions = {
    /**
     * 滚动视图配置
     * - 视图属性：滚动条大小、显示时机
     * - 滚动事件：滚动条显隐、滚动到顶部、底部、、、
     * - 不传入，则走默认值（滚动时机：y轴滚动；滚动条大小：桌面端small，移动端mini）
     */
    scroll?: ScrollOptions & EventsType<ScrollEvents>;
}
/**
 * 页面底部区域配置选项
 */
export type PageFooterOptions = AlignOptions & DisabledOptions & {
    /**
     * 是否启用分割线
     * - 启用后，则组件顶部设置边框
     */
    divider?: boolean;
    /**
     * 底部操作按钮
     * - 若传入为空，或者所有按钮都禁用，则底部区域会空白
     */
    buttons?: PageFooterButton[];
}
/**
 * 页面尾部按钮项
 */
export type PageFooterButton = {
    /**
     * 按钮id
     * - 确保唯一；点击时事件触发使用
     */
    id: string;
    /**
     * 按钮名称
     */
    name: string;
    /**
     * 按钮点击时的处理方法
     */
    click?: () => any;
} & Pick<ButtonOptions, "type" | "size"> & DisabledOptions;

/**
 * 页面组件事件
 */
export type PageEvents = ReadyEvents<PageHandle> & CloseEvents & {
    /**
     * 页面【返回】事件
     */
    back: [];
    /**
     * 关闭事件
     */
    close: [];

    /**
     * 按钮点击事件
     */
    button: [id: string, evt: MouseEvent | TouchEvent | PointerEvent];
};
/**
 * 页面组件操作句柄
 */
export type PageHandle = LayoutHandle;

/**
 * 页面组件 插槽句柄
 */
export type PageSlotHandle = Required<Pick<AppEnv, "mode">>;

/**
 * 页面壳 组件配置选项
 * - class 为shell的根类样式，方便业务组件针对外层shell做自定义样式处理
 */
export type PageShellOptions<Props = void, Model = void> = ComponentOptions & ComponentBindOptions<Props, Model> & {
    /**
     * shell的根类样式
     * - 方便业务组件针对外层shell做自定义样式处理
     * - 直接全局用class，在生成.d.ts文件时会报错，估计是把 class 当成关键字了
     */
    rootClass?: CSSClassOptions["class"];
};
/**
 * 页面壳 组件操作句柄
 * - 下方给业务组件使用
 */
export type PageShellHandle = {
    /**
     * 是否在【PageShell】中
     * - 为true时，表示当前页面组件在【PageShell】中渲染
     */
    readonly inPageShell: boolean;

    /**
     * 设置页面布局
     * @param page 
     */
    setPage(page: PageOptions);
    /**
     * 监听Page页面事件
     * @param emits 
     */
    onPage(emits: EventsType<PageEvents>);
}