import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFile = promisify(execFileCallback);
const directory = path.dirname(fileURLToPath(import.meta.url));
const projectDirectory = path.dirname(directory);
const renderDirectory = path.join(projectDirectory, "build", "rendered");
const audioDirectory = path.join(directory, "audio", "openrouter-60s-zhixingnv2");
const outputDirectory = path.join(projectDirectory, "final", "openrouter-60s-zhixingnv2");
const clipDirectory = path.join(outputDirectory, "clips");
const manifest = JSON.parse(await readFile(path.join(directory, "narration-video-60s.json"), "utf8"));

async function run(command, args) {
  await execFile(command, args, { maxBuffer: 1024 * 1024 * 4 });
}

async function durationSeconds(file) {
  const { stdout } = await execFile("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    file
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

await mkdir(clipDirectory, { recursive: true });

const timeline = [];
for (const block of manifest.blocks) {
  const audio = path.join(audioDirectory, `block-${block.id}.mp3`);
  const image = path.join(renderDirectory, `slide-${String(block.slide).padStart(2, "0")}.png`);
  const duration = await durationSeconds(audio);
  const clip = path.join(clipDirectory, `block-${block.id}.mp4`);
  const fadeLength = Math.min(0.35, duration / 3);
  const fadeOutAt = Math.max(0, duration - fadeLength).toFixed(3);

  await run("ffmpeg", [
    "-y", "-loop", "1", "-i", image,
    "-t", duration.toFixed(3),
    "-vf", `scale=1920:1080:flags=lanczos,setsar=1,fade=t=in:st=0:d=${fadeLength.toFixed(3)},fade=t=out:st=${fadeOutAt}:d=${fadeLength.toFixed(3)},format=yuv420p`,
    "-r", "30", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", clip
  ]);
  timeline.push({ ...block, audio, image, clip, durationSec: duration });
}

const videoList = timeline.map(({ clip }) => `file '${clip.replace(/'/g, "'\\\\''")}'`).join("\n") + "\n";
const audioList = timeline.map(({ audio }) => `file '${audio.replace(/'/g, "'\\\\''")}'`).join("\n") + "\n";
await writeFile(path.join(outputDirectory, "video-list.txt"), videoList);
await writeFile(path.join(outputDirectory, "audio-list.txt"), audioList);

const narration = path.join(outputDirectory, "narration.m4a");
const silentVideo = path.join(outputDirectory, "slides.mp4");
const finalVideo = path.join(outputDirectory, "openrouter-60s-zhixingnv2.mp4");
await run("ffmpeg", [
  "-y", "-f", "concat", "-safe", "0", "-i", path.join(outputDirectory, "audio-list.txt"),
  "-c:a", "aac", "-b:a", "192k", narration
]);
await run("ffmpeg", [
  "-y", "-f", "concat", "-safe", "0", "-i", path.join(outputDirectory, "video-list.txt"),
  "-c:v", "copy", silentVideo
]);
await run("ffmpeg", [
  "-y", "-i", silentVideo, "-i", narration,
  "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "copy", "-shortest", "-movflags", "+faststart", finalVideo
]);

let cursor = 0;
const subtitles = timeline.map((block, index) => {
  const start = cursor;
  cursor += block.durationSec;
  return `${index + 1}\n${srtTimestamp(start)} --> ${srtTimestamp(cursor)}\n${block.text}\n`;
}).join("\n");
await writeFile(path.join(outputDirectory, "openrouter-60s-zhixingnv2.srt"), subtitles);
await writeFile(path.join(outputDirectory, "video-timing.json"), `${JSON.stringify({
  title: manifest.title,
  targetDurationSec: manifest.targetDurationSec,
  actualDurationSec: cursor,
  aspectRatio: manifest.aspectRatio,
  audio: manifest.audio,
  blocks: timeline.map(({ id, slide, text, sourceStatus, durationSec }) => ({ id, slide, text, sourceStatus, durationSec }))
}, null, 2)}\n`);

console.log(JSON.stringify({ finalVideo, durationSec: cursor, blocks: timeline.length }));
