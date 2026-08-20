# 张雪人物片交接

## 2026-08-18 A 声线确认与 V10 正式候选重绑定

- 项目用户确认 A 声线可用。正式旁白为 `audio/narration.mp3`：`xiaohe2`、速度 `-5`、165.576 秒、SHA-256 `95c20a475d0053d1e507f44068a080f1cc5eb0e0a7eb3f4d30895542a154ddc7`。`production-docs/narration.json` 已从 `generated_unreviewed` 改为 `selected_for_final`；盲听选择、成人授权、表演意图和开头/中段/结尾试听记录仍在 `audio/tts-review.json`。
- 当前正式候选为 `final/video.mp4`：1920×1080、30fps、205.120 秒、SHA-256 `c1952e88c12cfc1cd367908bbbc187f3e27b53a490ecc313e425e85ea048c3e9`。它来自 `formal-v10-master-audio-sync.mp4`，仅修复旧 V10 固定的音轨偏移；旧 `final/video.mp4` 与其 QA、闪屏报告已保留为 `*-pre-v10-master-20260818.*`，不删除。
- 当前 QA 为 `final/qa.json`，SHA-256 `14b64e6d2becc4e9224a7bacff3488dcc4b90cec1d5a856be37d7444d2ee5997`：完整解码通过，瞬时闪屏为 0，26 个持续变化仍待人工结论。帧审包 `final/formal-v10-motion-review/` 的 `motion-review.json` SHA-256 为 `8ce9c3f64941a6d170d03889ea037402c54701d40ef81e672bdb32d32722aaf8`，接触表 SHA-256 为 `151b1feaa4893b8588cfc75cb9f257e7aec4aa522ad515bee6ea281ac5ed8fdf`。
- 机器测得响度 `-20.6 LUFS / -0.5 dBTP`。未削波；但真峰值高于方法论试运行目标 `-1 dBTP`，需要在混音终审时决定是否调整，不能写成已通过。
- `production-docs/final-review.json`、`frame-review.md` 和 `repair-register.json` 已绑定当前母版 SHA。六道终审、动态源持续变化（凯越资料 2 项、Race 2 7 项、庆祝资料 7 项）及当前候选的 26 项持续变化均为待人工审核；当前版本不可发布到视频号。

## 2026-08-18 授权确认与 V9r13 新稿盲听包

- 项目用户于 2026-08-18 确认：当前片使用的 2006 采访、凯越/达喀尔与 WorldSSP 动态短派生及其中同步原声，已获视频号发布授权。授权范围仅限本项目、本片当前登记的必要片段和视频号，不扩展到素材二次分发、其他项目或其他平台；详细清单见 `production-docs/asset-manifest.md`。
- 用户已签收当前 `V9r13` 代表段：`final/pilot/story-documentary-v9/candidate-story-spine-v9r13.mp4`，SHA-256 `2c66c1959819a4aa7fb0478483f4ebb0f562eda1ff9b98fdee4e0cd648a90591`。`production-docs/pilot/pilot-review.json` 已为 `passed`，闪屏持续变化逐条绑定项目用户与签收时间；这只关闭代表段门，不等于正式母版或六道终审通过。
- 已按当前 `production-docs/narration.txt`（规范化文本 SHA-256 `d919d3e7e002a45d7f205d35aa17f6bbe923021d1d8763d36d436f6df269087c`）生成独立盲听索引 `audio/auditions/current-script-v9r13-20260818/index.json` 与监听包 `audio/auditions/current-script-v9r13-20260818/listener-package/listener-review.json`。A `162.768` 秒，B `195.456` 秒，C `190.512` 秒；三条均关闭文本缓存，原始音频 SHA 不同，完整解码通过。
- 旧 `current-script-210s-20260817` 试听包和旧 `audio/narration.mp3` 仍只作审计，不能替代本轮选声。本轮尚未选择正式声音；用户选择 A/B/C 后，才生成正式单轨、锁定全片时间轴、渲染母版并走六道终审。

## 2026-08-18 V9r13 片尾标题停留与骑手离场待人工审看

- 当前唯一待人工审看的内部候选为 `final/pilot/story-documentary-v9/candidate-story-spine-v9r13.mp4`：1920×1080、30fps、209.216 秒，SHA-256 `2c66c1959819a4aa7fb0478483f4ebb0f562eda1ff9b98fdee4e0cd648a90591`。它替代 V9r12，不是正式母版，也不解除第三方采访、凯越和 WorldSBK 动态资料的转载授权边界。
- 片尾从 198.767 秒起先显示“回到那句给年轻人的鼓励”，稳定停留约 1.6 秒；标题退出后，像素骑手自 2026 终点沿右端驶离画布，再由 2006 节点展开节目原片。骑手离场是编辑性的“继续向前”，不新增 2026 年之后的年份或事实，也不表示路线倒流。
- QA `final/pilot/story-documentary-v9/qa-v9r13.json`（SHA-256 `8952ecf93b712997d1b8b6fce134669bcb7d3e7e6a87009d9faf491d7825930d`）完整解码通过；H.264/AAC；瞬时闪屏为 0。候选闪屏报告 SHA-256 `a876299fab44c019f01bbb8a2582266fc920719c1c33070435dd2db29cab4f39`，仍有 26 个持续变化待人工逐帧确认；片尾节目原片开始接管的变化为帧 `6047–6053`。帧审包 `final/pilot/story-documentary-v9/motion-review-v9r13/`，报告 SHA-256 `371d5cab944346bd96f0c1d3553b5b6a9a198b9ef5eb4c6be5ecf093cd98d0b2`、接触表 SHA-256 `7ef5d7bbab574bf7a7314304e1f575072b7c23111de92ca26eba5efa9a99b23d`。
- `production-docs/pilot/pilot-review.json` 仍为 `review_required`，所有人工检查与闪屏持续变化均保持 `pending`。在人工完整观看并签收前，禁止生成正式 A/B/C 同稿盲听包、正式旁白、完整母版与任何发布版本。

## 2026-08-18 V9r12 原声、时间线同步与片尾回扣待人工审看

- 当前唯一待人工审看的内部候选为 `final/pilot/story-documentary-v9/candidate-story-spine-v9r12.mp4`：1920×1080、30fps、208.213 秒，SHA-256 `24744784aea04f950e2a11082c28b5705e9b43e0d020fb7203fbef266cd8069f`。它替代 V9r6，不是正式母版，也不解除第三方采访、凯越和 WorldSBK 动态资料的转载授权边界。
- 开场 2.400–6.500 秒的 2006 采访视频原文件没有音轨；V9r12 已同步接入独立 AAC，实测均值 `-17.0 dB`，旁白从第 219 帧开始，不与原声重叠。完整混音仍是内部审看层，不能替代正式声线与总混。
- 职业积累段已与口播重新对齐：职业车队 `520→720`、浙江工厂 `720→840`、重庆造车 `840→880`、造车理解 `880→920`。帧 1974（65.800 秒，2009–2012 起句）骑手已到 2009–2013 节点；帧 2158（71.933 秒，重庆造车）仍向右推进。
- 片尾先回到骑手停在 2026 终点的完整路线，随后由 2006 节点小窗展开节目原片；路线在节目原片成为主阅读对象前淡出。原片派生总长 8.200 秒，含 2.500 秒同源安全末帧。画面上的“有梦想就去追”仅标为节目原片字幕，不能归因为张雪本人语录。
- QA `final/pilot/story-documentary-v9/qa-v9r12.json`（SHA-256 `59f3807f2bfcf25aa8683b2e5ba59e2a19be2915336d604e40c70aaf7ef0ff56`）完整解码通过；H.264/AAC；瞬时闪屏为 0。候选闪屏报告 SHA-256 `8d1c867c470e50b656273a1adc3d5d605f46c23233113bbff738ad3d457e8db6`，仍有 26 个持续变化待人工逐帧确认。帧审包 `final/pilot/story-documentary-v9/motion-review-v9r12/`，报告 SHA-256 `bb8eb6697fed6a9c8f81b41b59b1d6dc574ada463758253c42c029e64f3cd2c2`、接触表 SHA-256 `96cac164111b3d19c00fdd0696eabd90f54fa151431c5894f39cf473d8a340f9`。
- `production-docs/pilot/pilot-review.json` 仍为 `review_required`，所有人工检查与闪屏持续变化均保持 `pending`。在人工完整观看并签收前，禁止生成正式 A/B/C 同稿盲听包、正式旁白、完整母版与任何发布版本。

## 2026-08-18 V9r6 完整年龄节点候选与人工审核门

- 当前唯一待人工审看的内部候选为 `final/pilot/story-documentary-v9/candidate-story-spine-v9r6.mp4`：1920×1080、30fps、204.523 秒，SHA-256 `c6df06fcc80e247d80ffde857bc70253d58e0fba59840c853fb69de52be1a000`。它是候选，不是正式母版，也不解除第三方采访、凯越和 WorldSBK 画面的转载授权边界。
- V9 的主路线已固定为九节点：14 岁 → 16 岁 → 17 岁 → 2006 → 2009–2013 → 2017 → 2023 → 2024.04 → 2026.03。14 岁只点亮独立生活；16、17 岁由同一概念人物推车；到 2006 才换为骑行。骑手只向右推进，并停在 2026 终点；片尾切回 2006 年节目原片是资料回扣，不是时间线倒流。
- 当前帧审包为 `final/pilot/story-documentary-v9/motion-review-v9r6/`：`motion-review.json` SHA-256 `7071647f3958995a2dbc3bea59ceb26bb97fce820e206af8b51238b19f2280d3`，接触表 SHA-256 `5feff3d0355ecd5695f5b0eaf6a56f67bb77ae90ccbf00b966bd0e222a571eec`。早年路线和终点两个 480px 检查帧均已输出。机器状态仍为 `pending_human_review`。
- V9r6 QA 为 `final/pilot/story-documentary-v9/qa-v9r6.json`，SHA-256 `43287a7ada7b342484d400b0af8bc3907e99cc4a25990483106e867fd8ec981c`；完整解码通过。候选成片闪变报告 SHA-256 `05987a4887c987c919c903fc51e7b61058633ff91c7d52fe2b3fc950e3401730`：瞬时闪变为 0，识别 26 个持续画面变化，均已逐条写入 `production-docs/pilot/pilot-review.json`，等待人工在完整播放中判断。
- 静止骑手区域相邻帧差分 YAVG：2006 `0.00895833`、2017 `0.00161111`、2023 `0.0201389`、2024 `0.00995833`、2026 `0.00959596`、片尾终点 `0.000366162`。都低于 `0.021/255`，没有代码层位置抖动；这不替代对资料段、转场和节奏的完整人工观看。
- 出生年月不进主片。当前证据只确认 2006 年节目称张雪当时 19 岁，以及 14、16、17 岁三个行动节点；不能从前者反推出具体出生日期或年份。开场若补充身份信息，优先使用已核验的“19 岁、经营摩托车修理店、想进车队”，不要做百科式生平卡。
- `repair-register.json` 的 `pilot-v9-age-nodes-missing-from-main-route` 已登记为 `fixed_pending_verification`。只有用户完整观看当前 SHA，并确认年龄节点、单一人物、右行路线和片尾回扣成立后，才可关闭；之后才能生成同稿 A/B/C 盲听、选正式声音、锁全片时间线和渲染母版。

## 2026-08-17 V6 路线与字幕安全带复核

- 当前内部候选改为 `final/pilot/story-documentary-v6/candidate-layout-v2.mp4`，126.000 秒，SHA-256 `7df79dc79671216723ad6ce798617350fda35b29e2022ad54b3a41a6120c2621`。旧 `candidate.mp4` 保留为上轮候选，不覆盖。
- 本轮用户要求“横线不要遮挡内容，动画要有效”。已将 V6 固定为上方事实区、中下方骑行区和底部字幕区；道路减薄，骑手只在经过检查点时点亮路线与节点连接杆。资料画面开始时骑手与路线退出。
- 逐帧发现并修正了凯越结果页顶部字幕压标题、工厂资料/WorldSSP 关系/结尾页静态信息压底部字幕、Race 1/Race 2 连线穿过标签。三张 480px 字幕审看与 28 张全分辨率关键帧已输出到 `final/pilot/story-documentary-v6/motion-review-layout-v2/`。
- `qa-layout-v2.json` 通过完整解码、1920×1080、126.000 秒、五窗音画最大偏移 `0ms`、瞬时闪屏 `0`；30 个持续构图变化仍须人工签收。最初重封装误用 `-shortest` 截掉结尾停留，已在 QA 中发现并以音频补静音后重封装，不可使用短版。
- `production-docs/pilot/pilot-review-story-documentary-v6.json` 已绑定当前候选、QA 与帧审 SHA，仍是 `review_required` / `pending_human_review`。`repair-register.json` 的 `pilot-v6-route-and-caption-safety-zones` 保持 `in_progress`，只能由用户完整观看后关闭。
- 未获节目、KOVE 和 WorldSBK 转载授权前，V6 不能作为正式母版或发布版本。

## 2026-08-17 V5 双层人物传记代表段计划

- 用户否决了 V4 继续靠人物精灵、车辆用途和身份标签推进的方向：中段没有资料播放，整体像动态说明板，人物传记的故事感和证据节奏不足。
- 下一版确定为“双层叙事”：横向像素路线缩到画面下方 18%，只承担年龄与身份连续性；2006 采访、2017 共同创业、2023 达喀尔、2024 重庆重新创业和 2026 WorldSSP 从节点打开资料。资料打开后必须成为唯一第一阅读点，不能继续做邮票小窗。
- 完整执行合同已写入 `production-docs/pilot/pixel-documentary-v5-plan.md`。它锁定 31.080 秒临时旁白、933 帧 / 30fps = 31.100 秒视觉时间线、六拍时间码、三项素材门、人物与车辆边界、字幕禁区、资料显示处理、声音计划、验收帧和停止条件。
- 现成可复用素材：V02 2006 采访短引、V05 WorldSSP 安全片段、V07 KOVE MOTO 2023 官方视频安全短引、A50 / A51 2026 工厂回访照片、A60 临时旁白、A61 概念精灵和 S01 非同期声效。第三方视频仍只限内部试片，权利待人工确认。
- 必须先补搜或明确降级的缺口：M1 为 2017 凯越共同创业同年资料，M3 为 2024.04 张雪机车成立 / 早期研发资料。M2 已通过内部代表段动态准入，但未获公开重用边界。A47 / A48 / A56 的 2024 达喀尔图不得顶替 2017 / 2023；A50–A54 的 2026 工厂图不得顶替 2024 成立现场。
- 本轮限量核验已记录在 `production-docs/source-discovery-v5-2026-08-17.md`：V07 来自 KOVE MOTO 官方 2023 视频的连续团队与赛车镜头，动态扫描无候选；它只建立同届凯越团队语境，三车数量仍由 Dakar 官方 C30 承担，且未获公开重用边界。M3 的 2024 中国摩博会采访确认张雪以张雪机车创始人 / 总设计师身份出镜，但页面明示禁止转载；E01 湖南卫视回访未定位到“有梦就去追”的本人时间码且页面含错误赛事归因，当前不采用。M1 仍是唯一继续补搜的缺口。
- `repair-register.json` 已新增 major 问题 `pilot-pixel-route-v4-lacks-evidence-playback-and-biography-rhythm`，保持 `in_progress`。写完计划不算修复；只有 V5 成片、匹配 QA / 帧审和用户完整观看签收才能关闭。
- V5 已重渲并完成当前候选技术预检：`final/pilot/pixel-documentary-v5/candidate.mp4` 的 SHA-256 为 `5a84b7095a5a8db9ea496a5daef8f8615197de4520d40d709d1d43e853d9e516`。P04 已按“路线 → KOVE 官方资料窗 → 三条已越线进度轨”收回，P06 已按“日期钉 → WorldSSP 视频 → Race 1 / Race 2 双日期钉”收回。完整解码、音画对齐（最大 9.333ms）和瞬时闪屏扫描均通过；抽帧与 480px 字幕审阅已更新到同一 SHA。仍待用户完整观看签收，不能生成新 TTS、不能触碰正式 208 秒母版。

## 2026-08-17 A 声线锁定与完整母版预检

- 项目用户已在当前稿 A/B/C 同稿盲听后选择 A。正式旁白是 `audio/narration.mp3`，声线 `xiaohe2`、速度 `-5`，时长 `208.272` 秒，SHA-256 `5c6d40e22f1c452285c23b7966a59183215fc2043e6e62a3ca44dce74ee95845`。开头、中段、结尾的完整盲听决定已写入 `audio/tts-review.json`；不得以旧稿试听包替代。
- 当前完整候选是 `final/video.mp4`，1920x1080、H.264/AAC、`208.300` 秒，SHA-256 `de237aeace3c0a31f2b1502a91eaddf4f25e41530e150a178e441655d371eab5`。`final/qa.json` 已通过完整解码、尺寸、响度（`-16.1 LUFS` / `-1.9 dBTP`）及五个窗口音画对齐（均为 `0ms`）。
- 采访段的本片白字字幕现位于原片底部字幕下方缓冲区，避开顶部节目标题与台标；赛事段字幕留在右上，避开 `Race 2`、左侧排名和底部转播字幕。当前母版对应关键帧审阅包为 `final/motion-review-final-caption-safe/`，其 SHA 已绑定当前候选。
- `production-docs/final-review.json` 已绑定当前成片与闪屏报告 SHA `e8e31046b1160cdcd1ce0cd3f8fbe1830acfffe0e7fa4e1c33e28846feb722a2`。扫描未发现瞬时闪屏，识别 28 个持续画面变化；每项已写明叙事理由、承接机制和中点帧，但均保持 `pending`，不得假称人工通过。
- 当前仍不可发布：一是六道终审及 28 个持续变化待人工签收；二是 `repair-register.json` 的 `redwood-investment-fact-visual-unavailable` 仍为 `release_blocker`。小红书网页端无法显示公司官方笔记，现有《证券日报》转载标题不能替代红杉投资关系的同源事实画面。只能补入用户提供的可核验原帖画面，或删除该段旁白并从选声开始重做；不得用生成图、标题截面或其他融资报道替代。

## 2026-08-17 代表段签收与现稿盲听重启

- 项目用户在完成白字字幕与源片字幕避让修复后，要求继续推进；这次决定绑定 `final/pilot/pilot.mp4` 的 SHA-256 `9a609654977b9d9e2d8ff403f1bb7c79fa81cbcf20b93a3ff222730c729fcf60`。`production-docs/pilot/pilot-review.json` 已记录具名签收、六项检查与四项持续变化处置均为通过。
- 用户签收只覆盖代表段的画面、节奏、临时开场声轨和当前字幕处理。它不选择正式声音，也不解除第三方采访/赛事画面及同期声的使用权利边界。
- 四项用户反馈（旧版抖动、字幕压住源片文字、赛事上下黑边挤压、避碰后字幕消失）已在 `repair-register.json` 绑定当前候选 SHA 并关闭。
- 现稿 A/B/C 已用 `zhangxue-210-xiaohe`、`zhangxue-210-linjianvhai`、`zhangxue-210-nuanyang` 生成，并以 `audio/auditions/current-script-210s-20260817/listener-package/` 交付盲听：A 208.272 秒、B 234.144 秒、C 239.328 秒。三条原始文件同稿哈希均为 `1f7ad60e…`，SHA 各不相同，监听版完成响度对齐与完整解码。A 是唯一接近约 210 秒目标的候选；这不替代完整人听。
- 下一步是项目用户完整盲听 A/B/C 并明确选定标签。只有这一选择写入 `listener-review.json` 后，才可生成正式 `audio/narration.mp3`、锁定全片时间轴并渲染母版。

## 2026-08-17 音频哈希口径纠正

- 前一轮将 `narration.txt` 的原文件 SHA `ac6813…` 与 TTS 的规范化口播 SHA `9b6fc2…` 误判为文本漂移。核验 `normalizeNarrationText()` 后，当前稿和 A/B/C 的请求文本逐字一致，均为 1385 字符、规范化 SHA `9b6fc2aaba285781e640282873eddce0492aea7027c09cf595f5cc4cfb0c0b93`。`ac6813…` 只包含给编辑使用的 `---` 分隔线，TTS 不会朗读。
- 已撤销“文本作废”标记。现有 A/B/C、`audio/narration.mp3` 的真实问题是它们在代表段人工签收前生成，且没有完成新片的完整盲听和三段人听；因此仍不可作为正式声音或母版依据。
- `generate-narration.mjs` 以后同时记录 `sourceFileSha256`（原文件）和 `sourceTextSha256`（规范化口播），并标注哈希口径；试听索引同样记录两种 SHA，防止再次跨口径比较。

## 2026-08-17 现稿音频门与时长压缩

- `generate-voice-auditions.mjs` 新增可选 `generationGate`：当前片要求 `pilot-review.json` 的具名人工 `passed` 签收，以及 `cover.json` 的具名 `qa.status: passed` 后才会发起 TTS。未满足时在写入任何试听资产前直接拒绝；回归测试覆盖拒绝与放行两条路径。
- A 的同稿实测为 238.44 秒，超过“约 210 秒”目标 28.44 秒。正文删去 190 个规范化口播字符，但未动开场前三句、事实主体或赛果归因；压缩后为 1195 字符、808 汉字，按同声线比例预估约 205.7 秒。此值只用于规划，正式时长仍以签收后的新单轨为准。
- 历史 A/B/C 和 `audio/narration.mp3` 现在绑定压缩前的规范化 SHA `9b6fc2…`；当前稿为 `1f7ad60e3e357015498cbb7468fbd0277a50d470b050bc99600dc754a6b827e1`。三条候选均标为 `invalid_script_shortened_after_preapproval`，保留审计，不删除、不复用。
- 当前根封面已有用户签收；代表段仍是 `pending_human_review`。因此此刻不得重生成盲听包、不得选声、不得锁定正式旁白或渲染母版。

## 2026-08-17 白字字幕安全区修复

- 用户指出上一版把本片字幕整体移除是错误取舍：本片仍需有可读字幕，但绝不能盖住采访或赛事源片自带的文字。
- 当前 `final/pilot/pilot.mp4` 已恢复事实段字幕，SHA-256 为 `9a609654977b9d9e2d8ff403f1bb7c79fa81cbcf20b93a3ff222730c729fcf60`，1920x1080、16.300 秒。开场问题由封面主标题承载，不重复叠底部字幕；采访段白字深描边放到右侧原有黑边的中下部；赛事段白字深描边放到右上，避开 `Race 2`、左侧实时排名和底部转播字幕。
- `production-docs/pilot/captions.json` 记录前三句对 `narration.txt` 的字符位置、时间码、显示分行和安全位置。画面显示层只去掉每句的最后一个句末标点；SRT 保留原句标点。字幕不是 ASR 文本，也不替代尚未完成的全片 `production-docs/captions.json`。
- `render-video.mjs` 新增至多两行的逐字字幕显示、白色字芯与深色描边分层合成、逐 beat 坐标，以及与 `sourceTextExclusionZones` 的硬碰撞检查。它会拒绝被改写的分行、越出画布的字幕或进入源片文字禁区的字幕；相应回归测试为 `test-render-video-captions.mjs`。
- 当前 QA：完整解码、1920x1080、H.264/AAC、五窗音轨 `0ms` 偏移、无瞬时闪屏；时间线 16.273 秒与 H.264 16.300 秒输出相差 0.027 秒帧舍入。关键帧审阅材料：`final/pilot/motion-review-white-captions-safe/`，包含 21 张全分辨率帧、接触表以及采访/赛事两张 480px 字幕帧；机器状态仍为 `pending_human_review`。
- 仍不可提前写为已签收：用户须完整播放当前代表段，确认白字字幕、两个硬切、赛事构图变化和最终停留；之后才进入现稿 A/B/C 盲听。

更新：2026-08-17（含本批审稿返修、事实来源补核、口播同步与封面身份参考补齐）

## 2026-08-17 赛事源字幕黑边修复

- 用户反馈代表段赛事画面上下黑边挤压源片字幕。排查确认：研究源 `V03` 为 `1582x720` 的 `2.20:1` 宽画幅，原始 `Race 2`、左侧实时排名和底部中文字幕均完整；问题来自旧派生 `V04` 额外加入顶部信息栏和上下补黑，不是本片字幕层。
- 已淘汰 V04，新建当前赛事派生 `assets/safe/worldssp-race2-8.0-15.4-left-anchor-safe-hold.mp4`（V05，SHA-256 `9dff87cbab9e517bd3106accd230d161763324e3d7039554a2a266800bd2013d`）。它纵向不裁，以左锚定方式只裁去源片最右 `302px` 非核心赛道区域，完整保留 `Race 2`、实时排名、主车群和底部中文字幕；没有顶部标题栏、上下黑边或本片字幕。
- 已将 V05 写入 `production-docs/pilot/timeline.json`、`shot-recipes.json` 和 `asset-manifest.md`，并重渲染代表段。当前 `final/pilot/pilot.mp4` SHA-256 为 `00e66298ed296e1da699c423a2bbf218a5c32eb59e23ac58e0d169d4ffd6b419`，时长 `16.273` 秒。
- 当前代表段 QA 通过完整解码、1920x1080、时长和五窗 `0ms` 音频偏移；无瞬时闪屏。新的关键帧材料为 `final/pilot/motion-review-left-anchor-caption-safe/`，其 SHA 已绑定到 `pilot-review.json`。
- V05 源片扫描识别出 98-99 与 199-210 帧的连续转播构图变化；合成片对应 346-347 与 447-458 帧。已逐帧检查为同一转播追踪，不见叠页、黑场或本片转场，但均保留 `pending`，等待用户完整播放后的人工结论。`check-project.mjs --expect-step 4` 通过；Step 5 只因这两处人工结论和整体代表段签收待完成而未通过。

## 2026-08-17 封面身份参考补齐

- 用户明确要求先让生成图对齐成年张雪，再固定纯纯、两人的互动和多画幅构图。已从三条公开访谈页筛出同一成年张雪的近景：
  - 中国企业家短访谈：`assets/reference-zhangxue-adult-short-interview-portrait-v2-20260817.png`，SHA-256 `74430ad7f948cc7594310866a426b1983e56ba834fde3c3fdfad03237edc4d7c`，来源 https://www.douyin.com/video/7623247645091384627。
  - 中国企业家长访谈：原始封面帧 A27 与脸部裁切 A28，来源 https://www.douyin.com/video/7624520954915343667。
  - 央视新闻专访：原始封面帧 A29 与脸部裁切 A30，来源 https://www.douyin.com/video/7623349138335206706。
- A27–A30 都只作 Image2 内部身份参考，不作封面、正片像素、人物事实证明或转载素材。央视帧中的台标、字幕、帽标和服饰标识明确不进入生成目标。
- 三张近景已无字并置为唯一人物参考输入 `assets/reference-zhangxue-adult-face-set-20260817.jpg`，708x206，SHA-256 `2ad852d388997c8d352764e88403d38ff05d4901d59db8fd148c00a80883b390`。三格均为同一人；该板只锁定脸型、短发、年龄感和自然神态。
- 二十年回访 https://www.douyin.com/video/7624850911654858024 的公开封面为泛场景，不包含张雪，已淘汰，未进入项目资产。
- 已写好并执行 `production-docs/cover-concept-identity-v2-prompt.md`：关系锁定版本输入为“成年张雪参考板 + 纯纯主参考 + 共同维修互动关系图”。16:9、4:3、3:4、9:16 各有原生生成或专用安全源要求，均不得互裁；首轮 16:9 只实际使用前两张参考图，已如实记录。
- V2 生成完成，状态为 `pending_user_review`：16:9 为 `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png`；4:3 为 `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-4x3-1440x1080.png`；3:4 使用已验证的专用安全源导出 `assets/cover-concept-zhangxue-chunchun-identity-lock-3x4-20260817.png`；修正版 9:16 为 `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-9x16-corrected-1080x1920.png`。输入、artifact、尺寸、SHA 与淘汰竖图见提示词和素材台账。
- 这四张都只作概念封面候选，不改 `cover.json`、正式首帧、代表段或正片；也不证明张雪本人、ZXMOTO 820RR 或 WorldSSP 现场。
- 已新增审阅板 `final/cover-review/identity-lock-v2-multiaspect-contact-sheet-20260817.png`，SHA-256 `01df39829a1cc2e945fae2602dae8e4e586823f5d7a4e97698bfb23524e147fe`。它只并列 A32-A35 的四张候选，便于审看人物一致性、共同维修动作和多画幅安全区；审阅规则见 `production-docs/cover-concept-review.md`。

## 2026-08-17 封面候选补充

- 用户明确要求封面采用一张直接生成的完整插画，不堆叠照片、证据卡或分屏；AI 自绘图只用于封面，不进入正片。
- 新候选：`assets/cover-concept-direct-workshop-track-image2-v1-20260817.png`，2048x1152，SHA-256 `49a177a438a29326c0aa2bfee731852186a33aaf09a27aafd79d86af4191fa5c`。纯纯主参考已在 SuperToken Image2 工作台实际上传，参考 SHA `4e9fa6456595962957ed98cdab3b294c3243c98c58bb8d9822b40a36173c3b0b`。
- 图的叙事是纯纯的检查灯与修车人的扳手落在同一发动机点，车间空间连续通向赛道。生成的人和车均为无具名概念对象，不是张雪本人、ZXMOTO 820RR 或 WorldSSP 事实画面。
- 该根图只处于 `pending_user_review`：尚未更新 `cover.json`、`cover-founder-story.html` 或根首帧。多画幅候选已在本文件的“2026-08-17 封面多画幅候选”记录，但同样未签收；签收后才决定是否按“一个生成底图 + 最小标题字层、无其他图片叠加”的方向进入正式封面流程。

## 当前结论

- 唯一主线：张雪从 2006 年主动争取职业入口，到积累造车能力、2017 年与合伙人共同创立凯越、2024 年重新创业，再到 ZXMOTO 820RR 进入 WorldSSP 并赢得葡萄牙站两场分站比赛。
- 中心判断：可验证的励志之处是持续把热爱变成下一步行动，不是“坚持必然成功”。
- Step 0–4 已通过；结构定稿后，Step 5 仍需用当前封面合同与当前开场临时音频重建代表段，再交人工审看。Step 6 全片画面与采集文档门通过。
- Step 7 未通过：三条 TTS 候选基于**旧稿**生成，尚未人工选声，且本批已改稿，需用**新稿**重新生成盲听包后再选声；没有正式 `audio/narration.mp3`。
- 没有渲染完整母版，也没有发布。

## 2026-08-17 现稿代表段重建

- `framework.json` 的时长合同已从遗留的 240 秒同步为约 210 秒；六章规划同步为 15 / 35 / 40 / 40 / 45 / 35 秒。本片实测最终时长仍须以人工选定的正式单轨旁白为准。
- 旧盲听 A 的全文是返修前稿，不能作为现稿的可审计音频来源。已用现稿前三句单独生成临时旁白 `audio/pilot/current-script-opening-xiaohe2.mp3`：94 字，16.464 秒，SHA-256 `53a2054b7b9997e191222170d39f66e1008f6d81d8e5d5f3369186a2a8433319`。该声音只供代表段节奏审看，不是正式选声、正式旁白或盲听候选。
- 代表段已按实测停顿重建：问句停在 4.173 秒，采访为 4.173-8.273 秒，赛事为 8.273-16.273 秒；末尾 0.191 秒无声尾部未进入画面时间线。三个镜头都使用已有来源、SHA 与稳定策略，未加入人工推镜或运行时冻结。
- 新版 `final/pilot/pilot.mp4`：1920x1080，16.300 秒，SHA-256 `f3c48318e7784c7b9b569d76ea87679353ceceb560fde775e879e57714406b33`。`verify-video.mjs` 通过完整解码、尺寸、时长、五个窗口 0ms 音频偏移和瞬时闪屏扫描；125 与 248 帧是待人工确认的全幅硬切。关键帧审阅材料已更新到 `final/pilot/motion-review/`，保持 `pending_human_review`。
- 已修复 `pilot-cover-question` 对 `cover.json` 的过期合同 SHA 引用，并在 `repair-register.json` 登记用户反馈的旧版抖动。该问题仍为 `fixed_pending_verification`，只有用户看完新版代表段后才能关闭。
- 封面概念候选、正式封面合同和人工封面签收状态均未改动；没有生成新版全稿 A/B/C 盲听包、正式 `audio/narration.mp3`、全片时间线或母版。
- `production-docs/voice-audition.json` 已改为现稿专用的 A/B/C 准备规格：新 take ID 和新输出目录会保留旧音频资产；现有 `audio/auditions/index.json` 与监听包已显式标为 `invalid_script_revised`，不得再误选。生成动作仍等待代表段与封面人工签收。

## 2026-08-17 封面多画幅候选

- 用户要求的方向是“一张自绘完整故事图直接作为封面”，不叠真实照片、证据卡、分屏或后期素材；纯纯必须匹配主参考 `小红书运营/品牌资产/纯纯角色参考.png`。这组图只用于封面，不进入正片。
- 已完成本地候选包，审阅板：`final/cover-review/direct-concept-multiaspect-contact-sheet-20260817.png`，SHA-256 `6a970bfab65a9bfdcb7664bba38c8953a971acc16204798d63575cae42e8faa8`。
  - 16:9：`assets/cover-concept-direct-workshop-track-image2-v1-20260817-16x9-1920x1080.png`，SHA-256 `442353bd28faac465daec1d3fcf2a97b52844aefd97475ab6611206ba157650b`。
  - 4:3：`assets/cover-concept-direct-workshop-track-image2-v1-20260817-4x3-1440x1080.png`，SHA-256 `e878809a15e050877f56791608c4a2c714981cca7cb327129447737c408b671a`。
  - 3:4：`assets/cover-concept-direct-workshop-track-image2-v3-20260817-3x4-1080x1440.png`，SHA-256 `4983d7664120497d26329061b77fca1b3d018c6007a57336de0c0e904c2a704b`。
  - 9:16：`assets/cover-concept-direct-workshop-track-image2-v1-20260817-9x16-1080x1920.png`，SHA-256 `2406c1cb2410232883880d69fed45971789a2799f2f2902977288a2808b7f470`。
- 画幅策略：16:9 为原生横图，4:3 为独立安全源，3:4 使用专门生成的 2:3 安全源只裁上下无主体区，9:16 是原生竖图。未用横图硬裁 4:3、3:4 或 9:16。
- 四图都通过人工画面检查：纯纯、无具名成年修车人、通用跑车及前后车轮完整；检查灯、扳手与同一发动机紧固点构成一个可读动作；车间通过门洞连续通向赛道。3:4 曾淘汰两张不合格源：一张前轮跨出安全区，一张将修车人误作女性孩童。
- 仍是 `pending_user_review`：`distribution.json` 为空，尚无实际投放位；没有改动 `cover.json`、正式首帧、代表段或正片。生成的修车人、跑车、车间与赛道不是张雪、ZXMOTO 820RR 或 WorldSSP 事实画面。
- 待用户视觉签收后，仍要处理一项合同冲突：人物介绍片的封面生产合同要求具名人物/车型由真实可核验素材承担事实对象。用户要求的纯生成单图只能作为概念封面方向，不能在不修改合同/增加真实事实层的前提下宣称通过正式封面事实门。

## 本批改动（2026-08-16 审稿返修，已应用）

1. **文风返修 22 处**（AI 味/机械味）：
   - 删除元叙述：稿中“这里必须保留‘与合伙人’几个字”“这句话把他的目标说得很具体”“这段最容易被说错”“把主体分清，不会削弱故事”“可以确认的是”“这个故事最励志的地方”等写稿人自评句子全部删掉或改写成对观众说的话。
   - 纠偏式否定句收敛：原 6 处“不是 X／也不能 Y／不等于 Z”压到 1 处边界句，其余改正面陈述（如“这些节点不能合并成‘十四岁辍学’”改为“这些节点，节目都单独记了下来”）。
   - 模板隐喻与口号词改口语：删“把梦想拆成一扇具体的门”“汇成一条造车路径”“属于同一条协作链”“交给产品、市场和赛道继续回答”；“下一步行动”由 3 次降为结尾 1 次。
   - 结构修正：05 章四连排比“车手负责驾驶…张雪是品牌创始人”拆成三项＋独立短句；02 章“练习是真实发生的”冗余删改。
   - 逐条对照（位置｜原句｜改后｜原因）见 `production-docs/script-修改备注-2026-08-16.md`。
2. **合理性修正 1 处**：06 章删除没有直接证据、且与 1 月 A 轮时序冲突的“赛事之后，资本更频繁地进场”；改为“据《证券日报》报道，2026 年 1 月，浙创投完成了 A 轮领投”。
3. **内容完整性补充（已并入 04 / 05 章）**：
   - 04 章先交代张雪机车在重庆造摩托车，品牌叫 ZXMOTO；820RR 是 ZXMOTO 的三缸跑车。
   - 05 章在葡萄牙站两场赛果之后补入“从公司成立算起，还不到两年”，再以行业通稿的来源层级说“中国摩托车厂商在 WorldSSP 的第一场胜利”。
   - 来源已补入台账 C26–C29：Global Times（品牌关系）、新华网重庆转载《重庆日报》（重庆造车）、Cycle World（三缸运动车型）、Roadracing World 转引中国摩博会通稿（中国厂商 SSP 首胜口径）。WorldSBK 官方只确认 ZXMOTO 自身首胜，没有给出全部中国厂商的历史比较。
4. **字数与时长**：原稿 1116 汉字（约 240 秒预算）→ 当前 947 汉字；目标时长已定为约 210 秒。正式时长只能以选定 TTS 的实测结果为准，当前不补写秒表。
5. **查证但未采用**（理由见备注文档）：重庆晨报“13 年前揣 2 万来重庆”（逆袭叙事，题材卡禁用）；2026-05-02 第三胜（锚点保持葡萄牙站两胜）；凯越机车 2026-06 报警/声明争议（不引入，与“不下结论”边界一致）；平台粉丝数（台账 C25，不进因果）。

## 本批可审阅产物

- 审核稿：`production-docs/script.md`（品牌与车型信息已并入 04 章，成立未满两年与首胜来源层级已并入 05 章）
- 纯口播稿：`production-docs/narration.txt`
- 返修备注：`production-docs/script-修改备注-2026-08-16.md`（22 条逐条对照＋完整性检查＋未采用清单＋已执行的结构决策）
- 根 16:9 封面：`assets/cover-video-1920x1080.png`
  - SHA-256：`998e5baa2b65a57e3d57e7e2388baf0d4c274d6da52c843a25ce4cc6aa1b8849`
  - 2006 年真实张雪采访帧与 WorldSBK 官方 820RR 赛事图承担事实对象；纯纯只承担二次元主持人。
- 多画幅封面审阅板：`final/cover-review/contact-sheet.png`
  - SHA-256：`99c5d0636e84f9baa990c2379457eabcaa69e1fa69e46a60bf4926fcbb963c0f`
  - 九个 profile 均通过 `cover-check.mjs`；人工状态仍为 `pending_human_review`，`distribution.json` 为空，未声明任何平台发布就绪。
- 16.066 秒代表段：`final/pilot/pilot.mp4`
  - SHA-256：`0d6d1933d509b470cec2ac7e26cc14e49fe8c36c9355e8f3fb399c9fb560e8b6`
  - 1920×1080、H.264 + AAC；完整解码通过；五个音频窗口偏移均为 0ms；瞬时闪屏 0。
  - 第 119、242 帧为有意的全幅硬切，仍须人工确认；完整人工清单见 `production-docs/pilot/pilot-review.json`。
- 同稿盲听包（**基于旧稿，本批改稿后需重新生成**）：
  - A：`audio/auditions/listener-package/A.mp3`，原声线 `xiaohe2`，259.032 秒。
  - B：`audio/auditions/listener-package/B.mp3`，原声线 `linjianvhai2`，293.496 秒。
  - C：`audio/auditions/listener-package/C.mp3`，原声线 `nuanyangnv2`，290.208 秒。
  - 代表段临时使用 A 的前 16.05 秒，不代表正式选声。

## 必须保留的事实边界

- 人物是张雪，不是张雪峰。
- 原片分别支持 14 岁开始独立生活、16 岁放弃读书开始修车、17 岁自己开车行，不写“14 岁辍学”。
- 2026 年 3 月 28、29 日是法国车手 Valentin Debise 驾驶 ZXMOTO 820RR，为 ZXMOTO Factory Evan Bros Racing 赢得 WorldSSP 葡萄牙站两场分站比赛。
- 不能写成张雪本人驾驶夺冠，也不能写成 2026 赛季世界总冠军。
- 凯越是张雪与合伙人共同创业；凯越时期的产品和成绩不能全部归到张雪个人，也不能算成后来 ZXMOTO 的成绩。
- 离开凯越原因有不同叙述，本片不替任何一方裁定。
- 红杉中国投资关系有公司官方账号确认，但金额和估值未公开。
- 融资与赛事胜利不建立直接因果关系。
- **本批新增**：张雪机车在重庆造车并使用 ZXMOTO 品牌；820RR 是三缸跑车；“中国品牌在 WorldSSP 的第一场胜利”属于中国摩博会通稿经专业媒体转载的口径，不能写成 WorldSBK 官方完成了全历史比较，也不升级为“打破垄断”或赛季总冠军。

## 外部审稿边界

可请其他模型审查口语自然度、冗余、段间衔接和明显的 AI 套话。审稿意见若涉及事实主体、日期、赛事级别、创业归属、投资金额或因果关系，必须回到 `production-docs/claim-ledger.md` 复核，不能为了更“热血”直接改写。

## 下一断点

2026-08-17 已新增 `production-docs/v5-production-execution-plan.md`：它将素材门 M1–M3、V5 双层人物传记代表段、约 210 秒正片、封面、TTS、终审和停止条件排成单一执行顺序。它不改变脚本、TTS 或成片状态；下一步仍是先完成素材门核验，再新建 V5 专属时间线、字幕和镜头配方。

1. 用当前封面合同与当前开场临时音频重建 `final/pilot/pilot.mp4`，完成机器 QA、闪屏扫描和关键帧审阅证据。该临时音频只供代表段节奏审看，不构成正式选声或正式旁白。
2. 人工审看根 16:9 封面、多画幅审阅板和新版 `final/pilot/pilot.mp4`，完成封面视觉与代表段创作签收。
3. 签收后，用**新稿**（当前 `narration.txt`）重新生成 A/B/C 同稿盲听包，完整盲听后选定正式声音；旧包作废。
4. 上述完成后，才生成正式 `audio/narration.mp3`、锁定实测全片时间轴并渲染完整母版，随后走六道终审。

## 研究证据

事实来源、主张、限制和素材权利边界见 `production-docs/claim-ledger.md` 与 `production-docs/asset-manifest.md`。第三方公开可观看不等于已取得整段转载授权；成片使用范围仍须人工审核。
