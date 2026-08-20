# 素材清单（v5）

状态：代表段的素材已落入本项目目录；后续全片资产仍待代表段人工放行。所有渲染路径相对于本项目，避免运行时依赖其他片的相对路径。

| ID | 文件/URL | 类型 | 来源 | 权利/许可 | 采集时间 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | `assets/cover-video-1920x1080.png` | 视频封面 | 纯纯无字概念插画 + OpenRouter 官方公开页 + 确定性 HTML 排版 | 角色概念图为编辑用途；产品页为公开网页引用 | 2026-08-12（封面试验已验收） | beat-01 首帧 | 是 | SHA-256 `0ad4d39751d013b7fc7f05707f282a5916b001c89b3078c11262f45dca323a0e`；标题为“模型越来越多，接入为什么更复杂？”；详情见 `production-docs/cover.json` |
| A2 | `assets/chunchun-openrouter-source.png` | 无字概念插画 | SuperToken / Nano Banana，基于已授权纯纯角色参考 | 编辑概念图，不是事实证据 | 2026-08-12 | A1 的概念层来源 | 是 | 只表达“多卡汇入一个入口”；无文字、Logo、假 UI 或水印 |
| A3 | `assets/openrouter-official-home.png` | 真实截图 | <https://openrouter.ai/> | 公开网页引用截图 | 2026-08-11 | A1 的事实层来源 | 是 | 仅证明采集时的官方公开页面状态 |
| A4 | `assets/openrouter-models-2026-08-11.png` | 真实截图 | <https://openrouter.ai/models> | 公开网页引用截图 | 2026-08-11 | beat-02 模型选择实例 | 是 | 1920×1080 公开采集；列表和价格不外推为长期事实 |
| A5 | `assets/route-map-02.png` | 编辑关系图 | 本项目原创 | 自有 | 2026-08-11 | beat-03 解释接口、账单和备用路线 | 是 | SHA-256 `fbbb2121756f9894e0531cbad88ba44385c46186dc7b412398f6f83783a049e0`；图中已标注“编辑分析”，不是官方系统架构图 |
| A6 | `assets/route-map-03.png` | 编辑关系图 | 本项目原创 + OpenRouter 公开“一接口”定位 | 自有 / 编辑性引用 | 2026-08-11 | beat-04 解释统一入口 | 是 | SHA-256 `2ed6638f7c3d80d9c25c6e1afe7faf258ace9cf8b202b38b075e508d3348cfb5`；图中区分官网公开口径与编辑关系图 |
| A7 | `ui-capture/openrouter-home-2026-08-12/full.png` | 截图 | <https://openrouter.ai/> | 编辑性引用官方 UI | 2026-08-12（本轮公开采集） | 原始采集证据 | 是 | 采集后以 `ui-capture/layout.json` 的 URL、时间、SHA 为准；代表段首帧使用 A1，不把新截图与封面混用 |
| A8 | `2026-08-11-OpenRouter-横版PPT/build/04-openrouter-series-b-official.png` | 官方图 | OpenRouter B 轮公告 | 公司公告图 | 见 v4 source-notes | beat-08 可选 | 是 | 勿当成交证据 |
| A9 | `ui-capture/openrouter-about-2026-08-12/full.png` | 真实截图 | <https://openrouter.ai/about> | 公开网页引用截图 | 2026-08-12 | beat-05 规模公开口径 | 是 | SHA 见 `ui-capture/layout-fullfilm-2026-08-12.json`；仅证明采集时页面显示 400+ models / 70+ providers |
| A10 | `ui-capture/openrouter-pricing-2026-08-12/full.png` | 真实截图 | <https://openrouter.ai/pricing> | 公开网页引用截图 | 2026-08-12 | beat-06 公开计划选项 | 是 | 页面可见自动路由、偏好供应商、预算控制等；不证明实际效果 |
| A11 | `ui-capture/openrouter-series-b-2026-08-12/full.png` | 真实截图 | <https://openrouter.ai/blog/announcements/series-b/> | 公开网页引用截图 | 2026-08-12 | beat-09 公司公告 | 是 | 只证明公司公开宣布 1.13 亿美元 B 轮；不作为长期价值证明 |
| A12 | 程序化 `DecisionBoard` | 编辑图 | 本项目原创 | 自有 | 2026-08-12 | beat-07–08 | 是 | 标注“编辑判断”；不是产品 UI 或官方建议 |
| A13 | 程序化 `SourceBoundary` | 版式 | 自有 | 自有 | 2026-08-12 | beat-09 | 是 | WSJ 仅显示来源、日期、“未宣布成交”边界；不转载文章页面或图像 |
| S1 | https://openrouter.ai/ | URL | 官方 | — | 2026-08-12 | 事实 | 是 | 当前页可见 400+ Models、70+ Providers；只证明采集时公开页显示，见 `ui-capture/layout.json` |
| S2 | https://openrouter.ai/blog/announcements/series-b/ | URL | 官方 | — | | B 轮 | 是 | |
| S3 | WSJ 2026-07-23 文 | 媒体 | WSJ | 仅事实引用、不转载全文图 | | 潜在收购 | 是 | 潜在价格非成交 |

系列连续性：当前代表段固定使用 A1 作为第一帧，`linjianvhai2`（邻家女孩 2.0）作为当前工作女声；二者均来自先前项目中的已选资产记录。本片重新生成单轨旁白以满足单轨合同，不复用历史双轨母带。

禁止：参考样片 `84586cf9…_raw.mp4` 中的画面、字幕、音乐、红框位置像素复用。
