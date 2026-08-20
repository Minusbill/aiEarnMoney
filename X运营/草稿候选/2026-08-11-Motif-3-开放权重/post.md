# Motif 3：314B 总参数，NVFP4 版用两张 B200 部署

## X正文

Motif 刚放出一个 314B 总参数的 MoE 模型，但每个 token 只激活约 13.2B 参数。

Motif 3 原生支持 256K 上下文。这次公开了基础模型、后训练版本和 NVFP4 量化版，三者都是 MIT License；Hugging Face 权重无需申请即可下载。

最实在的部署边界写得很清楚：官方给出的 NVFP4 验证配置仍需要两张 B200。它不是普通 PC 模型，量化把 314B 权重压进了单机双卡的企业级范围。

模型卡和权重已经公开，我还没有独立复跑性能与榜单。

https://huggingface.co/Motif-Technologies/Motif-3-NVFP4
