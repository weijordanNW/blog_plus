---
title: 21
date: 2026-10-11
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/RAG/吴恩达 RAG
tag:
  - feishu
---
![image](https://img.weijordan.cn/feishu/L4OrbhZCTo6vCbxEkGWcMynmnqh.png)


> 核心：结合前面所学的 RAG 知识，动手实现一个文档对话助手 **ChatDoc**，支持加载 PDF / Word / Excel，切分文档，向量化存储，并通过多种检索调优方式实现与文档的自然对话。


---

## 一、项目目标


实现一个文档检索小助手 **ChatDoc**，具备以下功能：



| 功能   | 说明                                       |
| ---- | ---------------------------------------- |
| 加载文档 | 支持 PDF、Word、Excel 格式                     |
| 文档切分 | 对文档进行适当切分                                |
| 向量化  | 使用国产嵌入模型 BGE-M3                          |
| 向量存储 | 使用 Chroma 作为向量数据库                        |
| 智能检索 | 实现与文档的对话，即 Chat with PDF / Chat with Doc |


---

## 二、环境准备


| 项目        | 说明              |
| --------- | --------------- |
| 系统        | Mac             |
| Python    | 3.10 / 3.103    |
| LangChain | 0.32 最新版本       |
| 嵌入模型      | BGE-M3（国产）      |
| LLM       | DeepSeek V3（国产） |
| 向量数据库     | Chroma          |


---

## 三、核心实现步骤

### 1. 构造各类文档加载器

#### 1.1 Word 文档


使用 `Docx2txtLoader`：


```python
from langchain_community.document_loaders import Docx2txtLoader

loader = Docx2txtLoader("example.docx")
docs = loader.load()
```

#### 1.2 PDF 文档


使用 `PyPDFLoader`：


```python
from langchain_community.document_loaders import PyPDFLoader

loader = PyPDFLoader("example.pdf")
docs = loader.load()
```

#### 1.3 Excel 文档


使用 `openpyxl` 相关加载器：


```python
from langchain_community.document_loaders import UnstructuredExcelLoader

loader = UnstructuredExcelLoader("example.xlsx")
docs = loader.load()
```

### 2. 整合加载器：`get_file` 函数


在 `ChatDoc` 类中实现 `get_file` 函数，根据文件后缀名选择对应加载器：


```python
def get_file(self, file_path):
    if file_path.endswith(".docx"):
        loader = Docx2txtLoader(file_path)
    elif file_path.endswith(".pdf"):
        loader = PyPDFLoader(file_path)
    elif file_path.endswith(".xlsx"):
        loader = UnstructuredExcelLoader(file_path)
    else:
        raise ValueError("不支持的文件格式")
    return loader.load()
```

### 3. 文本切分


使用 `RecursiveCharacterTextSplitter` 进行切分：


```python
from langchain.text_splitter import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50
)
chunks = splitter.split_documents(docs)
```

### 4. 向量化与存储


使用 Chroma + BGE-M3：


```python
from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceBgeEmbeddings

embeddings = HuggingFaceBgeEmbeddings(model_name="BAAI/bge-m3")

vectorstore = Chroma.from_documents(
    documents=chunks,
    embedding=embeddings,
    collection_name="chatdoc"
)
```


封装为 `embedding_and_vector_db` 函数，返回 Chroma 向量库。


### 5. 基础检索器


使用 `as_retriever()` 将向量库转为检索器：


```python
retriever = vectorstore.as_retriever()
results = retriever.invoke("这家公司叫什么名字")
```


**效果**：返回 4 个文档，但结果不够精准。


---

## 四、检索调优对比

### 1. 查询重写：MultiQueryRetriever


使用 `MultiQueryRetriever` 对原始问题进行改写：


```python
from langchain.retrievers.multi_query import MultiQueryRetriever

retriever = MultiQueryRetriever.from_llm(
    retriever=vectorstore.as_retriever(),
    llm=llm
)
```


**效果**：


- 原始问题：`公司名称是什么`

- 改写后：
	- 这家企业的正式名称是什么？
		- 该公司的注册名称是什么？
		- 请问这家公司的全称是什么？
	
- 最终答案：`公司名称宏图科技发展……`
	
**结论**：比默认检索精准很多。


### 2. 上下文压缩：LLMChainExtractor


使用 `ContextualCompressionRetriever` + `LLMChainExtractor`：


```python
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import LLMChainExtractor

compressor = LLMChainExtractor.from_llm(llm)
compression_retriever = ContextualCompressionRetriever(
    base_compressor=compressor,
    base_retriever=vectorstore.as_retriever()
)
```


**效果**：


- 第一条直接返回：`宏图科技发展公司`

- 找得非常准。
	
### 3. MMR 最大边际相关性


在 `as_retriever` 中修改 `search_type`：


```python
retriever = vectorstore.as_retriever(
    search_type="mmr",
    search_kwargs={"k": 4}
)
```

### 4. 相似性打分过滤


使用 `similarity_score_threshold`：


```python
retriever = vectorstore.as_retriever(
    search_type="similarity_score_threshold",
    search_kwargs={"score_threshold": 0.2, "k": 1}
)
```


**效果**：


- `0.8` 阈值过高 → 无结果

- `0.2` 阈值 → 返回一条精准结果：`公司基本信息名称`
	
### 5. 调优方式对比总结


| 调优方式                     | 效果        | 适用场景      |
| ------------------------ | --------- | --------- |
| 默认检索                     | 结果不够精准    | 简单场景      |
| 查询重写（MultiQuery）         | 精准度显著提升   | 问题模糊、多轮对话 |
| 上下文压缩（LLMChainExtractor） | 最精准，直接命中  | 文档结构清晰    |
| MMR                      | 兼顾多样性与相关性 | 避免重复结果    |
| 相似性打分                    | 精确过滤      | 需要分数阈值控制  |



> 结论：**多种方法都能得到答案，但哪种适合，需要结合实际应用情况判断。**


---

## 五、封装为对话链

### 1. 初始化提示词

```python
prompt = ChatPromptTemplate.from_template("""
你是一个处理文档的秘书。
根据以下上下文回答问题：
{context}

问题：{question}
""")
```

### 2. 实现 `chat_with_doc` 函数

```python
def chat_with_doc(self, question):
    # 获取最相关上下文
    docs = self.ask_and_find(question)
    context = "\n".join([doc.page_content for doc in docs])
    
    # 传入提示词
    chain = prompt | llm | StrOutputParser()
    
    # 流式输出
    for chunk in chain.stream({"context": context, "question": question}):
        yield chunk
```

### 3. 运行效果


问题：



> 公司注册地址是哪？



流式输出结果：



> 公司的注册地址是江苏……（精准匹配）



**结论**：封装成对话链后，对话效果非常好，能精准匹配文档内容。


---

## 六、项目总结


| 关键点  | 说明                                                 |
| ---- | -------------------------------------------------- |
| 支持格式 | Word、PDF、Excel                                     |
| 加载器  | Docx2txtLoader、PyPDFLoader、UnstructuredExcelLoader |
| 切分   | RecursiveCharacterTextSplitter                     |
| 向量化  | BGE-M3                                             |
| 向量库  | Chroma                                             |
| 检索优化 | 查询重写、上下文压缩、MMR、相似性打分                               |
| 对话封装 | ChatPromptTemplate + LLM + StrOutputParser         |
| 输出方式 | 流式输出                                               |



**核心思想**：



> ChatDoc 是一个完整的 RAG 小实战，把文档加载、切分、向量化、检索、调优、对话链整合在一起。    
> 开发完这个项目，对 RAG 的应用就有了完整的实践认知。源码会放在课程配套仓库，可自行下载修改体验。


