---
title: 5
date: 2026-10-11
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/RAG/吴恩达 RAG
tag:
  - feishu
---


> 核心：用本地向量模型替代 OpenAI Embedding，将知识库文本向量化后，持久化保存到本地向量数据库（Chroma），实现离线、可复用的 RAG 向量存储。


---

## 一、为什么用本地向量库？


前面案例中使用的是 OpenAI 的 `text-embedding-3-large` 向量模型。本节改用**本地部署的向量模型**：


- 不依赖外部 API，离线可用。

- 数据保存在本地，持久化存储。

- 可自由选择国内开源向量模型。
	
---

## 二、如何寻找本地向量模型


| 途径               | 说明               |
| ---------------- | ---------------- |
| 国外平台             | 需翻墙访问            |
| 国内镜像             | 可直接访问，速度较快       |
| 魔搭社区（ModelScope） | 搜索“文本向量”即可找到多种模型 |


### 在魔搭社区搜索

- 进入模型库 → 自然语言处理 → 文本向量。

- 可看到多种中文通用领域向量模型。

- 选择其中一个，查看介绍与代码示例。

- 下载到本地使用。
	
> 示例模型：BGE 系列文本向量模型。


---

## 三、整体流程

```plaintext
准备本地向量模型
→ 读取知识库原始文本
→ 使用 sentence-transformers 加载模型
→ 将文本转换为向量
→ 保存向量数据为 .npy 文件
→ 使用 Chroma 持久化到本地
→ 创建 collection 并添加向量
→ 后续结合大模型使用
```

---

## 四、代码实现要点

### 1. 安装依赖

```bash
pip install sentence-transformers
```


若下载慢，可更换镜像源。


### 2. 引入核心库

```python
from sentence_transformers import SentenceTransformer
import chromadb
from chromadb.config import Settings
import numpy as np
import json
```

### 3. 加载本地向量模型

```python
model = SentenceTransformer("模型名称或路径")
```

- 模型放在项目当前目录：直接写名称。

- 模型放在其他目录：使用绝对路径或相对路径。
	
### 4. 读取知识库数据

```python
with open("知识库文件.json", "r", encoding="utf-8") as f:
    data = json.load(f)
```


数据格式示例：


```json
{
  "instruction": "问题描述",
  "output": "对应答案"
}
```

- `instruction`：用于向量匹配的输入。

- `output`：原文对应答案。
	
### 5. 向量化并保存

```python
instructions = [item["instruction"] for item in data]
embeddings = model.encode(instructions)

np.save("instruction_embedding.npy", embeddings)
```

- 将向量数据保存为 `.npy` 文件。

- 首次运行会生成该文件。
	
### 6. Chroma 持久化

```python
client = chromadb.PersistentClient(path="./chroma_db")
collection = client.create_collection(name="demo")
```

- `PersistentClient`：持久化客户端。

- `path`：本地存储目录。

- `collection`：数据库实例，命名为 `demo`。
	
### 7. 添加向量到数据库

```python
for i, item in enumerate(data):
    collection.add(
        ids=[str(i)],
        embeddings=[embeddings[i]],
        documents=[item["output"]],
        metadatas=[{"instruction": item["instruction"]}]
    )
```

- 遍历数据，逐条添加。

- 包含：ID、向量、原文、元数据。
	
---

## 五、演示效果

1. 删除之前生成的 `.npy` 和 `connection.pkl` 文件。

1. 重新执行代码。

1. 等待约 1000+ 行数据处理完成。

1. 生成：
	- `instruction_embedding.npy`：向量数据文件。
		- `connection.pkl`：Chroma 持久化文件。
	
1. 本地向量库创建完成。
	
> 通过本地向量模型，实现了知识库的向量转换与本地持久化存储。


---

## 六、关键点总结


| 关键点   | 说明                                    |
| ----- | ------------------------------------- |
| 向量模型  | 本地部署，可用 sentence-transformers 加载      |
| 模型来源  | 魔搭社区、国内镜像、国外平台                        |
| 向量化对象 | 知识库中的 `instruction` 字段                |
| 保存格式  | `.npy` 文件保存向量                         |
| 向量数据库 | Chroma                                |
| 持久化方式 | `PersistentClient` + `connection.pkl` |
| 数据添加  | 遍历数据，添加 ID、向量、文档、元数据                  |
| 后续步骤  | 结合大模型整合使用                             |


---

## 七、一句话总结


**用本地向量模型把知识库文本转成向量，保存为 **`**.npy**`** 文件，并通过 Chroma 持久化到本地，实现离线、可复用的 RAG 向量存储。**
