---
title: ClawCode Harness工程详解
date: 2026-12-15
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大模型学习/AI 工具与工程实践/Harness Engineering
tag:
  - feishu
---
### 4.6 ClawCode Harness工程详解


> Claude Code泄漏发生后，韩国开发者 Sigrid Jin 发起了 **Claw Code** 项目——用 AI 编排工具指挥多个 coding agent 并行工作，在 3 天内将 Claude Code 的核心功能从 TypeScript 重写为 Rust（48,599 行），产生了 292 个 commit。整个过程中人类几乎不写代码，只负责方向决策和任务分解。  
>   
> 这个项目破了 Github 涨星最快的记录，除了乘上了 CC 的热度外，更在于它完整展示了一套使用 Harness 工程进行 Vibe Coding 的技巧 —— 如何用 AI 工厂模式完成大规模代码迁移同样值得学习。  
>   
> 这一节带大家快速掌握一下它的方法，值得一提的是我没有非常深入地继续学习，而是快速了解了他的思路。如果你想更深入的学习，我也提供了它的代码地址，可以借鉴这个代码仓库，自己做一遍，感受 Harness 工程（毕竟 Harness 工程真的是需要自己去实践设计才能更好掌握的），也可以做一个 Coding Agent，是一个不错的学习机会。


#### 4.6.1 整体方法论：五阶段流水线


Claw Code 的核心思路是：**先把"什么需要被实现"变成机器可查的清单，再边实现边用 mock harness 自动验证行为对等性。**



整个流程分五个阶段：


```plaintext
1  阶段一：归档 + 快照 -> 把原始 TS 代码表面提取为结构化 JSON（建立"真相基线"）
2  阶段二：Python 镜像工作区 -> 1:1 结构占位 + 架构模型（理解原始系统）
3  阶段三：Parity Tracking -> 量化覆盖率，进度可测量、可审计
4  阶段四：Mock Parity Harness -> 确定性端到端测试，行为可验证
5  阶段五：多 Agent 并行执行 -> Discord 指挥 + clawhip/OmX/OmO 协调
```
1~4阶段是准备。5阶段才是真正的coding。接下来我们逐一讲解。


#### 4.6.2 五个阶段详解

##### 4.6.2.1 归档 + 快照原始代码表面


> 简单来说你可以理解为就是去把整个项目做一个拆解，去将ClaudeCode代码变成可以量化的文字，比如有多少工具，有多少文件，有多少Commands（就是我们讲的在Claude里面输入/models,这种叫做command）。将大型项目变成快照，这样AI好查找，比如查找对应的某个command对应的代码是啥，做进度统计的时候也去好去统计比如完成了哪些实现。这里面提到的json文件，大家可以在后面提供的项目开源仓库中找到。



第一步不是写代码，而是**把要重写的东西完整记录下来，形成机器可查的"参考清单"**。



Claude Code 的代码组织非常规整——所有命令集中注册在 `src/commands.ts`，所有工具集中注册在 `src/tools.ts`，启动流程定义在 `src/entrypoints/cli.tsx`。每个命令/工具都是一行标准的 `import` 语句：



因为格式统一，用**逐行字符串匹配**就能提取出所有名字和路径——不需要 AI 介入。



具体做了三件事：
1. **获取原始 TypeScript 源码快照**：将 Claude Code 的原始 TS 源码存放在 `archive/claude_code_ts_snapshot/src` （在 `.gitignore` 里忽略，不公开上传），作为本地参考基准。

1. **compat-harness 自动提取清单**：仓库中的 `rust/crates/compat-harness` 是一个 Rust crate，专门解析上游 TS 源码：扫描 `commands.ts` 逐行匹配 `import { xxx } from "./commands/..."`，提取出 207 个斜杠命令；扫描 `tools.ts` 提取 184 个工具模块；扫描 `cli.tsx` 搜索关键词提取启动流程的 7 个阶段。这是一个"活的"提取器——当上游 TS 代码更新时可重新运行，自动刷新清单。

1. **生成结构化快照 JSON**：提取结果固化为四组 JSON 文件，存放在 `src/reference_data/` 目录：
	- `archive_surface_snapshot.json`：原始仓库的整体结构（18 个根文件、35 个子目录、1,902 个 TS 文件）
		- `commands_snapshot.json`：所有命令的 name + source_hint + responsibility（207 条）
		- `tools_snapshot.json`：所有工具模块的 name + source_hint + responsibility（184 条）
		- `subsystems/*.json`（29 个文件）：各子系统的模块数和样本文件名（assistant、bridge、utils 等）
		
这些清单的用途：**量化 scope**（"一共 207 个命令 + 184 个工具"→ 可估算工作量）、**定位参考代码**（AI 收到工单时知道去哪个文件读原始逻辑）、**发现复杂度分布**（`BashTool` 有 18 个子模块是最复杂的）、**覆盖率审计**（随时对比已实现多少）。局限性：这种字符串匹配**只适用于代码结构规整的项目**，如果用动态注册或插件扫描就行不通。


##### 4.6.2.2 Python 镜像工作区


> 我个人的理解还是在建索引。上面是把Claude Code拆解了，拆解成json，让AI好查找。现在是把这Claude Code变成一个python的骨架，这个骨架代码没实现，但是AI可以很快看出它的目录，他是如何启动的，整个流程是啥。相当于给了AI一个空壳，虽然没有实现，但是我通过空壳可以快速知道项目结构，启动流程。



不直接从 TS 翻 Rust——直接翻译等于盲写。原始 TS 有 1,902 个文件、51 万行代码，AI agent 拿到工单后如果要自己在里面翻找架构信息，效率极低且容易遗漏。Claw Code 先建了一个 **Python 中间层**——一个只有 67 个文件的轻量"沙盘模型"，让 AI agent 在后续 Rust 重写时可以先查这个中间层快速定位，而不需要大海捞针。



这个 **Python 中间层包含四样东西**：


1. **1:1 结构映射表**：`src/parity_audit.py` 定义了 TS->Python 的完整映射关系，原始的 18 个根文件和 35 个子目录全部有对应的 Python 占位物。这张表的作用是让任何人（或 agent）一眼看清"原始系统有哪些组成部分，每个部分对应到 Python 层的哪个文件"。

1. **占位包（29 个子目录的结构索引）**：29 个子目录（`src/assistant/`、`src/bridge/`、`src/utils/` 等）各有一个 `__init__.py`，但不实现任何业务逻辑。每个占位包只做一件事——从 JSON 加载该子系统的元数据，导出 `MODULE_COUNT`（有多少模块）和 `SAMPLE_FILES`（包含哪些文件）。

当 AI agent 收到"实现 assistant 模块"的工单时，读一下占位包就知道原始子系统有 1 个模块、文件叫 `sessionHistory.ts`，然后直接去对应的 TS 源码中精准阅读，而不需要在 1,902 个文件里盲目搜索。
1. **关键架构模型（5 个 Python 文件复现核心决策逻辑）**：光知道"有哪些模块"不够，还需要知道"系统怎么运转"。Python 层用 5 个文件把原始系统最关键的几条逻辑管线提取出来，编码为可运行的 Python 代码：
	- `bootstrap_graph.py`：启动流程的 7 个阶段——prefetch -> 环境检查 -> CLI 解析 -> 命令加载 -> 延迟初始化 -> 模式路由 -> 查询主循环
		- `command_graph.py`：把 207 个命令分类为 builtins (185) 、plugin-like (20) 、skill-like (2)
		- `query_engine.py`：复现查询引擎的 turn-loop 行为——轮次限制 (max turns) 、token 预算执行 (max budget) 、消息压缩触发 (compaction) 。这里有真实的状态管理逻辑，不是 stub
		- `setup.py`：建模 workspace 环境发现和启动 preflight 流程
		- `runtime.py`：建模运行时路由——把用户的 prompt 分词、和所有命令/工具的名字做匹配打分、返回 top-N 结果。这也是真实的匹配算法，给一个 prompt 会返回实际的路由结果
	
1. **可运行的审核 CLI**：Python 层提供了 `python -m src.main`（40+ 个子命令），供人类和 AI agent 随时验证中间层的自洽性：`summary` 输出工作区摘要，`parity-audit` 对比覆盖率（确保没有遗漏的模块），`route <prompt>` 验证路由逻辑是否和预期一致，`bootstrap <prompt>` 跑通完整的启动->路由->执行->历史记录流程。这个 CLI 同时也是 Rust 重写的**行为基准**：Rust 版的路由结果应该和 Python 版匹配，不匹配就说明实现有偏差。
	
##### 4.6.2.3 量化重写进度


> 其实就是进度表。我们的rag项目其实也有进度表，但是没有他这么细致。它的进度表定义了文件覆盖率，目录覆盖率，目标覆盖率等，同时定义了AI如何开发，将整个项目开发分成9个可以并行的模块，这些设计需要你对Claude Code项目本身有一定的理解。里面的Parity.md就是进度表，大家在源码中可以看到。



核心思想：把"重写进度"从感觉变成机器可检查的**量化指标**。具体是通过三样东西实现的：一个**自动审计脚本**、两份 **PARITY 清单文档**、以及一个 **9-lane 并行开发模型**。


1. **自动审计脚本**：`parity_audit.py` 中的 `run_parity_audit()` 自动扫描当前代码库，计算四个维度的覆盖率：根文件覆盖率（18 个中实现了多少）、目录覆盖率（35 个中覆盖了多少）、命令覆盖率（207 个中实现了多少）、工具覆盖率（184 个中实现了多少），并列出所有缺失的目标。测试中有断言确保覆盖率只升不降——写了一个新模块覆盖率上去了，后面不允许退化回来。

1. **PARITY.md 双层清单**：项目维护两份 PARITY 文档，分别追踪不同粒度的进度：
	- **顶层** `PARITY.md`：记录 9 条开发 lane 的宏观状态——每条 lane 的 feature commit hash、merge commit hash、diff 行数统计，做到全程可追溯
		- `rust/PARITY.md`：更细粒度，对 40 个工具逐个标注实现深度，分四档：strong parity（行为完全对齐）、good parity（核心路径对齐）、moderate parity（基本可用）、stub（仅占位）
	
1. **9-lane 并行开发模型**：人类根据前两个阶段产出的清单，把重写工作切分为 9 条相互独立的 lane，每条一个 feature branch，可以由不同的 AI agent 并行推进，互不阻塞：
	- **Lane 1 — Bash validation**：9 个验证子模块 (+1,005 行)
		- **Lane 2 — CI fix**：sandbox 探测修复 (+22/-1 行)
		- **Lane 3 — File-tool**：边界检查——二进制检测、大小限制、路径穿越防护 (+195/-1 行)
		- **Lane 4 — TaskRegistry**：内存任务生命周期管理 (+336 行)
		- **Lane 5 — Task wiring**：6 个 task 工具接入 registry (+79/-35 行)
		- **Lane 6 — Team+Cron**：团队和定时任务注册表 (+441/-37 行)
		- **Lane 7 — MCP lifecycle**：MCP 服务器连接、资源、工具分发桥接 (+491/-24 行)
		- **Lane 8 — LSP client**：LSP 诊断、hover、定义、引用、补全 (+461/-9 行)
		- **Lane 9 — Permission enforcement**：工具门禁、文件写入边界、bash 只读检查 (+357 行)
		
每条 lane 独立 merge，互不阻塞。PARITY.md 中记录了每条 lane 的 feature commit hash 和 merge commit hash，做到**全程可追溯**。


##### 4.6.2.4 确定性行为验证


> 虽然不同的厂商的Harness工程其实是有区别的，不过对于这一点，是统一的。我们在上面讲Harness工程的原则以及Anthropic公司的Harness的例子都涉及了。就是你不要让AI来判断是否完成，而是给出量化标准，脚本。所以这里需要设计一些让AI执行，评估的脚本。AI通过这些标准和脚本来判断是否完成，记录到项目进度（4.6.2.3讲的parity.md）中。



重写不能靠"编译通过就算对"，但也不能每次测试都调真实 Anthropic API（贵、慢、结果不确定）。解法是建一套**确定性的端到端测试体系**，不调真实 API 也能验证 Rust 重写的行为是否和原始系统一致。这套体系由三样东西组成：一个 **mock 服务**、一组**场景脚本**、以及一个**双向验证工具**。


1. **Mock Anthropic 服务**：`rust/crates/mock-anthropic-service` 是一个独立 Rust crate，实现了 Anthropic 兼容的 `/v1/messages` 端点。它不调真实模型，而是返回**预编排的 SSE 流式响应**，可以脚本化多轮对话，每次运行结果完全相同。CLI 通过设置 `ANTHROPIC_BASE_URL` 指向这个本地服务，就可以在完全离线、零成本的环境下跑端到端测试。

1. **10个场景脚本**：在 `mock_parity_scenarios.json` 中定义了 10 个测试场景，覆盖了核心工具链路、权限拒绝、多工具同轮、插件路径等关键行为。每个场景都通过 `parity_refs` 字段指向 `PARITY.md` 中的具体条目，确保测试和文档一一对应：
	- `streaming_text` (baseline)：纯文本流式响应，无工具调用
		- `read_file_roundtrip` (file-tools)：文件读取往返
		- `grep_chunk_assembly` (file-tools)：grep 分块 JSON 组装
		- `write_file_allowed` (file-tools)：workspace-write 模式下写入成功
		- `write_file_denied` (permissions)：read-only 模式下写入被拒绝
		- `multi_tool_turn_roundtrip` (multi-tool)：同一 turn 内执行多个工具
		- `bash_stdout_roundtrip` (bash)：bash 执行和 stdout 往返
		- `bash_permission_prompt_approved` (permissions)：bash 权限提示 -> 批准
		- `bash_permission_prompt_denied` (permissions)：bash 权限提示 -> 拒绝
		- `plugin_tool_roundtrip` (plugin)：加载外部插件工具并执行
	
1. **双向验证工具（防止文档和代码漂移）**：`run_mock_parity_diff.py` 做两件事：先遍历每个场景脚本的 `parity_refs`，确认每条引用在 `PARITY.md` 中确实存在（找不到就报错）；再运行 `cargo test` 输出每个场景的通过状态。这意味着 `PARITY.md` 不只是给人看的文档——它是场景清单的锚点，文档改了但测试没更新、或者测试加了场景但文档没跟进，都会被这个工具检测到。

> _我们做rag项目的时候，就有进度文档和实际代码可能不一致的问题，这里他给出了解决方案。用专门的脚本来判断二者是否发生偏移，发生偏移了及时纠正。_


##### 4.6.2.5 多Agent协作执行


> 这一步才是真正的执行。执行也是很有技巧，当时我们的rag项目都是串行的，一个agent。但是人家是并行，多个Agent。甚至专门写了3个工具负责Agent调度，执行，监控。（这三个工具也给出了代码仓库，大家想深入学习可以学习）。Anthropic公司的harness项目也是用的多Agent。  
>   
> 大佬们做的Harness工程，还是得用多Agent来做。所以自己做Harness的时候，最好用多Agent，想想他们如何调度，监测，执行的，这样面试时候也会显得更高级。



如 `PHILOSOPHY.md` 所述，这个项目的核心哲学是：**人类提供方向，claws (AI agent) 执行劳动**。前四个阶段建好了清单、中间层、进度条和测试题，第五阶段就是让多个 AI agent 并行干活，人类只在关键节点介入。



为了实现这一点，项目作者编写了三个专用编排工具（不是通用框架，而是为这套 Vibe Coding 工作流定制的）：
- **OmX (oh-my-codex) ——任务拆解器**：把一句话指令转化为结构化工单，定义子任务、执行模式和验证标准（仓库地址：`https://github.com/Yeaehan-Heo/oh-my-codex`）

- **clawhip ——后台监控员**：监听 git commits、CI 结果、PR 状态、agent 生命周期事件，在 agent 上下文窗口之外独立运行，只推送通知不干扰执行（仓库地址：`https://github.com/Yeaehan-Heo/clawhip`）

- **OmO (oh-my-openagent) ——角色协调员**：管理 Architect/Executor/Reviewer 之间的分工和分歧解决，确保多 agent 循环收敛而不是无限争吵。（仓库地址：`https://github.com/code-yeongyu/oh-my-openagent`）
	
有了这三个工具，加上前四个阶段建好的清单和测试，就能实现"人类发指令、agent 自主干活"的工作流。**完整流程如下**：


```plaintext
1  人类发指令 -> OmX 拆任务 -> OmO 分角色/启动 agent
2  -> agent 自主循环（写码->测试->修复）
3  -> clawhip 后台监控推送事件
4  -> 人类只在失败或完成时介入判断
```

1. **人类输入一句高层指令**（通过 Vibe Coding 工具），例如："实现 Lane 3：给 file tool 加边界检查"

1. **OmX 自动拆解成子任务**（二进制检测、大小限制、路径穿越防护），确定执行模式（并行/串行）和验证标准（cargo test + mock parity 通过）

1. **OmO 分配角色并启动 agent**：Architect 规划方案、Executor 写代码、Reviewer 审查质量。多组 agent 在服务器上并行工作

1. **Agent 自主循环**：写代码 -> 跑测试 -> 失败 -> 读错误 -> 改代码 -> 再跑测试。Reviewer 不满意就打回重做，OmO 协调分歧直到收敛。**全程不需要人类参与**

1. **clawhip 在后台监控所有事件**（`lane.started`、`lane.commit.created`、`lane.red`、`lane.green`、`lane.pr.opened`、`lane.finished` 等），向人类推送状态通知，但**不打扰正在干活的 agent**——agent 的上下文窗口是宝贵资源，不能被监控噪音占据

1. **人类只在两种情况介入**：agent 自己恢复不了的失败（决定重试还是换方案），或 lane 完成后判断能否 merge
	
#### 4.6.3 设计原则


这套方法论的核心是四条设计原则：
1. **人定标准，AI 执行**。所有判断标准由人预先制定——覆盖率数字、parity 标签体系（strong/good/moderate/stub）、mock 场景清单。AI agent 不需要自己判断"够不够好"，只需对照人制定的验收标准逐项打勾。

1. **建中间层，降低 AI 认知成本**。51 万行 TS 太大，AI 无法每次从头阅读。用 JSON 索引 + Python 骨架建一个轻量参考层，让 agent 查一下就能定位和理解，而不需要大海捞针。

1. **用工具编排多 agent，而非人工协调**。Python 脚本生成"做什么"（清单），OmX/clawhip/OmO 三件套负责"谁来做、怎么分发、怎么验收"，人类不需要坐在终端前逐个分配任务。

1. **人只做方向、分解、判断**。人基于架构理解把工作拆成 9 条独立 lane，定义 lane 边界和合入标准。292 个 commit 中，人的贡献集中在：重写什么（方向）、怎么拆（分解）、何时 merge（判断）。剩下的全是 agent 的事。
	
#### 4.6.4 项目地址


> 这个项目本身是个很好的学习Harness技巧的项目，你可以通过这个项目，学习设计Harness，自己通过它的方法，复现，自己也可以实现一个Claude Code的Agent。这是很值得做的事。深入的学习靠大家自己了。我后面想要在我自己做的Agent项目再设计一个Harness工程，我就不会深入研究这个项目了。如果你不想深入学习，最少通过这些笔记，你能更进一步理解Harness项目的设计思想，也能够在面试的时候有更多可说的。



`https://github.com/seavee/ClawCode`


#### 4.6.5 讲解视频


`https://www.bilibili.com/video/BV1CqQcBqEbU/?vd_source=144bec9c3f54e465073138bed788be1b`
