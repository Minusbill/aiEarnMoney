# 代表段记录

状态：`pilot-v6` 技术预检通过，待人工试听与逐帧签收
审阅候选路径：以 `production-docs/pilot/pilot-review.json` 的 `video` 为准（默认 `final/pilot/pilot.mp4`）
QA 路径：以同一文件的 `qaFile` 为准（默认 `final/pilot/qa.json`；版本化候选可显式指定）
闪屏报告：由 `verify-video.mjs` 自动生成；在同一 `pilot-review.json` 的 `visualFlashReview` 绑定报告 SHA 与逐条持续变化处置
人工结构化结论：`production-docs/pilot/pilot-review.json`

| 项 | 结果 | 时间码/帧 | 说明 |
| --- | --- | --- | --- |
| 问题 + 可见对象 | | | |
| 至少两次非入场状态变化 | | | |
| 一镜一个主运动 | | | |
| 英文/字高可读 | | | |
| 三段试听中的本段结论 | | | |
| 证据有来源 | | | |

人工结论：

> 机器门只接受 `pilot-review.json` 指向、且 SHA 匹配的候选视频、QA 与闪屏扫描报告。不要用旧 `pilot.mp4`、单行 PASSED 标记或另一版候选的 QA/扫描报告代替实际人工复核。
