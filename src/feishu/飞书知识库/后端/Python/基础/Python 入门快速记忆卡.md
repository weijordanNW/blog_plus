---
title: Python 入门快速记忆卡
date: 2026-10-26
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/后端/Python/基础
tag:
  - feishu
---
# Python 入门快速记忆卡

## 一、总口诀


> **赋值看右边，比较用双等；    
> 缩进定结构，循环看边界；    
> 函数看返回，容器看类型；    
> 报错看类型和行号。**


---

## 二、最常用语法速查


| 主题               | 快速记忆                                                             |
| ---------------- | ---------------------------------------------------------------- |
| 变量               | `name = 值`；`=` 赋值，`==` 比较                                        |
| 类型               | `int` 整数、`float` 小数、`str` 文字、`bool` 真假                           |
| 输出               | `print(内容)`；多项用逗号                                                |
| 输入               | `input()` 返回**字符串**；计算前用 `int()` / `float()` 转换                  |
| 格式化              | `f"余额={remaining}"`；别漏 `f`                                       |
| 运算               | `+ - * /`；`//` 整除、`%` 余数、`**` 乘方                                 |
| 条件               | `if 条件:` / `elif` / `else`；行末冒号，下面缩进                             |
| 逻辑               | `and` 同时、`or` 至少一个、`not` 取反                                      |
| for 循环           | `for x in range(1, 4):` → 取 `1、2、3`，**结束不含**                     |
| while            | `while 条件:`；一定要有让条件变假的变化                                         |
| break / continue | `break` 结束循环；`continue` 跳过本轮                                     |
| 列表               | `[12, 8, 5]`；`[0]` 第一项，`[-1]` 最后；`append` 加、`pop` 取删、`[1:3]` 切片  |
| 字典               | `{"tea": 8}`；`d["tea"]` 查键；`get` 防 `KeyError`                    |
| 元组               | `(3, 5)`；可读不可改位置                                                 |
| 集合               | `{1, 2}` 去重；空集合写 `set()`                                         |
| 函数               | `def f(a, b=默认): return 结果`；调用处要接返回值                             |
| 模块               | `import math`；`from math import sqrt`                            |
| 主入口              | `if __name__ == "__main__":`                                     |
| 文件读              | `with open("f.txt", "r", encoding="utf-8") as f:`                |
| 文件写              | `"w"` 覆盖、`"a"` 追加；`f.write("12\n")`                              |
| 异常               | `try: ... except ValueError: ...`；主动报错 `raise ValueError("...")` |
| 推导式              | `[x*x for x in range(5) if x % 2 == 0]`                          |
| 遍历增强             | `enumerate` 同时拿索引和值；`zip` 并行遍历                                   |
| 判空               | 判断 `None` 用 `is None`；比值用 `==`                                   |


---

## 三、最容易错的 10 点

1. `=` 是赋值，`==` 才是比较。

1. 引号里的 `"12"` 是文字，不是数字。

1. `input()` 读到的先是文字，要算数先转换。

1. `range(1, 4)` 不含 `4`。

1. `if`、`for`、`while`、`def` 行末要冒号。

1. 缩进用 4 个空格，别混制表符。

1. `append` 改列表；`b = a` 常是共享同一份列表。

1. 函数有 `return`，调用处要接住结果。

1. `"w"` 会覆盖文件，追加用 `"a"`。

1. 报错先看**错误类型**和**对应行**。
	
---

## 四、一张代码骨架

```python
def within(spent, budget=30):
    return spent <= budget

expenses = [12, 8, 5]
total = sum(expenses)

if within(total):
    print(f"余额={30 - total}")
else:
    print("over")
```


记住：**先认清数据，再看操作改了谁，最后看条件/循环/返回值。**


