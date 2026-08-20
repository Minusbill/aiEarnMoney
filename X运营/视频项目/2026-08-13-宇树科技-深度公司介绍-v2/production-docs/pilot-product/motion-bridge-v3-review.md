# 产品动作桥接 v3 版式修订

状态：`pending_human_review`。此记录只覆盖静音产品动作桥接候选，不改变全片步骤 07、09 的失败状态。

## 候选与范围

- 成片：`final/pilot-product/unitree-product-motion-bridge-v3.mp4`
- SHA-256：`537b7e73d7b0f29b68ee46c427e31a043a0b2e0a5c9957fce441815eddfd64db`
- 时长：`20.053333s`，1920x1080，30fps
- 真实素材顺序未改：G1 真实动作 → G1 官网页 → Go2 真实动作 → Go2 官网页 → B2 官网跑动。
- 素材来源、权利边界、动态源 SHA 与实际使用范围沿用 `pilot-product/shot-recipes-v34-motion-bridge.json`；本次不新增或替换任何事实素材。

## 本次视觉修复

用户指出产品展示中横贯画面的横线与紧贴的小字抢走了真实机器人动作的注意力。本次只改信息层级：

1. 删除每个产品展示状态中的全宽强调线、冗余栏目名和底部“非仿制”提示。
2. 左上只保留型号与一行用途说明；来源退为右上 16px 辅助标注。
3. 三个不透明桥接删除横线和第二行说明，改为单行 `前一状态 → 下一状态`。
4. 不改变真实视频、公开网页、桥接时长或不透明切换机制。

## 机器证据与待审点

- `final/pilot-product/unitree-product-motion-bridge-v3-qa.json`：完整解码通过，`transient_pulse=0`。
- `final/pilot-product/unitree-product-motion-bridge-v3-qa-visual-flash-scan.json`：6 个 `sustained_change`，均为既有不透明状态切换，非瞬时闪屏。
- `final/pilot-product/motion-review-v36-product-motion-bridge/`：抽取了产品建立态、桥接中点、网页稳定态与 B2 末态帧；`motion-review.json` 仍为 `pending_human_review`。
- 480px 审阅帧：`frame-000054-480w.png`、`frame-000155-480w.png`、`frame-000450-480w.png`。产品型号和用途仍可辨认，来源不是主阅读信息。

保留的持续变化帧为 108、198、280、298、384、402，分别对应动作/网页/型号间的既有不透明切换；用户需确认过场文案、页面建立与机器人动作均无抢镜、叠读或节奏问题。
