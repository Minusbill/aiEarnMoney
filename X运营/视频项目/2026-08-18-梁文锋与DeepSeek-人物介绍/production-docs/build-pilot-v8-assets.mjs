#!/usr/bin/env node
/**
 * Deterministically stage the v8 pilot's real source material in a quiet,
 * route-led visual system. It creates editorial composites only; every named
 * person, company, webpage, and date remains bound in the shot recipe to its
 * original public source.
 */
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsRoot = path.join(projectRoot, "assets", "pilot-v8");
const tempRoot = path.join(assetsRoot, ".build-html");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const width = 1920;
const height = 1080;
const fps = 30;

function localUrl(relative) {
  return pathToFileURL(path.join(projectRoot, relative)).href;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function route({ active = 0, labels = [] } = {}) {
  const nodes = [228, 557, 888, 1219, 1550];
  const labelNodes = labels.map((label, index) => {
    const x = nodes[index + 1] ?? nodes[nodes.length - 1];
    return `<span class="route-label" style="left:${x}px">${escapeHtml(label)}</span>`;
  }).join("");
  const dots = nodes.map((x, index) => `<i class="route-dot ${index <= active ? "active" : ""}" style="left:${x}px"></i>`).join("");
  return `<div class="route"><span class="route-line"></span>${dots}${labelNodes}</div>`;
}

function stage({ id, eyebrow, title, detail = "", media = null, mediaClass = "", active = 0, labels = [], source = "" }) {
  const image = media ? `<div class="media ${mediaClass}"><img src="${localUrl(media)}" alt=""></div>` : "";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}body{background:#151a20;color:#edf0ed;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:0}.frame{position:relative;width:${width}px;height:${height}px;overflow:hidden;background:#151a20}.top-rule{position:absolute;left:124px;top:118px;width:92px;height:3px;background:#6f93ab}.eyebrow{position:absolute;left:124px;top:153px;color:#9da9ad;font-size:25px;font-weight:700}.title{position:absolute;left:124px;top:224px;width:660px;color:#f0eee8;font-size:72px;font-weight:800;line-height:1.16}.detail{position:absolute;left:124px;top:404px;width:575px;color:#b9c1bd;font-size:31px;font-weight:600;line-height:1.45}.source{position:absolute;left:124px;top:664px;color:#84949a;font-size:19px;font-weight:600}.route{position:absolute;left:0;right:0;bottom:158px;height:112px}.route-line{position:absolute;left:228px;top:31px;width:1322px;height:3px;background:#52636b}.route-dot{position:absolute;top:17px;width:31px;height:31px;border:3px solid #7f8c8d;border-radius:50%;background:#151a20;transform:translateX(-50%)}.route-dot.active{border-color:#d7dfdb;background:#d7dfdb;box-shadow:0 0 0 8px #243039}.route-label{position:absolute;top:63px;transform:translateX(-50%);color:#aeb9b6;font-size:21px;font-weight:700;white-space:nowrap}.media{position:absolute;right:120px;top:116px;width:920px;height:690px;overflow:hidden;border:1px solid #53636b;background:#202931}.media::after{content:"";position:absolute;inset:0;border:11px solid #202a31;pointer-events:none}.media img{width:100%;height:100%;object-fit:cover;filter:saturate(.64) contrast(.96) brightness(.88)}.media.market img{object-position:center}.media.history img{object-position:center}.media.person{right:0;top:0;width:1120px;height:1080px;border:0}.media.person::after{border:0;background:rgba(15,20,25,.22)}.media.person img{filter:saturate(.63) contrast(.95) brightness(.78);object-position:54% 32%}.media.person-small{right:120px;top:148px;width:700px;height:590px}.media.person-small img{object-position:55% 30%;filter:saturate(.63) contrast(.96) brightness(.83)}.person-stage .title{top:264px;width:595px}.person-stage .detail{top:515px;width:510px}.person-stage .source{top:710px}.person-stage .route{bottom:116px}.person-stage .route-line{background:#71838a}.person-stage .route-dot.active{background:#d5d9d0;border-color:#d5d9d0}.person-stage .top-rule{background:#b2c2c0}.year-stage .title{font-size:110px}.year-stage .detail{top:370px}.year-stage .source{top:500px}.year-stage .media{width:930px;height:640px;top:164px}.market-route .title{width:780px}.market-route .detail{top:420px}.market-route .source{top:570px}.market-route .route{bottom:184px}.history-route .title{width:820px}.history-route .detail{top:410px}.history-route .route{bottom:181px}.history-route .route-line{background:#788286}.history-route .route-dot.active{background:#d3d5ca;border-color:#d3d5ca}.history-route .source{top:555px}.quiet{color:#a7b5b5}</style></head>
<body><main class="frame ${id}"><div class="top-rule"></div><div class="eyebrow">${escapeHtml(eyebrow)}</div><div class="title">${escapeHtml(title)}</div>${detail ? `<div class="detail">${escapeHtml(detail)}</div>` : ""}${source ? `<div class="source">${escapeHtml(source)}</div>` : ""}${image}${route({ active, labels })}</main></body></html>`;
}

const stages = [
  {
    id: "opening-route", file: "opening-route.png", first: "../cover-single-subject-v5-1920x1080.png", firstDuration: 2.2, secondDuration: 1.9,
    html: stage({ id: "opening-route", eyebrow: "人物故事 / 2025", title: "从被看见，回到十六年", detail: "一周里的讨论，把问题带回一条更长的计算路线。", active: 1, labels: ["2025", "十六年"] })
  },
  {
    id: "market-route", file: "market-route.png", first: "../pilot-r1-market-context-v1.png", firstDuration: 2.35, secondDuration: 2.6,
    html: stage({ id: "market-route", eyebrow: "市场反应 / Reuters", title: "R1 进入公众视野", detail: "这里记录的是报道中的市场反应，不是模型评测。", active: 2, labels: ["2025.01.20", "一周后", "市场反应"], source: "数据来源：Reuters · 2025-01-27" })
  },
  {
    id: "history-2019", file: "history-2019.png", first: "../ui-capture/high-flyer-history-2019/crop-16x9.png", firstDuration: 2.0, secondDuration: 1.35,
    html: stage({ id: "year-stage", eyebrow: "幻方官网历史页", title: "2019", detail: "先把外界看到的阶段，落回官网的年份节点。", media: "ui-capture/high-flyer-history-2019/crop-16x9.png", mediaClass: "history", active: 2, labels: ["量化", "2019"], source: "事实锚点：幻方官网公开历史页" })
  },
  {
    id: "history-bridge", file: "history-bridge.png", first: "", firstDuration: 0, secondDuration: 0,
    html: stage({ id: "history-route", eyebrow: "计算路线 / 年份推进", title: "2019  →  2021", detail: "同一条历史线继续向前。", active: 3, labels: ["量化", "研究", "集群"] })
  },
  {
    id: "history-2021", file: "history-2021.png", first: "../ui-capture/high-flyer-history-2021/crop-16x9.png", firstDuration: 2.0, secondDuration: 1.3,
    html: stage({ id: "year-stage", eyebrow: "幻方官网历史页", title: "2021", detail: "年份推进到萤火二号节点。", media: "ui-capture/high-flyer-history-2021/crop-16x9.png", mediaClass: "history", active: 3, labels: ["量化", "研究", "集群"], source: "事实锚点：幻方官网公开历史页" })
  },
  {
    id: "history-person-bridge", file: "history-person-bridge.png", first: "", firstDuration: 0, secondDuration: 0,
    html: stage({ id: "history-route", eyebrow: "计算路线 / 人物问题", title: "积累之后，为什么转向？", detail: "路线走到这里，问题才回到梁文锋的选择。", active: 4, labels: ["量化", "研究", "基础模型"] })
  },
  {
    id: "person-arrival", file: "person-arrival.png", first: "../liangwenfeng-blue-podium-ifeng-source.png", firstDuration: 2.15, secondDuration: 2.406,
    html: stage({ id: "person-stage", eyebrow: "梁文锋 / 公开讲话形象", title: "从机器视觉，到基础模型", detail: "量化交易不是终点。接下来的选择，才是这条故事的核心。", media: "assets/liangwenfeng-blue-podium-ifeng-source.png", mediaClass: "person", active: 4, labels: ["机器视觉", "量化交易", "基础模型"], source: "具名媒体公开人物照片" })
  },
  {
    id: "person-question", file: "person-question.png", first: "", firstDuration: 0, secondDuration: 0,
    html: stage({ id: "person-stage", eyebrow: "梁文锋 / 人物问题", title: "下一步，走向哪里？", detail: "答案要从早年的机器视觉、量化交易和基础研究中寻找。", media: "assets/liangwenfeng-blue-podium-ifeng-source.png", mediaClass: "person-small", active: 4, labels: ["机器视觉", "量化交易", "基础模型"], source: "具名媒体公开人物照片" })
  }
];

const clipDefinitions = [
  { id: "opening", first: "../cover-single-subject-v5-1920x1080.png", firstDuration: 2.2, second: "opening-route.png", secondDuration: 1.9 },
  { id: "market", first: "../pilot-r1-market-context-v1.png", firstDuration: 2.35, second: "market-route.png", secondDuration: 2.6 },
  { id: "history-2019", first: "history-2019.png", firstDuration: 2.0, second: "history-bridge.png", secondDuration: 1.35 },
  { id: "history-2021", first: "history-2021.png", firstDuration: 2.0, second: "history-person-bridge.png", secondDuration: 1.3 },
  { id: "question", first: "person-arrival.png", firstDuration: 2.15, second: "person-question.png", secondDuration: 2.406 }
];

async function renderStage(stageSpec) {
  const htmlPath = path.join(tempRoot, `${stageSpec.id}.html`);
  const output = path.join(assetsRoot, stageSpec.file);
  await writeFile(htmlPath, stageSpec.html);
  await execFile(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--force-device-scale-factor=1", `--window-size=${width},${height}`,
    `--screenshot=${output}`, pathToFileURL(htmlPath).href
  ], { maxBuffer: 1024 * 1024 * 2 });
}

async function renderClip(spec) {
  const first = path.resolve(assetsRoot, spec.first);
  const second = path.resolve(assetsRoot, spec.second);
  const output = path.join(assetsRoot, `${spec.id}.mp4`);
  const filter = [
    `[0:v]fps=${fps},format=yuv420p,trim=duration=${spec.firstDuration},setpts=PTS-STARTPTS[a]`,
    `[1:v]fps=${fps},format=yuv420p,trim=duration=${spec.secondDuration},setpts=PTS-STARTPTS[b]`,
    "[a][b]concat=n=2:v=1:a=0[out]"
  ].join(";");
  await execFile("ffmpeg", [
    "-y", "-loop", "1", "-framerate", String(fps), "-i", first,
    "-loop", "1", "-framerate", String(fps), "-i", second,
    "-filter_complex", filter, "-map", "[out]",
    "-t", (spec.firstDuration + spec.secondDuration).toFixed(3),
    "-r", String(fps), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", output
  ], { maxBuffer: 1024 * 1024 * 16 });
}

await mkdir(assetsRoot, { recursive: true });
await rm(tempRoot, { recursive: true, force: true });
await mkdir(tempRoot, { recursive: true });
for (const stageSpec of stages) await renderStage(stageSpec);
for (const clip of clipDefinitions) await renderClip(clip);
await rm(tempRoot, { recursive: true, force: true });
console.log(JSON.stringify({ outputDir: path.relative(projectRoot, assetsRoot), clips: clipDefinitions.map((clip) => `${clip.id}.mp4`) }, null, 2));
