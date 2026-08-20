# OpenAI Codex alpha：MCP 工具开始区分“从哪儿出现”

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：draft  
**内容类型**：x-post original  
**内容角色**：AI 开发者工具 / MCP 工具治理
**最强来源**：https://github.com/openai/codex/releases/tag/rust-v0.147.0-alpha.7

## X正文
Codex 的 MCP 工具，开始分“从哪儿出现”了。🧩

OpenAI Codex `rust-v0.147.0-alpha.7` 的官方提交新增 `omit_tools_from`：MCP server 可以分别不出现在直接调用、延迟搜索或 Code Mode。另一个提交把 Agent Plugins v1 的 `mcp.json` 转成 Codex 配置，并校验路径、HTTP 地址和客户端自有 headers。

这还是 alpha，发布页没有稳定版变更说明；目前能确认的是代码已加入这些配置和测试。对 MCP 开发者，工具“能不能调用”开始拆成“在哪个入口露出”。

Release：https://github.com/openai/codex/releases/tag/rust-v0.147.0-alpha.7
提交：https://github.com/openai/codex/commit/51c9ed6d4f6665faa6c443dfa10a8460fd0edbdd
https://github.com/openai/codex/commit/bd12b3a9ecc88af606434335eaf905ea4a22dc44

![Codex alpha MCP 工具入口控制示意图，SuperToken 原创制图](images/codex-mcp-surfaces.png)
