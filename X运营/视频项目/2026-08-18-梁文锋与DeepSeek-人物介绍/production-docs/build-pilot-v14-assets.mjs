#!/usr/bin/env node
/**
 * Builds quiet, single-purpose evidence states for the current-script pilot.
 * The real R1 paper and Liang Wenfeng photograph remain visible factual assets;
 * drawn lines only explain the dated relationship between those sources.
 */
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(projectRoot, "assets", "pilot-v14");
const tempRoot = path.join(outputRoot, ".build-html");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const width = 1920;
const height = 1080;

function localUrl(relative) {
  return pathToFileURL(path.join(projectRoot, relative)).href;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function shell({ label, source, body, accent = "#62a7de" }) {
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}
body{background:#111820;color:#f5f7f4;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:0}
.frame{position:relative;width:${width}px;height:${height}px;overflow:hidden;background:#111820}
.top-rule{position:absolute;left:124px;top:108px;width:82px;height:3px;background:${accent}}
.label{position:absolute;left:124px;top:142px;font-size:25px;font-weight:700;color:#dce7e8}
.source{position:absolute;left:124px;bottom:106px;font-size:18px;font-weight:600;color:#8da2aa}
.source::before{content:"来源  ";color:#5e7985}
.route{position:absolute;left:124px;right:124px;bottom:172px;height:46px}
.route-line{position:absolute;left:0;right:0;top:20px;height:2px;background:#42525c}
.route-start,.route-end{position:absolute;top:7px;width:28px;height:28px;border-radius:50%;border:3px solid ${accent};background:#111820}
.route-start{left:0}.route-end{right:0;background:${accent};box-shadow:0 0 0 8px #1c3341}
.route-date{position:absolute;top:52px;font-size:19px;font-weight:700;color:#b8c6c9}.route-date.start{left:0}.route-date.end{right:0;text-align:right}
${body}
</style></head><body><main class="frame"><i class="top-rule"></i><div class="label">${escapeHtml(label)}</div>${body}<div class="source">${escapeHtml(source)}</div></main></body></html>`;
}

const stages = [
  {
    id: "market-reaction",
    file: "market-reaction.png",
    html: shell({
      label: "2025.01 / 市场反应",
      source: "Reuters 2025-01-28 引用 LSEG 数据",
      body: `<section class="market">
  <div class="date">2025.01.27</div>
  <div class="value">5930 亿美元</div>
  <div class="metric">英伟达单日市值变动</div>
  <div class="boundary">市场反应，不是技术评测</div>
  <div class="route"><i class="route-line"></i><i class="route-start"></i><i class="route-end"></i><span class="route-date start">R1 发布<br>2025.01.20</span><span class="route-date end">市场反应<br>2025.01.27</span></div>
</section>
<style>
.market{position:absolute;left:124px;right:124px;top:274px;bottom:0}
.date{font-size:27px;font-weight:700;color:#83a0aa}.value{margin-top:36px;font-size:106px;line-height:1;font-weight:800;color:#f1f5ef}.metric{margin-top:22px;font-size:30px;font-weight:600;color:#b9c5c7}.boundary{position:absolute;right:0;top:17px;padding:12px 18px;border:1px solid #516773;color:#b9c7cb;font-size:22px;font-weight:700}.route{position:absolute;left:0;right:0;bottom:172px;height:46px}
</style>`
    })
  },
  {
    id: "r1-release",
    file: "r1-release.png",
    html: shell({
      label: "DeepSeek-R1 / 2025.01.20",
      source: "DeepSeek-R1 官方技术报告标题页",
      body: `<section class="paper-stage">
  <div class="date-mark">一周前发布</div>
  <div class="paper"><img src="${localUrl("assets/deepseek-r1-official-paper-title-crop.png")}" alt=""></div>
  <div class="route"><i class="route-line"></i><i class="route-start"></i><i class="route-end"></i><span class="route-date start">R1 发布<br>2025.01.20</span><span class="route-date end">市场反应<br>2025.01.27</span></div>
</section>
<style>
.paper-stage{position:absolute;left:124px;right:124px;top:238px;bottom:0}.date-mark{position:absolute;left:0;top:105px;color:#dce8ea;font-size:42px;font-weight:800}.paper{position:absolute;right:0;top:0;width:1110px;height:580px;background:#e9ece8;border:1px solid #67808d;box-shadow:0 18px 42px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center}.paper img{display:block;max-width:100%;max-height:100%;object-fit:contain}.route{position:absolute;left:0;right:0;bottom:172px;height:46px}
</style>`
    })
  },
  {
    id: "person-question",
    file: "person-question.png",
    html: shell({
      label: "梁文锋 / 人物问题",
      source: "具名媒体公开人物照片",
      body: `<section class="person-stage">
  <img class="person" src="${localUrl("assets/liangwenfeng-blue-podium-ifeng-source.png")}" alt="">
  <div class="shade"></div>
  <div class="route"><i class="route-line"></i><i class="route-start"></i><i class="route-mid"></i><i class="route-end"></i><span class="route-date start">机器视觉</span><span class="route-date mid">量化交易</span><span class="route-date end">基础模型</span></div>
</section>
<style>
.person-stage{position:absolute;inset:0}.person{position:absolute;right:0;top:0;width:1220px;height:1080px;object-fit:cover;object-position:54% 34%;filter:saturate(.74) contrast(.98) brightness(.79)}.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(13,20,27,.97) 0%,rgba(13,20,27,.79) 34%,rgba(13,20,27,.16) 69%,rgba(13,20,27,.08) 100%)}.person-stage .route{left:124px;right:124px;bottom:172px;height:46px}.route-mid{position:absolute;left:50%;top:7px;width:28px;height:28px;border-radius:50%;border:3px solid #8ea8af;background:#111820;transform:translateX(-50%)}.route-date.mid{left:50%;transform:translateX(-50%);text-align:center}.person-stage .source{z-index:2}
</style>`
    })
  }
];

async function renderStage(stage) {
  const htmlPath = path.join(tempRoot, `${stage.id}.html`);
  await writeFile(htmlPath, stage.html);
  await execFile(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--force-device-scale-factor=1", `--window-size=${width},${height}`,
    `--screenshot=${path.join(outputRoot, stage.file)}`, pathToFileURL(htmlPath).href
  ], { maxBuffer: 1024 * 1024 * 2 });
}

await mkdir(outputRoot, { recursive: true });
await rm(tempRoot, { recursive: true, force: true });
await mkdir(tempRoot, { recursive: true });
for (const stage of stages) await renderStage(stage);
await rm(tempRoot, { recursive: true, force: true });
console.log(JSON.stringify({ outputDir: path.relative(projectRoot, outputRoot), files: stages.map((stage) => stage.file) }, null, 2));
