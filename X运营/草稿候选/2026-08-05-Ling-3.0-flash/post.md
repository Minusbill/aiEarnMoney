# Ling-3.0-flash 权重公开

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：publish  
**内容类型**：x-post original  
**内容角色**：模型发布 / 开发者部署边界  
**最强事实来源**：https://huggingface.co/inclusionAI/Ling-3.0-flash  
**媒体方案**：无上传媒体；正文直接保留官方模型卡链接。

## X正文
Ling-3.0-flash 的权重已经落到 Hugging Face。

模型卡写的是总 124B、每 token 激活 5.1B，MIT 许可；但官方 SGLang/vLLM 示例都是 4 GPU，不能把“5.1B 激活”理解成单卡 5B 模型。模型卡里的 benchmark 和 Agent 体验，先按发布方口径看。

我还没跑过：https://huggingface.co/inclusionAI/Ling-3.0-flash
