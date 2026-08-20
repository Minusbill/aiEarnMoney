#!/usr/bin/env node
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-duration-contract-"));

async function writeJson(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

function framework(overrides = {}) {
  return {
    version: "2.2",
    techTier: "B",
    durationSecTarget: 720,
    durationProfile: "deep_dive",
    durationRationale: "六个证据模块需要独立讲解、网页停留和数据口径说明。",
    chapterPlan: [
      { id: "company", question: "这家公司卖什么？", evidenceGoal: "官网产品页和招股书产品表", visibleChange: "官网总览滚动到三条产品线" },
      { id: "peers", question: "行业位置如何判断？", evidenceGoal: "同口径经营数据和路线资料", visibleChange: "产品地图转换为同口径比较轴" }
    ],
    splitDecision: { decision: "not_applicable", rationale: "", standaloneChapterIds: [] },
    fourSignatures: {
      question: "宇树的经营质量和行业位置如何？",
      viewerDecision: "知道哪些数据支持判断，哪些仍未知。",
      motionThesis: "产品页面展开为经营与行业坐标。",
      factBoundary: ["预测是情景，不是事实。"]
    },
    comparisonContract: {
      applicable: true,
      subjectsOrGeographies: ["宇树科技", "优必选", "中国", "美国"],
      dimensions: ["产品与应用", "经营规模", "产业链与成本"],
      comparableMetrics: [{
        name: "营业收入",
        period: "2025 年",
        unit: "亿元人民币",
        definition: "公司合并口径营业收入",
        sourceBoundary: "公开发行文件或审计年报"
      }],
      nonComparableItems: ["私募估值与上市公司盘中市值不能直接排名"],
      conclusionBoundary: "只比较同口径指标，不给国家或公司综合胜负分。"
    },
    ...overrides
  };
}

try {
  const runbookPath = path.join(root, "runbook.json");
  await writeJson("runbook.json", {
    id: "duration-comparison-fixture",
    version: "1.0",
    requiredFourSignatures: ["question", "viewerDecision", "motionThesis", "factBoundary"],
    steps: [{
      id: 0,
      name: "contract",
      machineGate: {
        all: ["production-docs/framework.json"],
        validators: ["framework-signatures", "duration-contract", "comparison-contract"]
      }
    }]
  });

  await writeJson("production-docs/framework.json", framework());
  let result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", result.state.steps[0].missing.join("；"));

  await writeJson("production-docs/framework.json", framework({ durationProfile: "short_explainer" }));
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /deep_dive/);

  await writeJson("production-docs/framework.json", framework({ chapterPlan: [] }));
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /chapterPlan/);

  const longFramework = framework({ durationSecTarget: 1200 });
  await writeJson("production-docs/framework.json", longFramework);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /splitDecision/);

  const badComparison = framework();
  badComparison.comparisonContract.comparableMetrics = [];
  await writeJson("production-docs/framework.json", badComparison);
  result = await checkProject(root, { runbookPath });
  assert.match(result.state.steps[0].missing.join("；"), /comparableMetrics/);

  await writeJson("production-docs/framework.json", { ...framework(), version: "2.1", durationSecTarget: 9000, durationProfile: "short_explainer" });
  result = await checkProject(root, { runbookPath });
  assert.equal(result.state.steps[0].status, "passed", "旧项目不应被新时长和比较合同倒灌阻断");

  console.log("PASS: duration profiles, long-form chapters, split decisions, and comparison boundaries are enforced");
} finally {
  await rm(root, { recursive: true, force: true });
}
