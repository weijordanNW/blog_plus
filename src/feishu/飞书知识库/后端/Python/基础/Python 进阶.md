---
title: Python 进阶
date: 2026-10-26
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/后端/Python/基础
tag:
  - feishu
---
[Python_进阶八大核心机制.html](</feishu-files/飞书知识库/后端/Python/基础/Python 进阶/Python_进阶八大核心机制.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E5%90%8E%E7%AB%AF/Python/%E5%9F%BA%E7%A1%80/Python%20%E8%BF%9B%E9%98%B6/Python_%E8%BF%9B%E9%98%B6%E5%85%AB%E5%A4%A7%E6%A0%B8%E5%BF%83%E6%9C%BA%E5%88%B6.html" style="width:100%;height:80vh;border:0" title="Python_进阶八大核心机制.html"></iframe>

![image](https://img.weijordan.cn/feishu/TOYWbtcrHoxazsxHtyycYVs5nUc.png)
以下是 Python 进阶阶段的补充，聚焦于**基础语法之外、日常代码中开始反复出现的语言机制**。每块给出核心原理、最小示例和一句边界提醒，最后附进阶版快速记忆表。


---

## 一、迭代器：`for` 循环背后的协议


`for` 之所以能遍历列表、字典、文件，是因为这些对象都遵守**迭代器协议**：实现了 `__iter__()` 和 `__next__()`。


```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value

for n in Countdown(3):
    print(n)  # 3 2 1
```

- `__iter__` 返回迭代器对象本身。

- `__next__` 每次返回下一个值；没有更多值时**必须 **`**raise StopIteration**`，`for` 靠这个异常判断结束。

- 可迭代对象（有 `__iter__`）和迭代器（有 `__next__`）是两个层次：列表是可迭代对象，`iter(列表)` 才得到迭代器。
	
**边界提醒**：日常绝大多数遍历直接用 `for` 即可，手写迭代器类通常只在需要自定义遍历状态时才必要。




## 二、生成器：用 `yield` 按需生产值


生成器是**更简洁的迭代器实现方式**。函数体中出现 `yield`，这个函数就变成生成器函数——调用它不会立刻执行函数体，而是返回一个生成器对象。


```python
def countdown(n):
    while n > 0:
        yield n
        n -= 1

for number in countdown(5):
    print(number)  # 5 4 3 2 1
```


`yield` 的核心行为：**暂停执行、交出当前值、保存现场**；下一次请求时从暂停处继续。


### 与列表的关键区别：内存

- 列表推导式 `[x*x for x in range(1000000)]` 一次性在内存中建好一百万个元素。

- 生成器表达式 `(x*x for x in range(1000000))` 只在每次迭代时算出一个值，内存占用是常数级。
	
需要**全部结果反复使用、需要索引/长度**时用列表；只需要**逐项消费一次**、数据量大时用生成器。



**边界提醒**：生成器只能迭代一次，耗尽后不会自动重置。如果发现“第二次遍历结果为空”，先检查它是不是生成器。




## 三、闭包：函数“记住”了定义时的环境


闭包是**内部函数引用了外部函数的变量，并且外部函数已经返回**之后，这个内部函数仍然能访问那些变量。


```python
def make_multiplier(factor):
    def multiply(x):
        return x * factor   # factor 来自外部函数
    return multiply

double = make_multiplier(2)
print(double(5))  # 10
```


`multiply` 被返回后，`factor` 并没有消失——它被闭包“捕获”了。这是装饰器能够工作的底层机制之一。




## 四、装饰器：不修改原函数，给它“包一层”


装饰器本质上是**接收函数、返回新函数**的可调用对象，常用于日志、计时、权限检查、缓存等横切关注点。


### 最小装饰器

```python
import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        print(f"调用 {func.__name__}")
        return func(*args, **kwargs)
    return wrapper

@log_calls
def add(x, y):
    return x + y

add(3, 5)
# 调用 add
# 8
```


`@log_calls` 等价于 `add = log_calls(add)`。


### `functools.wraps` 为什么重要


不加 `@functools.wraps(func)` 时，`add.__name__` 会变成 `"wrapper"`，文档字符串也会丢失。`wraps` 把原函数的元数据复制到包装函数上，调试和文档工具才能正确识别。**自己写装饰器时，默认加上它。**



**边界提醒**：装饰器在**定义时**就执行了包装逻辑，不是每次调用时才执行。带参数的装饰器需要再多一层嵌套（`@decorator(arg)` → 返回真正的装饰器）。




## 五、上下文管理器：`with` 背后的资源管理协议


原笔记已经用过 `with open(...)`。它背后的协议是：对象实现 `__enter__` 和 `__exit__`，`with` 块进入时调用前者，离开时**无论是否发生异常都调用后者**。


```python
class Timer:
    def __enter__(self):
        import time
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        print(f"耗时 {time.perf_counter() - self.start:.3f}s")

with Timer():
    sum(range(1_000_000))
```

### 更简洁的写法：`contextlib.contextmanager`


大多数情况下不需要手写类，用生成器加 `@contextmanager` 即可：


```python
from contextlib import contextmanager

@contextmanager
def opened(path):
    f = open(path, encoding="utf-8")
    try:
        yield f
    finally:
        f.close()
```


`yield` 之前的代码对应 `__enter__`，之后的 `finally` 对应 `__exit__`。这再次说明生成器的“暂停/恢复”机制是很多高级特性的共同底座。



**边界提醒**：凡是持有**有限资源**的对象——文件、网络连接、锁、数据库会话——都应该用 `with` 管理，而不是手动 `close()`。




## 六、面向对象进阶：`dataclass` 与常用魔术方法

### `@dataclass`：自动生成样板代码


手写一个只有字段的类，需要 `__init__`、`__repr__`、`__eq__`；`@dataclass` 根据字段声明自动生成这些方法。


```python
from dataclasses import dataclass, field

@dataclass
class Point:
    x: float
    y: float

a = Point(1.0, 2.0)
b = Point(1.0, 2.0)
print(a)        # Point(x=1.0, y=2.0)
print(a == b)   # True
```


**可变默认值**必须用 `field(default_factory=...)`：


```python
@dataclass
class Inventory:
    items: list[str] = field(default_factory=list)
```


和函数默认参数不能写 `[]` 是同一个原因：默认值只在定义时创建一次，所有实例会共享同一个可变对象。


### 最常用的魔术方法


| 方法         | 控制的行为                        |
| ---------- | ---------------------------- |
| `__init__` | 创建对象时的初始化                    |
| `__repr__` | 调试/开发时的表示，目标是可以重新构造对象        |
| `__str__`  | 面向用户的友好表示；未定义时回退到 `__repr__` |
| `__eq__`   | `==` 的比较逻辑                   |
| `__len__`  | `len(obj)`                   |
| `__iter__` | `for` 遍历                     |



`__repr__` 和 `__str__` 的分工值得记住：`__repr__` 给开发者看，`__str__` 给最终用户看；没有 `__str__` 时，`print` 会退回到 `__repr__`。




## 七、类型注解：给代码加上“可检查的说明”


基础阶段已经见过函数返回值 `-> None`。类型注解（type hints）**不影响运行**，但能让编辑器和静态检查工具（mypy、pyright）在你运行之前发现类型错误。


```python
def total(expenses: list[int]) -> int:
    return sum(expenses)

def find_price(prices: dict[str, float], name: str) -> float | None:
    return prices.get(name)
```

### 常用写法


| 需求         | 现代写法（Python 3.9+/3.10+）           |
| ---------- | --------------------------------- |
| 列表         | `list[int]`                       |
| 字典         | `dict[str, int]`                  |
| 可以为 `None` | `int | None`（等价于 `Optional[int]`） |
| 多种类型之一     | `int | str`                       |
| 任意可调用      | `Callable[[int], str]`            |



旧代码中常见的 `List`、`Dict`、`Optional` 来自 `typing` 模块；现代 Python 更推荐内置泛型 `list[...]`、`dict[...]`。



**边界提醒**：注解不是强制检查，运行时不会因为传错类型而自动报错。它的价值在于**可读性 + 静态检查**，不是运行时保护。




## 八、并发模型的选择：先看任务在等什么


Python 中三种常用并发方式，选择的核心不是“哪个更高级”，而是**任务瓶颈在哪里**。



| 模型                                        | 适用场景                   | 关键特点                   |
| ----------------------------------------- | ---------------------- | ---------------------- |
| `threading` / `ThreadPoolExecutor`        | **阻塞式 I/O**，依赖没有异步接口的库 | 线程共享内存，受 GIL 限制，不适合纯计算 |
| `multiprocessing` / `ProcessPoolExecutor` | **CPU 密集**任务           | 真正的并行，但进程间通信有开销、内存占用更高 |
| `asyncio`                                 | **大量 I/O 并发**，依赖提供异步接口 | 单线程事件循环，连接数多时开销最低      |



快速判断：


- 任务大部分时间在**等网络、等文件、等数据库**，且库支持 `async` → `asyncio`。

- 任务在**等 I/O，但库是同步阻塞的** → `ThreadPoolExecutor`。

- 任务在**大量计算**（图像处理、数值计算） → `ProcessPoolExecutor`。
	
大多数业务代码不需要直接操作 `threading.Thread` 或 `multiprocessing.Process`，优先使用 `concurrent.futures` 的高层接口。




## 九、进阶版快速记忆表


| 概念                      | 一句话记住                                                                   |
| ----------------------- | ----------------------------------------------------------------------- |
| 迭代器协议                   | `__iter__` + `__next__`；结束靠 `StopIteration`                             |
| `yield`                 | 暂停、交值、保存现场；下次从暂停处继续                                                     |
| 生成器表达式                  | 把列表推导式的 `[]` 换成 `()`；省内存，但只能消费一次                                        |
| 闭包                      | 内部函数记住外部函数的变量，即使外部已返回                                                   |
| 装饰器                     | `@deco` 等于 `f = deco(f)`；写装饰器默认加 `@functools.wraps`                     |
| 上下文管理器                  | `with` 进入调 `__enter__`，离开**无论如何**调 `__exit__`                           |
| `@contextmanager`       | 用生成器写上下文管理器：`yield` 前是进入，`finally` 是退出                                  |
| `@dataclass`            | 自动生成 `__init__`、`__repr__`、`__eq__`；可变默认值用 `field(default_factory=...)` |
| `__repr__` vs `__str__` | 前者给开发者（可重建对象），后者给用户                                                     |
| 类型注解                    | 不影响运行，服务于可读性和静态检查；现代写 `list[int]`、`int | None`                          |
| 并发选择                    | 等 I/O 且支持异步 → `asyncio`；同步阻塞 I/O → 线程池；CPU 计算 → 进程池                     |


### 进阶阶段最值得先掌握的四个

1. **生成器与 **`**yield**`：理解“惰性”和内存差异，后面 `asyncio`、`contextmanager` 都建立在同一机制上。

1. **写一个带 **`**@functools.wraps**`** 的装饰器**：闭包 + 高阶函数一次打通。

1. **用 **`**@dataclass**`** 替代手写数据类**：立刻减少大量样板代码。

1. **给核心函数加类型注解**：让编辑器开始帮你检查，而不是等运行时才发现问题。
	
并发和元编程可以最后再看，日常代码中先用清楚的小步骤和明确的数据流解决问题，比过早引入复杂机制更重要。
