# Pi Agent 入门：一个只有四件工具的 coding agent，为什么突然火了

## 发布配置（不进入正文）

**账号**：@memegoai
**状态**：草稿，尚未发布
**内容类型**：X Article / 公众号技术科普均可复用
**信息截止**：2026-08-11（Asia/Shanghai）
**推荐标题**：Pi Agent 入门：一个只有四件工具的 coding agent，为什么突然火了
**备选标题 A**：同一个 DeepSeek，为什么换成 Pi Agent 能多做对 6 道题？
**备选标题 B**：Pi、Oh My Pi、Codex、Claude Code，coding agent 到底怎么选？
**分享摘要**：Pi 不训练模型，也不试图把所有功能塞进终端。它只给模型一组很小的工具，再把模型、会话和扩展能力交给用户控制。最近一组同模型测试让它受到关注，更值得研究的是它对 coding agent “外壳”的另一种设计。
**封面**：`images/00-pi-official-social.png`，使用 Pi 官网公开社交卡片，单独上传，不计入正文图片。
**正文图片**：Pi 交互界面、会话树两张官方图片；Composio 测试图仅从原帖引用，不下载后冒充原创。
**排版说明**：发布到 X Articles 时用编辑器原生标题、列表和代码样式，不把 Markdown 符号直接粘贴后期待自动渲染。

## X 正文

同一个模型，放进不同的 coding agent，结果能差多少？

Composio 最近让 8 套 agent 工具调用同一个 DeepSeek V4 Flash，完成 30 项任务。Pi Agent 做对 20 项，Oh My Pi 做对 17 项，Claude Code、Codex 和 Deep Agents 各做对 16 项，OpenCode 做对 14 项。

这只是 Composio 的一组测试。模型路由、重复次数和每套工具的详细配置没有全部公开，不能据此宣布 Pi 已经“全面超过”其他产品。但 14/30 到 20/30 的差距，足以提醒我们一件事：决定 agent 表现的，不只有模型。

模型负责理解和推理，agent 外壳负责把项目文件交给模型，提供可调用的工具，保存会话，再把模型的决定变成真实操作。同一个“大脑”装进不同的工作台，能看到什么、能做什么、上下文如何整理，都会改变最终结果。

Pi 正好把这个工作台做到了很小。

![Pi 官方展示的交互界面](images/01-pi-interactive-mode.png)

## Pi 到底是什么

Pi 的官方定义是“minimal terminal coding harness”，可以理解为一套运行在终端里的极简编程 agent 外壳。

它位于模型之外，也不绑定某一家模型公司。Pi 由 Mario Zechner 发起，采用 MIT 许可证，当前代码库位于 Earendil 组织。截至 2026 年 8 月 11 日，npm 上的 `@earendil-works/pi-coding-agent` 最新版本是 0.84.1。

第一次启动时，Pi 默认给模型四件工具：

- `read`：读取文件
- `write`：创建或覆写文件
- `edit`：对现有文件做局部修改
- `bash`：运行终端命令

CLI 还提供 `grep`、`find` 和 `ls`，用户可以按任务决定是否启用。工具数量不多，模型面对的选择也更明确：先看文件，再改代码，最后运行测试或命令验证结果。

这也是 Pi 最容易被误解的地方。它的“少”来自主动选择。官方没有把子 Agent、计划模式、MCP、权限弹窗、待办系统和后台 Bash 固定进核心。需要这些能力的人，可以安装 Pi Package、写 TypeScript Extension，或者用容器与 tmux 组合自己的工作流。

## Pi 最特别的五个地方

### 1. 模型可以随时换

Pi 内置支持多家模型提供商。用户可以通过订阅登录，也可以配置 API Key；OpenAI、Anthropic、Google、DeepSeek、xAI、OpenRouter 等都在官方列表中。

它也支持本地和兼容接口，包括 llama.cpp，以及通过自定义 provider 接入 Ollama、LM Studio、vLLM 一类服务。一个项目可以先用速度快、成本低的模型浏览代码，遇到复杂重构时再切换模型，不必换掉整个 agent 工具。

### 2. 会话不是一条只能向下滚动的聊天记录

Pi 把会话保存在 JSONL 文件中，每条记录都有父子关系。输入 `/tree`，可以回到任意节点，从那里继续另一条路线；原来的分支仍然保留。

例如，你可以让 agent 分别尝试“最小修复”和“完整重构”，然后回到分叉点比较两条方案。`/fork` 会从过去的一条用户消息创建新会话，`/clone` 则复制当前分支。长对话接近上下文上限时，Pi 会自动压缩较早内容，也允许用户用 `/compact` 手动整理。

![Pi 官方展示的会话树](images/02-pi-tree-view.png)

### 3. 项目规则能跟着仓库走

Pi 启动时会读取项目中的 `AGENTS.md` 或 `CLAUDE.md`。团队可以把代码规范、测试命令、禁止修改的路径和交付要求放在仓库里，让每次新会话都从同一套边界开始。

Skills 负责按需加载一套专业流程，Prompt Templates 用来保存常用提示词。两者都是普通文件，适合放进 Git 一起维护。

### 4. 扩展构成了主要设计

Pi 的 Extension 是 TypeScript 模块，可以增加工具、命令、快捷键和界面，也能拦截工具调用。

团队可以自己做一个部署工具，限制 agent 修改 `.env`，在危险命令前增加确认，或者把公司内部的代码检索接进来。Pi Package 再把 Extension、Skill、Prompt 和主题打包，便于跨项目安装。

这给了高级用户很大自由，也把责任交给了用户。第三方 Package 可以执行任意代码，Extension 拥有完整系统权限。安装前必须查看源码和版本，不能把来源不明的包直接放进日常开发机。

### 5. 它不只是一块终端聊天框

Pi 有四种运行方式：

- 交互模式：日常在终端中边聊边改
- Print / JSON：执行一次任务后输出结果，适合脚本和 CI
- RPC：通过标准输入输出接入其他进程
- SDK：把 Pi 的会话能力嵌入自己的 Node.js 应用

这意味着同一套 agent 可以从个人工具逐步进入自动化流程。你不必为了做一个小型代码助手，重新实现模型选择、工具调用、会话保存和上下文压缩。

## 五分钟装好并完成第一次任务

Pi 当前要求 Node.js 22.19.0 或更高版本。确认环境后，可以通过 npm 安装：

```bash
npm install -g --ignore-scripts @earendil-works/pi-coding-agent
```

官方也提供安装脚本：

```bash
curl -fsSL https://pi.dev/install.sh | sh
```

进入一个测试仓库后启动：

```bash
cd your-project
pi
```

第一次使用可以依次输入：

```text
/login
/model
```

`/login` 用于选择并登录模型提供商，`/model` 用于选择当前模型。也可以通过环境变量提供 API Key，但不要把真实密钥写进仓库、提示词或终端历史。

第一条任务不要直接写“帮我优化整个项目”。给它一个边界清楚、可以验证的目标：

```text
先阅读这个仓库的 AGENTS.md、README 和测试配置。
找出用户注册接口失败的原因，只修改直接相关文件。
完成后运行对应测试，并说明改动和仍未覆盖的风险。
```

这种写法给出入口、范围、验收和停止条件，任何 coding agent 都更容易稳定执行。

## 三种最实用的用法

### 阅读陌生仓库

先让 Pi 只读不改：

```bash
pi --tools read,grep,find,ls \
  "阅读项目入口、核心模块和测试，画出请求链路，不要修改文件"
```

这适合接手旧项目、审查开源仓库，也适合在授权改动前先确认 agent 是否理解了边界。

### 修复一个可以复现的问题

把错误日志、复现步骤和预期行为放在同一条任务里。要求它先复现，再修改，最后重新运行同一项测试。问题越具体，结果越容易检查。

如果第一条路线不理想，可以回到 `/tree` 的分叉点，保留现场后尝试另一种实现，而不是把越来越长的纠正信息堆进同一条聊天。

### 接进脚本或自己的产品

一次性任务可以使用 Print 模式：

```bash
cat README.md | pi -p "提取安装、测试和发布命令"
```

需要结构化事件时使用 JSON 模式；非 Node.js 程序可以通过 RPC 通信；Node.js 产品则可以直接调用 SDK。Pi 在这里更像一个可嵌入的 agent 运行时，而不是只能由人操作的终端应用。

## Pi、Oh My Pi、Claude Code、Codex 怎么选

这些工具没有一条适合所有人的总排名。选择取决于你想要“现成工作台”，还是“可以自己改造的底座”。

### Pi：适合想控制外壳的人

Pi 核心小、模型选择广，会话树和扩展能力突出。它适合愿意维护配置、希望自己定义工具与安全边界的开发者，也适合把 agent 嵌进内部流程的团队。

代价同样明确：许多别人内置的能力要自己组合。原生 Pi 没有默认权限弹窗，第一次使用不该直接指向装有重要资料的主目录。

### Oh My Pi：Pi 的重装备分支

Oh My Pi 不是 Pi 的新版本，而是 `can1357/oh-my-pi` 维护的独立 fork。它走“开箱即用”路线，内置 LSP、调试器、子 Agent、浏览器、桌面控制和记忆等更多能力。

希望直接获得丰富工具的人会更省时间。与此同时，系统更复杂，工具更多，用户要理解的权限面也更大。

### Claude Code：完整的 Claude 工作流

Claude Code 提供终端、IDE、桌面和 Web 入口，也内置权限模式、MCP、Skills、Hooks 与子 Agent。它适合重度使用 Claude，希望官方把主要能力整合好的人。

Pi 的优势在于模型与工作流更容易替换；Claude Code 的优势是产品体验和 Claude 生态更统一。

### Codex CLI：更强调执行、审查与权限控制

Codex CLI 可以在终端中阅读、修改和运行代码，也覆盖自动化、代码审查与任务委派。OpenAI 官方提供模型、推理强度、权限和 sandbox 控制。

如果团队已经使用 Codex 或 OpenAI 的开发工作流，整合成本通常更低。Pi 更像一套可以拆开重组的基础部件，Codex 则提供较完整的官方执行环境。

### OpenCode：开源、多模型，又比 Pi 更完整

OpenCode 同样强调开源和多模型选择，内置 build、plan agent 与通用 subagent。它处在 Pi 的极简底座和商业产品的完整体验之间，适合想保留模型自由，又不想从头组装常用功能的人。

### Hermes Agent：目标已经超出写代码

Nous Research 的 Hermes Agent 更接近长期个人 Agent。它强调持久记忆、技能学习、消息平台、定时任务、远程环境和子 Agent。

如果目标是持续运行的个人助理，Hermes 覆盖面更大；如果主要任务是在仓库内读写代码，Pi 的边界更清楚。

## 如何理解那组 20/30 测试

Composio 的 30 题测试里，Pi 取得 20 次通过。该机构还估算，在当次新增的四套 harness 中，Pi 每个成功任务的成本约为 0.028 美元，中位耗时约 132.2 秒。

这些数字适合用来提出问题，不适合写成永久排名。测试只覆盖一组任务、一个模型和当时的工具版本。Prime Agent 虽然有 15 次通过，却有 6 次未评分，也不能把它简单换算成比例后与完整 30 次运行横比。

更有价值的结论是：模型能力要经过工具定义、系统提示、上下文管理和错误恢复才能落到任务上。Pi 的小工具集在这组题里表现很好，说明精简的执行环境有时会减少模型的选择负担。换成需要浏览器、多人协作或长时间后台运行的任务，丰富工具也可能更合适。

## 使用 Pi 前，先守住三个边界

第一，先在测试仓库、容器或受限账号中使用。原生 Pi 不会替你弹出一套固定的命令权限确认流程。

第二，第三方 Package 和 Extension 先审源码再安装。它们能读取文件、执行命令，也可能接触环境变量中的凭证。

第三，给自动化任务设置可验证的停止条件。测试通过只证明那组测试覆盖的行为，agent 自己说“完成”也不是验收证据。

Pi 最有意思的地方，在于它把 coding agent 的外壳变成了用户可以修改的软件层。一张榜单带来了关注，这个软件层才是它可以长期留下的价值。

模型还会继续换，今天好用的榜首也会变化。工具、上下文、权限和验证流程却会留在团队里。愿意自己搭工作台的人，值得试试 Pi；更在意开箱即用的人，Claude Code、Codex、OpenCode 或 Oh My Pi 可能更合适。

选择 agent 之前，先问清楚自己要的是一辆整车，还是一套可以不断改装的底盘。

## 来源与信息截止

- Pi 官网与文档：https://pi.dev/ 、https://pi.dev/docs/latest
- Pi coding agent 官方 README：https://github.com/earendil-works/pi/tree/main/packages/coding-agent
- Pi npm 包：https://www.npmjs.com/package/@earendil-works/pi-coding-agent
- Pi 许可证：https://github.com/earendil-works/pi/blob/main/LICENSE
- Oh My Pi 仓库：https://github.com/can1357/oh-my-pi
- Composio 测试原帖：https://x.com/composio/status/2086814488162972027
- Claude Code 官方文档：https://code.claude.com/docs/en/overview
- Codex CLI 官方文档：https://developers.openai.com/codex/cli
- OpenCode 仓库：https://github.com/anomalyco/opencode
- Hermes Agent 仓库：https://github.com/NousResearch/hermes-agent
- 信息截止：2026-08-11（Asia/Shanghai）
