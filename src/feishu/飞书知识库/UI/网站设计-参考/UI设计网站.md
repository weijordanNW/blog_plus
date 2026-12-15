---
title: UI设计网站
date: 2026-11-05
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/UI/网站设计-参考
tag:
  - feishu
---
以下是 6 个组件库的具体地址整理，按你描述的风格和用途归类，方便直接对照取用。


### 6 个组件库地址速查


**BoardUI（苹果风 / 干净克制的后台与数据看板）**
- 官网：https://boardui.com

- GitHub：https://github.com/BoardUI/boardui

- 它提供 69 个免费组件源码，涵盖聊天、仪表盘、表格、卡片等，设计令牌有 400+ 个语义变量，浅色/深色共用同一套类名。
	
**Bencho（细腻交互 / 磁吸、滑动确认、卡片拖拽）**
- 官网：https://bencho.dev

- GitHub：https://github.com/cabralorenzo/bencho

- 核心是 **44 个交互 Block + 24 个界面音效**，全部免费 MIT 许可。每个 Block 是一个文件夹，复制即用，适合把按钮、菜单、拖拽反馈做得“活起来”。
	
**HeroUI Pro（成熟产品感 / 字体、间距、圆角、颜色高度统一）**
- Pro 官网：https://heroui.pro

- 开源基底（HeroUI v3）：https://heroui.com

- HeroUI Pro 是建立在开源 HeroUI 之上的**付费扩展**，增加 47+ 高级组件、生产模板和 AI tooling，适合需要频繁操作的产品后台或个人工具。
	
**beUI Pro（高级感品牌界面 / 渐变光影、插画、整站模板）**
- Pro 官网：https://pro.beui.dev

- beUI 开源版：https://beui.dev

- 走的是 **shadcn 兼容路线**，Pro 组件通过私有 shadcn registry 交付，安装命令直接在组件页复制。除了组件，还包含动画 Sections 和完整 Next.js 模板，适合做有品牌辨识度的首屏和整站。
	
**Libraries.dev（未来感 AI 界面 / 动态光球、声音光环、液态金属）**
- 官网：https://libraries.dev

- GitHub：https://github.com/Jakubantalik/Libraries.dev

- 七个独立 npm 包，每个对应一种“让 AI 界面活起来”的效果：`border-beam`、`thinking-orbs`、`bot-avatars`、`liquid-gooey`、`voice-glow`、`metal-fx`、`img-fx`。每个库的页面都有 **Copy prompt**，可以直接把整个效果的参数和使用方式喂给 AI agent。
	
**Watermelon UI（多元设计方向 / 工具界面到展示页面）**
- 官网：https://ui.watermelon.sh

- GitHub：https://github.com/WatermelonCorp/watermelon-platform

- **600+ 免费开源组件**，MIT 许可，覆盖 animated components、blocks、dashboards、templates。适合还没定视觉方向时，先在这里找一套喜欢的布局作为起点。
	
---

### 在 VibeCoding 中直接使用：三条通用路径


这几个库虽然风格不同，但接入 VibeCoding 的方式基本落在下面三条路径里，**不需要手动搬运代码**：



**① npm 导入（最通用）**

VibeCoding 环境（如 Softr Vibe Coding Block）默认支持 Tailwind + shadcn/ui，但**任何公共 npm 包都可以直接 import，环境会自动安装**。你只需要在 prompt 里说：“用 `border-beam` 给这张卡片加边框光束”，或者在代码里写 `import { BorderBeam } from 'border-beam'`，AI 就会处理依赖和接入。



**② CLI / shadcn registry（适合 beUI Pro、BoardUI、Watermelon）**

如果库提供了 CLI 或 shadcn registry，直接把安装命令交给 AI agent 执行即可。例如：
- BoardUI：`npx boardui add` 把组件源码复制进项目；

- beUI Pro：组件页复制 `npx shadcn@latest add https://pro.beui.dev/r/xxx.json` 这类命令；

- Watermelon UI 也提供 copy-paste 的 registry 输出。
	
**③ MCP / Copy Prompt（最适合 Libraries.dev 和交互类库）**

Libraries.dev 每个库页面都有 **Copy prompt** 按钮，复制后直接粘贴给 Cursor、Claude Code 等 agent，agent 会安装 npm 包并按你的主题参数接入。BoardUI 也提供 MCP server（boardui.com/mcp），可以在 Cursor 或 VS Code 中把组件库能力直接暴露给 AI。


