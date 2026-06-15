# Teaching Lecture System

教学讲义系统的通用化封装目录。

本目录用于承接从现有高中数学讲义系统中逐步迁移出来的通用能力。当前阶段已经完成一个可独立运行的页面外壳：顶栏、预览区、编辑区、授课模式切换和基础主题。

旧高中数学系统仍以仓库根目录的 `package.json`、`src/`、`server/`、`data/` 为准。迁移完成前，本目录不影响旧系统启动、构建和数据保存。

## 运行

```bash
npm run dev
```

默认地址：

- 前端：http://localhost:7777
- 后端：http://localhost:5555
- 健康检查：http://localhost:5555/api/health

构建：

```bash
npm run build
```

## 当前结构

```text
server/
  index.js                 后端入口，当前提供健康检查

src/
  App.vue                  页面外壳：顶栏 + 预览区 + 编辑区
  main.ts                  Vue 入口
  element-plus.ts          Element Plus 最小组件注册
  styles/theme.css         主题色、尺寸、布局变量

  components/topbar/
    AppTopbar.vue          顶栏装配层
    TopbarCourseEntry.vue  左侧课程包入口
    TopbarVolumeNav.vue    中间册别导航
    catalog/               册别弹窗与目录树选择
    TopbarTeachingTools.vue 授课模式白板工具占位
    TopbarClock.vue        授课模式左侧时钟
    TopbarModeSwitch.vue   右侧授课/编辑切换
    types.ts               顶栏相关类型

  composables/
    useTeachingClock.ts    授课时钟

  config/
    app.config.ts          系统级配置，不维护课程册别

data/
  README.md                后续课程包数据约定
docs/
  catalog.md               册别弹窗和章节选择约定
  layout.md                页面布局约定
  workspace-state.md       当前课程、册别和章节的持久化约定
```

## 布局约定

页面分为三块：

- 顶栏：`64px` 高。
- 左侧预览区：编辑模式下占下方工作区约 `58%`，保留少量舞台感。
- 右侧编辑区：编辑模式下占约 `42%`，最小宽度 `520px`，贴顶栏、贴右侧、贴底部，只保留左侧和顶部的极淡分隔。

授课模式下：

- 右侧编辑区隐藏。
- 预览区占满下方空间。
- 点击“授课”请求浏览器全屏。
- 点击“编辑”退出全屏并回到编辑布局。

## 顶栏规则

编辑模式：

```text
左侧：课程包入口
中间：册别导航
右侧：授课入口
```

授课模式：

```text
左侧：时钟
中间：白板工具
右侧：编辑入口
```

当前册别数据来自 `data/*/catalog.json`，由后端 `/api/courses` 读取后传给顶栏。`src/config/app.config.ts` 只保留系统名称、品牌短标和顶栏尺寸等系统级配置，不维护具体册别。

## 主题约定

主色调已定为：

```css
#21493f
```

主题变量集中在 `src/styles/theme.css`。后续新增预览区、编辑器、弹层、白板工具时，应优先使用这些变量，保持“白纸 + 浅灰绿背景 + 深松石绿强调”的系统气质。

设计方向：

- 工具型界面，不做营销式首页。
- 尽量减少硬边框。
- 必要分隔使用极淡阴影或细线。
- 右侧编辑区是工作面板，不做浮动卡片。
- 预览区和授课区最终共用同一套讲义渲染器，只是显示尺寸不同。

## 迁移原则

1. 每次只迁移一个明确能力，保持旧系统可运行。
2. 通用系统能力进入本目录，课程内容进入独立数据包。
3. 不把高中数学假设写死在通用组件里。
4. 预览和授课共用同一份渲染模型。
5. 编辑器只维护数据，不维护另一套展示结构。
