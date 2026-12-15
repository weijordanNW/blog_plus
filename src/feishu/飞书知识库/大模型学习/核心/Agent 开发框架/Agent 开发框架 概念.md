---
title: Agent 开发框架 概念
date: 2026-11-09
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/核心/Agent 开发框架
tag:
  - feishu
---
[Agent_开发框架选型指南.html](</feishu-files/飞书知识库/大模型学习/核心/Agent 开发框架/Agent 开发框架 概念/Agent_开发框架选型指南.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/Agent%20%E5%BC%80%E5%8F%91%E6%A1%86%E6%9E%B6/Agent%20%E5%BC%80%E5%8F%91%E6%A1%86%E6%9E%B6%20%E6%A6%82%E5%BF%B5/Agent_%E5%BC%80%E5%8F%91%E6%A1%86%E6%9E%B6%E9%80%89%E5%9E%8B%E6%8C%87%E5%8D%97.html" style="width:100%;height:80vh;border:0" title="Agent_开发框架选型指南.html"></iframe>

![image](https://img.weijordan.cn/feishu/Q3gFbELvEoPpZfxj2oYca9Rgn9f.png)
---
### 10 Agent 开发框架


> 📌 **内容重构说明**：该小节重构于 2026 年 8 月。根据 2026 年的面试经验，Agent 框架已经不算一个高频考点，同时对框架的考察一直不会很深入。在 2025 年，大家可能还会像准备八股文一样集中背诵 LangChain、LangGraph 的组件和概念，但到了 2026 年，这件事没有太多意义了，它们并不是大模型开发岗位的必学内容。



**为什么这么说？**

Agent 框架只是开发 Agent 应用的**工具**，工具本身不是重点，**工具背后封装的 Agent 能力才是重点**。况且各个公司开发用的框架也不一样，深入学习某一个框架，对于面试来说性价比并不高。



不同框架的 API 并不通用，但它们处理的核心问题高度相似，例如：
- 如何把函数、API、数据库或 MCP 服务封装成工具；

- 如何实现“模型决策—调用工具—读取结果—继续决策”的 Agent Loop（智能体循环）；

- 如何维护会话状态、短期记忆和长期记忆；

- 如何管理上下文、压缩历史和控制 Token；

- 如何进行分支、循环、并行、暂停与恢复；

- 如何实现 Human-in-the-loop（人工介入或审批）；

- 如何管理工具权限、凭据和执行沙箱；

- 如何记录 Trace（执行链路）、评测效果和失败原因；

- 如何保证重试、幂等、审计和生产可靠性。
	
**这些才是不同 Agent 框架背后共用的“内核”。** 掌握内核以后，切换框架主要是学习新的抽象和 API；如果只会背某个框架的 API，一旦项目更换技术栈，原有知识就很难迁移。因此，完全可以不使用框架，直接基于模型 API 手写 Agent。**框架的价值是减少重复开发，而不是赋予模型某种只有该框架才具备的智能。**



**回到面试角度，划重点：**
1. **必学**：知道市面上有什么框架，它的特点、优缺点、局限性。如何科学选择 Agent 的开发框架。这对于你做项目框架选型或回答面试问题（为什么使用这个框架）都有帮助。

1. **按需深入**：如果你使用了某个框架，请深入了解这个框架的特点、设计思想、理念、特性。对于你没用到的，简历里没写的框架，则不做学习要求。
	
---

### 10.1 主流框架和选型策略

#### 10.1.1 框架速览


我们使用 **GitHub 官方代表仓库的 Stars 数量**来衡量开源社区关注度（数据统计时间为 2026 年 8 月 11 日）。相比笼统地写“高”，Stars 提供了一个公开、可复查的量化依据。



> ⚠️ **注意**：Stars 只能作为热度参考，**不能直接等同于生产成熟度或企业采用率**。原因如下：  
> - 项目发布时间不同，较早发布的项目天然更容易积累 Stars；  
>   
> - Dify、LangChain 等面向更广泛的 AI 应用用户，受众规模与纯 Agent 运行时不同；  
>   
> - Claude Agent SDK、Google ADK 等项目采用多语言分仓，单个 Python 代表仓库可能低估整体生态；  
>   
> - GitHub Stars 无法反映闭源企业使用、云平台内部使用、API 稳定性、安全性和维护质量；  
>   
> - Stars 是累计值，不能单独反映近期增长速度和当前活跃度。  
> 



因此，下表把 Stars 称为**开源社区关注度**，而不是“框架质量分”或“市场占有率”。对于多仓库项目，统一选择最具代表性的官方主仓库，不对多个语言仓库的 Stars 求和。
![image](https://img.weijordan.cn/feishu/WqxwbCYq6oWNmxxSGGrcMYdknOh.png)
按本次统计的代表仓库 Stars 排序，前三名是：**Dify (152.1k)**、**LangChain (143.9k)** 和 **CrewAI (56.9k)**。这说明它们在开源社区中的关注度较高，但由于三者分别属于低代码平台、高层应用框架和多 Agent 框架，不能据此判断谁在技术上更适合某个具体项目。


---

#### 10.1.2 各框架使用方式


先讲解各个 Agent 框架使用方式，这是最直观理解不同框架特点的角度了。



**1. 方法一：组装组件——定义 Agent、工具和输出**
- **开发形式**：你通常先选择模型，再创建一个 Agent，为它写系统指令，并把搜索、数据库查询、发送邮件等函数注册成工具。运行后，模型可以返回工具调用请求；框架执行对应函数，再把结果交回模型，直到模型给出最终答案。

- **核心逻辑**：配置 Agent + 挂载 Tools + 调用 `run()`。

- **代表框架**：**LangChain、PydanticAI、OpenAI Agents SDK**。
		![image](https://img.weijordan.cn/feishu/C2JlbuDL3oiORqxgNkpcxyCWn5e.png)
**2. 方法二：搭建状态图——定义 State、Node 和 Edge**
- **开发形式**：不是创建一个 Agent 让它自由运行，而是先定义一份 **State**（保存消息、任务结果和进度），再把每一步操作写成 **Node**，最后用 **Edge** 把节点连接起来，并定义条件分支。

- **核心逻辑**：定义状态 $$
\rightarrow$$
 编写节点 $$
\rightarrow$$
 连接边 $$
\rightarrow$$
 编译并运行图。

- **代表框架**：**LangGraph**。
	![image](https://img.weijordan.cn/feishu/QfokbjopsoDZK2xFJOQczA6ungf.png)
**3. 方法三：组织 Agent 团队——定义 Role、Task 和协作关系**
- **开发形式**：首先不是画流程，而是创建多个 Agent。每个 Agent 定义自己的角色、目标、背景和可用工具。然后再定义每个角色要完成的 Task，以及任务按顺序、并行执行还是由管理者动态分派。

- **核心逻辑**：定义 Agents $$
\rightarrow$$
 分配 Tasks $$
\rightarrow$$
 设置协作方式 $$
\rightarrow$$
 启动 Crew。

- **代表框架**：**CrewAI、AgentScope**。
	![image](https://img.weijordan.cn/feishu/TkQVbhHwWoBcl3xxCEHczB27n8t.png)
**4. 方法四：配置工作环境——给 Agent 任务和可操作的电脑**
- **开发形式**：不需要预先写死步骤。给 Agent 总体任务，配置它可使用的**环境和权限**（如文件系统、终端、浏览器、代码仓库），Agent 收到任务后，会自己制定计划、执行命令、检查结果。

- **核心逻辑**：描述目标 $$
\rightarrow$$
 配置环境与工具 $$
\rightarrow$$
 设置权限 $$
\rightarrow$$
 让 Agent 持续执行。

- **代表框架**：**Deep Agents、Claude Agent SDK**。
	![image](https://img.weijordan.cn/feishu/M51nbhQNxoJ8E9xVbbqc3fZunvb.png)
**5. 方法五：搭建知识管道——定义数据源、索引和查询流程**
- **开发形式**：分为准备知识（接入 PDF/网页/数据库，切分并建立索引）和使用知识（定义检索器，让 Agent 在回答前找到资料）。

- **核心逻辑**：加载数据 $$
\rightarrow$$
 切分与索引 $$
\rightarrow$$
 检索相关内容 $$
\rightarrow$$
 交给 Agent 回答或行动。

- **代表框架**：**LlamaIndex**。
	![image](https://img.weijordan.cn/feishu/RpGVbImnqojbn9x2YNScR0Cfnmd.png)
**6. 方法六：在平台中编排并发布——配置工作流和应用**
- **开发形式**：面对一套完整的平台，选择模型、填写指令、添加工具/知识库、可视化连线。测试评估后，直接部署为 API 或聊天应用并查看日志。

- **核心逻辑**：配置 Agent $$
\rightarrow$$
 编排 Workflow $$
\rightarrow$$
 调试评估 $$
\rightarrow$$
 部署应用 $$
\rightarrow$$
 查看日志。

- **代表框架**：**Dify**。
	![image](https://img.weijordan.cn/feishu/QgonbaJjro3dyJxnPhWcA3pMnsd.png)	
---

#### 10.1.3 框架核心特点


上面从使用方式角度介绍，这里从框架最核心的特点介绍，**每个框架用一句话，说明它最核心的特点**：


- **LangChain**：生态最丰富的通用工具箱。适合快速做原型；但抽象较多，复杂流程容易变得不透明。

- **LangGraph**：控制力最强的状态图框架。状态持久化、检查点、恢复和“时间回溯”能力突出；代价是建模最复杂。

- **Deep Agents**：为长任务准备好的 Agent 骨架。自带规划、工作区、上下文压缩和子 Agent；短任务使用会显得偏重。

- **OpenAI Agents SDK**：轻量且容易上手的官方 SDK。与 OpenAI 生态结合自然；缺点是编排能力比较弱，不支持并行和循环。

- **Claude Agent SDK**：最擅长操作电脑环境。文件读写、Shell、搜索和代码修改能力开箱即用，特别适合编码 Agent。

- **Google ADK**：最像传统软件工程的 Agent 框架。允许用顺序、并行和循环等代码结构组织，把模型自主判断嵌入确定性流程。

- **Microsoft Agent Framework**：最适合微软技术栈的企业框架。对 Azure、Microsoft 365 等团队友好；非微软技术栈使用优势减弱。

- **CrewAI**：最直观的角色型多 Agent 框架。用研究员、作者等角色组织任务容易理解；多 Agent 会带来更高的 Token 和调试成本。

- **PydanticAI**：最强调类型安全的轻量 Python 框架。工具参数、输出结构清晰，适合 API 与结构化任务；不是复杂工作流或长任务运行时。

- **LlamaIndex**：数据与 RAG 能力最突出。文档接入、切分、检索链路完整，适合知识库；但接上向量库不等于检索质量自然可靠。

- **Dify**：最容易快速做出可用应用。拖拽即可组合并直接发布；但画布复杂后，测试、复用和深度定制会比较困难。

- **AgentScope**：更贴近国内企业环境的多 Agent 框架。对国产模型、Python/Java、私有化和国内云生态更友好；国际社区相对较弱。
	
> 💡 **复习建议**：记住这些核心特点后，再阅读每个框架的详细介绍，就可以把更多功能理解为对这条主线的补充，而不必一次记住所有概念。


