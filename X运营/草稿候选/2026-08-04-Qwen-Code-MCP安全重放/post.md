# Qwen Code：MCP 断线后的安全重放

## 发布配置（不进入正文）
**账号**：@memegoai  
**显示名**：SuperToken  
**模式**：draft  
**内容类型**：x-post original  
**最强来源**：https://github.com/QwenLM/qwen-code/releases/tag/v0.21.5  
**内容角色**：Qwen / AI 编程 Agent / MCP 工具安全

## X正文
Agent 断线，最怕的不是它停了，是它又把工具调了一遍。

Qwen Code v0.21.5 把 MCP 断线后的重放条件收紧：工具必须被显式标为幂等，且工作区可信，才允许重跑。

对会写文件、发请求、改环境的工具，这个限制很实在。"看起来没成功"，不能自动翻译成“再执行一次”。

更新来自 Qwen Code 官方 Release，适用于该项目的 MCP 重连逻辑：
https://github.com/QwenLM/qwen-code/releases/tag/v0.21.5

![Qwen Code MCP 断线后的安全重放条件，SuperToken 原创制图](images/qwen-code-mcp-safe-replay.png)
