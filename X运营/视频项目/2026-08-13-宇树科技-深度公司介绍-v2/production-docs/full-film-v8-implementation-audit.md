# 宇树科技 Master V5 v8 实现对账

审计对象：`final/rebuild-v8/unitree-deep-dive-master-v5-brand-remux-candidate.mp4`  
候选 SHA-256：`30beba4aacb0e95f0a818d86617343f4913fbaa2089f3ab9ebcec05f602401fe`  
运行时入口：`motion-runtime/src/UnitreeDeepDiveMasterV5.tsx`

## 当前事实

- 成片时钟来自 `timeline.json` 和 `audio/narration.mp3`，时长为 377.664 秒。
- 字幕从 `captions.json` 读取；该文件通过 `caption-source-proof@1`，显示文字逐字来自简体 `narration.txt`，ASR 只提供时间分布。
- `UnitreeDeepDiveMasterV5.tsx` 同时读取 `timeline.json`、`captions.json` 与 `shot-recipes.json`。每个时间轴 beat 必须有配方；首个 `mainMotion` 决定实际组件，组件再使用该 beat 登记的事实素材。
- v8 正片首段使用 CGTN 2025 春晚连续节目窗口，产品段使用 G1、Go2、B2 官网公开动作；量价段使用经准入的 3D 数据空间视频；片尾使用 B2 同源安全派生。
- v8 只新增正片右上轻量 `纯纯AI｜原创解读` 标识。平台封面仍是独立的纯纯小女孩封面，不把封面标题或人物重复压入正片。

## 逐 beat 实现映射

| 时间轴 beat | 合并后的配方职责 | 运行时组件 | 当前可见建立态帧 | 事实层 / 解释层 |
| --- | --- | --- | --- | --- |
| `beat-01-stage-question` | 春晚入口、G1 建立和三问 | `OpeningScene` | 90、116 | CGTN 节目窗口、G1 官网动作 / 编辑问题链 |
| `beat-02-three-questions` | 三类产品范围 | `ScopeScene` | 600 | G1 官网图 / 产品轴 |
| `beat-03-products` | G1、Go2、B2 产品对象与定位 | `ProductScene` | 900 | 三个匹配的真实产品素材 / 编辑标签 |
| `beat-04-revenue-mix` | 三类收入构成 | `RevenueMixScene` | 1800 | 已核验收入数据 / 逐步建立的比例图 |
| `beat-05-quadruped-volume-price` | 四足量价关系与组合变化 | `VolumePriceScene` | 2300 | 已核验数据 / 3D 数据空间解释 |
| `beat-06-humanoid-shipments` | 销量与出货口径分开 | `HumanoidScene` | 3000 | 招股书数字 / 两条口径路径 |
| `beat-07-founder-xdog` | 人物、XDog、设立和控制权节点 | `FounderScene` | 3500 | 具名公开记录 / 编辑日期线 |
| `beat-08-operating-quality` | 年度经营与一季度反差 | `OperatingScene` | 5000 | 已披露经营数据 / 分层指标与方向关系 |
| `beat-09-domestic-peers` | 国内产品范围和同口径经营边界 | `PeerScene` | 6700 | 对应真实产品 / 同口径对比，不作技术总榜 |
| `beat-10-overseas-routes` | Atlas、Optimus、Figure 的公开路线 | `OverseasScene` | 7400 | 对应公开对象 / 路线与披露边界 |
| `beat-11-industry-conditions` | 人形、四足预测和商业条件 | `IndustryScene` | 8500 | 机构预测 / 不可相加的双币种容器和条件卡 |
| `beat-12-valuation-boundary` | 融资、发行与市销率边界 | `ValuationScene` | 10500 | 已披露时点和口径 / 容器与比较条 |
| `beat-13-observation` | 产品、收入、利润、现金的观察项 | `ObservationScene` | 11200 | 前文已披露事实、B2 官网动作 / 编辑观察轴 |

帧号均位于 `final/rebuild-v8/review-established-states/`，与候选 SHA 一致。所有 33 个扫描到的状态变化，以及各自前一帧、中点和后一帧，位于 `final/rebuild-v8/full-transition-motion-review/`。

## R005 / R006 / R010 的当前判断

### R005：长时间静态图与真实动态

旧母版“全片没有真实视频”的判断已经失效：开场、产品段、量价段和片尾均有真实动态或确定性数据动画。仍不能据此写为“全片节奏通过”，因为长片的停留时长、产品动作展示量和章节交接仍需要连续人工观看。

### R006：数据段的语义构建

收入、量价、经营、同行、行业和估值都不再由一张完整报告页承担长段解说。v8 的状态帧显示了收入分层、3D 量价柱、经营指标、同行数据、双币种行业容器与估值口径。不过，图表是否足够易读、是否在动画过程遮字，仍需 1080p 和 480px 人工审看。

### R010：配方与渲染对账

当前运行时不再使用旧 `UnitreeDeepDiveFullFilmV1.tsx` 的手写 `SCENES`。它按 `timeline.json` 的 13 个 beat 排序，强制每个 beat 有 `shot-recipes.json` 记录，并以首个 `mainMotion` 选择组件。各 beat 内的次级配方仍是对同一组件多阶段状态的说明，而不是独立的运行时分派单元。

这是比旧母版更诚实的单一入口，但 `R010` 仍保持 `open`：在人工逐章确认之前，不能把“代码能够选中组件”外推为全部次级动作、来源卡、停留和节奏均已通过。后续若组件再分裂为独立镜头，必须同步把次级配方提升为独立时间轴 beat，不能重新引入一套未被渲染读取的计划。

## 机器证据

| 检查 | 结果 |
| --- | --- |
| TypeScript | `npx tsc --noEmit -p tsconfig.json` 通过 |
| 媒体 QA | v8 完整解码、1920x1080、AAC 24kHz 单声道通过；五窗口相对正式旁白均为 0ms |
| 闪屏扫描 | 11,329 帧；瞬时脉冲 0；33 个持续变化已逐项登记为待人工审看 |
| 转场帧审 | 101 张全分辨率帧，`motion-review.json` SHA `f86a2ca11f88f03689f97f7d08d8e9c9dae4badc44613ba5b51b2e5050ed37f7` |
| 建立态帧审 | 13 张全分辨率帧，`motion-review.json` SHA `d3f02c2febdc2b609337ef58c52c6bee33723759c7b9cdcedfddbb401de98d14` |

## 未关闭的边界

- `audio/tts-review.json` 仍要求用户按当前单请求旁白 SHA 试听开头、经营、同行和结尾；旧四请求音轨的结论不可迁移。
- `final-review.json` 的六道终审与 33 个状态变化均为 `pending`。机器通过只说明候选和证据一致。
- 王兴兴学校/CCTV 图与春晚节目窗口仍需要在最终发布前完成编辑性引用与平台权利边界复核；无授权、无可用法定例外或无替代素材时，应删去对应镜头而不是假定可发布。
