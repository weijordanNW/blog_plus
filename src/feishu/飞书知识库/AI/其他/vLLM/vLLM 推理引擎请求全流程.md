---
title: vLLM 推理引擎请求全流程
date: 2026-10-24
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/AI/其他/vLLM
tag:
  - feishu
---
[vLLM_推理引擎请求全流程.html](</feishu-files/飞书知识库/AI/其他/vLLM/vLLM 推理引擎请求全流程/vLLM_推理引擎请求全流程.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/AI/%E5%85%B6%E4%BB%96/vLLM/vLLM%20%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E%E8%AF%B7%E6%B1%82%E5%85%A8%E6%B5%81%E7%A8%8B/vLLM_%E6%8E%A8%E7%90%86%E5%BC%95%E6%93%8E%E8%AF%B7%E6%B1%82%E5%85%A8%E6%B5%81%E7%A8%8B.html" style="width:100%;height:80vh;border:0" title="vLLM_推理引擎请求全流程.html"></iframe>

![image](https://img.weijordan.cn/feishu/VFh5bCfEio8lJjxTB0Bc15IEnsb.png)
[Vibe知识大赏 | 大模型推理引擎vLLM 是什么？](https://www.bilibili.com/video/BV1Q8HP69EEB/?t=18&trackid=web_pegasus_0.router-web-pegasus-2479516-f6fct.1792853631551.470&spm_id_from=333.1007.tianma.1-1-1.click&vd_source=ac6ab4c3cdc5d0193edf55fd77ba0b4f)
![image](https://img.weijordan.cn/feishu/WnLHbY6UWoBxj8xM3Uqc4zFXnKf.png)
## 1. vLLM 是什么


vLLM 是大模型推理服务引擎，可以理解为 **模型和显卡之间的中间层**：


- 对上游：提供与 OpenAI 格式兼容的 HTTP API；

- 对下游：通过一系列工程优化，让模型更好地利用 GPU 显存和算力；

- 启动方式：`vllm serve ...`；

- 目标：不增加 GPU 的前提下提升推理吞吐和并发能力。
	
## 2. 核心问题：朴素部署为什么慢


用 HuggingFace Transformers 加载模型并对外提供 HTTP 接口：


- 能跑；

- 但请求一多，后面的请求只能排队；

- GPU 利用率打不满；

- KV Cache 显存浪费严重。
	
## 3. KV Cache 是什么


大模型逐 token 生成。每个 token 会计算两组数：


- **K：Key**，类似查询键；

- **V：Value**，类似值。
	
生成新 token 时，需要参考前面所有 token 的 KV。前面 token 的 KV 算过一次就固定了，可以缓存复用，这就是 **KV Cache**。



代价：非常费显存。例如原文举例，13B 模型、2048 token 请求，KV Cache 可占 1.6GB；40G 卡装完模型权重后剩余显存有限。


## 4. 传统做法的问题：内存碎片


一些推理框架会为每个请求一次性预留一大块连续显存，比如能放 2048 token。



问题：


- 输出可能只有 200 token；

- 剩下 1800 多个位置空着；

- 空闲显存总量够，但找不到完整连续块；

- 新请求用不了，只能等旧请求结束释放；

- 显存利用率可能只有两三成。
	
## 5. PagedAttention：像操作系统虚拟内存一样管理 KV Cache


思路借鉴操作系统分页：


- 把显存切成固定大小的块；

- 每块存若干 token 的 KV；

- 请求写满一块再领下一块；

- 用“块表”记录 token 逻辑位置和显存实际位置的映射；

- 注意力计算时按块表把散落的块读出来。
	
好处：


- 每个请求最多浪费最后一块没写满的空间；

- 块大小一致，不存在空洞对不上的问题；

- 显存利用率大幅提高；

- 显存块统一放入显存池，领取和归还复用。
	
对应参数：


- `--gpu-memory-utilization`：显存池大小，默认约 0.92，即 92% 显存用于显存池。
	
判断池子是否太小：


- 日志频繁出现“抢占”；

- 正在生成的请求需要新块时，只能踢出其他请求、腾出块；

- 说明池子设小了，可调大。
	
还可通过：


- `--max-model-len`：每次请求输入输出的最大长度；设小可同时装更多请求；设为 `auto` 自动选放得下的值。
	
## 6. 前缀缓存 Prefix Caching


多个请求开头可能相同，例如系统提示词。



做法：


- 对写满的块，根据前面全部内容加自身 token 算指纹；

- 新请求先按指纹查；

- 开头相同则直接复用已算好的块，连计算都省。
	
参数：


- `--enable-prefix-caching`：打开前缀缓存。
	
提示词建议：


- 固定内容放前面；

- 变化内容放后面；

- 提高缓存命中率。
	
## 7. 连续批处理 Continuous Batching


GPU 并行能力强，一次算一个请求和一次算几十个请求耗时差不多。



静态批处理问题：


- 一批里有的请求生成 10 个 token，有的生成 500 个；

- 短的跑完也占位置；

- 新请求要等整批结束。
	
连续批处理：


- 把调度单位从“一整轮”缩到“一个 token”；

- 每生成一个 token 就重新排队；

- 跑完的请求马上离场、归还显存块；

- 新请求下一步补进来。
	
负责决定谁进谁出的组件叫 **调度器**。


## 8. Chunked Prefill：长 prompt 拆段


高并发时，一个超长 prompt 会长时间占用 GPU，其他请求卡住。



做法：


- 把长 prompt 拆成多个小段，分几轮处理；

- 调度器中间穿插其他请求；

- 不必等长 prompt 全部读完才轮到别人。
	
参数：


- 模型支持时，chunked prefill 默认开启；

- `--max-num-batched-tokens`：长 prompt 拆段时每轮最多读多少 token；
	- 设小：输出更流畅；
		- 设大：首字更快、吞吐更高；
		- 官方建议追求吞吐时设到 8192 以上；
	
- `--max-num-seqs`：一步最多同时算多少个请求；
	- 不设时，A100/4090 默认 256；
		- H100/H200 默认 1024。
		
## 9. 量化 Quantization


大模型权重动辄几十 GB。显存小的卡可降精度：


- FP16：每个数 2 字节；

- FP8：每个数 1 字节，显存减半，计算更快；

- 代价是损失一些精度，但通常影响不大。
	
相关参数：


- `--quantization`：量化方式；下载的已量化模型一般能自动识别；

- 原版模型想现场压成 FP8：可传 `fp8` 等；

- 也支持 AWQ、GPTQ 等；

- `--kv-cache-dtype fp8`：把 KV Cache 也压成一字节，显存池能放的 token 数翻倍。
	
## 10. GPU Worker 与 Engine Core


**GPU Worker**：


- 一个进程封装模型权重加载到 GPU 和计算操作；

- 默认一个 GPU Worker 负责一张 GPU 卡。
	
**Engine Core**：


- 多卡时需要统一调度；

- 负责分配请求到多个 GPU Worker；

- 协调长 prompt 分段、显存块分配和抢占；

- 把调度和管理能力从 Worker 抽出来集中管理；

- 屏蔽多卡并行复杂度。
	
## 11. 多卡并行


超大 MoE 模型单卡放不下时：


- 可先用 CPU offload 借内存放权重，但搬来搬去很慢，适合体验，不适合正经服务；

- 主流是把模型拆到多张卡。
	
两种拆法：



| 方式    | 做法                     | 参数                         | 特点                   |
| ----- | ---------------------- | -------------------------- | -------------------- |
| 张量并行  | 每层计算切开，多卡各算一部分、各存一部分权重 | `--tensor-parallel-size`   | 每层算完卡间要通信，最好有 NVLink |
| 流水线并行 | 按层切，前一半层放一张卡，后一半放另一张   | `--pipeline-parallel-size` | 通信少，但请求依次走过所有卡，延迟高   |


## 12. 完整请求流程

1. 用户请求进入 vLLM 的 API Server；

1. 被切成 token，交给 Engine Core；

1. 调度器查前缀缓存，开头相同部分直接复用；

1. 剩余 token 按需从显存池领取 KV Cache 块；

1. 调度器用连续批处理，让该请求和其他请求挤在同一批；

1. 交给 GPU Worker 计算；

1. GPU Worker 用 PagedAttention 逐步推理，按块表读取散落显存块；

1. 每生成一个 token，追加到序列末尾，作为下一轮输入；

1. 写满一块再领一块；

1. 生成结束后，所有块归还显存池。
	
## 13. 调优指标与参数速查


| 现象                | 可能原因             | 调整                                             |
| ----------------- | ---------------- | ---------------------------------------------- |
| KV Cache 使用率接近 1  | 显存池不够            | 调大 `--gpu-memory-utilization`                  |
| 排队请求一直不为零         | 并发过高或请求太长        | 调小 `--max-model-len`，限制超长请求                    |
| 抢占次数持续上涨          | 显存池太小            | 调大显存池，或开 `--kv-cache-dtype fp8`                |
| 前缀缓存命中率低          | 提示词顺序不佳          | 固定内容放前，变化内容放后                                  |
| 长 prompt 导致其他请求卡顿 | 长 prefill 占用 GPU | 用 chunked prefill，调 `--max-num-batched-tokens` |
| 吞吐不够              | 批处理规模小           | 调大 `--max-num-batched-tokens`、`--max-num-seqs` |
| 显存装不下模型           | 权重太大             | 量化、张量并行、流水线并行                                  |


## 14. 一句话总结


> vLLM 的核心不是“让模型变聪明”，而是通过 **KV Cache 复用、PagedAttention 显存分页、前缀缓存、连续批处理、chunked prefill、量化、多卡并行和统一调度**，把大模型推理的显存利用率和 GPU 吞吐尽量打满。


