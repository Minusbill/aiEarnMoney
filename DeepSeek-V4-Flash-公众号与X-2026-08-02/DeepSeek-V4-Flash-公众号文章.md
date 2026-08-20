# DeepSeek V4-Flash 更新：82.7 分之外，Codex 先接入

## 发布配置（不进入正文）
**推荐标题**：DeepSeek V4-Flash 更新：82.7 分之外，Codex 先接入  
**分享摘要**：DeepSeek 把 V4-Flash API 推入公测时，同时放出了 1M 上下文、Responses API、Codex 接入、并发和价格这组字段。82.7 分值得看，但测试系统和更新范围同样要看清。  
**封面文案**：82.7 分之外，它先挤进了 Codex  
**账号**：纯纯AI  
**信息截止**：2026 年 8 月 3 日（北京时间）

**备选标题**：

1. DeepSeek V4-Flash 更新了什么？开发者该盯 82.7，还是盯 Codex？
2. 一张 82.7 分的榜单，带火了 DeepSeek V4-Flash
3. DeepSeek V4-Flash 更新了什么？APP 没变，Codex 先接入
4. DeepSeek 把 Flash 推进 Codex：价格、并发与 1M 上下文的组合
5. DeepSeek V4-Flash 公测后，AI 编程的账该怎么算？

## 公众号正文

![封面：DeepSeek V4 Flash 技术解读](images/00-cover-v2.png)

<p style="margin:10px 0 28px;color:#8a8f98;font-size:13px;line-height:1.7;text-align:center;">原创技术解读封面，不代表 DeepSeek 官方页面；纯纯AI原创制图。</p>

7 月 31 日，DeepSeek 把 <code>deepseek-v4-flash</code> 的正式 API 版本推入公开测试。过去两天，最显眼的数字是 Terminal Bench 2.1 的 82.7。榜单带来热度，开发者还要把它放回接口、价格和工具调用的完整上下文里看。

同一份官方文档里，V4-Flash 同时给出了 1M 上下文、Responses API、Codex 接入、2,500 并发上限和一套显著低于 V4-Pro 的同口径 API 价格。对于把模型接进编程 Agent 的人来说，这是一组会直接影响“能不能大规模跑”的参数。

先把边界放在前面：这里的性能、价格和接口能力均来自 DeepSeek 官方材料；我们没有对 V4-Flash 做独立复测，也不能凭一个 Agent 基准分数断言它在真实仓库里已经赢过所有模型。

<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">一、82.7 分很抢眼，但它不是一张“裸模型成绩单”</h3>

DeepSeek 在更新页中称，V4-Flash 的 Agent 能力相较 V4-Pro-Preview 有明显提升，并列出了 Terminal Bench 2.1 的 82.7、NL2Repo 的 54.2、Cybergym 的 76.7 等成绩。

问题在于，官方同页也给出了 Terminal Bench 2.1 的测试组合：用于公开基准中的 Code Agent 任务，采用的是尚未发布的 <code>DeepSeek Harness</code> minimal 模式，推理强度设为 <code>max effort</code>，并使用 <code>top_p=0.95</code> 和 <code>temperature=1.0</code>。

差别在于，Agent 的结果来自模型、脚手架、工具调用循环和采样设置的共同作用。把这组结果读成“V4-Flash 裸模型就是 82.7”，会把最有信息量的条件一并删掉。更稳妥的说法是：DeepSeek 公布了一套针对 Code Agent 的系统结果，并把这套系统能力作为 V4-Flash 正式版的卖点。

![图表：82.7 分的测试边界](images/01-agent-system-v3.png)

<p style="margin:10px 0 28px;color:#8a8f98;font-size:13px;line-height:1.7;text-align:center;">数据来源：DeepSeek API Change Log（2026.07.31）；纯纯AI原创制图。</p>

还有两项要单列。DSBench-FullStack 和 DSBench-Hard 是 DeepSeek 自己的内部测试集，不能和 Terminal Bench 这类公开基准放进同一条横向排名。官方也没有在这次更新中给出真实企业项目的完成率、人工返工比例或稳定性数据。

<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">二、这次更像一次开发者侧更新，APP 和网页端没有换模型</h3>

这次进入公开测试的是 <code>DeepSeek-V4-Flash-0731</code> API。官方明确写了两件容易被忽略的事：它与 Preview 保持相同的模型架构与规模，只做了再次后训练；本次只升级 V4-Flash API，V4-Pro API 和 APP/WEB 模型没有变化。

也就是说，普通用户在网页或 App 里未必立刻感到不同，热点首先落在调用 API、搭建 Agent、接入代码工作流的人身上。这也解释了为什么讨论区会一直围着基准、接口和工具调用打转。

DeepSeek 在 4 月的 V4 Preview 发布页曾称，V4-Flash 是总参数 284B、激活参数 13B 的快速、经济型选择；7 月这次更新沿用同一架构与规模，把这个产品线推进到 API 正式版公测。

<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">三、价格、并发和协议放在一起，才是它的产品意思</h3>

官方当前价格表显示，V4-Flash 与 V4-Pro 都支持 1M 上下文和工具调用，但 V4-Flash 是当前唯一支持 Responses API 的版本。DeepSeek 的 Codex 接入文档也写明，目前只有 V4-Flash 可接入 Codex，V4-Pro 预计在 8 月初支持。

价格上，按当前常规价、缓存未命中的输入计算，V4-Flash 为每百万 token 0.14 美元，输出为 0.28 美元；V4-Pro 对应为 0.435 美元和 0.87 美元。官方列示的并发上限则是 2,500 对 500。

这些字段还推不出“项目成本会降到多少”。真实账单取决于代码库大小、缓存命中率、工具循环次数、输出长度和失败重试。它们至少标出了 Flash 的位置：高频、长上下文、工具调用密集的任务，有了一个可规模化试用的 API 入口。

![图表：V4-Flash 与 V4-Pro 官方字段对比](images/02-codex-entry-v3.png)

<p style="margin:10px 0 28px;color:#8a8f98;font-size:13px;line-height:1.7;text-align:center;">数据来源：DeepSeek Models &amp; Pricing、Integrate with Codex；纯纯AI原创制图。</p>

这里还有一个细节。价格表同时提示，服务将采用峰谷价格，峰时价格为常规价的两倍，生效时间以后续官方公告为准。因此，文章里的价格只能作为当前文档快照，不能当成长周期报价。

<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">四、为什么 Codex 接入比一个分数更重要</h3>

对个人开发者来说，把一个模型接进 Codex、Claude Code 一类工具，通常比在网页里多聊几轮更接近实际工作。模型需要读仓库、拆任务、调用工具、处理失败、继续迭代；这时上下文长度、协议兼容、并发和价格会一起进入决策。

DeepSeek 的 Codex 文档给出了针对 CLI、ChatGPT 桌面端和 VS Code 扩展的配置方式，并称三者共享同一配置。这只说明官方提供了接入路径；真实工程表现仍要在具体仓库里验证。文档中的一键脚本会改写本地配置，实际使用前仍应先检查脚本内容、备份策略和 API Key 的存放位置。

下一步可以拿一个可复现的小任务试一轮：固定仓库、同一组 issue、相同工具权限，记录任务完成率、返工次数、延迟和实际账单。8 个任务、每类问题至少跑 3 次，会比一张分数图更接近生产决策。

<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">五、这波热度之后，下一步看什么</h3>

已确认的是，V4-Flash API 正式版已进入公开测试，且它现在拥有一组很适合 Agent 工作流的官方参数。可以合理推测的是，DeepSeek 希望借此进入更多开发者工具和自动化任务。

还没有答案的，是最关键的落地问题：它在真实代码库里的任务完成率如何，峰谷计费会怎样改变成本，并发上限能否在高负载时稳定兑现，V4-Pro 什么时候补上 Responses API 与 Codex 支持。

所以，82.7 分可以是打开这次更新的理由，但它不该是结论。对开发者来说，下一步该看的，是这个 Flash 能不能在自己的工作流里少一次返工、多跑一个任务，同时不把账单拉爆。

<hr style="border:none;border-top:1px solid #e5e7eb;margin:42px 0 24px;" />

<p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#24272d;">来源与边界</p>

<p style="margin:0 0 8px;color:#5e6570;font-size:14px;line-height:1.8;">1. DeepSeek API Change Log（2026.07.31）：https://api-docs.deepseek.com/updates/</p>
<p style="margin:0 0 8px;color:#5e6570;font-size:14px;line-height:1.8;">2. DeepSeek Models &amp; Pricing：https://api-docs.deepseek.com/quick_start/pricing</p>
<p style="margin:0 0 8px;color:#5e6570;font-size:14px;line-height:1.8;">3. DeepSeek Integrate with Codex：https://api-docs.deepseek.com/quick_start/agent_integrations/codex</p>
<p style="margin:0 0 8px;color:#5e6570;font-size:14px;line-height:1.8;">4. DeepSeek V4 Preview Release（2026.04.24）：https://api-docs.deepseek.com/news/news260424</p>
<p style="margin:20px 0 0;color:#8a8f98;font-size:13px;line-height:1.8;">信息截止：2026 年 8 月 3 日（北京时间）。本文不构成投资建议或模型采购建议；性能和价格均以官方文档当日披露为准。</p>

## 发布素材（不进入正文）
**封面建议**：使用 `images/00-cover-v2.png`。  
**互动问题**：你会先用 V4-Flash 跑哪一类代码任务？仓库理解、Bug 修复，还是长流程工具调用？
