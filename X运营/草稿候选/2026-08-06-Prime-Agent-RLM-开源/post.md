# Prime Agent 开源 RLM 编码/研究 Agent

## X正文

Prime Intellect 开源了 Prime Agent：长任务不靠把上下文一股脑塞进对话，而是把上下文、子 Agent 和工具调用放进持续运行的 Python 环境。

仓库是 MIT，macOS/Linux 可直接安装；它有后台会话、可编程子 Agent 和 `/refine`，能把本次任务里验证过的经验保留到 harness 状态中。

但它会以你的用户权限执行模型生成的命令，官方也明确说这不是安全沙箱。尚未在本账号环境安装测试；真要试，先用干净仓库或隔离环境。

https://www.primeintellect.ai/blog/prime-agent
https://github.com/PrimeIntellect-ai/prime-agent
