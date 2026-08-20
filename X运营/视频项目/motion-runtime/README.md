# Motion Runtime

这个运行时面向 16:9 中文产品科普的档位 B/C 镜头，不替代 `render-video.mjs` 的简单合成路径。

它解决三个此前缺失的能力：

- 同一公开页面状态的 2x 整页截图、元素切片和 `layout.json`；
- 真实页面纹理上的 2.5D 相机与页面坐标系 overlay；
- 共享对象/路径交接，而不是把整页 `slideleft` 当作状态变化。

## 安装与运行

```bash
cd X运营/视频项目/motion-runtime
npm install
npm run capture -- <视频目录> --spec ui-capture/capture-spec.json
npm run still -- --frame=120 --output=out/qa/f120.png
npm run render
```

## 运动预检

在把程序化镜头交给人工审核前，先固定开场、完整建立状态、每个转场中点、核心动作中点和结尾停顿的帧号：

```bash
node /Users/bill/.codex/skills/motion-preflight/scripts/review-motion-frames.mjs \
  <视频文件> --frames 0,185,205,245,390,530 --output out/motion-review
```

输出含全分辨率帧、接触表与带视频 SHA 的 `motion-review.json`。脚本只保证证据可重放；两套可读页面叠压、文字或英文词被裁切、关系图未建立就运动、结尾无停顿等结论必须人工逐帧记录，不能把 `pending_human_review` 改写为通过。

`capture-public-ui.mjs` 只接受项目内的 JSON 采集规格。它不会读取登录态、不会接受密钥，也不会把任何认证信息写入素材或日志。它只允许公开 http(s) 页面和 `click`、`focus`、`scrollIntoView`、`scrollBy` 四类动作；操作录制固定 1920×1080，并在 `layout.json` 写入前后状态图、MP4 SHA、动作记录和无认证边界。

捕获结果必须保留 URL、采集时间、视口和元素坐标。页面截图只能作为采集时的公开证据，不外推产品能力或普遍可用性。

当前真实调用方：`2026-08-11-OpenRouter-统一入口-v6` 与 `2026-08-11-OpenRouter-任务决策-v5` 的代表段。正式片仍需要通过视频项目的文档门、媒体 QA 和人工试听/帧审。

`src/SharedElementHandoff.tsx` 是本地共享对象原语。生产镜头须由相邻 `shot-recipes.json` 的同一对象 ID 和真实产品资产驱动；内置 demo 只证明确定性渲染、动作中点和落稳帧可检查，不是产品素材或创作认可。

`UnitreeOfficialMotionShowcase` 是“官网实拍动作 + 编辑转场”的可审查试片。视频中的 G1、Go2 动作与角度来自 Unitree 官网公开视频；环形遮罩、标签、取景与章节切换是编辑层。使用这类镜头前必须在项目 `asset-manifest.md` 记录产品、页面 URL、原始视频 URL、截取入出点、SHA 和编辑性引用边界，并逐帧排除源片内部跳切。官网公开视频用于说明性引用不等于转授权、官方背书或性能复现证明。
