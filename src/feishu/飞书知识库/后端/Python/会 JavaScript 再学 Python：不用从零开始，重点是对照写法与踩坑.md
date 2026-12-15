---
title: 会 JavaScript 再学 Python：不用从零开始，重点是对照写法与踩坑
date: 2026-10-22
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/后端/Python
tag:
  - feishu
---
[JavaScript_转_Python_写法对照与常见陷阱.html](</feishu-files/飞书知识库/后端/Python/会 JavaScript 再学 Python：不用从零开始，重点是对照写法与踩坑/JavaScript_转_Python_写法对照与常见陷阱.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%90%8E%E7%AB%AF/Python/%E4%BC%9A%20JavaScript%20%E5%86%8D%E5%AD%A6%20Python%EF%BC%9A%E4%B8%8D%E7%94%A8%E4%BB%8E%E9%9B%B6%E5%BC%80%E5%A7%8B%EF%BC%8C%E9%87%8D%E7%82%B9%E6%98%AF%E5%AF%B9%E7%85%A7%E5%86%99%E6%B3%95%E4%B8%8E%E8%B8%A9%E5%9D%91/JavaScript_%E8%BD%AC_Python_%E5%86%99%E6%B3%95%E5%AF%B9%E7%85%A7%E4%B8%8E%E5%B8%B8%E8%A7%81%E9%99%B7%E9%98%B1.html" style="width:100%;height:80vh;border:0" title="JavaScript_转_Python_写法对照与常见陷阱.html"></iframe>

![image](https://img.weijordan.cn/feishu/D0vabLTSro1e1sxA6k4c0Zd9nbf.png)


> 大家好，我是 Steven。    
> 如果你已经会 JavaScript，学 Python 其实不用从零开始。大部分概念是一样的，变的主要是写法。    
>    
> 这期内容用 **Side by Side 对照**：上面是 JavaScript，下面是 Python，两边都是真正运行的结果。很多地方 JavaScript 会悄悄给你 `undefined` 或自动转换类型，Python 则会直接报错。下面会故意写错一次，看看真正的错误信息。    
>    
> _注：以下根据视频转写整理，已修正术语与转写错误。_


---

## 1. 变量与输出


JavaScript 用 `let` 和 `const` 声明变量，用 `console.log` 输出；模板字符串用反引号，里面用 `${}` 放变量。



Python 变量不用 `let` 或 `const`，直接写名字和等号；句尾不用分号；变量名习惯用下划线分隔，比如 `first_name`。输出用 `print`，模板字符串叫 **f-string**：引号前加 `f`，变量放在大括号里，不用美元符号。



运行结果两边都是：


```plaintext
Mia is 20
```

---

## 2. 字符串拼接与类型转换


JavaScript 经常用 `+` 把字符串和数字拼在一起：


```javascript
"age" + 20 // "age20"
```


Python 照着写会出错：字符串只能和字符串相加，提示 `TypeError`。Python 不会自动转换类型。要用 `str()` 把数字转成字符串，或者直接用 f-string。



顺便说注释：JavaScript 用 `//`，Python 用 `#`。


---

## 3. 数字运算


| 操作 | JavaScript          | Python             |
| -- | ------------------- | ------------------ |
| 除法 | `7 / 2` 得 `3.5`     | `7 / 2` 得 `3.5`    |
| 取整 | `Math.floor(7 / 2)` | `7 // 2` 得 `3`     |
| 乘方 | `2 ** 10`           | `2 ** 10` 得 `1024` |


---

## 4. 相等、类型、布尔与空值


JavaScript 的两个等号 `==` 会自动转换类型，所以数字 `1 == "1"` 结果是 `true`。`typeof 3.5` 是 `"number"`。



Python 没有三个等号，因为两个等号本来就不会转换类型：`1 == "1"` 是 `false`。查看类型用 `type(3.5)`，得到 `float`；整数是 `int`。



布尔值和空值：



| JavaScript       | Python                |
| ---------------- | --------------------- |
| `true` / `false` | `True` / `False`，大写开头 |
| `null`           | `None`                |
| `undefined`      | 没有对应值，通常用 `None`      |
| `&&`、`           |                       |



Python 里写小写 `true` 会报 `NameError`：找不到一个叫 `true` 的名字。


---

## 5. 代码块靠缩进


JavaScript 用大括号包住一段代码。Python 没有大括号，靠缩进划分代码块。



条件不用加括号，后面加一个冒号；下面缩进四个空格的才是里面的代码。所以缩进在 Python 里不是为了好看，而是语法的一部分。



把 JavaScript 习惯搬过来、不缩进，会报：


```plaintext
IndentationError
```


`else if` 在 Python 里缩写成 `elif`。


---

## 6. 条件与真假值


JavaScript 的三元表达式：


```javascript
condition ? a : b
```


Python 写成：


```python
a if condition else b
```


注意真假值差异：


- JavaScript 里空数组 `[]` 也算 `true`；

- Python 里空 list、空字符串、`0` 和 `None` 都算 `false`。
	
---

## 7. 循环


JavaScript 用 `for...of` 取出数组里的值。Python 写 `for n in ...`，同样是冒号加缩进。



注意：Python 的 `for...in` 相当于 JavaScript 的 `for...of`，不是 JavaScript 里那个取 key 的 `for...in`。



想数数字：


- JavaScript 写传统三段式 `for (let i = 0; i < 3; i++)`；

- Python 没有这种三段式 `for`，而是用 `range(3)`，得到 `0、1、2`，不包括 3。
	
同时要 index 和值：


- JavaScript 可以用 `forEach`；

- Python 用 `enumerate`，每次返回索引和值两个东西。
	
`while` 写法差不多，但顺手写 `count++` 会报 `SyntaxError`。Python 没有 `++`，要写 `count += 1`。


---

## 8. 列表与切片


Python 的数组叫 `list`，每一格都有 index，从 0 开始。还可以用负数 index，从末尾数起，`-1` 就是最后一格。



切出一段：方括号里写开始和结束，中间加冒号。`[1:3]` 就是 index 1 和 2，不包括 3。



| 操作    | JavaScript    | Python      |
| ----- | ------------- | ----------- |
| 追加    | `push(9)`     | `append(9)` |
| 长度    | `arr.length`  | `len(arr)`  |
| 取最后一个 | `arr.at(-1)`  | `arr[-1]`   |
| 是否包含  | `includes(x)` | `x in arr`  |



如果照写 `length`，Python 会报 `AttributeError`：list 没有 `length` 这个属性。Python 用 `len()` 函数，把 list 放进去；字符串和 dict 也都用 `len` 计算长度。


---

## 9. 排序、筛选、映射与列表推导式


JavaScript 的 `sort` 默认会把数字当成字符串来排，所以 `10` 会排在 `3` 前面。



Python 的 `sorted` 会按数字大小排，而且返回一个新的 list，不会改动原来那个。



JavaScript 里 `filter` 加 `map`：挑出大于 3 的数，再乘以 2。Python 有一个很常用的写法叫**列表推导式**：


```python
[n * 2 for n in nums if n > 3]
```


方括号里先写每一项变成什么 `n * 2`，再写 `for n in nums`，最后 `if n > 3`。结果同样是 `[20, 8, 10, 18]`。


---

## 10. 对象 vs 字典


JavaScript 的 object，key 不用加引号，用点号就能取值。



Python 里叫 `dictionary`，简称 `dict`。照抄过来会报 `NameError`，因为 Python 以为 `title` 是一个变量。dict 的 key 是字符串，要加引号。



取值：


- 用点号会报 `AttributeError`；

- 要用方括号，里面放字符串 key。
	
取一个不存在的 key：


- JavaScript 会悄悄给你 `undefined`；

- Python 会报 `KeyError`，告诉你没有 `rating` 这个 key。
	
不确定有没有这个 key，就用 `get`。找不到就返回第二个值，这里是 0；不写第二个值就返回 `None`。



逐对遍历 key 和值：


- JavaScript 用 `Object.entries`；

- Python 用 `items()`，`for key, value in d.items()`，后面直接写 key、value，把每一对拆开。
	
---

## 11. 函数


JavaScript 写 `function`，参数可以有默认值。Python 用 `def`，同样是冒号加缩进，没有大括号。`return` 和 JavaScript 一样，默认值写法也差不多，不过等号两边习惯不加空格。



Python 还可以用参数名来传值，叫**关键字参数**：


```python
greeting="hello"
```


参数一多就不用记顺序了。



如果不传 `name`：


- JavaScript 照样运行，`name` 变成 `undefined`；

- Python 直接报 `TypeError`：`greet()` 少了一个必需的参数 `name`。
	
---

## 12. 箭头函数 vs lambda


JavaScript 经常把一个函数传给 `sort`，比如按长度排序。



Python 的 `sorted` 接收一个 `key`，每个值会先经过这个函数，再按结果排序。`len` 本身就是一个函数，可以直接传进去。



临时写一个小函数，就用 `lambda`：


```python
lambda w: w[-1]
```


也就是按最后一个字母排序。`lambda` 只能写一个表达式，复杂一点就用回 `def`。


---

## 13. 类与 self


JavaScript 用 `constructor` 设置初始值，用 `this` 代表对象本身，再用 `new` 创建对象。



Python 的构造函数叫 `__init__`，前后各有两个下划线。每个方法的第一个参数都是 `self`，作用相当于 `this`。



创建对象不用 `new`，直接调用类就行。不过容易报错：`bark` 接收零个参数，但传了一个。原来 Python 会自动把对象本身传进去作为第一个参数，所以 `self` 不能漏。加上 `self` 就得到：


```plaintext
Rex wolf
```

---

## 14. 错误处理与 JSON


用 JSON 做例子：


- JavaScript 用 `JSON.parse`，再用 `try...catch` 捕获错误；

- Python 要先 `import json`，它是 Python 自带的，不用另外安装；

- `try` 一样，`catch` 叫 `except`，后面写要捕获哪种错误，`as e` 就是错误本身。
	
在 JSON 末尾加一个多余的逗号，两边都会捕获到错误，打印类似：


```plaintext
Bad JSON
```

---

## 15. 工程习惯


离开 notebook，在自己的电脑上：



| JavaScript / Node | Python                |
| ----------------- | --------------------- |
| `node app.js`     | `python app.py`       |
| `npm install`     | `pip install package` |
| `package.json`    | `requirements.txt`    |
| `throw`           | `raise`               |



还有一个区别：


- npm 会把依赖安装在项目里的 `node_modules`；

- pip 默认会安装到整台电脑上。
	
所以通常会先建一个 **virtual environment**，让每个项目有自己的一套依赖。


---

## 速查表


| JavaScript                | Python                    |
| ------------------------- | ------------------------- |
| `console.log`             | `print`                   |
| 模板字符串                     | f-string                  |
| `true` / `false` / `null` | `True` / `False` / `None` |
| 大括号 `{}`                  | 冒号 `:` + 缩进               |
| `for...of`                | `for...in`                |
| `length`                  | `len()`                   |
| 负数 index 用 `.at(-1)`      | 直接用 `[-1]`                |
| `object`                  | `dict`                    |
| 点号取值                      | 方括号取值                     |
| `function`                | `def`                     |
| `this`                    | `self`                    |
| `catch`                   | `except`                  |


---

## 最后记住一件事


**JavaScript 悄悄给你 **`**undefined**`** 的地方，Python 通常会直接报错。**



不如挑一段你写过的 JavaScript，试着改写成 Python。本期内容就到这里，我们下期见。
