# 从 OpenSea 到 OpenRouter：Alex Atallah 为什么总能提前找到新世界的入口？

## 发布配置（不进入正文）

**账号**：@memegoai  
**模式**：publish  
**内容类型**：X Article  
**信息截止**：2026-08-10（Asia/Shanghai）  
**推荐标题**：从 OpenSea 到 OpenRouter：Alex Atallah 为什么总能提前找到新世界的入口？  
**备选标题 A**：OpenSea 之后，他又做出 OpenRouter：Stripe 为何传出 100 亿美元收购谈判？  
**备选标题 B**：他没有训练大模型，却做出了 400 多个模型共同经过的入口  
**分享摘要**：OpenSea 巅峰融资估值达到 133 亿美元。离开日常管理后，联合创始人 Alex Atallah 又创办了 OpenRouter。媒体如今报道 Stripe 正洽谈收购 OpenRouter，这笔交易尚未得到双方确认。比传闻价格更值得研究的，是他两次在新市场里搭建统一入口的方法。  
**封面**：`images/00-cover.png`，单独上传，不计入正文图片。  
**正文图片**：6 张，按人物头像 → 创业时间线 → OpenSea 官方视觉 → OpenRouter B 轮官方图 → 两家公司对比 → Stripe 机制图排列。  
**媒体边界**：Alex Atallah 本人长期公开使用的是卡通头像，正文明确写作“官方头像”，不冒充真人照片；不使用访谈节目截图或搜索结果中的来源不明人物照。

## X正文

2026 年 8 月 10 日，20VC 主持人 Harry Stebbings 把最直接的问题抛给了 Alex Atallah：

“有报道称，你们正以 100 亿美元的价格卖给 Stripe。这会发生吗？”

Atallah 只回答：“I can't comment.”

他没有确认交易。7 月 23 日，《华尔街日报》援引知情人士称，Stripe 正洽谈收购 OpenRouter，潜在价格约为 100 亿美元。截至本文发稿，Stripe 和 OpenRouter 都没有宣布交易完成，价格、支付方式和最终条款也没有公开。

这条传闻也把一位长期负责产品与基础设施的创始人推到了台前。

Alex Atallah 是 OpenSea 联合创始人、前 CTO，也是 OpenRouter 联合创始人兼 CEO。OpenSea 在 2022 年融资时估值达到 133 亿美元。离开 OpenSea 日常管理不到一年，他又开始搭建 OpenRouter。

![Alex Atallah 在个人网站与 OpenSea 官方页面长期使用的头像](images/01-alex-atallah-official-avatar.png)

两家公司看起来分属两个时代：一家交易 NFT，一家连接 AI 模型。它们处理的其实是同一种混乱。

### 成功之前，他先关掉了一家公司

Atallah 的创业履历没有从 OpenSea 开始。

2014 年，他和伙伴做过 Apollo.ai，为对冲基金开发数据整合与自然语言处理工具。四个月后，团队决定关闭公司。Atallah 在复盘中公开写下这段失败，没有把它包装成一次成功退出。

2017 年，他和 Devin Finzer 又在 TechCrunch Disrupt 上做了 Wificoin。这个项目想让人们分享 Wi-Fi，并用加密货币结算。它没有成为大生意，却把两个人带进了加密资产的早期市场。

当时，他们一直在寻找区块链的“杀手级应用”。CryptoPunks、Decentraland 和 CryptoKitties 陆续出现后，一个变化开始变得清楚：链上不再只有同质化代币，还出现了越来越多彼此不同的数字物品。

Atallah 后来回忆，新产业经常先以玩具的样子出现。2017 年的 NFT 就很像玩具。图片、游戏道具和虚拟土地散落在不同合约与社区里，普通人很难在一个地方浏览、比较和交易。

这成了 OpenSea 的机会。

![Alex Atallah 从 Apollo.ai 到 OpenRouter 的创业时间线](images/02-founder-timeline.png)

### OpenSea 最早的两个月，交易量只有 50 万美元

OpenSea 由 Devin Finzer 和 Alex Atallah 在 2017 年共同创办。Finzer 担任 CEO，Atallah 负责技术与基础设施。

2018 年 3 月获得种子融资时，OpenSea 上大约有 100 个收藏系列，前两个月交易量只有 50 万美元。团队没有发行自己的 NFT，而是把不同项目放进同一个市场，让用户能够搜索、挂单和成交。

随后三年，那个小市场撞上了 NFT 的爆发期。

Atallah 在最新采访中回忆，2020 年 10 月流量突然上升时，OpenSea 的服务器像要“融化”了一样。搜索索引不断膨胀，网站经历过宕机，流量峰值又取决于某个藏品和社区何时走红，几乎无法预报。

他开始要求系统在平时就能承受十倍负载，并通过压力测试提前发现问题。这段经历后来被他直接带进 OpenRouter：热门模型发布时，AI 调用同样会在短时间内冲高。

OpenSea 在 2021 年宣布累计交易额突破 100 亿美元。2022 年 1 月，公司融资 3 亿美元，对应估值 133 亿美元。

![OpenSea 官网公开的产品视觉](images/03-opensea-official.jpg)

这个数字属于 NFT 市场高峰期的融资定价，不代表 OpenSea 今天的价值，也不是 Atallah 的个人套现金额。它至少证明了一件事：一个把分散数字物品组织起来的市场，曾经长成加密行业最重要的入口之一。

### 公司进入高峰，他却想重新回到 0 到 1

2022 年 7 月，Atallah 宣布离开 OpenSea 的日常管理岗位，继续留任董事。

他的告别信没有谈退休，也没有宣布下一家公司，只写了一个很具体的理由：他想回到自己最喜欢的事情，重新从 0 到 1 做产品。

这句话解释了后来发生的事。

OpenSea 已经拥有成熟团队和庞大交易规模。Atallah 更想处理一个市场刚出现、规则还没有形成时的混乱。

2023 年初，OpenRouter 启动。此时 ChatGPT 已经让大模型进入主流视野，开发者面对的选择却越来越碎：OpenAI、Anthropic、Google，以及不断出现的开放权重模型，各有接口、价格和限额。即使调用同一个模型，不同推理供应商的速度与可用性也会变化。

模型越来越多，接入模型的工作也跟着变多。

### OpenRouter 不训练模型，它负责让模型变得可选择

OpenRouter 给开发者提供一个统一接口。应用接入一次，便能调用不同公司和供应商提供的模型；平台再处理模型发现、价格比较、请求路由和故障切换。

OpenRouter 要回答一个每天都在变化的问题：这次任务该用哪个模型？当前哪条供应链可用？怎样控制成本？某个供应商出故障时，应用如何继续运行？

OpenRouter 官网当前列出 400 多个模型和 70 多家推理供应商。公司称，平台每月处理超过 200 万亿个 token，全球用户超过 1,000 万。这些数字是公司口径，尚没有一套公开的第三方数据可以完整复核。

2026 年 5 月，OpenRouter 宣布完成 1.13 亿美元 B 轮融资，由 CapitalG 领投。公司在融资公告中称，过去半年每周调用量从 5 万亿 token 增至 25 万亿 token，当时服务超过 800 万开发者。

![OpenRouter 官方发布的 1.13 亿美元 B 轮融资图片](images/04-openrouter-series-b-official.png)

它的商业模式也很直接。按照当前公开定价，按量付费用户充值时支付 5.5% 的平台费。开发者购买的不只是一张模型清单，还包括统一账单、路由能力和供应商故障时的备用路径。

### 两家公司，其实在做同一道题

![OpenSea 与 OpenRouter 的市场结构对比](images/05-opensea-openrouter-compare.png)

OpenSea 没有创造 CryptoKitties，OpenRouter 也没有训练 Claude 或 Gemini。

Atallah 反复选择的是供给层上面的连接位置。当一个新市场突然涌入大量商品，用户需要知道去哪里找、如何比较和怎样付款。系统出了故障，还要有人接住。

这个位置早期看起来只是工具。供给足够多以后，它会变成分发入口。

### Stripe 为什么会对 OpenRouter 感兴趣

Stripe 与 OpenRouter 都没有公开解释潜在交易逻辑，下面只能依据两家公司的公开产品做分析。

Stripe 长期处理互联网商业的支付与账单。AI 应用则把另一种计量单位推到台前：token。企业不再只为固定的软件席位付费，还要持续计算每个应用、团队和任务消耗了多少模型调用。

OpenRouter 已经站在调用发生的位置。它知道请求流向哪个模型、由哪家供应商承接，以及这次调用产生多少费用。如果这些能力与支付、账单和企业支出控制结合，Stripe 获得的会是一条更靠近 AI 使用现场的交易基础设施。

![OpenRouter 与 Stripe 潜在协同的分析示意](images/06-stripe-openrouter-mechanism.png)

这条推断很顺，但仍然只是推断。100 亿美元目前是媒体报道的潜在交易价格，不能当作 OpenRouter 的官方估值，更不能当作已经成交的金额。

收购谈判最终是否落地，也不会自动消除 OpenRouter 面临的问题。模型厂商可以强化自己的统一接口，大客户可以自建路由，供应商之间的价格差距还在快速缩小。OpenRouter 必须证明，随着基础路由越来越容易实现，它仍能在可靠性、分发和企业控制上提供足够价值。

### 他两次抓住的，都是“市场形成之前的市场”

把 Atallah 的经历概括成“连续踩中 NFT 和 AI 两个风口”，会漏掉最有价值的部分。

2017 年，他看到数字物品开始增加，却缺少共同市场。2023 年，他看到模型数量和推理供应商开始增加，却缺少共同入口。两次创业都发生在供给已经冒头、用户还不知道怎样选择的阶段。

他从 OpenSea 带走的也不只是一个成功创始人的履历。最新采访里，他首先谈到的是服务器、搜索索引、十倍压力测试和不可预测的流量尖峰。这些不够传奇，却决定一个入口在热潮真正到来时能不能活下来。

OpenSea 后来经历了 NFT 退潮，也说明入口并不能脱离它所服务的市场。OpenRouter 会不会复制 OpenSea 的高峰，答案仍取决于模型供给能否继续繁荣，以及开发者是否愿意长期把调用交给中间层。

Atallah 很少制造市场里最耀眼的商品。他更擅长在商品突然变多时，先修好所有人都要经过的路。

### 来源与信息截止

- Alex Atallah 个人主页：https://alexatallah.com/
- Alex Atallah 离开 OpenSea 的公开信：https://alexatallah.com/blog/new-beginnings
- Alex Atallah 对 OpenSea 早期历史的回顾：https://alexatallah.com/blog/opensea-series-b-our-story-so-far
- Apollo.ai 关闭复盘：https://alexatallah.com/blog/pulling-the-plug-on-a-fintech-startup
- Wificoin 项目回顾：https://alexatallah.com/blog/wificoin-earn-crypto-by-sharing-your-wifi
- OpenSea 官方历史与数据：https://opensea.io/about-opensea
- OpenRouter 官方介绍：https://openrouter.ai/about
- OpenRouter B 轮融资公告：https://openrouter.ai/blog/announcements/series-b/
- OpenRouter 定价页：https://openrouter.ai/pricing
- 《华尔街日报》关于 Stripe 洽谈收购的报道：https://www.wsj.com/tech/ai/stripe-in-talks-to-buy-buzzy-ai-model-marketplace-openrouter-decc6a74
- 20VC 对 Alex Atallah 的最新采访：https://www.youtube.com/watch?v=K72oZoloA4M
- 信息截止：2026-08-10（Asia/Shanghai）
