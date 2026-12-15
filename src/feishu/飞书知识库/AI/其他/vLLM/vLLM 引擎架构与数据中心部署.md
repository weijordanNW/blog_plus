---
title: vLLM 引擎架构与数据中心部署
date: 2026-10-25
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/AI/其他/vLLM
tag:
  - feishu
---
[vLLM_引擎架构与数据中心部署.html](</feishu-files/飞书知识库/AI/其他/vLLM/vLLM 引擎架构与数据中心部署/vLLM_引擎架构与数据中心部署.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/AI/%E5%85%B6%E4%BB%96/vLLM/vLLM%20%E5%BC%95%E6%93%8E%E6%9E%B6%E6%9E%84%E4%B8%8E%E6%95%B0%E6%8D%AE%E4%B8%AD%E5%BF%83%E9%83%A8%E7%BD%B2/vLLM_%E5%BC%95%E6%93%8E%E6%9E%B6%E6%9E%84%E4%B8%8E%E6%95%B0%E6%8D%AE%E4%B8%AD%E5%BF%83%E9%83%A8%E7%BD%B2.html" style="width:100%;height:80vh;border:0" title="vLLM_引擎架构与数据中心部署.html"></iframe>

![image](https://img.weijordan.cn/feishu/YDhJbf5pKopPnkxWpv6ctMUcnDg.png)

---

## 先修正一条：max-model-len 不是“限制上下文没有意义”


你提出的逻辑是：KV 池按需分配，一个池子可以塞 100 个 1K 请求、10 个 50K 请求，所以限制上下文没有意义。这个理解在**运行时请求准入**层面是对的，但它漏掉了 **vLLM v1 的启动预分配**。



vLLM v1 在启动时**总是会预分配一个至少能容纳一个 **`**max_model_len**`** 请求的 GPU KV 池**；即使启用 LMCache 或 CPU offload，这块预分配的 GPU 显存也不会被释放或缩小。降低 `max_model_len` 是官方支持的、减少 VRAM 预留的主要手段之一。



所以更准确的说法是：



> `max_model_len` 锚定的是**池子的下限**——“池子里必须至少能装下一个多长的请求”；池子的**总容量**仍由 `gpu_memory_utilization` 决定，剩余部分可以按需分给多个短请求。



把 `max_model_len` 设成模型最大值 256K，启动时就会按“一个 256K 请求所需的 KV 块”来 reserve；设成 32K，reserve 的下限就小得多。对小卡或多 agent 家用场景，这直接压缩了能同时驻留的并发请求数。原视频“业务用不到那么长就主动调小”的建议，在 v1 的预分配语义下是有实际意义的。


---

## 一、vLLM 是什么：模型和显卡之间的中间层


朴素地用 HuggingFace Transformers 加载模型并对外提供 HTTP 接口，能跑，但请求一多后面的只能排队，GPU 利用率打不满，KV Cache 显存浪费严重。



vLLM 就是在模型和显卡之间加的这一层：对上游暴露 OpenAI 兼容 API，对下游通过一系列工程优化，把显存和算力尽量打满。


```bash
vllm serve <model>
```

---

## 二、KV Cache：省重复计算，但费显存


大模型逐 token 生成，每个 token 算两组数：K（Key，类似查询键）和 V（Value，类似背后的含义）。生成新 token 时，前面所有 token 的 KV 算过一次就固定了，存起来复用，这就是 **KV Cache**。



代价是非常费显存。原文举例：13B 模型、2048 token 请求，KV Cache 可占 1.6GB；40G 卡装完权重后剩余显存有限。



传统做法是一次性给每个请求划一大块连续显存，比如能放 2048 token。如果实际只输出 200 token，剩下 1800 多个位置空着；空闲显存总量够，但找不到完整连续块，新请求用不了，只能等旧请求释放。这就是显存碎片，利用率可能只有两三成。


---

## 三、PagedAttention：把操作系统的分页搬到显存


思路借鉴操作系统虚拟内存：


- 把显存切成固定大小的块，每块存若干 token 的 KV；

- 请求写满一块再领下一块；

- 用“块表”记录 token 逻辑位置和显存实际位置的映射；

- 注意力计算时按块表把散落的块读出来。
	
好处：每个请求最多浪费最后一块没写满的空间；块大小一致，没有空洞对不上的问题；显存利用率大幅提高。所有块统一放入显存池，领取和归还复用。



对应参数：


- `--gpu-memory-utilization`：显存池大小，默认约 0.92。
	
判断池子是否太小：日志频繁出现**抢占**——正在生成的请求需要新块时，只能踢出其他请求、腾出块。说明池子设小了，调大即可。



`--max-model-len` 的语义见开头修正：它锚定的是池子下限，不是池子总量。


---

## 四、前缀缓存：相同开头只算一次


多个请求开头可能相同，比如系统提示词。对写满的块按“前面全部内容 + 自身 token”算指纹，新请求先按指纹查，开头一样就直接复用已算好的块，连计算都省了。



参数：`--enable-prefix-caching`。



提示词建议：**固定内容放前面，变化内容放后面**，提高命中率。


---

## 五、连续批处理：从“一批跑完”到“一个 token 重新排一次队”


GPU 一次算一个请求和一次算几十个请求耗时差不多。静态批处理的问题是一批里有的请求生成 10 个 token，有的生成 500 个；短的跑完也占着位置，新请求要等整批结束。



连续批处理把调度单位从“一整轮”缩到“一个 token”：每生成一个 token 就重新排队，跑完的请求马上离场、归还显存块，新请求下一步补进来。负责决定谁进谁出的组件叫**调度器**。


---

## 六、Chunked Prefill：长 prompt 拆段，不堵别人


高并发时一个超长 prompt 会长时间占用 GPU，其他请求卡住。把长 prompt 拆成多个小段，分几轮处理，调度器中间穿插其他请求，不必等长 prompt 全部读完才轮到别人。



参数：


- `--max-num-batched-tokens`：拆段时每轮最多读多少 token。设小输出更流畅，设大首字更快、吞吐更高；追求吞吐时官方建议 8192 以上。

- `--max-num-seqs`：一步最多同时算多少个请求。
	
---

## 七、量化


权重每个数从 FP16（2 字节）压到 FP8（1 字节），显存减半，计算更快，代价是损失一些精度。


- `--quantization`：量化方式，已量化模型一般能自动识别；

- 原版模型现场压 FP8 可传 `fp8`；

- 也支持 AWQ、GPTQ 等；

- `--kv-cache-dtype fp8`：KV Cache 也压成一字节，显存池能放的 token 数翻倍。注意这是 KV 量化，和权重量化是两条线；vLLM v1 目前对 KV Cache 量化的支持仍然有限。
	
---

## 八、GPU Worker 与 Engine Core

- **GPU Worker**：一个进程负责一张 GPU 卡，加载模型权重并执行计算。

- **Engine Core**：多卡时统一调度，分配请求到多个 Worker，协调长 prompt 分段、显存块分配和抢占，屏蔽多卡并行的复杂度。
	
多卡拆模型的主流方式：



| 方式       | 做法                     | 参数                         | 特点                 |
| -------- | ---------------------- | -------------------------- | ------------------ |
| 张量并行 TP  | 每层计算切开，多卡各算一部分、各存一部分权重 | `--tensor-parallel-size`   | 每层算完卡间要通信          |
| 流水线并行 PP | 按层切，前一半一张卡，后一半另一张      | `--pipeline-parallel-size` | 通信少，但请求依次走过所有卡，延迟高 |


---

## 九、完整请求流程

1. 用户请求进入 API Server，切成 token，交给 Engine Core；

1. 调度器查前缀缓存，开头相同部分直接复用；

1. 剩余 token 按需从显存池领取 KV Cache 块；

1. 连续批处理让该请求和其他请求挤在同一批，交给 GPU Worker；

1. GPU Worker 用 PagedAttention 逐步推理，按块表读取散落显存块；

1. 每生成一个 token 追加到序列末尾，作为下一轮输入；写满一块再领一块；

1. 生成结束后，所有块归还显存池。
	
---

## 十、调优指标速查


| 现象                | 可能原因           | 调整                                             |
| ----------------- | -------------- | ---------------------------------------------- |
| KV Cache 使用率接近 1  | 显存池不够          | 调大 `--gpu-memory-utilization`                  |
| 排队请求一直不为零         | 并发过高或请求太长      | 检查 `--max-model-len` 是否预留过大                    |
| 抢占次数持续上涨          | 显存池太小          | 调大池子，或开 `--kv-cache-dtype fp8`                 |
| 前缀缓存命中率低          | 提示词顺序不佳        | 固定内容放前，变化内容放后                                  |
| 长 prompt 导致其他请求卡顿 | prefill 占用 GPU | 用 chunked prefill，调 `--max-num-batched-tokens` |
| 吞吐不够              | 批处理规模小         | 调大 `--max-num-batched-tokens`、`--max-num-seqs` |
| 显存装不下模型           | 权重太大           | 量化、TP、PP                                       |


---

## 十一、单机引擎之外：数据中心为什么这么部署


原视频讲的是“单机引擎内部怎么省显存、怎么打满 GPU”。下面这一层是“数据中心为什么几乎都用 vLLM”。


### 11.1 LMCache：被淘汰的 KV 不该直接报废


vLLM 的 GPU KV 池满了之后，算好的 KV 会被淘汰。LMCache 做的事情是**不丢弃，而是下沉到多级存储**：


- GPU 显存 → CPU DRAM → 本地磁盘/NVMe → 远程存储（Redis、Mooncake、InfiniStore 等）；

- 溢出 KV 从 GPU offload 到 CPU，异步按 LRU 写到磁盘或远程；热 KV 预取回 CPU，需要时再从 CPU 回到 GPU；

- 下次相同前缀命中时直接回读，不用重新 prefill。
	
数据中心的电力账：**从 NVMe 或 CPU 读 KV 回 GPU，通常远比让 GPU 重新跑一遍 prefill 更快、更省电**。LMCache 论文报告，与 vLLM 结合在多轮问答、文档分析等负载上可达最高 15 倍吞吐提升。



需要区分的是：LMCache 的 **Storage 模式**做的是前缀复用和 KV offload；它的 **Transport 模式**做的是 prefill-decode 之间的 KV 实时传输——后者正是下面 PD 分离的底层设施之一。


### 11.2 PCIe 与 NVSwitch：TP 能不能 scale，不取决于 vLLM 的代码


你给的实测数值和公开规格吻合：


- PCIe 4.0 x16 单卡双向约 32 GB/s；

- 双卡 TP=2 在 PCIe 4.0 x16 下并行效率约 87%，还能接受；

- 四卡 TP=4 在 PCIe 4.0 上 all-reduce 撞通信瓶颈，decode 效率掉到约 55%。
	
真正的解法是服务器 SXM 板上的 **NVSwitch**。H200 SXM 单卡 HBM3e 带宽 4.8 TB/s，通过 NVLink 4.0/NVSwitch 提供每 GPU **900 GB/s 双向**的 all-to-all 互联。PCIe 4.0/5.0 x16 的 32/64 GB/s 和 900 GB/s 不是一个量级。



这就是为什么家用多卡跑大模型 TP，TP=2 还能勉强接受，TP=4 就开始被通信拖死；而在 SXM + NVSwitch 节点上，H200 单卡 4.8 TB/s 的显存带宽才能在并行推理时接近叠加到十几 TB/s 的量级。**家用卡不可能达到这种效率，不是 vLLM 调参能解决的。**


### 11.3 PD 分离：调度器的真正系统级解法


Prefill 是算力密集型，Decode 是内存带宽密集型。放在同一个引擎里，调度器不断在 P 和 D 之间切换，而一次 prefill 的耗时可能是一次 decode 的数百倍，结果就是：decode 的逐 token 延迟（ITL）出现尖峰，用户看到输出“卡住”；同时 prefill 也会被 decode 挤占，首 token 延迟（TTFT）变差。



**PD 分离**的做法是拆出两组引擎：


- 一组专门做 prefill，算完的 KV 实时传送到另一组；

- 另一组专门做 decode。
	
vLLM 官方文档给出的适用条件是：**长上下文、多轮、agentic workload、decode 主导、prefill 和 decode 需要不同的 TP/显存/运行时配置**；对于**短单轮任务，默认的常规引擎布局通常更简单**。PD 分离在满足延迟目标下提升的是 **goodput**（符合 SLO 的有效吞吐），而不是无条件让 tokens/s 变高。



你关于家用场景的判断是对的：**家用单卡或双卡没有资源冗余拆两组引擎，PD 分离不适用**；本地多 agent 并发时 prefill 和 decode 抢调度导致的卡顿，只能靠耐心或减少并发来缓解，根因不在调度器不够聪明，而在硬件预算不够。


---

## 十二、一句话总结


> **vLLM 单机引擎的核心**，是用 KV Cache 复用、PagedAttention、前缀缓存、连续批处理、chunked prefill 和量化，把显存利用率和 GPU 吞吐尽量打满；**数据中心层的核心**，是 LMCache 把淘汰 KV 下沉到 CPU/磁盘再回读、NVSwitch 让 TP 的 all-reduce 不再撞 PCIe 墙、PD 分离让 prefill 和 decode 不再互相踩踏。前者解决“一张卡怎么跑得更快”，后者解决“一个集群怎么跑得更多、更稳、更省电”。**TP 能不能 scale 取决于卡之间是不是 NVSwitch，PD 能不能做取决于你有没有两组引擎的预算——这两件事，都不是调 vLLM 参数能变出来的。**


