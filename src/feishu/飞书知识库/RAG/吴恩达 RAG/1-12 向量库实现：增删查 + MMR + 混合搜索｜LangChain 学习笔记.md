---
title: 12
date: 2026-10-10
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/RAG/吴恩达 RAG
tag:
  - feishu
---
# 1-12 向量库实现：增删查 + MMR + 混合搜索｜LangChain 学习笔记
> 本篇重点：LangChain 中向量数据库的 **数据增加、删除、相似性搜索**，以及 **MMR 最大边际相关性搜索、混合搜索**。    
> 核心提醒：**LangChain 只做接口封装，具体能力是否生效，取决于底层向量数据库是否支持。**


---

## 2. 本节核心结论

1. **LangChain 统一封装向量库接口**：增、删、查。

1. 具体搜索能力由底层向量库决定：
	- 是否支持元数据过滤？
		- 是否支持评分搜索？
		- 是否支持 MMR？
		- 是否支持混合搜索？
	
1. `similarity_search` 基本都支持，但精度通常最低。

1. 高级检索方式不是所有向量库都支持，**底层不支持时，调用参数可能无效**。
	
---

## 3. 基础操作：增、删、查

### 3.1 初始化嵌入模型与内存向量库


演示中使用：


- 国产嵌入模型：**BGE-M3**

- 内存向量库：**InMemoryVectorStore**

- 原理：向量暂存内存，使用字典和 NumPy 计算余弦相似度。
	
```python
# 伪代码示意
embeddings = BGE_M3Embeddings()
vectorstore = InMemoryVectorStore(embedding=embeddings)
```

---

### 3.2 增加文档


使用统一方法：`add_documents`


```python
ids = vectorstore.add_documents([doc1, doc2])
```


返回结果中可以看到向量索引，例如两条文档对应 `document1`、`document2`。


---

### 3.3 增加时指定 ID


便于后续管理、删除、更新。


```python
vectorstore.add_documents(
    documents=[doc1, doc2],
    ids=["doc1", "doc2"]
)
```


添加后：



| 文档   | ID     |
| ---- | ------ |
| 文档 1 | `doc1` |
| 文档 2 | `doc2` |


---

### 3.4 删除文档


使用 `delete`，传入 ID 即可。


```python
vectorstore.delete(ids=["doc1"])
```


> 说明：删除第一条文档，即删除 ID 为 `doc1` 的向量。


---

### 3.5 相似性搜索


最基础方式：`similarity_search`


```python
vectorstore.similarity_search("遛狗", k=1)
```


示例结果：


- 查询：`遛狗`

- 最匹配：`小区遛狗大爷今日播报`
	
---

### 3.6 按向量搜索


先查询向量化，再按向量搜索：


```python
query_vector = embeddings.embed_query("遛狗")
vectorstore.similarity_search_by_vector(query_vector, k=1)
```


流程：


```plaintext
查询文本 → 向量化 → 用向量找向量 → 返回最匹配文档
```


特点：通常比直接文本搜索更精准。


---

## 4. 元数据过滤与评分搜索：以 Pinecone 为例

### 4.1 Pinecone 初始化流程


Pinecone 是闭源商业云服务，需要：


1. 注册账号

1. 获取 API Key

1. 安装依赖

1. 初始化客户端

1. 创建索引 `create_index`

1. 接入嵌入模型
	
注意：



> **嵌入模型维度必须与向量数据库索引维度一致。**



示例中：


- Pinecone 支持维度：**3072**

- 嵌入模型：**OpenAI text-embedding-3-large**

- 使用云端模式，如 AWS Cloud
	
---

### 4.2 添加与删除


仍然使用 LangChain 统一方法：


```python
vectorstore.add_documents(docs)
vectorstore.delete(ids=[...])
```


添加一组文档后，可看到索引中有 10 个文档。


---

### 4.3 元数据过滤搜索


Pinecone 的 `similarity_search` 支持 `filter`：


```python
vectorstore.similarity_search(
    "看电影",
    k=2,
    filter={"source": "twitter"}
)
```


含义：


- 只在 `source = twitter` 的文档中搜索。

- `source = news` 的文档会被直接过滤掉。
	
如果 `k=1`，则返回过滤后最相关的一条。


---

### 4.4 带评分搜索


使用：`similarity_search_with_score`


```python
results = vectorstore.similarity_search_with_score(
    "明天热吗",
    k=1
)
```


返回结果包含：


- 最相关文档

- 相关性分数 `score`
	
示例：


- 查询：`明天热吗`

- 最相关：`明天天气预报`

- 分数：**0.468**
	
说明：



> 分数范围通常为 **0~1**，越接近 1，相关度越高。


---

## 5. 高级用法一：MMR 最大边际相关性搜索

### 5.1 什么是 MMR？


MMR：**Maximal Marginal Relevance，最大边际相关性**。



目标：


- 不只找“最相似”的结果；

- 还兼顾结果之间的**多样性**；

- 避免返回大量重复或高度相似的内容。
	
### 5.2 使用方式

```python
vectorstore.max_marginal_relevance_search(
    "新手机",
    k=3,
    lambda_mult=0.1,
    filter={"source": "website"}
)
```


关键参数：



| 参数            | 含义        |
| ------------- | --------- |
| `query`       | 查询文本      |
| `k`           | 返回数量      |
| `lambda_mult` | 相关性与多样性权衡 |
| `filter`      | 元数据过滤条件   |



`lambda_mult` 理解：


- 越低：越强调多样性

- 越高：越强调相关性
	
示例：


- `lambda_mult=0.1`：放得较宽，返回更多样结果

- `lambda_mult=0.8`：更强调相关性，结果更聚焦
	
示例结果：


- 查询：`新手机`

- 返回：`新发布的小米14，什么时候直播买`
	
> 注意：**不是所有向量数据库都支持 MMR。**


---

## 6. 高级用法二：混合搜索 Hybrid Search

### 6.1 什么是混合搜索？


混合搜索 = **词法搜索 + 向量搜索**。



典型流程：


1. 先用关键词 / 词法搜索过滤，如 **BM25**

1. 再用向量检索进行语义匹配

1. 综合返回结果
	
### 6.2 Pinecone 混合搜索示例


使用：


```python
PineconeHybridSearchRetriever
```


初始化内容：


- Pinecone 索引

- OpenAI Embedding

- BM25 词法解析器

- 检索器 Retriever
	
示意：


```python
retriever = PineconeHybridSearchRetriever(
    embeddings=embeddings,
    sparse_encoder=BM25Encoder(),
    index=index
)
```


检索：


```python
retriever.invoke("foo")
```


示例结果：


- 返回：`foo`

- 得分：**0.7**

- 相关性较高
	
说明：



> 混合搜索先用关键词过滤文档，再用向量机制匹配，适合复杂文档检索。



但同样注意：



> **不是所有向量数据库都支持混合搜索。底层不支持，调用无效。**


---

## 7. 关键注意事项


| 事项              | 说明                           |
| --------------- | ---------------------------- |
| LangChain 只封装接口 | 方法能不能生效，看底层向量库               |
| 基础搜索            | `similarity_search` 基本都支持    |
| 基础搜索精度          | 通常最低，复杂文档差异明显                |
| 元数据过滤           | 如 Pinecone 支持，InMemory 可能不支持 |
| 评分搜索            | 部分向量库支持                      |
| MMR             | 并非所有向量库支持                    |
| 混合搜索            | 更高级，支持的产品更少                  |
| 维度一致性           | 嵌入模型维度必须等于索引维度               |
| ID 管理           | 添加文档时可指定 ID，便于删除和管理          |


---

## 8. 一句话总结


LangChain 中向量库使用路径：


```plaintext
初始化嵌入模型
→ 初始化向量库
→ add_documents 增加
→ delete 删除
→ similarity_search 相似搜索
→ filter / score 过滤评分
→ MMR 多样性检索
→ Hybrid Search 混合检索
```


核心口诀：



> **增删查是基础，过滤评分看底层，MMR 和混合搜索不是所有库都支持。**


---
