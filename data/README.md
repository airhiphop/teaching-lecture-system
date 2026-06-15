# Data Packages

这里后续用于承接不同学段、不同教材的数据包。

课程数据应负责提供册别、章节和正文内容。系统配置只负责发现和加载课程数据，不应由用户手工在配置文件中维护册别列表。

目录索引和正文内容的字段约定见 `docs/content-data-model.md`。后续迁移新正文或调整渲染器时，以这份模型文档为准。

建议结构：

```text
high-school-math/
  catalog.json
  g10a/
  g10b/
  g11a/
  images/
  sounds/

junior-school-math/
  catalog.json
  g7a/
  g7b/
  images/
  sounds/
```

`catalog.json` 后续可以由现有旧目录数据演进而来，至少应包含：

```json
{
  "id": "high-school-math",
  "title": "高中数学",
  "stage": "高中",
  "volumes": [
    {
      "id": "g10a",
      "title": "高一上册",
      "contentIds": []
    }
  ],
  "contents": []
}
```

当前阶段不迁移现有根目录 `data/` 内容。

## 已建立的课程数据

- `high-school-math/catalog.json`：高中数学固定册别。
- `junior-school-math/catalog.json`：初中数学固定册别。

高中数学的 `g10a`、`g10b`、`g11a` 目录项已经迁入 `high-school-math/catalog.json`。其中 `g10b` 和 `g11a` 保留了 `section -> subsection -> topic` 的多级目录关系，后续弹出目录和正文加载都按这套层级读取。其他册的 `contents` 和各册 `contentIds` 暂为空。

后续迁移正文内容时，按 `{volumeId}/{contentId}.json` 放置文件，例如：

```text
high-school-math/g10a/g10a-ch-01.json
high-school-math/g10a/g10a-sec-01-01.json
high-school-math/g10b/g10b-subsec-13-02-03.json
high-school-math/g10b/g10b-topic-13-02-03-01.json
high-school-math/g11a/g11a-subsec-01-02-01.json
```

目录项 ID 采用 `{volumeId}-{type}-{number}`，例如 `g10a-ch-01`、`g10a-sec-01-01`、`g10b-subsec-13-02-03`、`g11a-subsec-01-02-01`。迁移阶段目录项保留 `legacyId` 和 `legacyFile`，方便后续从旧数据文件搬正文。

前端顶栏的课程包和册别由后端接口读取：

```text
GET /api/courses
GET /api/courses/:courseId/catalog
GET /api/courses/:courseId/contents/:contentId
```

## 已迁入的正文文件

当前先迁入高一上册第 1 章正文，用于验证目录切换和正文加载闭环：

```text
high-school-math/g10a/g10a-ch-01.json
high-school-math/g10a/g10a-sec-01-01.json
high-school-math/g10a/g10a-topic-01-01-01.json
high-school-math/g10a/g10a-sec-01-02.json
high-school-math/g10a/g10a-sec-01-03.json
high-school-math/g10a/g10a-explore-01.json
high-school-math/g10a/g10a-read-01.json
```
