# OpenRouter 横版讲解视频 v3 核验

核验时间：2026-08-11（Asia/Shanghai）

## 产物

- 成片：`final/openrouter-60s-zhixingnv2-v3/openrouter-60s-zhixingnv2-v3.mp4`
- 旁白：`final/openrouter-60s-zhixingnv2-v3/narration.mp3`
- 字幕：`final/openrouter-60s-zhixingnv2-v3/openrouter-60s-zhixingnv2-v3.srt`
- 时间轴：`final/openrouter-60s-zhixingnv2-v3/video-timing.json`
- 构建：`production-docs/build-video-v3.mjs`

## 本轮改动

- 同一位旁白、同一条火山 Seed-TTS 音轨完成全文；没有把六页单独配音后拼接。音色为 `知性女声 2.0`，`speedRatio: -5`，旁白实际时长 61.344 秒。
- 逐字稿改为较完整的解释句群，减少连续短句造成的播报感；事实边界未改变。
- 删除文字页的半透明 `xfade`。五次章节切换改为 0.46 秒的 OpenRouter 绿色引导条定向滑入，避免中间帧的叠字和灰影。

## 已执行核验

| 项目 | 输入 / 检查点 | 结果 |
| --- | --- | --- |
| 文风 | `node 运营系统/文风检查.mjs production-docs/narration-video-60s-v3.txt` | 1 篇，0 篇需改写 |
| 构建语法 | `node --check production-docs/build-video-v3.mjs` | 通过 |
| 音频与容器 | `ffprobe` | 音频实测 61.344 秒；成片为 1920×1080、30fps、H.264/AAC，容器 61.333 秒 |
| 全片解码 | `ffmpeg -v error -i ... -f null -` | 通过，无解码错误 |
| 稳定页面 | 2、13、24、35、45、57 秒 | 6 页的标题、图内英文、来源和页码完整；无字幕烧录遮挡 |
| 转场中点 | 9.723、18.255、29.629、40.395、50.958 秒 | 5 次均为不透明滑入，未见黑帧或两页文字重影 |

检查帧保存在 `final/openrouter-60s-zhixingnv2-v3/qa/`；其中 `pages-contact-sheet.png` 和 `transitions-contact-sheet.png` 用于整体复核。

## 证据哈希

```text
6d20c0ce7251b61ceb9fe345e3efddf568a54c273fd923a0ebac37d5548150de  narration.mp3
ef0f70287cb03d908c9e0f7edce687284a5c90ba5f912d1688fa95ce03dde15b  openrouter-60s-zhixingnv2-v3.mp4
```

## 仍需人工签收

自动化能验证同一音轨、时长、速率、同步和画面完整性，但不能判断“像不像真人”是否符合目标受众的主观标准。需要试听开头、中段和结尾，再决定是否保留当前的知性女声或改用同一受控池里的另一位女声；本轮未上传、未发布到 X。
