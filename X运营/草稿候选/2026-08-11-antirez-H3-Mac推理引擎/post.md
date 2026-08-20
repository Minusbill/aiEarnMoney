# antirez 为 H3 编写 Mac 推理引擎

## X正文

Redis 作者 Salvatore Sanfilippo 这次没写数据库，而是给 MiniMax H3 写了一个原生 Mac 推理引擎。

项目名叫 h3.c，以 C 和 Metal 实现，已经支持文生音视频、首尾帧控制和有序参考输入。README 还给出了 M3 Max、M5 Max 的优化路径与可复跑命令，仓库采用 MIT License。

这正是开放权重很有价值的一面：模型发布几天后，开发者就能把它搬到新的硬件路径上继续优化。它仍需本地 H3 模型快照和 FFmpeg，并不等于所有 Mac 都能轻松跑。

https://github.com/antirez/h3.c

