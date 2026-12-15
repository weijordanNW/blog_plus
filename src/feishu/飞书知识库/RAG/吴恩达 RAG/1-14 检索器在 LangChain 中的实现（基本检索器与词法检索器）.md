---
title: 14
date: 2026-10-10
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/RAG/吴恩达 RAG
tag:
  - feishu
---

![image](https://img.weijordan.cn/feishu/GISvb07fVoL9wRxfTQPc0a3pn7c.png)

# 1-14 检索器在 LangChain 中的实现（基本检索器与词法检索器）
> 核心：LangChain 中 Retriever 有多种实现方式，最基础的是 `vectorstore.as_retriever()`；此外还有文档检索器、外部搜索检索器、词法检索器、混合检索器等。


---

## 1. LangChain 中 Retriever 的实现分类


LangChain 中的检索器大致可以分为以下几类：



| 类型           | 说明                                 | 示例                                                                        |
| ------------ | ---------------------------------- | ------------------------------------------------------------------------- |
| 基本检索器        | 任何向量数据库都可通过 `as_retriever()` 转为检索器 | FAISS、Chroma、Pinecone                                                     |
| 文档检索器        | LangChain 封装好的、以 `Retriever` 结尾的组件 | Amazon Knowledge Base Retriever、Azure、Elasticsearch、Milvus 混合搜索 Retriever |
| 外部检索         | 从外部搜索引擎获取文档，不依赖本地向量库               | Tavily                                                                    |
| 基于索引 / 关系数据库 | 在 Redis、MySQL 等之上构建检索器             | Redis Retriever、MySQL Retriever                                           |
| 基于词法搜索       | 使用关键词匹配、BM25 等算法                   | BM25Retriever                                                             |
| 基于向量数据库      | 使用向量相似度搜索                          | FAISS、Chroma                                                              |
| 混合构建         | 词法搜索 + 向量搜索结合                      | Hybrid Search Retriever                                                   |



> 特点：有的支持自托管 / 自部署，绝大部分支持云服务调用。


---

## 2. 基本检索器：`as_retriever`


任何向量数据库都可以通过最简单的方式转为检索器：


```python
retriever = vectorstore.as_retriever()
```


转换后：


- 变成标准的 **Runnable** 对象；

- 支持 `invoke`、`stream` 等标准调用方式；

- 默认使用向量数据库自身的向量搜索算法。
	
### 常用参数

```python
retriever = vectorstore.as_retriever(
    search_type="mmr",          # 搜索类型：similarity、mmr 等
    search_kwargs={
        "k": 4,                 # 返回条数
        "score_threshold": 0.5  # 评分阈值（部分向量库支持）
    }
)
```


| 参数                | 说明             |
| ----------------- | -------------- |
| `search_type`     | 搜索类型，如相似搜索、MMR |
| `k`               | 返回文档数量         |
| `score_threshold` | 评分过滤阈值         |
| 其他                | 是否使用评分机制等      |


---

## 3. 文档检索器


LangChain 封装了很多以 `Retriever` 结尾的组件，可直接对文档进行检索，例如：


- Amazon Knowledge Base Retriever

- Microsoft Azure 相关 Retriever

- Elasticsearch Retriever

- Milvus 混合搜索 Retriever
	
这些组件通常基于云服务或特定数据库封装，使用方式与标准 Retriever 一致。


---

## 4. 外部检索：以 Tavily 为例


Tavily 是面向 AI 的搜索引擎，不需要本地向量数据库。



流程：


```plaintext
用户问题 → Tavily 搜索 → Retriever 转换 → 返回相关文档
```


特点：


- 不需要建库、向量化等步骤；

- 直接从网上搜索并转换为 LangChain 文档。
	
---

## 5. 代码示例一：基本检索器（FAISS + `as_retriever`）

### 步骤

1. 定义向量数据库，这里使用 **FAISS**。

1. 载入文本文件。

1. 对文本进行切割。

1. 转为 `Document` 对象。

1. 使用 Embedding 向量化并载入 FAISS。

1. 通过 `as_retriever()` 转为检索器。

1. 使用 `invoke` 检索。
	
### 示意代码

```python
# 1. 载入并切割文档
docs = load_and_split("deepseek.txt")

# 2. 向量化并存入 FAISS
vectorstore = FAISS.from_documents(docs, embeddings)

# 3. 转为检索器
retriever = vectorstore.as_retriever()

# 4. 检索
results = retriever.invoke("DeepSeek 是什么")
print(results)
```


> 说明：`as_retriever()` 后，检索器就是标准 Runnable，可直接 `invoke`。


---

## 6. 代码示例二：BM25 词法检索器

### 6.1 BM25 是什么？


BM25（Okapi BM25）是信息检索系统中用于估计文档与查询相关性的排名函数。



特点：


- 基于关键词匹配；

- 返回结果按相关性从高到低排序；

- 适合词语级别的精确检索。
	
### 6.2 使用 BM25Retriever


安装依赖后，可直接使用 LangChain 封装的 `BM25Retriever`：


```python
from langchain_community.retrievers import BM25Retriever

# 准备文档
docs = [Document(page_content="..."), ...]

# 创建检索器
retriever = BM25Retriever.from_documents(docs)

# 检索
results = retriever.invoke("foo")
```


结果：


- 返回一个排序列表；

- 第一条最相关，后续相关性逐渐降低；

- 属于精准匹配的排名机制。
	
---

## 7. BM25 + NLTK 分词增强


可以使用 NLTK 预处理器增强词语级别检索效果。


### 步骤

1. 引入 NLTK；

1. 下载分词器，如 `punkt`；

1. 使用 `word_tokenize` 等分词器；

1. 创建 `BM25Retriever`；

1. 检索时传入查询。
	
### 示意代码

```python
import nltk
from nltk.tokenize import word_tokenize
from langchain_community.retrievers import BM25Retriever

nltk.download("punkt")

retriever = BM25Retriever.from_documents(
    docs,
    preprocess_func=word_tokenize
)

results = retriever.invoke("bar")
```


结果：


- 返回与 `bar` 最相关的两条文档；

- 词法引擎在词语级别检索效果较强。
	
---

## 8. 混合使用建议


实际应用中，常常将：


- **词法检索**（如 BM25）

- **向量检索**（如 FAISS、Chroma）
	
结合起来使用，即 **混合搜索**。



优点：


- 词法检索保证关键词精确匹配；

- 向量检索保证语义相似匹配；

- 两者结合通常效果更好。
	
---

## 9. 关键点总结


| 关键点           | 说明                                  |
| ------------- | ----------------------------------- |
| 基本检索器         | `vectorstore.as_retriever()`        |
| 默认搜索          | 使用向量库自身的向量搜索                        |
| 标准调用          | `invoke`、`stream`                   |
| 常见参数          | `search_type`、`k`、`score_threshold` |
| BM25          | 词法检索排名函数                            |
| BM25Retriever | LangChain 封装的词法检索器                  |
| NLTK 增强       | 使用分词器提升词语级检索效果                      |
| 混合搜索          | 词法 + 向量，效果通常更好                      |
| 核心目标          | 找到与用户输入最匹配的文档                       |


---

## 10. 一句话总结


**LangChain 中 Retriever 可通过 **`**as_retriever()**`** 从任意向量库快速构建；BM25 提供词法检索能力；NLTK 可增强分词；实际应用中常将词法检索与向量检索混合使用，以获得更好的召回效果。**
