---
title: React
date: 2026-11-07
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/核心
tag:
  - feishu
---
[ReAct_无效循环的检测与跳出.html](</feishu-files/飞书知识库/大模型学习/核心/React/ReAct_无效循环的检测与跳出.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%A4%A7%E6%A8%A1%E5%9E%8B%E5%AD%A6%E4%B9%A0/%E6%A0%B8%E5%BF%83/React/ReAct_%E6%97%A0%E6%95%88%E5%BE%AA%E7%8E%AF%E7%9A%84%E6%A3%80%E6%B5%8B%E4%B8%8E%E8%B7%B3%E5%87%BA.html" style="width:100%;height:80vh;border:0" title="ReAct_无效循环的检测与跳出.html"></iframe>

![image](https://img.weijordan.cn/feishu/TkhvbIBiGoLxAoxqSE8cQMeynvz.png)
## 1.概念
![image](https://img.weijordan.cn/feishu/P20KbNBaJozYtEx5LpFcgqRHnVf.png)
![image](https://img.weijordan.cn/feishu/S57SbM0AnoFiDUxTPn6crCvjnCe.png)

![image](https://img.weijordan.cn/feishu/WUz7bAO4FocELFxjNenc8X79nSh.png)
![image](https://img.weijordan.cn/feishu/VeOMbydaCoSLypxpZOJctzfXndb.png)
![image](https://img.weijordan.cn/feishu/Ah7xbXNO1oLO4vx1XRbcsNOjnHe.png)
## 面试
![image](https://img.weijordan.cn/feishu/Gj8wbnBrEoi2gYx9YCPcDApwnVj.png)


以下是为您提取并美化排版后的文档内容，采用了 Markdown 格式，使层级更加清晰、重点更加突出，适合作为面试复习笔记阅读：


---

###  ReAct 循环中，如何检测并跳出无效的“思考—行动”循环？


> 📌 **来源**：(选自 202607 宇树科技 Agent 开发二面)


#### 💡 思路
我这里是参考《AI Engineering》中关于执行后评估、失败反思与重新规划的讨论，以及 DeepSeek Harness (DSH) 和 OpenAI Codex 的开源实现，可以发现它们在应对重复执行和失败恢复上的思路相近。



综合起来，可以按 **检测、纠偏、停止兜底** 三层回答。但它们的实际实现和覆盖范围不同，以下是综合整理的设计思路，不代表两个框架都完整实现了所有措施。
---

#### 📝 简化答案（面试照答版）：


我会从 **检测、纠偏和停止兜底** 三层处理。核心是看任务有没有实际进展，而不是模型有没有一直在思考。这些机制需要由外部执行框架，也就是 Harness 配合实现，不能只靠提示词让模型自己避免死循环。



**第一，检测是否卡住。**

我会记录每一步的工具、参数、返回结果和任务状态，主要看两类信号：
- **重复**：比如连续使用相同参数调用同一个工具；

- **没有进展**：比如多次搜索没有新信息，或者反复修改代码，测试仍然报同一个错误。

- _注意_：明确的重复行为可以用程序规则判断，任务进展可以看测试结果、子目标完成情况，必要时再让模型辅助评估。但要结合场景，不能把正常轮询、分页查询误判成死循环。
	
**第二，发现问题后先纠偏。**

把已经尝试的方法和失败结果反馈给模型，让它分析原因，而不是原样再试。
- 参数错了就修正参数，临时网络故障可以有限重试；

- 方法不对就换工具、换查询条件或重新规划；

- 缺少用户信息就主动澄清。

- _例如_：连续搜索都没有找到资料，就应该调整关键词或数据源，而不是反复提交同一个查询。

- _关键_：下一步的行动要有变化，不能只是换一种说法继续思考，重新规划本身也要限制次数。
	
**第三，设置硬性停止条件。**

在框架中设置最大步数、总耗时、Token 或费用预算，以及同类失败的次数上限。
- 如果纠偏后仍然无效，或者达到预算，就由框架停止执行，不能指望模型一定会主动停下来。

- 停止后要告诉用户哪些已经完成、哪里卡住、还需要什么信息，必要时转人工，而不是把停止当成任务成功。
	
> **💡 总结就是：**  
> **检测发现问题，纠偏尝试解决，停止控制损失。**  
> 既给 Agent 调整和恢复的机会，也保证它不会无限消耗资源。


![image](https://img.weijordan.cn/feishu/N1FdbvtWUo9iNmx9tn2cP5qYnWf.png)

![image](https://img.weijordan.cn/feishu/ZacBb6MAKowNAtxk3xVcAcmbn6e.png)
![image](https://img.weijordan.cn/feishu/HM5abnVOco9dkRxIHV2cHbbNnxe.png)

