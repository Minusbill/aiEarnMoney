# 题材研究卡

状态：已完成初版，待真实账号和客户端验证

本文件把“看过文档”变成可回溯的产品证据。它不证明平台效果，也不授权复用第三方画面、脚本或界面皮肤。

## 本片题材

- 内容类型（只填一种）：`product_intro`
- 本片事实主角：SuperToken 账号、CC-Switch 配置、Infinite Canvas、真实请求与结果。
- 这次想验证的一项镜头或叙事机制：用同一枚“任务令牌”从大模型配置交接到图片节点，再交接到视频任务；真实界面负责证明，3D 只负责解释关系。
- 不采用的皮肤、话术、素材或结论：不把 CC-Switch 当成 SuperToken 全部能力；不使用假终端、假模型卡、旧截图、完整 Key、未验证的模型数量、价格、SLA 或“万能 Key”口号。

## 发现级样本池

| ID | URL | 创作者/平台 | 题材匹配原因 | 可观察状态 | 不作为的证据 |
| --- | --- | --- | --- | --- | --- |
| S01 | https://supertoken.cc/ | SuperToken 官方 | 产品入口 | 首页产品入口 | 不证明全部能力已在一次操作中成功 |
| S02 | https://docs.supertoken.cc/guide/account | SuperToken 文档 | 账号与 Key | 创建 Key 操作 | 不证明权限自动覆盖所有模型 |
| S03 | https://docs.supertoken.cc/guide/models | SuperToken 文档 | 模型选择 | 按任务选择入口 | 不证明模型长期可用 |
| S04 | https://docs.supertoken.cc/guide/pricing | SuperToken 文档 | 分组计价 | 分组和费用说明 | 不做最低价结论 |
| S05 | https://docs.supertoken.cc/tools/cc-switch/ | SuperToken 文档 | 配置中枢 | CC-Switch 字段和测试路径 | 不把旧截图当当前配置 |
| S06 | https://docs.supertoken.cc/tools/codex/ | SuperToken 文档 | OpenAI 兼容客户端 | Codex 真实任务 | 不证明所有客户端同一协议 |
| S07 | https://docs.supertoken.cc/tools/claude-code/ | SuperToken 文档 | Anthropic 兼容客户端 | Claude Code 真实请求 | 不证明所有 Claude 功能无差别可用 |
| S08 | https://docs.supertoken.cc/tools/gemini-cli/ | SuperToken 文档 | Gemini CLI | Gemini 真实请求 | 不把模型示例写成永久清单 |
| S09 | https://docs.supertoken.cc/tools/infinite-canvas/ | SuperToken 文档 | 视觉工作台 | 授权、图片节点、视频节点 | 不把画布配置当 API 全功能证明 |
| S10 | https://docs.supertoken.cc/api/image/ | SuperToken 文档 | 图片 API | 同步/异步字段关系 | 不在主片硬塞全部参数 |
| S11 | https://docs.supertoken.cc/api/video/ | SuperToken 文档 | 视频 API | 异步任务、轮询或 Webhook | 不保证每个模型都返回同样字段 |
| S12 | https://github.com/farion1231/cc-switch | CC-Switch 官方 | 工具支持范围 | Claude Code、Codex、Gemini CLI 支持 | 不代表 SuperToken 对上游工具版本负责 |

## 深拆样本

| 样本 | 公开来源与权利边界 | 时点 A → B | 可迁移机制 | 拒绝项 | 映射至本片证据对象或镜头 |
| --- | --- | --- | --- | --- | --- |
| CC-Switch 官方 README | https://github.com/farion1231/cc-switch；只引用工具能力，不复制界面皮肤 | provider 未选择 → 客户端配置切换 | 统一 provider → 多客户端配置 | 不复刻界面，不把 CC-Switch 说成 SuperToken | CC-Switch 真实配置窗口 |
| Infinite Canvas 文档 | https://docs.supertoken.cc/tools/infinite-canvas/；只作为官方操作说明 | 空画布 → 图片节点 → 视频节点 | 图片结果作为视频输入的共享对象 | 不使用历史画布截图冒充本次生成 | 图片与视频代表段 |
| 图片/视频 API 文档 | https://docs.supertoken.cc/api/image/；https://docs.supertoken.cc/api/video/ | 创建任务 → 查询/回调 → 结果 | 异步状态阶梯 | 不把异步剪成即时返回 | 错误分支与 API 章节 |

## 本片类型合同

### 产品介绍

- [x] 实物或真实 UI：CC-Switch、三个客户端、Infinite Canvas 和后台记录。
- [x] 一个公开可复现的任务或状态变化：大模型任务、图片生成、视频异步生成。
- [x] 局部/结果：代码 diff 与测试结果、真实图片、真实视频和用量记录。
- [x] 何时值得用、何时不够：大模型走客户端配置；视觉创作走画布；Key 权限、额度和模型可用性仍需单独确认。

## 代表段验证

- 计划覆盖的 15–20 秒：CC-Switch 切换 SuperToken → Codex 请求成功 → 后台记录出现。
- 将验证的机制：真实配置状态、客户端结果与后台证据的连续对应。
- 需要人工检查的帧/听感问题：配置字段清晰、Key 不泄露、终端结果不被字幕遮挡、切换无白闪、旁白短句自然。
- 通过条件：审看者不看稿，仍能指出 SuperToken 是主角、CC-Switch 只负责大模型客户端配置，并说出图片/视频走 Infinite Canvas。
- 复盘去向：`failure-log.md` / `视频能力基线-v1.md`（仅真实项目 + 匹配 SHA + 人工认可后升级能力状态）
