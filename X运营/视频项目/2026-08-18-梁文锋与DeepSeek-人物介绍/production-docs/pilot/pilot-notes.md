# 代表段记录

状态：已完成第 03 章「2023 年路线分开」代表段的机器预检和用户 Studio 签收。

审阅候选：`final/pilot-branch-2023-route-v3.mp4`  
候选 SHA-256：`be6b2eead3df0f6c591ca3d97b1f9bcfd572ee0d17e944965366a725bc77aaa1`  
QA：`final/pilot-branch-2023-route-v3.qa.json`  
闪屏报告：`final/pilot-branch-2023-route-v3.qa-visual-flash-scan.json`  
运动帧审：`final/pilot-branch-2023-route-v3-motion-review/`

旧开场候选 `final/pilot/pilot.mp4` 及其 QA、时间线与预览文档只保留为历史研究，不能为当前代表段、声音、时间线或人工结论提供证据。

## 帧审

已核对 `0 / 114 / 255 / 375 / 495 / 511 / 527` 帧及联系表：

| 项 | 结论 | 证据 |
| --- | --- | --- |
| 路线关系 | 量化主线在分岔后仍向右，资源只沿分支移动 | 255、375 帧 |
| 短引与标识 | 引语、官方蓝鲸与主体关系依次建立，不叠页 | 375、495 帧 |
| 终态 | 引语出现后，路线和标识保持稳定 | 495、511、527 帧 |
| 音画同步 | 五个窗口均为 0 ms 偏移 | 当前 QA |
| 闪屏 | `transientCount=0`，无持续变化候选 | 当前闪屏报告 |

## 人工结论

用户已在 Studio 预览后确认通过。该结论只覆盖当前视频 SHA 上的代表段叙事、画面、节奏与试音可听性；不把临时 `xiaohe2` 升级为正式声音，也不解锁正式旁白、全片时间线、母版或发布。

结构化验收字段、时间和 SHA 见 `production-docs/pilot/pilot-review.json`。
