# 重建 v5：章节机器证据

更新：2026-08-15（Asia/Shanghai）

本文件只登记当前正式 B 旁白切片回灌后的媒体检查。它不构成创作签收，不关闭 `repair-register.json` 的任何 `full_film` 问题，也不授权渲染新版完整母版。

| 章节 | 候选 | 视频 SHA-256 | 时长 | 音画同步 | 闪屏扫描 | 帧审状态 |
| --- | --- | --- | ---: | --- | --- | --- |
| 经营质量 `152.427-200.227s` | `motion-runtime/out/rebuild-v5/unitree-operating-152-200-v3-audio-sync-candidate.mp4` | `edf42a79eb15c63449be7982b64de3ad1ea87eb99831df4423bab0a382240045` | 47.800s | 5 窗口最大偏移 `0ms` | 瞬时脉冲 `0`；持续变化 `2`，已抽帧 | `pending_human_review` |
| 行业条件 `271.415-301.683s` | `motion-runtime/out/rebuild-v5/unitree-industry-271-301-v2-audio-sync-candidate.mp4` | `6ef1ff56911a4e791fe64a67da690331e119ef6fc9693d433e32082669a1ebda` | 30.267s | 5 窗口最大偏移 `0ms` | 瞬时脉冲 `0`；持续变化 `0` | `pending_human_review` |
| 估值边界 `301.683-356.821s` | `motion-runtime/out/rebuild-v5/unitree-valuation-301-356-v2-audio-sync-candidate.mp4` | `77ce332ec0a5db056ad337bd47303554df53ee4dc9a964465c070ec7e2db2665` | 55.133s | 5 窗口最大偏移 `0ms` | 瞬时脉冲 `0`；持续变化 `0` | `pending_human_review` |
| 收束观察项 `356.821-379.752s` | `motion-runtime/out/rebuild-v5/unitree-observation-356-379-v3-audio-sync-candidate.mp4` | `21155ce1ae3318a216f36d3099f6ccf7e8c1c18a1b632d568254b6ca238ec3f7` | 22.931s | 5 窗口最大偏移 `0ms` | 瞬时脉冲 `0`；见对应 QA | `pending_human_review` |

## 抽帧范围

- 经营：开场、三项经营读数、利润口径桥、Q1 读数、`1077 -> 1078` 章节交接、观察项终态；另抽取 480px 小窗。
- 行业：出处建立、两类预测卡、币种边界、兑现条件和终态。
- 估值：两种估值口径、估值边界、两条市销率、非交易建议、后续观察项。
- 收束：春晚对象、收入结构、观察轴和 B2 官方连续动作。

每个候选均通过 `verify-video.mjs` 的完整解码、1920x1080、参考 WAV 对齐与同 SHA 闪屏扫描；逐帧导出由 `motion-preflight` 生成。机器检查不能判断文字是否够易懂、数据节奏是否合适、人物/产品识别是否正确，或声音是否像真人。

## 下一道门

人工需按候选 SHA 审看：字幕是否全为简体、图表是否可读、来源/边界是否准确、真实产品是否足够停留、转场是否自然，以及移动端听感。只有全部章节并入同一新版母版后，才重新为 `R001-R011` 逐项取全片证据。
