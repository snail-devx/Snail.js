# 方法

## getStyleProcessor

```ts
/**
 * 获取样式处理器
 * @param component         要打包的组件配置
 * @param context           组件上下文
 * @param options            全局配置
 * @returns 样式处理器对象
 */
export function getStyleProcessor(component: ComponentOptions, context: IComponentContext, options: BuilderOptions): IStyleProcessor;
```

返回冻结的 [IStyleProcessor](#istyleprocessor)。实现增量：

- PostCSS 插件链固定为 `buildUrlCheckerPlugin()` → `nested()` → `autoprefixer()`，`options.isProduction` 为真时追加 `cssnano`（`minifyFontValues: false`）。
- `transform` 先按 `from` 扩展名做预处理（仅 `processors` 中已注册语言），再调用 `@vue/compiler-sfc` 的 `compileStyleAsync`；`scopeId` 有值时启用 scoped 样式；`sourceMap` 由 `component.sourceMap` 与入参 `map` 共同决定。
- `transformFile(file)` 读取文本后以 `context.buildPath(file).dist` 作为 `to` 调用 `transform`。

# 常量

## STYLE_EXTEND_PATHS

```ts
/**
 * style样式的扩展路径
 * - less进行 @import 文件解析时作为文件查找备选路径使用；如可从 node_modules 下的npm包查找相对路径文件引用
 */
export const STYLE_EXTEND_PATHS: string[] = [];
```

进程级可变数组，预处理时作为 `paths: [dirname(from), ...STYLE_EXTEND_PATHS]` 传入预处理器。

# 类型定义

## StyleTransformResult

```ts
/**
 * Style样式转码编译结果
 */
export type StyleTransformResult = {
    /** 源文件地址 */
    src: string;
    /** 目标文件地址 */
    dist: string;

    /** 编译后的css文件信息 */
    css?: string;
    /** css的sourceMap信息 */
    map?: string;

    /** 依赖样式文件路径；@import引入了哪些style文件 */
    dependencies?: string[];
    /** 是否已经写入过了 */
    writed?: boolean;
}
```

## IStyleProcessor

```ts
export interface IStyleProcessor {
    /**
     * 转换编译文本样式
     * @param style 样式文本内容
     * @param from 样式内容来自哪里，用于分析内部的url文件地址、@import 等物理文件等
     * @param to 样式文件内容输出到哪里
     * @param map 已有的sourcemap；为false时不生成sourceMap值
     * @param scopeId 支持外部传入scopeId值，支持Vue的scope样式
     * @returns 编译结果与依赖列表
     */
    transform(style: string, from: string, to?: string, map?: any, scopeId?: string): Promise<ModuleTransformResult>;

    /**
     * 转义编译样式文件
     * @param file 样式文件地址
     * @returns 编译结果与依赖列表
     */
    transformFile(file: string): Promise<ModuleTransformResult>;
}
```

@remarks 源码 `models/style-model.ts` 中 `transform` 的第二个 `@param from` 重复出现且缺少 `to` 的说明，此处按实现签名补正；`transform` 返回值为 [ModuleTransformResult](../../snail.rollup/docs/types.md#moduletransformresult)（附带 `dependencies`）。
