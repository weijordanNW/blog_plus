---
title: vLLM 部署的显存与拓扑
date: 2026-10-25
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/AI/其他/vLLM
tag:
  - feishu
---
[vLLM_部署的显存与拓扑.html](</feishu-files/飞书知识库/AI/其他/vLLM/vLLM 部署的显存与拓扑/vLLM_部署的显存与拓扑.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/AI/%E5%85%B6%E4%BB%96/vLLM/vLLM%20%E9%83%A8%E7%BD%B2%E7%9A%84%E6%98%BE%E5%AD%98%E4%B8%8E%E6%8B%93%E6%89%91/vLLM_%E9%83%A8%E7%BD%B2%E7%9A%84%E6%98%BE%E5%AD%98%E4%B8%8E%E6%8B%93%E6%89%91.html" style="width:100%;height:80vh;border:0" title="vLLM_部署的显存与拓扑.html"></iframe>

![image](https://img.weijordan.cn/feishu/UV47by7YmohQYqxhHzYcyJSxnrg.png)


**LMCache 的定位**比你描述的还要更“底层基础设施”一点。它做的是多级 KV 缓存存储层：GPU 显存 → CPU DRAM → 本地磁盘/NVMe → 远程存储，按 LRU 等策略淘汰和预取。被 GPU 池子淘汰的 KV 不会直接“报废”，而是下沉到 CPU 或磁盘，下次相同前缀命中时直接从存储层拉回，省掉重新 prefill。数据中心的电力账你说得对：从 NVMe 读 KV 回 GPU 的能耗和延迟，通常远低于让 GPU 重新跑一遍 prefill。



**NVSwitch / SXM 的并行效率**，你给的数据和公开规格吻合。H200 SXM 的 NVLink 是每 GPU 900 GB/s 双向，通过 NVSwitch 做 all-to-all；H200 单卡 HBM 带宽 4.8 TB/s，8 卡 SXM 节点是行业标准的高吞吐推理 building block。PCIe 4.0 x16 单卡双向约 32 GB/s，和 900 GB/s 不是一个量级。TP=2 在 PCIe 4.0 上还能接受，TP=4 的 all-reduce 撞瓶颈，是家用多卡跑大模型 TP 的经典现实。



**PD 分离的必要性边界**也准确。vLLM 官方文档明确说，短单轮任务用常规引擎布局更简单；PD 分离适合长上下文、多轮 agentic workload，以及 prefill 和 decode 需要不同 TP/显存配置的场景。家用单卡或双卡跑本地 agent，确实没有拆两组引擎的资源冗余，卡顿的根因是 prefill burst 和 decode 抢调度，不是靠 PD 分离能在家用预算内解决的。


## 需要修正的一条：max-model-len 不是“没有意义”


你的逻辑是：KV 池按需分配，500K 的池子可以塞 100 个 1K 请求、10 个 50K 请求、或 1 个 256K + 1 个 200K，所以限制上下文长度没有意义。



这个理解只适用于 **“运行时请求准入”** 这一层，不适用于 **vLLM v1 的显存预分配** 这一层。



vLLM v1 在启动时，**总是会预分配一个至少能容纳一个 **`**max_model_len**`** 请求的 GPU KV 池**；即使你启用 LMCache 或 CPU offload，这块预分配的 GPU 显存也不会被释放或缩小。换句话说，`max_model_len` 设成模型最大值 256K，启动时就会按“一个 256K 请求所需的 KV 块”来 reserve 显存池的下限；设成 32K，reserve 的下限就小得多。池子里剩余的部分仍然可以按需分给多个短请求，**但“至少一个 max_model_len 请求要能装下”这条约束是硬性的**。



所以更准确的说法是：



> `max-model-len` 限制的不是“池子总共能装多少”，而是“池子里必须能装下一个多长的请求”。池子的总容量由 `gpu_memory_utilization` 决定，但它的**下限**被 `max_model_len` 锚住了。



如果你把 `max-model-len` 设得远大于实际业务需要的上下文，就是在用显存换一个永远用不到的长请求容量；对小卡或多 agent 家用场景，这反而会压缩能同时驻留的并发请求数。原视频里“业务用不到那么长就主动调小”的建议，在 v1 的预分配语义下是有实际意义的。


## 整合成对原视频的补充清单


| 原视频点                     | 你的补充                                                        | 修正/细化                                                   |
| ------------------------ | ----------------------------------------------------------- | ------------------------------------------------------- |
| KV 池淘汰即释放                | LMCache 把淘汰 KV 下沉到 CPU/磁盘，下次前缀命中回读，省 prefill                | 成立；LMCache 是 GPU-CPU-Disk-Remote 多级存储层                  |
| `max-model-len` 调小可装更多请求 | 池子按需分配，限制上下文没有意义                                            | **需修正**：v1 预分配锚定至少一个 max_model_len 请求的 KV，不随 offload 释放 |
| PCIe TP 通信瓶颈             | TP=2 在 PCIe 4.0 约 87%，TP=4 撞 all-reduce 瓶颈，decode 效率掉到约 55% | 方向正确；NVSwitch SXM 才是高带宽 all-to-all 的正解                  |
| 连续批处理/调度器解决卡顿            | PD 分离才是调度器层面的真正解：prefill 和 decode 拆两组引擎，KV 实时传输             | 成立；但家用资源不足时不适用，短单轮官方也建议常规布局                             |
| 量化省显存                    | —                                                           | 可补一句：KV cache 量化（FP8 KV）和权重量化是两条线，v1 目前 KV 量化支持有限       |



你这套补充最有价值的地方，是把“vLLM 参数调优”和“数据中心硬件拓扑”接上了：**TP 能不能 scale，不取决于 vLLM 的代码，取决于卡之间是不是 NVSwitch；PD 分离能不能做，不取决于调度器多聪明，取决于你有没有两组引擎的预算**。原视频讲的是单机引擎内部怎么省显存、怎么打满 GPU；你补的是单机之外的那一层，而那一层恰恰是“数据中心几乎都用 vLLM”的真正原因。
