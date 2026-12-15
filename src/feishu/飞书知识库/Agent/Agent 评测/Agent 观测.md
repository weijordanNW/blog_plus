---
title: Agent 观测
date: 2026-12-08
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Agent/Agent 评测
tag:
  - feishu
---
[Agent_观测四层结构.html](</feishu-files/飞书知识库/Agent/Agent 评测/Agent 观测/Agent_观测四层结构.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/Agent/Agent%20%E8%AF%84%E6%B5%8B/Agent%20%E8%A7%82%E6%B5%8B/Agent_%E8%A7%82%E6%B5%8B%E5%9B%9B%E5%B1%82%E7%BB%93%E6%9E%84.html" style="width:100%;height:80vh;border:0" title="Agent_观测四层结构.html"></iframe>

![image](https://img.weijordan.cn/feishu/QkHdbZq4boOgzhxL9GWclfeYnXc.png)
[Agent_可观测性全景.html](</feishu-files/飞书知识库/Agent/Agent 评测/Agent 观测/Agent_可观测性全景.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/Agent/Agent%20%E8%AF%84%E6%B5%8B/Agent%20%E8%A7%82%E6%B5%8B/Agent_%E5%8F%AF%E8%A7%82%E6%B5%8B%E6%80%A7%E5%85%A8%E6%99%AF.html" style="width:100%;height:80vh;border:0" title="Agent_可观测性全景.html"></iframe>

![image](https://img.weijordan.cn/feishu/HZhVb5LyAo3CdNxSI1BcpWOin6b.png)
# Agent 观测：让 AI Agent 的执行过程变得可见、可追踪、可分析

## 一、什么是 Agent 观测


**Agent 观测，就是让 Agent 的执行过程变得可见、可追踪、可分析。**



具体来说，通过记录 Agent：


- 调用了哪些模型和工具；

- 每一步花了多久；

- 得到了什么结果；
	
开发者可以在出现问题时，沿着执行记录定位原因，并评估任务完成得怎么样。




## 二、为什么 Agent 特别需要观测


传统软件的执行流程通常更明确、更稳定。而 Agent 会根据模型输出**动态选择工具、调整计划，甚至调用其他 Agent**。同一个任务执行多次，可能走出不同的路径。



这就带来一个关键问题：**即使最终答案正确，也不代表执行过程没有问题。**



Agent 可能：


- 调用了不该调用的工具；

- 走了大量不必要的步骤；

- 陷入循环，反复调用同一个工具而不自知。
	
所以，光看结果不够，还需要观察它的**实际执行过程**。传统 APM 能回答“服务是否正常、响应多快、有没有报错”，但回答不了 Agent 特有的问题：为什么这次任务成本异常高？为什么 Agent 反复调用同一个工具？它是否真的做了它声称做过的事。




## 三、Agent 观测的三类基础数据


工程上，Agent 的基础观测数据分为三类：**Trace、Metrics、Logs**。



| 数据类型              | 回答什么问题        | 具体内容                                     |
| ----------------- | ------------- | ---------------------------------------- |
| **Trace（链路追踪）**   | 这次任务**怎么执行**的 | 把模型调用、工具执行、数据检索等动作关联起来，记录调用关系、执行时间、状态和结果 |
| **Metrics（数值指标）** | 整体表现**好不好**   | P95 延迟、错误率、Token 消耗等，用于监控整体性能与资源消耗       |
| **Logs（事件日志）**    | 某个时刻**发生了什么** | 运行过程中产生的事件记录，如报错、重试、状态变化                 |



在 Agent 场景中，**Trace 尤为关键**。CNCF 的一篇实践文章将 Agent 可观测性的核心总结为三条：**每一次 Agent 会话都应产出一条 Agent Trace**——不是通用的 APM Trace，而是附带时间与成本、覆盖每次模型调用、每次工具执行、每次子 Agent 委派的完整决策记录。




## 四、Trace 详解：Agent 观测的核心

### 1. Trace 由多个 Span 组成


一个 Trace 由多个 **Span** 组成。每个 Span 代表一次具体操作：


- 一次模型调用；

- 一次工具执行；

- 一次数据检索；

- 一次子 Agent 启动。
	
在 OpenTelemetry 的 GenAI / Agent 语义规范下，Agent Trace 通常呈现为**多层级的 Span 树**，例如：


```plaintext
incident
└── agent_session
    ├── planner
    │   └── llm_call
    ├── diagnosis_agent
    │   ├── llm_call
    │   ├── query_logs
    │   └── query_metrics
    ├── reviewer
    │   └── llm_call
    └── verifier
        └── execute_tool
```


Session 级 Span 对应一次完整任务，Planner / Diagnosis / Reviewer 对应不同 Agent 或子任务，LLM Call 和 Tool Call 作为叶子节点记录详情。这样就能回答：**这次任务调用了哪些工具、每次 LLM 调用消耗多少 Token、哪个 Agent 耗时最长**。


### 2. Span 里记录什么


每个 Span 通常包含通用信息：


- 操作名称；

- 起止时间；

- 执行状态。
	
同时还会记录与操作相关的**特有属性**：


- **模型调用 Span**：模型名称、Token 消耗、输入消息、输出内容；

- **工具执行 Span**：工具名称、调用参数、返回结果、异常信息。
	
通过 **Trace ID、Span ID 以及 Span 之间的父子关系**，不同操作被连成一条完整的执行链路。任务异常时，开发者可以沿着 Trace 逐步定位，判断问题出在模型、工具，还是某个子 Agent 步骤。




## 五、怎么做：从采集到可视化的工程流程


实际工程中，典型的实施路径如下：


1. **插桩采集**：通过观测工具提供的 SDK 或框架，在关键位置进行自动插桩或手动埋点。

1. **发送遥测数据**：将采集到的 Trace、Metrics、Logs 等数据发送到观测后端。

1. **过滤、清洗、采样**：根据需要对数据进行处理，再存入相应存储系统。

1. **存储与查询**：例如 Trace 存入 Tempo / Jaeger，Metrics 存入 Prometheus，Logs 存入 Loki。

1. **统一可视化**：通过 Grafana 等工具统一查询和展示。
	
基于这些数据，可以进一步做：


- 监控看板；

- 异常告警；

- 运行指标统计；

- 执行链路回放。
	
需要强调的是，**Agent Trace 的投递应当是非阻塞的**。工具执行不应等待向追踪后端发送同步 HTTP 请求；应使用批量导出管道，让 Span 在内存中缓冲并周期性刷新，后端暂时不可用时丢失的是遥测数据，而不是可用性。




## 六、常见 Agent 观测平台


| 平台                | 定位与特点                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| **LangSmith**     | 与 LangChain / LangGraph 生态集成紧密，支持链路追踪、调试和质量评估；属于闭源平台。其 Trajectory 视图可将一次对话中的用户输入、模型响应、工具调用与工具结果按顺序呈现为轨迹 |
| **Langfuse**      | 开源 AI 工程平台，覆盖 Agent 可观测性与评估；基于 OpenTelemetry 构建，提供 Python 和 JS/TS SDK，支持私有化部署                           |
| **Arize Phoenix** | 开源的可观测与评估平台，基于 OpenTelemetry 和 OpenInference，提供追踪、评估和调试能力，可在本地运行                                        |
| **OpenTelemetry** | 本身不是完整的观测平台，而是一套通用的开源遥测框架和工具集，用于统一采集和处理遥测数据；存储、查询和可视化需搭配其他工具或平台，适合自建观测系统                                |




## 七、一句话总结


Agent 观测的本质，是**为“会自己做决定”的系统建立可回放的操作记录**。Trace 记录它走过的路，Metrics 衡量它走得快不快、贵不贵，Logs 标记路上发生的事故。三者合在一起，才能把 Agent 从黑盒变成可以调试、可以信任的工程系统。
