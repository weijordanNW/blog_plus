---
title: LangGraph 概念
date: 2026-11-09
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/核心/LangChain/ LangGraph
tag:
  - feishu
---


[LangGraph有状态工作流.html](</feishu-files/飞书知识库/大模型学习/核心/LangChain / LangGraph/LangGraph 概念/LangGraph有状态工作流.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/LangChain%20/%20LangGraph/LangGraph%20%E6%A6%82%E5%BF%B5/LangGraph%E6%9C%89%E7%8A%B6%E6%80%81%E5%B7%A5%E4%BD%9C%E6%B5%81.html" style="width:100%;height:80vh;border:0" title="LangGraph有状态工作流.html"></iframe>




![image](https://img.weijordan.cn/feishu/DGsVbPzUwoDAuYx44Uzc4I6Qnuf.png)


[LangGraph_有向图执行流程.html](</feishu-files/飞书知识库/大模型学习/核心/LangChain / LangGraph/LangGraph 概念/LangGraph_有向图执行流程.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/LangChain%20/%20LangGraph/LangGraph%20%E6%A6%82%E5%BF%B5/LangGraph_%E6%9C%89%E5%90%91%E5%9B%BE%E6%89%A7%E8%A1%8C%E6%B5%81%E7%A8%8B.html" style="width:100%;height:80vh;border:0" title="LangGraph_有向图执行流程.html"></iframe>




![image](https://img.weijordan.cn/feishu/VoUZbB6ngoMWT1xd86ActnWonnh.png)
---

### 10.3 LangGraph


> 📚 **深入学习资料**：（LangGraph 相关知识，深入学习可以看这个，很全面 + 有代码示例）  
> https://mp.weixin.qq.com/s/XhFbLTLcSjDj0r3KGT9EOg


#### 10.3.1 LangGraph 介绍/主要模块
> 📌 **复习提示**：（基本概念，肯定得背）



LangGraph 通过将任务组织为**有向图**，而不是线性链，来解决 LangChain 在复杂任务中的局限。它支持**条件分支、循环、并行执行和状态共享**，并且能够实现多 Agent 协作和复杂工作流。



**核心模块包括：**
- **Graph**：整体工作流的图结构。

- **Node**：图中的计算单元。

- **State**：共享状态，用于节点间传递上下文。

- **Edge**：连接节点，定义控制流和数据流。
	
这种设计使 LangGraph 在处理动态逻辑和多步骤推理时更灵活、更可扩展。


---

#### 10.3.2 LangGraph 过程是如何流转的？


**1. 定义图结构**
- 使用 `StateGraph` 添加节点和边。

- 指定入口节点（`set_entry_point()`）和结束条件（`END`）。
	
**2. 编译图**
- 调用 `graph.compile()`，生成一个**可执行图对象**（相当于执行器，负责调度和状态管理）。
	
**3. 启动执行**
- 通过 `invoke(initial_state)` 或 `stream(initial_state)` 开始运行，传入初始状态。
	
**执行逻辑：**
- 从入口节点开始执行。

- 根据边决定下一个节点，如果多个节点同时满足条件，就**并行执行**。

- 每个节点跑完后，把输出合并到共享状态。

- 重复调度，直到路由到 `END` 或没有后续节点。
	
**4. 结束**
- 返回最终状态，或者用 `stream()` 观察每一步的状态变化。

