# 方法

## useStyle

**核心用途**：创建与 `IScope` 绑定的临时 `<style>` 标签管理器，自动分配作用域隔离的 class 前缀。

**解决什么问题**：让组件在运行时动态注入局部样式，避免手写全局 CSS 类名冲突；组件销毁时随作用域自动移除 style 标签。

```ts
function useStyle(): IStyleManager & IScope
```

- `namespace` 为 `userspace-${++styleTagIndex}`，需将该名称加到目标元素上层 DOM 的 `class` 中，否则样式不生效。
- `build` 每次调用会替换标签内全部规则；传入空规则或所有项样式为空时移除 `<style>` 标签。
- 实例方法见 [IStyleManager](#istylemanager)。实现差异：`mode` 为 `nesting` 且规则以 `#` 或字母开头时，拼接为 `${rule}.${namespace}`（如 `span.namespace`），其余按 `.${namespace}${linker}${rule}` 拼接；`linker` 为 `" "` / `">"` / `""`。
- 销毁时自动从文档中移除 `<style>` 标签。

# 常量

## css

全局【CSS 管理器】，由内部 `useCSS()` 创建并 `Object.freeze` 冻结。

```ts
const css: ICSSManager
```

实例方法见 [ICSSManager](#icssmanager)。实现差异：
- `parse` 将非空字符串 / 非空字符串数组转为 `class`，将对象（含 `CSSStyleDeclaration`）转为 `style`，无效输入返回空对象。
- `operate` 的 `"clear"` 按 `css.style` 的 key 调用 `removeProperty`，并按 `css.class` 移除类名。
- `buildStyle` 仅映射 [AllStyle](#allstyle) 列举的 key，忽略 `undefined`；未列举的 CSS 属性需通过 `css.operate` 直接设置。

## HEIGHT

常用高度值常量，被 `Object.freeze` 冻结。

```ts
const HEIGHT: Readonly<{
    /** 适配内容：最大内容 */
    maxContent: "max-content";
    /** 适配内容：最小内容 */
    minContent: "min-content";
    /** 适配内容：适应内容 */
    fitContent: "fit-content";
}>
```

## WIDTH

常用宽度值常量，与 [HEIGHT](#height) 指向同一个冻结对象。

```ts
const WIDTH = HEIGHT;
```

# 类型定义

## ICSSManager

```ts
/**
 * CSS管理器
 */
export interface ICSSManager {
    /**
     * 转换CSS对象为描述符
     */
    parse(css: CSS): CSSDescriptor;
    /**
     * 进行css操作
     * - 删除操作时，从css.style中分析key做清理
     */
    operate(el: HTMLElement, type: "add" | "clear", css: CSSDescriptor);
    /**
     * 构建样式
     * @returns 计算出来的组件样式信息
     */
    buildStyle(options: AllStyle): Record<string, string>;
}
```

## IStyleManager

```ts
/**
 * 接口：style标签管理器
 * - 实现临时style样式管理：基于传入的类样式，自动构建，并加上特定的class前缀，实现作用域隔离
 * - 如一些组件需要创建临时样式，组件销毁时自动销毁
 */
export interface IStyleManager {
    /**
     * 当前style标签的命名空间值
     * - 作为标签中类样式的根前缀
     * - 将此名称样式约束元素的上层dom的class中，否则设置的样式不会生效
     */
    readonly namespace: string;
    /**
     * 构建style标签的类样式
     * - 每次构建时，会删除之前的类样式，添加新的类样式
     */
    build(classes: StyleClassItem[])
}
```

## StyleClassItem

```ts
/**
 * style标签的类样式项
 */
export type StyleClassItem = {
    /**
     * 类样式模式
     * 决定 {@link StyleClassItem.rule} 和 {@link IStyleManager.namespace} 拼接方式
     * - descendant:【默认值】后代模式，使用 “ ”
     * - child: 直属子元素模式，使用 “>”
     * - nesting: 嵌套模式，使用 “”，类似less中的 &
     */
    mode?: "descendant" | "child" | "nesting";
    /**
     * 样式规则
     * - 作为样式选择器，支持 .类样式、#id选择、:伪类选择等等
     * - 为数组时，多个样式规则公用一套 {@link StyleClassItem.style} 样式
     * - 支持多级选择器，如 .a .b 、span>svg 等
     * - 在 {@link StyleClassItem.mode} 为 “nesting” 时禁止多级，否则可能出现样式错乱
     */
    rule: string | string[];
    /**
     * 样式配置（key为css样式，value为样式值；如width）
     * - key支持常规style样式
     * - key支持变量样式：如：--xxx
     */
    style: AllStyle & Record<`--${string}`, string | number>;
}
```

## CSS

```ts
/**
 * css 样式
 * - string、string[] 时为 class 类样式名称
 * - Object时为 style 样式对象：key为样式名称（height、width、scale)，value为样式值
 * - - { height:"100px" }
 */
export type CSS = string | string[] | Partial<CSSStyleDeclaration>;
```

## CSSDescriptor

```ts
/**
 * css 信息 描述器
 */
export type CSSDescriptor = {
    /** class样式名称数组 */
    class?: string[];
    /** 内联样式信息 */
    style?: Partial<CSSStyleDeclaration>;
}
```

## CSSClassOptions

```ts
/**
 * css类样式配置选项
 */
export type CSSClassOptions = {
    /**
     * 类样式名
     * - string 时，多个类样式用 空格 分割
     * - string[] 时，每个类样式为一个数组元素
     */
    class?: string | string[];
}
```

## AllStyle

```ts
/**
 * 所有的样式属性
 * - 高度、宽度、对齐、边框、内边距等合集
 */
export type AllStyle = BaseStyle & FlexBoxStyle & PositionStyle & OverflowStyle
    & WidthStyle & HeightStyle & MarginStyle & BorderStyle & PaddingStyle
    & TransitionStyle & TransformStyle;
```

## BaseStyle

```ts
/**
 * 基础样式：对齐方式、颜色属性
 */
export type BaseStyle = {
    /** 文本颜色 */
    color?: string;
    /** 背景 */
    background?: string;
    /** 背景颜色 */
    backgroundColor?: string;
    /** 透明度 */
    opacity?: number;
    /**
     * 文本对齐方式
     * - left: 左对齐
     * - center: 居中对齐
     * - right: 右对齐
     */
    textAlign?: "left" | "center" | "right";
    /**
     * 垂直对齐方式
     * - top: 顶部对齐
     * - middle: 居中对齐
     * - bottom: 底部对齐
     */
    verticalAlign?: "top" | "middle" | "bottom";
}
```

## FlexBoxStyle

```ts
/**
 * 弹性盒子样式
 * - Flex Container
 * - Flex Item
 */
export type FlexBoxStyle = {
    /**
     * 项目主轴方向对齐方式
     * - 取值较多，先列举常用的
     */
    justifyContent?: "start" | "center" | "end" | "space-between" | "space-around" | "space-evenly" | "stretch";
    /**
     * 项目交叉轴方向对齐方式
     * - 取值较多，先列举常用的
     */
    alignItems?: "start" | "center" | "end";
    /** 弹性值 */
    flex?: string;
    /** 主轴初始大小 */
    flexBasis?: string;
    /** 主轴放大系数 */
    flexGrow?: number;
    /** 主轴收缩规则 */
    flexShrink?: number;
    /** 项目的排列顺序。数值越小，排列越靠前 */
    order?: number;
    /**
     * 项目在交叉轴方向的对齐方式
     * - 自定义，独立于容器指定的 alignItems
     * - 取值较多，先列举常用的
     */
    alignSelf?: "start" | "center" | "end";
}
```

## PositionStyle

```ts
/** 位置样式 */
export type PositionStyle = {
    /** x轴 左侧 值 */
    left?: string,
    /** x轴 右侧 值 */
    right?: string,
    /** y轴 顶部 值 */
    top?: string,
    /** y轴 底部 值 */
    bottom?: string,
}
```

## OverflowStyle

```ts
/** 溢出样式 */
export type OverflowStyle = {
    /** 溢出样式 */
    overflow?: string;
    /** x轴溢出样式 */
    overflowX?: string;
    /** y轴溢出样式 */
    overflowY?: string;
}
```

## WidthStyle

```ts
/** 宽度样式 */
export type WidthStyle = {
    /** 宽度 */
    width?: string;
    /** 最小宽度 */
    minWidth?: string;
    /** 最大宽度 */
    maxWidth?: string;
}
```

## HeightStyle

```ts
/** 高度样式 */
export type HeightStyle = {
    /** 高度 */
    height?: string;
    /** 最小高度 */
    minHeight?: string;
    /** 最大高度 */
    maxHeight?: string;
}
```

## MarginStyle

```ts
/**
 * 组件外边距样式
 * - margin < marginXXX
 */
export type MarginStyle = {
    /** 外边距样式 */
    margin?: string;
    /** 上外边距样式 */
    marginTop?: string;
    /** 右外边距样式 */
    marginRight?: string;
    /** 下外边距样式 */
    marginBottom?: string;
    /** 左外边距样式 */
    marginLeft?: string;
}
```

## BorderStyle

```ts
/**
 * 组件边框样式
 * - border < borderXXX
 */
export type BorderStyle = {
    /** 边框圆角 */
    borderRadius?: string;
    /** 边框样式 */
    border?: string;
    /** 上边框样式 */
    borderTop?: string;
    /** 右边框样式 */
    borderRight?: string;
    /** 下边框样式 */
    borderBottom?: string;
    /** 左边框样式 */
    borderLeft?: string;
}
```

## PaddingStyle

```ts
/**
 * 内边距样式
 * - 优先级：padding < paddingXXX
 */
export type PaddingStyle = {
    /** 内边距 */
    padding?: string;
    /** 上内边距 */
    paddingTop?: string;
    /** 右内边距 */
    paddingRight?: string;
    /** 下内边距 */
    paddingBottom?: string;
    /** 左内边距 */
    paddingLeft?: string;
}
```

## TransitionStyle

```ts
/** 过渡效果 样式 */
export type TransitionStyle = {
    /** 过渡效果 */
    transition?: string;
    /**
     * 过渡效果属性
     * - 如height、width、left、、、
     */
    transitionProperty?: string;
    /** 过渡效果持续时间 */
    transitionDuration?: string;
    /** 过渡效果延迟时间 */
    transitionDelay?: string;
    /**
     * 过渡效果函数
     * - 暂时固定效果，后期支持自定义
     */
    transitionTimingFunction?: ("ease" | "ease-in" | "ease-out" | "ease-in-out" | "linear" | "step-start" | "step-end");
}
```

## TransformStyle

```ts
/** 转化效果 样式 */
export type TransformStyle = {
    /** 转化效果 */
    transform?: string;
}
```

# 示例

```ts
import { css, useStyle, HEIGHT, WIDTH } from "snail.view";

// 转换并应用样式
const descriptor = css.parse({ height: "100px", width: WIDTH.fitContent });
css.operate(el, "add", descriptor);
css.operate(el, "clear", descriptor);

// 构建结构化样式对象
const style = css.buildStyle({ width: HEIGHT.maxContent, textAlign: "center", opacity: 0.8 });

// 动态注入隔离样式
const manager = useStyle();
document.body.classList.add(manager.namespace);
manager.build([
    { rule: ".panel", style: { backgroundColor: "#fff", "--panel-gap": "8px" } },
    { mode: "child", rule: ".item", style: { padding: "4px" } }
]);
manager.destroy(); // 自动移除 <style> 标签
```

# 常见错误

- `useStyle()` 后忘记把 `namespace` 加到上层 DOM 的 `class` 上，生成的样式不会命中元素。
- `mode: "nesting"` 中传入多级选择器（如 `.a .b`）会导致选择器拼接错乱。
- `buildStyle` 只处理 [AllStyle](#allstyle) 列举的 key；`filter`、`gridTemplateColumns` 等未列举属性会被忽略，需用 `css.operate` 直接设置内联样式。
