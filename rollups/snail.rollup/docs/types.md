# 类型定义

## BuilderOptions

```ts
/**
 * 全局打包配置
 * - 约束项目src、dist、site目录等信息
 */
export type BuilderOptions = {
    /**
     * 【必填】项目根目录
     */
    root: string;

    /**
     * 所有js组件源文件路径
     * - 用于分析路径，实现组件源文件、目标输出同目录结构
     * - 取值约束：绝对地址，或相对项目根路径
     * - 不传则默认 root+src
     */
    srcRoot?: string;
    /**
     * 站点根目录
     * - 用于分析组件、资源在web站点中使用时的URL绝对路径
     * - 所有输出文件，必须在此目录下；否则会强制报错
     * - 取值约束：绝对地址，或相对项目根路径；不是srcRoot值、且不在srcRoot目录下
     * - 不传则默认 root+dist
     */
    siteRoot?: string;
    /**
     * 组件输出根目录
     * - srcRoot下组件源文件同目录结构输出到此目录下
     * - 结合siteRoot分析分析组件依赖资源路径URL绝对路径
     * - 取值约束：绝对地址，或相对项目根路径；在siteRoot下
     * - 不传则默认 root+dist
     */
    distRoot?: string;

    /**
     * 通用js库
     * - 这些js不会被rollup合并导包，而是作为独立三方依赖库存在
     */
    commonLib?: CommonLibOptions[];

    /**
     * css样式块合并提取成文件时的目录
     * - 使用相对路径，相对组件打包src路径；默认 ./css
     * - 在提取js组件库中使用vue文件时，基于此合并vue组件style样式：./css/[componentFileName].vue.css
     */
    cssChunkFolder?: string;

    /**
     * 是否是生产环境
     * - 默认false
     */
    isProduction?: boolean;
}
```

@remarks `checkBuilder` 中 `isProduction` 未传时取 `process.env.NODE_ENV === "production"`；`cssChunkFolder` 未在核心内消费，由 `snail.rollup-style` / `snail.rollup-vue` 使用。

## CommonLibOptions

```ts
/**
 * 公共js库配置：公共js作为rollup的external存在，不会打包到组件中
 */
export type CommonLibOptions = {
    /**
     * 【必填】库模块id；可用值：
     * - node_modules下的模块名，如vue
     * - 物理文件绝对路径地址；如src下的某个js作为公共库。此时使用path.resolve整理出绝对路径，否则影响打包结果
     * - 网络绝对路径地址：如"/snail/test/x.js"
     */
    id: string;
    /**
     * 类库全局变量名
     * - import此类库时的别名；打包时自动分析替换成此名称
     * -  - 如vue可换成Vue2，SVue等等
     * - 仅umd、iife等生效，es等情况无效下无效
     * - 组件为umd、iife打包时必填，否则报错
     */
    name?: string;
    /**
     * 类库文件URL地址
     * - 用于和html做绑定使用
     * - 若组件强制公共库使用url地址，则打包生成的js库依赖，也会使用此url地址
     * - 若无值，则使用id值
     */
    url?: string;
}
```

@remarks `checkCommonLib` 校验 `id` 非空且唯一，`url` 若提供须为合法网络路径并格式化，缺省时取 `id`；`name` 在校验阶段不强制，由 `output.globals` 动态读取。

## IRollupBuilder

```ts
/**
 * 接口：rollup构建器
 */
export interface IRollupBuilder {
    /**
     * 批量构建组件Rollup打包配置选项
     * @param components 组件对象数组
     * @param commonLib 公共js库；和component.commonLib做合并
     * @returns rollup打包配置数组
     */
    build(components: ComponentOptions[], commonLib?: CommonLibOptions[]): RollupOptions[];
    /**
     * 构建项目下的组件Rollup打包配置选项
     * - 自动分析项目下的打包组件信息
     * - 自动分析依赖的项目文件
     * @param projects 项目文件地址；绝对路径，或者向对BuilderOptions.root的向对路径
     * @returns rollup打包配置数组
     */
    buildProject(...projects: string[]): Promise<RollupOptions[]>;
    /**
     * 从命令行参数构建项目下的组件Rollup打包配置选项
     * - 自动从 --project 参数中分析要构建的项目的项目文件地址
     * - 内部执行 buildProject方法，完成实际项目打包配置构建
     * - 多个项目用空格分开；如 rollup --project ./.projects/common.js ./.projects/service.js
     * @returns rollup打包配置数组
     */
    buildFromCmd(): Promise<RollupOptions[]>;
}
```

## ComponentOptions

```ts
/**
 * 构建组件的配置选项
 * - 描述组件打包源、目标相关信息
 */
export type ComponentOptions = {
    /**
     * 【必填】js组件源文件
     * - 组件输出路径基于此分析：求相对srcRoot的路径，然后映射到distRoot目录下
     * - 内部引用的文件资源，自动基于此求相对路径，然后映射到输出路径下，并求URL
     * - 取值约束：绝对地址，或者相对srcRoot的路径；组件root目录下的文件
     */
    src: string;
    /**
     * 【必填】组件打包文件格式
     * - 默认amd模式
     */
    format?: ComponentFormatOptions;
    /**
     * 组件打包时的全局变量名
     * - 可通过此名访问组件提供的方法属性等
     * - 仅在打包支持script标签挂载方式时生效，且format为iife/umd
     * - 若isCommonLib为true时，推荐name设置值，否则入口组件为umd、iife打包格式时会报错
     */
    name?: string;

    /**
     * 组件附带的资产文件
     * - 自动将这些资产文件原样结构拷贝的组件输出路径下
     * - 资产文件不做任何操作，仅进行内容copy
     * - 取值约束：数组，元素为string时自动映射为资源src
     */
    assets?: Array<AssetOptions | string>;
    /**
     * 组件绑定的视图html文件
     * - 自动将组件依赖的commonLib、css等文件注入到视图中
     * - 将视图文件从源拷贝到指定的目标下
     * - 取值约束：数组，元素为String时自动映射为资源src
     */
    views?: Array<ViewOptions | string>;

    /**
     * 是否是公共js库
     * - 为公共js库时，将可以被其他js组件引入
     * - 默认false；为true时format推荐umd/amd/iife；为true时，name值需指定，否则无效
     * - 无特殊情况，推荐为true，方便js组件复用
     */
    isCommonLib?: boolean;
    /**
     * 组件依赖的通用js库
     * - 当前组件import的这些js不会被rollup合并导包，而是作为独立三方依赖库存在
     * - rollup打包时，会将所有可用的commonLib合并到此属性上。顺序：组件commonLib、全局commonLib
     */
    commonLib?: Array<CommonLibOptions>;
    /**
     * 禁用的通用js库
     * - 传入js库id值；为npm包时传入npm包名，src文件时传入文件绝对路径
     * - 在此列表中的js公共库，会被禁用，并将其代码合并到组件中
     */
    disableCommonLib?: string[];
    /**
     * 组件使用通用js库时强制url地址
     * - rollup打包时，会分析公共库js，重新生成相对于当前组件js的路径
     * - 此值为true时，会强制使用commonLib指定的url地址；
     * - 解决某些amd库无法进行相对路径依赖加载的问题
     */
    commonLibForceUrl?: boolean;

    /**
     * 组件root目录
     * - 打包时分析组件import资源，若非当前路径下的，则判定为三方公共资源；当前路径下的组件，做拷贝处理
     * - 取值约束：绝对地址，或者相对srcRoot的路径；srcRoot的子目录
     * - 若未传入，则直接使用组件src目录
     */
    root?: string;

    /**
     * 是否生成sourceMap
     * - 默认false
     * - 为true时，js和css同步生成sourcemap
     */
    sourceMap?: boolean;

    /**
     * 配合name使用；
     * - 默认值：name有值时强制true；则默认false
     * - 可避免name被全局重写
     * - - 为true时，this.snail = this.snail || {}
     * - - 为false|undefined时，this.snail={}
     */
    extend?: boolean;
    /**
     * 用于指定导出模式
     * - 可选取值
     * - - default 适用于只使用 export default ... 的情况
     * - - named   适用于导出超过一个模块的情况
     * - - none    适用于没有导出的情况（比如，当你在构建应用而非库时）
     * - - auto    指根据 input 模块导出推测你的意图
     * - 默认值：named
     */
    exports?: "default" | "named" | "auto" | "none";

    /**
     * 打包前，在源文件顶部的插入的字符串；然后再进行format格式打包输出
     */
    intro?: string;
    /**
     * 打包前，在源文件底部的插入的字符串；然后再进行format格式打包输出
     */
    outro?: string;
    /**
     * 打包后，在format格式打包输出文件顶部的插入的字符串
     */
    banner?: string;
    /**
     * 打包后，在format格式打包输出文件底部的插入的字符串
     */
    footer?: string;

    /**
     * 模块转换方法
     * - 默认值： default
     * - 详细参照：@see https://www.rollupjs.com/configuration-options/#output-interop
     */
    interop?: "compat" | "auto" | "esModule" | "default" | "defaultOnly" | ((id: string) => "compat" | "auto" | "esModule" | "default" | "defaultOnly");

    /**
     * js组件初始化方法
     * - 在rollupbuilder环境初始化加载完成后，调用此方法，完成js组件自身的一些环境依赖信息初始化
     * - 调用前component数据已检测好、并做了默认值构建，请谨慎修改组件值，避免影响功能
     * @param component 组件对象
     * @param options 构建器全局配置
     * @param context 组件上下文对象
     */
    init?: (component: ComponentOptions, options: BuilderOptions, context: IComponentContext) => void;

    /**
     * 【忽略】js组件输出路径
     * - 内部会自动根据src分析构建；外部写入值无效
     * - 放到这里单纯是为了智能提示
     */
    dist?: string;
    /**
     * 【忽略】js组件在siteRoot下的网络路径
     *  - 内部自动分析构建；外部写入值无效
     *  - 放到这里单纯是为了智能提示
     */
    url?: string;
}
```

@remarks `checkComponent` 补全 `format: "amd"`、`exports: "named"`、`dist`、`url`、`root`、`assets`、`views`、`commonLib`、`disableCommonLib`；`name` 有值且 `extend` 非布尔时强制为 `true`。`disableCommonLib`、`commonLibForceUrl`、`cssChunkFolder` 由 `snail.rollup-*` 插件消费，核心仅做校验 / 透传。

## ComponentFormatOptions

```ts
/**
 * 组件打包格式选项
 */
export type ComponentFormatOptions = "amd" | "cjs" | "es" | "iife" | "system" | "umd";
```

## AssetOptions

```ts
/**
 * 资源配置选项
 */
export type AssetOptions = {
    /**
     * 【必填】源文件路径
     * - 组件打包依赖的资源：这些资源会做强制自动拷贝
     * - 取值约束：绝对地址，或者相对srcRoot的路径；需在srcRoot目录下
     */
    src: string;
    /**
     * 【选填】资源输出路径；
     * - 无特殊传null即可，内部自动基于src和组件src分析映射
     * - 取值约束：绝对地址，或者相对distRoot的路径；需要在siteRoot目录下
     * - 填写固定值"_SITEROOT_"；表示输出到站点根路径下，如做站点首页使用的html文件
     */
    dist: string;

    /** 是否已经写入过了 */
    writed?: boolean;
}
```

@remarks 实现现状：`dist` 在类型声明中未标 `?`，但 `checkAssets` 会在缺省或空串时自动按 `src` 推导输出路径，外部可不传；`writed` 由 `AssetManager` 管理。

## ViewOptions

```ts
/**
 * 视图资源配置选项
 */
export type ViewOptions = AssetOptions & {
    /**
     * 句柄：用于外部再次处理视图html文件内容
     * @param src 视图源文件地址
     * @param content 视图html文件内容
     * @param component 视图所属组件对象
     * @param options 打包全局配置
     * @param context 组件上下文
     * @returns 处理完的html文件内容
     */
    handle?: (src: string, content: string, component: ComponentOptions, options: BuilderOptions, context: IComponentContext) => string;
}
```

## IComponentContext

```ts
/**
 * 接口：组件上下文
 * - 组件打包的各个组件中进行上下文数据共享
 * - 提供打包插件的一些助手类方法，方便插件基于组件环境构建信息
 */
export interface IComponentContext {
    /**
     * 组件打包过程中分析出来的依赖资源；如图片，这些自动copy到输出目录
     * - 需借助【snail.rollup-asset】包插件完成
     */
    assets: AssetOptions[];
    /**
     * 组件打包过程中依赖的commonLib字典
     * - key为模块id；value为对应的commonLib配置
     * - 配合rollup的globals属性使用，方便一键得到全局依赖
     */
    globals: Record<string, CommonLibOptions>;
    /** 是否watch模式 */
    isWatchMode: boolean;
    /** 是否生产环境 */
    isProduction: boolean;

    //#region ************************************** 助手类方法 *************************************
    /**
     * 是否是动态模块；id以 DMI:开头
     * @param id 模块Id
     * @returns 是则返回true，否则返回false
     */
    isDynamicModule(id: string): boolean;
    /**
     * 是否是Url模块：id以url开头
     * @param id 模块Id
     * @returns 是则返回true，否则返回false
     */
    isUrlModule(id: string): boolean;
    /**
     * 解析处理模块Id信息，基于id分析模块类型；如模块的url地址、类型等，ext等
     * @param source 模块来源，如通过import引入
     * @param importer  谁引入了source
     * @returns 引入的模块信息
     */
    resolveModule(source: string, importer: string): ModuleOptions;
    /**
     * 输出模块跟踪信息
     * @param who 谁要跟踪模块信息，一般传入插件名称
     * @param type 跟踪类型，如 asset、html、script、dynamic、、、
     * @param module resolve的模块对象
     */
    traceModule(who: string, type: string, module: ModuleOptions): void;
    /**
     * 是否是资源文件模块（.png / .jpg / .jpeg / .gif / .svg / .html）
     * @param module 模块信息或路径
     * @returns 是则返回true，否则返回false
     */
    isAsset(module: ModuleOptions | string): boolean;
    /**
     * 是否是js脚本模块（.ts / .js / .cjs / .mjs）
     * @param module 模块信息或路径
     * @returns 是则返回true，否则返回false
     */
    isScript(module: ModuleOptions | string): boolean;
    /**
     * 是否是css样式模块（.css / .less / .scss / .sass）
     * @param module 模块信息或路径
     * @returns 是则返回true，否则返回false
     */
    isStyle(module: ModuleOptions | string): boolean;
    /**
     * child是否是指定parent的子，或者子的子
     * @param parent 父级目录路径
     * @param child  文件/目录路径
     * @returns  子返回true；否则返回false
     */
    isChild(parent: string, child: string): boolean;
    /**
     * 是否是网络路径
     * - 完整网址：如https://cdn.jsdelivr.net/npm/vue@2
     * - 网络绝对路径：如 /xxx/x/x/x/xss.js、/xxxtest.css
     * @param path 路径
     */
    isNetPath(path: string): boolean;

    /**
     * 强制文件路径；若不是则替换掉
     * @param file 要换或追的文件
     * @param extName 期望的输出文件后缀名，如“.ts” ；不传则使用src中的后缀名
     */
    forceExt(file: string, extName: string): string;
    /**
     * 强制文件的后缀
     * - 将一些预编译文件输出后的后缀做一下强制修改
     * - 如 .ts强制.js,.less强制.css
     * @param file 文件路径
     * @returns 整理后缀后的新文件路径
     */
    forceFileExt(file: string): string;
    /**
     * 读取文件文本数据；默认utf-8模式读取
     * @param file 文件路径
     */
    readFileText(file: string): string;
    /**
     * 复制文件
     * @param src 源文件
     * @param dist 目标输出路径
     */
    copyFile(src: string, dist: string): void;
    /**
     * 写文件
     * @param dist 文件路径
     * @param data 文件内容
     */
    writeFile(dist: string, data: string | NodeJS.ArrayBufferView): void;
    /**
     * 构建src的输出路径
     * @param src 源文件路径
     * @returns dist为输出路径，url为网络路径
     */
    buildPath(src: string): { dist: string, url: string };

    /**
     * 必须在SrcRoot目录下，否则报错
     * @param module 模块信息
     * @param source 源文件
     * @param importer 由谁引入的source文件
     */
    mustInSrcRoot(module: ModuleOptions, source: string, importer: string): void;
    /**
     * 触发指定规则输出错误信息，非watch模式下，直接退出
     * @param rule 规则信息
     * @param source 源文件
     * @param importer 由谁引入的source文件
     * @param reasons 补充一些原因说明
     */
    triggerRule(rule: string, source: string, importer: string, ...reasons: string[]): void;
    //#endregion
}
```

@remarks `isWatchMode` 取 `process.env.ROLLUP_WATCH == 'true'`。`resolveModule` 源码 JSDoc 首条 `@param` 缺参数名，此处按签名补为 `source`；`isAsset` / `isScript` / `isStyle` 的后缀集合与空 `@param` / `@returns` 按实现补全。`getContext` 由内部创建并传入 `PluginBuilder`，未在 `src/index.ts` 导出。

## PluginBuilder

```ts
/**
 * 组件的插件构建器
 * - 在打包时，执行此方法，构建组件打包所需插件
 * - 执行时传递参数
 * - - component：当前组件的配置信息
 * - - context：组件上下文，用于组件打包各处共享一些数据
 * - - options：打包全局配置
 * - 返回值：rollup插件数组
 */
export type PluginBuilder = (component: ComponentOptions, context: IComponentContext, options: BuilderOptions) => InputPluginOption[];
```

## ModuleOptions

```ts
/**
 * 打包相关模块配置选项
 * - 打包模块，import引入模块相关信息
 */
export type ModuleOptions = {
    /**
     * 模块类型
     */
    type: ModuleType;
    /**
     * 模块id
     * - src时，为绝对路径地址
     * - net时，为网络绝对路径
     * - npm时，保持原样
     */
    id: string;
    /**
     * 模块来源；会对一些特殊模块引入，如url等做解析处理
     */
    src: string;

    /**
     * 模块文件扩展名
     */
    ext?: string;

    /**
     * 模块src上分析出来的查询条件
     * - 如url、raw等
     */
    query?: { [key: string]: string };
}
```

## ModuleType

```ts
/**
 * 模块类型
 *  - net：网络url
 *  - src：项目源码
 *  - npm：node_modules目录下npm包
 */
export type ModuleType = "net" | "src" | "npm";
```

## ModuleTransformResult

```ts
/**
 * 模块转码编译结果
 */
export type ModuleTransformResult = {
    /**
     * 编译后的代码
     */
    code: string;
    /**
     * sourcemap
     * - 不同地方情况不一样，先any表示
     */
    map: any | void;
    /**
     * 依赖哪些其他文件
     * - 如style中@import的文件。
     */
    dependencies?: string[];
}
```

## ProjectOptions

```ts
/**
 * 项目打包配置
 */
export type ProjectOptions = {
    /**
     * 当前项目要打包的js组件集合
     */
    components: ComponentOptions[],

    /**
     * 项目依赖项
     * - 依赖的其他项目文件绝对路径；或相对项目根路径
     * - 打包时分析项目下的commonLib组件，作为当前项目下所有components的commonLib使用
     */
    projectDeps?: string[],
}
```

@remarks `loadProjectDeps` 实际按 `resolve(project, "..", depFile)` 解析，即相对**当前项目文件所在目录**（而非 `BuilderOptions.root`）；源码 JSDoc 的「相对项目根路径」以此实现为准。
