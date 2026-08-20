# motion-v2 代表段记录

状态：**机器 QA 与逐帧预检完成；待人工试听和审美审核**。

这一版替代 `final/pilot/pilot.mp4` 作为当前待审代表段，但不修改旧试片的 SHA 或把任何待审项写成通过。项目主 gate 仍停在步骤 5，直到真人将本版的结论写入正式 `pilot-review.json`。

## 交付物

- 成片：`final/pilot-motion-v2/pilot-motion-v2.mp4`
- 视频 SHA-256：`5ee1697bbf3f043eee66cc31c3dd7a3820387cb09fdd275d190a2598716f9951`
- 媒体 QA：`final/pilot-motion-v2/qa.json`
- 运动预检：`final/pilot-motion-v2/motion-review/`
- 480px 小窗：`motion-review/frame-000125-480w.png`、`motion-review/frame-000440-480w.png`
- 交换字幕：`final/pilot-motion-v2/pilot-motion-v2.srt`；面向观众的字幕已由 Remotion 烧录在 MP4 内，SRT 仅供时间码核对。
- 单轨旁白：`audio/pilot-motion-v2.mp3`；火山 `linjianvhai2`（邻家女孩 2.0）、`speedRatio: -3`，生成参数与 SHA 在 `narration-motion-v2.json`。

## 实测结果

- 时长：16.192 秒；旁白音轨实测 15.912 秒，末尾保留约 0.19 秒画面收束，不裁尾句。
- 编码：H.264 1920×1080 / AAC 48 kHz，完整解码通过。
- 响度：-16.5 LUFS；真峰值 -4.2 dB。
- 字幕：黑字、近不透明浅底、底部居中安全区；中文无手工换行，`OpenRouter` 以不换行文本渲染。

## 已做机器和帧检查

1. 帧 0：纯纯 OpenRouter 封面为首帧，未叠加重复钩子字幕。
2. 帧 88/100/125/150：公开 Models 页面建立后再出现扫描框和字幕；字幕不压在产品关键区域。
3. 帧 161：不透明紫色幕帘中点，无两页/两套可读文字交叠。
4. 帧 205/300：四条关系逐条绘制；原创图明确标为“编辑分析 · 调用关系”。
5. 帧 390/440/470：关系收进入口并向产品连通，最后状态保持；未发现裁切的英文、来源标签或字幕。

上述仅为工具与制作者帧检记录，不等价于人工观感、真人感或审美通过。

## 人工待审

- 女声是否仍像明显念稿，是否符合成年女性科技讲解的自然感。
- 约 16 秒的节奏是否对本账号合适，而非仅比旧版更快。
- 字幕在实际播放窗口中的可读性和位置是否合适。
- 产品页的扫描、品牌幕帘、关系收拢是否自然，且没有抖动。

人工审核文件：`production-docs/pilot/pilot-motion-v2-review.json`。未填写带姓名、时间与 SHA 的结论前，不得渲染全片或发布。
