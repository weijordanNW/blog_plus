---
title: 面试官问：Function Calling 和 Tool Calling 到底有什么区别？
date: 2026-10-19
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Agent/面试题
tag:
  - feishu
---
[实体关系图.html](</feishu-files/飞书知识库/Agent/面试题/面试官问：Function Calling 和 Tool Calling 到底有什么区别？/实体关系图.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/Agent/%E9%9D%A2%E8%AF%95%E9%A2%98/%E9%9D%A2%E8%AF%95%E5%AE%98%E9%97%AE%EF%BC%9AFunction%20Calling%20%E5%92%8C%20Tool%20Calling%20%E5%88%B0%E5%BA%95%E6%9C%89%E4%BB%80%E4%B9%88%E5%8C%BA%E5%88%AB%EF%BC%9F/%E5%AE%9E%E4%BD%93%E5%85%B3%E7%B3%BB%E5%9B%BE.html" style="width:100%;height:80vh;border:0" title="实体关系图.html"></iframe>

![image](https://img.weijordan.cn/feishu/KJ76bSVlLovM2axOa6qcXyRhnZh.png)


> 先别急着背定义。  
>   
> 你先琢磨一下：为什么这两年大家聊得越来越多的都是 **Tool Calling**，反而 **Function Calling** 提得少了？  
>   
> 是不是单纯换了个名字装高级？



其实真不是。



> **这俩词背后，代表的是大模型应用开发整整一个时代的演进。**


---

## 一、打个比方，你就懂了

### Function Calling：一本函数手册


> 就像你给模型一本函数手册：  
>   
> - “这有个查天气的函数，参数是城市名”；  
>   
> - “那儿有个算汇率的函数，参数是货币对”。  
> 



模型学会了，就能帮你生成一段代码或者 JSON 去调用这些函数。



这在早期够用了，对吧？



但它本质上还是**面向代码的，比较死板**。


### Tool Calling：一个万能工具箱


> 它升级了，不再是简单的函数手册，而是变成了一个**万能工具箱**。



这个箱子里装的不光是函数，还可以是：


- 搜索引擎；

- 数据库查询；

- 文件读写；

- 甚至另一个 AI Agent。
	
而且现在的 Tool Calling 更聪明：


- 支持**并行调用**；

- 支持**多轮交互**；

- 还有像 **MCP** 这样的开放标准协议，让不同的模型、不同的工具能互相听懂对方。
	
---

## 二、核心关系：Function Calling 是 Tool Calling 的子集


> **Function Calling 其实是 Tool Calling 的一个子集，或者说是它的早期形态。**



现在咱们做 Agent、做智能体，早就该用 **Tool Calling** 这个视角去思考问题了。


---

## 三、面试光说概念区别就够了吗？当然不够


面试官考你这个，其实是想看你有没有踩过坑、有没有实战经验。



你得主动把话题往深了聊。



比如你可以接着说：



> 在实际落地的时候，Tool Calling 最大的难点根本不是“调通接口”，而是三个问题：  
>   
> 1. **幻觉误触发**；  
>   
> 1. **参数不准确**；  
>   
> 1. **安全风险**。  
> 



然后你再给出你的解法：



| 问题       | 解法                                         |
| -------- | ------------------------------------------ |
| **误触发**  | 在 schema 描述里加负面约束和 few-shot 示例             |
| **安全风险** | 高风险操作一定走人机回环确认                             |
| **工具太多** | 做动态检索，别一股脑全塞进 Prompt 里，不然 Token 烧不起，准确率还暴跌 |



你这么一说，面试官立马就知道：



> **这人不是只看过文档的，是真干过活的。**


---

## 四、加分项：提一嘴 MCP


现在行业里像 **MCP** 这样的协议越来越普及了。



如果你能在回答里自然地提到你对这些新标准的理解，那绝对是加分项。



但千万别堆术语。



> **就像我刚才这样，用大白话讲清楚背后的逻辑，比背 100 个名词都管用。**


---

## 五、一句话总结

```plaintext
Function Calling：函数手册，面向代码，比较死板
Tool Calling：万能工具箱，装函数、搜索、数据库、文件、甚至另一个 Agent
关系：Function Calling 是 Tool Calling 的子集 / 早期形态

落地三大难点：
幻觉误触发 → schema 加负面约束和 few-shot
参数不准确 → 校验与修正
安全风险 → 高风险走人机回环
工具太多 → 动态检索，别全塞 Prompt

加分项：
MCP 等开放标准，用大白话讲清逻辑，别堆术语

面试本质：
不是背书，是展示你解决问题的思路
```

---

## 附：30 秒面试回答模板


> Function Calling 和 Tool Calling 不是简单换名字，而是代表了 Agent 开发的演进。    
> Function Calling 像给模型一本函数手册，告诉它有哪些函数、参数是什么，模型生成代码或 JSON 去调用，本质上还是面向代码的，比较死板。    
> Tool Calling 升级成了万能工具箱，里面不只有函数，还可以是搜索引擎、数据库、文件读写，甚至另一个 Agent，而且支持并行调用、多轮交互和 MCP 这类开放协议。    
> 所以说 Function Calling 是 Tool Calling 的子集或早期形态。    
> 落地时 Tool Calling 最大的难点不是调通接口，而是幻觉误触发、参数不准确和安全风险。    
> 误触发可以在 schema 里加负面约束和 few-shot；高风险操作走人机回环；工具太多就做动态检索，别一股脑塞进 Prompt。    
> 另外现在 MCP 这类协议越来越普及，理解这些新标准是加分项，但要用大白话讲清逻辑，别堆术语。    
> 面试不是背书，是展示解决问题的思路。


