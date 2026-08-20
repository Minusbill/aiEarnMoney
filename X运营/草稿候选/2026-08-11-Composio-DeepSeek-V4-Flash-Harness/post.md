# Composio：同一模型换 Harness，30 项任务相差 6 次通过

## X正文

Composio 这组 30 项测试里，同一个 DeepSeek V4 Flash 换一套 Agent 运行框架，通过数能从 14 个跳到 20 个。

它一共对比了 8 套 harness。Pi Agent 通过 20 个，Oh My Pi 通过 17 个；Claude Code、Codex 和 Deep Agents 各通过 16 个，OpenCode 通过 14 个。新增的四组里，Pi 每个成功任务约花 0.028 美元，中位耗时 132 秒，也是最省、最快的一套。

工具编排、上下文管理和重试策略，都会改写 Agent 的结果与账单。

样本只有 30 项，Prime Agent 还有 6 次运行未被评分。这张图适合说明 harness 很重要，无法据此宣布谁长期最强。

以后看 Agent 榜单，模型名后面还得再问一句：套的是什么 harness？
