---
title: Agent
date: 2026-10-18
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Agent/面试题
tag:
  - feishu
---
![image](https://img.weijordan.cn/feishu/ELjgb8TWcoLV5Tx7qGHcGtunner.png)



> 本文梳理五种主流的 Multi-Agent 架构：**Router、Sequence、Supervisor、Hierarchical、Peer-to-Peer**。  
>   
> 其中，**Supervisor 架构**因其强大的任务拆解与并行执行能力，成为企业落地中最常见的选择。


---

## 一、五种核心架构概览


Multi-Agent 系统主要通过不同的组织方式来协同工作。



| 架构类型                  | 核心思想                                          | 特点与适用场景                        |
| --------------------- | --------------------------------------------- | ------------------------------ |
| **Router（路由式）**       | 通过意图识别，将请求路由给最合适的专业 Agent                     | 各 Agent 并行且互不干扰，适用于简单的任务分发     |
| **Sequence（串行式）**     | 将多个 Agent 按固定顺序串联，形成流水线                       | 适用于有标准操作流程（SOP）的场景，如合同审核       |
| **Supervisor（监督式）**   | 由一个中心 Supervisor 拆解任务，并协调多个 Worker Agent 并行执行 | 企业落地最常见，适用于复杂任务，如智能故障排查、企业报告生成 |
| **Hierarchical（层级式）** | 多层级的 Supervisor 结构，顶层拆解大任务，下层负责子任务            | 适用于超大型、跨多个业务领域的复杂任务            |
| **Peer-to-Peer（对等式）** | Agent 之间地位平等，通过直接通信协作，无中心调度                   | 灵活性高，但管理复杂，企业中一般不采用            |


---

## 二、企业落地的典型架构


在实际企业应用中，通常采用一种**混合架构**：



> **核心是 Supervisor 模式，并结合平台层与业务应用层的分层设计。**


### 平台层


负责 Agent 的总体编排、意图识别和任务规划。


### 业务应用层


包含具体的业务领域 Agent，负责执行特定任务。


```plaintext
用户
  ↓
平台层：Supervisor / 意图识别 / 任务规划
  ↓
业务应用层：采购风险 Agent、财务分析 Agent 等
  ↓
结果汇总返回用户
```

---

## 三、企业架构工作流程


以“生成财务预算报告”为例：


### 第一步：用户提问


用户通过统一入口提问，例如：



> “统计上个季度采购合同风险并生成财务预算报告。”


### 第二步：意图识别


平台层的 Supervisor 首先进行意图识别，将问题拆解为两个子任务：


1. 采购风险分析；

1. 财务预算报告。
	
### 第三步：技能匹配


Supervisor 从 MCP 服务层读取 `Skill.MD` 文件，查找并匹配完成任务所需的业务技能和流程。


### 第四步：任务执行


根据 `Skill.MD` 的指引，Supervisor 调用业务应用层的相应 Agent 来执行具体操作：


- 采购风险 Agent；

- 财务分析 Agent。
	
### 第五步：结果汇总


各 Agent 将执行结果返回给 Supervisor，由其进行汇总、校验，最终形成统一的回答返回给用户。


```plaintext
用户提问
  ↓
Supervisor 意图识别
  ↓
拆解子任务
  ↓
读取 Skill.MD，匹配技能与流程
  ↓
调用业务 Agent 执行
  ↓
结果汇总、校验
  ↓
统一回答返回用户
```

---

## 四、核心组件：Skill.MD


`Skill.MD` 是企业架构中的关键组件。



> 它是一种 Markdown 文件，用于**沉淀和复用业务流程**。


### 内容


记录完成特定业务任务所需的流程，包括：


- 调用哪些 Agent；

- 调用哪些工具；

- 调用顺序。
	
### 作用


当 Supervisor 接收到任务时，会先查找是否有现成的 `Skill.MD`。



如果有，就可以直接根据其定义的流程进行自动化编排，**无需重复开发**。



> **Skill.MD 的本质：把业务流程从代码里抽出来，变成可复用、可编排的资产。**


---

## 五、一句话总结


> **企业落地 Multi-Agent 系统，关键在于：**  
>   
> **采用 Supervisor 架构作为核心，并通过 Skill.MD 等方式沉淀业务流程，实现任务的高效拆解与执行。**


---

## 附：一页纸速记

```plaintext
五种架构：
Router：意图识别，路由给专业 Agent
Sequence：固定顺序，流水线，适合 SOP
Supervisor：中心拆解 + Worker 并行，企业最常见
Hierarchical：多层级 Supervisor，适合超大型跨领域任务
Peer-to-Peer：平等通信，无中心，灵活但管理复杂

企业落地：
混合架构 = Supervisor 核心 + 平台层 + 业务应用层

工作流程：
用户提问 → Supervisor 意图识别 → 拆子任务
→ 读 Skill.MD 匹配技能 → 调业务 Agent → 汇总校验 → 返回用户

核心组件 Skill.MD：
Markdown 文件，沉淀业务流程
记录调用哪些 Agent、工具、顺序
有现成流程就直接编排，无需重复开发

一句话：
Supervisor 为核心，Skill.MD 沉淀流程，高效拆解与执行
```

---

## 附：面试回答模板


> 企业级 Multi-Agent 落地，我通常以 Supervisor 架构为核心。    
> 平台层 Supervisor 负责意图识别、任务拆解和总体编排，业务应用层放具体的领域 Agent。    
> 用户提问后，Supervisor 先拆子任务，再读取 `Skill.MD` 匹配业务流程，调用对应 Agent 并行执行，最后汇总校验返回。    
> `Skill.MD` 把业务流程沉淀成可复用的 Markdown 资产，有现成流程就直接编排，避免重复开发。    
> Router 适合简单分发，Sequence 适合 SOP 流水线，Hierarchical 适合超大型跨领域任务，Peer-to-Peer 灵活但管理复杂，企业一般不用。    
> 所以核心就是：Supervisor 做编排，Skill.MD 做流程沉淀。


