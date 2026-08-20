# 代表段记录

状态：技术预检通过，待用户人工签收
审阅候选路径：以 `production-docs/pilot/pilot-review.json` 的 `video` 为准（默认 `final/pilot/pilot.mp4`）
QA 路径：以同一文件的 `qaFile` 为准（默认 `final/pilot/qa.json`；版本化候选可显式指定）
闪屏报告：由 `verify-video.mjs` 自动生成；在同一 `pilot-review.json` 的 `visualFlashReview` 绑定报告 SHA 与逐条持续变化处置
关键帧预检：`final/pilot/motion-review-white-captions-safe/motion-review.json` 绑定当前视频 SHA，保持 `pending_human_review`；另附采访与赛事的 480px 字幕帧。
人工结构化结论：`production-docs/pilot/pilot-review.json`

| 项 | 结果 | 时间码/帧 | 说明 |
| --- | --- | --- | --- |
| 问题 + 可见对象 | REVIEW | 0-124 帧 | 首帧以 V3 标题点明张雪；纯纯、成年修车人和通用跑车仅承担共同维修的概念动作，张雪与赛事事实留给后续真实画面。 |
| 至少两次非入场状态变化 | REVIEW | 125、248、346、447、470-486 帧 | 两次全幅硬切、两处转播追踪构图变化和一次赛事末帧稳定停留；待用户判断节奏。 |
| 一镜一个主运动 | REVIEW | 全段 | 封面稳定停留、采访人物自然动作、赛事原始追踪分别独立。 |
| 英文/字高可读 | REVIEW | 0、125、180、248、300、346、447、486 帧 | 开场标题已承载问题，不另叠字幕。采访字幕为白字深描边，位于右侧原有黑边中下部；赛事字幕为白字深描边，位于右上。全分辨率与 480px 抽帧均未覆盖采访顶部标题、右上说明、底部字幕，以及赛事的 Race 2、左侧排名和底部中文字幕；仍需实际播放审看。 |
| 临时旁白的本段结论 | REVIEW | 0-16.30 秒 | 临时小何 2.0 只用于当前逐字稿前三句的节奏审看，不是正式选声；新的 A/B/C 同稿盲听包尚未生成。 |
| 证据有来源 | REVIEW | 三个节拍 | WorldSBK 官方图、2006 年采访公开页和赛事公开页均绑定 SHA 与说明性短引边界。 |

人工结论：待用户查看左锚定赛事源版 `final/pilot/pilot.mp4` 后填写。

机器证据：`final/pilot/qa.json` 通过完整解码、1920x1080、16.300 秒（相对 16.273 秒时间线的 H.264 帧舍入为 0.027 秒）、五窗 0ms 音频偏移；`final/pilot/visual-flash-scan.json` 无瞬时脉冲，125 与 248 帧为待人工确认的全幅硬切，346-347 与 447-458 帧为同一赛事转播的构图变化；`final/pilot/motion-review-white-captions-safe/` 保存 21 个当前候选关键帧、接触表和两张 480px 字幕帧。

> 机器门只接受 `pilot-review.json` 指向、且 SHA 匹配的候选视频、QA 与闪屏扫描报告。不要用旧 `pilot.mp4`、单行 PASSED 标记或另一版候选的 QA/扫描报告代替实际人工复核。
