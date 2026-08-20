# 国内同行代表段 v6 帧精确修复审阅

- 状态：`machine_pass_pending_human_review`
- 审阅范围：`188.784s-236.953s`，仅国内同行代表段。
- 候选：`final/pilot-peer/rebuild-v5-current-clock-v6-frame-exact/unitree-peer-comparison-v5-current-clock-v6-frame-exact-candidate.mp4`
- 候选 SHA-256：`7f09c329a4d97900397e57d9ed76787f08154e30284fa2ac481a89f9164e4933`

## 本轮已修复

1. 营收和扣非净利率改成两块独立的列区。负净利率红条只在右侧零轴内向左延伸；最大营收数字和负值标签留有固定间隙。
2. 图表切入点从四舍五入秒数改为 `703 / 30` 的实测帧时钟。第 703 帧已建立标题、表头和优必选产品范围行；数值按随后旁白逐步出现。
3. 标题、公司名和关键数值扩大后复审。产品范围、来源和比较边界仍保留为辅助信息，不抢主读序。

## 已否决的前身

- `rebuild-v5-current-clock-v4`：扣非净利率负条侵入营业收入列，造成表格交叉。
- `rebuild-v5-current-clock-v5-layout-separated`：列已分开，但第 703 帧因小数时钟舍入只剩字幕，属于无内容承接。

## 机器证据

- 音画同步：五个 4 秒窗口均为 `0ms`，窗口偏移范围 `0ms`。
- 媒体 QA：[candidate-qa.json](../../final/pilot-peer/rebuild-v5-current-clock-v6-frame-exact/unitree-peer-comparison-v5-current-clock-v6-frame-exact-candidate-qa.json)，SHA `002901a50de2c58b1ac0d40d17ab19286c6a2ec9828551704448530a89c9d868`。
- 闪屏扫描：`transient_pulse=0`；五次场景状态变化仍待人工确认。
- 帧审：[motion-review.json](../../final/pilot-peer/rebuild-v5-current-clock-v6-frame-exact/motion-review/motion-review.json)，覆盖产品建立、四次产品切换、经营表建立、两列数值展开、比较边界和终态。

## 仍需人工确认

- 四个产品硬切是否自然，且不会令人误解为各家的技术排名。
- `703`、`1321` 帧的场景交接是否有足够的已建立状态。
- 1080p 与 480px 下公司、产品范围、营收、净利率和底部字幕是否都可读。

本记录不关闭 `repair-register.json` 的任何全片问题，也不授权重渲完整母版或发布。
