#!/usr/bin/env node
/**
 * Build the v9 pilot's quiet evidence states. The narrator's captions carry
 * the spoken proposition; these frames only carry source, time, and relation.
 */
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsRoot = path.join(projectRoot, "assets", "pilot-v9");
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

function route({ labels, active }) {
  const nodes = labels.length === 2 ? [406, 1514] : [228, 660, 1092, 1524];
  const dots = nodes.map((x, index) => `<i class="route-dot ${index <= active ? "active" : ""}" style="left:${x}px"></i>`).join("");
  const text = labels.map((label, index) => `<span class="route-label" style="left:${nodes[index]}px">${escapeHtml(label)}</span>`).join("");
  return `<div class="route"><span class="route-line"></span>${dots}${text}</div>`;
}

function stage({ eyebrow, source = "", media = null, mediaClass = "", labels, active }) {
  const mediaHtml = media
    ? `<div class="media ${mediaClass}"><img src="${localUrl(media)}" alt=""></div>`
    : "";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}
body{background:#151a20;color:#edf0ed;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:0}
.frame{position:relative;width:${width}px;height:${height}px;overflow:hidden;background:#151a20}
.top-rule{position:absolute;left:124px;top:118px;width:92px;height:3px;background:#6f93ab}
.eyebrow{position:absolute;left:124px;top:153px;color:#aab5b7;font-size:24px;font-weight:700}
.source{position:absolute;left:124px;top:594px;color:#84949a;font-size:19px;font-weight:600}
.media{position:absolute;right:120px;top:154px;width:840px;height:612px;overflow:hidden;border:1px solid #53636b;background:#202931}
.media::after{content:"";position:absolute;inset:0;border:10px solid #202931;pointer-events:none}
.media img{width:100%;height:100%;object-fit:cover;filter:saturate(.54) contrast(.95) brightness(.82);object-position:center}
.route{position:absolute;left:0;right:0;bottom:126px;height:112px}
.route-line{position:absolute;left:228px;top:31px;width:1296px;height:3px;background:#52636b}
.route-dot{position:absolute;top:17px;width:31px;height:31px;border:3px solid #7f8c8d;border-radius:50%;background:#151a20;transform:translateX(-50%)}
.route-dot.active{border-color:#d7dfdb;background:#d7dfdb;box-shadow:0 0 0 8px #243039}
.route-label{position:absolute;top:63px;transform:translateX(-50%);color:#aeb9b6;font-size:21px;font-weight:700;white-space:nowrap}
.route-only .eyebrow{color:#7f9199}.route-only .route-line{background:#71838a}.route-only .route-dot.active{background:#d5d9d0;border-color:#d5d9d0}
.paper .media{background:#f2f1ed}.paper .media img{object-fit:contain;filter:saturate(.54) contrast(.95) brightness(.86);object-position:center}
.history-source .media{right:60px;top:145px;width:1220px;height:687px;background:#151a20}.history-source .media::after{border:2px solid #53636b}.history-source .media img{object-fit:contain;object-position:center;filter:saturate(.68) contrast(1.02) brightness(.95)}
.person .source{top:804px}.person .media{right:0;top:0;width:1120px;height:1080px;border:0}.person .media::after{border:0;background:linear-gradient(90deg,rgba(15,20,25,.54),rgba(15,20,25,.14))}.person .media img{object-position:54% 32%;filter:saturate(.58) contrast(.95) brightness(.82)}
.person-route .media{right:120px;top:150px;width:700px;height:590px}.person-route .media::after{border:0;background:rgba(15,20,25,.12)}.person-route .media img{object-position:54% 32%}.person-route .source{top:804px}
</style></head><body><main class="frame ${mediaClass}"><div class="top-rule"></div><div class="eyebrow">${escapeHtml(eyebrow)}</div>${source ? `<div class="source">${escapeHtml(source)}</div>` : ""}${mediaHtml}${route({ labels, active })}</main></body></html>`;
}

const stages = [
  {
    id: "market-source", file: "market-source.png",
    html: stage({
      eyebrow: "DeepSeek-R1 / 官方论文标题页", source: "资料锚点：DeepSeek-R1 官方论文",
      media: "assets/deepseek-r1-official-paper-title-crop.png", mediaClass: "paper", labels: ["2025.01.20", "2025.01.27"], active: 0
    })
  },
  {
    id: "history-source", file: "history-source.png",
    html: stage({
      eyebrow: "幻方官网公开历史页", source: "资料锚点：幻方官网历史页 / 2019",
      media: "ui-capture/high-flyer-history-2019/evidence-2019-16x9.png", mediaClass: "history-source", labels: ["2008", "2015", "2019", "2021"], active: 2
    })
  },
  {
    id: "history-route", file: "history-route.png",
    html: stage({
      eyebrow: "幻方 / 计算路线 · 年份推进", labels: ["2008", "2015", "2019", "2021"], active: 3
    })
  },
  {
    id: "person-source", file: "person-source.png",
    html: stage({
      eyebrow: "梁文锋 / 公开讲话形象", source: "具名媒体公开人物照片",
      media: "assets/liangwenfeng-blue-podium-ifeng-source.png", mediaClass: "person", labels: ["机器视觉", "量化交易", "基础模型", ""], active: 0
    })
  }
];

const clips = [];

async function renderStage(spec) {
  const htmlPath = path.join(tempRoot, `${spec.id}.html`);
  await writeFile(htmlPath, spec.html);
  await execFile(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--force-device-scale-factor=1", `--window-size=${width},${height}`,
    `--screenshot=${path.join(assetsRoot, spec.file)}`, pathToFileURL(htmlPath).href
  ], { maxBuffer: 1024 * 1024 * 2 });
}

async function renderClip(spec) {
  const first = path.join(assetsRoot, spec.first);
  const second = path.join(assetsRoot, spec.second);
  const filter = [
    `[0:v]fps=${fps},format=yuv420p,trim=duration=${spec.firstDuration},setpts=PTS-STARTPTS[a]`,
    `[1:v]fps=${fps},format=yuv420p,trim=duration=${spec.secondDuration},setpts=PTS-STARTPTS[b]`,
    "[a][b]concat=n=2:v=1:a=0[out]"
  ].join(";");
  await execFile("ffmpeg", [
    "-y", "-loop", "1", "-framerate", String(fps), "-i", first,
    "-loop", "1", "-framerate", String(fps), "-i", second,
    "-filter_complex", filter, "-map", "[out]", "-t", (spec.firstDuration + spec.secondDuration).toFixed(3),
    "-r", String(fps), "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    path.join(assetsRoot, `${spec.id}.mp4`)
  ], { maxBuffer: 1024 * 1024 * 16 });
}

await mkdir(assetsRoot, { recursive: true });
await rm(tempRoot, { recursive: true, force: true });
await mkdir(tempRoot, { recursive: true });
for (const stage of stages) await renderStage(stage);
for (const clip of clips) await renderClip(clip);
await rm(tempRoot, { recursive: true, force: true });
console.log(JSON.stringify({ outputDir: path.relative(projectRoot, assetsRoot), clips: clips.map((clip) => `${clip.id}.mp4`) }, null, 2));
