---
title: dev
date: 2026-11-17
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/Skill
tag:
  - feishu
---
[这_6_个_Skill_帮助更好的用_AI_开发复杂项目.html](</feishu-files/飞书知识库/Skill/oil-dev-skills 场景速查/这_6_个_Skill_帮助更好的用_AI_开发复杂项目.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/Skill/oil-dev-skills%20%E5%9C%BA%E6%99%AF%E9%80%9F%E6%9F%A5/%E8%BF%99_6_%E4%B8%AA_Skill_%E5%B8%AE%E5%8A%A9%E6%9B%B4%E5%A5%BD%E7%9A%84%E7%94%A8_AI_%E5%BC%80%E5%8F%91%E5%A4%8D%E6%9D%82%E9%A1%B9%E7%9B%AE.html" style="width:100%;height:80vh;border:0" title="这_6_个_Skill_帮助更好的用_AI_开发复杂项目.html"></iframe>

![image](https://img.weijordan.cn/feishu/J74MbzxSxonWeGx9hzNcbEOAnQh.png)
https://github.com/oil-oil/oil-dev-skills

https://github.com/weijordanNW/oil-dev-skills
# oil-dev-skills 场景速查


> 用法：每个提示词都是独立代码块，飞书里鼠标悬停点右侧「复制」即可。  
> 方括号「」里的内容替换成你的真实目标，其余照抄。


---

## 一、我该用哪个

- 陌生仓库 / 功能在哪 / 盘点可复用组件 → **oil-explore**

- 写开发方案 / 审方案 / 评估能否开工 / 派发实现 → **oil-plan**

- 把活交给 Claude Code、Codex、Antigravity 等外部 CLI → **oil-delegate**

- 代码写完了要审 diff / 合并前把关 → **oil-code-review**

- 出 bug、原因不明、偶发、以前好好的现在坏了 → **oil-bug-fix**

- 文档或 AGENTS.md 臃肿、测试太慢、worktree 和分支乱 → **oil-govern**
	
最容易用错的边界：原因清楚的小修走 oil-plan（不是 bug-fix）；审方案走 oil-plan，审已写完的代码才走 oil-code-review。


---

## 二、oil-explore（只读探索）


快速定位单点：
```plaintext
用 oil-explore 快速查一下「报错或函数」在哪里、怎么走的，给我精确 file:line。
```


摸清模块：
```plaintext
用 oil-explore 梳理「某功能模块」的入口、状态流转和可复用的组件与函数，顺带告诉我项目规定的真实快测命令。
```


陌生大仓库摸底：
```plaintext
用 oil-explore 先摸清这个仓库结构，再按模块并行查清「功能」的完整调用链和可复用基建，输出一份探索简报。
```

---

## 三、oil-plan（写方案 / 审方案 / 派发实现）


常规需求写方案：
```plaintext
我想给「某处」加「某功能」，用 oil-plan 写个我能看懂的方案，列出要复用哪些现成基建、本期不做什么、有哪些需要我拍板的取舍。先别改代码。
```


小改动直达：
```plaintext
用 oil-plan 直接改一下「明确的小改动」，改完跑相关快测就行，不用写长方案。
```


审别人给的方案：
```plaintext
这份方案「贴方案内容」帮我用 oil-plan 对着真实代码挑刺，指出事实冲突、漏用的基建和边界漏洞。
```


评估能不能开工：
```plaintext
用 oil-plan 评估一下这个方案现在能不能开始写代码，还差哪些必须确认的事。
```


按方案派发实现：
```plaintext
方案确认了，用 oil-plan 把契约写清楚，让 codex 按计划实现并跑相关快测。
```


子 Agent 模式（主 Agent 只决策）：
```plaintext
这个功能用 oil-plan 的子 Agent 模式：你只负责拆任务、写契约、拍板和验收，探索、编码、审查都交给子 Agent。
```

---

## 四、oil-delegate（委托外部 CLI Agent）


委托一次实现：
```plaintext
用 oil-delegate 把「任务」交给 codex 实现，边界是只改「目录」，完成后跑「测试命令」并汇报改动、涉及文件、验证结果。
```


委托审查或会诊：
```plaintext
用 oil-delegate 让 claude code 帮我审查一下这个改动，或会诊这个问题在哪。
```


续接上一轮：
```plaintext
用 oil-delegate 接着刚才那个 codex 会话，把「问题」再修一下。
```


设置偏好：
```plaintext
以后代码审查都交给 codex，方案挑刺交给 claude。
```


首次配置：
```plaintext
用 oil-delegate 扫描一下本机装了哪些 CLI Agent，问我要启用哪些。
```

---

## 五、oil-code-review（审查已写完的代码）


常规审查：
```plaintext
用 oil-code-review 审查当前分支的改动，重点看核心逻辑和打包运行时行为。
```


对比基线：
```plaintext
用 oil-code-review 对比 main 审一下这个特性分支，先检查有没有超出计划的改动。
```


只审未提交：
```plaintext
用 oil-code-review 审一下我现在工作区没提交的改动。
```

---

## 六、oil-bug-fix（原因不明的 bug）


常规报 bug：
```plaintext
用 oil-bug-fix 查一下：「现象描述，场景、输入、预期与实际、出现频率」。
```


线上或难复现：
```plaintext
用 oil-bug-fix 排查「现象」，本地复现不了，靠日志和代码推演，告诉我把握多大、修完靠什么确认。
```


怀疑是普遍问题：
```plaintext
用 oil-bug-fix 修「bug」，顺便看看是不是系统性问题，如果是就全仓排查一起处理，并提个检查防止再犯。
```

---

## 七、oil-govern（项目治理）


全仓体检：
```plaintext
用 oil-govern 给这个仓库做个全身检查，看看文档、测试、worktree 有哪些要整理的。
```


文档与 AGENTS.md 治理：
```plaintext
用 oil-govern 整理一下 AGENTS.md 和文档，精简成按任务路由的入口，清掉过期描述和死链。
```


测试分层：
```plaintext
用 oil-govern 给测试做快慢分层，让日常只跑局部快测，合并前才跑重测，顺手清掉假测试和孤儿测试。
```


分支看板：
```plaintext
用 oil-govern 画个分支看板，告诉我每个分支在哪、推没推、改了什么、该怎么处理。
```


规矩脚本化：
```plaintext
用 oil-govern 把「某条项目硬规则」落地成仓库里的确定性静态检查。
```

---

## 八、典型串联流程（跨模块功能）


第一步：
```plaintext
用 oil-explore 追一下「功能」的完整调用链，列出可复用的组件和函数。
```


第二步：
```plaintext
用 oil-plan 写个我能看懂的计划，列出要我拍板的取舍，先别改代码。
```


第三步：
```plaintext
计划 OK，用 oil-delegate 让 codex 按计划实现并跑相关快测。
```


第四步：
```plaintext
用 oil-code-review 审查当前分支的改动，重点看核心逻辑。
```


> 审查通过后，oil-plan 会走合并门禁、按仓库约定提交合并、清理 worktree。小改动不必走全套：说明改法、直接改、跑相关快测即可。


