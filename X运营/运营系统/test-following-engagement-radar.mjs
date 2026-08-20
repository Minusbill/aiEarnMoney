#!/usr/bin/env node

import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(scriptDir, "fixtures", "following-radar", "fixture.json");
const unavailableFixturePath = path.join(scriptDir, "fixtures", "following-radar", "unavailable.json");
const radarPath = path.join(scriptDir, "following_engagement_radar.mjs");
const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "following-radar-"));
const reportPath = path.join(temporaryRoot, "report.json");

async function run(args) {
  try {
    const result = await execFile(process.execPath, [radarPath, ...args], { cwd: path.resolve(scriptDir, "..", ".."), maxBuffer: 1_000_000 });
    return { exitCode: 0, stdout: result.stdout, stderr: result.stderr };
  } catch (error) {
    return { exitCode: Number.isInteger(error.code) ? error.code : 1, stdout: error.stdout || "", stderr: error.stderr || error.message || "" };
  }
}

try {
  const common = [
    "discover", "--fixture", fixturePath, "--following-limit", "6", "--account-limit", "6",
    "--posts-per-account", "10", "--hours", "168", "--limit", "100", "--now", "2026-08-13T00:00:00.000Z",
    "--output", reportPath, "--json"
  ];
  const full = await run(common);
  assert.equal(full.exitCode, 0, full.stderr || full.stdout);
  const report = JSON.parse(full.stdout);
  assert.equal(report.followingSnapshot.complete, true);
  assert.equal(report.followingSnapshot.partial, false);
  assert.equal(report.retrieval.accountsAttempted, 6);
  assert.equal(report.selection.recommendationCount, 2, JSON.stringify(report.selection));
  assert.deepEqual(report.recommendations.map((candidate) => candidate.action), ["quote", "comment"]);
  assert.equal(report.recommendations[0].author.handle, "@openai");
  assert.equal(report.recommendations[0].source.sourceClass, "primary_company");
  assert.equal(report.recommendations[0].nativeMedia.available, true);
  assert.match(report.recommendations[1].interactionAngle, /测试任务|版本|基线/);
  assert.equal(report.selection.excludedCount, 4);
  assert.ok(report.selection.excludedByReason["疑似抽奖、空投或代币推广"] >= 1);
  assert.ok(report.selection.excludedByReason["涉及政治或地缘争议，需单独事实链"] >= 1);
  assert.ok(report.selection.excludedByReason["回复帖缺少完整上下文"] >= 1);
  assert.ok(report.selection.excludedByReason["超出本轮时效窗口或发布时间不可解析"] >= 1);
  assert.equal(report.executionBoundary.factBoundary.includes("互动量未参与推荐"), true);

  const stored = JSON.parse(await readFile(reportPath, "utf8"));
  assert.equal(stored.selection.recommendationCount, 2);

  const partial = await run([
    "discover", "--fixture", fixturePath, "--following-limit", "4", "--account-limit", "4",
    "--posts-per-account", "10", "--hours", "168", "--limit", "100", "--now", "2026-08-13T00:00:00.000Z", "--json", "--no-write"
  ]);
  assert.equal(partial.exitCode, 0, partial.stderr || partial.stdout);
  const partialReport = JSON.parse(partial.stdout);
  assert.equal(partialReport.followingSnapshot.complete, false);
  assert.equal(partialReport.followingSnapshot.partial, true);
  assert.equal(partialReport.followingSnapshot.stoppedReason, "following_limit_reached");
  assert.equal(partialReport.selection.recommendationCount, 2);

  const unavailableOutput = path.join(temporaryRoot, "unavailable.json");
  const unavailable = await run([
    "discover", "--fixture", unavailableFixturePath, "--output", unavailableOutput, "--json"
  ]);
  assert.equal(unavailable.exitCode, 2, unavailable.stdout);
  assert.match(unavailable.stderr, /Public following retrieval failed before any account was sampled/);
  await assert.rejects(readFile(unavailableOutput, "utf8"));

  console.log("PASS: following radar classifies quote/comment/watch/exclude, preserves partial-list truth, does not pad recommendations, and fails closed on unavailable following data");
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
}
