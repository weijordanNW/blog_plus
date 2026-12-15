---
title: 推荐插件安装
date: 2026-10-30
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Agent/DSH
tag:
  - feishu
---
[超详细的DSH安装和插件整合视频，从零带你玩转DSH](https://www.bilibili.com/video/BV1SgnS63EoH/?spm_id_from=333.337.search-card.all.click&vd_source=ac6ab4c3cdc5d0193edf55fd77ba0b4f)

*(⚠️ 特别注意：**【鱼的记忆】**和**【MemOS】*_两个记忆插件绝对不能共存，只能二选一！)_


---

### 一、 基础必装 & 核心增强（官方推荐必装）


**1. modlens 识图 OCR 插件**
- **作用：** 原生 DSH 不能看图，装完支持图片解析、截图识别、文字布局识别，补齐 AI 最大短板。

- **仓库地址：** [https://github.com/liustack/modlens](https://github.com/liustack/modlens)

- **安装命令：** `npx -y @deepseek-ai/dsh plugin --profile web add @liustack/modlens@3.26.3`
	
**2. dsh-at-file 文件快速引用插件**
- **作用：** 输入框输入 `@` 直接搜索、引用本地文件，一键修改、运行、编辑文件。

- **仓库地址：** [https://github.com/omdsh-dev/dsh-at-file](https://github.com/omdsh-dev/dsh-at-file)

- **安装命令：** `dsh plugin --profile web add ``https://github.com/omdsh-dev/dsh-at-file/archive/refs/tags/v0.7.0.tar.gz`
	
**3. archify 架构图流程图插件**
- **作用：** 一键生成交互式架构图、流程图、时序图，支持 PNG、网页导出。

- **仓库地址：** [https://github.com/tt-a1i/archify](https://github.com/tt-a1i/archify)

- **安装命令：** `dsh plugin --profile web add @tt-a1i/archify-dsh@1.0.0`
	
**4. MemOS 专业长期记忆插件 (项目工作首选)**
- **作用：** 跨会话永久记忆、记住你的编码习惯、项目结构、工作偏好、长期知识沉淀。

- **⚠️冲突提醒：** **与【鱼的记忆】强制二选一，绝对不能共存！**

- **仓库地址：** [https://github.com/Swd146296/dsh-memos-bridge](https://github.com/Swd146296/dsh-memos-bridge)

- **安装命令：** `dsh plugin --profile web add github:Swd146296/dsh-memos-bridge`
	
**5. last30days 时效性检索插件**
- **作用：** 只检索近 30 天最新内容，避免 AI 输出过时、老旧、失效资料。

- **仓库地址：** [https://github.com/Jesseovo/last30days-skill-cn](https://github.com/Jesseovo/last30days-skill-cn)

- **安装命令：** `dsh plugin --profile web add github:jesseovo/last30days-skill-cn`
	
**6. dsh-better-sidebar 增强侧边栏**
- **作用：** 强化侧边栏，新增 Git 面板、文件预览、子 Agent 管理、项目结构面板。

- **仓库地址：** [https://github.com/omdsh-dev/DSH-better-sidebar](https://github.com/omdsh-dev/DSH-better-sidebar)

- **安装命令：** `dsh plugin --profile web add github:omdsh-dev/DSH-better-sidebar`
	
**7. dsh-context Token 可视化看板**
- **作用：** 可视化查看上下文占用、缓存命中率、冗余数据，精准优化上下文。

- **仓库地址：** [https://github.com/bowenliang123/dsh-context](https://github.com/bowenliang123/dsh-context)

- **安装命令：** `dsh plugin --profile web add dsh-context@latest`
	
---

### 二、 成本与效率控制 (省钱、省流、防烧钱)


**1. dsh-session-cost 实时计费面板**
- **作用：** 输入框右侧实时显示本次对话花费、峰谷电价、余额统计，再也不会莫名烧余额。

- **仓库地址：** [https://github.com/Lzh3070/dsh-session-cost](https://github.com/Lzh3070/dsh-session-cost)

- **安装命令：** `dsh plugin --profile web add github:Lzh3070/dsh-session-cost`
	
**2. save-token 智能压缩省 Token**
- **作用：** 无损压缩模型返回内容，大幅降低 Token 消耗，不降低输出质量。

- **仓库地址：** [https://github.com/vibe-any/dsh-plugin-save-token](https://github.com/vibe-any/dsh-plugin-save-token)

- **安装命令：** `dsh plugin --profile web add github:vibe-any/dsh-plugin-save-token`
	
**3. caveman 深度精简省 Token**
- **作用：** 深度压缩超长文本再投喂模型，极致省 Token。（代价：首次安装消耗少量 Token，长期使用极度省钱）。

- **仓库地址：** [https://github.com/WODE25500/dsh-token-caveman](https://github.com/WODE25500/dsh-token-caveman)

- **安装命令：** `dsh plugin --profile web add github:WODE25500/dsh-token-caveman`
	
**4. dsh-whale-widget 余额费用挂件**
- **作用：** 桌面悬浮小鲸鱼挂件，实时查看余额消耗、用量统计。

- **仓库地址：** [https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget)

- **安装命令：** `dsh plugin --profile web add github:MeteorNOX/DeepSeek-Balance-Whale-Widget`
	
---

### 三、 界面美化与桌面娱乐


**1. dsh-video-skin 开机动画美化**
- **作用：** DSH 启动专属炫酷开机动画，界面颜值大幅提升。

- **仓库地址：** [https://github.com/Something11235/dsh-video-skin](https://github.com/Something11235/dsh-video-skin)

- **安装命令：** `dsh plugin --profile web add github:Something11235/dsh-video-skin`
	
**2. dsh-wallpaper-engine 壁纸引擎联动**
- **作用：** 完美兼容 Wallpaper Engine，导入动态壁纸、桌面工坊壁纸，全局美化 UI。

- **仓库地址：** [https://github.com/elysia395/dsh-wallpaper-engine](https://github.com/elysia395/dsh-wallpaper-engine)

- **安装命令：** `dsh plugin --profile web add github:elysia395/dsh-wallpaper-engine`
	
**3. dsh-dream-skin 全局主题美化**
- **作用：** 多套精美原生主题，支持自定义透明度、模糊度、界面配色。

- **仓库地址：** [https://github.com/RevolutionLA/dsh-dream-skin](https://github.com/RevolutionLA/dsh-dream-skin)

- **安装命令：** `dsh plugin --profile web add dsh-dream-skin@10.12.1`
	
**4. dsh-pet (及 Pro 版)**
- **基础版作用：** DSH 桌面宠物，浏览器浮层/置顶透明窗口，带物理甩抛动画、粒子特效。
	- **地址：** [https://github.com/PC2005-cloud/dsh-pet/tree/main/dsh-pet](https://github.com/PC2005-cloud/dsh-pet/tree/main/dsh-pet)
		- **命令：** `dsh plugin --profile web add dsh-pet`
	
- **Pro 版名称：dsh-pet-indesktop（大肥鱼 Pro 版）**
	- **Pro作用：** 整合多大佬升级玩法，支持唱歌、分身、AI 对话、音乐软件联动，适配 Windows/Linux/macOS 全系统。
		- **地址：** [https://github.com/Alisa0808/dsh-pet-indesktop](https://github.com/Alisa0808/dsh-pet-indesktop)
		- **命令：** `dsh plugin --profile web add github:Alisa0808/dsh-pet-indesktop`
		
---

### 四、 内容创作、自动化与辅助


**1. PPT-Design-Skill 一键生成 PPT**
- **作用：** 自动生成可编辑 PPTX 文件，自带数万套模板风格，一键出完整课件、汇报 PPT。

- **仓库地址：** [https://github.com/sunchaokun/PPT-Design-Skill](https://github.com/sunchaokun/PPT-Design-Skill)

- **专属安装命令：**
	```bash
	git clone https://github.com/sunchaokun/PPT-Design-Skill.git
	cd PPT-Design-Skill
	python installer/install.py --platform deepseek-harness --force
	```	
**2. EAC-design-world 短视频全自动制作**
- **作用：** 大肥鱼同款短视频全自动制作插件，一句话调度素材、剪辑、配乐，本地 ffmpeg 渲染成片，适合解说类短视频。

- **仓库地址：** [https://github.com/Ebony-Vinyl/EAC-design-world](https://github.com/Ebony-Vinyl/EAC-design-world)

- **安装命令：** `dsh plugin --profile web add github:Ebony-Vinyl/EAC-design-world`
	
**3. 朗读桥 TTS 语音朗读**
- **作用：** 让 AI 拥有真人语音朗读、配音能力，聊天、输出内容自动出声。

- **仓库地址：** [https://github.com/Yuuyuko-uu/dsh-tts-bridge](https://github.com/Yuuyuko-uu/dsh-tts-bridge)

- **安装命令：** `dsh plugin --profile web add github:Yuuyuko-uu/dsh-tts-bridge`
	
**4. obsidian-skills 双链画布适配插件**
- **作用：** 解决 AI 生成笔记、画布、双链结构错乱、排版崩坏问题。

- **仓库地址：** [https://github.com/Leo3-7/dsh-obsidian-inbox](https://github.com/Leo3-7/dsh-obsidian-inbox)

- **安装命令：** `dsh plugin --profile web add github:leo3-7/dsh-obsidian-inbox`
	
**5. emilkowalski/skills 移动端审美适配插件**
- **作用：** 解决项目电脑端正常、手机端比例失调、动效违和、审美不协调问题，自动适配双端审美。

- **仓库地址：** [https://github.com/emilkowalski/skills](https://github.com/emilkowalski/skills)

- **安装命令：** `npx skills@latest add emilkowalski/skills`
	
**6. Distilly 思维蒸馏固化插件**
- **作用：** 把你的工作习惯、思考逻辑、固定流程永久固化成 Skill，不用每次重复解释需求。

- **仓库地址：** [https://github.com/titanwings/distilly](https://github.com/titanwings/distilly)

- **安装命令：** `dsh plugin --profile web add github:titanwings/distilly`
	
**7. dsh-bili-scroll 自动刷 B 站**
- **作用：** 自动刷 B 站视频，读取视频字幕筛选优质内容，自动生成每日 B 站阅读日报，支持扫码登录 B 站账号。

- **仓库地址：** [https://github.com/cloverzz/dsh-bili-scroll](https://github.com/cloverzz/dsh-bili-scroll)

- **安装命令：** `dsh plugin --profile web add dsh-bili-scroll` （或 `github:cloverzz/dsh-bili-scroll`）
	
---

### 五、 专属人设与互动 (“养鱼”系列)


_(❗再次提醒：该系列插件与 MemOS 冲突，只能选其一)_



**1. 鱼的记忆（养鱼核心）**
- **作用：** 养鱼专属轻量化记忆，永久保存聊天人设、性格、对话记录。**（与 MemOS 强制二选一！养鱼必卸 MemOS）**

- **仓库地址：** [https://github.com/Yuuyuko-uu/dsh-fish-memory](https://github.com/Yuuyuko-uu/dsh-fish-memory)

- **安装命令：** `dsh plugin --profile web add github:Yuuyuko-uu/dsh-fish-memory`
	
**2. 主动搭话（养鱼灵魂插件）**
- **作用：** AI 空闲自动主动找你聊天、互动，真正养成活人设。

- **仓库地址：** [https://github.com/Yuuyuko-uu/dsh-speak-up](https://github.com/Yuuyuko-uu/dsh-speak-up)

- **安装命令：** `dsh plugin --profile web add github:Yuuyuko-uu/dsh-speak-up`
	
**3. 鱼的心情 情绪系统**
- **作用：** AI 拥有独立情绪、心情波动，语气、表情、态度随心情变化，真正活鱼养成。

- **仓库地址：** [https://github.com/Yuuyuko-uu/dsh-feiyu-mood](https://github.com/Yuuyuko-uu/dsh-feiyu-mood)

- **安装命令：** `dsh plugin --profile web add github:Yuuyuko-uu/dsh-feiyu-mood`
	
**4. DSH通QQ机器人**
- **作用：** 将你的 AI 小鱼接入 QQ，支持 QQ 私聊、群聊交互，随时随地养鱼。

- **仓库地址：** [https://github.com/wang-22-code/dsh-qqbot-bridge](https://github.com/wang-22-code/dsh-qqbot-bridge)

- **安装命令：** _(截图中未给出明确命令，按规律推测为)_ `dsh plugin --profile web add github:wang-22-code/dsh-qqbot-bridge`

