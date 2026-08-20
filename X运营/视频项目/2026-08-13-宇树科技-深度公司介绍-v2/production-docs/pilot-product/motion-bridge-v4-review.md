# 产品动作桥接 v4：桥接文字可读停留

状态：`pending_human_review`。本记录只覆盖静音产品动作桥接候选，不改变全片步骤 07、09 的失败状态。

## 已确认的问题与修复

`v3` 的桥接总长只有 18 帧（0.6 秒），文本仅在第 2–14 帧建立。即使没有横线，包含型号和状态的切换说明仍没有足够阅读时间。

`v4` 的每个桥接改为 36 帧（1.2 秒）：

- 第 4–12 帧淡入；
- 第 12–35 帧为完整可读状态，约 0.93 秒；
- 文案缩短为 `G1 动作 → G1 官网页`、`G1 官网页 → Go2 动作`、`Go2 动作 → Go2 官网页`、`Go2 官网页 → B2 跑动`；
- 真实产品动作、公开网页、来源标注、不透明单读交接和动态源实际使用范围均不变。

## 候选与时间线

- 成片：`final/pilot-product/unitree-product-motion-bridge-v4.mp4`
- SHA-256：`c61663070963a420480fd406aeb5c594040c95176a412d3e1cd3dcef3bae1f47`
- 视觉时长：22.4 秒（编码封装时长 22.442667 秒）
- 时间线：`pilot-product/timeline-v35-motion-bridge.json`
- 原始素材与证据合同：`pilot-product/shot-recipes-v34-motion-bridge.json`；本次不替换素材，不改变 `usedRange`。

## 验证与待审点

- `final/pilot-product/unitree-product-motion-bridge-v4-qa.json`：完整解码通过，1920x1080，30fps，`transient_pulse=0`。
- `final/pilot-product/unitree-product-motion-bridge-v4-qa-visual-flash-scan.json`：6 个 `sustained_change`，位于 108、234、316、352、438、474 帧，均为既有不透明状态切换。
- `final/pilot-product/motion-review-v37-product-motion-bridge/`：每个桥接抽取起点、文字建立、稳定中点、退出前和下一状态建立帧；`motion-review.json` 为 `pending_human_review`。

待人工确认：桥接文字的 1.2 秒停留是否自然，是否仍显得突兀或拖沓；产品、网页和 B2 跑动在相邻状态中是否保持单一主要阅读对象。
