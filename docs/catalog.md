# Catalog Notes

顶栏册别弹窗负责从课程 `catalog.json` 读取目录项，并提供章节选择能力。它只处理目录选择，不直接读取正文内容。

## Component Layout

```text
src/components/topbar/
  TopbarVolumeNav.vue
  catalog/
    CatalogEntryButton.vue
    types.ts
    useVolumeCatalogTree.ts
```

- `TopbarVolumeNav.vue`：装配册别按钮、弹窗和三列目录。
- `CatalogEntryButton.vue`：统一渲染章、节、专题等目录项。
- `useVolumeCatalogTree.ts`：把平铺目录转换为树，并统一处理显示前缀。
- `types.ts`：目录树节点类型。

## Interaction

- 点击册别：打开对应册别目录，并同步当前册别。
- 悬停章或节：展开下一列目录。
- 点击任意目录项：选中当前目录项本身，不强制进入最后一级。
- 点击后弹窗关闭，预览区和编辑面板接收选中的 `contentId`。
- 点击弹窗外部或按 `Esc`：关闭弹窗。
- 弹窗不出现横向滚动；长标题在当前列中省略显示。

## Data Contract

目录来自 `data/{courseId}/catalog.json`。

```json
{
  "id": "g10b-subsec-13-02-03",
  "volumeId": "g10b",
  "title": "直线与平面的位置关系",
  "section": "13.2.3",
  "type": "subsec",
  "level": "subsection",
  "file": "g10b/g10b-subsec-13-02-03.json",
  "parentId": "g10b-sec-13-02"
}
```

优先使用 `parentId` 建立层级；如果旧数据暂时缺少 `parentId`，目录树会按 `level/type` 做兜底归属。

## Display Rules

- 章：显示为 `[第1章] 集合`。
- 节：显示为 `[1.1] 集合的概念与表示`。
- 小节：显示为 `[13.2.3] 直线与平面的位置关系`。
- 专题：显示为 `[专题1] 证明线面平行`，标题仍来自 `title`。

专题前缀由 ID 最后一段数字推导，例如 `g10b-topic-13-02-03-01` 显示为 `专题1`。

## Lecture Viewport

当前预览区已经切到 `components/lecture/LectureViewport.vue`。它是预览和授课共用的讲义视口骨架：

- `LectureViewport` 管理当前页和翻页。
- `LecturePageShell` 固定 16:10 页面结构。
- `LectureHeader`、`LectureBody`、`LectureFooter` 分别承接页眉、正文和轻量翻页页脚。
- `LectureBody` 是页面内部滚动区。
- `LectureBlock`、`LectureNode` 负责把 `unifiedBlocks` 做基础展示。
- 当前阶段仍是朴素渲染，后续正式样式和交互都在 `components/lecture/` 内继续完善。
