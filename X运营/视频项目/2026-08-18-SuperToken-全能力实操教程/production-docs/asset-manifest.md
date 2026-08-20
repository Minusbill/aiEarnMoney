# 素材清单

状态：素材边界已登记，真实操作文件待采集

## 当前品牌合同

- 本片是 `SuperToken` 官方产品教程，唯一对外品牌为 `SuperToken`。
- `纯纯AI` / `ChunchunAI` 不属于本片品牌、主持人、角标、水印或封面元素。
- 旧概念素材若仍留在目录，只能作为历史审计资产，状态为 `retired`，不得进入当前时间线、封面或发布包。

| ID | 文件/URL | 类型 | 证据角色 | 具体对象 | 来源真实性 | 来源 | 权利/许可 | 采集时间 | SHA-256 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | `assets/official/supertoken-logo.png` | 官方产品图 | 事实对象 | SuperToken 官方公开品牌标识 | official_public | https://supertoken.cc/logo.png | 公开品牌标识；仅作品牌核验 | 2026-08-18 | `32132a307cad98d7f93b0384de87411f087bb34c148c932dcd5eea92101cbec3` | 封面和章节令牌名称 | 是 | 不代表模型目录或服务承诺 |
| A04 | `ui-capture/cc-switch-codex/operation.mp4` | 真实录屏 | 事实对象 | CC-Switch 与 Codex 的真实配置/请求 | authorized_internal | 本项目专用测试账号与临时仓库 | 仅本项目发布；Key 和路径脱敏 | 待采集 | 待采集 | 大模型代表段和全片 | 待审 | 录制前检查屏幕无完整 Key |
| A05 | `ui-capture/claude-code/operation.mp4` | 真实录屏 | 事实对象 | Claude Code 真实请求 | authorized_internal | 本项目专用测试账号 | 仅本项目发布；隐藏凭据 | 待采集 | 待采集 | 大模型短验证 | 待审 | 失败不剪成成功 |
| A06 | `ui-capture/gemini-cli/operation.mp4` | 真实录屏 | 事实对象 | Gemini CLI 真实请求 | authorized_internal | 本项目专用测试账号 | 仅本项目发布；隐藏凭据 | 待采集 | 待采集 | 大模型短验证 | 待审 | 模型 ID 以当日可用列表为准 |
| A07 | `ui-capture/infinite-canvas-image/operation.mp4` | 真实录屏 | 事实对象 | Infinite Canvas 图片节点和真实结果 | authorized_internal | 专用画布与测试账号 | 仅本项目发布；不展示高级配置 | 待采集 | 待采集 | 生图章节 | 待审 | 结果图和任务状态绑定日志 |
| A08 | `ui-capture/infinite-canvas-video/operation.mp4` | 真实录屏 | 事实对象 | Infinite Canvas 视频节点和异步任务 | authorized_internal | 专用画布与测试账号 | 仅本项目发布；任务 ID 脱敏 | 待采集 | 待采集 | 视频章节 | 待审 | 记录排队、处理中、成功 |
| A09 | `evidence/request-log.json` | 原始记录 | 证据上下文 | 本次测试的大模型、图片和视频请求时间与模型 | authorized_internal | SuperToken 测试账号导出/手工核对 | 仅内部审计，不进入画面原文 | 待采集 | 待采集 | 后台核验 | 否 | 只保留最小必要字段 |
| A10 | `ui-capture/cc-switch-live-gpt-hk/provider-enabled-safe-final.png` | 真实 UI 脱敏截图 | 事实对象 | CC-Switch 已切换的 SuperToken provider 状态 | authorized_internal | 本次专用测试会话 | 已裁去其他 provider、凭据、编辑页与私有路径 | 2026-08-18 | `cb5bd685a5f3d40f81ce2ad25c7040be8a93e9ac520f2e77623f0b913227c348` | 大模型章节的状态起点 | 是 | 只证明 UI 切换状态；不单独证明后续请求成功 |
| A11 | `production-docs/evidence/codex-live-run.json` | 脱敏执行证据 | 证据上下文 | Codex 在 SuperToken provider 的隔离任务结果 | authorized_internal | 本次专用测试会话 | 原始运行日志不拷入项目；仅保留白名单结果与 SHA | 2026-08-18 | `61193ec832e80df14af7ebecfbb4f5be3309894bd15465f29dadafac794adc8b` | R02 实操结果核验 | 否 | 证明范围仅限此夹具、此模型和这一次运行 |
| A12 | `production-docs/evidence/canvas-video-attempt-20260818.json` | 脱敏失败证据 | 证据上下文 | SuperToken Canvas 视频任务失败 | authorized_internal | 本次新建画布会话 | 只保留模型标签、参数和错误码；不保留 Key、账号或任务 ID | 2026-08-18 | `c5edfc05e3fed5d7d0acf12bde4e99fa1c7ba480a8b76d865a949cee5c4d306a` | 失败分支与排错说明 | 否 | 不得被后续成功任务覆盖或改写 |
| A13 | `production-docs/evidence/canvas-video-attempt-kling-20260818.json` | 脱敏失败证据 | 证据上下文 | SuperToken Canvas 第二个视频模型失败 | authorized_internal | 本次新建画布会话 | 只保留模型标签、参数和错误码；不保留 Key、账号或任务 ID | 2026-08-18 | `40edba5eaf2d2e9082e63ad6a6d53c8fcc35624c42817a42b5553fc1b70325b2` | 失败分支与排错说明 | 否 | 与 A12 合并说明 Adobe 视频通道状态，不能外推所有视频能力 |

## 动态素材准入（MP4 / WebM / MOV 等）

真实录屏进入时间线前，必须为每个文件生成同源 SHA 的视觉闪屏报告，填写实际 `usedRange`、入场和出场策略；任何白屏、黑屏、加载占位、遮罩残影或瞬时脉冲进入使用范围都要先修复。

| 动态文件 | 源片 SHA-256 | 扫描报告 / SHA-256 | 实际使用区间 | 入场稳定策略 | 出场稳定策略 | 范围内持续变化与人工结论 | 说明 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 待采集的真实操作 MP4 | 待采集 | 待生成 | 待测量 | `trim_to_stable_frame` 或 `opaque_bridge` | `hold_then_cut` | 待抽帧审看 | 不以“官方页面”省略扫描 |

## 事实边界

产品、客户端、网页、模型和任务结果只使用真实对应素材。视觉工作台只使用 `https://canvas.supertoken.cc/`；此前误开的 `ai.supertoken.cc` 页面不属于本片候选采集路径，其任务、历史和截图不得进入时间线。3D 令牌、轨道和章节关系图是编辑解释；Image2 只用于无字概念层，不能替代真实产品界面、真人、生成结果或后台数据。

本项目当前不启用任何纯纯AI概念层。旧素材不在 active manifest 中，也不得从历史项目复制回本片。
