#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-caption-source-proof-"));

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

function step(result) {
  return result.state.steps[0];
}

try {
  const runbookPath = path.join(root, "runbook.json");
  await writeJson("runbook.json", {
    id: "caption-source-fixture",
    version: "1.0",
    steps: [{
      id: 8,
      name: "caption source",
      machineGate: { all: ["production-docs/timeline.json"], validators: ["caption-source-proof"] }
    }]
  });

  await writeJson("production-docs/timeline.json", { schemaVersion: "1.1", beats: [] });
  let result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", "legacy timelines stay compatible until they opt into the contract");

  const firstCaption = "宇树科技是一家机器人公司。";
  const secondCaption = "它不只是春晚跳舞的机器人。";
  const narration = `${firstCaption}${secondCaption}`;
  await write("production-docs/narration.txt", narration);
  await writeJson("production-docs/alignment/asr-timing.json", {
    role: "timing_only",
    segments: [{ startSec: 0, endSec: 5, text: "故意不可信的ASR识别文本" }]
  });
  const timeline = {
    schemaVersion: "1.1",
    captionContract: {
      contract: "caption-source-proof@1",
      sourceRole: "reviewed_narration",
      authoritativeText: "production-docs/narration.txt",
      captionsFile: "production-docs/captions.json",
      asr: { role: "timing_only", file: "production-docs/alignment/asr-timing.json" }
    },
    beats: []
  };
  await writeJson("production-docs/timeline.json", timeline);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /schemaVersion 必须不低于 1\.2/);

  const captions = {
    schemaVersion: "1.0",
    authoritativeText: "production-docs/narration.txt",
    authoritativeTextSha256: await hash("production-docs/narration.txt"),
    segments: [
      { startSec: 0, endSec: 2.5, text: firstCaption, sourceTextStart: 0, sourceTextEnd: firstCaption.length },
      { startSec: 2.5, endSec: 5.2, text: secondCaption, sourceTextStart: firstCaption.length, sourceTextEnd: narration.length }
    ]
  };
  timeline.schemaVersion = "1.2";
  await writeJson("production-docs/timeline.json", timeline);
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", step(result).missing.join("；"));

  await write("production-docs/narration.txt", `${firstCaption}\n\n---\n\n${secondCaption}`);
  captions.authoritativeTextSha256 = await hash("production-docs/narration.txt");
  captions.segments[1].sourceTextStart = firstCaption.length + 7;
  captions.segments[1].sourceTextEnd = captions.segments[1].sourceTextStart + secondCaption.length;
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", "结构性分镜标记可以被跳过，但不应成为观众字幕");

  captions.segments[0].text = "語述科技是一家机器人公司。";
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /逐字映射审核旁白/);

  captions.segments[0].text = "宇樹科技是一家机器人公司。";
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /逐字映射审核旁白/);

  captions.segments[0].text = "宇树科技是一家机器人 公司。";
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /逐字映射审核旁白/);

  captions.segments[0].text = "宇树科技是一家机器人公司。";
  timeline.captionContract.asr.role = "transcript_source";
  await writeJson("production-docs/timeline.json", timeline);
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /ASR 明确声明为 timing_only/);

  timeline.captionContract.asr.role = "timing_only";
  captions.segments[1].sourceTextStart = firstCaption.length + 1;
  await writeJson("production-docs/timeline.json", timeline);
  await writeJson("production-docs/captions.json", captions);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /连续区间/);

  console.log("PASS: caption-source-proof keeps legacy compatibility and rejects ASR text, omissions, wrong words, and traditional variants by source equality");
} finally {
  await rm(root, { recursive: true, force: true });
}
