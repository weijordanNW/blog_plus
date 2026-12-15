---
title: A2A
date: 2026-11-09
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/核心
tag:
  - feishu
---
[A2A_协议协作机制.html](</feishu-files/飞书知识库/大模型学习/核心/A2A/A2A_协议协作机制.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/A2A/A2A_%E5%8D%8F%E8%AE%AE%E5%8D%8F%E4%BD%9C%E6%9C%BA%E5%88%B6.html" style="width:100%;height:80vh;border:0" title="A2A_协议协作机制.html"></iframe>

![image](https://img.weijordan.cn/feishu/SNlzb7UeUo9298xC4xqc5sCLnkb.png)
---

### 9 A2A


> 📌 **复习提示**：（根据最新面试情况，A2A 协议的概念考得没有 MCP 那么多，没有那么热，但是还是偶尔会问到。暂时问的不深，我们先记一下概念）



**A2A（Agent-to-Agent）协议的核心目标是：让不同智能体之间能够互操作和协作**，即使它们来自不同厂商、框架或运行环境。



下面是一个简洁的介绍：


#### 💡 A2A 协议的关键特点

1. **互操作性**
	- 通过标准化的消息格式和通信机制，让不同 Agent 可以发现彼此并交换任务或信息。
		- 常用技术：`JSON-RPC`、`HTTP`、`SSE` 等。
	
1. **Agent 卡片（描述元数据）**
	- 每个 Agent 通过“卡片”描述自己的能力、接口、身份和安全策略，方便其他 Agent 发现和调用。
	
1. **长时协作与异步交互**
	- 支持多轮对话、任务委派、进度更新、流式响应，适合复杂场景（如旅行规划、企业流程自动化）。
	
1. **内部实现不透明**
	- 调用方只知道对方是一个 Agent，不关心它内部用什么模型或工具，保证封装性。
		
---

#### 🎯 适用场景

- **跨团队或跨厂商的 Agent 协作**：例如客服 Agent 与账单 Agent 协作处理用户请求。

- **复杂任务编排**：多个专长 Agent 分工完成一个大任务（如行程规划、供应链优化）。

- **生态互通**：构建开放的 Agent 网络，而不是单一厂商闭环。

