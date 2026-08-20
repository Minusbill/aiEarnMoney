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

const baseByFamily = {
  landscape: "concept-chunchun-research-interface-16x9-image2-20260819.png",
  classic: "concept-chunchun-research-interface-4x3-safe-source-image2-20260819.png",
  portrait: "concept-chunchun-research-interface-3x4-safe-source-image2-20260819.png"
};

const profiles = {
  video: { family: "landscape", width: 1920, height: 1080, file: "cover-video-v2-1920x1080.png", photo: "right:5.4%;top:16%;width:29%;height:68%;", whale: "left:53.2%;top:62%;width:13%;height:18%;" },
  youtube_thumbnail_16_9: { family: "landscape", width: 1280, height: 720, file: "cover-youtube-thumbnail-v2-1280x720.png", photo: "right:5.1%;top:15%;width:29%;height:69%;", whale: "left:52.8%;top:63%;width:13%;height:18%;" },
  x_video_first_frame_16_9: { family: "landscape", width: 1920, height: 1080, file: "cover-x-first-frame-v2-1920x1080.png", photo: "right:4.9%;top:15%;width:29%;height:69%;", whale: "left:52.5%;top:63%;width:13%;height:18%;" },
  bilibili_profile_16_9: { family: "landscape", width: 1920, height: 1080, file: "cover-bilibili-profile-v2-1920x1080.png", photo: "right:5.8%;top:17%;width:28%;height:67%;", whale: "left:53.8%;top:62%;width:12.5%;height:17.5%;" },
  bilibili_home_4_3: { family: "classic", width: 1440, height: 1080, file: "cover-bilibili-home-v2-1440x1080.png", photo: "right:4.8%;top:19%;width:31%;height:66%;", whale: "left:54.7%;top:65%;width:14%;height:17%;" },
  douyin_horizontal_4_3: { family: "classic", width: 1440, height: 1080, file: "cover-douyin-horizontal-v2-1440x1080.png", photo: "right:5.3%;top:18%;width:31%;height:67%;", whale: "left:53.6%;top:66%;width:14%;height:17%;" },
  wechat_channels_share_4_3: { family: "classic", width: 1440, height: 1080, file: "cover-wechat-channels-share-v2-1440x1080.png", photo: "right:4.4%;top:20%;width:31%;height:65%;", whale: "left:55.3%;top:65%;width:13.5%;height:17%;" },
  douyin_vertical_3_4: { family: "portrait", width: 1080, height: 1440, file: "cover-douyin-vertical-v2-1080x1440.png", photo: "right:7%;top:32%;width:38%;height:42%;", whale: "left:63%;top:75%;width:25%;height:16%;" },
  wechat_channels_profile_3_4: { family: "portrait", width: 1080, height: 1440, file: "cover-wechat-channels-profile-v2-1080x1440.png", photo: "right:6%;top:33%;width:38%;height:41%;", whale: "left:62%;top:76%;width:25%;height:16%;" },
  xiaohongshu_feed_preview_3_4: { family: "portrait", width: 1080, height: 1440, file: "cover-xiaohongshu-feed-v2-1080x1440.png", photo: "right:7%;top:31%;width:38%;height:43%;", whale: "left:63%;top:75%;width:25%;height:16%;" }
};

function localUrl(file) {
  return pathToFileURL(file).href;
}

function escapeHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function documentFor(profile) {
  const base = localUrl(path.join(assetsDir, baseByFamily[profile.family]));
  const liang = localUrl(path.join(assetsDir, "liangwenfeng-blue-podium-ifeng-portrait.png"));
  const whale = localUrl(path.join(assetsDir, "deepseek-official-blue-whale-crop.png"));
  const portrait = profile.family === "portrait";
  const classic = profile.family === "classic";
  const subtitle = portrait || classic ? "" : '<p class="subtitle">从机器视觉，经量化交易，到基础模型研究</p>';
  const titleLines = profile.family === "landscape"
    ? ["梁文锋与DeepSeek：", "十六年的「深度求索」"]
    : ["梁文锋与DeepSeek", "十六年的「深度求索」"];
  const title = titleLines.map((line, index) => `<span class="line line-${index + 1}">${escapeHtml(line)}</span>`).join("");
  const baseFit = classic || portrait ? "contain" : "cover";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden}body{position:relative;background:#f4f0e7;color:#172333;font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;letter-spacing:0}.base{position:absolute;inset:0;width:100%;height:100%;object-fit:${baseFit};object-position:center;background:#f4f0e7}.wash{position:absolute;left:0;top:0;width:${portrait ? "0" : classic ? "64%" : "58%"};height:${portrait ? "0" : classic ? "48%" : "47%"};background:linear-gradient(90deg,rgba(249,247,240,.72),rgba(249,247,240,.38) 72%,rgba(249,247,240,0))}.portrait-wash{position:absolute;left:0;right:0;top:0;height:31%;background:linear-gradient(180deg,rgba(249,247,240,.98),rgba(249,247,240,.88) 76%,rgba(249,247,240,0))}.brand{position:absolute;left:${portrait ? "8%" : "6.5%"};top:${portrait ? "5.6%" : "8%"};z-index:5;display:flex;align-items:center;gap:12px;color:#4f6275;font-size:clamp(14px,1.25vw,23px);font-weight:700}.brand::before{content:"";width:clamp(27px,2.2vw,42px);height:3px;background:#4567ed}.copy{position:absolute;left:${portrait ? "8%" : classic ? "7%" : "6.5%"};top:${portrait ? "10.4%" : classic ? "16.8%" : "14.4%"};z-index:6;width:${portrait ? "84%" : classic ? "57%" : "53%"}}h1{margin:0;font-size:${portrait ? "clamp(49px,5.65vw,63px)" : classic ? "clamp(54px,5vw,68px)" : "clamp(54px,4.35vw,76px)"};line-height:1.12;font-weight:820}.line{display:block;white-space:nowrap}.line-1{color:#1a2a40}.line-1::first-letter{color:#1a2a40}.line-2{margin-top:.07em;color:#263d9f;text-decoration:underline;text-decoration-color:rgba(67,102,237,.19);text-decoration-thickness:.19em;text-underline-offset:-.08em}.subtitle{margin:clamp(13px,1.4vw,27px) 0 0;color:#536476;font-size:clamp(17px,1.65vw,29px);line-height:1.35;font-weight:600}.subtitle::before{content:"";display:inline-block;width:8px;height:8px;margin:0 12px 4px 0;border-radius:50%;background:#4567ed;box-shadow:0 0 0 7px rgba(69,103,237,.12)}.liang-halo{position:absolute;${profile.photo};z-index:2;background:radial-gradient(ellipse at 52% 34%,rgba(255,255,255,.88),rgba(192,213,247,.34) 52%,rgba(190,216,245,0) 76%);transform:scale(1.15)}.liang{position:absolute;${profile.photo};z-index:3;object-fit:cover;object-position:center 34%;clip-path:polygon(11% 0,100% 0,100% 94%,58% 100%,0 91%,0 6%);filter:saturate(.89) contrast(1.04) drop-shadow(0 20px 21px rgba(29,56,110,.22));mix-blend-mode:multiply}.person-line{position:absolute;right:${portrait ? "7%" : "5%"};top:${portrait ? "30.5%" : "14.8%"};z-index:4;width:${portrait ? "25%" : "18%"};height:3px;background:linear-gradient(90deg,#4567ed,rgba(69,103,237,0))}.whale-halo{position:absolute;${profile.whale};z-index:2;border-radius:50%;background:radial-gradient(circle,rgba(184,210,255,.53),rgba(184,210,255,0) 69%);transform:scale(1.2)}.whale{position:absolute;${profile.whale};z-index:4;object-fit:cover;mix-blend-mode:multiply;filter:saturate(.93) contrast(1.04) drop-shadow(0 11px 13px rgba(54,91,191,.16))}.whale-label{position:absolute;left:${portrait ? "64%" : classic ? "56%" : "54%"};top:${portrait ? "91%" : classic ? "82.5%" : "80.5%"};z-index:5;color:#4162ba;font:800 clamp(10px,.9vw,17px)/1 Arial,sans-serif;letter-spacing:0}.whale-label::before{content:"";display:inline-block;width:clamp(20px,2vw,36px);height:2px;margin:0 8px 4px 0;background:#4567ed}.source-note{position:absolute;right:5%;bottom:4.4%;z-index:5;color:#597087;font-size:clamp(9px,.7vw,13px);font-weight:600}.source-note::before{content:"";display:inline-block;width:clamp(20px,1.8vw,34px);height:1px;margin:0 8px 4px 0;background:#6d89bd}${portrait ? ".wash{display:none}.source-note{right:8%;bottom:3.2%}.whale-label{font-size:11px}.liang{mix-blend-mode:multiply}" : ""}</style></head>
<body><img class="base" src="${base}" alt=""><div class="wash"></div><div class="portrait-wash"></div><div class="liang-halo"></div><img class="liang" src="${liang}" alt=""><div class="person-line"></div><div class="whale-halo"></div><img class="whale" src="${whale}" alt=""><div class="brand">纯纯AI · 人物故事</div><main class="copy"><h1>${title}</h1>${subtitle}</main><div class="whale-label">DEEPSEEK</div><div class="source-note">公开人物照片 / 官网鲸鱼标识</div></body></html>`;
}

async function render(id, profile) {
  const output = path.join(assetsDir, profile.file);
  const tempHtml = path.join(projectRoot, ".tmp-cover-render.html");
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
