---
title: 默认标题
date: 2026-12-15
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/AI 工具与工程实践
tag:
  - feishu
---------------- | ---- | ------- | ------- | ---------- | ---- |
| **Agent Skills** | 提示词  | 带目录的说明书 | 低       | Markdown文件 | 低    |
| **MCP**          | 工具调用 | 标准化工具箱  | 高       | 软件包        | 高    |


### 3.8 SKILL的运行模式

- **a. 用户发起任务**

用户对 Claude Code 提需求，Claude Code 把这个请求连同当前可用的 Skills 列表结合元数据一起交给 AI，让 AI 先基于需求判断该用哪类能力。
- **b. AI 选择要用的 Skill**

AI 在可用的 Skills 里做匹配，然后返回指定的 Skills。
- **c. 按需加载 Skill 的指令层**

一旦选定 skill，Claude Code 才把该 skill 的具体定义交给 AI，这一步体现了 Skills 指令层**按需加载**：只有用到这个 skill 时，才把更详细的指令灌给模型。
- **d. 按需加载 Skill 的资源层 -> 读范文/材料 -> 生成最终回答**

如果需要使用到资源层，接下来 Claude Code 会执行读资源的动作，把 references/范文内容喂给 AI；AI 基于 用户材料 + skill 指令 + references 完成写作并输出 最终回答。

> **流程图描述**：  
>   
> 1. **用户**发起请求：“结合材料写作”，并向 **Claude Code** 提供材料。  
>   
> 1. **Claude Code** 将用户请求和 **Available Skills**（可用技能列表）一起发给 **AI**。  
>   
> 1. **AI** 返回选择结果：`Choose Skill: 帮我写作`。  
>   
> 1. **Claude Code** 按需加载**指令层**，将 Skill 定义发给 AI：  
> 	```plaintext  
> 	Skill:  
> 	- name: 帮我写作  
> 	- instruction: 结合我发你的材料，撰写一篇深度文案，如果是软件/AI/计算机相关的材料，请先阅读参考 references/ 里面所有的范文，学习我的行文风格。  
> 	```  
> 1. **Claude Code** 按需加载**资源层**，执行指令读取文件：`Read(.claude\skills\xxx\references\xxxx.md)`。  
>   
> 1. **Claude Code** 将读取到的**范文内容**喂给 **AI**。  
>   
> 1. **AI** 结合所有信息，向 **Claude Code** 返回**最终回答**。  
>   
> 1. **Claude Code** 将最终回答输出给**用户**。  
> 
![image](https://img.weijordan.cn/feishu/KgSgb51x0oV7RZx6sRucadU9nEd.png)

---

### 3.9 SKILL的设计理念


_(上面其实是一些SKILL的基础知识，相对来说是最基础，或者考到SKILL必问的。必须准备好。这一节可以理解为一个拔高项，我们不谈Skills的具体概念，而结合行业的痛点，发展趋势，未来的展望来聊Skills。如果你能和面试官讲出来，会体现出你其实是有思考，有想法，关注着行业发展和趋势的。把这些答了，是加分项)_



发展到现在（2026年初），现在的Agent工程的痛点不再是能不能做，而是**能不能交付**。目前的行业痛点是：


1. **虽然模型能力很强，但是常识很弱**，能解决通用问题，却在具体业务问题上频繁踩雷。经常做的是文本补全，而不是业务理解。这通常导致造出来的Agent需要质检，返工，人力成本高。

1. **现在经常导致的一个问题是，公司重复造轮子。** 给财务做一个Agent，法务做一个Agent，运营做一个Agent，每个Agent都有自己的权限，工具，prompt等。就会变成同一个业务规则，在5个Agent里各写一遍，这就导致重复造轮子很严重，难以维护。

1. **现在的Agent通常是一个会有复杂的prompts**，这导致token太大，模型不能精准执行，另外成本上升。当你用复制粘贴扩展能力，系统就会用维护地狱来还债。
	
所以行业发展到现在，需要从堆砌提示词，迭代，调试，优化做一个Agent的过程变成做一个**可治理，可迭代，可复用的产品**。通过Skills，行业开发Agent的模式变成去写一个**可复用，可管理的技能资产（Reusable skills）**，结合通用内核，来解决这些痛点。


---

### 3.10 参考视频和项目

#### 入门视频
推荐这两个：从skills是什么，组成，核心特点，实践，对比MCP这几个角度都讲了，基本是最基础的内容。这两个视频其实都围绕这几点讲，内容有重复性，可以结合互补着看，适合入门。

https://www.douyin.com/video/7592521205031177499
https://www.douyin.com/video/7590008747938876706
#### 进阶视频
这个讲了一些Skills背后的设计理念，行业痛点，学好了和面试官回答可以体现你的行业洞察能力。

[https://www.youtube.com/watch?v=xeoWgfkxADI](https://www.youtube.com/watch?v=xeoWgfkxADI)



这个提到了和Prompts的本质区别，以及提了两种skill的使用方式，相比入门视频深入一些。

[https://www.youtube.com/watch?v=ZzPoWrIzE1w](https://www.youtube.com/watch?v=ZzPoWrIzE1w)


#### 如何写SKILL
聊了这么多都是理论，到底如何写SKILL，看一下这个视频，特别是第13分钟开始，博主讲了如何写SKILL，原则是什么，现场展示了这个过程。其中他说的Feedback Cycle说的是写SKILL最重要的是迭代，这点我很认同。他的例子使用他自己写的Skill-builder生成skill(我用了感觉不好用），你可以使用官方的SKILL-Creator，其它的原理是一样的。



[https://www.youtube.com/watch?v=zKBPwDpBfhs&t=324s](https://www.youtube.com/watch?v=zKBPwDpBfhs&t=324s)


#### Skills实战
本小节提供了一些Skills的实例。


1. 为 AI Agent（如 Claude Code）提供一组操作 Obsidian 笔记的技能，让 AI 能直接创建、修改 Markdown / Canvas / Bases，实现“AI 管理知识库”。

[https://github.com/kepano/obsidian-skills](https://github.com/kepano/obsidian-skills)
1. 一个给 AI 编程 Agent 用的“工程化技能框架”，强制先澄清需求、写设计、做计划，再用子 Agent 按 TDD / DRY 的方式自动开发代码

[https://github.com/obra/superpowers](https://github.com/obra/superpowers)
1. 让 AI Agent 把“计划、进度、知识”写进持久化 Markdown 文件中，用文件系统当长期记忆，解决复杂任务中上下文丢失的问题（Manus 风格）。

[https://github.com/OthmanAdi/planning-with-files](https://github.com/OthmanAdi/planning-with-files)
1. Anthropic 的官方示例，关于Skill的编写规范，可以以这个为模板。比如命名规范，编写风格，可以把这个当作教科书。下面分享的这个官方文档是由Anthropic官方写的，文档里给的Skill的例子也引用了这个github 项目里的例子。完全可以相信这个仓库中的Skill的质量。这个项目里的Skill-Creator 也是被广泛使用的Skill.

[https://github.com/anthropics/skills/tree/main/skills](https://github.com/anthropics/skills/tree/main/skills)

[https://github.com/anthropics/skills/tree/main/skills/skill-creator](https://github.com/anthropics/skills/tree/main/skills/skill-creator)
#### 官方文档
这个文档是Anthropic 提供的教科书，包含Skill组成，如何命名，使用场景，常见范式等。非常值得一读，笔记的Skill文档部分很多地方我也是参考的这个文档。时间充足可以自己阅读，不充足可以看我的笔记，我的笔记总结了这个文档的最精髓部分。



[https://resources.anthropic.com/hubfs/The-Complete-Guide-to-Building-Skill-for-Claude.pdf?hsLang=en](https://resources.anthropic.com/hubfs/The-Complete-Guide-to-Building-Skill-for-Claude.pdf?hsLang=en)

[https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
