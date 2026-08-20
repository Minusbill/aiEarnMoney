# 素材清单

状态：代表段素材已核验；全片素材待代表段人工通过后补齐

| ID | 文件/URL | 类型 | 来源 | 权利/许可 | 采集时间 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OR-HOME-01 | `assets/openrouter-home-2026-08-11.png` | 真实截图 | <https://openrouter.ai/> | 公开网页引用截图 | 2026-08-11 22:18 Asia/Shanghai | 封面内的官方页面 | 是 | 1920×1080 Playwright 采集；不外推产品能力 |
| OR-COVER-01 | `assets/cover-openrouter-v6.png` | 编辑合成图 | OR-HOME-01 + `assets/cover-openrouter-v6.html` | 本项目原创排版；原图来源见 OR-HOME-01 | 2026-08-11 | 样片首帧 | 是 | Chromium 以 1920×1080 渲染；中文标题显式禁止换行，标题末字与问号保留安全边距；包含采集日期 |
| OR-COVER-02 | `assets/cover-openrouter-v6-v2.png` | 编辑合成图 | OR-HOME-01 + 修订后的 `assets/cover-openrouter-v6.html` | 本项目原创排版；原图来源见 OR-HOME-01 | 2026-08-12 | 文案一致性修订后的样片首帧 | 是 | Playwright/Chromium 以 1920×1080 渲染；标题统一为“模型一多，接入为什么更复杂？”；SHA-256 `3dd054cf24eda3e7c8ff16892de485d99f0c9679fe18751e96ed6d790a2cb2f8` |
| OR-MODELS-01 | `assets/openrouter-models-2026-08-11.png` | 真实截图 | <https://openrouter.ai/models> | 公开网页引用截图 | 2026-08-11 22:30 Asia/Shanghai | 样片第二镜，真实模型选择实例 | 是 | 1920×1080 Playwright 采集；动态列表与价格不作旁白事实 |
| OR-ANALYSIS-01 | `assets/route-map-02.svg` / `.png` | 编辑图 | 本项目原创，依据 source-notes 的多供应商关系解释 | 本项目原创 | 2026-08-11 | 样片第三镜，解释接口、账单、备用路线 | 是 | 画面内标“编辑分析”；不代表官方系统架构 |
| OR-ANALYSIS-02 | `assets/route-map-03.svg` / `.png` | 编辑图 | 本项目原创，引用官网“one interface”定位 | 本项目原创 | 2026-08-11 | 样片第四镜，解释统一入口 | 是 | 画面内标明官网公开口径 + 编辑关系图 |
| OR-TTS-01 | `audio/pilot-female.mp3` | 音频 | 火山 Seed-TTS 2.0 私有运行时 | 已授权内部运行时 | 2026-08-11 | 当前样片旁白源轨 | 否 | 知性女声 2.0，单轨，`speedRatio=-5`；无密钥写入项目 |
| OR-TTS-02 | `audio/pilot-female-master.wav` | 音频 | OR-TTS-01 + 末尾 0.50 秒静音 + 响度归一化 | 内部制作产物 | 2026-08-11 | 当前样片渲染母带 | 否 | 24kHz 双声道 PCM；目标约 -16 LUFS / -1.5 dBTP；详见 `audio/pilot-audio-lineage.md` |
| OR-TTS-F-V2 | `audio/auditions/linjianvhai-directed.mp3` / `audio/pilot-f-v2-master.wav` | 音频 | 火山 Seed-TTS 2.0 F 试听轨 + 末尾 0.50 秒静音 + 响度归一化 | 已授权内部运行时；复用已生成试听，不重复合成 | 2026-08-12 | 文案一致性修订后的代表段 | 否 | `linjianvhai2`，`speedRatio=-12`；原始轨 48kHz 单声道，母带 24kHz 双声道 PCM；母带 SHA-256 `8d3f3d31de9bae5bd9360064bd5dfdd82d092b4aa75128d827cc16d58547bb6a` |
| OR-TTS-OLD | `audio/pilot.mp3` / `audio/pilot-master.mp3` | 音频 | 火山 Seed-TTS 2.0 私有运行时 | 已授权内部运行时 | 2026-08-11 | 历史对照，不进入当前时间线 | 否 | Vivi 2.0 旧试片；不作为当前听感证据 |

类型说明：真实截图 = 事实素材；编辑图 = 只解释关系；生成图 = 必须标明且不得伪装证据。
