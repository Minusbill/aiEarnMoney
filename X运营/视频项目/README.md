# 视频项目

横版科普口播视频的生产根目录。单片不设 180 秒全局上限；时长按信息密度选择短解说、标准专题或深度专题，长片必须有章节和拆分决策。

## 当前权威

| 文件 | 用途 |
| --- | --- |
| [科普视频口播方法论-v2.md](科普视频口播方法论-v2.md) | 生产合同（内容 / 表达 / 工程） |
| [runbook.json](runbook.json) | Agent 机读工序与 gate |
| [checklists/](checklists/) | 各门检查表 |
| [templates/](templates/) | 空模板 |
| [motion-primitives.md](motion-primitives.md) | 自建薄镜头原语库 |
| [failure-log.md](failure-log.md) | 项目级失败模式汇总 |
| [视频能力基线-v1.md](视频能力基线-v1.md) | 已跑通工程、试运行创作能力与尚未验证项的真实分级 |
| [人物科技史视频能力-v1.md](人物科技史视频能力-v1.md) | 人物、团队、组织与技术路线共同推进时的脚本分层、视觉继承、结尾与平台封面能力 |
| [视频能力扩展路线-v1.md](视频能力扩展路线-v1.md) | 工具 Harness、安装决策、代表段试验与人工编辑器交接边界 |
| [../../CREDENTIALS_SETUP.md](../../CREDENTIALS_SETUP.md) | TTS 等私有凭证的变量名、注入方式与当前配置状态；不含实际秘密值 |
| [check-project.mjs](check-project.mjs) | 兼容的 runbook 文档门入口 |
| [video-gate.mjs](video-gate.mjs) | runbook 驱动的媒体/人工证据门禁 |
| [video-project.mjs](video-project.mjs) | 新建项目、状态与交接摘要 |
| [render-video.mjs](render-video.mjs) | 依据同一时间线进行本地 FFmpeg 合成 |
| [verify-video.mjs](verify-video.mjs) | 解码、时长、响度、抽帧与自动闪屏扫描 QA；瞬时脉冲直接失败 |
| [scan-visual-flashes.mjs](scan-visual-flashes.mjs) | 源录屏与候选成片的全帧亮度和局部亮/暗块突变扫描；`--assert-no-transient` 阻断加载白闪、黑闪、遮罩残影和无意义脉冲 |
| [motion-runtime/capture-public-ui.mjs](motion-runtime/capture-public-ui.mjs) | 仅公开、无认证网页的 1920×1080 截图、元素切片和受控操作录制 |
| `production-docs/pilot/shot-recipes.json` / `production-docs/shot-recipes.json` | 代表段 / 全片的一镜一效、素材、对象交接、停留、音频锚点合同；新动态素材还绑定源片/扫描 SHA、实际使用区间和入出场稳定策略 |
| `production-docs/reference-study.json` | 参考片机制拆解到自有镜头配方与人工比较的闭环；未用须显式 `not_used` |
| `production-docs/type-study.md` | 新片的题材研究卡：按产品、人物、技术、科技热点或公司深度选择事实主角、同类样本与可验证的迁移机制；不倒灌旧项目 |
| `production-docs/cover.json` | 每支片的封面主命题、事实/概念素材分层、16:9 首帧与平台专用封面变体合同 |
| `production-docs/distribution.json` | 仅列本次实际发布目标；每个目标关联专用封面和后台预览签收 |
| [../运营系统/封面生产合同-v1.md](../运营系统/封面生产合同-v1.md) | 文章与视频共用的封面题材、素材与确定性排版纪律 |
| [../运营系统/render-cover.mjs](../运营系统/render-cover.mjs) | 读取 `cover.json` 并以 Chrome 输出经审计的文章、首帧和平台专用封面 |
| [cover-release-check.mjs](cover-release-check.mjs) | 发布前验证实际目标的专用封面、人工审核和后台预览证据 |
| [gbro-collage-broll-接入规范.md](gbro-collage-broll-接入规范.md) | 可选生成式拼贴 B-roll 的事实、成本、三闸门与横版合成合同 |

历史参考：[科普视频口播方法论-v1.md](科普视频口播方法论-v1.md)
外部吸收：[外部视频方法论吸收-2026-08-11.md](外部视频方法论吸收-2026-08-11.md)；技能市场审计：[技能市场视频能力审计-2026-08-12.md](技能市场视频能力审计-2026-08-12.md)

## Agent 最短路径

1. 读 `runbook.json` 的 `steps` 与当前片的 `status.md`（若有）。
2. 按步写产物；每步对照对应 checklist。
3. 跑 `node check-project.mjs <视频目录>` 看文档门是否齐。`PASS` 为已签收，`REVIEW` 为技术预检通过但仍待人工听看，`FAIL` 为真实性、媒体、闪屏或明确否决等硬问题。
4. `REVIEW` 允许继续准备章节、采集真实素材和做局部样片；不允许渲染完整母版或发布。代表段与成片仍须人工试听 + 帧号复核；脚本绿 ≠ 可发布。

动态素材先准入、再进时间线：新建或主动重做的镜头配方使用 `schemaVersion: 1.3`。每个 MP4/WebM 等动态源绑定原文件 SHA、同源扫描报告 SHA、`usedRange`、入场/出场稳定策略和实际使用范围内的持续变化人工处置。加载页、黑白闪、遮罩残影等 `transient_pulse` 只要落在实际使用范围就必须裁掉或把范围移出，不能写“正常转场”豁免；扫描未报错也不能替代抖动、叠页、裁切与节奏的人工帧审。

时长不能替代结构。超过 180 秒的项目在 `framework.json` 写 `chapterPlan`；超过 15 分钟再写 `splitDecision`，选择单片、系列或可独立发布并能合并的母版。

## 新建一支片

```text
X运营/视频项目/YYYY-MM-DD-<主题短名>/
  status.md              # 当前工序步、档位、阻塞
  production-docs/
    framework.json
    type-study.md        # 新片题材研究、采用/拒绝机制与代表段验证
    motion-thesis.md
    script.md
    script-review.md
    cover.json            # 16:9 首帧与平台专用变体；标题、视觉隐喻、事实边界与输出校验
    distribution.json     # 本次实际发布平台与后台预览签收；不列的渠道不强制生成
    beat-map.md
    scene-plan.md
    asset-manifest.md
    reference-study.json
    shot-recipes.json
    narration.json
    narration.txt
    frame-review.md      # 终审时
    ...
  final/                 # 成片与 qa
```

新片优先用 `node video-project.mjs init <目录>` 创建，避免漏掉试片、旁白、时间线和六道终审模板。

## 五类内容，不用同一套叙事

制作基础设施共用：来源核验、纯纯封面、实测火山女声、字幕、节拍图、代表段和终审。事实主角不同，因此开场、证据和收束必须按主承诺选择一个类型：

| 内容类型 | 开场必须让人看见 | 中段证据推进 | 收束必须回答 |
| --- | --- | --- | --- |
| `product_intro` | 实物、真实 UI 或具体任务 | 操作/状态与结果 | 何时值得用，何时不够 |
| `person_intro` | 已核验决定、作品或行动 | 原始材料与有日期的时间线；人物与技术组织史交织时另读[人物科技史视频能力-v1.md](人物科技史视频能力-v1.md) | 这个选择实际改变了什么 |
| `technology_explainer` | 输入、输出或失效现象 | 一条机制与文档/实验/标注编辑图 | 如何工作，边界在哪里 |
| `tech_hotspot_explainer` | 带时间戳的新变化 | 前后差异、官方更新或具名媒体 | 这次具体变了什么，什么仍未知 |
| `company_deep_dive` | 真实产品或业务对象 + 可核验经营反差 | 产品、人物、经营、同行与估值都服务一个公司问题 | 公司凭什么创造和兑现价值，哪些仍是预测 |

一个题材可以出现其他材料，但不能有两个并列主承诺：人物为主就选人物介绍，解释产品如何工作就选产品或技术，解释某次更新就选科技热点。热点只能处理低风险、证据充分的科技变化；金融、政策、法律、安全、医疗、政治、地缘、军事、外交与未确认报道仍只留草稿。

新片在 `production-docs/type-study.md` 建立 6–12 条同类发现级入口、1–3 条深拆机制和自己的代表段验证。样本数量不是能力证据；只有自有代表段经匹配 SHA、帧审和人工认可，才更新能力基线。

## 可执行工作流

```bash
# 状态门（--write-state 只会由脚本原子生成 workflow-state.json）
node X运营/视频项目/check-project.mjs <视频目录> --write-state

# 渲染 16:9 封面。只组合已经登记的本地事实/概念素材；自动回写 SHA，
# 但保持 pending_human_review，必须再逐像素审看。
node X运营/运营系统/render-cover.mjs <视频目录>/production-docs/cover.json \
  --root <视频目录> --profile video

# 只为本次目标平台重构图，不得中心裁切主 16:9 封面。
node X运营/运营系统/render-cover.mjs <视频目录>/production-docs/cover.json \
  --root <视频目录> --profile bilibili_home_4_3

# 上传后对 distribution.json 中的每个目标检查专用封面、人工视觉审核和后台预览截图。
node X运营/视频项目/cover-release-check.mjs <视频目录>

# 完整单轨火山 TTS。先在 narration.json 写 delivery/emphasisPhrases/pausePolicy（可选 pitchRatio，半音 [-12,12]）；
# 生成器会将其编译为同一请求的 context_texts（需运行时 expressive 模型，speech_rate 用整数增量制式）并写回 manifest。它会先核验运行时字符上限，
# 再仅在自然句群边界无损拆段、保留跨段原稿气口为可审计静音、合回单条音轨；试听候选显式关闭上游文本缓存、使用独立请求身份并拒绝相同原始音频 SHA。正式单轨须复用选中候选的配置。凭证只由私有运行时读取，
# 不写入项目文件或日志。
node X运营/视频项目/generate-narration.mjs <视频目录>

# 新项目默认把 volcengine_seed 的 xiaohe2（小何 2.0，pitch 0）作为频道首选候选。
# 这是起始配置，不是免试听的最终结论；仍须同稿盲听，并对最终单轨复核开头、中段和结尾。
# 实际 VOLCENGINE_TTS_API_KEY 只由私有运行时或 Secret Manager 注入，配置方法见仓库根目录 CREDENTIALS_SETUP.md。

# 旁白偏轻时，先产生独立的线性增益候选，不覆盖正式 TTS 或母版。
node X运营/视频项目/normalize-narration-loudness.mjs <视频目录>/audio/narration.mp3 \
  --output <视频目录>/audio/auditions/loudness-candidate/narration.wav \
  --target-lufs -16.2 --max-peak-db -1

# 2–5 个候选女声的等响度试听包。只写 audio/auditions/listener-package/，
# 不覆盖正式旁白；最终仍须人工决定。
node X运营/视频项目/preflight-voice-auditions.mjs <视频目录>

# 将已授权女声候选生成成同稿盲听资产；每个候选可携带表演意图，
# 但不会覆盖正式 narration.mp3。generationGate 可要求具名、带时间、
# scope=voice_audition_generation_only 的试听授权；先由人选中，后才能合成正式单轨。
node X运营/视频项目/generate-voice-auditions.mjs <视频目录>

# 只采公开、无认证页面。capture-spec 中可声明 click/focus/scrollIntoView/scrollBy；
# 输出 1920×1080 操作 MP4、前后状态图、layout.json 与 SHA，不读取登录态。
node X运营/视频项目/motion-runtime/capture-public-ui.mjs <视频目录>

# Pilot 或完整片均只按 timeline.json 的实测秒数合成。
node X运营/视频项目/render-video.mjs pilot <视频目录>
node X运营/视频项目/render-video.mjs compose <视频目录>

# 写入可核验的 qa.json、抽帧目录与同 SHA 的 visual-flash-scan.json；人工审阅仍不可跳过。
# `--reference-audio` 会逐窗比对成片音轨与正式旁白，检测固定偏移和累计漂移；
# 成片若有无旁白片头，用 `--reference-audio-offset-sec` 声明正式旁白在成片中的起始秒数。
# `verify-video` 会自动以 `--assert-no-transient` 扫描全屏及局部亮暗脉冲；无需另跑命令来获得候选成片的硬性扫描证据。
node X运营/视频项目/verify-video.mjs <视频文件> --output <qa.json> \
  --reference-audio <视频目录>/audio/narration.mp3 \
  --reference-audio-offset-sec <timeline.json 的 openingPreRollSec，默认 0>
```

## 进行中 / 样例

| 目录 | 状态 |
| --- | --- |
| `2026-08-11-OpenRouter-任务决策-v5/` | v2 工序 0–4 内容合同草稿；待代表段 |
| `2026-08-11-OpenRouter-横版PPT/` | 既有 v4 成片与复盘（方法论升级前） |
| `2026-08-11-Pi-Agent-*` | 早期样片，不自动符合 v2 全部门 |

## 硬边界

- 不承诺播放量或完播率。
- 无可靠来源、代表段技术预检失败或代表段人工签收未完成 → 不合成完整母版、不发布；`REVIEW` 状态只允许继续素材和章节准备。
- 生成式 B-roll 只能解释抽象机制，不能替代封面、真实 UI 或事实证据；详见 [gbro 接入规范](gbro-collage-broll-接入规范.md)。
- 档位 B/C 的“真实操作镜头”至少有一段受控公开 UI 录制；旧 800×600 实验录屏不能进入交付。
- 代表段先用 `production-docs/pilot/timeline.json` + `production-docs/pilot/shot-recipes.json`；全片实测旁白锁时后，才用 `production-docs/timeline.json` + `production-docs/shot-recipes.json`。两者不得互相猜时长。
- shared-element 转场只能移动同一已建立对象，并在终态停留；普通 slide/wipe 只可承担明确章节或因果边界。默认原语在 `motion-runtime/src/SharedElementHandoff.tsx`，但只有真实项目人工认可后才可写为成熟创作能力。
- 开发期默认不对 X 发帖（见仓库 `AGENTS.md`）。
- 同一题材可共享无字概念底图与事实素材，但不能把 16:9 成品直接裁成 B站、抖音、小红书或视频号首页封面。小红书的 `xiaohongshu_feed_preview_3_4` 和视频号的 `wechat_channels_vertical_preview_9_16` 都只是内部预览候选；发布前必须以各自创作后台真实预览为准。竖版渠道若需要全屏观看，另交付 9:16 正片，封面不能替代正片重构。
- 竖版封面使用纯纯时，先在专用 `recomposition.subjectSafeArea` 标出角色安全区；标题和官方事实截图框都不得侵入该区域。默认竖版构图让事实截图位于文字与角色之间，不把它压在角色上。
