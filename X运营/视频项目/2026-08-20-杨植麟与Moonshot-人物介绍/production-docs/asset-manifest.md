# 素材清单

状态：待填写

| ID | 文件/URL | 类型 | 证据角色 | 具体对象 | 来源真实性 | 来源 | 权利/许可 | 采集时间 | SHA-256 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | 官方产品图/真实截图/原始记录/可靠媒体实拍/编辑图/生成图/音频/其他 | 事实对象/证据上下文/编辑解释/非事实概念层 | 公司/人物/产品型号/部组件型号/网页/现场/数据/抽象关系 | official_public/primary_record/reliable_media/licensed_original/editorial/generated | | | | | | 是/否 | |

类型说明：真实截图 = 事实素材；编辑图 = 只解释关系；生成图 = 必须标明且不得伪装证据。
人物肖像、演讲画面与新闻图还须单独确认许可或编辑性使用边界；生成肖像不能作为人物行动或历史事实的证据。

事实对象行必须写具体对象和文件 SHA。公司、人物、产品、型号、部组件、网页、事件现场或数据一旦承担镜头事实对象，只接受 `official_public`、`primary_record`、`reliable_media` 或 `licensed_original`；占位图、通用图标、生成图、相似型号和未核对的素材均不得进入该行。找不到合格素材时删除/改写主张或停在待补，不能补一个看起来相近的画面。

使用 SuperToken Image2 时，在备注中追加：`model=Image2`、生成时间、来源产物 URL、原始尺寸、文件 SHA、用途、非事实证据边界；有角色参考时再写参考文件及 SHA。Image2 只补无字概念层，不得替代产品、真人、履历、新闻、经营数据、同行比较、估值或预测图表。

## 动态素材准入（MP4 / WebM / MOV 等）

每个进入时间线的动态文件另追加一行；同一源片被多镜使用时可共用扫描报告，但每镜必须各写实际 `usedRange`。`transient_pulse` 落在范围内只能裁掉或改范围，不能用转场说明豁免。`sustained_change` 必须人工审看后才可写 `pass`。

| 动态文件 | 源片 SHA-256 | 扫描报告 / SHA-256 | 实际使用区间 | 入场稳定策略 | 出场稳定策略 | 范围内持续变化与人工结论 | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | `[startSec, endSec)` | `direct_safe_range` / `trim_to_stable_frame` / `stable_still_handoff` / `opaque_bridge` | `hold_then_cut` / `trim_before_unsafe_frame` / `stable_still_handoff` / `opaque_bridge` | 帧号、reviewer、时间、理由、承接与中点帧 | 不得以“官方原片”省略扫描或人工帧审 |
