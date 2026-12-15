---
title: 6
date: 2026-10-11
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/RAG/吴恩达 RAG
tag:
  - feishu
---


> 核心：在本地向量库（Chroma 持久化）基础上，结合本地向量模型与大模型，完成一次完整的 RAG 检索问答流程。


---

## 一、整体流程

```plaintext
加载本地向量数据（.npy）
→ 连接 Chroma 持久化数据库
→ 加载本地向量模型
→ 用户提问
→ 向量化查询
→ 在 Chroma 中相似度检索
→ 获取 Top 相关文本
→ 拼接提示词
→ 调用大模型
→ 返回回答
```

---

## 二、代码结构解析

### 1. 加载本地向量与数据库

```python
# 加载之前保存的向量数据
instruction_embeddings = np.load("instruction_embedding.npy")

# 连接 Chroma 持久化客户端
client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_collection(name="demo")

# 查看记录数
print(collection.count())
```

- `instruction_embeddings`：本地知识库向量索引。

- `PersistentClient`：加载持久化到本地的 Chroma 数据。

- `collection.count()`：输出向量库中的记录数，示例为 1000 条。
	
### 2. 加载本地向量模型

```python
model = SentenceTransformer("本地向量模型路径或名称")
```

- 用于将用户查询转换为向量。

- 与之前生成知识库向量时使用的模型保持一致。
	
### 3. 检索响应与提示词模板

```python
# 检索响应函数
def retrieval_response(query):
    query_embedding = model.encode([query])
    results = collection.query(query_embeddings=query_embedding, n_results=5)
    return results["documents"][0]

# 提示词模板
prompt_template = """
你是一个问题机器人，你的任务是根据下述已知信息回答用户问题。
已知信息：{info}
用户问题：{query}
请用中文回答。
"""
```

- `retrieval_response`：将用户问题向量化，在 Chroma 中检索最相似的 Top N 文本。

- `prompt_template`：把检索到的信息与用户问题拼接后交给大模型。
	
### 4. 大模型调用

```python
def get_completion(prompt):
    response = client.chat.completions.create(
        model="gpt-4o",  # 可替换为其他模型
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content
```

- 示例使用 `gpt-4o`，可自行替换为其他大模型。

- 将拼接好的提示词传入，获取模型回答。
	
### 5. RAG 主流程

```python
def rag_bot(query):
    # 1. 检索相关文本
    context = retrieval_response(query)
    # 2. 构建提示词
    prompt = prompt_template.format(info=context, query=query)
    # 3. 打印提示词（调试用）
    print(prompt)
    # 4. 调用大模型
    answer = get_completion(prompt)
    return answer
```

---

## 三、运行示例

### 示例 1


**用户问题**：手臂上有小红点，想要去除。



**检索到的已知信息**：



> 避免摩擦或刺激皮肤，保持皮肤清洁，涂抹舒缓皮肤的乳液，避免暴露在过度干燥或过度潮湿的环境中。



**大模型回答**：



> 很抱歉，我无法回答您的问题。（因已知信息不包含直接去除方法）


### 示例 2


**用户问题**：全身没劲，没有精神，吃不下饭怎么办？



**大模型回答**：



> 根据已知信息，这些症状可能与多种问题有关，比如压力、焦虑、消化问题或其他健康问题。建议可以尝试以下方法缓解：喝足够的水……（后续为具体建议）


---

## 四、关键点总结


| 关键点    | 说明                                |
| ------ | --------------------------------- |
| 向量数据加载 | 从 `.npy` 文件加载本地知识库向量              |
| 向量数据库  | Chroma 持久化客户端，加载本地 `chroma_db`    |
| 向量模型   | 本地 `SentenceTransformer`，与建库时一致   |
| 检索方式   | 用户问题向量化 → Chroma 相似度检索 → Top N 文本 |
| 提示词模板  | 已知信息 + 用户问题，约束大模型回答               |
| 大模型调用  | 可替换为任意 LLM，示例为 `gpt-4o`           |
| 完整流程   | 检索 → 拼接 → 生成 → 回答                 |
| 注意事项   | 企业应用中需读取全部知识库数据，耗时会更长             |


---

## 五、一句话总结


**本地向量库 + 本地向量模型 + 大模型 = 完整的离线 RAG 问答链路：加载向量 → 检索 → 拼接提示词 → 调用 LLM → 返回回答。**
