# Mu：把“日常互联网”做成 Agent 工具箱

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：publish  
**内容类型**：x-post  
**选题线**：开发者工具与 Agent 基础设施  
**来源**：GitHub `micro/mu` 官方仓库；Hacker News 仅作发现线索

## X正文
一个挺实用的开源项目刚在 Hacker News 出现：Mu，想把“日常互联网”直接做成 Agent 的工具箱。

仓库 README 写明，它把新闻、搜索、邮件、市场、天气、视频、地点、图片、文件、日历等 67 个工具，放到一个 MCP endpoint 里；可以直接连接 https://micro.mu/mcp，也能自托管成一个 Go 二进制。项目采用 AGPL-3.0。

我觉得它有意思的点不只是工具多，而是把搜索、存储、邮件这类有副作用的能力放进同一套授权边界里。对做 Agent 的人来说，下一步要看的其实是：权限、审计和成本控制能不能跟上。

项目：https://github.com/micro/mu

来源：Mu 官方仓库 README 与 GitHub 页面；工具数量和能力以当前版本为准。
