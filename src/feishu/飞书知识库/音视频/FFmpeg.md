---
title: FFmpeg
date: 2026-10-26
icon: bokeyuan
star: false
isOriginal: false
category:
  - 飞书知识库/音视频
tag:
  - feishu
---
[FFmpeg_音视频处理流水线.html](</feishu-files/飞书知识库/音视频/FFmpeg/FFmpeg_音视频处理流水线.html>)

<iframe src="/feishu-files/%E9%A3%9E%E4%B9%A6%E7%9F%A5%E8%AF%86%E5%BA%93/%E9%9F%B3%E8%A7%86%E9%A2%91/FFmpeg/FFmpeg_%E9%9F%B3%E8%A7%86%E9%A2%91%E5%A4%84%E7%90%86%E6%B5%81%E6%B0%B4%E7%BA%BF.html" style="width:100%;height:80vh;border:0" title="FFmpeg_音视频处理流水线.html"></iframe>

![image](https://img.weijordan.cn/feishu/WCeybp7SHoJvlCx9Cnic2k1Bngh.png)
一句话定义：**FFmpeg 不是某一款点开就能用的软件，而是一整套处理音视频的开源工具、命令行程序和程序库。** 播放器、剪辑软件、直播平台、转码服务底层经常调用它。它的核心价值是把“解封装、解码、滤镜处理、编码、重新封装”这些复杂能力统一封装起来，让你用命令或 API 完成格式转换、提取音频、裁剪、压缩、缩放、加水印等操作。


### 1. 名字和背景
- **FFmpeg** 通常解释为 **Fast Forward + MPEG**：FF 表示快速，MPEG 指视频压缩标准/运动图像专家组。

- 2000 年由法国程序员 **Fabrice Bellard** 发起，长期开源。

- 支持大量音视频格式和编解码器，是互联网音视频基础设施里非常底层的一环。

- 注意：它开源，但具体构建可能涉及 **LGPL/GPL** 许可；某些编解码器还有专利/授权问题，商用要看具体编译选项和分发方式。
	
### 2. 核心库组成
你原文里的库名识别错得比较多，正确是：



| 库                 | 作用                           |
| ----------------- | ---------------------------- |
| **libavcodec**    | 编解码：压缩数据 ↔ 原始音视频             |
| **libavformat**   | 封装/解封装：MP4、MKV、AVI、FLV 等容器读写 |
| **libavfilter**   | 滤镜：裁剪、缩放、加水印、混音等             |
| **libavutil**     | 基础工具：内存、数学、通用函数              |
| **libswscale**    | 图像缩放、像素格式转换                  |
| **libswresample** | 音频重采样、声道布局转换                 |



每个库各管一件事，组合起来就是完整流水线。


### 3. 三个常用命令行工具

| 工具          | 作用                        |
| ----------- | ------------------------- |
| **ffmpeg**  | 主力工具：转码、剪辑、压缩、滤镜、推流等      |
| **ffprobe** | 查看文件信息：分辨率、码率、时长、编码格式、流信息 |
| **ffplay**  | 简易播放器，用来快速预览              |



三者共享底层库，能力打通。


### 4. 一段视频在 FFmpeg 里怎么走
典型流程是：


1. **解封装**：把 MP4/MKV 等容器拆开，取出音频流、视频流；

1. **解码**：把压缩数据还原成原始像素和音频采样；

1. **处理/滤镜**：缩放、裁剪、加水印、改帧率、重采样等；

1. **编码**：按目标编码器重新压缩；

1. **封装**：写进新的容器文件。
	
不是每一步都必须做。比如只换容器可以用 `-c copy` 不重编码；只提取音频可以丢弃视频流。


### 5. 常见命令示例
转格式/换容器：


```bash
ffmpeg -i input.mp4 output.mkv
```


提取音频，不要视频：


```bash
ffmpeg -i input.mp4 -vn -c:a copy output.m4a
```


`-vn` 是 no video，不是“不要食品”。



画面缩小一半：


```bash
ffmpeg -i input.mp4 -vf scale=iw/2:ih/2 output.mp4
```


快速裁一段，从第 10 秒开始取 30 秒：


```bash
ffmpeg -ss 00:00:10 -i input.mp4 -t 30 -c copy output.mp4
```


查看文件信息：


```bash
ffprobe input.mp4
```


快速预览：


```bash
ffplay input.mp4
```


命令看起来参数多，但骨架就是：**输入 → 处理 → 输出**。先抓住这个，再逐步叠加参数。


### 6. 常见应用场景
- 视频网站把上传素材批量转成多个清晰度；

- 直播平台实时转码，适配不同网速；

- 短视频 App 上传时压缩，节省流量和存储；

- 播放器、剪辑软件底层解码和滤镜；

- 安防监控、医疗影像、自动驾驶数据处理；

- 音频提取、字幕压制、截图、加水印、切片、推流等。
	
### 7. 局限和注意点
- FFmpeg 本身偏命令行，界面不友好，新手容易懵；

- 不是“所有格式都无条件支持”，取决于编译时启用的库和编码器；

- 转码很吃 CPU/GPU，批量处理要考虑性能和成本；

- 商用分发要注意许可证和编解码器专利；

- 很多图形软件只是把 FFmpeg 包了一层，让你点鼠标操作。
	
总结：**FFmpeg 是音视频处理的底层引擎和万能工具箱，靠 libavcodec、libavformat、libavfilter、libavutil、libswscale、libswresample 等库分工协作，把解封装、解码、滤镜、编码、封装串成流水线；对外常用 ffmpeg、ffprobe、ffplay 三个工具。** 你原文主线是对的，但术语要统一成 FFmpeg、libavcodec、libavformat、libavfilter、libavutil、libswscale、libswresample，`-vn` 也要解释成“禁用视频流”。
