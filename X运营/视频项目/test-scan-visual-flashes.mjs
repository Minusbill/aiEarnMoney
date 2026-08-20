#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-visual-flash-scan-"));
const scanner = path.resolve("X运营/视频项目/scan-visual-flashes.mjs");

async function makeVideo(name, filter) {
  const file = path.join(root, `${name}.mp4`);
  await execFile("ffmpeg", [
    "-y", "-f", "lavfi", "-i", filter,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", file
  ]);
  return file;
}

async function scan(video, name, assertNoTransient = false) {
  const output = path.join(root, `${name}.json`);
  let failed = false;
  try {
    await execFile(process.execPath, [scanner, video, "--output", output, ...(assertNoTransient ? ["--assert-no-transient"] : [])]);
  } catch (error) {
    failed = true;
    if (!assertNoTransient) throw error;
  }
  return { failed, report: JSON.parse(await readFile(output, "utf8")) };
}

try {
  const steady = await makeVideo("steady", "color=c=#142536:s=320x180:r=30:d=1.2");
  const steadyScan = await scan(steady, "steady", true);
  assert.equal(steadyScan.failed, false);
  assert.equal(steadyScan.report.candidates.length, 0);

  // A two-frame white flash returns to its original scene. It must fail the
  // candidate assertion rather than being silently classed as a normal cut.
  const pulse = await makeVideo("pulse", "color=c=#142536:s=320x180:r=30:d=1.2,drawbox=x=0:y=0:w=iw:h=ih:color=white@1:enable='between(n,12,13)':t=fill");
  const pulseScan = await scan(pulse, "pulse", true);
  assert.equal(pulseScan.failed, true);
  assert.ok(pulseScan.report.candidates.some((candidate) => candidate.classification === "transient_pulse"));

  // The average luma barely moves when only part of the frame flashes. The
  // local-area detector must still surface the defect.
  const localPulse = await makeVideo("local-pulse", "color=c=#142536:s=320x180:r=30:d=1.2,drawbox=x=20:y=20:w=96:h=72:color=white@1:enable='between(n,12,13)':t=fill");
  const localPulseScan = await scan(localPulse, "local-pulse", true);
  assert.equal(localPulseScan.failed, true);
  assert.ok(localPulseScan.report.candidates.some((candidate) => candidate.signals.includes("local_changed_area")));
  assert.ok(localPulseScan.report.candidates.some((candidate) => candidate.signals.includes("new_bright_region")));

  // Browser loading states can remain visible for hundreds of milliseconds.
  // They must not be downgraded to an ordinary cut merely because they are
  // longer than a few frames before the previous image returns.
  const longPulse = await makeVideo("long-pulse", "color=c=#142536:s=320x180:r=30:d=1.6,drawbox=x=0:y=0:w=iw:h=ih:color=white@1:enable='between(n,12,23)':t=fill");
  const longPulseScan = await scan(longPulse, "long-pulse", true);
  assert.equal(longPulseScan.failed, true);
  const longTransient = longPulseScan.report.candidates.find((candidate) => candidate.classification === "transient_pulse");
  assert.ok(longTransient);
  assert.ok(Number(longTransient.returnSec) - Number(longTransient.endSec) <= 1);

  console.log("PASS: visual flash scan rejects full-frame, local, and sub-second loading pulses while allowing a stable clip");
} finally {
  await rm(root, { recursive: true, force: true });
}
