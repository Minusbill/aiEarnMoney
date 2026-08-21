# R1 影响力扩散视觉试片

状态：已完成事实标签修正、机器视觉预检与人工视觉签收；**不是**完整代表段，也不改变本片的步骤 05 `REVIEW` 状态。

## 画面结论

R1 居中。左上是微信搜索、百度搜索的“搜索入口”，左下是腾讯云 HAI 的独立“云端部署”，右侧是 Azure AI Foundry、Amazon Bedrock、NVIDIA NIM 与华为云的“模型服务”。每个组名在对应卡片区上方留出完整阅读间距。左侧卡片先出现、再向 R1 画线；右侧服务仍从 R1 向外展开。八秒后网络完整可读，R1 只做一次轻微呼吸后停住。画面不写具体日期，不使用新闻截图。

## 事实与边界

- 接入动作的来源是 `claim-ledger.md` 的 C48，不以品牌标识本身证明动作。
- 微信搜索标为“灰度测试 R1”；百度搜索标为“计划接入”。
- 云服务节点只写“模型目录 / 模型服务 / 推理入口 / 部署”，不表示替代自研模型，不比较能力，也不构造投资或因果关系。
- 华为云节点不单独声称其服务等同于 R1 的全部能力；本片口播仅保留“提供部署或推理入口”的事实层。
- 腾讯云 HAI 的“部署”只由 C48 支撑；用户提供的腾讯云字形仅作身份标签，不能证明部署动作。

## 当前候选（v8 腾讯云左侧分组）

- 源工程：`motion/pilot-r1-spread-v4-hyperframes/index.html`
- 源工程 SHA-256：`0a670630e9e9d1a05487b03d4c5073cd494a80ed3dd75139c1aef22827230473`
- 成片：`motion/pilot-r1-spread-v4-hyperframes/renders/r1-spread-v8-tencent-left-grid-sequenced-draft.mp4`
- 成片 SHA-256：`a072d4858dd3ead09dc2bb361eb83df63fed9570155340ee08722cc3ef81bf7f`
- 格式：13.4 秒、1920×1080、30 fps、无旁白。
- 帧审：`motion/pilot-r1-spread-v4-hyperframes/renders/r1-spread-v8-tencent-left-grid-sequenced-motion-review/motion-review.json`，SHA-256 `a17b9395d60cc36bb76adf01dcdd7aefeb51c7acd50ede77413b15bb0549719e`，抽查了腾讯云组名、卡片出现、回接连线和完整终态，仍为 `pending_human_review`。
- 闪屏扫描：`r1-spread-v8-tencent-left-grid-sequenced-visual-flash-scan.json`，SHA-256 `aa5e3a9df2775ec06ac6955c42cfa6d468283d1202635fcba76ebe578d44e287`，瞬时脉冲 0、候选变化 0。
- `verify-video.mjs` 只因无音频流返回 `passed: false`；视频解码与闪屏检查均通过，不能把这段当作音画同步证据。

## 历史候选

- `r1-spread-v4-factfixed-draft.mp4` 是腾讯云进入画面前的事实标签修正版，不再作为当前候选。
- `r1-spread-v5-tencent-draft.mp4`、`r1-spread-v6-tencent-left-draft.mp4` 与 `r1-spread-v7-tencent-left-grid-draft.mp4` 是布局迭代材料，不再作为当前候选。
- 原始 `r1-spread-v4-draft.mp4` 的微信标签为“接入 R1”，保留为历史材料，不再进入完整 R1 段。

## 更早试片产物

- 成片：`motion/pilot-r1-spread-v4-hyperframes/renders/r1-spread-v4-draft.mp4`
- SHA-256：`5e62467774cce77a1b4afcdb5710613b55250833a6e630adb80b5e9357ede25d`
- 质量报告：`motion/pilot-r1-spread-v4-hyperframes/renders/r1-spread-v4-draft.qa.json`
- 闪屏扫描：瞬时脉冲 0、持续变化 0；`visualFlashScan` 通过。
- `verify-video.mjs` 整体结果为 `passed: false`，唯一失败是预期的无音频流。该文件是无旁白视觉试片，不可作为完整音画同步证据。

## 已检查

- HyperFrames `lint`：0 error、0 warning。
- HyperFrames `check`：运行时、排版、运动、对比度、帧内媒体均通过；269 个运动断言采样通过。
- 精确帧 `1.8s / 2.8s / 7.3s / 7.6s / 8.0s / 12.4s / 13.27s` 已抽看；左侧卡片先于连线建立，最后一帧仍保留完整网络。

## 下一步

人工确认本段的视觉语气后，先按更新稿重建正式单轨旁白与唯一字幕时间轴，再把这套节奏改写进完整 R1 段的镜头配方；不得直接把无音频草图拼进母版。

## 人工签收

- 签收人：用户
- 签收时间：2026-08-20T16:55:27+08:00
- 绑定候选：`r1-spread-v8-tencent-left-grid-sequenced-draft.mp4`
- 绑定 SHA-256：`a072d4858dd3ead09dc2bb361eb83df63fed9570155340ee08722cc3ef81bf7f`
- 结论：通过当前布局、分组和时序，允许将该关系图按最新旁白重建到正式 R1 段。
- 范围：仅视觉、事实标签和节奏语气；该文件无旁白，不能证明声音、字幕或音画同步，也不能把旧 `r1-sync-v3.mp4` 的听看结论补写为通过。
