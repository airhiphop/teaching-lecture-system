# Content Data Model

教学讲义系统的数据分为两层：目录索引和正文内容。

## 目录索引

目录索引放在每个课程包的 `catalog.json` 中，用于顶栏册别、章节弹窗、状态持久化和正文文件定位。

```json
{
  "id": "high-school-math",
  "title": "高中数学",
  "stage": "高中",
  "subject": "数学",
  "volumes": [
    {
      "id": "g10a",
      "title": "高一上册",
      "contentIds": ["g10a-ch-01"]
    }
  ],
  "contents": [
    {
      "id": "g10a-ch-01",
      "volumeId": "g10a",
      "title": "集合",
      "section": "第1章",
      "type": "ch",
      "level": "chapter",
      "file": "g10a/g10a-ch-01.json",
      "parentId": null
    }
  ]
}
```

### 目录字段

- `id`：全局唯一目录项 ID，格式为 `{volumeId}-{type}-{number}`。
- `volumeId`：所属册别 ID。
- `title`：展示标题。
- `section`：章节编号或栏目名，例如 `第1章`、`1.1`、`问题与探究`。
- `type`：内容类型，例如 `ch`、`sec`、`subsec`、`topic`、`explore`、`read`、`modeling`、`project`、`appendix`。
- `level`：目录层级，例如 `chapter`、`section`、`subsection`、`topic`、`summary`。
- `parentId`：父目录项 ID。章级内容可以省略。
- `file`：正文 JSON 文件路径，相对于课程包目录。
- `legacyId` / `legacyFile`：仅用于迁移追踪，后续新数据不依赖它们。

目录索引只描述“有什么内容、在哪里、层级关系是什么”，不承载正文页面数据。

## 正文内容

正文内容放在具体册别目录下，例如：

```text
data/high-school-math/g10a/g10a-sec-01-01.json
```

推荐结构：

```json
{
  "meta": {
    "id": "g10a-sec-01-01",
    "title": "集合的概念与表示",
    "subtitle": "1.1",
    "courseId": "high-school-math",
    "volumeId": "g10a",
    "type": "sec",
    "version": 1
  },
  "pages": [
    {
      "id": "page_01",
      "title": "第 1 页",
      "layout": "stack",
      "settings": {
        "gap": "normal",
        "scroll": true
      },
      "items": [
        {
          "blockId": "block_definition_01",
          "slot": "main",
          "order": 0
        }
      ],
      "align": "center",
      "valign": "top"
    }
  ],
  "unifiedBlocks": [
    {
      "id": "block_definition_01",
      "type": "definition",
      "title": "集合与元素",
      "children": [
        {
          "type": "row",
          "layout": "stack",
          "items": [
            {
              "type": "text",
              "text": "一般地，一定范围内某些确定的对象的全体组成一个集合。"
            }
          ]
        }
      ]
    }
  ]
}
```

### 顶层字段

- `meta`：正文文件自描述信息。
- `pages`：页面列表。每一页只描述本页引用哪些内容块，以及这些块的顺序。
- `unifiedBlocks`：内容块池。正文真正内容统一放在这里。

如果 `pages` 为空，渲染器可以默认展示全部 `unifiedBlocks`。

### Meta 模型

```json
{
  "id": "g10a-sec-01-01",
  "title": "集合的概念与表示",
  "subtitle": "1.1",
  "courseId": "high-school-math",
  "volumeId": "g10a",
  "type": "sec",
  "version": 1
}
```

- `id`：正文 ID，通常与目录项 ID 一致。
- `title`：正文标题。
- `subtitle`：正文副标题，通常为小节编号或栏目补充。
- `courseId`：所属课程包。
- `volumeId`：所属册别。
- `type`：正文类型，通常与目录项 `type` 一致。
- `version`：正文模型版本，当前为 `1`。

## 页面模型

```json
{
  "id": "page_01",
  "title": "第 1 页",
  "layout": "stack",
  "align": "center",
  "valign": "top",
  "settings": {
    "gap": "normal",
    "scroll": true
  },
  "items": [
    {
      "blockId": "block_01",
      "slot": "main",
      "order": 0
    }
  ]
}
```

- `id`：页面稳定 ID，必选。编辑器拖动、复制、删除、保存时依赖它识别页面。
- `title`：页面标题，可选，主要给编辑器和调试使用，不承担正式页码逻辑。
- `layout`：页面版式，必选。当前支持 `stack`，后续可扩展 `two-column`、`grid`、`focus`、`board`。
- `align`：页面内容水平对齐方式，可选，取值为 `left`、`center`、`right`。
- `valign`：页面内容垂直对齐方式，可选，取值为 `top`、`center`、`bottom`。
- `settings.gap`：页面内 block 间距，可选，取值为 `compact`、`normal`、`loose`。
- `settings.scroll`：页面正文是否允许内部滚动，可选，教学讲义默认允许滚动。
- `items`：本页内容块引用。
- `blockId`：引用 `unifiedBlocks` 中的内容块。
- `slot`：版面位置，可选，取值为 `main`、`left`、`right`、`top`、`bottom`、`aside`。
- `order`：同一页内的排序。

页面不直接写正文内容，只引用内容块。

## 内容块模型

```json
{
  "id": "block_01",
  "type": "example",
  "title": "判断对象能否组成集合",
  "children": [
    {
      "type": "row",
      "layout": "stack",
      "items": [
        {
          "type": "text",
          "text": "下列说法正确的是..."
        }
      ]
    },
    {
      "type": "row",
      "layout": "two-column",
      "columns": ["1fr", "240px"],
      "items": [
        {
          "type": "table",
          "table": []
        },
        {
          "type": "image",
          "src": "images/example-01.png",
          "alt": "题目插图"
        }
      ]
    }
  ],
  "attachments": [
    {
      "id": "answer_01",
      "type": "answer",
      "title": "答案与解析",
      "defaultCollapsed": true,
      "children": [
        {
          "type": "row",
          "layout": "stack",
          "items": [
            {
              "type": "text",
              "text": "答案：B"
            }
          ]
        }
      ]
    }
  ]
}
```

- `id`：内容块唯一 ID，必选。
- `type`：内容块类型，必选。
- `title`：内容块标题，可选。
- `number`：内容块编号，可选。定义、定理、推论、例题可由系统按章自动生成；性质一般不自动编号，如确实需要可手动写入。
- `children`：主体内容行，必选。每个 row 从上往下排；row 内可以放一个或多个内容元素。
- `attachments`：附属内容块，可选，通常用于证明、答案与解析、补充说明。

标准主体块类型：

- `text`
- `definition`
- `theorem`
- `property`
- `corollary`
- `example`
- `practice`
- `tip`
- `warning`
- `note`
- `summary`

`definition`、`theorem`、`property`、`corollary`、`example`、`practice` 是数学讲义里的主体块。  
`tip`、`warning`、`note`、`summary` 是轻量提示或总结块。

## 附属块模型

附属块挂在主体 block 的 `attachments` 中。它不是必选字段，只有需要证明、答案、解析或补充说明时才加入。

```json
{
  "id": "proof_01",
  "type": "proof",
  "title": "证明",
  "defaultCollapsed": true,
  "children": []
}
```

标准附属块类型：

- `proof`：证明，通常跟在定理、性质、推论后面。
- `answer`：答案与解析，通常跟在例题、练习后面。
- `explanation`：补充说明。
- `reference`：引用或拓展阅读。

`defaultCollapsed` 默认视为 `true`。这样授课时一个例题只需要展开一次“答案与解析”，展开后内部可以包含答案、思路、过程等 children。

## 内容节点

`children` 是内容行数组。block 内部按 row 从上往下排列；每个 row 内部再决定这一行是单元素、并排、双栏还是网格。

内容行：

```json
{
  "type": "row",
  "layout": "stack",
  "items": [
    { "type": "text", "text": "文本内容" }
  ]
}
```

```json
{
  "type": "row",
  "layout": "two-column",
  "columns": ["1fr", "240px"],
  "gap": "normal",
  "items": [
    { "type": "table", "table": [] },
    { "type": "image", "src": "images/example-01.png" }
  ]
}
```

row 字段：

- `type`：固定为 `row`。
- `layout`：行内布局，取值为 `stack`、`inline`、`two-column`、`grid`。
- `columns`：列宽配置，可选，主要用于 `two-column` 或 `grid`。
- `gap`：行内间距，可选，取值为 `compact`、`normal`、`loose`。
- `items`：这一行里的内容元素。

内容元素：

```json
{ "type": "text", "text": "文本内容" }
```

```json
{
  "type": "choices",
  "columns": "auto",
  "items": [
    { "label": "A", "text": "选项 A" },
    { "label": "B", "text": "选项 B" }
  ]
}
```

```json
{
  "type": "table",
  "table": {
    "columns": [
      { "id": "c1", "width": "1fr" }
    ],
    "rows": [
      { "id": "r1" }
    ],
    "cells": [
      {
        "id": "cell-r1-c1",
        "row": "r1",
        "column": "c1",
        "children": [
          {
            "type": "row",
            "items": [
              { "type": "text", "text": "单元格内容" }
            ]
          }
        ]
      }
    ]
  }
}
```

```json
{
  "type": "parts",
  "columns": 1,
  "labelStyle": "(1)",
  "items": [
    {
      "id": "part_1",
      "label": "1",
      "children": [
        {
          "type": "row",
          "items": [
            { "type": "text", "text": "小问内容" }
          ]
        }
      ]
    }
  ]
}
```

```json
{
  "type": "image",
  "src": "images/example-01.png",
  "alt": "题目插图",
  "width": "240px",
  "scale": 1,
  "caption": false
}
```

```json
{ "type": "space", "height": "normal" }
```

标准内容元素类型：

- `text`
- `choices`
- `table`
- `image`
- `parts`
- `space`
- `group`

约定：

- `text` 是核心文本节点，数学公式也写在 text 中，后续由 LaTeX 渲染器处理。
- `choices.columns` 可取 `auto`、`1`、`2`、`4`，默认 `auto`。
- `table` 采用 columns / rows / cells 结构；单元格 `children` 继续使用 row[]。
- `parts.columns` 可取 `1`、`2`、`4`，默认 `1`；`labelStyle` 可取 `(1)`、`1.`、`a.`、`i.`、`I.`；每个小项的 `children` 继续使用 row[]，支持递归。
- `image.src` 必选，`width`、`scale`、`caption` 可选；`caption` 默认 `false`，可设为 `auto` 由父级生成图注。
- 行负责局部排版，内容元素只表达自己是什么。

## 后续原则

- `catalog.json` 只做索引，不放正文。
- 正文 JSON 只关心页面和内容块，不关心顶栏和课程包切换。
- 页面只引用块，不复制块内容。
- 旧系统数据迁入时必须转换为新模型，前端不维护旧表格、旧分项或旧题目结构兼容。
- 新增字段先写进模型文档，再进入数据和组件。

## 新建内容

新建正文文件或编辑器新增页面、block、row、node 时，优先使用 `src/components/lecture/contentFactory.ts` 中的工厂函数，避免手写时漏字段或写错默认值。

推荐最小示例：

```json
{
  "meta": {
    "id": "g10a-sec-01-01",
    "title": "集合的概念与表示",
    "subtitle": "1.1",
    "courseId": "high-school-math",
    "volumeId": "g10a",
    "type": "sec",
    "version": 1
  },
  "pages": [
    {
      "id": "page_01",
      "title": "第 1 页",
      "layout": "stack",
      "align": "center",
      "valign": "top",
      "settings": {
        "gap": "normal",
        "scroll": true
      },
      "items": [
        {
          "blockId": "block_definition_01",
          "slot": "main",
          "order": 0
        }
      ]
    }
  ],
  "unifiedBlocks": [
    {
      "id": "block_definition_01",
      "type": "definition",
      "title": "集合与元素",
      "children": [
        {
          "type": "row",
          "layout": "stack",
          "gap": "normal",
          "items": [
            {
              "type": "text",
              "text": "定义正文，数学公式保持原始 LaTeX 写法，例如 $a\\in A$。"
            }
          ]
        }
      ]
    }
  ]
}
```

每次迁移或新建正文后运行：

```text
npm run validate:content
```

这个检查会验证 `pages`、`unifiedBlocks`、`children`、`table`、`parts`、`choices`、`image` 等核心字段是否符合当前模型。
