# DeepGrove Maple-Preview 手机本地推理

## 发布配置（不进入正文）

**模式**：draft  
**内容类型**：X original post  
**目标账号**：@memegoai  
**信息截止**：2026-08-05 16:54（Asia/Shanghai）  
**推荐媒体**：暂不上传第三方图片；后续如要增强画面，制作带 `SuperToken` 水印的原创“10 秒 vs 6 分钟”对照图。

## 来源（不进入正文）

- DeepGrove 官方模型卡：https://deepgrove.ai/maple-preview
- DeepGrove 推理说明：https://deepgrove.ai/maple-inference
- Hugging Face 模型卡：https://huggingface.co/deepgrove/maple-preview
- Hugging Face 原始 README：https://huggingface.co/deepgrove/maple-preview/raw/main/README.md

## X正文

DeepGrove 的模型卡给出了一组端侧推理对比：一个模型在 iPhone 上约 10 秒完成同一提示词，另一个对比模型接近第 6 分钟仍未完成。

这款模型名为 DeepGrove Maple-Preview，是 20B-A1B 三值权重推理模型。模型卡称，它在 iPhone 上达到 127 tokens/s；提示词“Make me a carrot cake”约 10 秒完成。对比的 Bonsai 27B 为 9.6 tokens/s，接近 6 分钟仍在生成。

同一份材料还给出：16GB M4 Mac mini 上 218 tokens/s，checkpoint 约 5.31GB，MIT 许可证。

以上数字均来自 DeepGrove 模型卡，不是我的实测；iPhone 型号、运行时和比较模型配置会影响复现结果。

原文：https://huggingface.co/deepgrove/maple-preview

来源：DeepGrove 官方模型卡。
