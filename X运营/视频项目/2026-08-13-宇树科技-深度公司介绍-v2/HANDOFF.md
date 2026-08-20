# 宇树科技深度公司介绍 v2 交接

> **当前生产基线（2026-08-16）**：本页下方保留的是按时间追加的历史候选与失败证据，包含已经被事实审计、用户试听和实现审计推翻的状态，不能按“最后一次写到通过”读取。继续本片前，依次以 [返修台账](production-docs/repair-register.json)、`workflow-state.json`、`status.md` 和 `production-docs/final-review.json` 为准。当前**没有**可供发布的全片候选：`rebuild-v12` 和 `rebuild-v13` 均为历史候选，后者没有使用当前的纯纯首帧。正式 `audio/narration.mp3` 是用户选定的 B 单轨，但仍未取得三段人工试听或全片终审，严禁发布。

## 2026-08-16 当前断点（V6.1 静音起帧开场，优先于所有旧开场）

- 当前开场人工审阅对象：`final/rebuild-v13/opening-prelude-v6/unitree-opening-prelude-v6.1-audio-repack-candidate.mp4`，SHA `7d67b3e669ca4730603a271620a339dd9d49f08f6ff43be841449a21bcb2375d`，`1920×1080 / 30fps / 17.467s`。它让纯纯 chibi + Unitree 官网真实 G1/Go2 首帧先稳定停留 `0.6s`，再进入 B 旁白与字幕；首句声音仍约在帧零后 `0.87s` 出现。
- V6 移除了 G1 建立画面上的三张目录卡：标题、来源标签和底部字幕之外不再叠加第二阅读层，真实 G1 动作成为唯一主视觉。V6 的 Remotion 直出文件检出固定 `42.667ms` AAC 延迟，只保留为技术失败证据；V6.1 用同一视频流与带 `0.6s` 静音的旁白参考单独封装 AAC，五窗口音画同步均为 `0ms`。
- V6.1 QA `final/rebuild-v13/opening-prelude-v6/qa-v6.1.json` 通过完整解码、尺寸、音画容器检查和 `transient_pulse=0`；对应帧审在 `final/rebuild-v13/opening-prelude-v6/motion-review-v6.1/`。扫描仍检出三个有意的持续变化（`2.400s`、`4.467s`、`10.667s`），因此状态严格保持 `pending_human_review`。
- 该文件只是开场局部候选，**没有**接入完整母版、没有改变正式 B 音轨、字幕主时钟或步骤 7/9 状态。若人工确认其静音时长和三处状态变化自然，后续接入必须整体重建开场后的音频、字幕与镜头时间，不得只给视频图层追加延迟。
- `opening-prelude-v5`、V6 Remotion 直出和 `opening-current-v3-candidate.mp4` 及各自 QA/帧审仅保留为较早方案或技术失败证据，不能再作为当前候选、全片首帧或发布文件。

## 2026-08-16 历史开场断点（V3，已由上方 V5 取代）

- 当前开场代表段：`final/rebuild-v13/opening-current-v3-candidate.mp4`，SHA `3f38e1d49004e8f184d58b5b861f558f1aaef0d3b7d5a93731d0178b53da08ab`，`1920×1080 / 30fps / 16.853s`。它从纯纯 chibi + Unitree 官网真实 G1/Go2 封面开始，在 `1.8s` 后以不透明切换进入带来源标识的春晚节目窗口，再切入 G1 官网连续动作。
- 当前开场 QA：`final/rebuild-v13/opening-current-v3-qa.json`，完整解码与瞬时闪屏扫描通过，`transient_pulse=0`。帧审位于 `final/rebuild-v13/opening-current-v3-motion-review/`，状态仍为 `pending_human_review`。
- `final/rebuild-v13/unitree-deep-dive-master-v5-b-loudness-candidate.mp4` 是封面接入前的全片渲染，不得再作为当前母版、终审或发布文件。它只保留为全片视觉问题的历史证据。
- 新版镜头配方允许**不承担事实主张**的确定性编辑合成图，通过 `production-docs/cover.json` 和匹配 SHA 证明来源；任何具名产品、人物、活动和数据素材仍必须有直接公开来源和权利边界。该规则由 `test-video-upgrade-contracts.mjs` 覆盖。

## 2026-08-16 当前断点（v12，优先于全部历史记录）

- 唯一当前候选：`final/rebuild-v12/unitree-deep-dive-master-v5-b-streamcopy-candidate.mp4`，SHA `ac96d421561e58c4312f7e068aa810e320cfdd4b98609d4f0d3350ed5804e296`，时长 `371.880s`，`1920×1080 / 30fps`。v11 已发现同行产品画面仍按旧试片比例伸缩，导致 X30 画面与 CRA 字幕短暂错配；v11 仅作失败证据。
- 正式旁白：`audio/narration.mp3`，SHA `cf73192d5cfac1e8a7f19bc2045d2fb279cf4d181a2ac2c3d25b85d4fa97fbf2`，`xiaohe2 / speedRatio -5 / B`。v12 通过 stream copy 封装，未重编码、变速或拼接；五个音画同步窗口均为 `0ms`。
- v12 QA：完整解码、时长、尺寸、音频流和瞬时闪屏扫描通过；`transient_pulse=0`。全部 `32` 个持续变化已逐项写入 `final-review.json`，并抽取到 `final/rebuild-v12/full-transition-motion-review/`，状态均为 `pending`。同行专项抽帧在 `final/rebuild-v12/motion-review-peer-v12/`：CRA、X30、KUAVO、图表与比较边界均与当前字幕对象同一时间点建立，仍待人工连续观看。
- 当前步骤 7、9 均保持失败。步骤 7 缺正式 B 单轨开头、中段、结尾及 `03:42–03:58` 的人工试听；步骤 9 缺 32 个持续变化的中点审阅、完整连续观看和六道终审。`repair-register.json` 的所有问题保持 `open`，不得由机器 QA 或本次抽检关闭。
- 封面分工不变：平台封面使用原有纯纯 chibi + Unitree 官网真实 G1/Go2 的独立重构图；正片首帧使用 2025 春晚的真实节目窗口，右上只保留轻量 `纯纯AI｜原创解读` 角标。

## 2026-08-15 当前断点（已被 2026-08-16 断点取代）

- 当前全量问题、优先级、停止条件与通用沉淀见 [全量问题与返修计划](production-docs/2026-08-15-全量问题与返修计划.md) 和 [返修台账](production-docs/repair-register.json)。不要根据下方旧版“通过”描述恢复旧母版、旧音轨、静帧开场或旧 ASR 字幕。
- 开头已从静态 H1 回顾图改为 CGTN 认证频道的 2025 春晚连续表演候选：<https://www.youtube.com/watch?v=Fw_dSNxhhY4>，页面日期 `2025-01-28`。只使用原片 `72.0–75.2s` 的单一镜头，派生 `assets/official-video/cgtn-unitree-2025-spring-gala-safe-hold-v1.mp4`（SHA `d0b152105c5153e90179fbbcaa37bbd074b70fa7ba72bd3f0429163a44c35393`）在同一文件内保留末态至 `3.88s`；源和派生闪屏扫描均无 `transient_pulse`。此前误记的 YouTube ID `ub2gWviKZpk` 实为 2026 年宇树工厂视频，严禁再当作春晚素材。
- 开头候选 `final/rebuild-v6/opening-spring-g1-candidate.mp4`（SHA `6274e882ffaca8422d679f4a823791a53943554256fc845864234e34c0620f3a`）完成 1920×1080 解码、瞬时闪屏扫描和帧审提取；节目到 G1 为硬切，尚待人工确认。CGTN 的可稳定下载版本仅 `640×360`，因此它在成片中只能作为明确节目窗口，不得伪装为全屏高清。
- 量价图来源说明已移至左上独立留白，`2025 23,037 台` 销量卡与柱体不再被覆盖；只完成 1080p / 480px 帧审，未关闭全片 R007。
- 项目 gate 当前只通过到步骤 6。步骤 7 仍缺与当前正式音轨 SHA 一致的同稿盲听与三段人工试听；步骤 9 仍缺候选母版的持续变化人工结论和完整终审。不能渲染完整母版、不能发布。

## 当前正式候选（2026-08-14）

- `final/video.mp4` 已提升为无入口空白建立帧的 v2 成片，SHA-256 为 `c9f83522b0c655f56c49736eacb41e4233e1cfb88629f7770c1eee0e75dc3031`，时长 662.000 秒、1920x1080、30fps。它与 `final/video-v2-candidate.mp4` 字节一致。
- 旧 `final/video.mp4` 没有删除：已归档为 `final/video-v1-entry-blank-failure.mp4`，SHA-256 `40c81ab053911814c0375f6ed055c5b5caf1b582f9c205e375032c1404e61e65`。对应旧 QA、闪屏报告和 qa-frames 也保留同名 `video-v1-entry-blank-failure-*` 证据，不能再作为当前成片的审阅或发布依据。
- 正式 `final/qa.json` 已对 canonical 文件重跑。完整解码、时长、尺寸和五窗口音画对齐通过；五窗口均为 `0ms`，参考单轨 SHA 为 `46321e1d8b48bc2a08393b637913207a627859b88f21415ff7cf83d6775aee62`。响度测得 `-22.7 LUFS`、真峰值 `-4.8 dBTP`。
- 正式 `final/visual-flash-scan.json` 绑定同一 v2 SHA，扫描 19,860 帧，`transient_pulse=0`，仍有 18 项 `sustained_change`。`production-docs/final-review.json` 已逐项登记叙事理由、全帧不透明承接方式和中点帧，但所有 18 项均保持 `pending`，没有写入任何人工通过。
- 帧审入口为 `final/motion-review-v2/`（全分辨率）和 `final/motion-review-v2-480/`（高反差小窗）；`production-docs/frame-review.md` 绑定这些证据和正式 SHA。当前项目门连续通过步骤 0–7；步骤 9 只因 18 项变化与六道人工终审尚未由人工签收而失败。不得发布、不得把机器扫描通过表述为成片终审通过。

## 当前断点

### 2026-08-14：B v4 单请求整条候选已生成，等待人工复听

- 用户明确选择 `voice-audition-v4` 的 B：`xiaohe2`、`speedRatio -5`，采用“成熟、亲近、思路型科技讲解”的实际 `delivery`、重音和停顿配置。该选择只授权生成整条试听候选，不等于正式音轨通过。
- 新候选为 `audio/auditions/xiaohe-full-v4-b-single-request.mp3`，SHA-256 `db504cef82201a0d138aafb68ca9db50b0ada9802c8ac11c7553ce26059ba257`，654.408 秒、24 kHz 单声道、完整解码通过。对应 `production-docs/narration-v4-b-single-request-candidate.json` 的 `segmentCount=1`、`requestChars=3587`、运行时上限 `6000`、`providerTextCache=false`；因此不含旧正式音轨的三处跨请求接缝。
- `audio/tts-review.json` 仍为 `retest_required`，正式 `audio/narration.mp3`、测量时间线、字幕和成片均未替换。复听包在 `audio/auditions/xiaohe-full-v4-b-single-request-listener-package/`，包含等响度整条监听和 `00:00–00:55`、`03:38–04:02`、`07:16–07:40`、`10:26–10:54` 四段原轨检查范围。必须由用户听完后以候选 SHA 写入开头、两处旧接缝对应位置与结尾结论，才可提升原轨并重建时钟/字幕。

### 2026-08-14：用户签收 B 正式旁白

- 用户确认正式 B 原轨开头 `00:00`、中段 `05:17`、结尾 `09:02` 试听通过，并确认 `xiaohe2` / 小何 2.0 可作为本片已授权成年女声。签收绑定 `audio/narration.mp3` 的 SHA-256 `46321e1d8b48bc2a08393b637913207a627859b88f21415ff7cf83d6775aee62`。
- `audio/tts-review.json` 已更新为 `passed`，仍复用被选中 B 的实际 voice、`speedRatio -5`、表演意图、禁缓存请求和同稿 SHA；没有重新合成、变速或处理音轨。
- 本次只签收旁白。第 5 步代表段的画面、字幕、八项持续变化和节奏仍是 `REVIEW`，全片母版与发布继续阻塞。

### 2026-08-14：全片候选合同复核，真实阻塞收敛到人工声音与代表段签收

- `assets/charts/chart-industry-conditions-2030.png` 的实际 SHA-256 是 `5f1cda91a3789a0bff84aa1144afbf4efbad2c9a4932d4f6ec509d415bfb95f3`。`shot-22-industry-conditions` 和 `shot-23-industry-limit` 已同步到这个实测值；未重画数据图或改动其事实边界。
- `shot-03-product-triad` 到 `shot-04-components` 叙事上确实沿“产品能力轴”从整机型号进入组件，不是章节切换。第 4 镜现已明确保留 `capability-axis`，并把 IM6014 的真实官网主体作为该轴组件节点的唯一事实对象，避免空写 `shared_element`。
- 旁白的四段请求文本、三个接缝空白和规范化原稿可无损重构同一 SHA `3eb2…ab1bd`。此前门禁即使分段审计通过仍附带默认“缺失”诊断；`video-gate.mjs` 现仅在分段确实失败时追加该原因，回归覆盖在 `test-voice-audition-gate.mjs`。
- 当前项目门仍只连续通过步骤 4：第 5 步是 `REVIEW`，第 7 步只剩 B 的成人授权确认与 `00:00`、`05:17`、`09:02` 三段整轨真人感试听。用户选择 B 只代表同稿盲听偏好，不能替代这四项确认；不得渲染十章完整母版或发布。

### 2026-08-14：创始人章节 V8 改用同源显示派生，仍待人工审看

- 当前创始人章节人工审阅对象为 `final/pilot-founder/unitree-founder-evidence-v8-display-derived-candidate.mp4`（43.866 秒，SHA-256 `bacff2460f8a4543d3787566bd92b5edf2abe65aba0b3933d4da23e108f31ebf`）。它不是全片母版，不改变步骤 5/7/9 的状态。
- 已确认的源图修复：V3 仍直接引用两张超长学校页面（`3840×15118` 与 `3840×10392`）；完整 Remotion 渲染会出现浏览器源图解码告警，不能继续作为可靠交付链。V8 改用与 F02/F01 一一对应的等比显示派生 `assets/founder-derived/f02-zstu-full-display-1024w.png`（`1024×4031`，SHA `fabadb742…619ab`）和 `assets/founder-derived/f01-shu-full-display-1024w.png`（`1024×2771`，SHA `d68d2177…71eb`）。派生只缩小显示尺寸，不裁切、重绘或补全；原始 F01/F02 仍是事实锚点。V8 完整渲染不再出现该源图解码告警。
- 已确认的音频修复：V1 由 Remotion 直接封装 AAC，五窗口均检测为稳定滞后 `+42.667ms`（2,048 样本），因此不能使用。V8 使用同一份 `narration-audition-xiaohe2-minus12.wav`（SHA `5e976aa63…808d7`）生成单声道 AAC；五窗口均为 `0ms`，范围 `0ms`，并保留首句，不是用人为提前音频抵消偏移。V2/V3 只保留为历史封装修复证据，不是当前审阅候选。
- 已确认的画面交接：四个场景边界继续使用全幅不透明深色承接层和单一彩色轨；抽帧显示桥接中点不同时暴露两份学校页、学校页与日期线、或日期线与招股书页。当前扫描仍记录 6 个 `sustained_change`，这是承接层的入/出场和新状态建立，均已在 `production-docs/pilot-founder/shot-recipes-v1.json` 绑定中点帧、理由与机制，保持 `pending`。
- V8 QA：完整解码、1920×1080、时长容差、AAC 单声道、`-22.9 LUFS`、五窗口 `0ms` 和 `transient_pulse=0` 通过；QA SHA 为 `78f77c4f799ddf8c23d27b354140e222cfdf07ab200a05f6fc096e32a74d7682`，匹配闪屏报告 SHA 为 `df082cef6410272585354ff35ad728d4aec20f595f5dbd1844ab7fc5bfc61a68`。全分辨率帧审入口为 `final/pilot-founder/motion-review-v8-display-derived-final-sha/`，状态仍为 `pending_human_review`。
- 字幕换句反例：V5 把下一句在切点强制连续拉入，媒体 QA 在第 `1202` 帧检出局部 `transient_pulse`，因此被拒绝；V6/V7 的局部斜坡对照也没有优于当前单读策略。V8 保留上一句短暂释出、下一句稍后进入的处理：桥接期间必须保持单一可读状态，不能以“零空白”为目标叠两句或突现整块字幕。
- 人工仍需确认：桥接的节奏是否自然而非显得停顿；底部字幕是否单行且未挡住来源、人物、XDog 或 `68.7816%`；学校/招股书裁切的阅读边界；试听派生音轨的真人感。该音轨来自完整长稿候选的确定性裁切，不得升级为 `audio/narration.mp3`。

### 2026-08-14：完整盲听选择 B，初始时待三段试听

- 用户在 `audio/auditions/full-long-v2/listener-package/` 的同稿盲听中明确选择 B。选择记录为 `selected_for_final`，A 为 `not_selected`；这只决定正式候选，不把 B 写成真人感通过。
- `audio/narration.mp3` 是 `audio/auditions/xiaohe-full-v2-b.mp3` 的字节级本地复制，二者 SHA-256 都是 `46321e1d8b48bc2a08393b637913207a627859b88f21415ff7cf83d6775aee62`。没有重新调用 TTS，也没有变更语速、音调、停顿或响度。
- 此段记录的是初始选择时的状态：当时开头 `00:00`、中段 `05:17`、结尾 `09:02` 与成人音色确认均为 `pending`。用户随后已完成四项确认，正式结果见本文件顶部“用户签收 B 正式旁白”。

### 2026-08-14：完整盲听防碰撞链已补齐，旧 A/B 仍作废

已确认事实：旧完整长稿 A/B 的原始 MP3 与响度归一化监听 MP3 分别完全相同，不能构成两种表演的比较。相同输出可能来自缓存复用，也可能是当前接口或音色没有把表演控制落实到输出；现有证据不足以在两者之间归因。

共享生产链已升级到 `v2.9.2`：每个试听候选关闭文本缓存、生成独立 `section_id` 和本地表演指纹；候选生成器会在响度归一化前拒绝任意相同的原始音频 SHA；最终单轨 gate 还会核对被选候选的实际 voice、语速、表演意图、禁缓存记录和请求身份。离线假上游证明 `context_texts`、`section_id` 与 `cache_config.use_cache=false` 确实进入火山流式请求；它不证明当前账号的提示控制已带来更好的真人感。

旧 `audio/auditions/full-long/` 保持 `invalid_cache_collision`，不得再听选或进入正式单轨。新的 `audio/auditions/full-long-v2/` 已于 2026-08-14 生成：A/B 均为 `xiaohe2`、`speedRatio -5`、同一规范化稿 SHA `3eb2…ab1bd`，每条请求都记录独立 `sectionId`、表演指纹和 `providerTextCache=false`。原始 MP3 SHA 分别为 A `af1eb287…ef30`、B `46321e1d…ee62`，不再碰撞；监听包最初为 `pending_human_listening`，用户随后选择并签收 B，正式结果见顶部签收记录。该链只证明候选可比较，不外推到其他音色或旁白。

口播已更新为 v2.4。项目门连续通过步骤 0–4。代表段已按 v2.4 审核文稿、实测火山女声、纯纯专用首帧、底部单行字幕、G1 官网实拍和 Go2 单镜头安全派生重做；当前 v30 已完成解码、音画同步、关键帧预检与同 SHA 闪屏扫描，但没有人工确认前不铺完整 10 章。

`final/pilot/pilot-v25-candidate.mp4`（20.400 秒，SHA-256 `778679293c6859908d08858681bb0c06fbd587e97f67b2f5ebeb559f51baae25`）保留为 v2.3 历史候选，不能签收 v2.4。当前人工审阅对象是 `final/pilot/pilot-v30-go2-safe-sync-candidate.mp4`（26.067 秒，SHA-256 `b5270957989f47d1a3edfc04e75860635cf79b0d1565d6c54d82163915c6a67e`）；它不是发布成片，也没有逐项人工通过。匹配扫描报告没有 `transient_pulse`，列出 8 项 `sustained_change`，全部仍为 `pending`。G1 使用区间 `0.000–4.170s` 在首个原片变化 `7.420s` 前结束；Go2 只使用新派生 `go2-shot-a-safe-hold.mp4` 的 `0.000–2.740s`，派生源无扫描候选。它裁掉原片第 6、66、120 帧附近的三个镜位切换，并在同一文件内复制安全末帧，避免运行时冻结回跳。旧 v28/v29 继续保留为失败证据。用户此前基于 v28 表示“还好，可以继续推进”，只允许制作准备；该反馈不能迁移成对 v30 的人工通过，边界见 `production-docs/pilot/production-clearance.md`。

完整片旁白新增一条待试听候选：`audio/auditions/xiaohe-full-rate-minus12-boundary-v2.mp3`（11:54.404 秒，SHA-256 `06d0a6e3abfaf86d79d118810b6b56cc432be41076a252025212bb6521378694`）。它仍是火山女声 `xiaohe2`、`speedRatio -12`，未覆盖 `audio/narration.mp3`，也不改变代表段或全片的未通过状态。对应 manifest 明确记录四个请求段和三个接缝：第 2→3 段的原稿空行写为 `0.42s` 静音，第 1→2、3→4 的字符上限接缝各写为 `0.16s` 短桥接；“请求文本 + 接缝空白”可还原规范化稿 SHA `3eb2…ab1bd`。旧 `xiaohe-full-rate-minus12.mp3` 少了这条气口，保留作失败证据，禁止进入正式时间线。

试听入口：等响度整轨 `audio/auditions/xiaohe-full-rate-minus12-boundary-v2-listener.mp3`（-16.3 LUFS）及便于听看的 45 秒开头、50 秒数据中段、55 秒结尾切片。它们仅用来判断真人感和语速，不能作为正式成片音轨。

## v33 产品证据段（当前候选：解决 B2 双状态可读）

- 当前候选：`final/pilot-product/unitree-product-evidence-v33-single-reading-candidate.mp4`，40.067 秒，SHA-256 `76466b0a19a5d891e181c7f5d973c146603a5d7f7436965cedce8d83d633f370`。这是当前产品章节人工审阅对象；v30–v32 只保留为同步、白闪和 B2 交接问题的历史证据，不能再拿来签收。
- 已确认的修复：v32 的 B2 跑动安全源没有白闪，但仍带网页页眉与跑动区，转场期间形成两个可读状态。v33 用独立派生 `motion-runtime/public/unitree-product-v30/b2-outdoor-framed-safe-v33.mp4`（SHA `6d00fdcc0f20540bac457a5b42abb8e41dc5939f934b476701d0807e52e909b7`）移除网页导航残留，并改为“B2 首屏 → 完整深色桥接 → 全幅 B2 跑动 → 完整深色桥接 → 招股书参数页”。源扫描 `final/pilot-product/b2-outdoor-framed-safe-v33-visual-flash-scan.json` 无阈值候选；它仍不能替代人工观看。
- 配方与动态源准入：`production-docs/pilot-product/shot-recipes-v33.json` 是 v33 的唯一镜头合同。它保留 G1、Go2、B2 参数页的 v32 实现与事实边界，逐项登记三个网页安全派生与新 B2 派生的 SHA、扫描报告 SHA、`usedRange`、稳定入出场策略；新生成的三个网页安全派生扫描报告均为零候选。不可再只写原始网页录屏 URL 或以候选成片扫描替代派生源准入。
- 当前 QA：`final/pilot-product/unitree-product-evidence-v33-single-reading-candidate-qa.json` 通过容器、完整解码、1920×1080、时长、AAC、五窗口 `0ms` 音画同步、`-17.1 LUFS` 与 `-2.9 dBTP`。同 SHA 报告 `unitree-product-evidence-v33-single-reading-candidate-qa-visual-flash-scan.json` 记录 `0` 个 `transient_pulse` 和 `9` 个 `sustained_change`。9 项均已绑定理由、不透明承接机制和中点帧，但人工结论、审阅人和时间保持为空，因此状态仅为 `pending_human_review`。
- 帧审入口：`final/pilot-product/motion-review-v33-single-reading-final-sha/` 覆盖 B2 两个桥接、跑动建立、参数页建立和章节收束；`motion-review-v33-b2-exit-adjacent/` 覆盖 B2 退出相邻帧。前者关联最终 SHA；后者是早期同实现抽样，不能替代最终候选的人工审阅。
- 新规则：扫描无白闪只说明没有达到阈值的脉冲，**不证明交接可读**。交接期只允许一个主要可读的页面、产品状态或参数状态；不同状态没有诚实可交接对象时，先用完整不透明桥接或明确硬切，而不是用半透明叠加把两个状态同时留给观众。稳定的明确 A/B 对照仍可并列，但要有清晰角色、来源和边界。这个规则不禁止有叙事目的的场景变化，仍由人按中点帧判断是否自然。
- 旁白和版式：继续复用火山女声 `xiaohe2`、`speedRatio -12` 的同源单轨片段，不重新调用 TTS。字幕保持底部单行安全区。B2 表格先给完整上下文，再连续推进并框住 B2 单行；G1 价格/尺寸分别回到招股书 p136 / p101，B2 的 `>40kg` 与 `IP68` 只引用 p103 的 B2 行，明确排除 B2-W 的 IP67。

## 产品镜头保留决定（2026-08-14）

用户明确要求此前已经做好的真实产品视频镜头不得在后续 3D 升级中丢失。后续母版的产品主线必须复用 G1、Go2、B2 的官网真实动作、安全网页操作和 v33 单读桥接；新 `spatial-atlas` 仅是待审的短解释候选，不能替代产品章。历史导出仍全部保留，但白闪、叠读、旧页面或 recipe/runtime 不匹配的候选只能作为问题证据，不能直接回填。逐项资产、职责和集成检查见 `production-docs/product-sequence-preservation.md`。

为验证上述保留决定已能落到运行时，新增静音局部试片 `final/pilot-product/unitree-product-motion-bridge-v1.mp4`（20.053 秒，SHA-256 `40c1e1aefcfe571704f8f25d0b77087e2195118cf1eda2a4d64f10c4f9d13c63`）。它使用已有 G1、Go2、B2 安全动态源与不透明桥接；首轮发现各段的透明淡入导致首帧空黑，已移除，并将当前 G1 / Go2 网页安全源以同 SHA 运行时副本接入。机器 QA 与闪屏扫描通过，关键帧已抽取；状态仍是 `pending_human_review`，不改变步骤 07、09 的失败状态。

## 延长产品动作候选（v42，待人工审看）

用户希望的是增加真实产品动作的展示时长，而不是延长转场或静态停留。新增 `final/pilot-product/unitree-product-motion-bridge-v42-extended-continuity.mp4`：28.309 秒、1920×1080、SHA-256 `315264ebb0c1c198c8418a4ccb9b0d7e2875a338f2154a3f87336009e89ce402`。动作时间为 G1 7.2 秒、Go2 岩石地形 5.2 秒、B2 楼梯 11.06 秒；产品网页各 2.4 秒。每个状态变化只在上一真实画面上短暂压暗、模糊，避免独立黑页和双状态叠读；B2 结束在同一安全源的 0.6 秒末态。

该候选通过容器、完整解码、尺寸、时长容差和 `transient_pulse=0`；候选闪屏报告仍有 4 个 `sustained_change`，源片 Go2 有 4 个、B2 有 27 个持续变化，所有人工结论保持 `pending`。来源与边界已经进入 `production-docs/asset-manifest.md`；镜头合同是 `production-docs/pilot-product/timeline-v42-extended-continuity.json` 与 `shot-recipes-v42-extended-continuity.json`。Go2 只称“岩石地形演示”，B2 画面含工作人员与牵引线，只称官网公开楼梯演示。它是静音局部候选，不接入完整母版、不取代 v33 参数证据，也不改变步骤 07、09 的失败状态。

## 产品动作蒙太奇（v43，当前偏好，待人工审看）

复看 v42 的“动作后接官网页”结构后，确定官网页不应成为动作演示的固定收尾：它会中断沉浸，且在没有定位、规格或价格旁白时没有新信息。新候选 `final/pilot-product/unitree-product-motion-montage-v43-no-page-interrupt.mp4`（23.509 秒、1920×1080、SHA-256 `30b3534636b1cf9cf05103381c4db0cb5fcd92f44e3ba163075fb27bda6ac10b`）直接按 `G1 官网公开动作 7.2 秒 → Go2 岩石地形演示 5.2 秒 → B2 楼梯演示 11.06 秒` 展示。型号由克制的事实标签建立；不同型号之间为硬切，不做共享对象或同现场暗示。

技术 QA 已通过完整解码、尺寸、时长容差与 `transient_pulse=0`；关键帧在 `final/pilot-product/motion-review-v43-no-page-interrupt/`，状态为 `pending_human_review`。官网页被保留，未来只在正式口播解释产品定位、规格、价格或公开功能的对应 beat 使用。时序和事实边界见 `production-docs/pilot-product/timeline-v43-no-page-interrupt.json` 与 `shot-recipes-v43-no-page-interrupt.json`；这不改变步骤 07、09 未通过的状态，也不授权完整母版渲染。

## 开场事实与编辑边界

- 已确认：招股意向书披露，2025 年初春晚演出使公司在全国范围内的品牌知名度与关注度持续提升。
- 可用口播：`2025 年春晚，把宇树推到了全国观众面前。可它真的只会跳秧歌吗？`
- 编辑观察：跳舞成为醒目标签，可能遮住公众对公司产品和经营的理解。
- 不可写：所有人第一次在春晚认识宇树；公众长期普遍认为宇树只会跳舞；任何没有调查证据的比例或持续时长。
- 型号边界：春晚对象是 H1，后续主要产品对象之一是 G1。两者不能伪装成同一机器人做共享元素 Morph。

## 已完成资产

1. `production-docs/script.md`：v2.3 完整 10 章逐字稿；只改口播说法，未重做 TTS。
2. `production-docs/script-review.md`：三钩子、事实/编辑边界、气口和型号约束。
3. `production-docs/beat-map.md`：13 拍全片连续关系，代表段三处接缝展开。
4. `production-docs/pilot/timeline.json` 与 `shot-recipes.json`：按 B 原轨与本地 ASR 锁定的五镜时序和镜头合同。
5. `assets/official-h1-spring-gala.jpg`：Unitree H1 春晚官方回顾图，SHA-256 `81c5a92d7803872199c4c38a114c5ee31eeaca8ff36345dc281ce25f8eb7d372`。
6. `assets/cover-video-1920x1080.png`：新版纯纯 + Unitree G1 / Go2 横版封面候选，SHA-256 `1f4fad1636a259f44ed27596c2d5c34d93ef021b29d7b2898af9aa8e339dd27c`；仍待人工审美签收。
7. `assets/official-video/g1-learning.mp4`：Unitree G1 官网公开视频项目副本，SHA-256 `50c7396cac40c59d3ca6b83a3262261e015831409dd23ae92160e2abc93f08e1`；v30 连续使用原片 `00:00–00:04.17`。
8. `assets/official-video/go2-shot-a-safe-hold.mp4`：Go2 官方视频的单镜头安全派生，SHA-256 `de14e82b00cce313bb16a6ac32656a7d7cb4b43fc5d028e3ecfd51e9c2d01496`；只保留原片第 7–65 帧并复制安全末帧。扫描报告 SHA-256 `75d2349723e2d8eb8d374ed0ccbc94f27755626e0f4d940907092099c303d3db`。

## 新版封面修订状态（2026-08-13）

- 新版根 `16:9` 封面候选：`assets/cover-video-1920x1080.png`，1920×1080，SHA-256 `1f4fad1636a259f44ed27596c2d5c34d93ef021b29d7b2898af9aa8e339dd27c`，`qa.status: pending_human_review`。
- 构图：左侧标题安全区；右侧纯纯、Unitree G1 与 Go2 自然同框；不使用暂停键、网页卡片或产品截图卡。型号和 `unitree.com` 只作无框编辑标注。
- 事实素材：G1 来自官网 3840×2160 首屏原图，确定性移除背景后仍保留完整手脚；Go2 使用官网透明 PNG；纯纯使用 Image2 主持人原图的连通背景移除派生。各自原件、SHA、直接 URL 与派生操作均写入 `cover.json` 和 `asset-manifest.md`。
- 共享能力：封面合同与渲染器增加受控 `layout.presentation: cutout_group`。它当前只支持根 `16:9`、恰好两个官方透明产品主体和一个透明主持人；合同强制 `contain`、真实透明像素和来源绑定。旧封面默认 `card` 不变。
- 机器与本地审看：合同回归 `17/17`、渲染回归 `7/7`；1920×1080 与 480×270 缩略图均已检查，无截字、英文词内断行、主体残缺、标题遮挡或两套事实画面叠压。审美仍需用户签收，机器结果不能代替人工。

- Image2 横版审美候选：`assets/chunchun-g1-go2-landscape-image2-v1.png`，实际尺寸 `2048×1152`，SHA-256 `65cb2a66c067ee130ba7994403c0c77f9377f0b9add063dcc988eb6dacd1794b`。
- 已确认的视觉结果：左侧有完整标题留白；纯纯、人形机器人和四足机器人轮廓完整，彼此没有融合或遮挡；图内没有生成文字。该判断只适用于当前 `16:9` 原图，不外推到最终标题排版或其他平台。
- 事实边界：图中的机器人是 Image2 生成对象，不能作为 Unitree G1/Go2 的官方事实素材，也不能仅靠免责声明通过封面事实对象门。它目前只能做构图参考或非具名编辑插画；正式宇树封面仍须让可见的具名产品来自 Unitree 官方真实素材。
- 多平台状态：`production-docs/distribution.json` 仍未声明发布目标。这张图没有完成 B站/抖音 `4:3` 或抖音/小红书候选 `3:4` 适配，不得截图、中心裁切或声称全平台可用。
- 后续顺序：先确认实际发布展示位；再为 `16:9`、`4:3`、`3:4` 分别规划标题安全区、事实区和主体区。横版可继续作为审美参考，`4:3` 需重排图层或原生生图，`3:4` 需原生竖版构图；每个展示位独立输出和人工审核。

## 同声盲听包

- 监听 A：`audio/auditions/pilot-speed-listener-package/A.mp3`，10.680 秒。
- 监听 B：`audio/auditions/pilot-speed-listener-package/B.mp3`，11.616 秒。
- 两条均为 `xiaohe2`、同一文稿与同一表演指令，只比较 `speedRatio -4/-5`。
- 盲听映射仅存在于 `audio/auditions/pilot-speed-index.json`，面向用户不提前揭示。
- 用户选择 B：`xiaohe2`、`speedRatio -5`。选择记录在 `listener-review.json`；只证明相同音色下的语速偏好，不等于完整真人感通过。
- B 原轨只做 `+3.5 dB` 线性增益，未变速、变调、改停顿或限幅；前置 2.000 秒 PCM 静音后成为代表段参考音轨。

## 当前代表段证据

### v2.4 / v30 官网实拍候选（机器通过，尚待人工审）

- 旁白：`audio/pilot-narration-v2.4-xiaohe-timeline.wav`，`xiaohe2`、`speedRatio -5`、前置精确 `2.000` 秒静音，完整时间轴 26.048 秒，SHA-256 `a121ad09c61f33dd14ac05b4740f2f7423c852975c2aaa88657dc5fd4f1104fa`。
- 字幕：`production-docs/alignment/pilot-v24-caption-alignment.json`；Whisper 只提供句群时间，字幕文案来自审核稿，不采纳其对“宇树、秧歌、G1、Go2”的误识别。
- 画面：`pilot-09` 用 G1 官网连续动作建立第一种产品形态；`pilot-10` 先连续接入同一 G1 源片，再用不透明硬边编辑环形遮罩揭示 Go2。Go2 来自单镜头安全派生，动作后在同一源内停留；编辑取景在停留前落稳，不再运行时切换到另一冻结源。
- 事实边界：官网视频是编辑性引用，未取得转授权，不暗示宇树背书或性能复现；环形遮罩不是 Morph，不表示两个型号同一现场，也不做半透明叠影。
- 成片与 QA：`final/pilot/pilot-v30-go2-safe-sync-candidate.mp4`，SHA-256 `b5270957989f47d1a3edfc04e75860635cf79b0d1565d6c54d82163915c6a67e`；QA 完整解码、1920×1080、时长容差、五窗口 `0ms` 音画同步和 `transient_pulse=0` 均通过。
- 关键帧预检：`final/pilot/pilot-v30-go2-safe-sync-motion-review/`，包含 44 个全分辨率帧，覆盖全部 8 个扫描点、环形揭示和 Go2 末态；工具仍标为 `pending_human_review`。交付编码帧 744–781 的相邻帧差分最大平均亮度差为 `0.0242323/255`，结构化证据见 `final/pilot/pilot-v30-go2-safe-final-hold-diff.json`；该数据不能替代真人观看。
- 待完成：用户的真人感/审美结论。所有人工项仍为 `pending`。

### v2.3 文稿 / v25 视觉历史候选

- 成片：`final/pilot/pilot-v25-candidate.mp4`
- 成片 SHA-256：`778679293c6859908d08858681bb0c06fbd587e97f67b2f5ebeb559f51baae25`
- 视觉母版：`motion-runtime/out/unitree-deep-dive-pilot-v25-visual.mp4`，只作为候选的视觉来源；成片音频明确映射至 v2.3 时间线单轨。
- 口播：`audio/pilot-narration-v2.3-xiaohe-timeline.wav`；`xiaohe2`、`speedRatio -5`，前置精确 `2.000s` 静音；原轨只做 `+3.7dB` 固定线性增益，未变速、变调、编辑停顿或加限幅。
- 文稿：`production-docs/pilot/narration.txt`，逐字使用 v2.3 优化后的七句开场，未回退旧文案。
- 字幕：底部居中安全区单行显示，逐句文字来自审核稿而非 Whisper 误识别文本；实测句群边界为 `02.00 / 06.16 / 08.32 / 11.88 / 13.72 / 16.28 / 17.96 / 20.28`。
- 证据版式修订：H1 官方春晚图的原生英文不再承担阅读任务。片内中文证据文字固定在左侧浅色实底；H1 机器人主体留在右侧事实窗。开场和编辑镜中的原图英文均由暗化保护层降为背景信息，来源和底部字幕分开。
- 媒体 QA：`final/pilot/pilot-v25-candidate-qa.json`；完整解码、1920×1080、20.400 秒、`-18.8 LUFS`、`-1.2 dBTP`。参考音轨五窗口最大偏移 `0ms`、范围 `0ms`。
- 运动预检：`final/pilot/pilot-v25-motion-review/`，30 个全分辨率帧和 contact sheet 都绑定候选成片 SHA；工具状态仍为 `pending_human_review`。
- 人工状态：`production-docs/pilot/pilot-review.json` 明确绑定新候选 SHA，所有六项检查仍为 `pending`。机器同步、解码或抽帧不代表真人感、节奏或画面质量已通过。

### v2.2 旧证据（不可签收新稿）

- 成片：`final/pilot/pilot.mp4`
- 成片 SHA-256：`2abc24c5fe9628afeac677243e83812672e70cc551d125af40698122492162a7`
- QA：`final/pilot/qa.json`；完整解码、1920×1080、13.633 秒、`-18.5 LUFS`、`-1.8 dBTP`
- 音画同步：五窗口最大偏移 `0ms`、范围 `0ms`
- 句群边界：`02.00 / 06.60 / 08.80 / 11.20 / 13.60`
- 运动预检：`final/pilot/motion-review/`，20 个全分辨率帧绑定成片 SHA
- 终态停留：无损 Remotion 帧 380→389、389→400、400→407 像素差均为 `0`
- 人工状态：`production-docs/pilot/pilot-review.json` 保持 `pending`，没有伪造通过

## 已运行验证

```bash
node 运营系统/文风检查.mjs X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/production-docs/script.md
node X运营/运营系统/cover-check.mjs X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/production-docs/cover.json --root X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2 --profile video
node X运营/运营系统/test-cover-check.mjs
node X运营/视频项目/check-project.mjs X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2 --expect-step 4 --write-state
node X运营/视频项目/verify-video.mjs X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/final/pilot/pilot.mp4 --output X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/final/pilot/qa.json --expected-duration 13.616 --expect-width 1920 --expect-height 1080 --reference-audio X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/audio/pilot-narration-xiaohe-selected.wav --max-audio-offset-ms 20
node /Users/bill/.codex/skills/motion-preflight/scripts/review-motion-frames.mjs X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/final/pilot/pilot.mp4 --frames 0,26,35,55,90,150,198,218,245,270,292,320,329,336,346,360,380,389,400,407 --output X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2/final/pilot/motion-review --force
'/Users/bill/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3' /Users/bill/.codex/skills/.system/skill-creator/scripts/quick_validate.py /Users/bill/.agents/skills/chunchunai-explainer-video
git diff --check
```

结果：方法论与 runbook 已同步到 v2.9.2；闪屏扫描、视频升级合同、代表段门与平台封面门 focused 回归通过，新增旁白盲听 gate 与私有 TTS 流式请求夹具回归通过，motion-runtime TypeScript 检查通过，`chunchunai-explainer-video` 官方 Skill 校验返回 `Skill is valid!`。项目门连续通过到步骤 4；步骤 5 只因 v30 的六项人工检查、8 个持续变化审阅以及具名时间结论仍为空而失败，没有手改状态求全绿。

## 下一步

1. 依据用户已给出的制作放行，采集公开、无认证的 Unitree、校友与海外路线素材，并把实际文件 SHA 进入素材台账。
2. 用招股书原始页和可计算数据生成收入结构、量价、利润现金流、同行、行业边界和估值口径图；每张图显示时期、单位、来源和“纯纯AI｜原创制图”。
3. 以正式全片火山单轨的实际时长生成字幕时间线、全片镜头合同和 Remotion 成片组件；不从旧 `UnitreeIssuerFullFilm` 借用未覆盖本稿的时序或事实。
4. 仍需逐项审看 v30 的开场声音、字幕、8 个持续变化、转场和产品标签。步骤 5 未完成前，不渲染完整十章母片，也不把“继续推进”写成完整终审通过。

## 停止条件

声音仍像念稿、H1/G1 混淆、页面抖动或卡半屏、字幕不同步或换行不当、两套可读页面叠压、焦点框偏移、图表不可读，任何一项出现都停止铺全片并返回对应工序。
