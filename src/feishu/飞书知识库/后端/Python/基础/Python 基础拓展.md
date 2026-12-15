---
title: Python 基础拓展
date: 2026-10-26
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/后端/Python/基础
tag:
  - feishu
---
[Python_日常高频写法补充.html](</feishu-files/飞书知识库/后端/Python/基础/Python 基础拓展/Python_日常高频写法补充.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%90%8E%E7%AB%AF/Python/%E5%9F%BA%E7%A1%80/Python%20%E5%9F%BA%E7%A1%80%E6%8B%93%E5%B1%95/Python_%E6%97%A5%E5%B8%B8%E9%AB%98%E9%A2%91%E5%86%99%E6%B3%95%E8%A1%A5%E5%85%85.html" style="width:100%;height:80vh;border:0" title="Python_日常高频写法补充.html"></iframe>

![image](https://img.weijordan.cn/feishu/Lk6SbSNhVofGGYxHEWUcMzOunVg.png)
以下是原笔记未深入展开、但日常编写和阅读 Python 代码时很快会遇到的补充知识。按与原笔记一致的示例驱动方式组织，每块都可以独立阅读。


---

## 一、三元表达式：一行完成简单条件选择


原笔记的 `if / else` 是**语句**，用于控制执行哪一组操作。如果只是在两个**值**之间选一个，可以用**条件表达式**（常称三元表达式）：


```python
status = "over" if spent > budget else "within"
```


结构是：`值A if 条件 else 值B`——条件为真取 `值A`，否则取 `值B`。



等价于原笔记中的：


```python
if spent > budget:
    status = "over"
else:
    status = "within"
```


适合**简单二选一**。如果分支里有多条操作，仍然应该用普通的 `if / else`，不要为了短而把三元表达式嵌套多层。




## 二、推导式：用一行构造列表、字典、集合


原笔记用 `for` 循环逐项累加或构造。如果目的是**从一个序列构造另一个序列**，推导式通常更直接，底层也做了优化，速度可比传统循环快约 30%–50%。


### 列表推导式

```python
squares = [x**2 for x in range(10)]
```


对应原笔记的循环写法：


```python
squares = []
for x in range(10):
    squares.append(x**2)
```

### 带条件过滤

```python
evens = [x for x in range(10) if x % 2 == 0]
```

### 字典推导式

```python
prices = {"tea": 8, "bread": 12}
swapped = {price: item for item, price in prices.items()}
# {8: 'tea', 12: 'bread'}
```


字典推导式的模板是 `{键表达式: 值表达式 for ...}`。


### 集合推导式

```python
words = ["tea", "bread", "tea"]
unique = {w for w in words}
# {'tea', 'bread'}
```


集合推导式天然去重，和原笔记中集合的用途一致。


### 边界提醒


推导式适合**简短的“映射 + 过滤”**。如果表达式本身很长，或者内部需要复杂的 `if / else` 逻辑，写回普通 `for` 循环反而更容易读。**能写不等于适合写**——这条原则和原笔记中变量命名、函数拆分的建议是相通的。




## 三、lambda：一次性的小函数


原笔记用 `def` 定义函数。如果函数只需要一行表达式，并且**只在某个地方用一次**，可以用 `lambda`：


```python
add = lambda x, y: x + y
print(add(3, 5))  # 8
```


它和下面这个 `def` 等价：


```python
def add(x, y):
    return x + y
```


`lambda` 的真正用武之地通常是作为**参数**传给其他函数，而不是起个名字单独调用。最常见的场景是 `sorted` 的 `key` ：


```python
items = [("tea", 8), ("bread", 12), ("milk", 6)]
items_sorted = sorted(items, key=lambda x: x[1])
# [('milk', 6), ('tea', 8), ('bread', 12)]
```


这里 `lambda x: x[1]` 告诉 `sorted`：按每项的第二个元素（价格）排序。



配合 `filter` 筛选：


```python
numbers = [1, -2, 3, -4, 5]
positives = list(filter(lambda x: x > 0, numbers))
# [1, 3, 5]
```


`filter` 保留函数返回 `True` 的元素。不过对于简单的条件筛选，推导式 `[x for x in numbers if x > 0]` 通常更符合 Python 习惯。




## 四、`*` 与 `**`：解包和收集参数


`*` 和 `**` 在原笔记中出现过（乘法 `*`、乘方 `**`），但在**函数参数**和**序列**语境下，它们是另一套含义。


### 解包：把序列拆成多个值

```python
a, b, *rest = [1, 2, 3, 4, 5]
# a=1, b=2, rest=[3, 4, 5]
```


`*rest` 收集剩余的所有元素。也可以用在函数调用中：


```python
def add(x, y, z):
    return x + y + z

nums = [1, 2, 3]
print(add(*nums))  # 6
```


`*nums` 把列表拆成三个位置参数。


### `*args`：收集多余的位置参数

```python
def total(*args):
    return sum(args)

print(total(1, 2, 3, 4))  # 10
```


在函数**定义**中，`*args` 把多出来的位置参数收进一个**元组**。


### `**kwargs`：收集多余的关键字参数

```python
def show(**kwargs):
    print(kwargs)

show(name="Ana", age=20)
# {'name': 'Ana', 'age': 20}
```


`**kwargs` 把多出来的 `key=value` 形式参数收进一个**字典**。


### 调用时解包字典

```python
info = {"name": "Ana", "age": 20}
show(**info)
```


`**info` 把字典拆成多个关键字参数。



**参数顺序**：普通位置参数 → `*args` → 关键字参数 → `**kwargs`。初学不需要主动设计复杂的可变参数函数，但看到 `*args` 或 `**kwargs` 时要能认出：它们是在**收集**额外传入的参数，而不是在做乘法或乘方。




## 五、`is` 与 `==`：身份和内容不是一回事


原笔记用 `==` 比较是否相等。`is` 是另一个比较运算符，但比较的是**两者是不是同一个对象**（内存地址是否相同），而 `==` 比较的是**值是否相等**。


```python
a = [1, 2, 3]
b = [1, 2, 3]
c = a

print(a == b)   # True，内容相同
print(a is b)   # False，两个不同的列表对象
print(a is c)   # True，c 和 a 指向同一份列表
```


这和原笔记中“`b = a` 让两个名字共享同一份列表”是同一回事：`is` 检查的是**名字对应的是不是同一个东西**。



`is` 最常见、最推荐的用途是和 `None` 比较：


```python
result = None

if result is None:
    print("没有结果")
```


判断“有没有拿到值”时用 `is None`，而不是 `== None`。日常比较两个值是否相等，一律用 `==`。




## 六、`zip`、`enumerate`：遍历时的两个常用搭档

### `zip`：并行遍历多个序列

```python
names = ["tea", "bread", "milk"]
prices = [8, 12, 6]

for name, price in zip(names, prices):
    print(name, price)
```


`zip` 把多个序列“拉链式”配对，每次取出一组。如果两个列表长度不同，以较短的为准。

输出：


```plaintext
tea 8
bread 12
milk 6
```


如果两个列表长度不同，以较短的为准。例如：


```python
for x, y in zip([1, 2, 3], ["a", "b"]):
    print(x, y)
```


输出：


```plaintext
1 a
2 b
```

### `enumerate`：同时拿到位置和值


原笔记的 `for` 遍历列表时只取到了值。如果同时需要**位置编号**：


```python
expenses = [12, 8, 5]

for index, amount in enumerate(expenses):
    print(index, amount)
```


输出：


```plaintext
0 12
1 8
2 5
```


`enumerate` 每次同时给出索引和元素值。默认从 `0` 开始，也可以指定起点：`enumerate(expenses, start=1)`。




## 七、字符串格式化：f-string 是当前首选，但也要认识另外两种


原笔记已经介绍了 f-string。实际代码中还会遇到两种旧写法，看到时不应陌生。


### `%` 格式化（最老）

```python
name = "Ana"
print("Hello, %s" % name)
```


`%s` 占位字符串，`%d` 占位整数，`%f` 占位浮点数。大量旧代码和日志格式中仍然常见。


### `str.format()`（中间一代）

```python
print("Hello, {}".format(name))
print("{0} spent {1}".format("Ana", 25))
```


用花括号占位，支持按位置或按名称引用。


### f-string（当前推荐）

```python
print(f"Hello, {name}")
```


f-string 可读性最好，表达式直接写在花括号里，性能也优于前两者。



**选择原则**：新代码优先用 f-string；读旧代码时能认出 `%` 和 `.format()` 即可，不必主动使用。




## 八、`if __name__ == "__main__"`：让文件既能运行又能被导入


原笔记介绍了 `import budget_tools` 导入自己写的模块。但如果 `budget_tools.py` 在定义函数之外还写了一些**直接执行的测试代码**，导入时这些代码也会跟着执行。



用一个常见结构来区分“直接运行”和“被导入”：


```python
# budget_tools.py
def within(spent, budget):
    return spent <= budget

if __name__ == "__main__":
    print(within(25, 30))
```

- 直接运行 `python budget_tools.py` 时，`__name__` 的值是 `"__main__"`，缩进块里的代码会执行。

- 在 `main.py` 中 `import budget_tools` 时，`__name__` 是 `"budget_tools"`，缩进块里的代码**不会**执行。
	
它的实际作用是：**把“供别人导入的工具”和“本文件自己的测试/演示”隔开**。原笔记中拆文件练习时，如果想把测试代码留在工具文件里又不影响导入，加这一行即可。




## 九、常见错误类型速查（比原笔记的示例更系统）


原笔记已经用到了 `SyntaxError`、`ValueError`、`IndexError`、`KeyError`。把最常见的几种放在一起对照，遇到报错时能更快定位：



| 错误类型                | 什么时候出现               | 典型场景                   |
| ------------------- | -------------------- | ---------------------- |
| `SyntaxError`       | 写法不符合语法，**程序还没开始执行** | 漏括号、漏引号、`if` 行末漏冒号     |
| `IndentationError`  | 缩进不正确                | 混用制表符和空格、该缩进的地方没缩进     |
| `NameError`         | 使用了还没有定义的名字          | 变量名拼错、先使用后赋值           |
| `TypeError`         | 对类型不匹配的值执行操作         | `"12" + 8`、用字符串当函数调用   |
| `ValueError`        | 类型对，但值不合适            | `int("abc")`           |
| `IndexError`        | 位置超出有效范围             | `[12, 8, 5][3]`        |
| `KeyError`          | 字典里没有这个键             | `prices["milk"]` 但键不存在 |
| `AttributeError`    | 对象没有这个属性/方法          | 对整数调用 `.upper()`       |
| `ZeroDivisionError` | 除数为零                 | `7 / 0`                |
| `FileNotFoundError` | 打开的文件不存在             | `open("不存在.txt")`      |



这些都属于**运行时错误**，和第一章漏括号的 `SyntaxError` 不是同一阶段的问题。读报错时先看**错误类型**，再看**最后一行代码**，通常能直接判断是哪一类问题。




## 十、补充内容与原笔记的对应关系


| 补充知识点                       | 原笔记中的衔接点                                      |
| --------------------------- | --------------------------------------------- |
| 三元表达式                       | `if / else` 的简化值选择                            |
| 列表/字典/集合推导式                 | `for` 循环构造列表、字典的紧凑写法                          |
| `lambda`                    | `def` 函数的匿名短形式，常作 `sorted`/`filter` 的参数       |
| `*` / `**` 解包与收集            | 函数参数、序列拆分的扩展                                  |
| `is` 与 `==`                 | 原笔记“共享同一份列表”的身份视角                             |
| `zip` / `enumerate`         | `for` 遍历的常用增强                                 |
| `%` / `.format()`           | f-string 之外的两种旧格式化方式                          |
| `if __name__ == "__main__"` | 原笔记“导入自己写的模块”的实用收尾                            |
| 错误类型表                       | 原笔记 `ValueError`、`IndexError`、`KeyError` 的系统化 |



这些内容不需要一次全部用上。**先掌握推导式、**`**enumerate**`**、**`**is None**`** 和 **`**if __name__ == "__main__"**`** 这四个最高频的写法**，其余的在读代码遇到时再对照即可。
