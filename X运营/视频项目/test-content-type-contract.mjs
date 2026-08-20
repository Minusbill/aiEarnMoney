#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-content-type-contract-"));

async function writeJson(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

async function write(relative, text) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, text);
}

function framework(overrides = {}) {
  return {
    version: "2.1",
    techTier: "A",
    contentType: "tech_hotspot_explainer",
    fourSignatures: {
      question: "这次公开更新具体改变了什么？",
      viewerDecision: "判断是否值得等待后续确认。",
      motionThesis: "更新前后状态对照。",
      factBoundary: ["只解释公开更新，不推断未公布计划。"]
    },
    contentContract: {
      factProtagonist: "某产品在公告中公开的新版本能力。",
      openingEvidenceObject: "带发布日期的官方更新摘要和真实产品页面。",
      evidenceChain: [{
        claim: "官方公告描述了一项可核验的更新。",
        evidenceObject: "公告中的更新条目与前后页面状态。",
        source: "https://example.com/changelog",
        sourceType: "official"
      }],
      closingBoundary: "只说明公告明确的变化，不推断实际效果或后续路线。",
      timeSensitivity: "current_event",
      observedAt: "2026-08-12T12:00:00+08:00",
      typeSpecificPlan: "以带时间戳的更新为开场，再展示前后差异和仍未知的范围。"
    },
    ...overrides
  };
}

try {
  const runbookPath = path.join(root, "content-runbook.json");
  await writeJson("content-runbook.json", {
    id: "content-fixture",
    version: "1.0",
    requiredFourSignatures: ["question", "viewerDecision", "motionThesis", "factBoundary"],
    steps: [{
      id: 0,
      name: "content",
      machineGate: {
        all: ["production-docs/framework.json"],
        validators: ["framework-signatures", "content-contract"]
      }
    }]
  });

  await writeJson("production-docs/framework.json", framework());
  await write("production-docs/type-study.md", [
    "# 题材研究卡",
    "",
    "- 内容类型（只填一种）：tech_hotspot_explainer",
    "- 本片事实主角：某产品在公告中公开的新版本能力。",
    "- 深拆计划：只研究前后差异的证据推进。",
    "",
    "## 发现级样本池",
    "",
    "| 样本 | URL |",
    "| --- | --- |",
    "| 更新样本 | https://example.com/changelog |",
    "",
    "## 深拆样本",
    "",
    "| 样本 | 时点 A → B |",
    "| --- | --- |",
    "| 更新样本 | 公告前 → 公告后 |"
  ].join("\n"));
  let result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", result.state.steps[0].missing.join("；"));

  await writeJson("production-docs/framework.json", framework({ contentType: "two_stories" }));
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /contentType/);

  const incomplete = framework();
  incomplete.contentContract.observedAt = "";
  await writeJson("production-docs/framework.json", incomplete);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /observedAt/);

  await writeJson("production-docs/framework.json", {
    version: "2.0",
    techTier: "A",
    fourSignatures: framework().fourSignatures
  });
  result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", "旧项目不应被新题材合同倒灌阻断");
  console.log("PASS: new type contracts require type-specific evidence and preserve legacy project gates");
} finally {
  await rm(root, { recursive: true, force: true });
}
