# Kimi Code 0.33.0：CLI 运行时与 Agent 工具接入更新

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：publish  
**内容类型**：x-post original  
**内容角色**：开发者工具 / Agent 运行时更新  
**最强事实来源**：Kimi Code 官方 GitHub Release：https://github.com/MoonshotAI/kimi-code/releases/tag/%40moonshot-ai/kimi-code%400.33.0

## X正文
Kimi Code 0.33.0 的变化，重点不在版本号：

- v2 CLI 的官方插件市场加入 Kimi Computer Use 和 WebBridge，`/plugins` 支持安装、失败重试；
- 交互 TUI、`kimi -p`、ACP、`export`、`provider` 默认切到 agent-core-v2，可用 `KIMI_CODE_LEGACY_FLAG=1` 回退；
- MCP 的 `structuredContent` 和 `_meta` 不再被丢给模型，macOS 大技能目录触发的工具调用错误也修了。

这是一版 CLI / Agent 运行时更新，不是新模型发布。我还没实测，不把 release note 当成普遍可用性证明。

官方 release：https://github.com/MoonshotAI/kimi-code/releases/tag/%40moonshot-ai/kimi-code%400.33.0
