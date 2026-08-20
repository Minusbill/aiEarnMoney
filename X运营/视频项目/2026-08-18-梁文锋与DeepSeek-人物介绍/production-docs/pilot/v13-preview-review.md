# v13 开场代表段审看记录

状态：`pending_human_review`。

用途：v13 只修复幻方官网页面在 v12 中被低分辨率裁切、二次资料框和调色削弱的问题。它不替换 `production-docs/pilot/pilot-review.json` 指向的正式审看候选，不解锁正式旁白、完整时间线或母版。

## 候选与来源

- 预览：`final/pilot/v13-preview/pilot-v13.mp4`
- 视频 SHA-256：`57cfaf534f8b4f28cbd37f74d5d8ec9d85ca27610d8631f8b33a10bf82ae9f25`
- 时间线：`production-docs/pilot/v13-preview-timeline.json`
- 时间线 SHA-256：`0810d1d7036af7102f0ea80c2accb3cf67ef86937e6178a6836046a8cd660b26`
- 页面状态：HF-H23，高分辨率公开采集，SHA-256 `d903c8efb6e878a0e59abe7cbac4facdeb40b48780ed78c6159b5367582b9f16`
- 片内页面裁切：HF-H24，SHA-256 `b6782e3c6c3eb673446fa125281580a37f1d8b1d4d1f0a6565485362d535166b`
- 裁切生成器：`production-docs/build-pilot-v13-assets.mjs`，SHA-256 `27314ca1efae4789ab441d517ae59eed9499cb8d9617f036d503205214ef40d8`
- 复用试音：`audio/pilot/liangwenfeng-opening-v7-xiaohe2.mp3`，SHA-256 `92f57f33514b089ab8a7817b20ca63fac3dc98aa3e1a7ce74575c2962e2e3a5f`。它只承载本次视觉审看。

## 本次修复

| 问题 | v13 处理 | 可核对位置 |
| --- | --- | --- |
| 官网截图先被裁为 `1000×563`，又缩放进资料窗，`幻方 AI` 正文难读 | 重新采集 `1920×1080 @2x` 的公开 2019 页面，并以全幅 `1920×1080` 的原页裁切进入候选 | 9.067 秒、11.667 秒；HF-H23 / HF-H24 |
| 自制资料框的边框、深色背景和滤镜改变了官网页的阅读感 | v13 不保留自制资料框，不对官网页做调色；官网导航、年份、标题和正文以页面原始像素显示 | 9.05–12.40 秒 |
| 字幕位置容易和官网正文争夺阅读 | 字幕固定在网页正文结束后的下半部，网页正文禁区为画面上方 66% | `v13-preview-timeline.json`；9.067 秒 |

## 机器证据

- QA：`final/pilot/v13-preview/qa.json`，SHA-256 `9a5012359f7ecde318a62143a943428476d97fbac9221f4ce0daa3e127da6b99`。20.267 秒，1920×1080，完整解码通过，音画最大偏移 0 ms。
- 闪屏扫描：`final/pilot/v13-preview/visual-flash-scan.json`。瞬时脉冲为 0；四处句群切换仍留待人工确认语义是否自然。
- 帧审：`final/pilot/v13-preview/motion-review-v13/motion-review.json`，SHA-256 `329487151a996df8915569650c5592064f2161c1ce074e8643d1be60cb55a111`。抽查 9.067、9.100、11.000、11.667、12.367、12.400 秒。
- 回归：`node X运营/视频项目/test-render-video-cut-timeline.mjs` 与 `node X运营/视频项目/test-render-video-captions.mjs` 均通过。

## 人工审看项

1. 9.05–12.40 秒能否一眼读出这是幻方官网 2019 年的原页，而不是经过重绘的图文卡。
2. `幻方历程`、`2019`、`百亿量化` 与 `幻方 AI` 的官方文字是否够清楚，且没有被字幕压住。
3. 12.400 秒转入年份路线时，前一官网状态是否已经完整停留，切换是否自然。

未填写审看人、时间和结论前，v13 仍为候选。
