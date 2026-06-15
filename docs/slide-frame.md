# Slide Frame

讲义外框用于统一预览区和授课区的页面体验。预览和授课共用同一套结构，只通过容器尺寸产生整体缩放差异。

## Logical Canvas

- 讲义页内部固定使用 `1600 x 1000` 逻辑画布，对应 `16:10` PPT 比例。
- 预览区和授课区共用同一张逻辑画布，不为全屏重新排版。
- `src/components/lecture/slideCanvas.ts` 是画布尺寸和缩放算法的唯一来源。
- `LectureSlideFrame.vue` 只负责读取画布配置、计算外层显示尺寸，并通过 `transform: scale(...)` 整体放大或缩小画布。
- 预览区最大显示宽度当前为 `1180px`；授课模式按可用舞台空间等比放大。
- 字号、留白、页眉、正文和页脚都在逻辑画布内确定，因此全屏时只改变视觉大小，不改变换行和排版关系。
- 后续视觉微调只调整 `theme.css`、页眉、页脚和内容块样式；除非明确改变 PPT 规格，否则不再修改画布尺寸和缩放算法。

## Component Boundaries

- `LectureSlideFrame.vue`: 负责 16:10 舞台、纸张、安全边距、页面阴影和预览/授课尺寸。
- `LectureViewport.vue`: 负责内容数据归一、当前页状态、键盘翻页快捷键。
- `LecturePageShell.vue`: 负责页眉、正文、页脚三段布局。
- `LectureHeader.vue`: 负责节号、标题、品牌字标和顶部进度条。
- `LectureBody.vue`: 负责正文滚动容器，具体内容由 block 渲染器处理。
- `LectureFooter.vue`: 负责底部连续折线、页码滚动和左右翻页按钮。

## Design Tokens

外框相关参数集中在 `src/styles/theme.css`：

- `--tls-slide-aspect-ratio`: 页面比例，当前为 `16 / 10`。
- `--tls-slide-safe-margin`: 页面安全边距，上下左右统一。
- `--tls-slide-radius`: 页面纸张圆角。
- `--tls-slide-page-gap`: 页眉、正文、页脚之间的间距。
- `--tls-slide-header-min-height`: 页眉最小高度。
- `--tls-slide-footer-min-height`: 页脚最小高度。
- `--tls-slide-progress-duration`: 顶部进度条动画时长。
- `--tls-slide-control-duration`: 页脚数字滚动动画时长。
- `--tls-slide-ease-out`: 讲义外框统一缓动曲线。
- `--tls-slide-body-padding-top`: 正文区域顶部间距，用于控制页眉和第一个内容块之间的距离。
- `--tls-block-heading-font-size`: 内容块标题字号，当前基准为 `54px`。
- `--tls-block-body-font-size`: 内容块正文字号，当前基准为 `40px`。
- `--tls-block-icon-size`: 内容块图标尺寸，当前基准为 `72px`。

预览区是字号和布局的基准。授课模式不重新计算内部字号，只把预览画布作为整体等比放大，保证预览看到的行数、留白和排版关系在全屏时保持一致。

## Interaction

翻页方式：

- 点击页脚左右按钮。
- 键盘 `ArrowLeft` / `PageUp` 上一页。
- 键盘 `ArrowRight` / `PageDown` 下一页。

当焦点在输入框、文本域、下拉框或可编辑区域内时，键盘翻页不会触发，避免影响编辑。
