# DeepSeek 开源 Agent：它真会干活吗？

## 发布配置（不进入正文）

**平台**：小红书创作服务平台  
**账号**：纯纯AI  
**模式**：publish  
**形式**：4 图原创机制科普  
**事实来源**：DeepSeek 官方 X、GitHub 仓库、架构文档、Web UI 指南与模型配置指南。  
**图片来源**：4 张均为本稿原创机制图，均标注“纯纯AI｜原创制图”。不下载、裁剪或重传第三方创作者素材。  

## 小红书标题

DeepSeek 开源 Agent：它真会干活吗？

## 小红书正文

DeepSeek 昨晚开源了 DeepSeek Harness。一套 Agent 真要干活，模型之外还得有工具、会话、权限和运行环境；Harness 把这些部分接成一个工作台。

把它拆成最容易理解的四件事：模型决定下一步，工具负责读文件或运行命令，会话留下工作记录，权限策略规定哪些动作需要先问人。以后看一个 Agent，别只看它用了什么模型，也要看它配了什么工具和边界。

DeepSeek 的做法是把模型、工具、技能、会话、沙箱、文件系统、执行循环、编排和 UI 都做成插件。模型能换，工具能换，运行环境也能换。对开发者来说，这比把所有能力锁进一个黑盒更容易组合和排查。

想试可以安装 Node.js 后运行 `npx @deepseek-ai/dsh web`。它会启动本地 Web 页面；填 API Key、选定工作目录后，官方文档称 Agent 可以读写工作区文件、运行命令、委派任务并维护计划，权限策略要求确认的操作会先问用户。

但它还不是“一键办事助手”。DeepSeek Harness 目前是 Developer Preview，官方明确后续会有破坏兼容的变动，也没有公布用了 Harness 后任务成功率、成本或安全性提升多少。当前文档还写明，DeepSeek 自己的 Chat Completions 路由是纯文本，图像输入会被界面拒绝。

这次能确认的是框架已经公开。它能不能真正省下开发时间，要看插件、权限策略和真实工作流怎么配。

资料：DeepSeek 官方 X、GitHub 仓库与开发者文档（2026 年 8 月 14 日核对）

#DeepSeek #AIAgent #AI工具 #开发者工具

## 图片顺序

1. `images/01-cover.png`：AI Agent 的四个工作部件与 Harness 的位置
2. `images/02-four-parts.png`：模型、工具、会话、权限的通俗拆解
3. `images/03-plugin-workbench.png`：官方“一切皆插件”的架构含义
4. `images/04-boundaries.png`：Developer Preview、官方跑分与文本路由边界
