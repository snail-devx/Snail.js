# 通用 CSS 类样式

> 来源：`src/styles/app.less`（随 npm 包分发为 `snail.view/dist/styles/app.less`），共 38 个通用类。所有类均嵌套在 `.snail-app` 下，页面根容器需带 `.snail-app` 类且待修饰元素为其后代；外部须自建 `.less` 文件 `@import`，不得用 `link.register()` 加载，见 [外部接入特例处理](../README.md#外部接入特例处理必须遵守)。

# 尺寸定位

- `.wh-fill`：宽高 100% 填满父容器（调用 `mixins.less` 的 `.wh-fill()` 混入），需父容器有确定尺寸。
- `.absolute-start`：绝对定位，左上角起始（`left: 0; top: 0`）。
- `.absolute-center`：绝对定位，水平垂直居中（`left: 50%; top: 50%` 配合 `translate(-50%, -50%)`）。
- `.hidden-xy`：水平与垂直方向溢出均隐藏。
- `.hidden-x`：仅水平方向溢出隐藏。
- `.hidden-y`：仅垂直方向溢出隐藏；源码行内注释误写为 `overflow-x: hidden`，以上述实际效果为准。

# flex 布局

- `.flex-center`：flex 布局，主轴与交叉轴均居中。
- `.flex-main-center`：flex 布局，仅主轴居中。
- `.flex-cross-center`：flex 布局，仅交叉轴居中。
- `.flex-end`：flex 布局，主轴与交叉轴均末端对齐。
- `.flex-column`：flex 布局，列为主轴（纵向排列）。
- `.flex-0`：`flex: none`，不自动撑开，用于覆盖默认 `flex: 1` 场景。
- `.flex-1`：`flex: 1`，自动撑开剩余空间。

# 文本省略与提示

- `.ellipsis`：单行文本超出显示省略号（调用 `mixins.less` 的 `.ellipsis()` 混入），需外部确定元素宽度。
- `.placeholder`：自定义占位提示文案样式，单行省略并使用 `#8a9099` 提示色；与 `input::placeholder` / `textarea::placeholder` 共用样式。

# 动画样式

源码注释「以 `.snail-动画名-进入/移出` 为规则」对应 `@keyframes` 的 `snail-` 前缀命名，实际类名如下，与 `snail.vue` 的 `MOTION` 常量不是同一套。除 `.circle-infinite` 为 `1s linear infinite` 外，其余动画时长均为 `0.2s`，退出动画通过同一 `@keyframes` 加 `reverse` 实现。

- `.fade-in` / `.fade-out`：淡入 / 淡出（透明度 `0` ↔ `1`）。
- `.scale-in` / `.scale-out`：放大进入 / 缩小退出（`scale(0)` ↔ `scale(1)`）。
- `.rotate-in` / `.rotate-out`：旋转进入 / 退出，伴随透明度变化（`rotate(0)` ↔ `rotate(360deg)`）。
- `.top-in` / `.top-out`：从上边进入 / 退出，垂直位移 `-100%` ↔ `0`，伴随淡入淡出。
- `.bottom-in` / `.bottom-out`：从下边进入 / 退出，垂直位移 `100%` ↔ `0`，伴随淡入淡出。
- `.left-in` / `.left-out`：从左边进入 / 退出，水平位移 `-100%` ↔ `0`，伴随淡入淡出。
- `.right-in` / `.right-out`：从右边进入 / 退出，水平位移 `100%` ↔ `0`，伴随淡入淡出；**实现现状**：`.right-out` 声明的 `transform` 终态为 `translateX(0)`（与 `.left-out` 的 `-100%` 不同），依赖 `reverse` 播放实现退出。
- `.circle-infinite`：持续旋转（`1s linear infinite`），常用于加载指示器。

# 滚动条与溢出

- `.normal-scrollbar`：滚动条宽高 10px。
- `.small-scrollbar`：滚动条宽高 6px。
- `.mini-scrollbar`：滚动条宽高 4px。
- `.none-scrollbar`：滚动条宽高 0px，隐藏滚动条但保留滚动能力。
- `.scroll-x`：仅 x 轴溢出出滚动条，y 轴隐藏。
- `.scroll-y`：仅 y 轴溢出出滚动条，x 轴隐藏。
- `.scroll-xy`：双轴均可滚动。
- `.scroll-none`：双轴均隐藏（与 `.hidden-xy` 等价）。

# 默认效果与 CSS 变量

引入 `app.less` 后，以下效果与变量自动对 `.snail-app` 及其后代生效，无需额外类名。

- `.snail-app`：默认字体 `Microsoft YaHei` 等，移除点击高亮；自身及所有后代强制 `box-sizing: border-box !important`；后代 `div` / `span` 默认 `font-size: 14px`。
- `--active-color`（`#5ca3ff`）：激活颜色，如 tab 页签选中时字体颜色。
- `--hover-color`（`#5ca3ff`）：鼠标移入时颜色。
- `--danger-color`（`#d91309`）：危险颜色，如删除按钮颜色。
- 文本输入元素（`.snail-app` 下的 `input[type="search"|"text"|"url"|"email"|"password"|"number"]` 与 `textarea`）：去除默认轮廓与外边框，统一为 1px 边框、4px 圆角、10px 水平内边距与 14px 字号；聚焦时边框 `#3292ea`，只读聚焦时边框 `#DDDFED`；隐藏搜索框原生清除按钮；`textarea` 设为块级并增加上下内边距以避免外层额外高度；`input[type="radio"]` / `input[type="checkbox"]` 清除边距；`input[type="number"]` 隐藏 WebKit 上下微调按钮。
- 占位符（`input::placeholder` / `textarea::placeholder` / `.placeholder`）：单行省略并使用 `#8a9099` 提示色。
- WebKit 滚动条：`.snail-app` 下默认 10px 宽高、圆角滑块 `rgba(180, 180, 180, 0.9)`、透明轨道，并隐藏滚动条按钮。

# 注意事项

- 所有类必须位于 `.snail-app` 后代中才会生效；`.normal-scrollbar` 等伪元素类同样如此。
- 滚动条样式仅覆盖 WebKit 内核浏览器（Chrome / Edge / Safari）；Firefox 需自行使用 `scrollbar-width` 等属性。
- `.wh-fill()` / `.ellipsis()` 等 Less 混入定义在 `mixins.less`（以 `()` 结尾不直接输出 CSS），需要自定义类名复用样式时可直接调用，见 `snail.view/dist/styles/mixins.less`。
