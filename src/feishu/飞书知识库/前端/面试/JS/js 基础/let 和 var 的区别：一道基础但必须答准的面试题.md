---
title: let 和 var 的区别：一道基础但必须答准的面试题
date: 2026-10-20
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/前端/面试/JS/js 基础
tag:
  - feishu
---
[let和var的区别【渡一教育】.html](</feishu-files/飞书知识库/前端/面试/JS/js 基础/let 和 var 的区别：一道基础但必须答准的面试题/let和var的区别【渡一教育】.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%89%8D%E7%AB%AF/%E9%9D%A2%E8%AF%95/JS/js%20%E5%9F%BA%E7%A1%80/let%20%E5%92%8C%20var%20%E7%9A%84%E5%8C%BA%E5%88%AB%EF%BC%9A%E4%B8%80%E9%81%93%E5%9F%BA%E7%A1%80%E4%BD%86%E5%BF%85%E9%A1%BB%E7%AD%94%E5%87%86%E7%9A%84%E9%9D%A2%E8%AF%95%E9%A2%98/let%E5%92%8Cvar%E7%9A%84%E5%8C%BA%E5%88%AB%E3%80%90%E6%B8%A1%E4%B8%80%E6%95%99%E8%82%B2%E3%80%91.html" style="width:100%;height:80vh;border:0" title="let和var的区别【渡一教育】.html"></iframe>

![image](https://img.weijordan.cn/feishu/FdYpby8UIooevfxcuEJcgs0Fn8b.png)


> 这是一道基础得不能再基础的面试题。  
>   
> 对于这种题，两个要求：**准确度**和**完整度**。  
>   
> 你不能说多，也不能说少。基础面试题出了问题，可能整个面试直接就没了。


---

## 一、全局污染


用 `var` 定义的变量，会跑到全局对象 `window` 里面去。



用 `let` 定义的变量，则不会污染全局。


### 一个小细节


虽然 `let` 没有污染全局，但它**仍然可以跨标签使用**。


```html
<script>
  let a = 1;
</script>
<script>
  console.log(a); // 1，没问题
</script>
```


> 这一点跟 `var` 完全一样，没有区别。


---

## 二、块级作用域


`var` 只有两个作用域：


- 全局作用域；

- 函数作用域。
	
严格来说还有很多，比如 `eval`、`with`、`catch`、模块作用域等，但一般来说就这两个。



`let` 多了一个：**块级作用域**。


```javascript
{
  let a = 1;
}
console.log(a); // 报错
```


> 这是 `let` 和 `var` 的核心区别之一。


---

## 三、暂时性死区（TDZ）


用 `let` 和 `const` 定义的变量，在声明之前不能访问。



> 它会陷入一个**暂时性死区**（Temporal Dead Zone）。



对比：


```javascript
console.log(a); // undefined，不报错
var a = 1;
```

```javascript
console.log(a); // 报错：Cannot access 'a' before initialization
let a = 1;
```

### 深入一层：执行上下文


无论用 `let` 还是 `var` 声明的变量，它们都会到达执行上下文。



那为什么 `let` 声明前不能用？



> 因为此时此刻它还在暂时性死区里，**一把锁给它锁住了，不让你用**。  
>   
> 只有到了声明那一行，才给它解锁，后面才能用。


---

## 四、关于“提升”的争议，面试时建议少提


很多资料会说：


- `var` 有提升；

- `let` / `const` 没有提升。
	
> **建议在笔面试时不要这么说，容易造成误解，显得不专业。**



为什么？



因为“提升”这个词本身**没有官方定义**，是民间一个感官上的说法。



官方的说法是：



| 声明方式                    | 行为                                 |
| ----------------------- | ---------------------------------- |
| **var**                 | 被提升了，提升后是第二种行为：声明前访问得到 `undefined` |
| **let / const / class** | 也被提升了，提升后是第三种行为：有暂时性死区，不能访问        |



所以有没有“提升”，取决于你怎么理解“提升”：


- 如果把提升理解为“变量有没有到达执行上下文”：**百分之百有提升**；

- 如果把提升理解为“声明之前能不能用”：**那它就没有提升**，因为声明前有暂时性死区。
	
> 总之，**有暂时性死区是板上钉钉的**。  
>   
> 学习知识，先不管学得深还是浅，先给我学对了、学准确了。


---

## 五、重复声明


用 `var` 定义的变量，**允许重复声明**：


```javascript
var a = 1;
var a = 2;
console.log(a); // 2，不报错
```


用 `let` 定义的变量，**不能重复声明**：


```javascript
let a = 1;
let a = 2; // 报错：Identifier 'a' has already been declared
```

### 关键细节：检查时机


这种重复声明的检查，是在**预编译的时候**完成的，也就是在生成执行上下文的时候。


```javascript
console.log(123);
let a = 1;
let a = 2;
```


> 这段代码连 `123` 都打印不出来。  
>   
> 因为代码还没运行，在预编译阶段就发现重复声明了，直接报语法错误。



不是运行到那儿才报错，而是**预编译时就完成检查了**。


---

## 六、const 和 let 的区别


把 `let` 和 `var` 的区别搞定后，`const` 和 `let` 的区别只有一个：



> `**const**`** 定义的东西不能更改。**



其他没有区别。


---

## 附：一页纸速记

```plaintext
let vs var：
1. 全局污染：var 挂到 window，let 不会；但 let 仍可跨标签使用
2. 作用域：var 只有全局/函数作用域，let 多一个块级作用域
3. 暂时性死区：let/const 声明前不能访问；var 声明前是 undefined
4. 重复声明：var 允许，let 不允许；检查在预编译阶段完成
5. 提升争议：少提“有没有提升”，说清“暂时性死区”即可
6. const vs let：唯一区别是 const 不能更改

关于提升：
var：提升后行为是声明前访问得到 undefined
let/const/class：提升后行为是有暂时性死区，不能访问
“提升”无官方定义，取决于你怎么理解
面试少提提升，说清 TDZ 最稳

重复声明：
var 允许重复声明
let 不允许，且在预编译阶段就报语法错误
```

---

## 附：面试回答模板


> let 和 var 主要有四点区别：    
> 第一，全局污染，var 会挂到 window 上，let 不会，但 let 仍然可以跨标签使用；    
> 第二，作用域，var 只有全局和函数作用域，let 多了块级作用域；    
> 第三，暂时性死区，let 在声明前不能访问，var 在声明前访问得到 undefined；    
> 第四，重复声明，var 允许，let 不允许，而且重复声明的检查是在预编译阶段完成的，不是运行到那一行才报错。    
> 至于“提升”，我一般不说 let 没有提升，因为提升没有官方定义，说清 let 有暂时性死区就够了。    
> const 和 let 的区别只有一个：const 定义的东西不能更改。


