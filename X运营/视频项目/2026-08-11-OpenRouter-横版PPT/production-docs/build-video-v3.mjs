import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFile = promisify(execFileCallback);
const directory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.dirname(directory);
const renderDirectory = path.join(projectDirectory, "build", "rendered");
const edition = String(process.argv[2] || "v3").trim().toLowerCase();
const build = {
  v3: {
    manifestFile: "narration-video-60s-v3.json",
    outputSlug: "openrouter-60s-zhixingnv2-v3",
    finalFile: "openrouter-60s-zhixingnv2-v3.mp4",
    subtitleFile: "openrouter-60s-zhixingnv2-v3.srt",
    transitionSeconds: 0.46,
    cover: null
  },
  v4: {
    manifestFile: "narration-video-60s-v4.json",
    outputSlug: "openrouter-60s-vivi2-v4",
    finalFile: "openrouter-60s-vivi2-v4.mp4",
    subtitleFile: "openrouter-60s-vivi2-v4.srt",
    transitionSeconds: 0.48,
    cover: {
      file: path.join(projectDirectory, "build", "00-openrouter-official-home-hero.png"),
      totalDurationSec: 2.64,
      source: "https://openrouter.ai/",
      label: "OpenRouter 官方首页 Hero"
    }
  }
}[edition];
if (!build) throw new Error(`Unsupported edition: ${edition}`);
const outputDirectory = path.join(projectDirectory, "final", build.outputSlug);
const clipDirectory = path.join(outputDirectory, "clips");
const frameDirectory = path.join(outputDirectory, "transition-frames");
const manifest = JSON.parse(await readFile(path.join(directory, build.manifestFile), "utf8"));
const transitionSeconds = build.transitionSeconds;
const frameRate = 30;

function run(command, args) {
  return execFile(command, args, { maxBuffer: 1024 * 1024 * 8 });
}

async function durationSeconds(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file
  ]);
  const duration = Number.parseFloat(String(stdout).trim());
  if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid duration: ${file}`);
  return duration;
}

function srtTimestamp(seconds) {
  const milliseconds = Math.round(seconds * 1000);
  const hours = Math.floor(milliseconds / 3600000);
  const minutes = Math.floor((milliseconds % 3600000) / 60000);
  const secs = Math.floor((milliseconds % 60000) / 1000);
  const millis = milliseconds % 1000;
  return [hours, minutes, secs].map((value) => String(value).padStart(2, "0")).join(":")
    + `,${String(millis).padStart(3, "0")}`;
}

async function createImageClip({ image, clip, durationSec, zoomLimit = "1.012" }) {
  await run("ffmpeg", [
    "-y", "-loop", "1", "-i", image,
    "-t", durationSec.toFixed(3),
    "-vf", `scale=2000:1125:flags=lanczos,zoompan=z='min(zoom+0.000045,${zoomLimit})':d=1:s=1920x1080:fps=30,format=yuv420p`,
    "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", clip
  ]);
}

async function createSlideClip(block) {
  const image = path.join(renderDirectory, `slide-${String(block.slide).padStart(2, "0")}.png`);
  const clip = path.join(clipDirectory, `block-${block.id}.mp4`);
  block.image = image;
  block.clip = clip;
  await createImageClip({ image, clip, durationSec: block.durationSec });
}

async function extractTransitionFrames(current, next) {
  const oldFrame = path.join(frameDirectory, `out-${current.id}.png`);
  const newFrame = path.join(frameDirectory, `in-${next.id}.png`);
  await run("ffmpeg", [
    "-y", "-sseof", "-0.034", "-i", current.clip, "-frames:v", "1", oldFrame
  ]);
  await run("ffmpeg", [
    "-y", "-ss", "0", "-i", next.clip, "-frames:v", "1", newFrame
  ]);
  return { oldFrame, newFrame };
}

async function createGuidedTransition(current, next) {
  const transition = path.join(clipDirectory, `transition-${current.id}-${next.id}.mp4`);
  const { oldFrame, newFrame } = await extractTransitionFrames(current, next);
  const ease = `1920*(0.5+0.5*cos(PI*t/${transitionSeconds}))`;
  await run("ffmpeg", [
    "-y", "-loop", "1", "-i", oldFrame,
    "-loop", "1", "-i", newFrame,
    "-f", "lavfi", "-i", `color=c=0xb8f52d:s=26x1080:r=${frameRate}:d=${transitionSeconds}`,
    "-t", transitionSeconds.toFixed(3),
    "-filter_complex",
    `[0:v]scale=1920:1080:flags=lanczos,setsar=1[old];[1:v]scale=1920:1080:flags=lanczos,setsar=1[next];[old][next]overlay=x='${ease}':y=0:shortest=1[swipe];[swipe][2:v]overlay=x='${ease}-26':y=0:shortest=1,format=yuv420p`,
    "-an", "-r", String(frameRate), "-c:v", "libx264", "-preset", "medium", "-crf", "18", transition
  ]);
  return transition;
}

process.chdir("/Users/bill/mygit/memesearch");
const { streamTts } = await import("/Users/bill/mygit/memesearch/server/services/ttsProviderService.js");

await mkdir(clipDirectory, { recursive: true });
await mkdir(frameDirectory, { recursive: true });
const narration = path.join(outputDirectory, "narration.mp3");
let ttsResult = null;
try {
  const existing = await stat(narration);
  if (existing.size === 0) throw new Error("empty narration");
} catch {
  ttsResult = await streamTts({
    userId: "video-narration",
    text: manifest.fullText,
    surface: "video-narration",
    intent: "technical_explainer",
    voice: manifest.audio.voice,
    characterId: "openrouter-video-narration",
    speedRatio: manifest.audio.speedRatio
  });
  await writeFile(narration, ttsResult.audioBuffer);
}

const audioDuration = await durationSeconds(narration);
const totalWeight = manifest.blocks.reduce((sum, block) => sum + block.weight, 0);
const timeline = manifest.blocks.map((block) => ({
  ...block,
  durationSec: audioDuration * block.weight / totalWeight
}));
if (timeline.some((block, index) => index < timeline.length - 1 && block.durationSec <= transitionSeconds)) {
  throw new Error("A page is too short for the configured transition.");
}

for (const block of timeline) await createSlideClip(block);
let cover = null;
if (build.cover) {
  const clip = path.join(clipDirectory, "official-cover.mp4");
  cover = { ...build.cover, clip };
  await createImageClip({ image: cover.file, clip, durationSec: cover.totalDurationSec - transitionSeconds, zoomLimit: "1.008" });
}
const transitions = [];
for (let index = 0; index < timeline.length - 1; index += 1) {
  transitions.push(await createGuidedTransition(timeline[index], timeline[index + 1]));
}
const coverTransition = cover ? await createGuidedTransition(cover, timeline[0]) : null;

const assets = [];
if (cover) {
  assets.push({ file: cover.clip, durationSec: cover.totalDurationSec - transitionSeconds });
  assets.push({ file: coverTransition, durationSec: transitionSeconds });
}
for (let index = 0; index < timeline.length; index += 1) {
  const block = timeline[index];
  const coverDuration = index === 0 && cover ? cover.totalDurationSec : 0;
  assets.push({ file: block.clip, durationSec: block.durationSec - coverDuration - (index < timeline.length - 1 ? transitionSeconds : 0) });
  if (index < transitions.length) assets.push({ file: transitions[index], durationSec: transitionSeconds });
}
const videoInputs = assets.flatMap((asset) => ["-i", asset.file]);
const trimmed = assets.map((asset, index) => `[${index}:v]trim=duration=${asset.durationSec.toFixed(3)},setpts=PTS-STARTPTS[v${index}]`);
const concatInputs = assets.map((_, index) => `[v${index}]`).join("");
const videoOnly = path.join(outputDirectory, "slides-guided-swipe.mp4");
await run("ffmpeg", [
  "-y", ...videoInputs,
  "-filter_complex", `${trimmed.join(";")};${concatInputs}concat=n=${assets.length}:v=1:a=0,format=yuv420p[v]`,
  "-map", "[v]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", videoOnly
]);

const finalVideo = path.join(outputDirectory, build.finalFile);
await run("ffmpeg", [
  "-y", "-i", videoOnly, "-i", narration,
  "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", finalVideo
]);

let cursor = 0;
const subtitles = timeline.map((block, index) => {
  const start = cursor;
  cursor += block.durationSec;
  return `${index + 1}\n${srtTimestamp(start)} --> ${srtTimestamp(cursor)}\n${block.text}\n`;
}).join("\n");
await writeFile(path.join(outputDirectory, build.subtitleFile), subtitles);
await writeFile(path.join(outputDirectory, "video-timing.json"), `${JSON.stringify({
  title: manifest.title,
  actualDurationSec: audioDuration,
  aspectRatio: manifest.aspectRatio,
  transition: {
    type: "guided_lime_swipe",
    durationSec: transitionSeconds,
    purpose: "章节切换。使用不透明定向滑入，避免文字页在半透明过渡中叠字。"
  },
  cover: cover ? { source: cover.source, label: cover.label, totalDurationSec: cover.totalDurationSec } : null,
  audio: { ...manifest.audio, voiceLabel: ttsResult?.voice?.label || "知性女声 2.0" },
  blocks: timeline.map(({ id, slide, text, sourceStatus, durationSec }) => ({ id, slide, text, sourceStatus, durationSec }))
}, null, 2)}\n`);

console.log(JSON.stringify({
  finalVideo,
  durationSec: audioDuration,
  voice: ttsResult?.voice?.label || "知性女声 2.0",
  chars: ttsResult?.textStats?.ttsChars || manifest.fullText.length
}));
