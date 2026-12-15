---
title: Function Calling
date: 2026-11-07
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/核心
tag:
  - feishu
---
[Function_Calling_训练与调用失败优化.html](</feishu-files/飞书知识库/大模型学习/核心/Function Calling/Function_Calling_训练与调用失败优化.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/Function%20Calling/Function_Calling_%E8%AE%AD%E7%BB%83%E4%B8%8E%E8%B0%83%E7%94%A8%E5%A4%B1%E8%B4%A5%E4%BC%98%E5%8C%96.html" style="width:100%;height:80vh;border:0" title="Function_Calling_训练与调用失败优化.html"></iframe>

![image](https://img.weijordan.cn/feishu/PeLnbXO6coIQOQxuBWTc16YbnMc.png)
---

### 5 Function Calling


> 📌 **导语**：Function call 的能力其实一直都是 Agent 非常重要的考点，虽然在实际面试中考察的并不是特别多，以下两个问题是来自于某次面试原题。


---

#### 5.1 Function calling 是如何被训练出来的？


Function calling 是通过在模型训练的**预训练阶段**使用自监督学习，在**微调阶段**使用 SFT 技术，以及在**对齐阶段**使用 RLHF 技术，来使模型具有能够理解用户意图并生成函数结构化的函数调用请求的能力。



**具体来讲：**


- **预训练阶段（自监督学习）**：使得模型能够理解自然语言。

- **微调阶段（SFT）**：使用标注数据让模型理解**何时该调用函数**，以及**调用函数的格式**是什么。

- **对齐阶段（RLHF）**：使用人类的反馈来优化调用结果，使模型的调用更符合人类的习惯。
	
---

#### 5.2 工具调用失败问题


**❓ 场景痛点**：

在使用一些 Function call 的接口设计时，如果参数比较多，实际使用中发现 LLM 调用失败（可能是没理解调用的时机），或者是缺少了必填的参数（导致调用失败），这个应该**如何避免**呢？



**🛠️ 解决方案：**


1. **重构函数设计**：

《代码整洁之道》中就写过，函数参数最理想的是 0 个，其次是 1，再次是 2，我们应该尽量避免有 3 个及以上的参数，所以出现这种情况我们可以先考虑是否有必要重构。
1. **拆分函数**：

让函数满足**单一职责**的原则，避免有过多的参数。
1. **优化 JSON Schema 设计**：

在 JSON Schema 中清晰地标明参数类型、是否必填、默认值，写清楚参数描述。
1. **优化函数/参数命名**：

让命名更具有**描述性**，便于 LLM 理解。
1. **优化提示词设计**：

可以在提示词中加入一些引导，给出一些**调用示例**（Few-shot）。
1. **增加验证、反馈、重试机制**：

比如在调用前对参数进行验证，判断是否有误；如果调用失败，可以把失败的信息传回给 LLM，让它利用这个信息进行**重试**（Self-Correction）。
