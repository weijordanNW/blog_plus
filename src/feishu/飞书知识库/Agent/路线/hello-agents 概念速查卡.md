---
title: agents
date: 2026-10-27
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Agent/路线
tag:
  - feishu
---
## hello-agents 概念速查卡


> 总锚点：**Agent 是决策者；除 Agent 外，Memory、RAG 等能力大多被包装成 Tool。**


---

### 1. Agent
- **一句话**：根据上下文自主判断“下一步做什么”的决策者。

- **核心循环**：模型请求 → 工具执行 → 结果回填 → 再决策。

- **判据**：不是按预设代码路径走，而是每步自主决策。
	
---

### 2. Tool
- **一句话**：Agent 可调用的外部能力统一抽象。

- **例子**：搜索、计算器、API、代码执行，以及 Memory、RAG。

- **设计意图**：消除多套接口，统一成“调用工具 → 拿返回”。
	
---

### 3. Memory
- **一句话**：Agent 跨会话记住“自己经历过什么”。

- **形态**：`MemoryTool` + `MemoryManager`。

- **四类**：Working / Episodic / Semantic / Perceptual。

- **判据**：信息是 **本 Agent 自己产生** 的。
	
---

### 4. RAG
- **一句话**：Agent 查阅外部已有知识的通道。

- **形态**：`RAGTool`。

- **做法**：从外部知识库检索片段，拼进当前上下文。

- **判据**：信息是 **外部已有** 的，不是 Agent 自己产生的。
	
---

### 5. Workflow
- **一句话**：用代码路径编排 LLM 步骤的确定性控制。

- **特点**：下一步由 `if / for` 决定，LLM 只负责其中某些步骤。

- **价值**：可预测、可控；灵活性低于自主 Agent。

- **对照**：Workflow = 你编排流程；Agent = 模型自主判断。
	
---

### 6. Multi-Agent
- **一句话**：多个角色分化的 Agent 分工、通信、协调完成任务。

- **相关协议**：MCP（Agent-Tool）、A2A（Agent-Agent）、ANP（大规模网络）。

- **注意区分**：流程驱动式“多角色”本质仍是 Workflow；AI 原生才是自主协调。
	
---

### 7. Evaluation
- **一句话**：既评“答案对不对”，也评“过程好不好”。

- **结果层**：完成率、准确性、效率、鲁棒性。

- **轨迹层**：工具调用顺序、次数、参数是否合理。

- **进阶**：Agent Judge 可定位哪一步满足/违反要求。
	
---

### 附：三组易混辨析

| 易混                    | 一句话区分                              |
| --------------------- | ---------------------------------- |
| **Memory vs RAG**     | 自己的经历 → Memory；外部已有知识 → RAG        |
| **Workflow vs Agent** | 代码决定下一步 → Workflow；模型决定下一步 → Agent |
| **Evaluation 两层**     | 看终点结果，也看执行轨迹                       |



**收束一句**：Agent 在 Workflow / Multi-Agent 框架中运行，调用 Tool 行动；Memory 管自己的经验，RAG 查外部知识；Evaluation 同时检查结果与路径。
