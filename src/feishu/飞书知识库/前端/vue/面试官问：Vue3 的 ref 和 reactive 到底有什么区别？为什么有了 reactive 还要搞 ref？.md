---
title: 面试官问：Vue3 的 ref 和 reactive 到底有什么区别？为什么有了 reactive 还要搞 ref？
date: 2026-10-21
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/前端/vue
tag:
  - feishu
---
[Vue_3_ref_与_reactive_的区别与选型.html](</feishu-files/飞书知识库/前端/vue/面试官问：Vue3 的 ref 和 reactive 到底有什么区别？为什么有了 reactive 还要搞 ref？/Vue_3_ref_与_reactive_的区别与选型.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%89%8D%E7%AB%AF/vue/%E9%9D%A2%E8%AF%95%E5%AE%98%E9%97%AE%EF%BC%9AVue3%20%E7%9A%84%20ref%20%E5%92%8C%20reactive%20%E5%88%B0%E5%BA%95%E6%9C%89%E4%BB%80%E4%B9%88%E5%8C%BA%E5%88%AB%EF%BC%9F%E4%B8%BA%E4%BB%80%E4%B9%88%E6%9C%89%E4%BA%86%20reactive%20%E8%BF%98%E8%A6%81%E6%90%9E%20ref%EF%BC%9F/Vue_3_ref_%E4%B8%8E_reactive_%E7%9A%84%E5%8C%BA%E5%88%AB%E4%B8%8E%E9%80%89%E5%9E%8B.html" style="width:100%;height:80vh;border:0" title="Vue_3_ref_与_reactive_的区别与选型.html"></iframe>

![image](https://img.weijordan.cn/feishu/WyKRbpepYoxRmwx6IYHcfq59nbg.png)


> 今天面了个 3 年前端简历，写着“精通 Vue3 响应式原理，源码刷过两遍”。  
>   
> 我先问：Vue3 的响应式和 Vue2 最大的区别是什么？  
>   
> 他脱口而出：Vue2 用 `Object.defineProperty`，Vue3 用 `Proxy`，能监听数组下标、新增删除属性，没有拦截死角，性能还好。  
>   
> 我点点头，直接问了个灵魂问题：  
>   
> **那 Proxy 既然能劫持对象的所有操作，为什么 Vue3 还要专门搞个 ref，天天让大家写 **`**.value**`** 多麻烦？**


---

## 一、面试现场：连环追问，直接沉默


他愣了一下，想了半天说：



> “因为 Proxy 只能代理对象，ref 用来包数字字符串这种基本类型。”



我继续追问：


1. 那为什么 ref 也能包对象呢？

1. 包对象的时候，内部为什么还要自动转成 reactive？

1. 那我直接全用 reactive 不行吗？

1. 为什么 reactive 对象解构出来就没响应式了，ref 解构就不会？

1. 为什么模板里用 ref 不用写 `.value`，script 里就必须写？
	
他越答越乱，最后直接沉默了。



面试到这我就明白了：



> **又是一个只会背 API 的。**  
>   
> 天天写 Vue3 骂 Vue3 设计反人类，根本没搞懂 ref 和 reactive 各自存在的理由，连怎么选都说不明白。


---

## 二、为什么这题能直接筛出“假的 Vue3 选手”？


因为它考的不是你 API 怎么用，而是：



> **你懂不懂组合式 API 的设计逻辑。**



别以为 ref 就是补 Proxy 漏洞的凑数产物。



它存在的原因有四层，一层比一层深。


---

## 三、第一层：Proxy 根本劫持不了基本类型


很多人吹 Proxy 无所不能，但你别忘了：



> **Proxy 是专门给对象用的。**



JS 里的数字、字符串、布尔值，这些基本类型是**按值传递**的，不是对象。



你给一个数字套 Proxy，根本没地方挂拦截逻辑。



所以必须有个容器，把基本类型包成一个对象。



> **这就是 ref 最朴素的作用。**



它本质就是个带 `value` 属性的小对象，靠 get/set `value` 的时候触发依赖收集和更新。



但这只是最表面的原因，远不是全部。


---

## 四、第二层：ref 解决了 reactive 天生的两个致命缺陷


很多人说：“基本类型用 ref，对象用 reactive 不就行了？为什么 ref 还要支持传对象？”



因为 reactive 从设计上就有两个绕不开的坑。


### 坑一：响应式随便丢

```javascript
const state = reactive({ name: '张三' })
const { name } = state
// name 直接没响应式了
```


你把 reactive 对象：


- 解构出来；

- 赋值给别的变量；

- 当参数传进函数。
	
> 引用一换，响应式直接断了。



我见过太多人写 hooks 返回 reactive，别人一解构拿了个死值，找 Bug 找一下午。


### 坑二：不能整体替换

```javascript
let user = reactive({ name: '张三' })
user = { name: '李四' }
// 之前所有绑定这个的地方全部失效
```


因为你把整个 Proxy 对象给换了。


### ref 就没这问题


> 它永远是那个 ref 对象。  
>   
> 不管你是解构、传参，还是替换整个 `.value`，只要你访问 `.value`，响应式就一直在。


---

## 五、第三层：模板里不用写 `.value`，是编译器给你打的工


很多人抬杠说：



> “ref 明明可以不用 `.value`，模板里写 `count` 直接就能用，那为什么 script 里非要写？”



这根本不是 ref 本身的特性。



> **是 Vue 编译器偷偷给你干活了。**



编译模板的时候，自动把顶层的 ref 给你加上 `.value`。



而且这个自动解包是有坑的：



> 它**只给顶层的 ref 解**。



你要是写：


```javascript
const state = { count: ref(0) }
```


模板里直接写 `state.count`，拿到的就是个 ref 对象，不会自动更新。



多少人踩过这个坑。


---

## 六、第四层：ref 才是 Vue3 响应式的最小原子


很多人觉得 ref 是妥协的产物，搞反了。



> **Vue3 的响应式系统里，ref 才是基础，reactive 反而是高层封装。**



你用 reactive 包对象的时候，内部访问到属性是 ref，会自动帮你解 `.value`。



而且 ref 的灵活性，reactive 根本比不了：



| 能力             | 说明                              |
| -------------- | ------------------------------- |
| **shallowRef** | 只跟踪 `.value` 的替换，不做深层响应式，性能直接拉满 |
| **customRef**  | 自己定制依赖收集和触发逻辑，做防抖缓存特别方便         |


---

## 七、到底怎么选？记住三条就够了


| 场景            | 选择         | 原因                          |
| ------------- | ---------- | --------------------------- |
| **基本类型**      | `ref`      | 数字、字符串、布尔，没得选               |
| **结构固定的复杂对象** | `reactive` | 比如表单数据、一组固定状态，不会整体替换，不会解构丢失 |
| **抽离组合式函数**   | 返回 `ref`   | 永远不会出错，别人拿去解构也不会丢响应式        |



> reactive 你返回出去，别人一解构就出事了。


---

## 八、这道题到底考什么？


> 它考的不是你背不背得出 Proxy 的缺点。  
>   
> 而是**你有没有真的在项目里踩过坑**。



| 水平        | 表现                                                        |
| --------- | --------------------------------------------------------- |
| **普通开发**  | 天天骂 Vue3 反人类，要么全用 reactive 到处丢响应式，要么全用 ref 写一堆冗余 `.value` |
| **高级工程师** | 知道什么时候该用什么，能写出别人拿去解构也不会出问题的 hooks                         |



> 这才是真的把 Vue3 用明白了。


---

## 附：一页纸速记

```plaintext
为什么有 reactive 还要 ref：四层原因

第一层：Proxy 劫持不了基本类型
Proxy 只给对象用
数字字符串布尔按值传递，没地方挂拦截
ref 是最朴素的容器，带 value 的小对象

第二层：ref 解决 reactive 两个致命缺陷
解构/传参/赋值给别的变量 → 响应式丢失
不能整体替换，换了 Proxy 对象就断
ref 永远稳定，访问 .value 响应式一直在

第三层：模板不写 .value 是编译器干的
编译器自动给顶层 ref 加 .value
只解顶层，嵌套对象里的 ref 不会自动解

第四层：ref 才是响应式最小原子
ref 是基础，reactive 是高层封装
shallowRef 只跟踪 value 替换，性能拉满
customRef 自定义依赖收集和触发

怎么选：
基本类型 → ref
结构固定的复杂对象 → reactive
抽离组合式函数 → 返回 ref，解构不丢
```

---

## 附：30 秒面试回答模板


> Vue3 有了 reactive 还要 ref，有四层原因。    
> 第一，Proxy 只能代理对象，数字、字符串、布尔这些基本类型劫持不了，ref 就是包基本类型的容器，靠 `.value` 的 get/set 做依赖收集。    
> 第二，reactive 有两个致命缺陷：解构、传参、赋值给别的变量会丢响应式；也不能整体替换，换了 Proxy 对象绑定就断。ref 永远稳定，访问 `.value` 响应式一直在。    
> 第三，模板里不用写 `.value` 不是 ref 的特性，是编译器自动给顶层 ref 加上的，而且只解顶层，嵌套里的 ref 不会自动解。    
> 第四，ref 才是 Vue3 响应式的最小原子，reactive 是高层封装。ref 还有 shallowRef、customRef 这些灵活能力。    
> 选型上：基本类型用 ref；结构固定、不整体替换、不解构的复杂对象用 reactive；抽离组合式函数返回 ref，别人解构也不会丢响应式。


---

## 附：追问应对


**追问：为什么 reactive 解构会丢响应式，ref 不会？**



> reactive 返回的是 Proxy 对象，解构出来的是属性值，脱离了 Proxy 的 get 拦截；ref 解构出来还是 ref 对象本身，访问 `.value` 仍然走 get 拦截。



**追问：模板里 ref 为什么不用 **`**.value**`**？**



> 编译器在编译模板时自动给顶层 ref 加 `.value`，这是编译期行为，不是运行时特性。嵌套对象里的 ref 不会自动解包。



**追问：什么时候用 shallowRef？**



> 只需要跟踪 `.value` 整体替换、不需要深层响应式的时候，比如大对象、第三方实例，用 shallowRef 性能更好。


