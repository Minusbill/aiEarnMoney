# DeepSeek Harness：把 AI Agent 拆成可替换的零件

## X正文

DeepSeek 昨晚开源了一套让模型干活的 Agent 底盘。

它叫 DeepSeek Harness（`dsh`）。和模型发布不同，它处理的是 AI 怎么干活：从模型和工具，到会话和权限，再到执行循环和 UI，官方都做成可替换的插件。

![DeepSeek Harness：模型、工具、会话、沙箱与执行循环组成可替换的 Agent 工作台](images/01-agent-workbench.png)

翻成大白话：做一个能干活的 AI，光有“大脑”不够。模型负责想下一步；工具让它读文件或运行命令；会话保存过程；权限策略决定哪些动作要人点头。

![一个 AI Agent 的四个部分：模型是大脑，工具是手，会话是工作日志，沙箱与审批是门禁](images/02-four-parts.png)

Harness 的工作，是把这些零件拆开组合。模型可以换，工具可以换，执行环境也可以换。以后看 Agent，不能只问它用什么模型，还要看它给模型配了什么工具和边界。

![从一体化黑盒到插件工作台：模型、工具、会话、沙箱、循环和 UI 可以按需替换](images/03-plugin-architecture.png)

想试，装好 Node.js 后运行 `npx @deepseek-ai/dsh web`，它会启动本地 Web 页面。填 API Key、选定工作目录后，官方文档称 Agent 可以读写工作区文件、运行命令、委派任务并维护计划；当前权限策略要求确认的操作，界面会先问用户。

![DeepSeek Harness 当前能确认的操作路径，以及 Developer Preview、文本路由和官方跑分缺失等边界](images/04-use-and-boundaries.png)

有两个限制要写在前面。DeepSeek Harness 仍处于 Developer Preview，官方明确后续会有破坏兼容的变动；它也没有公布“用了 Harness 后任务成功率提高多少”的官方数据。

另一个细节：Harness 能添加其他模型提供方和自定义 OpenAI 兼容接口；但当前文档写明，DeepSeek 自己的 Chat Completions 路由是纯文本，图像输入会被界面拒绝。框架灵活，不代表每一条模型路由都有同样能力。

这次发布只说明框架已经公开。它的实际价值，还要由插件、权限策略和真实开发工作流来验证。

https://x.com/deepseek_ai/status/2087887408440164663
https://github.com/deepseek-ai/deepseek-harness
