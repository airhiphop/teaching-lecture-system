# Block Themes

内容块颜色由 `src/components/lecture/blockThemes.ts` 统一管理。渲染区、编辑器、块选择器、目录标签后续都应从这里读取语义色，避免各处手写颜色。

## Presets

当前保留两套色系：

- `academicInk`: 学术墨韵。克制、耐看，适合默认授课视觉。
- `semanticContrast`: 语义高区分。块类型区分更明显，适合编辑器和效果对比。

默认使用：

```ts
defaultLectureBlockThemePresetId = 'academicInk'
```

后续做切换按钮时，只需要切换 preset id，再把当前 preset 传给渲染区和编辑器即可。

## Roles

两套主题都覆盖以下语义：

- `text`: 正文
- `definition`: 定义
- `property`: 性质
- `theorem`: 定理
- `corollary`: 推论
- `example`: 例题
- `practice`: 练习
- `tip`: 提示
- `warning`: 警告
- `note`: 注记
- `summary`: 小结
- `proof`: 证明
- `answer`: 解答
- `explanation`: 说明
- `reference`: 拓展

每个语义包含：

- `label`: 中文显示名。
- `color`: 主色，通常用于标题、图标、强调线。
- `soft`: 浅底色，通常用于块背景、标签背景。
- `border`: 分割线或轻边框色。
- `text`: 正文色，默认使用系统正文色。

## Usage

```ts
import { getLectureBlockThemeToken } from './blockThemes'

const token = getLectureBlockThemeToken('definition', 'academicInk')
```

组件应优先通过 CSS 变量承接颜色：

```vue
<section
  :style="{
    '--block-color': token.color,
    '--block-soft': token.soft,
    '--block-border': token.border,
  }"
>
  ...
</section>
```
