---
title: 如何理解箭头函数没有 this
date: 2026-06-12
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/大前端面试题/JavaScript
tag:
  - feishu
---
# 如何理解箭头函数没有 this


所谓的“没有 this”，并不是箭头函数中没有 `this` 这个变量，而是**箭头函数不绑定自己的 **`**this**`。它们会捕获其所在上下文的 `this` 值，作为自己的 `this` 值。



这对于回调函数特别有用，可以避免传统函数中常见的 `this` 指向问题。例如，在对象方法中使用箭头函数可以确保 `this` 保持一致。
