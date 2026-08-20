# 别被“13B 激活”带偏：DeepSeek-V4-Flash 家用部署为何可能要两台 DGX Spark？

## 发布配置（不进入正文）

**账号**：@memegoai
**模式**：publish
**内容类型**：X Article
**信息截止**：2026 年 8 月 9 日（Asia/Shanghai）
**推荐钩子**：DeepSeek-V4-Flash 写着 13B 激活，家用部署却要先算 284B 总参数、KV cache 和双机通信。

## X正文

![封面：NVIDIA DGX Spark 官方产品图](images/00-dgx-spark-official.jpg)

想在家里跑 DeepSeek-V4-Flash，先算清一笔内存账，再决定要不要买机器。

![正文图：DeepSeek-V4-Flash 官方模型卡性能图](images/01-dsv4-official-performance.png)

图源：DeepSeek-V4-Flash 官方模型卡 performance 图，访问时间：2026 年 8 月 9 日。图中为官方评测口径，不能视作 DGX Spark 家用实测。

GitHub 上出现了多套双 DGX Spark 的公开配方，最容易误读的一句话是“13B 激活，所以 13B 内存就够了”。这篇先把参数讲清，再给一条从 API、家用量化到双机部署的选择路径。

DeepSeek 官方模型卡给出的口径是：284B 总参数、13B 激活参数、1M token 上下文，DeepSeek-V4-Flash 使用 FP4 + FP8 Mixed。激活参数描述每个 token 参与计算的专家规模，不能代替完整权重、KV cache 和运行时内存的估算。

### 一、先看模型卡：四个数字分别代表什么

先把参数、内存和上下文拆开看。

表格 1｜模型参数的家用读法

参数
官方口径
家用读法
总参数
284B
内存先看完整权重
激活参数
13B
只说明每 token 参与计算的专家规模
上下文
1M token
上限，家用请求仍要实测
精度
FP4 + FP8 Mixed
还要核对运行时格式

读完这张表，先记住一句：激活参数影响计算路径，完整权重决定能不能装下；两者是一笔不同的账。

### 二、家用路线怎么选

先从目标选路线，不要先从机器型号选路线。

表格 2｜家用路线选择

路线
适合谁
先做什么
API / 托管
想马上用
先测任务与额度
家用量化
想学本地推理
锁定权重、许可证、引擎
单 DGX Spark
本地 Agent 实验
先跑小模型与压测
双 DGX Spark
复现分布式部署
先配网络与版本
混合部署
家庭长期使用
先做网关鉴权与回退

对大多数家庭用户，API 或“本地小模型 + 云端大模型”的混合路线更省时间。双 Spark 更接近一项需要持续维护的工程。

### 三、两台 DGX Spark 怎么部署：一条能复现的流程

下面按“准备 → 缓存 → 网络 → 引擎 → 启动 → 压测”的顺序走。跳过前面的检查，后面的报错通常很难定位。

表格 3｜双机部署检查清单

步骤
检查项
通过标准
1. 准备
两台 GB10、磁盘、系统
资源与版本记录完成
2. 缓存
两台都有完整权重
离线启动不下载
3. 单机
CUDA、驱动、引擎
单机请求先跑通
4. 网络
IP、NCCL、GLOO、TP
节点能互相发现
5. 启动
TP=2、上下文上限
短上下文稳定返回
6. 压测
并发、TTFT、tok/s
条件与结果一起记录

第 1 步：准备两台 GB10 节点，确认每台统一内存、磁盘余量和系统版本。
第 2 步：在两台机器准备同一份模型缓存。社区配方建议缓存完整后再启用离线模式，避免 worker 启动时临时下载。
第 3 步：先单独验证每台机器的 CUDA、驱动、vLLM 和 FlashInfer，再做跨节点联调。
第 4 步：配置 TP=2、节点 IP、NCCL_SOCKET_IFNAME、GLOO_SOCKET_IFNAME 和 TP_SOCKET_IFNAME；双机通信也要完成网卡和节点发现。
第 5 步：先用较短的 max_model_len 启动，确认服务能完成一轮请求，再逐步上调上下文。
第 6 步：压测时同时记录上下文长度、并发、冷启动或 warm 状态、TTFT、单流 tok/s 和聚合 tok/s。

一篇具名实战记录写到：两台 GB10 每台 128GB，约 149GB 的权重目录单机放不下，因此用 TP=2 分片，并通过 200Gbps CX7 / RoCE 做跨节点通信。这个数字属于该作者的权重与环境记录，不是 NVIDIA 的统一承诺。

### 四、1M 上下文和吞吐，应该怎样读

“1M”更接近配置上限。实际请求是否能稳定塞满 1M，取决于 KV 池、并发和运行时；并发一变，速度也会变。

表格 4｜公开记录中的数字

指标
公开记录
怎么读
上下文上限
1,048,576 token
配置上限，满载能力仍需实测
长请求验收
约 900K prompt
只说明该 profile 跑通过一次
聚合 decode
约 134.6 tok/s
3 路并发的聚合数
单流 decode
约 82.4 tok/s
该测试条件下的单流数

同一仓库把测试条件写在结果页里：不同 checkpoint、容器、并发和 warm 状态不能直接横向排名。把数字连同条件一起读，才不会把演示当成产品承诺。

### 五、常见故障排查：先看表象，再查版本

双机部署最容易浪费时间的地方，是把版本不匹配误判成内存不够。OOM 或 KV 不够时，先核对权重、缓存和上下文上限，再调低 max_model_len；遇到缺少 .so，先锁定 CUDA wheel 与镜像；NCCL 超时则检查 IP、网卡变量和节点发现。速度忽高忽低时，固定并发、warm 状态和网络条件再比较 tok/s。

### 六、家用决策建议：别把两台机器当成入场券

只想体验模型：先用 API 或托管服务；想学本地推理：从现有电脑和明确标注的量化版开始；想做 Agent 实验室：先用单 DGX Spark；只有准备复现分布式推理工程，才考虑 2× DGX Spark。
给家人长期用时，混合部署更容易控制成本和隐私。入口做鉴权、队列、超时与回退，不要把未鉴权的兼容 API 端口暴露到公网。
两台 DGX Spark 跑 DeepSeek-V4-Flash的价值，在于你愿意维护一套自己的模型基础设施。对普通家庭，持续处理版本、网络和故障的时间，往往比机器本身更容易被低估。

信息截止：2026 年 8 月 9 日（Asia/Shanghai）。
来源：DeepSeek-V4-Flash 官方模型卡：https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash
NVIDIA DGX Spark 官方产品页：https://www.nvidia.com/en-us/products/workstations/dgx-spark/
双机公开配方：https://github.com/MiaAI-Lab/DeepSeek-v4-Flash-DSpark-2x-DGX-Spark
具名实战记录：https://meirong.dev/posts/deepseek-v4-flash-dual-gb10/

仓库结果、吞吐数字和权重大小均保留原始来源口径，不代表普遍采用或生产性能。
