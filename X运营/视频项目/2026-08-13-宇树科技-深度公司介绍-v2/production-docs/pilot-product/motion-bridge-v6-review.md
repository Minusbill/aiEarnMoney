# 产品动作桥接 v6：状态文字可读性修订

状态：`pending_human_review`。本记录只覆盖静音产品动作桥接候选，不改变全片步骤 07、09 的失败状态。

## 已确认的问题与修复

用户指出桥接文字读起来过快。`v5` 虽然把桥接时长提升到 1.2 秒，但文字完全建立后只稳定约 0.93 秒；38px 的 1080p 字号缩到 480px 宽审阅窗口约为 9.5px，无法作为可读状态标签。

`v6` 保留单行、无横线、无第二说明的完整不透明桥接：

- 每段为 42 帧 / 1.4 秒；
- 文字在第 3–7 帧淡入，完全建立后稳定 35 帧，约 1.17 秒；
- 字号为 56px、`fontWeight: 720`；
- 文案仍为 `G1 动作 → G1 官网页`、`G1 官网页 → Go2 动作`、`Go2 动作 → Go2 官网页`、`Go2 官网页 → B2 跑动`；
- 真实产品动作、公开网页、来源标注和不透明单读交接均不变。

## 候选与验证

- 成片：`final/pilot-product/unitree-product-motion-bridge-v6.mp4`
- SHA-256：`34f24ca993189ae1a60cc942585a5cf2a24315dd990689958f050f59738914a3`
- 编码时长：23.253333 秒；帧锁定视觉时间线为 23.2 秒 / 696 帧
- 时间线：`production-docs/pilot-product/timeline-v35-motion-bridge.json`
- 媒体 QA：`final/pilot-product/unitree-product-motion-bridge-v6-qa.json`；完整解码、1920×1080、30fps 和时长容差通过
- 闪屏扫描：`0` 个瞬时脉冲；`6` 个不透明状态切换仍标为 `sustained_change`，逐项人工结论尚未填写
- 帧审：`final/pilot-product/motion-review-v39-product-motion-bridge/`；覆盖每个桥接的起点、文字建立、稳定中点、退出前和下一状态建立
- 小窗审阅：同目录 `frame-000132-480w.png`、`frame-000228-480w.png`、`frame-000352-480w.png`、`frame-000480-480w.png`；四个稳定文字状态均可读，未见裁切或换行

待人工确认：1.4 秒的文字停留是否自然；桥接是否承担清晰状态说明而不是变成过长的深色停顿；相邻的产品、网页和 B2 跑动是否始终只有一个主要阅读对象。
