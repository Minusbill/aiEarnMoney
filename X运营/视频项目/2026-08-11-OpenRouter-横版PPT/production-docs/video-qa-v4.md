# OpenRouter 横版讲解视频 v4 核验

核验时间：2026-08-11（Asia/Shanghai）

## 产物

- 成片：`final/openrouter-60s-vivi2-v4/openrouter-60s-vivi2-v4.mp4`
- 旁白：`final/openrouter-60s-vivi2-v4/narration.mp3`
- 字幕：`final/openrouter-60s-vivi2-v4/openrouter-60s-vivi2-v4.srt`
- 时间轴：`final/openrouter-60s-vivi2-v4/video-timing.json`
- 构建：`production-docs/build-video-v3.mjs v4`

## 这版的可观察变化

- 第一帧是 `https://openrouter.ai/` 的公开 Hero 截图，保留官方的产品界面、英文标题和按钮；没有叠加编辑标题或生成素材。内置浏览器于 2026-08-11 读取页面，确认可见 `The Unified Interface For LLMs`。
- 第一段 2.64 秒先展示官方 Hero，再用 0.48 秒品牌绿色引导条进入中文解释。后续五次章节切换同样使用不透明定向滑入，不做文字页交叉淡化。
- 旁白由已有受控火山 Seed-TTS 服务一次生成，speaker 换为 `Vivi 2.0`，`speedRatio: -5`。选择依据是服务端已声明的“成年、自然、灵动、松弛”；这不是对真人感的自动保证，仍需人工试听。

## 已执行核验

| 项目 | 输入 / 检查点 | 结果 |
| --- | --- | --- |
| 文风 | `node 运营系统/文风检查.mjs production-docs/narration-video-60s-v4.txt` | 1 篇，0 篇需改写 |
| 构建语法 | `node --check production-docs/build-video-v3.mjs` | 通过 |
| 画面与音频 | `ffprobe` | 成片为 1920×1080、30fps、H.264/AAC；旁白 62.304 秒，容器 62.300 秒 |
| 全片解码 | `ffmpeg -v error -i ... -f null -` | 通过，无解码错误 |
| 官方首屏 | 0.05 秒 | Hero、官方标识、标题和按钮完整 |
| 首段转场 | 2.40 秒 | 官方 Hero 与中文解释页以不透明滑入衔接，无黑帧、无叠字 |
| 五次章节转场 | 9.869、18.534、30.087、41.021、51.749 秒 | 品牌色引导条清晰，未见半透明重影、黑帧或页面边缘裁切 |

检查帧保存在 `final/openrouter-60s-vivi2-v4/qa/`，`transitions-contact-sheet.png` 汇总了首帧、首段切换和五个章节切换中点。

## 证据哈希

```text
642d4b953d95c76ade25e5de5d29ed16596bd1da16046300b92c75fce54b0c82  narration.mp3
4f28af4f2b39c2fdf1eee69d2604bf192a10711c2668ed15513f3344d8b946e2  openrouter-60s-vivi2-v4.mp4
```

## 仍需人工签收

技术检查能确认一条音轨、同步、来源和画面完整；不能判断听众是否认为声音自然。请试听开头、中段、结尾三个位置后再决定是否保留 Vivi 2.0。本轮未上传、未发布到 X。
