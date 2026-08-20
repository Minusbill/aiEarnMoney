# 制片状态

- 目录：`X运营/视频项目/2026-08-18-梁文锋与DeepSeek-人物介绍/`
- 方法论：科普视频口播方法论 v2
- 技术档位：A
- 内容类型：`person_intro`
- 当前故事权威：`production-docs/script.md`、`production-docs/narration.txt`、`production-docs/production-route-v2.md` 与 `production-docs/claim-ledger.md`。旧 8 分钟模型课、Arena、V4 和“斩杀线”均不回流。
- 封面：`assets/cover-single-subject-v5-1920x1080.png` 是已签收的唯一 16:9 根封面。

## 当前全片候选（2026-08-20，布局与字幕修复候选）

- 文件：`final/full-v7-caption-layout-repair-20260820-candidate.mp4`
- SHA-256：`8e2f45f41960ff2fba10e10e6472753b5098a339ec8f9dcedebf8a1f15b8a6c8`
- 规格：1920×1080、30fps、H.264/AAC、187.033 秒。
- 工程：`motion/full-v2-threejs-hyperframes/`；生成器：`production-docs/build-full-v2-threejs.mjs`。
- 工程检查：`npm run check -- --at ... --at-transitions`，Lint、Runtime、Layout、Motion 均为 0 问题，289 个采样点无布局问题，47/47 对比度通过。
- 候选 QA：`final/full-v7-caption-layout-repair-20260820-candidate.qa.json`。完整解码、规格、五个音画窗口均通过，最大音画偏移 0ms；瞬时闪屏 0，6.0 秒有意封面退场持续变化 1 项待人工复核。
- 预检：`final/full-v7-caption-layout-repair-20260820-candidate-motion-review/`，覆盖封面、场景承接、章节标题、模型/成就卡与结尾，状态为 `pending_human_review`。

## 当前声音与字幕

- 唯一完整声音候选：`audio/narration.mp3`；声音为 `xiaohe2 / pitch 0 / speed -3`，187.008 秒，SHA-256：`9f79ec22b8ca7fc9414c076b2d2578d5361a74709d255edd4679a816aca3b755`。
- 状态：`generated_unreviewed`。97 条字幕逐字来自 `narration.txt`，Whisper large-v3 只用于时间定位；当前 `timeline.json` 与 `captions.json` 仍是候选级，不能作为正式发布依据。

## 下一动作

1. 人工完整观看 `full-v7-caption-layout-repair-20260820-candidate.mp4`，重点确认字幕跟口、标题安全区、特效与原画分层、6.0 秒承接和结尾停留。
2. 人工确认声音后，冻结相同音轨为正式旁白并写入选声结论；任何声音返修都会使本候选的字幕和时间轴失效。
3. 仅在六道终审、成人授权确认和平台封面预检都完成后，才生成 `final/video.mp4` 或发布。

## 禁止

- 不把 `full-v7-caption-layout-repair-20260820-candidate.mp4` 改名为 `final/video.mp4`。
- 不把未人工签收的 v7 音频、字幕或候选时间线当成正式母版。
- 不回用旧音频、旧字幕、旧 38 节拍、旧比较图或旧完整时间线。
- 不发布、不生成平台封面变体、不处理任何平台写操作。
