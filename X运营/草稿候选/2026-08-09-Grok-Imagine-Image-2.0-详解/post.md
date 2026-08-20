# Grok Image 2.0 到底更新了什么？5 张官方演示看懂 Quality Mode

## 发布配置（不进入正文）

**账号**：@memegoai  
**模式**：draft  
**内容类型**：X Article  
**信息截止**：2026-08-09（Asia/Shanghai）  
**推荐封面**：`images/05-smart-resize-official.jpg`，作为文章封面单独上传；正文首图使用官方 X 示例 `images/04-grok-official-x-example.jpg`，避免把封面误当正文首图。  
**视觉顺序**：官方 X 示例 → 官网功能示例 → 原创流程图 → 原创模式对照 → 原创 Arena 数据卡。  
**授权边界**：当前为候选草稿，不执行 X 发布。

**分享摘要**：Grok Image 2.0 把重点放到局部编辑、参考图和素材交付。本文按官方演示拆解功能，再对照 Speed Mode、Arena 快照与 xAI API 文档。

## X正文

这次 Grok Imagine Image 2.0 的变化，入口里就能看见：Quality Mode 把 Image 2.0 放在新路径，Speed Mode 继续保留旧模型。

如果只看一句“画质更好”，很容易漏掉重点。官方页面展示的是一条连续流程：先上传原图、做选区修改，再加入参考图。接着换比例、去背景，最后输出广告或电商素材。下面按官方截图拆开。

![Grok 官方 X 帖中的 Image 2.0 产品示例：产品图与文字排版](images/04-grok-official-x-example.jpg)

图 1：Grok 官方账号在 X 上展示的 Image 2.0 示例。原帖：https://x.com/grok/status/2086286875300381007。图片保留原生水印，本文不把这张示例当作独立评测结果。

先看官方更新：功能和证据

8 月 8 日，Grok 官方账号发布 Imagine Image 2.0，原帖先提到 precision editing 与 crisp text rendering。另两项是 improved factuality 和 real-world usefulness。

后续官方回复把入口说得更具体：Image 2.0 以 Quality Mode 上线，网页和 Grok 应用都能使用；原来的 Imagine 模型对应 Speed Mode。官方还列出 Magic Wand、Segmentation 和最多 5 张参考图。背景移除与 Smart Resize 也在同一组更新说明里。

![Image 2.0 功能矩阵：官方声明与对应工作](images/09-feature-matrix.png)

图 2：把官方功能名称、页面说明和对应工作放在一张表里。来源：Grok 官方公开帖与 https://grok.com/imagine；纯纯AI原创制图。

![Image 2.0 从上传到交付的功能流程](images/01-workflow.png)

图 3：把官方公开功能串成一条工作流的纯纯AI原创流程图。正文后续的官网示例按这条路径展开。

官网示例：它想解决哪些工作

grok.com/imagine 的公开页面把 Image 工具拆成多个可直接尝试的模板。下面几张图来自官网，展示的是产品提供的功能样例；它们可以帮助我们看懂工作流长什么样。

![Grok 官网 Smart Resize 功能示例](images/05-smart-resize-official.jpg)

图 4：官网 Smart Resize 示例。页面说明它会在保留主体和风格的前提下重构比例，其中包括 16:9、3:2、1:1。页面还列出 2:3 和 9:16。来源：https://grok.com/imagine。

![Grok 官网背景移除功能示例](images/06-background-removal-official.jpg)

图 5：官网 BG Removal & Change 示例。页面把输出分为透明 PNG、白色背景和自定义场景。来源：https://grok.com/imagine。

![Grok 官网电商图片功能示例](images/07-ecommerce-official.jpg)

图 6：官网 E-Commerce Photos 示例。页面描述的是一组 6 张电商图，内容覆盖白底主图、卖点信息图和生活方式图；另外还有使用场景、细节近景与手持比例图。来源：https://grok.com/imagine。

![Grok 官网编辑海报功能示例](images/08-editorial-poster-official.jpg)

图 7：官网 Editorial Product Poster 示例。它把单张产品图转成带排版的海报，适合先做广告视觉草案。来源：https://grok.com/imagine。

从这些样例可以看出，Image 2.0 的产品叙事已经从“输入一句话，得到一张图”扩展到“上传素材、选区域，再换比例”。最后还可以做成套输出。这是产品方向的变化，至于每个模板在真实任务中的返工次数，公开资料没有统一数字。

Quality Mode 和 Speed Mode 怎么选

官方回复把两条路径的差异说得很直白：Quality Mode 是 Image 2.0，偏精确指令和局部编辑，也面向真实工作素材。Speed Mode 保留早期模型，适合喜欢旧版创作风格的人。

![Quality Mode 与 Speed Mode 模式对照表](images/02-mode-compare.png)

图 8：纯纯AI原创模式对照图。对比依据：Grok 官方回复 https://x.com/grok/status/2086292152531771795、https://x.com/grok/status/2086286875300381007、https://x.com/grok/status/2086295172468326595。

目前公开资料只确认 Speed Mode 连接早期模型，速度、稳定性和单次成本还没有同口径对照表。

Arena 数据：官方说法和页面快照出现差异

Grok 官方回复曾称 Image 2.0 在文生图和图像编辑两个 Arena 都排第 2。Arena 公开页面在 2026 年 8 月 7 日的快照显示：图像编辑第 2，文生图第 3，而且两条记录都带有 Preliminary 标记。

![Arena 公开排名数据卡：图像编辑第 2，文生图第 3](images/03-arena-data.png)

图 9：Arena 页面快照的原始名次、分数和票数。来源：https://arena.ai/leaderboard/image-edit、https://arena.ai/leaderboard/text-to-image。数据会随投票和榜单更新变化。

这组数字只对应榜单当时的排名。编辑榜和文生图榜任务不同，分数也不能互换；模型刚上线时，样本量和版本状态还会继续变化。

API 现在是什么状态

Grok 官方在早期回复里写过“Image 2.0 API coming soon”。xAI 文档页面已经列出 grok-imagine-image-quality 模型，实际账号能否调用还要以控制台和地区权限为准。文档给出的输入模态是 TEXT、IMAGE，输出模态是 IMAGE；页面还列出 1K 和 2K 两档输出。

![xAI API 价格与速率表](images/10-api-pricing.png)

图 10：xAI 文档当前列出的两个 Imagine API 条目、输入输出价格和页面速率信息。来源：https://docs.x.ai/developers/models/grok-imagine-image-quality；纯纯AI原创制图。

价格来自 xAI 模型文档当前页面，区域、批量折扣和套餐路径以定价页为准。第二行是文档单列的标准 Imagine API 模型；网页 Speed Mode 与它的对应关系，xAI 尚未明确说明。

API 这件事还有一个现实区别：网页的 Magic Wand、Segmentation，以及模板交互步骤，与 API 的 TEXT + IMAGE 输入输出是两层产品。文档列出模型和价格，并不自动代表网页上的每一个按钮都已经有同名 API 参数。

一套可复用的上手流程

1. 打开 grok.com/imagine 或 Grok 应用，先确认选择的是 Quality Mode。
2. 上传原图。若目标是局部修改，把“只改哪一块、其余保持什么”写在同一句里。
3. 使用 Magic Wand 或 Segmentation 指定区域，再输入单一改动，例如“只把外套改成深灰色”。
4. 需要锁定人物、风格或产品时，补充参考图；官方回复称最多可放 5 张。
5. 用 Smart Resize 生成目标比例，再检查文字、边缘和主体位置。
6. 电商或广告素材可以继续接背景移除和模板流程，最后再决定是否进入批量生产。

这套流程的重点是把“生成”和“整理”分开。先让模型把主体和局部关系处理好，再做比例、背景与版式，返工更容易定位。

结论：它卖的是一条工作流

Image 2.0 最清楚的更新，是把质量模式定义成一条编辑工作流：局部区域和参考图先处理，文字与比例随后调整。交付模板也被放进同一套产品叙事里。

想快速试图，可以从 Speed Mode 开始；手上有产品图、广告草稿或需要反复改局部的素材，Quality Mode 更值得先看。公开榜单提供时间点信号，xAI 文档提供 API 价格与入口；要不要用它，拿同一组提示词和素材跑一轮，看返工记录即可。

来源与信息截止

- Grok 官方公告：https://x.com/grok/status/2085931542262526102
- Grok 官方功能回复：https://x.com/grok/status/2086295172468326595、https://x.com/grok/status/2086271924494090255、https://x.com/grok/status/2086292152531771795
- Grok 官方模式说明：https://x.com/grok/status/2086286875300381007、https://x.com/grok/status/2086299573043986632
- Grok Imagine 官网：https://grok.com/imagine
- xAI 模型文档：https://docs.x.ai/developers/models/grok-imagine-image-quality
- Arena 图像编辑榜：https://arena.ai/leaderboard/image-edit
- Arena 文生图榜：https://arena.ai/leaderboard/text-to-image
- 信息截止：2026-08-09（Asia/Shanghai）
