# 交接：OpenRouter 任务决策 v5

更新：2026-08-12

## 已验证断点

- 方法论系统 v2.5.0 已就绪（见上级 `README.md`）。本片已发布，不因共享能力升级而补写镜头配方、盲听签收、操作录制或终审通过。
- 本片 **runbook 文档门连续完成至步骤 4**；步骤 5 的代表段与十节拍全片审阅候选均已渲染，机器 QA 通过，仍在等真实人工审核。
- 命令：

```bash
node X运营/视频项目/check-project.mjs \
  X运营/视频项目/2026-08-11-OpenRouter-任务决策-v5 \
  --expect-step 4
```

## 已交付（production-docs）

| 文件 | 内容要点 |
| --- | --- |
| framework.json | 四签：何时用统一入口 / 何时不够 |
| motion-thesis.md | 调用路径 直连→入口→限制分叉 |
| script.md + script-review.md | 钩子 2；履历段删除；传闻降级 |
| beat-map.md | 10 拍；试运行 80% 状态变化 |
| scene-plan.md / asset-manifest.md | 四容器页；复用 v4 官方 Hero 计划 |
| pilot/pilot-plan.md | 15–20s 覆盖 beat-01–03 |
| pilot/pilot-notes.md | `PILOT_GATE: PENDING` |

## 当前代表段（步骤 5，待人工审核）

1. 当前公开首页已采集：`ui-capture/openrouter-home-2026-08-12/full.png`；关系图为明确标注“编辑分析”的原创图。  
2. 当前待审代表段：`final/pilot-motion-v2/pilot-motion-v2.mp4`，SHA-256 `5ee1697bbf3f043eee66cc31c3dd7a3820387cb09fdd275d190a2598716f9951`。旧 `final/pilot/pilot.mp4` 保留为失败前版本，不得再作为交付候选。  
3. 媒体 QA 已通过：16.192 秒、1920×1080、-16.5 LUFS、-4.2 dBTP；运动抽帧在 `final/pilot-motion-v2/motion-review/`，另有两个 480px 小窗帧。  
4. 旁白为新生成的火山单轨 `linjianvhai2`（邻家女孩 2.0）、`speedRatio -3`；正文与参数记录在 `production-docs/pilot/narration-motion-v2.*`。技术生成成功不证明真人感。  
5. 字幕按实际背景采用黑字 + 实心浅底，底部居中安全区；封面不再叠重复钩子，`OpenRouter` 不拆词换行。  
6. 只有人工复核六项均通过，才把本版 SHA 写入正式 `pilot-review.json` 并解锁全片（步骤 6–9）。  

## 全片审阅候选（章节已完成）

1. 当前审阅文件：`final/review-v6/openrouter-full-review-v6.mp4`，SHA-256 `e0c598a8dd2b9d143cc14991648a0658e15f578824e82089378c89580456dcbd`。它覆盖纯纯 OpenRouter 首帧、真实 Models、关系收拢、官方 About、官方 Pricing、统一入口取舍、直连/自建边界、官方 B 轮公告、WSJ 报道边界和两问收束。`review-v1` 至 `review-v5` 都是历史候选，不得作为当前审阅对象。
2. 旁白：同一条火山引擎 `linjianvhai2` 女声单轨，`speedRatio -3`，来源 `audio/narration.mp3`；全片不混用其他声线。最终封装直接从该源单轨新编码 AAC，不复用 Remotion 画面渲染中内嵌的音轨。
3. 同步证据：字幕、章节和高亮锚点来自 `production-docs/alignment/caption-alignment.json` 的本地 ASR 句群时间码。`verify-video.mjs --reference-audio audio/narration.mp3 --max-audio-offset-ms 20` 在开头、四分之一、中段、后三分之一和结尾五个 4 秒窗口均测得 `0ms` 偏移、`0ms` 范围。旧 `review-v5` 同一命令稳定检出 `42.667ms` 固定延后，已淘汰。
4. 章节幕帘已由“句末前 10 帧启动”改为严格在测得句末启动，时长 12 帧；字幕仍按同一时间线的句群开始与结束显示。About 的 `400+ Models` 与 `70+ Providers` 框选保持与相应旁白顺序一致。
5. 机器证据：`final/review-v6/qa.json`（完整解码、H.264 1920×1080、101.133 秒、-17.5 LUFS、-1.1 dBTP、波形对齐）与 `final/review-v6/motion-review/`（章节切点前后、字幕和高亮关键帧）。这些仅证明文件、时钟与抽帧证据，不替代人工判断。
6. 用户已确认本片已发布；本项目目录没有保留逐平台 URL、后台预览截图或专用展示位封面回执，因此不得补猜发布细节，也不得倒填 `distribution.json`。已发布不等于创作终审通过：`final/video.mp4` 与 `final-review.json` 仍故意不生成 passed 结论，直到真人听感、节奏、字幕、转场与事实表述逐项通过。

## 明确未覆盖

- 未完成人工试听、未完成人工终审；已发布渠道细节未在本项目目录留存。  
- 试运行规则（字高、80% 等）未用成片实测升 hard。  
- 不得复用外部参考样片像素与音效。
