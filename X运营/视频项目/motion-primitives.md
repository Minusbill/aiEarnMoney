# 运动原语薄库

规则：每支片只用 2–4 种；原语来自内容动词。
入库条件：至少 1 条本项目成功帧或时间码证据。未达标的标为「候选」。

| ID | 证明什么 | 素材 | 典型时长 | 状态 | 证据 |
| --- | --- | --- | --- | --- | --- |
| `reveal-path` | 流程/依赖被逐步画出 | 分步图层或矢量 | 1.5–4s | 候选 | 待 v5 代表段 |
| `compare-scan` | A/B 或前后对照 | 双状态图 | 1–3s | 候选 | 待实测 |
| `ui-state-toggle` | 产品界面状态变化 | 同页采集+切片+layout | 1–3s | 候选 | 待档位 B |
| `highlight-callout` | 数字/控件被点名 | 真实界面或来源图 | 0.8–2s | 试用于 OpenRouter v4 红框思路；本库待自有帧 | 参考样片拆解机制，非像素复用 |
| `relation-grow` | 关系图生长 | 原创图+编辑分析 | 2–5s | 候选 | 待实测 |
| `collage-assemble` | 抽象机制从空场逐件建立 | 经三闸门确认的非证据纸拼贴 B-roll | 3–10s | 候选 | `gbro-collage-broll-接入规范.md`；待首条 16:9 样片 |
| `focus-push` | 注意力落到一点 | ≤1.5% 安全推镜 | 2–6s | 候选 | 禁止用于密集文字截图的低幅度 `zoompan`；产品界面优先稳定停住或录制真实滚动/缩放；禁用裁切字/来源 |
| `brand-bar-wipe` | 章节切换、阅读方向 | 不透明品牌色条 | 0.4–0.6s | 已在 OpenRouter v4 转场使用 | `final/openrouter-60s-vivi2-v4/qa/` 转场中点帧 |
| `shared-element-handoff` | 同一对象从已建立状态进入下一解释状态 | 同一真实对象切片或编辑对象 ID + 两端空间坐标 | 1.5–3s | 工程已跑通，创作待认可 | `motion-runtime/out/shared-element-handoff-demo.mp4`、`out/shared-element-handoff-review/`；抽象演示，不证明产品镜头 |
| `spatial-product-parallax` | 真实产品主体进入有前后景与景深的展示空间 | 官方透明主体 + 代码台面/光线/景深 | 4–8s | 工程已跑通，创作待认可 | `motion-runtime/out/unitree-product-parallax-v4.mp4`、`out/unitree-product-parallax-v4-review/`；只证明 2.5D 空间镜头，不证明真实可旋转三维模型 |
| `spatial-volume-price` | 用空间量级表达单一销量序列，同时保留独立价格读数 | 已核验时间序列 + Three.js 柱体 + 二维标题/数值/来源安全层 | 8–15s | 试运行，宇树量价试片已获用户签收 | `motion-runtime/out/unitree-volume-price-3d-pilot.mp4`，SHA `a3cd3155…657d`；只适合量级关系，价格、单位、来源与限制必须留在二维前景层，同行精细比较和估值倍数仍优先二维动态图 |
| `official-footage-portal` | 两个已建立的真实产品动作在明确的编辑接缝中切换 | 各自连续的官方/可靠媒体视频段 + 不透明硬边遮罩或几何载体 | 6–12s | 工程已跑通，创作待认可 | 宇树 v2.4 `final/pilot/pilot-v28-sync-candidate.mp4` 与 `pilot-v28-sync-motion-review/`；跨来源实拍不得做半透明叠影，不证明两个产品属于同一连续现场 |
| `opaque-single-reading-bridge` | 页面、实拍和原始记录之间清楚换读，不把两套来源叠成一次转场 | 已建立的真实状态 + 全幅不透明承接层 + 下一真实状态 | 0.4–0.8s | 工程已在产品和人物原始记录两类素材复现，创作待认可 | 宇树产品章 v33 `final/pilot-product/unitree-product-evidence-v33-single-reading-candidate.mp4`，及创始人章 v3 `final/pilot-founder/unitree-founder-evidence-v3-opaque-transition-candidate.mp4`（SHA `a903b60c…f2ca9`）；两者都有匹配 SHA 的 recipe 与中点帧。零瞬时脉冲不等于审美通过 |

## 明确不入库为默认

- 暗色紫光漂浮 SaaS 皮肤
- 黑底白字打字开场（可作单片选择，不作频道默认）
- 无信息的循环漂浮 / 闪烁 / 通用 whoosh 填空

## 新增流程

1. 在成片 `frame-review` 记成功帧。
2. 本表加一行 + 证据路径。
3. 写入该片 `motion-thesis` 原语列表。
4. 对 `shared-element-handoff` 还须记录相邻 recipe 的同一对象 ID、动作中点、终态停留和人工观感；没有真实片通过，不升为默认原语。
5. 对 `spatial-product-parallax` 还须记录真实主体、可编辑空间层、模型许可证和禁止推断；无授权 3D 模型时不得显示背面、内部或补全结构，且逐帧检查台面、阴影、前景和字幕没有穿过主体。
6. 对 `official-footage-portal` 还须记录每个原始片段的页面 URL、入出时间、SHA、事实对象与编辑性引用边界；先逐帧排除源片内部跳切。源片本身的切换必须作为明确硬切处理，不能用推拉、稳定器或遮罩伪装成连续摄影机运动。
7. 跨来源或跨型号的事实实拍不得用 `opacity`、交叉淡化或溶解来过渡。遮罩内外必须在每一帧保持各自完整且不透明的来源画面；若有冻结末态，视频帧、编辑取景、标签和字幕都必须在冻结前停止变化。
8. 对 `opaque-single-reading-bridge`，交接期先让前一主要可读状态退出阅读，再揭示下一状态；它不是禁止稳定 A/B 对照的规则，也不能把纯深色遮罩本身当作信息节拍。每次仍抽入点、中点、下一状态建立点和终态，保留人工观感结论。
9. 字幕换句也属于交接：优先保证一个句群、一个字幕面板和稳定亮度。不要为了视觉上“零空白”把下一句整块突现、与上一句叠读，或用局部亮闪去填空；以同 SHA 候选的闪屏扫描和切点帧为准。
10. 对 `spatial-volume-price`，先固定二维标题、数值、单位、来源和限制的安全区，再让 3D 柱体在其余空间运动。不得把透视坐标直接用作读数、标题或来源位置；每次抽标题建立、数据轨进入、最大柱终态和来源终态帧。
