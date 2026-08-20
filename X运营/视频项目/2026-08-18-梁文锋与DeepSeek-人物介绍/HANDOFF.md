# 梁文锋与 DeepSeek 人物介绍片交接

更新：2026-08-20（Asia/Shanghai）

## 当前候选（2026-08-20 09:24，优先于下方历史记录）

- 当前候选：`final/full-v7-caption-layout-repair-20260820-candidate.mp4`，SHA-256 `8e2f45f41960ff2fba10e10e6472753b5098a339ec8f9dcedebf8a1f15b8a6c8`，1920×1080、30fps、187.033 秒。它是布局与字幕修复候选，不是正式母版。
- 本轮修复：章节标题下移到独立实色安全带并禁止换行；章节面板建立隔离层，三维路线不再穿过原画、标题或成就卡；模型环形特效收进面板；字幕入口由时间边界提前 80ms 调整为 120ms，双行字幕收紧字号和内边距。
- 机器检查：`npm run check` 为 lint/runtime/layout/motion 零问题、289 个采样点无布局问题、47/47 对比度通过；`final/full-v7-caption-layout-repair-20260820-candidate.qa.json` 完整解码、H.264/AAC、1920×1080、五个音画窗口最大偏移 0ms；瞬时闪屏 0，6.0 秒有意封面退场持续变化 1 项待人工复核。
- 成片预检帧：`final/full-v7-caption-layout-repair-20260820-candidate-motion-review/`，覆盖封面、6 秒承接、各章节标题、模型与成就卡、结尾；状态为 `pending_human_review`。
- 本轮登记：`production-docs/repair-register.json` 的 `R003`。在人工完整观看和六道终审前，不生成 `final/video.mp4`，不发布。

## 上一轮候选（2026-08-20，已被 R003 取代）

- 当前候选：`final/full-v6-caption-layer-repair-20260820-candidate.mp4`，SHA-256 `3db2aa397cdf4a780f2cd1da6cff97d921ee2ea542aa40a64f64f0b918e3653c`，1920x1080、30fps、187.033 秒。它是修复候选，不是正式母版。
- 当前工程：`motion/full-v2-threejs-hyperframes/`；生成器：`production-docs/build-full-v2-threejs.mjs`。当前音轨是 `audio/narration.mp3`，`xiaohe2 / pitch 0 / speed -3`，187.008 秒，SHA-256 `9f79ec22b8ca7fc9414c076b2d2578d5361a74709d255edd4679a816aca3b755`。
- 这版用连续 Three.js 研究路线替代新闻、论文和 GitHub 截图轮播。V2/V3/R1 延续版本节点；Nature、Artificial Analysis 全球第 10、Vals AI 开源代码榜第 1 在各自旁白句群中独立聚焦，随后收成路线钉。融资保持为较弱的外部反馈，不与技术成果混同。
- 本轮修复：签收封面恢复完整 16:9 画布，标题不再被 555px 场景框裁切；6.0 秒以不透明事件层承接并立即清除封面，去除开场标题残影；字幕仍以当前 187.008 秒音轨为主时钟，入口提前约 80ms、尾部保留 45ms；字幕带与章节阅读面改为实色，Three.js 路线不会穿过卡片和底图小字。
- 机器检查：`npm run check` 为 lint/runtime/layout/motion 零问题、59/59 对比度通过；成片 QA：`final/full-v6-caption-layer-repair-20260820-candidate.qa.json`，完整解码、H.264/AAC、1920x1080、187.033 秒、五个音画窗口最大偏移 0ms 均通过；闪屏扫描瞬时脉冲 0，持续变化 1 项需人工复核。成片预检帧：`final/full-v6-caption-layer-repair-20260820-candidate-motion-review/`，状态保持 `pending_human_review`。

## 当前下一步（2026-08-20）

1. 人工完整观看 `full-v6-caption-layer-repair-20260820-candidate.mp4`，重点听开场、2023 分岔、V2/V3/R1、三个成果聚焦段与结尾的旁白真实感、字幕跟口、节奏和声纹一致性；同时看文字可读性、成果进入节拍与全程停留。
2. 如声音获签收，把三段试听结论、voice ID、表演意图与 SHA 写入 `audio/tts-review.json`；如画面获签收，再更新六道终审。
3. 在全部人工门通过前，不生成 `final/video.mp4`，不发布、不做平台写操作。

## 第一入口

- 当前故事与生产顺序：`production-docs/production-route-v2.md`
- 当前逐字稿与纯口播：`production-docs/script.md`、`production-docs/narration.txt`
- 当前事实边界：`production-docs/claim-ledger.md`
- 当前视觉合同：`production-docs/beat-map.md`、`production-docs/scene-plan.md`
- 当前声音状态：`production-docs/narration.json`

## 历史全片候选（2026-08-20，已被当前 Three.js 候选取代）

- 当前候选：`final/full-v3-hyperframes-candidate.mp4`，SHA-256 `52d96672d8becc9d8eeba7592607c72c76769f984f05c79f93ea64cf9f01cc33`，1920×1080、30fps、263.600 秒。
- 本版只修复视觉连续性：各节拍资料主体在首帧已可读；封面在 6.58–7.02 秒退到纸白，R1 资料窗在 7.067 秒建立，消除了深色封面直切纸白的高亮度突跳。根封面本身与 22 节拍顺序未改。
- `motion/full-v1-hyperframes/check-r12.json`：Runtime、Layout、Motion、Contrast 均通过；两项 lint 建议（单页较大、同轨节拍较密）未升级为错误。
- `final/full-v3-hyperframes-candidate.qa.json`：完整解码、规格、时长和五个音画窗口均通过，最大偏移 0ms。`final/full-v3-hyperframes-candidate.visual-flash.json`：瞬时脉冲 0，持续变化 8。
- `final/full-v3-hyperframes-candidate-review/`：抽取封面退场 8 帧与 b01–b22 稳定读态；预检为 `pending_human_review`，不等同人工终审。
- 当前音频仍是 v7 单请求：`xiaohe2 / pitch 0 / speed -3`、263.568 秒、SHA `1623c5c8f6e98c45b48c32df623b8bb28a27d0b53cf7d5e9f205c753c33928f1`。`audio/narration.mp3` 与它相同，仅为候选渲染复制；声音尚未人工签收。

## 当前下一步（2026-08-20，优先于以下历史记录）

1. 人工完整观看 v3，听开头、2023 分岔、V2/V3/R1、片尾和声纹一致性；看封面退场、资料短读、字幕同步和结尾停留。
2. 声音与画面签收后，写入三段试听结论和六道终审；声音或稿件改动都会使 v3 失效。
3. 只有全部人工门通过后，才可生成 `final/video.mp4`。不发布、不做平台写操作。

旧 8 分钟结构、Arena、“斩杀线”、逐项 benchmark 口播、旧完整音频和旧时间轴都是历史资料，不得回流到当前片。V4 已作为受限的官方文档更新节点进入当前压缩稿，不得扩成榜单、价格或性能结论段落。

## 锁定的故事

```text
2025 年，R1 让世界注意到 DeepSeek
→ 只倒回一次：机器视觉 → 自动化交易 → 幻方的团队与算力积累
→ 2023 年唯一分岔：幻方路线继续，部分工程能力与算力进入独立 DeepSeek
→ 年轻团队、自下而上研究与开源
→ V2 / V3 / R1
→ 公众、开发者、Nature、资本状态
→ 回到团队、论文、代码与继续向右的研究路线
```

这是一支人物介绍片。梁文锋的关键行动是把量化积累的资源交给一条短期回报不清楚的基础研究路线。模型、论文和开源是 DeepSeek 团队的成果；市场与资本只说明这条路线获得了怎样的外部回应。

## 已签收与可复用

- 第 03 章的资源分岔代表段已经人工签收：`final/pilot-branch-2023-route-v3.mp4`。
- SHA-256：`be6b2eead3df0f6c591ca3d97b1f9bcfd572ee0d17e944965366a725bc77aaa1`。
- 可静音复用它的横向路线、主线继续、资源分出与终态停留；不得复用其临时音频或旧字幕时间。
- 根封面 `assets/cover-single-subject-v5-1920x1080.png` 已签收，本轮不重做。

## 当前试听

- 文件：`audio/auditions/xiaohe2-current-script-v7-single-request.mp3`
- 声音：`xiaohe2 / pitch 0 / speed -3`
- 合成：一条完整请求，1,565 TTS 字，零拼接。
- 时长：`263.568s`
- SHA-256：`1623c5c8f6e98c45b48c32df623b8bb28a27d0b53cf7d5e9f205c753c33928f1`
- 表演意图：自然、克制的人物讲述。开场略紧，人物经历舒展，2023 决定放慢，V2/V3/R1 抬起，片尾回落。
- 状态：`generated_unreviewed`。它是当前稿唯一候选，还未被人工听感签收。

## 当前设计

- 当前音轨实测 4 分 23.568 秒；压缩后的技术段只保留故事所需的里程碑，V4 只作为路线仍在更新的官方文档节点，不为延长时长回填旧指标或产品更新。
- 当前节拍为 b01–b22。每一拍都有路线抵达、真实资料短读、一个状态变化和可读的出场交接。
- V3 的效率段顺序固定为：受约束的算力环境 → 效率问题 → 一次正式训练估算 → 未包含项 → R1 的有边界关系带。
- “高端算力获取环境更受约束”只作背景，不写成 DeepSeek 已证实的单一动机，不写成全面 GPU 断供或中美模型胜负。
- 结尾不出现融资数字、估值、Arena、国别排行榜或口号墙。V4 只短读官方文档所列版本名，不承担性能结论。

## 当前代表段返修

- `final/pilot-branch-2023-route-v7-candidate.mp4` 不再可供人工审看：它裁入了上一句“被抬高了”，又在“做研究，做探索”之前截断，导致字幕与口播错位。保留文件和 SHA 仅用于返修审计，不得复用。
- v8 的初版九句字幕仍然按粗粒度时间估计，第一句曾错误地压在 `0.06–0.94s`。现已用 `production-docs/pilot-branch-v8/alignment/whisper-large-v3-token-timing.json` 重排：第一句显示至 `2.90s`，每句在实际开口后约 `0.12s` 才进入；ASR 错识别不进入字幕。“幻方是出资方之一”与“做研究，做探索”的视觉标签也保持在相应口播出现后。
- `final/pilot-branch-2023-route-v8-candidate.mp4` 保留为字幕返修证据，但终段把“独立研究路线”向下移入蓝色支线运行通道，不能再作为审看片。详见 `production-docs/repair-register.json` 的 R002。
- 当前候选为 `final/pilot-branch-2023-route-v9-clearance-candidate.mp4`，HyperFrames 工程仍为 `motion/pilot-branch-v8-hyperframes/`。它使用同一段旁白 `audio/pilot/liangwenfeng-branch-v8-xiaohe2.mp3`，SHA `12eb6a593d03184da774231aeed0660bb92b0cb7054be5709f71d9b51174a691`，从当前完整 v7 单请求音轨的 `79.455–97.595s` 精确裁取，实测 `18.140s`。
- v9 的路线标签在研究优先段开始时淡出，不再下移；资源与出资标签降为背景层，短引“做研究，做探索”拥有独立阅读区。候选 MP4 的 SHA-256 为 `6b238fa961e6ee32423bf60e4100a0d76b9c9d12f4407927a1f3a2699a10683d`，规格为 1920×1080、30fps、18.166667 秒。`final/pilot-branch-2023-route-v9-clearance-candidate.qa.json` 已用该段旁白复核五个窗口，全部 `0ms` 偏移；同 SHA 闪屏扫描为瞬时脉冲 `0`、持续变化 `0`。`final/pilot-branch-2023-route-v9-clearance-motion-review/` 覆盖标签退出、短引入场与终态，但其 `motion-review.json` 正确保持 `pending_human_review`。

## 下一步

1. 人工审看 v9 代表段，重点确认九条字幕均不早于口播，终段的路线不侵入文字阅读区，出资方标签和“做研究，做探索”不早于对应台词；确认后才能将这支已渲染候选作为第 03 章的新版签收依据。
2. 人工完整试听当前 v7，重点听开场、2023 分岔、V2/V3/R1 段、V4 片尾与全程声纹一致性。
3. 获选后将这条相同音频冻结为 `audio/narration.mp3`，并记录选声、SHA 与表演意图。
4. 转录正式音轨，生成唯一字幕映射与 `production-docs/timeline.json`。
5. 为 b01–b22 补齐 schema 1.3 镜头配方、真实素材 SHA、使用范围、入出场稳定策略和字幕安全区，再制作全片 HyperFrames 预览和母版终审。

## 禁止

- 不把未签收 v7 当成正式旁白、时间线或母版。
- 不回用旧完整音频、旧字幕、旧 38 节拍、旧比较图或旧全片时间轴。
- 不把幻方、幻方 AI 和深度求索混成一个主体，不把团队成果算给梁文锋个人。
- 不用整页新闻、GitHub 截图、生成式人物、生成机房或鲜艳图片墙替代事实对象。
- 不发布、不生成平台封面变体、不处理任何平台写操作。
