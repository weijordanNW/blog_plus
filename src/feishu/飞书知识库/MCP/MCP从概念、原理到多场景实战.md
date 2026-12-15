---
title: MCP从概念、原理到多场景实战
date: 2026-10-31
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/MCP
tag:
  - feishu
---
[MCP_原理与实战配置.html](</feishu-files/飞书知识库/MCP/MCP从概念、原理到多场景实战/MCP_原理与实战配置.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/MCP/MCP%E4%BB%8E%E6%A6%82%E5%BF%B5%E3%80%81%E5%8E%9F%E7%90%86%E5%88%B0%E5%A4%9A%E5%9C%BA%E6%99%AF%E5%AE%9E%E6%88%98/MCP_%E5%8E%9F%E7%90%86%E4%B8%8E%E5%AE%9E%E6%88%98%E9%85%8D%E7%BD%AE.html" style="width:100%;height:80vh;border:0" title="MCP_原理与实战配置.html"></iframe>

![image](https://img.weijordan.cn/feishu/EJOybLp0SoyGBqxXSwkctdPGnKa.png)
---
# MCP是近期AI领域的热点：从概念、原理到多场景实战


MCP 是近期 AI 领域的热点，尤其在海外社区获得了热烈讨论，每天都有大量 MCP 工具诞生。本期视频从 MCP 的概念、技术原理到多场景实战，争取一个视频看懂 MCP 的全部内容。


---

## 一、MCP是什么？


MCP 全称是 **Model Context Protocol，模型上下文协议**，由 Claude 的母公司 **Anthropic** 于 2024 年底开源发布。



简单来说：



> **MCP 就是 AI 大模型的标准化工具箱。**    
> 大模型可以利用这些工具与外界互动、获取信息，并完成具体任务。



我们日常工作学习中经常要与浏览器、文件、数据库、代码仓库等外部工具打交道。传统方式中，我们得手动截图或者复制文本，然后粘贴到 AI 窗口里进行对话。MCP 则通过标准化的协议自动化了这一步骤。



MCP 服务作为 AI 与外部工具的中间层，代替人类访问并操作外部工具。每个 MCP 服务，或者叫 **MCP Server**，都专精于一类工作：


- 有的负责读写浏览器；

- 有的负责读写本地文件；

- 有的负责操作 Git 仓库，等等。
	
MCP Server 通常就是运行在本地的一段 **Node.js 或 Python 程序**。大模型通过操作系统的 **STDIO（标准输入通道）** 调用某个 MCP Server。消息格式类似 JSON。MCP Server 接到请求以后，通过自己的代码功能，或者使用 API 请求访问外部工具完成任务。


---

## 二、MCP与Function Call的关系


看到这里，可能观众会发现：MCP 协议与 Function Call 非常相似。



MCP 的最大优点在于：



> **整合了之前各家大模型不同的 Function Call 标准，整合成了一个统一的标准协议。**



而且不仅仅是 Claude，市面上几乎所有的大模型都可以接入 MCP。



本期视频使用免费的 **DeepSeek** 进行实战演示。


---

## 三、准备工作：客户端、模型与Node.js

### 1. 准备支持MCP协议的客户端


目前可以使用 MCP 功能的客户端不算多，主要有：


- AI 编程工具 Cursor、Cline；

- Claude 官方客户端。
	
本期视频主要以 **Cline** 为例演示，因为 Cline 的优点是开源免费；同时也会顺带讲解如何在 **Cursor** 里面进行配置。


### 2. 安装VS Code与Cline插件

1. 下载并安装 VS Code；

1. 打开软件，在左侧找到 **Extensions（插件）**；

1. 搜索 **Cline** 这款插件；

1. 点击安装；

1. 安装完成后，在左侧找到 Cline 插件。
	
### 3. 给Cline配置AI模型


接下来需要给 Cline 配置一个 AI 模型。


- 点击设置模型提供商；

- 选择 **OpenRouter**，因为它提供免费的 **DeepSeek V3**；

- 在模型处搜索 `free`；

- 选择 **DeepSeek Chat Free**，这就是免费的 DeepSeek V3；

- 获取 **API Key**，也就是模型的调用凭证；

- 点击 `Get OpenRouter API Key`。该地址在国内可以直连；

- 点击 Authorize，点击打开，再点击 Open；

- OpenRouter 的 API Key 会自动填写好。
	
Cline 有两种模式，两个模式都配置上 OpenRouter 的 API Key。配置完成后测试一下，成功显示输出，Cline 这边配置完成。


### 4. 安装Node.js


正如前面所说，MCP Server 本质上就是运行在电脑上的一个 Node.js 程序，所以 Node.js 运行环境必不可少。


1. 来到 Node.js 官网；

1. 点击下载；

1. 安装过程非常简单，一路点击下一步；

1. 安装完成后，打开命令行窗口验证：
	- 输入 `node -v`；
		- 输入 `npx -v`；
		- 如果都能成功输出版本号，Node 环境就配置好了。
		
至此，所有准备工作完成。


---

## 四、正式安装第一个MCP Server：GitHub


回到 Cline，点击 MCP Server 的小按钮。这是 Cline 新上线的 MCP Server 应用市场。我们可以根据 Star 数量排序，在里面找到非常受欢迎的 MCP Server。



第一个 MCP 服务以 **GitHub** 举例：


1. 点击安装；

1. 它会自动打开一个 AI 聊天窗口；

1. 根据 AI 指引完成 MCP Server 安装。
	
具体步骤：


- 第一步，它要创建一个空文件夹。这一步并不是必要的，点击继续；

- 第二步，要求填写一个 GitHub Token。打开它给的链接，点击创建一个新的 Token；
	- 给 Token 起个名字；
		- 这里给它所有仓库的权限；
		- 展开 Permission，进行细微权限控制；
		- 给它创建仓库的权限、编写代码的权限、查看仓库内容的权限；
		- 可以根据自己的需要赋予相应权限；
		- 最后点击 Generate Token；
		- 复制 Token，回到 Cline，把 Token 填写进来；
	
- 接下来 Cline 想使用 `npx` 命令，不过这一步也不是必要的，点击继续；

- Cline 为我们创建好了配置文件，点击 Save。
	
### Mac与Windows的差异

- **Mac 电脑**：到这一步安装就应该完成了；

- **Windows 电脑**：还需要再改一点配置，这里是重点。
	
Windows 系统需要进行以下配置：


1. 把 `npx` 写到 `arguments` 里面；

1. 把原来的 `npx` 换成 `cmd`；

1. 在 `arguments` 里面再加一行 `/c`；

1. 保存。
	
看到左侧 MCP Servers 里已经安装的 GitHub 显示一个绿灯，这样配置就成功了。



> 其实配置 MCP Server，唯一重要的就是这个配置文件。前面的步骤并不是必须的。视频后半段会发现，直接编写配置文件一样可以完成 MCP Server 的配置。


---

## 五、测试GitHub MCP：让AI自动找工具


点击 Done，新开一个对话，询问 AI：



> 我的名字是 tech爬爬虾，我在 GitHub 上面有哪些仓库？



我们并不需要指明 MCP 服务，或者告诉它使用哪个 MCP 工具。AI 会智能地从它的工具箱里面找到最合适的工具，自动进行使用。



这里它请求使用 MCP 工具，工具名字叫做 **search repository**，就是查找仓库。点击 Approve。



通过调用 MCP 工具查找到了一些数据，然后数据给到了大模型，大模型进行最后整理，最后给出结果：查到有 29 个仓库。这些都是之前创建过的仓库。


---

## 六、探究MCP的本质


打开一个 PowerShell 界面，一起探究 MCP 的本质到底是什么。粘贴三行命令：


1. 第一行定义一个 JSON 串。这个 JSON 串就是客户端往 MCP Server 传递的参数。
	- `method` 写的是调用工具；
		- 里面传递了工具的名字，就是查找仓库 `search repository`；
		- 这里是具体参数，也就是要查找这个用户。
	
1. 第二行是运行时的环境变量，也就是 GitHub 的 Key。

1. 最后一行把刚才的参数使用管道符传递给 MCP Server，也就是一个 Node.js 程序。
	
运行后也查找到了 GitHub 的相关数据。



可以看到：



> **MCP 本身没有什么神秘的。它的本质就是客户端用命令行调用了电脑上的 Node.js 程序，然后程序执行了某些操作，再把结果返回回来。**



当然也不仅限 Node.js 程序，有可能是 Python 的。还有一种不太常见的情况：这个 Node 或 Python 程序运行在服务器上面，我们则是通过网络进行调用。


---

## 七、用GitHub MCP创建仓库


再测试一个新任务：



> 帮我创建一个 GitHub 仓库，名字叫做 client test。



这里显示创建成功。点进去看一下，仓库也成功创建出来了。



仅仅这一个 MCP Server 里面，足足就有 17 项功能，比如：


- 创建文件；

- 搜索仓库；

- 创建仓库；

- 获取文件内容；

- 推送文件，等等。
	
我们能想到的一切与 GitHub 的互动，一个 MCP 工具就完全囊括了。而且我们使用自然语言就可以指使 AI 干活，不离开 VS Code 就能完成一系列相关操作。



从这个例子也体现出 MCP 的强大之处。


---

## 八、在Cursor中配置MCP


来到 Cursor 的设置，先把版本切换到 Earlier，然后通过 For Update 把 Cursor 升级到最新版本，也就是 **0.47**。这个版本支持全新的 MCP 配置方式。



按最新方式讲：


1. 点击 MCP 配置；

1. 现在的 MCP 通过文件方式配置；

1. 在项目根目录先创建一个文件夹 `.cursor`；

1. 这个文件夹里面再创建一个文件 `mcp.json`；

1. 可以把 Cline 这边的配置原封不动地搬过来保存；

1. 打开设置，找到 MCP；

1. 注意这里会弹出一个黑色窗口，不要关闭这个窗口；

1. 这里显示一个绿灯，Cursor 这边配置也就成功了。
	
也就是说，现在的 Cursor 跟 Cline 那边的配置是一样的。


---

## 九、在Cursor中添加File System MCP


再新添加一种 MCP Server 演示一下。



来到 MCP 协议官方的一些自定义 Server，演示 **File System**：


1. 点击链接；

1. 下面有一个 `npx` 的安装方式；

1. 把 File System 添加到 Cursor；

1. 把这一段复制下来；

1. 来到 Cursor，打一个逗号，把它粘贴过来。
	
### Mac与Windows差异

- **Mac 系统**：配置到这里就可以了；

- **Windows 系统**：还需要进行一些额外配置，跟刚才一样：
	1. 把 `npx` 放到下面；
		1. 把 `npx` 改成 `cmd`；
		1. 再添加一个 `/c`；
		1. 修改下面的配置。下面配置就是 File System 可以操纵哪些目录；
		1. 把电脑桌面目录配置过来；
		1. Windows 系统路径要打上双斜线；
		1. 把下面这个删掉。
		
这个 MCP 就在 Cursor 里面添加完成了。保存一下，还是找到设置 MCP，点击 Refresh 小按钮。它会打开一个新的空白命令行窗口，点上绿灯，配置完成。


### 测试File System


这里一定要切换到 **Agent** 功能，才能使用 MCP 服务。然后问它：



> 这个文件夹，也就是桌面上面都有什么东西？



回车。这里它要使用 MCP 工具，点击授权。成功给出了输出。



> 如果想让它自动使用 MCP 工具，而不需要每次都授权，可以在设置里面把 **Enable Auto Run Mode** 开启起来。这样在使用 MCP 时，它就不需要再询问授权了。



同样的道理，可以把配置文件原封不动地粘贴到 Cline 里面：


1. 把整个文件复制出来；

1. 回到 Cline；

1. 点击 Config MCP Server；

1. 原封不动地整个粘贴过来保存；

1. 看到 File System 也亮起了绿灯。
	
这样在 Cline 这边 File System 也配置好了。


### 两种设置MCP的方法


总结出两种设置 MCP 的方法：


1. 让 AI 帮我们自动写配置文件；

1. 从 GitHub 首页往配置文件里面粘贴。
	
两种方法都很好用，任选其一即可。


---

## 十、Python编写的MCP Server：Time


来看一个特殊一点的 MCP Server：**Time**，与时间相关。


1. 点击它，进入它的 GitHub 首页；

1. 这个 MCP Server 使用 Python 编写；

1. 首先确保自己电脑上安装了 Python 运行环境；

1. 把 `pip` 命令复制过来，粘贴并回车；

1. 这样 MCP Server 就安装成功了；

1. 往下找，这里有一个 **Configuration for Claude App**；

1. 展开它，把这一串复制下来；

1. 来到配置文件里粘贴上；

1. 在后面再添加一个时区配置，这里换成上海时区；

1. 最后保存。
	
看到 Time 这个也被加载过来了。


### 测试Time


测试：



> 当纽约时间是下午四点的时候，伦敦是几点？



它让我先切换到 **Act Mode**，然后申请调用 MCP 的权限。



如果不想每次都批准，在 Cline 这边也可以勾选上 **Use MCP Server**。每个 MCP 工具都多了一个 **Auto Approve** 勾选框，把它勾选上，这样就不需要每次都询问了。



成功调用了 MCP 服务，完成了时间转换输出。同样的，这个配置文件也可以拷贝回 Cursor。



这是一个比较特殊的使用 Python 来安装 MCP Server 的例子。


---

## 十一、前端开发工具：Browser Tool


接下来看一系列比较好用的 MCP 服务。



第一个是前端开发必备的 MCP 工具，叫做 **Browser Tool**（按视频原文整理，具体名称以工具页为准）。它可以让 AI 直接读取浏览器里面的内容。


### 1. 安装Chrome插件


使用它需要先安装一个 Chrome 插件：


1. 点击地址把插件下载下来；

1. 把插件压缩包放到桌面上；

1. 打开 Edge 浏览器；

1. 点击管理扩展；

1. 把开发人员模式勾选上；

1. 把压缩包解压；

1. 把安装文件夹拖进来；

1. Browser Tool MCP 就安装好了。
	
### 2. 安装MCP Server


有了插件以后，正式安装 MCP：


1. 这里还是使用 `npx` 安装；

1. 仿照之前的配置，在 Cline 里面再新加一个配置；

1. 把之前的一个复制回来；

1. 名字叫 `browser to mcp`；

1. 去 GitHub 这边把这一串复制过来；

1. 一定要复制结尾是 `MCP` 的这个；

1. 把没用的删掉；

1. 这里打上一个绿灯就安装成功了。
	
到这一步还不算结束，还需要再执行一个命令，就是下面这个命令。注意在命令行里面的这个命令是 `server` 结尾的，回车。



然后打开浏览器，点击 F12，这里显示 Browser Tool MCP 正在调试。


### 3. 需要启动三个东西


使用这个 MCP Server 需要起三个东西：


1. 插件要装到浏览器里；

1. 命令行要启动 `server` 结尾的这个；

1. Cline 里面要配置 `MCP` 结尾的这个。
	
总共要起三个东西才能完成操作。



这样就把浏览器跟 AI 完全打通了。


### 4. 实战测试


让 AI 分析一下浏览器的网络面板。它成功分析出来我正在访问 GitHub 网页，还分析出来一些请求的内容，以及作用是什么。



在 GitHub 上面使用调试工具选中一个面板，比如选中这个面板，然后再让 AI 来解释一下浏览器选中的部分是什么。AI 分析出来它是一个 `div` 元素，然后包含一个头像、包含一个标题、还有一个链接。



这样我们就打通了前端开发与 AI 之间的沟通。比起手动从这里复制 HTML 代码过来，效率不知道增加了多少倍。所以用好这个 MCP Server，可以大幅提高开发前端的效率。


---

## 十二、MCP工具聚合网站与推理增强工具

### 1. MCP工具聚合网站


视频中提到一个 MCP 工具的聚合网站（转录为“misery点AI”，具体域名以视频页面为准），这里已经收录了 **1800 多种 MCP Server**。可以根据自己的需求，在里面找到最适合自己的 MCP 服务。



里面有：


- 搜索引擎相关；

- 执行相关；

- 数据库相关；

- 网络爬虫相关，等等。
	
### 2. Qual Thinking：把普通模型转成推理模型


再看一个例子，叫做 **Qual Thinking**（按视频原文整理，名称以工具页为准）。它可以把一个普通的 AI 大模型转换成一个推理模型。


1. 进来以后，不用管右侧的安装方式；

1. 直接进入 GitHub 首页；

1. 老规矩，找到 `npx` 这一段；

1. 把这一小段复制下来；

1. 回到 Cline，打一个逗号，把它粘贴过来。
	
Mac 电脑到这一步就可以了。Windows 电脑还需要改那些东西：


1. `npx` 写到下面；

1. 上面改成 `cmd`；

1. 最后加一个 `/c`；

1. 保存。
	
看到这里点亮绿灯，也就安装过来了。



其实熟练了以后，安装一个 MCP 工具几秒钟就可以搞定。同样的，也可以把这一段粘贴到 Cursor 里，打个逗号粘贴过来。


---

## 十三、总结与下期预告


本期视频介绍了：


- MCP 的概念与技术原理；

- MCP 与 Function Call 的关系；

- 用 Cline + OpenRouter + DeepSeek 完成 MCP 实战；

- GitHub MCP 的安装、配置与测试；

- MCP 的本质：客户端调用本地 Node.js/Python 程序；

- Cursor 中配置 MCP；

- File System、Time、Browser Tool、Qual Thinking 等 MCP 工具；

- Windows 与 Mac 配置差异；

- 两种配置 MCP 的方法。
	
视频时长已经很久了。下期准备介绍更多 MCP 工具，以及组合若干工具形成一条流水线。感兴趣的观众可以点个关注。



本期视频就到这里，感谢大家，我们下期再见。


---

## 附：配置要点速记


| 项目          | 要点                                                     |
| ----------- | ------------------------------------------------------ |
| MCP全称       | Model Context Protocol，模型上下文协议                         |
| 发布方         | Anthropic，2024年底开源                                     |
| 本质          | 客户端通过命令行调用本地 Node.js/Python 程序                         |
| 通信          | 通常通过 STDIO 标准输入通道，消息为 JSON                             |
| 客户端         | Cline、Cursor、Claude 官方客户端等                             |
| 模型          | 可用 OpenRouter 免费 DeepSeek V3                           |
| Node验证      | `node -v`、`npx -v`                                     |
| Windows常见修改 | `npx` 放入 `arguments`，命令改 `cmd`，增加 `/c`                 |
| 两次关键测试      | GitHub 查询仓库、创建仓库                                       |
| 配置文件        | Cline 可用 Config MCP Server；Cursor 用 `.cursor/mcp.json` |
| 自动授权        | Cline 可勾选 Auto Approve；Cursor 可开 Enable Auto Run Mode  |
| 人工介入点       | 安装插件、Token 权限、目录路径、时区、浏览器调试等需按需配置                      |


