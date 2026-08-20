import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFile = promisify(execFileCallback);
const directory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.dirname(directory);
const renderDirectory = path.join(projectDirectory, "build", "rendered");
const outputDirectory = path.join(projectDirectory, "final", "openrouter-60s-zhixingnv2-v2");
const clipDirectory = path.join(outputDirectory, "clips");
const manifest = JSON.parse(await readFile(path.join(directory, "narration-video-60s-v2.json"), "utf8"));

function run(command, args) {
  return execFile(command, args, { maxBuffer: 1024 * 1024 * 4 });
}

async function durationSeconds(file) {
  const { stdout } = await run("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file
  ]);
  const duration = Number.parseFloat(String(stdout).trim());
  if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Invalid audio duration: ${file}`);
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

process.chdir("/Users/bill/mygit/memesearch");
const { streamTts } = await import("/Users/bill/mygit/memesearch/server/services/ttsProviderService.js");

await mkdir(clipDirectory, { recursive: true });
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
const transitionSeconds = 0.5;
const timeline = manifest.blocks.map((block, index) => ({
  ...block,
  durationSec: audioDuration * block.weight / totalWeight,
  visualDurationSec: audioDuration * block.weight / totalWeight + (index < manifest.blocks.length - 1 ? transitionSeconds : 0)
}));

for (const block of timeline) {
  const image = path.join(renderDirectory, `slide-${String(block.slide).padStart(2, "0")}.png`);
  const clip = path.join(clipDirectory, `block-${block.id}.mp4`);
  block.image = image;
  block.clip = clip;
  await run("ffmpeg", [
    "-y", "-loop", "1", "-i", image,
    "-t", block.visualDurationSec.toFixed(3),
    "-vf", "scale=2000:1125:flags=lanczos,zoompan=z='min(zoom+0.00005,1.015)':d=1:s=1920x1080:fps=30,format=yuv420p",
    "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", clip
  ]);
}

const videoInputs = timeline.flatMap((block) => ["-i", block.clip]);
let accumulatedDuration = timeline[0].durationSec;
let filter = "[0:v]";
const filters = [];
for (let index = 1; index < timeline.length; index += 1) {
  const output = `v${index}`;
  filters.push(`${filter}[${index}:v]xfade=transition=smoothleft:duration=${transitionSeconds}:offset=${accumulatedDuration.toFixed(3)}[${output}]`);
  filter = `[${output}]`;
  accumulatedDuration += timeline[index].durationSec;
}

const videoOnly = path.join(outputDirectory, "slides-smooth.mp4");
await run("ffmpeg", [
  "-y", ...videoInputs,
  "-filter_complex", filters.join(";"),
  "-map", filter,
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", videoOnly
]);

const finalVideo = path.join(outputDirectory, "openrouter-60s-zhixingnv2-v2.mp4");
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
await writeFile(path.join(outputDirectory, "openrouter-60s-zhixingnv2-v2.srt"), subtitles);
await writeFile(path.join(outputDirectory, "video-timing.json"), `${JSON.stringify({
  title: manifest.title,
  actualDurationSec: audioDuration,
  aspectRatio: manifest.aspectRatio,
  audio: { ...manifest.audio, voiceLabel: ttsResult?.voice?.label || "知性女声 2.0" },
  blocks: timeline.map(({ id, slide, text, sourceStatus, durationSec }) => ({ id, slide, text, sourceStatus, durationSec }))
}, null, 2)}\n`);

console.log(JSON.stringify({
  finalVideo,
  durationSec: audioDuration,
  voice: ttsResult?.voice?.label || "知性女声 2.0",
  chars: ttsResult?.textStats?.ttsChars || manifest.fullText.length
}));
