#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-video-pilot-gate-"));
const requiredChecks = ["hook", "state", "motion", "type", "voice", "evidence"];

async function writeJson(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

async function writeCandidate(videoRelative, qaRelative, { declareQa = true } = {}) {
  const video = path.join(root, videoRelative);
  await mkdir(path.dirname(video), { recursive: true });
  await writeFile(video, "fixture candidate video");
  const videoSha256 = await hash(videoRelative);
  const scanRelative = path.join(path.dirname(qaRelative), "visual-flash-scan.json");
  await writeJson(scanRelative, {
    schemaVersion: "1.1",
    input: { sha256: videoSha256 },
    status: "review_required",
    candidates: [{
      startFrame: 12,
      endFrame: 12,
      classification: "sustained_change"
    }]
  });
  const scanSha256 = await hash(scanRelative);
  await writeJson(qaRelative, {
    schemaVersion: "1.1",
    verifier: "verify-video.mjs",
    passed: true,
    sourceSha256: videoSha256,
    checks: [...["container", "fullDecode", "video", "audio"], "visualFlashScan"].map((id) => ({ id, status: "pass" })),
    visualFlashScan: {
      status: "pass",
      reportFile: path.resolve(root, scanRelative),
      reportSha256: scanSha256,
      sourceSha256: videoSha256,
      sourceShaMatches: true,
      transientCount: 0,
      sustainedChangeCount: 1
    }
  });
  const review = {
    schemaVersion: "1.2",
    verdict: "passed",
    humanReviewed: true,
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-13T12:00:00+08:00",
    video: videoRelative,
    videoSha256,
    visualFlashReview: {
      reportFile: scanRelative,
      reportSha256: scanSha256,
      videoSha256,
      sustainedChanges: [{
        startFrame: 12,
        endFrame: 12,
        midpointFrame: 12,
        status: "pass",
        narrativeReason: "fixture chapter state change",
        handoffMechanism: "fixture opaque coverage",
        reviewer: "fixture-reviewer",
        reviewedAt: "2026-08-13T12:00:00+08:00"
      }]
    },
    checks: Object.fromEntries(requiredChecks.map((id) => [id, { status: "pass", timecode: "00:01" }]))
  };
  if (declareQa) review.qaFile = qaRelative;
  await writeJson("production-docs/pilot/pilot-review.json", review);
  return { review, videoSha256 };
}

try {
  const runbookPath = path.join(root, "pilot-runbook.json");
  await writeJson("pilot-runbook.json", {
    id: "pilot-fixture",
    version: "1.0",
    pilotMustPass: requiredChecks,
    steps: [{
      id: 5,
      name: "pilot",
      machineGate: {
        all: ["production-docs/pilot/pilot-review.json"],
        validators: ["pilot-proof"]
      }
    }]
  });

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  let result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", result.state.steps[0].missing.join("；"));
  assert.deepEqual(result.state.steps[0].evidence.sort(), [
    "final/pilot/pilot-candidate-qa.json",
    "final/pilot/pilot-candidate.mp4",
    "final/pilot/visual-flash-scan.json",
    "production-docs/pilot/pilot-review.json"
  ]);

  const review = JSON.parse(await readFile(path.join(root, "production-docs/pilot/pilot-review.json"), "utf8"));
  review.videoSha256 = "0".repeat(64);
  await writeJson("production-docs/pilot/pilot-review.json", review);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /pilot-review 与视频 SHA 不一致/);

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  const missingReport = JSON.parse(await readFile(path.join(root, "final/pilot/pilot-candidate-qa.json"), "utf8"));
  missingReport.visualFlashScan.reportFile = path.resolve(root, "final/pilot/missing-visual-flash-scan.json");
  await writeJson("final/pilot/pilot-candidate-qa.json", missingReport);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /视觉闪屏扫描报告不存在/);

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  const qa = JSON.parse(await readFile(path.join(root, "final/pilot/pilot-candidate-qa.json"), "utf8"));
  qa.visualFlashScan.reportSha256 = "f".repeat(64);
  await writeJson("final/pilot/pilot-candidate-qa.json", qa);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /视觉闪屏扫描不合格/);

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  const scan = JSON.parse(await readFile(path.join(root, "final/pilot/visual-flash-scan.json"), "utf8"));
  scan.status = "transient_pulse_found";
  scan.candidates.push({ startFrame: 18, endFrame: 18, classification: "transient_pulse" });
  await writeJson("final/pilot/visual-flash-scan.json", scan);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /视觉闪屏扫描不合格/);

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  const reviewMissingDisposition = JSON.parse(await readFile(path.join(root, "production-docs/pilot/pilot-review.json"), "utf8"));
  reviewMissingDisposition.visualFlashReview.sustainedChanges = [];
  await writeJson("production-docs/pilot/pilot-review.json", reviewMissingDisposition);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /逐条且仅处置/);

  await writeCandidate("final/pilot/pilot-candidate.mp4", "final/pilot/pilot-candidate-qa.json");
  const reviewPendingDisposition = JSON.parse(await readFile(path.join(root, "production-docs/pilot/pilot-review.json"), "utf8"));
  reviewPendingDisposition.visualFlashReview.sustainedChanges[0].status = "pending";
  reviewPendingDisposition.visualFlashReview.sustainedChanges[0].reviewer = "";
  reviewPendingDisposition.visualFlashReview.sustainedChanges[0].reviewedAt = "";
  await writeJson("production-docs/pilot/pilot-review.json", reviewPendingDisposition);
  result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "review_required");
  assert.equal(result.state.productionReadyThroughStep, 5);
  assert.equal(result.state.currentContiguousStep, -1);

  await writeCandidate("final/pilot/pilot-auto-candidate.mp4", "final/pilot/pilot-auto-candidate-qa.json", { declareQa: false });
  result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", "candidate review must infer its sibling QA artifact");

  await writeCandidate("final/pilot/pilot.mp4", "final/pilot/qa.json", { declareQa: false });
  result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", "legacy pilot.mp4 must keep its canonical qa.json mapping");
  console.log("PASS: pilot gate follows review-selected candidates and keeps the legacy pilot mapping");
} finally {
  await rm(root, { recursive: true, force: true });
}
