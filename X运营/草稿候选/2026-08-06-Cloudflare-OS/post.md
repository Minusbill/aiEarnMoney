# Cloudflare OS 开源

## 发布配置（不进入正文）

**账号**：@memegoai  
**模式**：draft（白天复核后可转 publish）  
**内容类型**：X original post  
**内容角色**：公司产品 / 开源 Agent 基础设施  
**最强事实来源**：Cloudflare 官方博客与 `cloudflare/cloudflare-os` GitHub 仓库。  
**媒体方案**：不上传图片；保留官方链接卡。  

## X正文

Cloudflare 把内部用的“AI 操作系统”开源了。

它不是装在电脑上的 OS，而是一个给公司用的 Agent 工作台：对话带着组织自己的知识和流程，Agent 能生成可分享的小应用；Gatekeepers 给每个 Agent/应用单独授权、记录动作，带副作用的操作还能留给人之后批量批准。

按 README 安装 pnpm 后可以本地跑，仓库许可证是 Apache-2.0。但 README 也写得很直白：这是 2026 年 8 月的 early-access 版本，仍有不少 rough edges，不该直接当生产系统。

官方博客：https://blog.cloudflare.com/cloudflare-os/  
GitHub：https://github.com/cloudflare/cloudflare-os
