---
name: excalidraw-diagram
description: 用于生成 Excalidraw 可编辑图表与讲解图。当用户提到讲解图、架构图、流程图、示意图或要求可视化说明时立即调用；所有图表请求默认使用。
---

## 工作流程

## 触发条件

当用户使用以下表达时，直接调用本 Skill，而不是先给纯文字说明：
- 帮我生成讲解图
- 画一个讲解图
- 帮我画架构图 / 流程图 / 示意图
- 用图讲一下 / 可视化说明一下
- 生成一个 Excalidraw 图

如果用户明确希望是"讲解图"，默认理解为需要一张可编辑的 Excalidraw 说明图；除非信息明显不足，否则优先直接生成。

> 默认输出目录：`/Users/Excalidraw/`。生成图表文件时不要保存在当前目录，统一写入这个目录。

### 步骤 1：理解需求
在生成任何内容之前，确保你已了解：
- 他们要绘制的是什么概念或系统？
- 主要组件或部分有哪些？
- 它们之间的流程或关系是什么？

如果请求含糊不清（例如，"画一张 Docker 图"），请提出 1-2 个澄清问题：
- 具体是哪个方面？（架构、网络、卷等）
- 详细程度如何？（高层次概览 vs. 详细内部结构）

### 步骤 2：必要时进行调研
如果你对概念的技术准确性没有把握，请在绘制之前进行调研。验证：
- 正确的组件名称和关系
- 合理的层级和嵌套
- 准确的数据流向

### 步骤 3：规划布局
在编写任何 JSON 之前，先在脑中勾勒布局：
- 主要部分有哪些？（从左到右还是从上到下）
- 什么嵌套在什么里面？
- 哪些箭头连接哪些元素？

写下分区计划：
```
[区域 A: w=170] --40px 间距-- [区域 B: w=170] --40px 间距-- [区域 C: w=640]
```

### 步骤 4：生成元素
按以下顺序构建元素：
1. 最外层的盒子/容器
2. 区域标题文本
3. 嵌套元素（每个区域内从上到下）
4. 最后是箭头和箭头标签

### 步骤 5：保存并交付
1. 始终保存到 `/Users/jiajuanjuan/Studio/StudioWorkplace/Excalidraw/[concept-slug].excalidraw`
2. 在代码块中显示完整的 JSON，方便用户直接复制
3. 简要描述图表所展示的内容以及每个颜色区域代表的含义
4. 告诉用户文件已保存到 `/Users/jiajuanjuan/Studio/StudioWorkplace/Excalidraw/`，并说明如何使用该文件：

> **如何查看和编辑你的图表：**
> - 访问 excalidraw.com（免费，无需注册账户）
> - 方案 A：点击左上角的菜单（汉堡图标）> "Open" > 选择 `.excalidraw` 文件
> - 方案 B：复制上方的 JSON 代码块，打开 excalidraw.com，使用 Ctrl+V / Cmd+V 粘贴
> - 每个元素都完全可编辑——拖动以移动，抓取手柄以调整大小，双击以编辑文字

### 步骤 6：处理反馈
如果用户要求修改：
- 移动某个元素 = 更新该元素的 x/y + 所有依赖它的元素
- 修改文字 = 同时更新 `text` 和 `originalText` 字段
- 添加新区域 = 从调色板中为其分配一个新颜色，保持间距一致
- 如果图表变得复杂（20 个以上元素），按区域逐段构建以避免坐标错误

---

## 关键规则：文字对比度

彩色形状内的文字必须清晰可读。所有填充形状内的文字应使用 `#1e1e1e`（近黑色）或 `#343a40`（深炭灰色）。绝不要使用该区域的描边色作为该区域背景上的文字颜色（例如，黄色卡片上的黄色文字无法阅读）。区域的 strokeColor 仅保留用于形状边框和箭头。

---

## 设计原则

**颜色讲述故事：** 每个逻辑区域使用一种颜色。"输入"区域的所有内容都是蓝色。"输出"区域的所有内容都是绿色。观看者应在阅读任何文字之前就能理解结构。

**嵌套表示包含关系：** 如果 X 位于 Y 之内，那么 X 的盒子应绘制在 Y 的盒子内部，并保持一致的内边距。坐标是绝对的，而非相对的：`child_x = parent_x + padding`。

**标签要简短：** 每个标签 2-5 个词。更长的解释应作为带有较小 fontSize 和柔和颜色（`#868e96`）的注释。

**留白即结构：** 兄弟元素之间至少 15px 间距。主要区域之间至少 40px 间距。

**箭头承载意图：** 箭头颜色应与其用途匹配。为每个不明显的箭头添加标签。

---

## 布局系统

在编写 JSON 之前总是先规划坐标。

1. 识别主要区域（从左到右或从上到下）
2. 为每个区域分配固定宽度和起始 x 坐标
3. 计算间距：主要区域之间 40-60px，兄弟元素之间 15-25px
4. 在区域内从上到下推进：`next_y = current_y + current_height + gap`

**内边距规则：**
- 外框到内部标签：顶部偏移 8-10px
- 外框到嵌套盒子：四周偏移 10-15px
- 兄弟元素：10-15px 间距

**文本宽度技巧：** 设置文本宽度 = 父盒子宽度。当 `textAlign: "center"` 时，文本会自动居中。

**箭头标签：** 作为独立的文本元素定位，位于箭头中点 y 上方 20-25px，宽度和 x 与箭头匹配。

**坐标计算示例：**
```
区域 A: x=30,  w=170  -> 右边缘 = 200
间距:                    40px
区域 B: x=240, w=170  -> 右边缘 = 410
间距:                    40px
区域 C: x=450, w=600  -> 右边缘 = 1050
```

---

## 色彩系统

| 区域 | 用途 | strokeColor | backgroundColor |
|------|------|-------------|-----------------|
| 蓝色 | 输入、来源、外部服务 | `#1971c2` | `#e7f5ff` |
| 黄色 | 处理、转换 | `#f59f00` | `#fff9db` |
| 绿色 | 输出、容器、成功 | `#2f9e44` | `#d3f9d8` |
| 紫色 | 共享层、基础设施 | `#862e9c` | `#f3d9fa` |
| 红色 | 主机操作系统、警告、错误 | `#c92a2a` | `#ffe3e3` |
| 灰色 | 硬件、中性容器 | `#495057` | `#f8f9fa` |

对于嵌套元素，调整填充强度：
- 外层：最浅（例如 `#d3f9d8`）
- 内层：中等（例如 `#8ce99a`)
- 深层内部：浅至中等（例如 `#b2f2bb`）

---

## 字体规格

| 角色 | fontSize | fontFamily |
|------|----------|------------|
| 图表标题 | 32-36 | 1 (Virgil) |
| 区域标题 | 20-24 | 1 |
| 元素标签 | 16-18 | 1 |
| 注释 | 14-15 | 1 |
| 小型备注 | 12-13 | 1 |
| 代码标签 | 14-16 | 3 (Cascadia) |

文本宽度 = 父盒子宽度。文本 x/y 相对盒子 x/y 偏移约 8-10px 作为内边距。

---

## 元素架构

每个元素都需要这些基础字段。不要省略任何字段。

### 基础字段（适用于所有类型）
```json
{
  "id": "unique-string",
  "type": "rectangle|ellipse|diamond|arrow|line|text|freedraw",
  "x": 0, "y": 0,
  "width": 100, "height": 50,
  "angle": 0,
  "strokeColor": "#1e1e1e",
  "backgroundColor": "transparent",
  "fillStyle": "solid",
  "strokeWidth": 2,
  "strokeStyle": "solid",
  "roughness": 1,
  "opacity": 100,
  "groupIds": [],
  "frameId": null,
  "roundness": null,
  "boundElements": [],
  "updated": 1,
  "link": null,
  "locked": false
}
```

### 文本字段（添加到基础字段）
```json
{
  "text": "Label text",
  "fontSize": 16,
  "fontFamily": 1,
  "textAlign": "center",
  "verticalAlign": "top",
  "containerId": null,
  "originalText": "Label text",
  "lineHeight": 1.25
}
```

### 箭头字段（添加到基础字段）
```json
{
  "points": [[0, 0], [100, 0]],
  "lastCommittedPoint": null,
  "startBinding": null,
  "endBinding": null,
  "startArrowhead": null,
  "endArrowhead": "arrow"
}
```

### 关键值说明
- **fontFamily:** 1 = Virgil（手写体，默认），2 = Helvetica，3 = Cascadia（等宽字体）
- **roughness:** 0 = 平滑，1 = 略带粗糙（Excalidraw 默认质感），2 = 非常粗糙
- **fillStyle:** `"solid"` 用于干净简洁的图表，`"hachure"` 用于经典 Excalidraw 阴影线
- **roundness:** `null` = 尖角，`{"type": 3}` = 圆角矩形，`{"type": 2}` = 曲线箭头
- **strokeStyle:** `"solid"`、`"dashed"`（可选连接）、`"dotted"`

---

## 常见模式

### 带标签的盒子
```
[矩形: x, y, w, h]
[标题文字: x, y+10, w, fontSize=18]
[副标题: x, y+38, w, fontSize=14, strokeColor=#868e96]
```

### 嵌套容器
```
[主机矩形: x=0, y=0, w=640, h=500]
[主机标签: x=0, y=10, w=640]
[项目 1: x=15, y=50, w=190, h=200]
[项目 2: x=225, y=50, w=190, h=200]
[项目 3: x=435, y=50, w=190, h=200]
```

### 带标签的箭头
```
[箭头: x=start_x, y=mid_y, width=gap_width, points=[[0,0],[gap_width,0]]]
[标签: x=start_x, y=mid_y-25, width=gap_width, textAlign=center]
```

---

## JSON 外壳

每个图表都使用这个外壳：
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://excalidraw.com",
  "elements": [ ... ],
  "appState": {
    "gridSize": null,
    "viewBackgroundColor": "#ffffff"
  },
  "files": {}
}
```
