#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkProject } from "./video-gate.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const sourceProject = path.join(moduleDir, "2026-08-11-OpenRouter-任务决策-v5");
const sourceVideo = path.join(sourceProject, "final", "review-v6", "openrouter-full-review-v6.mp4");
const sourceQa = path.join(sourceProject, "final", "review-v6", "qa.json");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-video-gate-release-test-"));

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

try {
  await mkdir(path.join(root, "production-docs"), { recursive: true });
  await mkdir(path.join(root, "final"), { recursive: true });
  await cp(sourceVideo, path.join(root, "final", "video.mp4"));
  await cp(sourceQa, path.join(root, "final", "qa.json"));
  const qa = JSON.parse(await readFile(path.join(root, "final", "qa.json"), "utf8"));
  const videoSha256 = await hash("final/video.mp4");
  const scan = {
    schemaVersion: "1.1",
    input: { sha256: videoSha256 },
    status: "review_required",
    candidates: [{ startFrame: 120, endFrame: 120, classification: "sustained_change" }]
  };
  await writeFile(path.join(root, "final", "visual-flash-scan.json"), `${JSON.stringify(scan, null, 2)}\n`);
  qa.schemaVersion = "1.1";
  qa.sourceSha256 = videoSha256;
  qa.checks = [...(qa.checks || []).filter((check) => check.id !== "visualFlashScan"), {
    id: "visualFlashScan", status: "pass", detail: "fixture scan has no transient pulse"
  }];
  qa.visualFlashScan = {
    status: "pass",
    reportFile: path.join(root, "final", "visual-flash-scan.json"),
    reportSha256: await hash("final/visual-flash-scan.json"),
    sourceSha256: videoSha256,
    sourceShaMatches: true,
    transientCount: 0,
    sustainedChangeCount: 1
  };
  await writeFile(path.join(root, "final", "qa.json"), `${JSON.stringify(qa, null, 2)}\n`);
  const finalReview = {
    schemaVersion: "1.3",
    verdict: "passed",
    humanReviewed: true,
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:00:00+08:00",
    video: "final/video.mp4",
    videoSha256,
    visualFlashReview: {
      reportFile: "final/visual-flash-scan.json",
      reportSha256: qa.visualFlashScan.reportSha256,
      videoSha256,
      sustainedChanges: [{
        startFrame: 120,
        endFrame: 120,
        midpointFrame: 120,
        status: "pass",
        narrativeReason: "fixture chapter changes its established state",
        handoffMechanism: "fixture opaque transition coverage",
        reviewer: "fixture-reviewer",
        reviewedAt: "2026-08-12T12:00:00+08:00"
      }]
    },
    gates: Object.fromEntries(["facts", "spoken", "rhythm", "sync", "visual", "mix"].map((id) => [
      id,
      { status: "pass", timecode: "00:00", note: "fixture evidence" }
    ]))
  };
  await writeFile(path.join(root, "production-docs", "final-review.json"), `${JSON.stringify(finalReview, null, 2)}\n`);
  await writeFile(path.join(root, "production-docs", "frame-review.md"), "# 帧审\n\n- 时间码：00:00；帧：0；处置：fixture。\n");

  const withoutTargets = await checkProject(root);
  assert.equal(withoutTargets.state.steps.find((step) => step.id === 9).status, "passed");

  const reviewWithoutScan = JSON.parse(await readFile(path.join(root, "production-docs", "final-review.json"), "utf8"));
  reviewWithoutScan.visualFlashReview.reportSha256 = "0".repeat(64);
  await writeFile(path.join(root, "production-docs", "final-review.json"), `${JSON.stringify(reviewWithoutScan, null, 2)}\n`);
  const mismatchedScan = await checkProject(root);
  assert.match(mismatchedScan.state.steps.find((step) => step.id === 9).missing.join("；"), /闪屏预检失败/);

  reviewWithoutScan.visualFlashReview.reportSha256 = qa.visualFlashScan.reportSha256;
  await writeFile(path.join(root, "production-docs", "final-review.json"), `${JSON.stringify(reviewWithoutScan, null, 2)}\n`);
  const pulseScan = JSON.parse(await readFile(path.join(root, "final", "visual-flash-scan.json"), "utf8"));
  pulseScan.status = "transient_pulse_found";
  pulseScan.candidates.push({ startFrame: 130, endFrame: 130, classification: "transient_pulse" });
  await writeFile(path.join(root, "final", "visual-flash-scan.json"), `${JSON.stringify(pulseScan, null, 2)}\n`);
  qa.visualFlashScan.reportSha256 = await hash("final/visual-flash-scan.json");
  await writeFile(path.join(root, "final", "qa.json"), `${JSON.stringify(qa, null, 2)}\n`);
  reviewWithoutScan.visualFlashReview.reportSha256 = qa.visualFlashScan.reportSha256;
  await writeFile(path.join(root, "production-docs", "final-review.json"), `${JSON.stringify(reviewWithoutScan, null, 2)}\n`);
  const transientPulse = await checkProject(root);
  assert.match(transientPulse.state.steps.find((step) => step.id === 9).missing.join("；"), /瞬时脉冲=1/);

  pulseScan.status = "review_required";
  pulseScan.candidates = pulseScan.candidates.filter((candidate) => candidate.classification !== "transient_pulse");
  await writeFile(path.join(root, "final", "visual-flash-scan.json"), `${JSON.stringify(pulseScan, null, 2)}\n`);
  qa.visualFlashScan.reportSha256 = await hash("final/visual-flash-scan.json");
  await writeFile(path.join(root, "final", "qa.json"), `${JSON.stringify(qa, null, 2)}\n`);
  reviewWithoutScan.visualFlashReview.reportSha256 = qa.visualFlashScan.reportSha256;
  await writeFile(path.join(root, "production-docs", "final-review.json"), `${JSON.stringify(reviewWithoutScan, null, 2)}\n`);

  const distribution = {
    schemaVersion: "1.0",
    targets: [{
      platform: "bilibili",
      profile: "bilibili_home_4_3",
      preview: {
        status: "pending_human_review",
        reviewer: "",
        reviewedAt: "",
        evidenceFile: "release-previews/missing.png"
      }
    }]
  };
  await writeFile(path.join(root, "production-docs", "distribution.json"), `${JSON.stringify(distribution, null, 2)}\n`);
  const withTarget = await checkProject(root);
  const finalStep = withTarget.state.steps.find((step) => step.id === 9);
  assert.equal(finalStep.status, "failed");
  assert.match(finalStep.missing.join("；"), /bilibili_home_4_3/);
  console.log("PASS: final gate requires SHA-bound flash evidence, blocks transient pulses, and blocks an unchecked release target");
} finally {
  await rm(root, { recursive: true, force: true });
}
