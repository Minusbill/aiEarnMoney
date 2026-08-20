# 宇树产品章节：既有镜头保留与装配约束

状态：`assembly_constraint_pending_final_timing`。这是 2026-08-14 根据用户反馈补充的装配约束，不改变当前步骤 07、09 未通过的事实，也不授权渲染完整母版。

## 已确认的决定

本片此前完成的真实产品动作、官网操作和单读转场是产品章节的主体，后续集成必须保留并复用。新做的 Three.js / 2.5D 镜头只能解释空间、量级或章节关系，不能替换这些真实镜头，也不能把它们退化成一张产品图的缓慢漂移。

“保留”不等于直接回填所有历史导出。出现过白闪、双状态叠读、旧页面或配方与源码不一致的旧候选仍保存为问题证据；正片只可从已登记的安全源或当前审阅候选重新装配。

## 必留事实镜头

| 层级 | 资产与 SHA-256 | 正片职责 | 装配条件 |
| --- | --- | --- | --- |
| G1 真实动作 | `assets/official-video/g1-learning.mp4` `50c7396c...93f08e1` | 建立 G1 真实运动对象，而不是用生成图或透明抠图代替。 | 只从已审连续区间取用；上一版使用原片 `00:00-00:04.17`，重新接入时仍须绑定实际 `usedRange` 和同源扫描。 |
| Go2 真实动作与停留 | `assets/official-video/go2-shot-a-safe-hold.mp4` `de14e82b...2d01496` | 建立 Go2 单一连续的官网实拍，并在同一源内完成末态停留。 | 不切回单独静帧，不跨型号伪造连续摄影机。 |
| G1 公开网页 | `ui-capture/.../g1-hero-dark-stable-f025-f068.mp4` `bd3da093...2879d64`；规格区 `74192d6...834cc64a` | 让观众看见官网的产品状态与相应规格上下文。 | 两段不在同一镜内直拼；页面滚动时不再叠加后期持续运镜。 |
| Go2 公开网页 | `ui-capture/.../go2-lower-page-stable-f068-f139.mp4` `f50b5bce...8bbef4ca` | 补足 Go2 官网产品与价格/定位的事实上下文。 | 经不透明章节切换进入，不与 G1 网页半透明叠读。 |
| B2 公开跑动 | `motion-runtime/public/unitree-product-v30/b2-outdoor-framed-safe-v33.mp4` `6d00fdcc...2e909b7` | 展示 B2 的官网公开跑动状态。 | 必须沿用同源安全末态和不透明桥接；不把网页导航、跑动画面和参数表同时交给观众。 |
| B2 参数与边界 | `assets/source-pages/prospectus-p103-b2-product-parameters.png` `5cc319e8...d3dd30dc`；`assets/official-b2-industry.jpg` `541cabe7...f2393c36` | 在 B2 动作后核对参数，并说明官网呈现不等于客户验收。 | B2 与 B2-W 分行；只在口播直接解释对应参数时出现。 |

完整 SHA、来源、权利边界和扫描报告以 `production-docs/asset-manifest.md` 与 `production-docs/pilot-product/shot-recipes-v33.json` 为准；本表只固定装配优先级。

## 当前产品章节的唯一审阅对象

`final/pilot-product/unitree-product-evidence-v33-single-reading-candidate.mp4`（40.067 秒，SHA-256 `76466b0a19a5d891e181c7f5d973c146603a5d7f7436965cedce8d83d633f370`）保留为当前产品章候选。它的有效结构是：

`G1 真实网页状态 -> G1 原始参数 -> Go2 真实网页状态 -> B2 官网首屏 -> 不透明桥接 -> B2 户外跑动 -> 不透明桥接 -> B2 原始参数与边界`

该候选的机器 QA、音画同步和瞬时闪屏扫描已通过，但九个持续变化尚待人工确认。因此它是后续装配的基线，不是已签收的最终产品章。

## 延长真实动作候选（v42）

用户明确希望增加真实产品动作的停留，而不是拉长静图、黑场或转场。为此新增独立静音候选 `final/pilot-product/unitree-product-motion-bridge-v42-extended-continuity.mp4`（28.309 秒，SHA-256 `315264ebb0c1c198c8418a4ccb9b0d7e2875a338f2154a3f87336009e89ce402`）。它的动作段分别为：G1 官网公开动作 7.2 秒、Go2 官网岩石地形演示 5.2 秒、B2 官网楼梯演示 11.06 秒；G1 和 Go2 的官网页各保留 2.4 秒作对象上下文。

每次型号或网页状态变化只短暂模糊并压暗上一真实画面，下一状态在前一状态不再可读后才出现。B2 结束留在同一安全派生的 0.6 秒末态，避免静帧接管或黑帧。它不替代 v33 的参数证据、正式单轨、字幕或人工签收；完整时序和来源见 `pilot-product/timeline-v42-extended-continuity.json` 与 `pilot-product/shot-recipes-v42-extended-continuity.json`。

事实边界：Go2 只能说“岩石地形演示”，不能写成已证实的“爬山能力”；B2 画面含工作人员与牵引线，只能说“官网公开楼梯演示”，不得写成自主楼梯作业或客户场景。三段源片均无 `transient_pulse`，但 Go2 的 4 个、B2 的 27 个持续变化和 4 个候选成片持续变化仍为 `pending_human_review`，因此不得把本候选表述为已签收或发布就绪。

## 产品动作与官网页的职责分离（v43）

复看 v42 后，发现“每个动作之后都接官网页”会打断刚建立的产品沉浸感，且没有对应讲解时页面只是在重复型号名。v43 因此改为 `G1 动作 → Go2 岩石地形演示 → B2 楼梯演示` 的 23.509 秒静音候选：`final/pilot-product/unitree-product-motion-montage-v43-no-page-interrupt.mp4`，SHA-256 `30b3534636b1cf9cf05103381c4db0cb5fcd92f44e3ba163075fb27bda6ac10b`。每次型号切换是清楚的硬切，不能借此暗示两个型号同处一个现场或做 Morph。

后续装配规则：第一次建立型号可用不遮主体的短标签；真实官网页只在旁白进入该型号的定位、规格、价格或公开功能时出现，并且该页必须推进对应信息。动作蒙太奇结束后，不为“补介绍”而机械插入网页。完整合同见 `pilot-product/timeline-v43-no-page-interrupt.json` 和 `pilot-product/shot-recipes-v43-no-page-interrupt.json`。v43 的候选闪屏扫描无 `transient_pulse`，但源内持续变化与人工观感审阅仍为 `pending`。

为把此前的 G1 / Go2 动作实际带回装配链，另有静音画面试片 `final/pilot-product/unitree-product-motion-bridge-v1.mp4`（SHA-256 `40c1e1aefcfe571704f8f25d0b77087e2195118cf1eda2a4d64f10c4f9d13c63`）。它依次建立 G1 动作、G1 网页、Go2 动作、Go2 网页和 B2 跑动；完整合同与帧审在 `production-docs/pilot-product/shot-recipes-v34-motion-bridge.json`。该片只验证真实动态素材的装配方式，不替代 v33 的参数证据、正式旁白或人工签收。

## 2.5D / 3D 的正确位置

- `unitree-product-parallax-v4.mp4` 可以作为 G1/Go2 已经由真实镜头建立后的短空间解释桥接。它只移动官方透明主体、台面、灯光和景深，不补造背面、关节内部或不存在的动作。
- `unitree-volume-price-3d-pilot.mp4` 仅服务 2023-2025 四足销量和产品组合均价的单一量价关系。标题、价格、年份、单位、来源和限制始终在二维安全层。
- `unitree-spatial-atlas-v3.mp4` 是工程候选，不是产品章节替代品，也不能承担任何产品性能、型号或参数事实。只有在真实产品镜头之间需要一段短章节建立镜、并经过独立人工审看后，才可作为可选桥接。

## 明确禁止

1. 用 `spatial-atlas` 或生成式机器人替掉 G1、Go2、B2 的真实动作、网页或参数镜头。
2. 为了复用旧导出而把 v30-v32 的白闪、双状态叠读、旧网页或旧配方重新接入。
3. 把 H1、G1、Go2、B2 当作同一模型做 Morph，或以 3D 视觉暗示它们同处一个真实现场。
4. 把官网演示写成第三方性能测试、工业验收、客户复购或任务成果。

## 后续集成检查

在单轨旁白、字幕与最终时序锁定后，产品章节接入前逐项核对：

1. 最终 `shot-recipes.json` 实际引用上述源片，写入文件 SHA、`usedRange`、扫描报告与入出场策略。
2. 渲染器实际使用 `OffthreadVideo` 或等价动态源，而不是仅显示产品 PNG 或全片静图；这项对账服务于 `UNITREE-R005`、`UNITREE-R010`。
3. 每个网页、实拍与原始参数之间只有一个主要可读状态；逐帧审看入场、桥接中点、源片稳定态和退出。
4. G1、Go2、B2 至少各保留一个可读的真实动作或官网操作状态；2.5D 只插在事实对象已经建立之后。
5. 当前步骤 07 和 09 仍未通过前，不合成完整母版，也不把本约束表述成“全片已经修好”。
