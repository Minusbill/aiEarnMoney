#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { checkProject } from "./video-gate.mjs";

const execFile = promisify(execFileCallback);
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-video-upgrade-contract-"));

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

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

async function makeVideo(relative) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await execFile("ffmpeg", [
    "-y", "-f", "lavfi", "-i", "color=c=#742bff:s=1920x1080:r=30:d=1.2",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-an", file
  ]);
}

try {
  const runbookPath = path.join(root, "upgrade-runbook.json");
  await writeJson("upgrade-runbook.json", {
    id: "upgrade-fixture", version: "1.0", requiredFourSignatures: [],
    steps: [
      { id: 5, name: "shot", machineGate: { all: ["production-docs/pilot/shot-recipes.json", "production-docs/pilot/timeline.json"], validators: ["shot-recipe-proof"] } },
      { id: 6, name: "capture", machineGate: { all: ["production-docs/scene-plan.md", "production-docs/asset-manifest.md", "production-docs/reference-study.json"], validators: ["meaningful-text", "ui-capture-proof", "reference-study-proof"] } }
    ]
  });
  await writeJson("production-docs/framework.json", {
    techTier: "B",
    fourSignatures: { question: "产品如何工作？", viewerDecision: "能否使用？", motionThesis: "对象交接", factBoundary: "公开页面" }
  });
  await writeJson("production-docs/pilot/timeline.json", { beats: [{ id: "beat-01" }, { id: "beat-02" }] });
  await write("ui-capture/model.png", "official model image fixture");
  const modelSha = await hash("ui-capture/model.png");
  await writeJson("production-docs/pilot/shot-recipes.json", {
    schemaVersion: "1.1",
    timingAuthority: "production-docs/pilot/timeline.json",
    shots: [
      {
        id: "shot-01", timelineBeatId: "beat-01", narrativeAction: "从公开模型页聚焦到被选中的模型对象。", mainMotion: "focus-push",
        factualSubjects: [{ id: "chosen-model", label: "公开页面中的被选模型", assetFile: "ui-capture/model.png" }],
        sourceAssets: [{ file: "ui-capture/model.png", kind: "official_ui", evidenceRole: "factual_subject", subjectId: "chosen-model", subject: "公开页面中的被选模型", sourceAuthenticity: "official_public", depictsClaimedObject: true, placeholder: false, fileSha256: modelSha, source: "https://example.com/models", rightsBoundary: "公开页面的编辑性引用。" }],
        startState: "模型列表中的一个可辨认对象。", endState: "同一模型进入选择状态并停住。", camera: { kind: "camera_2d", vector: "向右推近并保持水平。" },
        sharedObjectIds: ["chosen-model"], transitionOut: { mechanism: "shared_element", sharedObjectId: "chosen-model", reason: "同一模型继续进入解释层。" },
        hold: { minSec: 0.5, reviewFrames: [18, 30] }, audioAnchor: { kind: "narration", cue: "说到被选中的模型时。" }
      },
      {
        id: "shot-02", timelineBeatId: "beat-02", narrativeAction: "把同一模型对象接入参数解释。", mainMotion: "shared-element-handoff",
        factualSubjects: [{ id: "chosen-model", label: "公开页面中的被选模型", assetFile: "ui-capture/model.png" }],
        sourceAssets: [{ file: "ui-capture/model.png", kind: "official_ui", evidenceRole: "factual_subject", subjectId: "chosen-model", subject: "公开页面中的被选模型", sourceAuthenticity: "official_public", depictsClaimedObject: true, placeholder: false, fileSha256: modelSha, source: "https://example.com/models", rightsBoundary: "公开页面的编辑性引用。" }],
        startState: "同一模型对象已进入解释卡片。", endState: "参数关系完整可读并保持停留。", camera: { kind: "static", vector: "不额外移动，保留对象交接结果。" },
        sharedObjectIds: ["chosen-model"], transitionOut: { mechanism: "section_boundary", reason: "本段的对象关系已经说完。" },
        hold: { minSec: 0.5, reviewFrames: [54, 66] }, audioAnchor: { kind: "narration", cue: "解释该模型的参数关系。" }
      }
    ]
  });
  await writeJson("production-docs/reference-study.json", { schemaVersion: "1.0", status: "not_used", studies: [] });
  await write("production-docs/scene-plan.md", "# 画面计划\n\n本段以真实模型页的选中对象为主，随后连续交接到解释状态。\n");
  await write("production-docs/asset-manifest.md", "# 素材清单\n\n公开产品页面仅用于解释当前可见的交互状态，并记录其来源边界。\n");
  await write("ui-capture/before.png", "before");
  await write("ui-capture/after.png", "after");
  await makeVideo("ui-capture/operation.mp4");
  await writeJson("ui-capture/layout.json", {
    schemaVersion: "1.1",
    viewport: { width: 1920, height: 1080, deviceScaleFactor: 2 },
    captureBoundary: { publicOnly: true, authentication: "none", cookiesImported: false, arbitraryEvaluation: false },
    operationClips: [{
      id: "filter-models", url: "https://example.com/models", actions: [{ type: "focus", selector: "input" }, { type: "scrollBy", x: 0, y: 360 }],
      before: { file: "ui-capture/before.png", sha256: await hash("ui-capture/before.png") },
      after: { file: "ui-capture/after.png", sha256: await hash("ui-capture/after.png") },
      video: { file: "ui-capture/operation.mp4", sha256: await hash("ui-capture/operation.mp4") }
    }]
  });

  const valid = await checkProject(root, { runbookPath });
  const step5 = valid.state.steps.find((step) => step.id === 5);
  const step6 = valid.state.steps.find((step) => step.id === 6);
  assert.equal(step5.status, "passed", step5.missing.join("；"));
  assert.equal(step6.status, "passed", step6.missing.join("；"));

  // A release-authorized internal statement is not a public source, but it can
  // provide bounded evidence context when its own immutable contract is bound.
  await writeJson("production-docs/internal-scale.json", {
    sourceType: "authorized_internal_business_statement",
    releaseScope: "fixture-only qualitative scale statement",
    claims: ["服务多家企业"]
  });
  const internalScaleSha = await hash("production-docs/internal-scale.json");
  const authorizedInternalRecipes = JSON.parse(await readFile(path.join(root, "production-docs/pilot/shot-recipes.json"), "utf8"));
  authorizedInternalRecipes.shots[0].sourceAssets.push({
    file: "production-docs/internal-scale.json",
    kind: "authorized_internal_scale_record",
    evidenceRole: "evidence_context",
    subject: "负责人授权的定性规模口径",
    sourceAuthenticity: "authorized_internal",
    depictsClaimedObject: false,
    placeholder: false,
    fileSha256: internalScaleSha,
    sourceContract: "production-docs/internal-scale.json",
    sourceContractSha256: internalScaleSha,
    rightsBoundary: "仅允许本片使用定性规模文字，不披露精确数量或客户信息。"
  });
  await writeJson("production-docs/pilot/shot-recipes.json", authorizedInternalRecipes);
  const authorizedInternal = await checkProject(root, { runbookPath });
  assert.equal(authorizedInternal.state.steps.find((step) => step.id === 5).status, "passed");

  const bridgeRecipes = JSON.parse(await readFile(path.join(root, "production-docs/pilot/shot-recipes.json"), "utf8"));
  bridgeRecipes.shots[1].transitionOut = { mechanism: "opaque_bridge", reason: "不同公开页面的可读状态先由完整桥接隔开，再建立下一章。" };
  await writeJson("production-docs/pilot/shot-recipes.json", bridgeRecipes);
  const opaqueBridge = await checkProject(root, { runbookPath });
  assert.equal(opaqueBridge.state.steps.find((step) => step.id === 5).status, "passed");

  bridgeRecipes.shots[1].transitionOut = { mechanism: "section_boundary", reason: "本段的对象关系已经说完。" };
  await writeJson("production-docs/pilot/shot-recipes.json", bridgeRecipes);

  const validRecipes = JSON.parse(await readFile(path.join(root, "production-docs/pilot/shot-recipes.json"), "utf8"));
  validRecipes.shots[0].sourceAssets[0].placeholder = true;
  await writeJson("production-docs/pilot/shot-recipes.json", validRecipes);
  const placeholderSubject = await checkProject(root, { runbookPath });
  assert.match(placeholderSubject.state.steps.find((step) => step.id === 5).missing.join("；"), /事实对象|非占位/);

  validRecipes.shots[0].sourceAssets[0].placeholder = false;
  validRecipes.shots[0].sourceAssets[0].fileSha256 = "0".repeat(64);
  await writeJson("production-docs/pilot/shot-recipes.json", validRecipes);
  const wrongAssetSha = await checkProject(root, { runbookPath });
  assert.match(wrongAssetSha.state.steps.find((step) => step.id === 5).missing.join("；"), /SHA 不匹配/);

  validRecipes.shots[0].sourceAssets[0].fileSha256 = modelSha;
  validRecipes.shots[0].sourceAssets[0].sourceAuthenticity = "generated";
  await writeJson("production-docs/pilot/shot-recipes.json", validRecipes);
  const generatedSubject = await checkProject(root, { runbookPath });
  assert.match(generatedSubject.state.steps.find((step) => step.id === 5).missing.join("；"), /事实对象/);

  validRecipes.shots[0].sourceAssets[0].sourceAuthenticity = "official_public";
  await writeJson("production-docs/pilot/shot-recipes.json", validRecipes);

  const recipes = JSON.parse(await readFile(path.join(root, "production-docs/pilot/shot-recipes.json"), "utf8"));
  recipes.shots[1].sharedObjectIds = [];
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const brokenHandoff = await checkProject(root, { runbookPath });
  assert.match(brokenHandoff.state.steps.find((step) => step.id === 5).missing.join("；"), /shared_element/);

  recipes.shots[1].sharedObjectIds = ["chosen-model"];
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const layout = JSON.parse(await readFile(path.join(root, "ui-capture/layout.json"), "utf8"));
  layout.viewport.width = 800;
  await writeJson("ui-capture/layout.json", layout);
  const brokenCapture = await checkProject(root, { runbookPath });
  assert.match(brokenCapture.state.steps.find((step) => step.id === 6).missing.join("；"), /1920×1080/);

  layout.viewport.width = 1920;
  await writeJson("ui-capture/layout.json", layout);
  const framework = JSON.parse(await readFile(path.join(root, "production-docs/framework.json"), "utf8"));
  framework.techTier = "C";
  await writeJson("production-docs/framework.json", framework);
  const missingStudy = await checkProject(root, { runbookPath });
  assert.match(missingStudy.state.steps.find((step) => step.id === 6).missing.join("；"), /reference-study\.json/);
  const study = {
    schemaVersion: "1.0", status: "completed", studies: [{
      id: "reference-01",
      reference: { url: "https://example.com/reference", retrievedAt: "2026-08-12T00:00:00Z", rightsBoundary: "仅拆解转场机制，不复用画面、音轨或事实。" },
      samples: [{ timecode: "00:03", mechanism: "对象从列表进入详情的连续交接。", adoptedMechanism: "只采用同一对象的空间连续关系。", rejectedSkin: "不采用配色。" }],
      recipeMappings: [{ recipeId: "shot-01", referenceTimecode: "00:03", ownReviewFrames: [18, 30] }],
      humanComparison: { status: "pass", reviewer: "fixture-reviewer", reviewedAt: "2026-08-12T00:10:00Z", note: "自有段只对齐对象交接机制，不主张像素或风格复刻。" }
    }]
  };
  await writeJson("production-docs/reference-study.json", study);
  const completedStudy = await checkProject(root, { runbookPath });
  assert.equal(completedStudy.state.steps.find((step) => step.id === 6).status, "passed");

  // New recipes bind every time-based source to the exact scan and the exact
  // time range that enters the timeline. A full source file can contain an
  // unrelated hard cut; only an unsafe range may block this shot.
  const sourceVideo = "ui-capture/operation.mp4";
  const sourceSha256 = await hash(sourceVideo);
  const sourceScanRelative = "production-docs/pilot/source-qa/operation-visual-flash-scan.json";
  const sourceScan = {
    schemaVersion: "1.2",
    input: { sha256: sourceSha256, durationSec: 1.2 },
    status: "review_required",
    candidates: [{ startFrame: 12, endFrame: 12, startSec: 0.4, endSec: 0.4, classification: "sustained_change" }]
  };
  await writeJson(sourceScanRelative, sourceScan);
  const sourceScanSha256 = await hash(sourceScanRelative);
  recipes.schemaVersion = "1.3";
  const dynamicAsset = {
    file: sourceVideo,
    kind: "public_operation_video",
    evidenceRole: "evidence_context",
    subject: "公开页面的受控滚动操作",
    sourceAuthenticity: "official_public",
    depictsClaimedObject: false,
    placeholder: false,
    fileSha256: sourceSha256,
    source: "https://example.com/models",
    rightsBoundary: "公开页面操作录制，仅用于展示滚动状态。"
  };
  recipes.shots[0].sourceAssets.push(dynamicAsset);
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const missingSourceScan = await checkProject(root, { runbookPath });
  assert.match(missingSourceScan.state.steps.find((step) => step.id === 5).missing.join("；"), /缺少 visualFlashSource/);

  dynamicAsset.visualFlashSource = {
    reportFile: sourceScanRelative,
    reportSha256: sourceScanSha256,
    sourceSha256,
    usedRange: { startSec: 0, endSec: 1 },
    entryStrategy: "trim_to_stable_frame",
    entryStrategyNote: "从稳定的公开页面状态起帧，不把浏览器加载帧带入时间线。",
    exitStrategy: "hold_then_cut",
    exitStrategyNote: "动作结束后保持稳定状态，再切到下一条已建立的证据。",
    sustainedChanges: []
  };
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const missingSourceDisposition = await checkProject(root, { runbookPath });
  assert.match(missingSourceDisposition.state.steps.find((step) => step.id === 5).missing.join("；"), /逐条且仅处置实际使用范围内的持续变化/);

  dynamicAsset.visualFlashSource.sustainedChanges = [{
    startFrame: 12,
    endFrame: 12,
    midpointFrame: 12,
    status: "pending",
    narrativeReason: "受控操作中建立新的公开页面状态。",
    handoffMechanism: "操作在稳定页面后再继续。",
    reviewer: "",
    reviewedAt: ""
  }];
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const pendingSourceDisposition = await checkProject(root, { runbookPath });
  assert.match(pendingSourceDisposition.state.steps.find((step) => step.id === 5).missing.join("；"), /缺少人工结论/);

  dynamicAsset.visualFlashSource.sustainedChanges[0] = {
    ...dynamicAsset.visualFlashSource.sustainedChanges[0],
    status: "pass",
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-13T12:00:00+08:00"
  };
  delete dynamicAsset.visualFlashSource.entryStrategy;
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const missingSourceEntryStrategy = await checkProject(root, { runbookPath });
  assert.match(missingSourceEntryStrategy.state.steps.find((step) => step.id === 5).missing.join("；"), /入场\/出场稳定策略/);

  dynamicAsset.visualFlashSource.entryStrategy = "trim_to_stable_frame";
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const completedSourceScan = await checkProject(root, { runbookPath });
  assert.equal(completedSourceScan.state.steps.find((step) => step.id === 5).status, "passed");
  assert.ok(completedSourceScan.state.steps.find((step) => step.id === 5).evidence.includes(sourceScanRelative));

  // A report path alone is not evidence. Replacing its SHA must block the
  // source even if the old report still exists on disk.
  dynamicAsset.visualFlashSource.reportSha256 = "0".repeat(64);
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const replacedSourceReport = await checkProject(root, { runbookPath });
  assert.match(replacedSourceReport.state.steps.find((step) => step.id === 5).missing.join("；"), /闪屏报告或 SHA 不匹配/);

  // A transient pulse that lands in the actual trim range is never waived by
  // an entry strategy. It must be removed from the source or kept outside the
  // range before the shot may proceed.
  sourceScan.candidates = [{ startFrame: 18, endFrame: 18, startSec: 0.6, endSec: 0.6, classification: "transient_pulse" }];
  sourceScan.status = "transient_pulse_found";
  await writeJson(sourceScanRelative, sourceScan);
  dynamicAsset.visualFlashSource.reportSha256 = await hash(sourceScanRelative);
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const transientInUsedRange = await checkProject(root, { runbookPath });
  assert.match(transientInUsedRange.state.steps.find((step) => step.id === 5).missing.join("；"), /实际使用范围内有瞬时闪屏/);

  // A deterministic editorial composite may cite a checked project contract,
  // but it must not become a loophole for factual subjects without public URLs.
  await write("assets/editorial-cover.png", "deterministic cover composite");
  await writeJson("production-docs/cover.json", { schemaVersion: "1.3", purpose: "editorial cover only" });
  sourceScan.candidates = [];
  sourceScan.status = "review_required";
  await writeJson(sourceScanRelative, sourceScan);
  dynamicAsset.visualFlashSource.reportSha256 = await hash(sourceScanRelative);
  dynamicAsset.visualFlashSource.sustainedChanges = [];
  const editorialCover = {
    file: "assets/editorial-cover.png",
    kind: "deterministic_editorial_composite",
    evidenceRole: "editorial_explanation",
    subject: "频道封面排版，不承担事实主张",
    sourceAuthenticity: "editorial",
    depictsClaimedObject: false,
    placeholder: false,
    fileSha256: await hash("assets/editorial-cover.png"),
    source: "production-docs/cover.json",
    sourceContract: "production-docs/cover.json",
    sourceContractSha256: await hash("production-docs/cover.json"),
    rightsBoundary: "编辑合成图只承担频道视觉，不证明任何产品、人物或事件。"
  };
  recipes.shots[0].sourceAssets.push(editorialCover);
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const checkedEditorialCover = await checkProject(root, { runbookPath });
  assert.equal(checkedEditorialCover.state.steps.find((step) => step.id === 5).status, "passed", checkedEditorialCover.state.steps.find((step) => step.id === 5).missing.join("；"));

  editorialCover.sourceContractSha256 = "0".repeat(64);
  await writeJson("production-docs/pilot/shot-recipes.json", recipes);
  const wrongEditorialContract = await checkProject(root, { runbookPath });
  assert.match(wrongEditorialContract.state.steps.find((step) => step.id === 5).missing.join("；"), /素材来源合同或 SHA 不匹配/);

  console.log("PASS: shot recipes, dynamic-source flash scans, report fingerprints, used-range pulses, 16:9 public operation capture, and reference-study contracts reject malformed evidence");
} finally {
  await rm(root, { recursive: true, force: true });
}
