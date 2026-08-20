#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const renderer = path.join(moduleDir, "render-video.mjs");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-cut-timeline-"));

async function command(commandName, args, options = {}) {
  return execFile(commandName, args, { maxBuffer: 1024 * 1024 * 16, ...options });
}

async function makeColorClip(name, color) {
  const file = path.join(root, "assets", `${name}.mp4`);
  await mkdir(path.dirname(file), { recursive: true });
  await command("ffmpeg", [
    "-y", "-f", "lavfi", "-i", `color=c=${color}:s=1920x1080:r=30:d=1`,
    "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", file
  ]);
}

async function centerRgb(video, second) {
  const { stdout } = await command("ffmpeg", [
    "-v", "error", "-ss", second.toFixed(3), "-i", video,
    "-frames:v", "1", "-vf", "crop=2:2:959:539,format=rgb24", "-f", "rawvideo", "pipe:1"
  ], { encoding: null });
  const samples = Buffer.from(stdout);
  assert.equal(samples.length, 12, `无法读取 ${second}s 的中心像素`);
  return [0, 1, 2].map((channel) => Math.round((samples[channel] + samples[channel + 3] + samples[channel + 6] + samples[channel + 9]) / 4));
}

async function centerRgbFrame(video, frame) {
  const { stdout } = await command("ffmpeg", [
    "-v", "error", "-i", video,
    "-vf", `select='eq(n,${frame})',crop=2:2:959:539,format=rgb24`, "-vsync", "0", "-frames:v", "1", "-f", "rawvideo", "pipe:1"
  ], { encoding: null });
  const samples = Buffer.from(stdout);
  assert.equal(samples.length, 12, `无法读取第 ${frame} 帧的中心像素`);
  return [0, 1, 2].map((channel) => Math.round((samples[channel] + samples[channel + 3] + samples[channel + 6] + samples[channel + 9]) / 4));
}

function expectDominant(rgb, channel, label) {
  const primary = rgb[channel];
  const others = rgb.filter((_, index) => index !== channel);
  assert.ok(primary > 120 && primary > others[0] + 70 && primary > others[1] + 70, `${label} 画面颜色顺序错位: ${rgb.join(",")}`);
}

try {
  await Promise.all([
    makeColorClip("red", "red"),
    makeColorClip("green", "green"),
    makeColorClip("blue", "blue")
  ]);
  const audio = path.join(root, "audio", "pilot.mp3");
  await mkdir(path.dirname(audio), { recursive: true });
  await command("ffmpeg", [
    "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "15.1", "-c:a", "libmp3lame", audio
  ]);
  const timeline = {
    title: "cut concat regression fixture",
    audioFile: "audio/pilot.mp3",
    width: 1920,
    height: 1080,
    fps: 30,
    transition: { type: "cut", durationSec: 0 },
    beats: [
      { id: "red", startSec: 0, endSec: 5.05, visual: { kind: "video", src: "assets/red.mp4", tailHoldSec: 4.05, fit: "cover" } },
      { id: "green", startSec: 5.05, endSec: 10, visual: { kind: "video", src: "assets/green.mp4", tailHoldSec: 3.95, fit: "cover" } },
      { id: "blue", startSec: 10, endSec: 15.1, visual: { kind: "video", src: "assets/blue.mp4", tailHoldSec: 4.1, fit: "cover" } }
    ]
  };
  const timelineFile = path.join(root, "production-docs", "pilot", "timeline.json");
  await mkdir(path.dirname(timelineFile), { recursive: true });
  await writeFile(timelineFile, `${JSON.stringify(timeline, null, 2)}\n`);

  const output = path.join(root, "final", "pilot", "timeline.mp4");
  await command(process.execPath, [renderer, "pilot", root, "--output", "final/pilot/timeline.mp4"]);
  expectDominant(await centerRgb(output, 2.5), 0, "第一镜");
  expectDominant(await centerRgb(output, 7.5), 1, "第二镜");
  expectDominant(await centerRgb(output, 12.5), 2, "第三镜");
  expectDominant(await centerRgbFrame(output, 151), 0, "非整帧边界前一帧");
  expectDominant(await centerRgbFrame(output, 152), 1, "非整帧边界后第一帧");
  console.log("PASS: cut rendering preserves declared clip order and moves a non-frame-aligned boundary on the first renderable frame");
} finally {
  await rm(root, { recursive: true, force: true });
}
