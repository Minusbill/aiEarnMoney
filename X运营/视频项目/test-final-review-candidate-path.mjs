#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-final-candidate-"));

async function write(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, value);
}

async function writeJson(relative, value) {
  await write(relative, `${JSON.stringify(value, null, 2)}\n`);
}

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

try {
  await writeJson("runbook.json", {
    id: "final-candidate-fixture",
    version: "1.0",
    steps: [{
      id: 9,
      name: "final review",
      machineGate: {
        all: ["production-docs/final-review.json", "production-docs/frame-review.md"],
        validators: ["final-review-proof"]
      }
    }]
  });
  await write("final/rebuild-v5/candidate.mp4", "fixture media bytes");
  const videoSha256 = await hash("final/rebuild-v5/candidate.mp4");
  await writeJson("final/rebuild-v5/visual-flash-scan.json", {
    input: { sha256: videoSha256 },
    status: "review_required",
    candidates: []
  });
  const reportSha256 = await hash("final/rebuild-v5/visual-flash-scan.json");
  await writeJson("final/rebuild-v5/qa.json", {
    verifier: "verify-video.mjs",
    passed: true,
    sourceSha256: videoSha256,
    checks: ["container", "fullDecode", "video", "audio", "visualFlashScan"].map((id) => ({ id, status: "pass" })),
    visualFlashScan: {
      reportFile: "final/rebuild-v5/visual-flash-scan.json",
      reportSha256,
      sourceSha256: videoSha256,
      sourceShaMatches: true
    }
  });
  await write("production-docs/frame-review.md", "人工帧审时间码 00:00。\n");
  await writeJson("production-docs/final-review.json", {
    verdict: "passed",
    humanReviewed: true,
    reviewer: "fixture reviewer",
    reviewedAt: "2026-08-15T03:30:00.000Z",
    video: "final/rebuild-v5/candidate.mp4",
    qaFile: "final/rebuild-v5/qa.json",
    videoSha256,
    visualFlashReview: {
      reportFile: "final/rebuild-v5/visual-flash-scan.json",
      reportSha256,
      videoSha256,
      sustainedChanges: []
    },
    gates: Object.fromEntries(["facts", "spoken", "rhythm", "sync", "visual", "mix"].map((id) => [id, { status: "pass", timecode: "00:00" }]))
  });

  const result = await checkProject(root, { runbookPath: path.join(root, "runbook.json") });
  assert.equal(result.state.steps[0].status, "passed", result.state.steps[0].missing.join("；"));
  console.log("PASS: final-review can bind an explicit in-project candidate and matching QA without falling back to final/video.mp4");
} finally {
  await rm(root, { recursive: true, force: true });
}
