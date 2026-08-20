# Cloudflare Wallets：给 Agent 的身份与预算

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：publish  
**内容类型**：x-post quote  
**内容角色**：AI Agent 基础设施 / 支付边界  
**引用对象**：https://x.com/CloudflareDev/status/2084703103333654765  
**最强事实来源**：Cloudflare 官方博客：https://blog.cloudflare.com/wallets/；引用保留官方原帖，不下载或重传媒体。

## X正文
互联网头号保安，开始给 AI Agent 设计“零花钱”了。

Cloudflare 的方案拆成两层：Account Wallet 管资金，Virtual Wallet 给 Agent 单独设额度、白名单和单笔上限；x402 负责把微支付挂到 HTTP 请求上。设计目标是让 Agent 去试 API、MCP 工具和内容，超出边界再找人接管。

现在能做的第一步是认领 Wallet handle。官方博客写得很清楚：充值和支付功能是后续上线，不是今天注册完就能让 Agent 自动花钱。
