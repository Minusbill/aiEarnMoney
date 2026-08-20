#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(projectRoot, "assets");
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const profiles = {
  video: {
    family: "landscape", width: 1920, height: 1080, file: "cover-video-v4-1920x1080.png",
    photo: "right:0;top:0;width:72%;height:100%;", host: "left:33%;bottom:5%;height:37%;",
    whale: "right:8%;bottom:8%;width:11%;height:13%;"
  },
  youtube_thumbnail_16_9: {
    family: "landscape", width: 1280, height: 720, file: "cover-youtube-thumbnail-v4-1280x720.png",
    photo: "right:0;top:0;width:72%;height:100%;", host: "left:33%;bottom:5%;height:37%;",
    whale: "right:8%;bottom:8%;width:11%;height:13%;"
  },
  x_video_first_frame_16_9: {
    family: "landscape", width: 1920, height: 1080, file: "cover-x-first-frame-v4-1920x1080.png",
    photo: "right:0;top:0;width:72%;height:100%;", host: "left:33%;bottom:5%;height:37%;",
    whale: "right:8%;bottom:8%;width:11%;height:13%;"
  },
  bilibili_profile_16_9: {
    family: "landscape", width: 1920, height: 1080, file: "cover-bilibili-profile-v4-1920x1080.png",
    photo: "right:0;top:0;width:72%;height:100%;", host: "left:33%;bottom:5%;height:37%;",
    whale: "right:8%;bottom:8%;width:11%;height:13%;"
  },
  bilibili_home_4_3: {
    family: "classic", width: 1440, height: 1080, file: "cover-bilibili-home-v4-1440x1080.png",
    photo: "right:0;top:0;width:74%;height:100%;", host: "left:30%;bottom:6%;height:31%;",
    whale: "right:7%;bottom:7%;width:13%;height:13%;"
  },
  douyin_horizontal_4_3: {
    family: "classic", width: 1440, height: 1080, file: "cover-douyin-horizontal-v4-1440x1080.png",
    photo: "right:0;top:0;width:74%;height:100%;", host: "left:30%;bottom:6%;height:31%;",
    whale: "right:7%;bottom:7%;width:13%;height:13%;"
  },
  wechat_channels_share_4_3: {
    family: "classic", width: 1440, height: 1080, file: "cover-wechat-channels-share-v4-1440x1080.png",
    photo: "right:0;top:0;width:74%;height:100%;", host: "left:30%;bottom:6%;height:31%;",
    whale: "right:7%;bottom:7%;width:13%;height:13%;"
  },
  douyin_vertical_3_4: {
    family: "portrait", width: 1080, height: 1440, file: "cover-douyin-vertical-v4-1080x1440.png",
    photo: "right:0;top:27%;width:100%;height:73%;", host: "left:8%;bottom:8%;height:25%;",
    whale: "right:7%;bottom:8%;width:22%;height:11%;"
  },
  wechat_channels_profile_3_4: {
    family: "portrait", width: 1080, height: 1440, file: "cover-wechat-channels-profile-v4-1080x1440.png",
    photo: "right:0;top:27%;width:100%;height:73%;", host: "left:8%;bottom:8%;height:25%;",
    whale: "right:7%;bottom:8%;width:22%;height:11%;"
  },
  xiaohongshu_feed_preview_3_4: {
    family: "portrait", width: 1080, height: 1440, file: "cover-xiaohongshu-feed-v4-1080x1440.png",
    photo: "right:0;top:27%;width:100%;height:73%;", host: "left:8%;bottom:8%;height:25%;",
    whale: "right:7%;bottom:8%;width:22%;height:11%;"
  }
};

function localUrl(file) {
  return pathToFileURL(file).href;
}

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function documentFor(profile) {
  const liang = localUrl(path.join(assetsDir, "liangwenfeng-blue-podium-ifeng-source.png"));
  const whale = localUrl(path.join(assetsDir, "deepseek-official-blue-whale-crop.png"));
  const host = localUrl(path.join(assetsDir, "chunchun-presenter-cutout-facing-right.png"));
  const portrait = profile.family === "portrait";
  const classic = profile.family === "classic";
  const titleLines = profile.family === "landscape"
    ? ["梁文锋与DeepSeek：", "十六年的「深度求索」"]
    : ["梁文锋与DeepSeek", "十六年的「深度求索」"];
  const title = titleLines.map((line, index) => `<span class="line line-${index + 1}">${escapeHtml(line)}</span>`).join("");
  const subtitle = portrait || classic ? "" : '<p class="subtitle">从机器视觉，经量化交易，到基础模型研究</p>';
  const pathMarkup = portrait
    ? '<path d="M 15 80 C 36 76, 47 70, 63 64 S 79 61, 89 68"/><circle cx="47" cy="70" r="1.8"/><circle cx="76" cy="62" r="1.8"/>'
    : '<path d="M 31 81 C 43 73, 50 80, 61 70 S 77 65, 88 74"/><circle cx="50" cy="80" r="1.8"/><circle cx="74" cy="66" r="1.8"/>';
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}body{position:relative;background:#f5f2ea;color:#18263b;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:0}.paper{position:absolute;inset:0;background:linear-gradient(104deg,#f7f4ed 0%,#f4f1e9 57%,#e7f0f7 100%)}.grain{position:absolute;inset:0;opacity:.14;background-image:radial-gradient(rgba(45,68,94,.26) .6px,transparent .7px);background-size:7px 7px;mix-blend-mode:multiply}.stage-wash{position:absolute;right:-5%;top:8%;z-index:2;width:53%;height:86%;background:radial-gradient(ellipse at 53% 43%,rgba(255,255,255,.54) 0%,rgba(219,231,246,.21) 48%,rgba(219,231,246,0) 75%)}.route{position:absolute;inset:0;width:100%;height:100%;z-index:3;overflow:visible}.route path{fill:none;stroke:#779ddd;stroke-width:.28;stroke-linecap:round;stroke-dasharray:1.1 1.25;opacity:.66}.route circle{fill:#4567ed;stroke:#fff;stroke-width:.65}.photo-aura{display:none}.liang{position:absolute;${profile.photo};z-index:1;object-fit:cover;object-position:right center;mix-blend-mode:normal;filter:saturate(.83) contrast(.94) brightness(1.07);clip-path:none;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.13) 18%,#000 55%,#000 100%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.13) 18%,#000 55%,#000 100%)}.host{position:absolute;${profile.host};z-index:5;width:auto;filter:drop-shadow(0 13px 12px rgba(51,61,76,.15))}.host-glow{position:absolute;${profile.host};z-index:4;width:calc(${portrait ? "25%" : classic ? "24%" : "28%"});height:17%;bottom:${portrait ? "7%" : "3%"};border-radius:50%;background:radial-gradient(ellipse,rgba(255,255,255,.92),rgba(255,255,255,0) 70%);transform:translate(-10%,24%)}.whale-ring{position:absolute;${profile.whale};z-index:4;border-radius:50%;background:radial-gradient(circle,rgba(184,210,255,.68),rgba(184,210,255,.08) 53%,rgba(184,210,255,0) 70%);transform:scale(1.45)}.whale{position:absolute;${profile.whale};z-index:5;object-fit:contain;mix-blend-mode:multiply;filter:saturate(.94) drop-shadow(0 8px 8px rgba(43,76,166,.12));clip-path:ellipse(47% 49% at 50% 50%)}.brand{position:absolute;left:${portrait ? "8%" : classic ? "7%" : "6.5%"};top:${portrait ? "5.5%" : classic ? "8%" : "8%"};z-index:7;display:flex;align-items:center;gap:12px;color:#53677e;font-size:clamp(14px,1.25vw,23px);font-weight:750}.brand::before{content:"";width:clamp(28px,2.3vw,44px);height:3px;background:#4567ed}.copy{position:absolute;left:${portrait ? "8%" : classic ? "7%" : "6.5%"};top:${portrait ? "11%" : classic ? "16.7%" : "14.3%"};z-index:7;width:${portrait ? "84%" : classic ? "57%" : "54%"}}h1{margin:0;font-size:${portrait ? "clamp(48px,5.55vw,62px)" : classic ? "clamp(54px,5vw,68px)" : "clamp(54px,4.35vw,76px)"};line-height:1.11;font-weight:820}.line{display:block;white-space:nowrap}.line-1{color:#192940}.line-2{margin-top:.08em;color:#2946a7;text-decoration:underline;text-decoration-color:rgba(69,103,237,.16);text-decoration-thickness:.18em;text-underline-offset:-.08em}.subtitle{margin:clamp(14px,1.35vw,25px) 0 0;color:#56697d;font-size:clamp(17px,1.6vw,28px);line-height:1.38;font-weight:600}.subtitle::before{content:"";display:inline-block;width:8px;height:8px;margin:0 12px 4px 0;border-radius:50%;background:#4567ed}.person-tag{display:none}.whale-label{position:absolute;right:${portrait ? "8%" : "7%"};bottom:${portrait ? "5.5%" : "4.2%"};z-index:6;color:#4162ba;font:800 clamp(10px,.88vw,16px)/1 Arial,sans-serif}.source-note{position:absolute;left:${portrait ? "8%" : "6.5%"};bottom:3.5%;z-index:7;color:#6a7b8e;font-size:clamp(9px,.64vw,13px);font-weight:600}.source-note::before{content:"";display:inline-block;width:clamp(19px,1.7vw,33px);height:1px;margin:0 8px 4px 0;background:#7d99c2}${portrait ? ".stage-wash{right:-24%;top:24%;width:125%;height:61%}.liang{object-position:72% center;-webkit-mask-image:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.15) 18%,#000 48%,#000 100%);mask-image:linear-gradient(180deg,transparent 0%,rgba(0,0,0,.15) 18%,#000 48%,#000 100%)}.host-glow{display:none}.source-note{bottom:3.4%}" : ""}</style></head>
<body><div class="paper"></div><div class="grain"></div><div class="stage-wash"></div><svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pathMarkup}</svg><div class="photo-aura"></div><img class="liang" src="${liang}" alt=""><div class="host-glow"></div><img class="host" src="${host}" alt=""><div class="whale-ring"></div><img class="whale" src="${whale}" alt=""><div class="brand">纯纯AI · 人物故事</div><main class="copy"><h1>${title}</h1>${subtitle}</main><div class="person-tag">梁文锋</div><div class="whale-label">DEEPSEEK</div><div class="source-note">公开人物照片 / 官网蓝色鲸鱼标识</div></body></html>`;
}

async function render(id, profile) {
  const output = path.join(assetsDir, profile.file);
  const tempHtml = path.join(projectRoot, `.tmp-cover-${id}.html`);
  const tempPng = `${output}.tmp.png`;
  await writeFile(tempHtml, documentFor(profile));
  try {
    const result = spawnSync(chrome, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", `--window-size=${profile.width},${profile.height}`, `--screenshot=${tempPng}`, pathToFileURL(tempHtml).href], { encoding: "utf8" });
    if (result.status !== 0) throw new Error(result.stderr || `Chrome 渲染失败: ${id}`);
    await rm(output, { force: true });
    await writeFile(output, await readFile(tempPng));
  } finally {
    await rm(tempHtml, { force: true });
    await rm(tempPng, { force: true });
  }
  return createHash("sha256").update(await readFile(output)).digest("hex");
}

if (!existsSync(chrome)) throw new Error("未找到 Chrome，无法渲染封面。");
await mkdir(assetsDir, { recursive: true });
const requested = process.argv.slice(2);
const ids = requested.length ? requested : Object.keys(profiles);
for (const id of ids) {
  if (!profiles[id]) throw new Error(`未知封面 profile: ${id}`);
  console.log(`${id} ${profiles[id].width}x${profiles[id].height} ${await render(id, profiles[id])}`);
}
