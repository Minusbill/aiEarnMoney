# 创始人章节样片与返修准备

最新准备：`timeline-v2.json` 与 `shot-recipes-v2.json` 已把人物照片、学校原始记录、XDog、公司设立和控制权压缩为 32.9 秒独立代表段合同。它只选择现有审核稿原句，计划从用户已签收的正式 B 原轨 `xiaohe2 / -5` 的两个区间确定性派生。P01、P02 与 X01 的人物/产品身份可核验，但未发现开放再许可；当前按停止条件停在审计与合同，没有生成音频、接入共享运行时或渲染。素材来源、SHA、事实与版权边界见 `../founder-asset-sourcing.md`。

以下 V8 是此前 43.88 秒候选的历史状态，仍为 `pending_human_review`，没有被新合同追认或替代。

## 历史候选 v8

状态：`pending_human_review`。当前候选是 `final/pilot-founder/unitree-founder-evidence-v8-display-derived-candidate.mp4`，SHA-256 为 `bacff2460f8a4543d3787566bd92b5edf2abe65aba0b3933d4da23e108f31ebf`。这是宇树深度片第 02 章的独立 43.88 秒试听与画面样片，不是全片母版，也不改变项目步骤 5/7 的状态。

## 本样片验证什么

- 两份学校官方页面先以完整来源建立，再局部聚焦学历和 XDog；
- 2013、2016、当前三点在一条日期线上展开；
- 当前三项职务和发行前 `68.7816%` 表决权最终回到招股书原页；
- 不用生成肖像、相似机器人、人物神化或未经材料支持的动机解释；
- 页面、关系线和招股书之间只通过不透明桥接或明确切换交接。

V8 保留既有来源、文稿、镜头内容、旁白裁切和不透明章节承接；学校原始长页改用 F01/F02 的等比显示派生，分别为 `1024×2771` 与 `1024×4031`。这只减少浏览器解码负担，不裁切、重绘或补全，原始学校页仍是事实锚点。V8 的完整渲染不再出现源图解码告警；五窗口同步检测为 `0ms`，同 SHA 扫描为 `0 transient_pulse / 6 sustained_change`，但这不替代人工对节奏、声音和场景承接的判断。V3 及 V5–V7 保留为历史/失败证据，不是当前候选。

字幕换句采用单读优先：上一句短暂释出、下一句延后进入。V5 的“零空白”替换候选在第 1202 帧产生局部亮度脉冲并被 QA 拒绝，因此不作为当前候选或共享默认。

## 音频边界

`timeline-v1.json` 的音频是完整 `xiaohe2 / -12` 候选的确定性裁切，范围为 `03:01.880–03:45.760`。它只用于这段样片的节奏、字幕和镜头 QA。完整候选仍未完成有效盲听和三段人工试听，因此不得复制成 `audio/narration.mp3` 或用于全片时间线。

## 渲染与审看

```bash
cd X运营/视频项目/motion-runtime
npx remotion render src/index.ts UnitreeFounderEvidencePilotV1 \
  out/unitree-founder-evidence-v8-display-derived-visual.mp4
ffmpeg -y -i out/unitree-founder-evidence-v8-display-derived-visual.mp4 \
  -i ../2026-08-13-宇树科技-深度公司介绍-v2/audio/auditions/founder-chapter/narration-audition-xiaohe2-minus12.wav \
  -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -ar 48000 -ac 1 -shortest -movflags +faststart \
  ../2026-08-13-宇树科技-深度公司介绍-v2/final/pilot-founder/unitree-founder-evidence-v8-display-derived-candidate.mp4
```

渲染后运行本项目的 `verify-video.mjs --reference-audio ... --max-audio-offset-ms 20`、闪屏扫描和 `motion-preflight`。机器结果只能证明媒体、音画和闪屏证据，不替代人对真实人物素材、文本裁切、节奏与听感的结论。
