---
title: localForage：让内容真正存在浏览器本地的技术
date: 2026-10-21
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/AI/拓展
tag:
  - feishu
---
[登录认证.html](</feishu-files/飞书知识库/AI/拓展/localForage：让内容真正存在浏览器本地的技术/登录认证.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/AI/%E6%8B%93%E5%B1%95/localForage%EF%BC%9A%E8%AE%A9%E5%86%85%E5%AE%B9%E7%9C%9F%E6%AD%A3%E5%AD%98%E5%9C%A8%E6%B5%8F%E8%A7%88%E5%99%A8%E6%9C%AC%E5%9C%B0%E7%9A%84%E6%8A%80%E6%9C%AF/%E7%99%BB%E5%BD%95%E8%AE%A4%E8%AF%81.html" style="width:100%;height:80vh;border:0" title="登录认证.html"></iframe>

![image](https://img.weijordan.cn/feishu/CnKebpfh9ooqLaxtSG3cMPcDnZc.png)


> 持久写入、对象整存、离线可读——对应的技术就是 **localForage**。


---

## 一、先纠正：不是“log forge”，是 localForage


**localForage** 是一个浏览器本地存储库，核心特点是：



| 能力       | 说明             |
| -------- | -------------- |
| **持久写入** | 刷新页面、关闭页面后内容还在 |
| **对象整存** | 可以直接存对象，字段不丢   |
| **离线可读** | 断网也能从本地读回来     |



它封装了 IndexedDB、WebSQL、localStorage 等底层存储，优先用 IndexedDB，不可用时自动降级。



> 所以你跟 AI 说“加个本地缓存”，它可能只给你一个保存提示；    
> 但你点名说“用 localForage 做本地持久化”，它才知道你要的是刷新、断网后内容还在的真缓存。


---

## 二、三个场景对比：假缓存 vs localForage


| 场景       | 假缓存              | localForage     |
| -------- | ---------------- | --------------- |
| **持久写入** | 点保存闪一下提示，一刷新内容全空 | 刷新后内容自动回来       |
| **对象整存** | 字段丢失，只剩半截字符串     | 姓名、地址、数量整存整取    |
| **离线可读** | 一断网列表空白          | 没网络也能从本地读到存过的内容 |



> 这就是“真的本地缓存”和“假的保存提示”的区别。


---

## 三、适用场景清单


| 场景              | 为什么适合 localForage          |
| --------------- | -------------------------- |
| **草稿自动保存**      | 用户写一半刷新、关页面、断网，内容不丢        |
| **购物车本地暂存**     | 未登录或断网时，购物车数据存本地，联网后再同步    |
| **离线笔记 / 离线表单** | 没有网络也能读写，恢复网络后提交           |
| **PWA 离线数据**    | 配合 Service Worker 做离线优先体验  |
| **大对象本地缓存**     | 比 localStorage 容量大，支持结构化对象 |


---

## 四、给 AI 的提示词模板


你可以直接这样写：



> 请用 **localForage** 实现本地草稿缓存，要求：    
> 1. 用户输入时自动保存到本地；  
>   
> 1. 刷新页面、关闭页面、断网后重新打开，内容能恢复；  
>   
> 1. 支持对象整存整取，不要只存字符串；  
>   
> 1. 提供清除缓存的方法；  
>   
> 1. 优先使用 IndexedDB，不可用时自动降级。  
> 


---

## 五、最小可用代码示例

```javascript
import localforage from 'localforage'

// 配置：优先 IndexedDB，自动降级
localforage.config({
  name: 'myApp',
  storeName: 'drafts',
  description: '本地草稿缓存'
})

// 存对象
await localforage.setItem('draft_001', {
  name: '张三',
  address: '上海市',
  count: 3
})

// 取对象
const draft = await localforage.getItem('draft_001')
console.log(draft.name, draft.address, draft.count)

// 删除
await localforage.removeItem('draft_001')

// 清空
await localforage.clear()
```

---

## 六、一页纸速记

```plaintext
localForage 是什么：
浏览器本地存储库，封装 IndexedDB / WebSQL / localStorage
优先 IndexedDB，不可用自动降级

三个核心能力：
1. 持久写入：刷新、关页面后内容还在
2. 对象整存：直接存对象，字段不丢
3. 离线可读：断网也能从本地读回来

假缓存 vs 真缓存：
假缓存：点保存闪提示，刷新全空，字段丢失，断网空白
localForage：刷新还在，对象整存整取，断网可读

适用场景：
草稿自动保存
购物车本地暂存
离线笔记 / 离线表单
PWA 离线数据
大对象本地缓存

给 AI 的提示词要点：
点名 localForage
自动保存
刷新/关闭/断网后恢复
对象整存整取
提供清除方法
优先 IndexedDB，自动降级

一句话：
localForage 才是让内容真正存在浏览器本地的技术
刷新还在、断网能读、对象不丢，才是真缓存
跟 AI 对话时点名 localForage，它才不会只给你一个假保存提示
```

---

## 七、30 秒面试回答模板


> localForage 是一个浏览器本地存储库，它封装了 IndexedDB、WebSQL 和 localStorage，优先使用 IndexedDB，不可用时自动降级。    
> 它解决三个问题：    
> 第一，持久写入，刷新页面、关闭页面后内容还在；    
> 第二，对象整存，可以直接存对象，字段不会丢；    
> 第三，离线可读，断网也能从本地读回来。    
> 和假缓存相比，假缓存只是点保存闪个提示，刷新就空了；localForage 是真持久化，适合草稿自动保存、购物车暂存、离线笔记、PWA 离线数据这些场景。    
> 实际使用时，我会跟 AI 点名用 localForage，要求自动保存、刷新/关闭/断网后恢复、对象整存整取、提供清除方法，并优先 IndexedDB、自动降级。    
> 一句话：localForage 才是让内容真正存在浏览器本地的技术，刷新还在、断网能读、对象不丢，才是真缓存。


---
