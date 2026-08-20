#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const renderer = path.join(moduleDir, "render-video.mjs");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-caption-render-"));

async function command(commandName, args) {
  return execFile(commandName, args, { maxBuffer: 1024 * 1024 * 16 });
}

async function makeColorClip(name, color) {
  const file = path.join(root, "assets", `${name}.mp4`);
  await mkdir(path.dirname(file), { recursive: true });
  await command("ffmpeg", [
    "-y", "-f", "lavfi", "-i", `color=c=${color}:s=1920x1080:r=30:d=1`,
    "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", file
  ]);
}

try {
  await Promise.all([makeColorClip("black", "black"), makeColorClip("blue", "blue"), makeColorClip("red", "red")]);
  const audio = path.join(root, "audio", "pilot.mp3");
  await mkdir(path.dirname(audio), { recursive: true });
  await command("ffmpeg", [
    "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "15", "-c:a", "libmp3lame", audio
  ]);

  const timeline = {
    title: "caption placement regression fixture",
    audioFile: "audio/pilot.mp3",
    width: 1920,
    height: 1080,
    fps: 30,
    captionMapFile: "production-docs/pilot/captions.json",
    transition: { type: "cut", durationSec: 0 },
    beats: [
      {
        id: "opening",
        startSec: 0,
        endSec: 5,
        caption: "第一句保留句号。",
        captionLines: ["第一句保留句号"],
        captionStyle: "outline",
        captionTop: 140,
        captionPointSize: 56,
        sourceTextExclusionZones: [{ x: 0, y: 0.66, width: 1, height: 0.34 }],
        visual: { kind: "video", src: "assets/black.mp4", tailHoldSec: 4, fit: "cover" }
      },
      {
        id: "middle",
        startSec: 5,
        endSec: 10,
        caption: "第二句保持原文？",
        captionLines: ["第二句保持原文"],
        captionStyle: "outline",
        captionTop: 140,
        captionCenterX: 1200,
        captionPointSize: 56,
        sourceTextExclusionZones: [{ x: 0, y: 0.66, width: 1, height: 0.34 }],
        visual: { kind: "video", src: "assets/blue.mp4", tailHoldSec: 4, fit: "cover" }
      },
      {
        id: "ending",
        startSec: 10,
        endSec: 15,
        caption: "第三句分为两行。",
        captionLines: ["第三句分为", "两行"],
        captionStyle: "outline",
        captionTop: 140,
        captionPointSize: 56,
        sourceTextExclusionZones: [{ x: 0, y: 0.66, width: 1, height: 0.34 }],
        visual: { kind: "video", src: "assets/red.mp4", tailHoldSec: 4, fit: "cover" }
      }
    ]
  };
  const timelineFile = path.join(root, "production-docs", "pilot", "timeline.json");
  await mkdir(path.dirname(timelineFile), { recursive: true });
  const narration = timeline.beats.map((beat) => beat.caption).join("");
  const narrationFile = path.join(root, "production-docs", "narration.txt");
  await writeFile(narrationFile, narration);
  let sourceOffset = 0;
  const captionMap = {
    schemaVersion: "1.0",
    sourceRole: "reviewed_narration",
    authoritativeText: "production-docs/narration.txt",
    authoritativeTextSha256: createHash("sha256").update(narration).digest("hex"),
    segments: timeline.beats.map((beat) => {
      const start = sourceOffset;
      sourceOffset += beat.caption.length;
      return {
        beatId: beat.id,
        startSec: beat.startSec,
        endSec: beat.endSec,
        text: beat.caption,
        sourceTextStart: start,
        sourceTextEnd: sourceOffset,
        displayLines: beat.captionLines
      };
    })
  };
  const captionMapFile = path.join(root, "production-docs", "pilot", "captions.json");
  await writeFile(captionMapFile, `${JSON.stringify(captionMap, null, 2)}\n`);
  await writeFile(timelineFile, `${JSON.stringify(timeline, null, 2)}\n`);

  const output = path.join(root, "final", "pilot", "timeline.mp4");
  await command(process.execPath, [renderer, "pilot", root, "--output", "final/pilot/timeline.mp4"]);
  const [srt, manifest] = await Promise.all([
    readFile(output.replace(/\.mp4$/u, ".srt"), "utf8"),
    readFile(output.replace(/\.mp4$/u, ".render.json"), "utf8")
  ]);
  assert.match(srt, /第一句保留句号。/, "SRT 必须保留审核原文的末尾标点");
  const entries = JSON.parse(manifest).captions.entries;
  assert.deepEqual(entries[2].displayLines, ["第三句分为", "两行"], "画面层可以按词组分两行");
  assert.equal(entries[1].bounds.x > 960, true, "captionCenterX 必须能让开左侧事实信息区");

  timeline.beats[0].captionLines = ["被篡改的字幕"];
  await writeFile(timelineFile, `${JSON.stringify(timeline, null, 2)}\n`);
  await assert.rejects(
    command(process.execPath, [renderer, "pilot", root, "--output", "final/pilot/invalid.mp4"]),
    /captionLines 必须逐字对应 caption/,
    "画面分行不得改写审核字幕"
  );
  timeline.beats[0].captionLines = ["第一句保留句号"];
  await writeFile(timelineFile, `${JSON.stringify(timeline, null, 2)}\n`);
  captionMap.segments[1].text = "被篡改的字幕。";
  await writeFile(captionMapFile, `${JSON.stringify(captionMap, null, 2)}\n`);
  await assert.rejects(
    command(process.execPath, [renderer, "pilot", root, "--output", "final/pilot/invalid-map.mp4"]),
    /未逐字对应 narration\.txt/,
    "字幕映射不得偏离审核旁白"
  );
  console.log("PASS: renderer burns safe one/two-line outline captions, preserves source SRT wording, and rejects rewrites or narration-map drift");
} finally {
  await rm(root, { recursive: true, force: true });
}
