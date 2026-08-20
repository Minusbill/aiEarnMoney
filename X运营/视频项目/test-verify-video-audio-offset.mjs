#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const verifier = path.join(moduleDir, "verify-video.mjs");
const tempDirectory = await mkdtemp(path.join(os.tmpdir(), "verify-video-offset-test-"));

try {
  const referenceAudio = path.join(tempDirectory, "reference.wav");
  const video = path.join(tempDirectory, "video.mp4");
  const qa = path.join(tempDirectory, "qa.json");

  await execFile("ffmpeg", [
    "-y", "-v", "error",
    "-f", "lavfi", "-i", "anoisesrc=color=pink:seed=740:sample_rate=48000:duration=2",
    "-c:a", "pcm_s16le", referenceAudio
  ]);
  await execFile("ffmpeg", [
    "-y", "-v", "error",
    "-f", "lavfi", "-i", "color=c=0x10221d:s=640x360:r=30:d=2.5",
    "-i", referenceAudio,
    "-filter_complex", "[1:a]adelay=400:all=1[a]",
    "-map", "0:v", "-map", "[a]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", video
  ]);

  await execFile(process.execPath, [
    verifier, video,
    "--output", qa,
    "--reference-audio", referenceAudio,
    "--reference-audio-offset-sec", "0.4"
  ]);
  const evidence = JSON.parse(await readFile(qa, "utf8"));
  assert.equal(evidence.passed, true);
  assert.equal(evidence.audioSync.status, "pass");
  assert.equal(evidence.audioSync.referenceAudioOffsetSec, 0.4);
  assert.ok(evidence.audioSync.maxAbsoluteOffsetMs <= 20);
  assert.ok(evidence.audioSync.windows.every((window) => window.correlation > 0.5));

  console.log("verify-video audio offset contract passed");
} finally {
  await rm(tempDirectory, { recursive: true, force: true });
}
