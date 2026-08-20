# @memegoai 自动化开发 HANDOFF

交接日期：2026-08-06
上游文档：[自动化开发规格 v1](自动化开发规格-v1.md)（任务书，接口与验收在里面）
本文件用途：**开工用**。整段贴给接手方，它自带背景、边界、第一步任务和汇报格式。

用法：

- **单人接全部** → 贴 §1，对方从第 1 步开始，每步汇报等确认
- **多人并行** → 每人贴 §1 + §2 里他那一张卡
- **只想让人先改文档不写代码** → 贴 §1 并把最后一行换成"先只读，读完把你认为写错的地方列出来，不要动代码"

---

## 一、开工提示词（整段复制，含背景与第一步）

````
你接手 X 账号 @memegoai 的自动化运营系统开发。仓库 /Users/bill/Documents/AI赚钱。

═══ 第一件事：环境自检 ═══

先跑这四条，确认环境和现状与交接时一致。任何一条结果不同，先告诉我再继续：

  node --version
  # 期望 v22.x

  node X运营/运营系统/source_scan_scheduler.mjs audit | tail -2
  # 期望 PASS: sources=63 primary=34 routes=148

  node -e "const i=require('./X运营/运营系统/发布索引.json');console.log(i.entries.length)"
  # 期望 66

  security find-generic-password -s APIDANCE_API_KEY -w >/dev/null && echo KEY_OK
  # 期望 KEY_OK（这是 X 只读密钥，不要打印它的值）

═══ 背景：系统现在是什么状态 ═══

这是一个每 10 分钟跑一轮的 AI 科技资讯账号运营系统。抓取层已经做完了，**不要重做**：
63 个源 / 148 条路线 / 覆盖审计全 PASS / 失败退避 / 快照 diff 都在正常跑。

发送通道也不缺。**Codex 在浏览器里发帖**，session 白名单里已有 x.com 和 t.co，
66 条已发内容全部是这么发出去的。分工是固定的，不要改：

    Apidance    →  只读：源抓取、指标回采、入站监听、发布后回读
    Codex浏览器  →  只写：发帖、回复、引用、删帖、更正

缺口全部在**抓取之后、发送前后**。整个系统目前是一条无反馈的单向广播：
发出去了不知道效果，别人回复了看不见，发完了不核对线上正文，规则写在文档里但没有代码执行。

实测出来的 12 个问题：

| # | 问题 | 波次 | 实测证据 |
|---|---|---|---|
| 1 | 发送无幂等、无回读核验、更正无记账 | P0 | `x.observed.json` 的 `editor_state` 是发送**前**状态，线上正文从未回读比对 |
| 2 | 效果指标三档全空 | P0 | 24 份可解析 `发布记录.md`：h1 有值 3、h24 **0**、d7 **0** |
| 3 | 完全没有入站流 | P0 | 注册表 63 源中跟踪 memegoai 的 **0 个**；66 条已发里回复 **1** 条 |
| 4 | publish gate 是自我声明不是门 | P0 | 11 项 `required_gates` 由模型自己写进 JSON，全仓 grep 无校验代码 |
| 5 | 文风检查未接入自动化 | P1 | automation.toml 提到 0 次；实测最近 30 篇 **8 篇不过** |
| 6 | 复盘字段无枚举校验，数据不可聚合 | P1 | `form` 出现枚举外的 `original_text_post` 12/24；`structure` 24 条写出 20 种自由文本 |
| 7 | 去重靠模型读 1262 行 JSON，无查询 CLI | P1 | 索引另有 20 条 `unmergedStructuredRecords` 孤儿 |
| 8 | 形态单一，栏目无触发器 | P1 | 66 条里 thread/oneliner/poll **各 0**；配图 6/66 |
| 9 | changeDetection 只开 6/148 路线 | P2 | 价格页、许可证、状态页的 diff 是最便宜的独家来源，基本没用上 |
| 10 | 扫描结果 53MB/262 文件无保留策略 | P2 | 且无跨来源事件归并 |
| 11 | 一个 10 分钟心跳扛全部业务 | P2 | 指标回采按帖龄、周审计、日报需要不同节奏 |
| 12 | 失败不可观测 | P2 | 某条源连挂三天没人会知道 |

═══ 先读这四份 ═══

1. `X运营/运营系统/自动化开发规格-v1.md`  ← 你的任务书。上面 12 项的接口签名、JSON schema、验收项全在里面
2. `AGENTS.md`                          ← 工作方式与对外文风
3. `X运营/运营系统/运营方法论-v4.md`      ← 内容判断的最终标准
4. `X运营/运营系统/巡检发布架构-v2.md`    ← 抓取、调度与数据流

文档权威顺序：**运营方法论-v4 > 巡检发布架构-v2 > 开发规格-v1**。
规格与方法论冲突时以方法论为准，并在当轮把规格改齐，不留两套说法。

规格 §1 已经把现有脚本的 CLI 签名、数据文件字段、Apidance 的函数签名列全了。
**先查那里，不要自己重新摸一遍代码**——摸出来的结论如果和 §1 不一致，那是 §1 写错了，告诉我。

═══ 开发顺序（依赖是硬的，不要跳） ═══

  第1步  §3.0  lib/apidance.mjs 抽底座                      ← 半天，#1 #2 #3 的前置
  第2步  §3.1  publish_gate.mjs（11项本体）                  ← 无依赖，可与第1步并行
  第3步  §3.2  metrics_collector.mjs                        ← 依赖第1步
  第4步  §3.3  入站流：注册表 + runner + inbound_triage       ← 依赖第1步
  第5步  §3.4  发送记账：publish_ledger + publish_verify      ← 依赖第1步
  第6步  §4.2 → §4.3 → §4.1  三项连做，中途不要拆手
          做完回到 §3.1.1 逐条打开 publish 附加条件，每条在表后追加"已启用+日期"
  第7步  §4.4  form_advisor.mjs                             ← 依赖第6步的字段规范化
  第8步  §5    P2 四项，可并行

唯一的真冲突：**第1步和第4步都改 source_scan_runner.mjs**。要么同一人做，要么第1步合并后再开第4步。
§3.1.1 是分阶段打开的：第2步只做 11 项 gate 本体，四项附加条件等第6步的脚本存在了再打开。
没有需要等外部决策的项，八步全是纯本地代码。

**每完成一步就停下汇报，等我确认再开下一步。** 不要连做两步。

═══ 工程约束（规格 §1.6，逐条照做） ═══

- Node 22，ESM，`.mjs`，首行 `#!/usr/bin/env node`
- **零第三方依赖**，只用 `node:` 内置模块。仓库没有 package.json，不要新建
- 手写 parseArgs；非法参数走 `usage()` + `process.exit(2)`
- 写文件必须**原子写**：先写 `<path>.tmp` 再 rename
- 默认人读输出，`--json` 输出结构化；成功前缀 `PASS:`，失败前缀 `FAIL:`
- 校验类脚本失败时 `process.exit(1)`，供 gate 调用
- 注释写"为什么"，不写"做了什么"；中文
- 时间统一 ISO 8601 UTC 存储，展示时才转北京时间

═══ 安全约束（这几条越界会造成线上后果） ═══

- 密钥只从 `process.env` 或 macOS Keychain 读取，**绝不**写入文档、日志、代码或命令行参数。
  读法照抄 `source_scan_runner.mjs:154-160`
- **开发期间禁止向 X 发出任何内容。** 测发布后回读要用**已发的**帖子，不要为了测试新发一条
- 已发的 66 条是线上真实内容。不删帖、不编辑、不回复、不拿它们做写操作测试
- 发送通道是 Codex 浏览器，本次不改它。不写 X API 封装、不碰 X 写凭据、不做 publish driver 抽象
- 不手改脚本产物：`发布索引.json`、`消息源扫描状态.json`、`消息源内容快照.json`、
  `metrics_queue.json`、`入站队列.json`、`发送台账.json`。只能通过脚本改
- 不提交 git、不推送，除非我当轮明确要求（仓库当前 master 零 commit）

═══ 不要做的事 ═══

- 不改 `source_scan_scheduler.mjs` / `source_scan_runner.mjs` / `rebuild_publish_index.mjs` /
  `文风检查.mjs` 的既有语义。规格明确要求的两处改动（§3.0 抽底座、§3.3.2 加 includeReplies 与
  x_profile）之外不要碰
- **不为了让脚本"全绿"去改历史产物。** 66 条已发目录跑 gate 一定有失败，那是历史 hash 未对齐。
  把失败清单写进 `gate回归-<日期>.md`，不要动那些目录
- **不伪造数据。** Apidance 不返回 bookmarks/follows 就永久留 null；历史指标过了窗口就标
  `abandoned` + `window_missed`。空值是有信息的，猜出来的数字没有
- **枚举外的值不自动映射。** `original_text_post` 该归 `original` 还是 `oneliner` 是内容判断，
  脚本报错让人改，不要猜
- 不批量自动改写规格 §4.1 列出的那 8 篇文风不过的历史稿
- 不复制粘贴已有逻辑：`normalizeText` / `fingerprint` 从 `rebuild_publish_index.mjs` import，
  密钥读取从 `lib/apidance.mjs` import

═══ 交付与汇报格式 ═══

规格里每项任务末尾都有「验收」，**逐条真跑，贴真实命令和真实输出**。
不要写"应该可以""预计通过""理论上"。反例夹具要真的建出来放 `X运营/运营系统/fixtures/`，
并贴出它被拦下的输出。

发现规格写错、接口对不上、或规则与当前能力冲突：**停下来**在规格 §8 表格追加一行，
写清冲突和建议处置，再继续。不要绕过去，也不要自己改方法论。

每步汇报只说四件事：

  1. 改了哪些文件（路径列表）
  2. 验收逐条结果（命令 + 输出）
  3. 遗留项（没做完的、绕过的、存疑的）
  4. 要我决定的问题（如果有）

不要复述规格内容，不要写实现讲解，我手上有规格。

═══ 现在开始 ═══

跑完环境自检 → 读完四份文档 → 做第 1 步（规格 §3.0）→ 汇报。
````

---

## 二、任务卡（多人并行时，每人贴 §1 + 一张卡）

### 卡 A — §3.0 Apidance 底座

第一个做，卡 C/D/E 都等它。

```
实现规格 §3.0：新建 X运营/运营系统/lib/apidance.mjs，把 source_scan_runner.mjs:153-163 的
apidanceService() 抽出来，导出 apidanceService() 和 assertConfigured()。
同时把 source_scan_runner.mjs 改为 import 它——不要留两份密钥读取逻辑。

assertConfigured 要让调用方能区分"没配置"和"调用失败"，这两种在扫描状态里要写成不同结果。

验收：改动后跑 node X运营/运营系统/source_scan_runner.mjs due --limit 2 --json，
行为与改动前一致。贴出改动前后的输出对比。
```

### 卡 B — §3.1 publish gate 校验器

可与卡 A 并行，全新文件无冲突。

```
实现规格 §3.1：新建 X运营/运营系统/publish_gate.mjs。

本轮只做表格里的 11 项 gate 本体。§3.1.1 的四项附加条件先不做，它们依赖卡 F 的脚本。

关键点：manifest 的 validation 字段改由本脚本写回，带 validatedAt 和 validatedBy。
模型手写的 validation 一律覆盖。没跑过本脚本（无 validatedBy）的，下游一律视为未通过。

验收两条，都要真跑：
1. 对现有已发候选目录全量跑一遍，失败清单写进 gate回归-<日期>.md
   （预期有失败，那是历史 hash 未对齐，不要去改历史产物）
2. 在 X运营/运营系统/fixtures/gate/ 构造 4 个反例：改 1 字节正文、删 1 张图、改 account、
   正文留 TODO。每个都必须被拦下，贴出输出
```

### 卡 C — §3.2 指标回采（依赖卡 A）

```
实现规格 §3.2：新建 metrics_queue.json 与 metrics_collector.mjs
（enqueue / due / capture / status 四个子命令）。

三个最容易做错的点：
1. 回写 发布记录.md 时只替换目标 bucket 那一个对象，JSON 块以外一个字符都不能动
2. capturedAt 写实际采集时刻，不是 dueAt。方法论第 13 节要求区分"没数据"和"没去采"
3. bookmarks / follows 永久 null——Apidance 的 mapTweet 不返回这两项，见规格 §1.3

验收四条，都要真跑：
1. enqueue 后 status 显示 66×3 个任务，已过窗口的正确标 abandoned + window_missed
2. 对最近 24h 内的帖子跑 due，h1 出现真实数字，且该文件 git diff 只显示那一个对象变化
3. 断网跑 due：任务不丢、attempts 递增、退避生效、退出码非 0 但不崩
4. 全仓 grep 确认没有任何地方给 bookmarks / follows 填过非 null
```

### 卡 D — §3.3 入站流（依赖卡 A，且要等卡 A 合并）

```
实现规格 §3.3 全部三小节：
- 3.3.1 注册表加 3 个源 + 2 个 sourceClass 定义 + 1 个 coverageRequirement + 1 个 searchQueryGroup
  （四处都要改，少一处 audit 就 FAIL）
- 3.3.2 runner 支持 route.includeReplies，新增 x_profile 路线
- 3.3.3 新建 inbound_triage.mjs 与 入站队列.json、入站风险词表.json

分类只做机械可判定的部分。是否回复、回复什么，由模型按方法论第 7 节判断，脚本不代替。

x_profile 那条：Apidance 是否有稳定的 profile 端点要自己确认。取不到就把路线记 failure
并在规格 §8 登记，**不要用时间线条数反推关注数**。

验收四条见规格 §3.3 末尾，逐条真跑。
```

### 卡 E — §3.4 发送记账（依赖卡 A）

```
实现规格 §3.4 全部三小节：
- 3.4.1 publish_ledger.mjs（claim / commit / status）+ 发送台账.json
- 3.4.2 publish_verify.mjs
- 3.4.3 把三步顺序接进 automation.toml 的发布段落

前提说清楚：Codex 浏览器就是发送通道，已经在用。这一项不做 driver 抽象、不写 X API 封装、
不碰 X 写凭据。只做发送前的幂等闸和发送后的回读核验，Codex 的浏览器操作夹在中间。

三个最容易做错的点：
1. 幂等键用 manifest 的 content.body_sha256（publish_gate 已校验过它和正文一致）
2. stale claim（超 2 小时未 commit）既不自动放行也不自动作废——这种状态下两种猜测都可能
   造成重发或漏发，必须报错要人去确认线上到底有没有发出去
3. t.co：X 会把正文里所有 URL 改写成短链。比对时两侧 URL 各自替换成 <URL_n> 占位符再比，
   映射写进 post.published.json 的 linkMap。不这么做每条帖都会被误判为正文不一致

验收五条见规格 §3.4 末尾，逐条真跑。
第 3、4 条用**已发的**帖子回读，不要为了测试新发一条。
```

### 卡 F — §4.2 → §4.3 → §4.1（一人连做，顺序不能换）

```
按顺序实现三项，做完回到规格 §3.1.1 逐条打开 publish 的附加条件，
每打开一条在那张表后追加"已启用 + 日期"。

1) §4.2 record_schema.mjs + record_aggregate.mjs
   先按 §4.2.1 把 draft 变体补进方法论第 13 节的 schema——这是规则缺口，不是数据错误。
   --fix-keys 只做无歧义的键名迁移，枚举外的值一律报错不映射。
   record_aggregate 的三项输出直接服务方法论第 8、11、13 节；
   样本 < 20 时必须拒绝输出时段结论。

2) §4.3 publish_dedupe.mjs
   normalizeText 和 fingerprint 从 rebuild_publish_index.mjs import，不要复制。
   顺带两件事：把 rebuild_publish_index.mjs 接进 automation.toml；
   排查 20 条 unmergedStructuredRecords 是正常草稿还是合并 bug，
   结论写 索引孤儿排查-<日期>.md。

3) §4.1 文风检查接入 publish_gate 的 mode: publish 分支
   规格 §4.1 列的那 8 篇历史稿不要批量自动改写，
   逐篇人工处理或标作废记入 未发记录.md。
```

### 卡 G — §4.4 形态触发器（依赖卡 F）

```
实现规格 §4.4：新建 form_advisor.mjs，五项检查全做。
只做机械可判定的提醒，不代替内容判断。
验收：构造一周无 original_chart 的数据，脚本必须报欠账；补一条后不再报。
```

### 卡 H — §5 系统卫生（四项可分给不同人）

```
实现规格 §5 中的一项：
- §5.1 扩大 changeDetection 覆盖
  注意 web_page 的 diff 只看 meta，正文变化会漏。要么加正文抽取，要么在该路线写 knownGap
- §5.2 scan_retention.mjs
  默认 --dry-run，必须显式 --no-dry-run 才真删。跨来源事件归并本轮不做
- §5.3 拆分 automation 心跳为四个
  保留架构 v2 §15 那条"同一轮只允许一个 runner"；发送三步必须留在同一个 automation 里
- §5.4 health_report.mjs
  十项汇总，数据源全部已存在，无需新采集
```

---

## 三、并行分工与冲突

| 轮次 | 可同时开 | 冲突点 |
| --- | --- | --- |
| 第一轮 | 卡 A、卡 B | 无冲突。A 动 runner + lib/，B 是全新文件 |
| 第二轮 | 卡 C、卡 D、卡 E | **都要等卡 A 合并**。卡 D 还要再动 runner，A 没合完不要开 D |
| 第三轮 | 卡 F | 单人连做三项，中途不要拆给别人 |
| 第四轮 | 卡 G、卡 H×4 | G 依赖 F；H 的四项互不冲突 |

两个要打招呼的地方：

- **卡 A 和卡 D 都改 `source_scan_runner.mjs`** —— 唯一的真冲突，同一人做或串行
- **卡 E 和卡 F 都碰 `automation.toml`**（E 加发布三步，F 加索引重建）—— 同时做要先说一句，别互相覆盖

---

## 四、验收时按这八条问

不管谁交付，问这八个问题。前四条是最容易被绕过的：

1. 规格里这项的「验收」是不是**每条都真跑了**，输出贴了吗
2. 反例夹具是**真建出来了**，还是只写了"会拦下"
3. 有没有为了让脚本全绿去**改历史产物**
4. 有没有往 `bookmarks` / `follows` / 枚举外的值里**塞过猜测数据**
5. 密钥有没有出现在任何文件、日志或命令行里
6. 开发过程中有没有真的向 X 发出任何内容
7. 发现的规则与能力冲突，有没有写进规格 §8
8. 报告里有没有复述规格（不需要），有没有说清遗留项（需要）

---

## 五、交接时的已知状态

接手方会遇到这些，**都是已知的，不是他的 bug**：

| 现象 | 说明 |
| --- | --- |
| 66 条已发目录跑 gate 有失败 | 历史 hash 未对齐。记进 `gate回归-<日期>.md`，不要改那些目录 |
| `发布记录.md` 里 h24/d7 全是 null | 窗口已过，追不回来。`enqueue` 会标 `abandoned` + `window_missed` |
| `form` 字段有 12 条 `original_text_post` | 枚举外。要人工判断归 `original` 还是 `oneliner`，脚本不猜 |
| 最近 30 篇 X 稿有 8 篇文风不过 | 规格 §4.1 列了清单。逐篇人工改或标作废，不批量自动改写 |
| 发布索引有 20 条 `unmergedStructuredRecords` | 卡 F 要排查是正常草稿还是合并 bug |
| 扫描结果 53MB / 262 文件 | 卡 H 的 §5.2 处理 |
| `x.observed.json` 的 `editor_state: ready_to_publish` | 这是发送**前**的编辑器状态，**不是发布结果**。卡 E 会引入 `post.published.json` 的 `verifiedAt` / `textMatch` / `linkMap` 作为唯一发布凭据 |
