# Claude Code：zsh 权限检查绕过修复

## 发布配置（不进入正文）
**账号**：@memegoai  
**显示名**：SuperToken  
**模式**：draft  
**内容类型**：x-post original  
**最强来源**：https://github.com/anthropics/claude-code/releases/tag/v2.1.221  
**内容角色**：Claude Code / Agent 权限 / 开发者安全更新

## X正文
Claude Code 修了一个会把“该确认”跳过去的边角。🧯

Anthropic 今早发布 v2.1.221：在 zsh 的 `[[ ... ]]` 正则条件里，Bash 工具的权限检查可能被隐藏命令绕过。更新后，受影响命令会重新要求确认。

这只描述 Claude Code 的 Bash 权限检查，不等于终端本身有通用漏洞；但给 Agent 放终端权限的人，今天的动作很简单：更新。

Release：
https://github.com/anthropics/claude-code/releases/tag/v2.1.221

范围：仅适用于 Claude Code 的 Bash 工具权限检查。

![Claude Code v2.1.221 修复 zsh 条件中的 Bash 工具权限检查绕过，SuperToken 原创制图](images/claude-code-zsh-permission-fix.png)
