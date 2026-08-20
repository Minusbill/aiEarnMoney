# OpenRouter 60 秒横版视频核验

核验时间：2026-08-11（Asia/Shanghai）

## 产物

- 成片：`final/openrouter-60s-zhixingnv2/openrouter-60s-zhixingnv2.mp4`
- 字幕：`final/openrouter-60s-zhixingnv2/openrouter-60s-zhixingnv2.srt`
- 时间轴：`final/openrouter-60s-zhixingnv2/video-timing.json`
- 旁白：`production-docs/audio/openrouter-60s-zhixingnv2/block-01.mp3` 至 `block-06.mp3`

## 实际结果

- 旁白由受控的火山 `volcengine_seed` 生成，音色为 `知性女声 2.0`，语速参数为 `-8`。没有将密钥写入视频项目、命令输出或产物。
- 6 段 MP3 都通过 `ffmpeg -v error ... -f null -` 解码；实测合计 55.272 秒。名义 60 秒是时长档位，成片按实际语音对齐，不补无意义静音。
- MP4 是 1920×1080、30 fps、H.264 视频与 AAC 音频；容器实测 55.267 秒。
- 以 2.000、10.300、18.900、28.400、38.600、46.500 秒抽取 6 张内部帧。页面标题、产品截图、图内英文、来源脚注和页码均完整，没有把字幕烧录到证据画面上。

## 已知边界

- 成片使用淡入淡出连接 6 个已审查的 PPT 画面。没有使用会裁切边缘文字的缩放、旋转或循环装饰动效。
- 火山音频的可解码性、时长和一致音色已验证；“是否有足够真人感”需要人工试听签收，自动化不能替代。
- Stripe/OpenRouter 部分仍是《华尔街日报》媒体报道，双方未宣布成交；约 100 亿美元是报道中的潜在价格，不能写成已完成交易。
- 本产物未上传、未发布，也没有对 X 做任何写操作。
