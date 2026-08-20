# 同行代表段交付审阅

- 状态：`pending_user_review`
- 当前技术帧审：`v6_preflight_pass_pending_user_review`
- 审阅范围：仅 `UnitreePeerComparisonPilotV1`，00:00.000-00:52.100
- 技术复核：Codex，2026-08-14T05:48:55Z；创作签收仍待用户
- 当前候选：`final/pilot-peer/unitree-peer-comparison-pilot-v6-candidate.mp4`
- 候选 SHA-256：`e4713b01cb5d50094e576296b55bb4eb2f39cba072b6cd89d38a07777121c47e`
- V6 QA：`final/pilot-peer/unitree-peer-comparison-pilot-v6-candidate-qa.json`
- 参考 WAV：`audio/pilot-peer/narration-peer-374.2-426.3.wav`
- 参考 WAV SHA-256：`b1c8a117b33868bddae9f2823b998371bee8c7748846173d4c0266736ad7bf94`

## V6 技术帧审

V6 在 V4 的不透明承接基础上，修复了比较边界先露出大面积空白纸底的问题。首个状态改为完整的“经营结果”主卡，明确收入、扣非净利率和综合毛利率三个可比较维度；随后才稳定展开“产品形态”和真实产品带。“具体任务”改为独立横条，不再令三张可读卡同时收缩或互相挤压。字幕显示层去除每条句群的末尾标点，但 `captions.json` 与审核稿保持逐字对应。

- 解码、1920x1080 H.264、48kHz 单声道 AAC、52.100 秒通过；五个 4 秒窗口相对参考 WAV 均为 `0ms`。
- 同 SHA 闪屏扫描为 `transient_pulse=0`；8 个 `sustained_change` 仍保留人工帧审义务。
- `frame 1374 / 45.800s`：首张主卡已经完整可读，未先露出空白承接页。
- `frame 1404 / 46.800s`：经营结果与产品形态是稳定双栏；没有第三张卡重叠。
- `frame 1449 / 48.300s` 与 `frame 1530 / 51.000s`：真实产品带、具体任务横条、比较边界说明和底部单行字幕互不覆盖；480px 小窗没有裁切或句末标点。

证据：

- `final/pilot-peer/motion-review-v6/motion-review.json`
- `final/pilot-peer/motion-review-v6/contact-sheet.png`
- `final/pilot-peer/motion-review-v6/mobile-480/`
- `final/pilot-peer/unitree-peer-comparison-pilot-v6-candidate-qa.json`
- `final/pilot-peer/unitree-peer-comparison-pilot-v6-candidate-qa-visual-flash-scan.json`

这只是一段候选的技术检查，创作签收仍待用户，且不会关闭 `repair-register.json` 的任何 full-film 项。

## V4 技术帧审

V4 只修复 V3 中深色产品页之后先出现浅色空面板的问题：浅色面板改为与第一张“经营结果”比较卡同时进入。V3 保留为历史候选和问题证据。

- 解码、1920x1080 H.264、48kHz 单声道 AAC、52.100 秒均通过；五个 4 秒窗口相对参考 WAV 均为 `0ms`。
- 同 SHA 闪屏扫描为 `transient_pulse=0`；7 个 `sustained_change` 均保留人工帧审义务。
- `frame 1365 / 45.500s` 与 `frame 1368 / 45.600s`：仍为完整深色边界标题，没有浅色空面板提前露出。
- `frame 1374 / 45.800s`：浅色面板从下方不透明进入，第一张“经营结果”卡同时建立；`frame 1380 / 46.000s`：该卡稳定可读。

证据：

- `final/pilot-peer/motion-review-v4/motion-review.json`
- `final/pilot-peer/motion-review-v4/contact-sheet.png`
- `final/pilot-peer/unitree-peer-comparison-pilot-v4-candidate-qa-visual-flash-scan.json`，SHA-256 `2e2fd178c95d015b654ac061e4102434f0dddae08a21ea2b5957716c1d88722d`

## V3 技术帧审

V3 不替代下方 V1 的失败记录。它只说明对应问题已在新媒体 SHA 上得到技术复核，仍需用户对节奏、审美和信息密度签收。

- 解码、1920x1080 H.264、48kHz 单声道 AAC、52.100 秒均通过；五个 4 秒窗口相对参考 WAV 均为 `0ms`。
- 同 SHA 闪屏扫描为 `transient_pulse=0`；7 个 `sustained_change` 均保留人工帧审义务。
- `frame 1340 / 44.667s`：乐聚页完整稳定；`frame 1341 / 44.700s`：旧页已完全退出，只剩一份深色比较边界标题。
- `frame 1360-1370 / 45.333-45.667s`：浅色内容面板以不透明方式上移，未见旧页、旧标题或两套可读文字叠压；它只承担过渡建立，尚未把空白面板当作信息终态。
- `frame 1404 / 46.800s` 与 `frame 1530 / 51.000s`：三层比较边界与五家公司产品带逐步建立，标题、来源、说明和底部单行字幕没有相互覆盖。480px 样张未见裁切或双页重叠。

证据：

- `final/pilot-peer/motion-review-v3/motion-review.json`，SHA-256 `a38923ee2b8d3e6d6da1a3ebb421e5264a1050d9103569ecbd01d6c7d989d7da`
- `final/pilot-peer/motion-review-v3/contact-sheet.png`，SHA-256 `88898a6fdb4afb2852724463a30892c8383227fa4c5ab4832eadc63222af172a`
- `final/pilot-peer/unitree-peer-comparison-pilot-v3-recheck-qa-visual-flash-scan.json`，SHA-256 `3b76c0556e3cdc94f74962d19ad90ec6036ff874ba1523753890b558667fa696`

## V1 失败记录

## 技术交付结果

保留 Remotion 的 H.264 画面流，从上述参考 WAV 重新编码单声道 AAC。没有使用 `-avoid_negative_ts make_zero` 或 `-shortest`。

- 1920x1080，30fps，H.264；AAC 48kHz 单声道；时长 52.100 秒。
- 完整解码通过。
- 五个 4 秒窗口的音频偏移均为 `0ms`，最大绝对偏移 `0ms`，偏移范围 `0ms`；20ms 门槛通过。
- 自动闪屏扫描未发现 `transient_pulse`；记录 10 个 `sustained_change`，仍需结合镜头语义人工判断。
- 综合响度 `-22.6 LUFS`，真峰值 `-7.8 dB`。这只记录当前候选测量值，不把响度或同步通过写成真人感通过。

证据：

- `final/pilot-peer/unitree-peer-comparison-pilot-v1-candidate-qa.json`，SHA-256 `89f8ed9eb2b5214d3b6933ff67653127951b19df03b7ec807eb28d356730b58d`
- `final/pilot-peer/unitree-peer-comparison-pilot-v1-candidate-visual-flash-scan.json`，SHA-256 `e0987e5c350cb230627b58f97d1fdbf5129a806927a713d3a32e782c1e2d3e8c`

## 帧审结论

主抽帧覆盖开场、来源表到图表的交接、两类图表构建、四家产品换景、比较边界建立和结尾停留。另抽取产品稳定中后段，并生成四张 480x270 小窗检查图。

### 明确待修

1. `frame 71 / 00:02.367`：原始招股书页与营收编辑图通过半透明交叉淡化同时可读。它违反交接期单一主要可读状态，不能把这帧当作合格来源到图表的连续交接。
2. `frame 807 / 00:26.900` 与 `frame 927 / 00:30.900`：`60.44%` 毛利率卡片的说明文字溢出深色卡片下边界，末行落到浅色背景，出现低对比和组件未包住内容的问题。
3. `frame 1340 -> 1341 / 00:44.667-00:44.700`：深色乐聚产品页直接切到近白纸底。自动扫描把 `frame 1341` 记录为有意持续变化，不是瞬时脉冲，但亮度均值从 `57.325` 跳到 `227.468`，且新场景事实卡片尚未出现，观看上仍可能被感知为白闪。应在下一版用不透明中间载体承接，或让第一项比较对象与浅色底同帧建立。
4. `frame 939 / 00:31.300`、`frame 1110 / 00:37.000`、`frame 1179 / 00:39.300`、`frame 1263 / 00:42.100`：四次产品换景都先出现约 0.33 秒整帧纯青绿色，画面只剩字幕。它虽然遮住了双产品叠压，却清空了事实主对象，属于无内容过渡，不能按视觉通过。
5. 480px 小窗中，主字幕保持单行且可读；右上角来源和公司业务范围等辅助字明显偏小。它们没有裁切，但不适合作为小窗中的主要证据阅读点。

### 本轮未发现

- 34 个主审帧与 9 个产品补充帧中，字幕未遮住图表、产品主体或来源区域，未发现双字幕叠压、截字或英文词内断行。
- 四个产品换景没有出现两家公司产品同时可读，但整帧青绿色空白承接已在上文判为待修。稳定帧中未发现合成容器造成的主体裁切；X30 保留 4:3 完整画面，但官方动作镜头中的黄色栏杆会遮挡部分机身，这属于素材取景清晰度问题，不是 `cover` 裁切。
- 营收条、扣非净利率条、公司名与业务范围在稳定终态没有相互覆盖。上述毛利率卡片溢出除外。

## 审阅证据

- `final/pilot-peer/motion-review/motion-review.json`，SHA-256 `f81de45ae4b4e195d3f7c2ad01867d1025684d7fb42e6e6f191091b98b7f4c55`
- `final/pilot-peer/motion-review/contact-sheet.png`，SHA-256 `50b92addf3f313f564fac5d110f65c19355f3e40cb6f9066af3d02c0b82d3863`
- `final/pilot-peer/motion-review-product-detail/motion-review.json`，SHA-256 `b23a639ad4c93c4d745179eaf0df0061e59043ff19dff49cf75d6d4899b89894`
- `final/pilot-peer/motion-review-product-detail/contact-sheet.png`，SHA-256 `d7f58ab454d933f7c3566649a65f85cfdc2cd64d424a17831a96c4fb36a50681`
- 480px 小窗：`final/pilot-peer/motion-review/mobile-480/`

## 边界

本记录只证明该 52.1 秒代表段的技术媒体结果和本次抽帧发现。当前状态仍是 `pending_user_review`，内部视觉判定为 `reject_pending_fix`，不能作为创作通过候选交给用户签收。它不关闭 `production-docs/repair-register.json` 中任何 `full_film` 项，也不证明正式全片的字幕、声音、图表、同行素材、白闪或节奏已经修复。
