#!/usr/bin/env node
/**
 * Dedicated deterministic renderer for this project's platform cover family.
 * It recomposes the approved unlettered stage for every target; it never crops
 * the lettered 16:9 first frame and never generates product/UI imagery.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { COVER_PROFILES, checkCoverContract } from "../../../运营系统/cover-check.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contractPath = path.join(projectRoot, "production-docs", "cover.json");
const conceptFile = path.join(projectRoot, "assets", "concept", "supertoken-cover-concept-v2-image2-20260817.png");
const chromePath = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
].find(existsSync);

const PROFILE_ORDER = [
  "youtube_thumbnail_16_9",
  "x_video_first_frame_16_9",
  "bilibili_home_4_3",
  "bilibili_profile_16_9",
  "douyin_vertical_3_4",
  "wechat_channels_vertical_preview_9_16",
  "xiaohongshu_feed_preview_3_4"
];

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sha256(file) {
  return readFile(file).then((data) => createHash("sha256").update(data).digest("hex"));
}

async function writeJsonAtomically(file, value) {
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

function insideProject(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath)) throw new Error(`非法项目路径: ${relativePath}`);
  const resolved = path.resolve(projectRoot, relativePath);
  if (!resolved.startsWith(`${projectRoot}${path.sep}`)) throw new Error(`路径越出项目目录: ${relativePath}`);
  return resolved;
}

function coverDocument({ contract, definition, variant, profile }) {
  const portrait = definition.shape === "portrait";
  const classic = definition.shape === "classic";
  const tokenLeft = profile === "bilibili_profile_16_9" ? "55%" : profile === "xiaohongshu_feed_preview_3_4" ? "70%" : portrait ? "64%" : classic ? "58%" : "58%";
  const tokenTop = profile === "xiaohongshu_feed_preview_3_4" ? "40%" : portrait ? "31%" : classic ? "29%" : "26%";
  const portraitStageTop = profile === "xiaohongshu_feed_preview_3_4" ? "46%" : "43%";
  const titleLines = variant.layout.headlineLines.map((line, index) => (
    `<span class="title-line ${index === 0 ? "wordmark" : "support"}">${escapeHtml(line)}</span>`
  )).join("");
  const backgroundPosition = portrait || classic ? "right center" : "center center";
  const stageClass = portrait ? "stage portrait-stage" : "stage landscape-stage";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8" /><style>
* { box-sizing: border-box; }
html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }
body { background: #1b1f1e; color: #f2fbf6; font-family: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", Arial, sans-serif; letter-spacing: 0; }
.canvas { position: relative; width: 100vw; height: 100vh; overflow: hidden; background: #1b1f1e; }
.stage { position: absolute; inset: 0; z-index: 1; overflow: hidden; }
.stage img { width: 100%; height: 100%; display: block; object-fit: cover; object-position: ${backgroundPosition}; }
.landscape-stage::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(19,23,22,.92) 0%, rgba(19,23,22,.74) 34%, rgba(19,23,22,.16) 57%, rgba(19,23,22,.02) 78%); }
.landscape-stage::before { content: ""; position: absolute; inset: auto 0 0; height: 28%; z-index: 1; background: linear-gradient(180deg, transparent, rgba(0,0,0,.22)); }
.portrait-stage { top: ${portraitStageTop}; background: #101916; }
.portrait-stage img { object-position: right center; }
.portrait-stage::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(19,23,22,.85) 0%, rgba(19,23,22,.12) 28%, rgba(19,23,22,0) 55%), linear-gradient(90deg, rgba(19,23,22,.42), rgba(19,23,22,0) 72%); }
.brand { position: absolute; left: 5.6%; top: 6.6%; z-index: 5; display: flex; gap: 11px; align-items: center; color: #f2f8f4; font-size: clamp(17px, 1.35vw, 26px); font-weight: 760; }
.brand i { width: clamp(8px,.7vw,12px); height: clamp(8px,.7vw,12px); display: inline-block; border-radius: 999px; }
.brand i:nth-child(1) { background: #eb9aa8; }.brand i:nth-child(2) { background: #efc86b; }.brand i:nth-child(3) { background: #8edabb; }
.copy { position: absolute; left: 7%; top: 25%; z-index: 5; width: ${portrait ? "86%" : classic ? "50%" : "43%"}; }
.eyebrow { margin: 0 0 16px; color: #9ee0c3; font-size: clamp(16px, 1.1vw, 22px); font-weight: 760; }.eyebrow::before { content: ""; width: 38px; height: 2px; display: inline-block; margin: 0 14px 7px 0; background: #8edabb; }
h1 { margin: 0; font-weight: 860; line-height: 1.02; } .title-line { display: block; white-space: nowrap; }.wordmark { color: #effff8; font-family: Arial, sans-serif; font-size: clamp(65px, 6.45vw, 124px); text-shadow: 0 12px 30px rgba(64,220,179,.20); }.support { margin-top: 17px; color: #d5e0da; font-size: clamp(26px, 2.15vw, 42px); line-height: 1.16; font-weight: 720; }
.subtitle { margin: 16px 0 0; color: #d5e0da; font-size: clamp(20px, 1.65vw, 31px); line-height: 1.2; font-weight: 720; }
.token { position: absolute; z-index: 4; width: clamp(150px, 16.4vw, 310px); aspect-ratio: 1; left: ${tokenLeft}; top: ${tokenTop}; transform: translateX(-50%) rotate(-8deg); border: 2px solid rgba(226,248,239,.70); border-radius: 31%; background: linear-gradient(145deg, #d6ebe5 3%, #71827b 43%, #1a2824 67%, #81c2a5 105%); box-shadow: 0 25px 45px rgba(0,0,0,.40), inset 0 2px 2px rgba(255,255,255,.70), inset 0 -14px 18px rgba(4,12,10,.44); }
.token::before { content: ""; position: absolute; z-index: 0; inset: 11%; border: 2px solid rgba(236,252,245,.54); border-radius: 29%; box-shadow: inset 0 0 0 14px rgba(13,25,22,.35), 0 0 0 10px rgba(118,199,165,.12); }.token::after { content: ""; position: absolute; z-index: 0; inset: 26%; border-radius: 31%; background: radial-gradient(circle at 35% 28%,#fff 0 7%,#dce9e1 42%,#aec9ba 100%); box-shadow: inset 0 1px 2px rgba(255,255,255,.95), inset 0 -8px 14px rgba(24,53,43,.22); }
.token-wordmark { position: absolute; z-index: 2; left: 50%; top: 50%; display: grid; width: 60%; aspect-ratio: 1; place-items: center; padding: 7% 5%; border: 1px solid rgba(255,255,255,.58); border-radius: 29%; transform: translate(-50%, -50%) rotate(8deg); color: #14221d; background: radial-gradient(circle at 34% 26%, #ffffff, #e6f3eb 56%, #bdd8c8); box-shadow: inset 0 2px 3px rgba(255,255,255,.98), inset 0 -8px 14px rgba(31,65,49,.20), 0 3px 11px rgba(5,14,11,.18); font-family: Arial, sans-serif; font-size: clamp(13px, 1.12vw, 21px); font-weight: 830; letter-spacing: 0; line-height: 1; text-align: center; white-space: nowrap; }
body.portrait .brand { left: 7%; top: 5.5%; } body.portrait .copy { left: 7%; top: 12%; width: 86%; } body.portrait .wordmark { font-size: clamp(62px, 8.5vw, 91px); } body.portrait .support { margin-top: 14px; font-size: clamp(28px, 4vw, 43px); } body.portrait .subtitle { margin-top: 15px; font-size: clamp(22px, 3vw, 31px); }
</style></head><body class="${portrait ? "portrait" : "landscape"}"><main class="canvas"><section class="${stageClass}"><img src="${escapeHtml(pathToFileURL(conceptFile).href)}" alt="" /></section><div class="brand"><span><i></i><i></i><i></i></span><span>纯纯AI</span></div><section class="copy"><p class="eyebrow">产品介绍</p><h1>${titleLines}</h1><p class="subtitle">${escapeHtml(contract.subtitle)}</p></section><div class="token" aria-label="SuperToken"><span class="token-wordmark">SuperToken</span></div></main></body></html>`;
}

async function renderProfile(contract, profile) {
  const definition = COVER_PROFILES[profile];
  const variant = contract.platformVariants?.[profile];
  if (!definition?.variant || !variant) throw new Error(`缺少 ${profile} 的封面合同`);
  const output = insideProject(variant.output.file);
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "supertoken-cover-"));
  const stagedOutput = `${output}.${process.pid}.${Date.now()}.tmp.png`;
  try {
    await mkdir(path.dirname(output), { recursive: true });
    const htmlFile = path.join(temporaryDirectory, "cover.html");
    await writeFile(htmlFile, coverDocument({ contract, definition, variant, profile }));
    const result = spawnSync(chromePath, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
      "--force-device-scale-factor=1", "--run-all-compositor-stages-before-draw", "--virtual-time-budget=1200",
      `--window-size=${definition.width},${definition.height}`, `--screenshot=${stagedOutput}`, pathToFileURL(htmlFile).href
    ], { encoding: "utf8" });
    if (result.status !== 0) throw new Error(result.stderr || `Chrome 无法渲染 ${profile}`);
    await rename(stagedOutput, output);
  } finally {
    await rm(stagedOutput, { force: true });
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
  variant.qa = { sha256: await sha256(output), status: "pending_human_review" };
  return { profile, output: variant.output.file, sha256: variant.qa.sha256 };
}

if (!chromePath) throw new Error("找不到 Google Chrome 或 Chromium，无法渲染封面");
const requestedProfile = process.argv[2] || null;
const contract = JSON.parse(await readFile(contractPath, "utf8"));
const profiles = requestedProfile ? [requestedProfile] : PROFILE_ORDER;
for (const profile of profiles) {
  if (!PROFILE_ORDER.includes(profile)) throw new Error(`未知或未声明的 profile: ${profile}`);
  const rendered = await renderProfile(contract, profile);
  console.log(`${rendered.profile}: ${rendered.output} ${rendered.sha256}`);
}
await writeJsonAtomically(contractPath, contract);
for (const profile of profiles) {
  const checked = await checkCoverContract({ root: projectRoot, contractPath, profile });
  if (!checked.ok) throw new Error(`${profile} 合同检查失败: ${checked.message}`);
}
