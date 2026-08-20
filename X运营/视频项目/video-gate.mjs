#!/usr/bin/env node
/**
 * Runbook-driven gates for local explainer-video projects.
 *
 * The machine validates files, media fingerprints and structured review evidence.
 * It deliberately does not pretend to automate fact judgement or listening judgement.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { checkCoverContract } from "../运营系统/cover-check.mjs";
import { checkCoverRelease } from "./cover-release-check.mjs";
import { normalizeNarrationText, performanceRequestFingerprint } from "./generate-narration.mjs";
import { syncNarration } from "./narration-from-script.mjs";

const execFile = promisify(execFileCallback);
const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRunbookPath = path.join(moduleDir, "runbook.json");

function fail(message) {
  const error = new Error(message);
  error.isUsageError = true;
  throw error;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

function resolveInside(root, relative) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) {
    throw new Error(`非法项目内路径: ${String(relative)}`);
  }
  const resolved = path.resolve(root, relative);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error(`路径越出项目目录: ${relative}`);
  }
  return resolved;
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function sha256(file) {
  const content = await readFile(file);
  return createHash("sha256").update(content).digest("hex");
}

function sha256Text(value) {
  return createHash("sha256").update(String(value || "")).digest("hex");
}

function nonEmptyText(text) {
  const compact = String(text || "")
    .replace(/^\s*#.*$/gm, "")
    .replace(/<!--.*?-->/gs, "")
    .trim();
  return compact.length >= 24 && !/(?:\bTODO\b|待填写|待补|<填写|状态\s*[:：]\s*pending)/i.test(compact);
}

function reviewCheck(value) {
  return value
    && value.status === "pass"
    && typeof value.timecode === "string"
    && value.timecode.trim().length > 0;
}

function performanceSignature(performance = {}) {
  return JSON.stringify({
    delivery: String(performance.delivery || ""),
    emphasisPhrases: Array.isArray(performance.emphasisPhrases) ? performance.emphasisPhrases.map(String) : [],
    pausePolicy: String(performance.pausePolicy || ""),
    contextTexts: Array.isArray(performance.contextTexts) ? performance.contextTexts.map(String) : [],
    sectionId: String(performance.sectionId || "")
  });
}

async function ffprobeAudio(file) {
  const { stdout } = await execFile("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration:stream=codec_type,codec_name,sample_rate",
    "-of", "json",
    file
  ]);
  const parsed = JSON.parse(stdout);
  const durationSec = Number(parsed.format?.duration);
  const audio = (parsed.streams || []).find((stream) => stream.codec_type === "audio");
  return { durationSec, audio };
}

function relativeEvidence(projectRoot, files) {
  return files.map((file) => path.relative(projectRoot, file));
}

async function mediaQa(projectRoot, videoRelative, qaRelative) {
  const video = resolveInside(projectRoot, videoRelative);
  const qaPath = resolveInside(projectRoot, qaRelative);
  if (!(await exists(video)) || !(await exists(qaPath))) {
    return { ok: false, reason: "媒体或 qa 文件缺失" };
  }

  let qa;
  try {
    qa = await readJson(qaPath);
  } catch (error) {
    return { ok: false, reason: `qa.json 无法解析: ${error.message}` };
  }
  const actualSha = await sha256(video);
  const checkMap = Object.fromEntries((qa.checks || []).map((check) => [check.id, check]));
  const requiredChecks = ["container", "fullDecode", "video", "audio"];
  const failed = requiredChecks.filter((id) => checkMap[id]?.status !== "pass");
  if (qa.verifier !== "verify-video.mjs" || qa.passed !== true || qa.sourceSha256 !== actualSha || failed.length) {
    return {
      ok: false,
      reason: `qa 证据不完整（verifier=${qa.verifier || "无"}，校验失败=${failed.join(",") || "sha/verdict"}）`
    };
  }
  const visualFlash = await visualFlashQa(projectRoot, video, actualSha, qa);
  return { ok: true, qa, video, qaPath, visualFlash };
}

function resolveProjectEvidence(projectRoot, declared, label) {
  if (typeof declared !== "string" || !declared.trim()) throw new Error(`${label} 缺少路径`);
  const root = path.resolve(projectRoot);
  const resolved = path.isAbsolute(declared) ? path.resolve(declared) : path.resolve(root, declared);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) throw new Error(`${label} 越出项目目录`);
  return resolved;
}

async function visualFlashQa(projectRoot, video, actualVideoSha, qa) {
  const scan = qa.visualFlashScan;
  if (!scan || typeof scan !== "object") return { ok: false, reason: "qa 缺少 visualFlashScan 报告" };
  let reportFile;
  try {
    reportFile = resolveProjectEvidence(projectRoot, scan.reportFile, "visualFlashScan.reportFile");
  } catch (error) {
    return { ok: false, reason: error.message };
  }
  if (!(await exists(reportFile))) return { ok: false, reason: "视觉闪屏扫描报告不存在" };
  let report;
  try {
    report = await readJson(reportFile);
  } catch (error) {
    return { ok: false, reason: `视觉闪屏扫描报告无法解析: ${error.message}` };
  }
  const reportSha256 = await sha256(reportFile);
  const pulses = (report.candidates || []).filter((candidate) => candidate?.classification === "transient_pulse");
  const sustained = (report.candidates || []).filter((candidate) => candidate?.classification === "sustained_change");
  const reportMatchesVideo = report.input?.sha256 === actualVideoSha;
  const qaMatchesReport = scan.reportSha256 === reportSha256;
  const qaMatchesVideo = scan.sourceSha256 === actualVideoSha && scan.sourceShaMatches === true;
  const checkPass = (qa.checks || []).some((check) => check.id === "visualFlashScan" && check.status === "pass");
  if (!reportMatchesVideo || !qaMatchesReport || !qaMatchesVideo || report.status === "transient_pulse_found" || pulses.length || !checkPass) {
    return {
      ok: false,
      reason: `视觉闪屏扫描不合格（报告视频=${reportMatchesVideo ? "匹配" : "不匹配"}，报告SHA=${qaMatchesReport ? "匹配" : "不匹配"}，瞬时脉冲=${pulses.length}，QA=${checkPass ? "通过" : "失败"}）`,
      reportFile,
      reportSha256,
      report,
      sustained
    };
  }
  return { ok: true, reportFile, reportSha256, report, sustained };
}

async function validateVisualFlashReview(projectRoot, review, media, { mode = "approval" } = {}) {
  if (!media.visualFlash?.ok) return { ok: false, message: media.visualFlash?.reason || "缺少合格的视觉闪屏扫描", evidence: [] };
  const declaration = review.visualFlashReview;
  if (!declaration || typeof declaration !== "object") {
    return { ok: false, message: "缺少 visualFlashReview：必须绑定扫描报告并处置所有持续变化", evidence: [media.visualFlash.reportFile] };
  }
  let declaredReport;
  try {
    declaredReport = resolveProjectEvidence(projectRoot, declaration.reportFile, "visualFlashReview.reportFile");
  } catch (error) {
    return { ok: false, message: error.message, evidence: [media.visualFlash.reportFile] };
  }
  const declarationMatches = declaration.videoSha256 === media.qa.sourceSha256
    && declaration.reportSha256 === media.visualFlash.reportSha256
    && declaredReport === media.visualFlash.reportFile;
  if (!declarationMatches) {
    return { ok: false, message: "visualFlashReview 与当前候选、扫描报告或 SHA 不一致", evidence: [media.visualFlash.reportFile] };
  }
  const dispositions = Array.isArray(declaration.sustainedChanges) ? declaration.sustainedChanges : [];
  const expected = media.visualFlash.sustained || [];
  const keyed = new Map(dispositions.map((entry) => [`${entry?.startFrame}:${entry?.endFrame}`, entry]));
  if (keyed.size !== dispositions.length || keyed.size !== expected.length) {
    return { ok: false, message: "visualFlashReview 必须逐条且仅处置扫描报告中的持续变化", evidence: [media.visualFlash.reportFile] };
  }
  let reviewRequired = false;
  for (const candidate of expected) {
    const entry = keyed.get(`${candidate.startFrame}:${candidate.endFrame}`);
    const midpointFrame = Number(entry?.midpointFrame);
    if (!entry || !["pending", "pass"].includes(entry.status) || !usefulString(entry.narrativeReason, 8)
      || !usefulString(entry.handoffMechanism, 8)
      || !Number.isInteger(midpointFrame) || midpointFrame < candidate.startFrame || midpointFrame > candidate.endFrame) {
      return { ok: false, message: `持续变化 ${candidate.startFrame}-${candidate.endFrame} 缺少预检结论、理由、承接机制或中点帧`, evidence: [media.visualFlash.reportFile] };
    }
    if (mode === "approval" && (entry.status !== "pass" || !usefulString(entry.reviewer, 2)
      || Number.isNaN(Date.parse(String(entry.reviewedAt || ""))))) {
      return { ok: false, message: `持续变化 ${candidate.startFrame}-${candidate.endFrame} 缺少人工结论、理由、不透明承接机制或中点帧`, evidence: [media.visualFlash.reportFile] };
    }
    if (entry.status !== "pass" || !usefulString(entry.reviewer, 2) || Number.isNaN(Date.parse(String(entry.reviewedAt || "")))) reviewRequired = true;
  }
  return { ok: true, status: reviewRequired ? "review_required" : "passed", evidence: [media.visualFlash.reportFile] };
}

async function validateFramework({ projectRoot, runbook }) {
  const frameworkPath = path.join(projectRoot, "production-docs", "framework.json");
  let framework;
  try {
    framework = await readJson(frameworkPath);
  } catch (error) {
    return { ok: false, message: `framework.json 无法解析: ${error.message}` };
  }
  const signatures = framework.fourSignatures || {};
  const missing = (runbook.requiredFourSignatures || []).filter((key) => {
    const value = signatures[key];
    return value == null || value === "" || (Array.isArray(value) && value.length === 0);
  });
  if (!['A', 'B', 'C'].includes(framework.techTier)) missing.push("techTier(A/B/C)");
  return missing.length
    ? { ok: false, message: `缺少: ${missing.join(", ")}` }
    : { ok: true, evidence: [frameworkPath] };
}

async function validateMeaningfulText({ projectRoot, step }) {
  const files = (step.machineGate?.all || []).filter((relative) => relative.endsWith(".md"));
  const failed = [];
  for (const relative of files) {
    const file = resolveInside(projectRoot, relative);
    if (!(await exists(file)) || !nonEmptyText(await readFile(file, "utf8"))) failed.push(relative);
  }
  return failed.length
    ? { ok: false, message: `文本为空、占位或过短: ${failed.join(", ")}` }
    : { ok: true, evidence: files.map((relative) => resolveInside(projectRoot, relative)) };
}

async function validateHookReview({ projectRoot }) {
  const file = path.join(projectRoot, "production-docs", "script-review.md");
  const text = await readFile(file, "utf8");
  const candidateCount = (text.match(/^\s*[123][.)、]/gm) || []).length;
  const selected = /(?:本版使用|选定|使用钩子)\s*(?:钩子)?\s*[123一二三]/.test(text);
  const visibleObject = /可见对象/.test(text);
  return candidateCount >= 3 && selected && visibleObject
    ? { ok: true, evidence: [file] }
    : { ok: false, message: "script-review.md 需有 3 个钩子、选定项和可见对象" };
}

async function validateCoverContract({ projectRoot }) {
  return checkCoverContract({
    root: projectRoot,
    contractPath: "production-docs/cover.json",
    profile: "video"
  });
}

async function validateScriptBeats({ projectRoot }) {
  const file = path.join(projectRoot, "production-docs", "script.md");
  const text = await readFile(file, "utf8");
  const beatCount = (text.match(/^---+\s*$/gm) || []).length;
  if (!nonEmptyText(text) || text.trim().length < 80 || beatCount < 1) {
    return { ok: false, message: "script.md 需至少 80 字并以 --- 切出节拍" };
  }
  const manifestPath = path.join(projectRoot, "production-docs", "narration.json");
  const narrationPath = path.join(projectRoot, "production-docs", "narration.txt");
  try {
    const manifest = await readJson(manifestPath);
    if (manifest.sourceScript) {
      const sourceScript = resolveInside(projectRoot, manifest.sourceScript);
      if (sourceScript !== file) return { ok: false, message: "narration.json.sourceScript 必须指向 production-docs/script.md" };
      await syncNarration({ scriptFile: file, narrationFile: narrationPath, check: true });
      return { ok: true, evidence: [file, manifestPath, narrationPath] };
    }
  } catch (error) {
    if (await exists(manifestPath)) return { ok: false, message: `逐字稿同源检查失败: ${error.message}` };
  }
  return { ok: true, evidence: [file] };
}

async function validateBeatMap({ projectRoot }) {
  const file = path.join(projectRoot, "production-docs", "beat-map.md");
  const text = await readFile(file, "utf8");
  const beats = (text.match(/^\|\s*beat-[^|]+\|/gmi) || []).length;
  const hasState = /非入场型状态变化|状态变化/.test(text);
  const hasSource = /证据与来源|证据：/.test(text);
  return nonEmptyText(text) && beats >= 2 && hasState && hasSource
    ? { ok: true, evidence: [file] }
    : { ok: false, message: "beat-map.md 需至少 2 拍，并记录状态变化与来源" };
}

function pilotMediaPaths(review) {
  const videoRelative = typeof review?.video === "string" && review.video.trim()
    ? review.video.trim()
    : "final/pilot/pilot.mp4";
  if (path.isAbsolute(videoRelative)) {
    throw new Error("pilot-review.video 必须是项目内相对路径");
  }

  const declaredQa = typeof review?.qaFile === "string" && review.qaFile.trim()
    ? review.qaFile.trim()
    : "";
  if (declaredQa) {
    if (path.isAbsolute(declaredQa)) throw new Error("pilot-review.qaFile 必须是项目内相对路径");
    return { videoRelative, qaRelative: declaredQa };
  }

  // Preserve the original pilot contract, while candidate reviews remain tied to
  // their sibling QA artifact instead of silently falling back to the old pilot.
  if (videoRelative === "final/pilot/pilot.mp4") {
    return { videoRelative, qaRelative: "final/pilot/qa.json" };
  }
  const parsed = path.parse(videoRelative);
  return { videoRelative, qaRelative: path.join(parsed.dir, `${parsed.name}-qa.json`) };
}

function finalMediaPaths(review) {
  const videoRelative = typeof review?.video === "string" && review.video.trim()
    ? review.video.trim()
    : "final/video.mp4";
  if (path.isAbsolute(videoRelative)) {
    throw new Error("final-review.video 必须是项目内相对路径");
  }

  const declaredQa = typeof review?.qaFile === "string" && review.qaFile.trim()
    ? review.qaFile.trim()
    : "";
  if (declaredQa) {
    if (path.isAbsolute(declaredQa)) throw new Error("final-review.qaFile 必须是项目内相对路径");
    return { videoRelative, qaRelative: declaredQa };
  }

  if (videoRelative === "final/video.mp4") {
    return { videoRelative, qaRelative: "final/qa.json" };
  }
  throw new Error("非默认终审候选必须在 final-review.qaFile 声明匹配的 QA 文件");
}

async function validatePilotProof({ projectRoot, runbook }) {
  const reviewPath = path.join(projectRoot, "production-docs", "pilot", "pilot-review.json");
  let review;
  try {
    review = await readJson(reviewPath);
  } catch (error) {
    return { ok: false, message: `pilot-review.json 无法解析: ${error.message}` };
  }
  const requiredChecks = runbook.pilotMustPass || [];
  const missingReviewSlots = requiredChecks.filter((id) => !["pending", "pass", "fail"].includes(review.checks?.[id]?.status));
  const explicitlyRejected = requiredChecks.filter((id) => review.checks?.[id]?.status === "fail");
  const checksApproved = requiredChecks.every((id) => reviewCheck(review.checks?.[id]));
  let mediaPaths;
  try {
    mediaPaths = pilotMediaPaths(review);
  } catch (error) {
    return { ok: false, message: `pilot-review 媒体路径无效: ${error.message}` };
  }
  const qa = await mediaQa(projectRoot, mediaPaths.videoRelative, mediaPaths.qaRelative);
  const videoShaMatches = qa.ok && review.videoSha256 === qa.qa.sourceSha256;
  const flashReview = qa.ok
    ? await validateVisualFlashReview(projectRoot, review, qa, { mode: "preflight" })
    : { ok: false, message: qa.reason || "媒体 QA 不可用", evidence: [] };
  const reviewerReady = review.verdict === "passed" && review.humanReviewed === true
    && typeof review.reviewer === "string" && review.reviewer.trim()
    && typeof review.reviewedAt === "string" && review.reviewedAt.trim();
  if (missingReviewSlots.length || explicitlyRejected.length || !qa.ok || !videoShaMatches || !flashReview.ok) {
    return {
      ok: false,
      evidence: [reviewPath, ...(qa.ok ? [qa.video, qa.qaPath, ...flashReview.evidence] : [])],
      message: [
        missingReviewSlots.length ? `人工检查项缺失: ${missingReviewSlots.join(", ")}` : "",
        explicitlyRejected.length ? `人工检查明确否决: ${explicitlyRejected.join(", ")}` : "",
        qa.ok ? "" : qa.reason,
        qa.ok && !videoShaMatches ? "pilot-review 与视频 SHA 不一致" : "",
        flashReview.ok ? "" : flashReview.message
      ].filter(Boolean).join("；")
    };
  }
  if (!checksApproved || !reviewerReady || flashReview.status !== "passed") {
    return {
      ok: true,
      status: "review_required",
      evidence: [reviewPath, qa.video, qa.qaPath, ...flashReview.evidence],
      message: "代表段技术预检通过，待人工签收画面、节奏与试听；可继续准备后续章节，但不得渲染完整母版或对外发布"
    };
  }
  return { ok: true, evidence: [reviewPath, qa.video, qa.qaPath, ...flashReview.evidence] };
}

function usefulString(value, min = 8) {
  return typeof value === "string" && value.trim().length >= min && !/待填写|TODO|placeholder/i.test(value);
}

const factualAuthenticity = new Set(["official_public", "primary_record", "reliable_media", "licensed_original"]);
const assetAuthenticity = new Set([...factualAuthenticity, "authorized_internal", "editorial", "generated"]);
const assetEvidenceRoles = new Set(["factual_subject", "evidence_context", "editorial_explanation", "nonfactual_concept"]);

function usesFactualAssetContract(recipes) {
  const version = Number.parseFloat(String(recipes?.schemaVersion || "0"));
  return Number.isFinite(version) && version >= 1.1;
}

function usesVisualSourceScanContract(recipes) {
  const version = Number.parseFloat(String(recipes?.schemaVersion || "0"));
  return Number.isFinite(version) && version >= 1.2;
}

function usesSourceStabilityContract(recipes) {
  const version = Number.parseFloat(String(recipes?.schemaVersion || "0"));
  return Number.isFinite(version) && version >= 1.3;
}

function isDynamicVisualAsset(asset) {
  return /\.(?:mp4|m4v|mov|mkv|webm|avi)$/i.test(String(asset?.file || ""));
}

async function validateShotFactualAssets(projectRoot, shot) {
  if (!Array.isArray(shot.factualSubjects)) {
    return `镜头 ${shot.id} 必须声明 factualSubjects；没有事实对象时使用空数组`;
  }
  const assetsByFile = new Map(shot.sourceAssets.map((asset) => [String(asset.file), asset]));
  const subjectIds = new Set();
  for (const subject of shot.factualSubjects) {
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(String(subject?.id || "")) || subjectIds.has(subject.id)
      || !usefulString(subject?.label, 2) || !usefulString(subject?.assetFile, 3)) {
      return `镜头 ${shot.id} 的 factualSubjects 必须有唯一 id、具体名称和 assetFile`;
    }
    subjectIds.add(subject.id);
    const asset = assetsByFile.get(String(subject.assetFile));
    if (!asset || asset.evidenceRole !== "factual_subject" || asset.subjectId !== subject.id
      || asset.depictsClaimedObject !== true || asset.placeholder !== false
      || !factualAuthenticity.has(asset.sourceAuthenticity)
      || /generated|editorial|placeholder|icon|concept|illustration|synthetic/i.test(String(asset.kind || ""))) {
      return `镜头 ${shot.id} 的事实对象 ${subject.label} 未绑定直接对应的真实素材`;
    }
  }
  for (const asset of shot.sourceAssets) {
    if (!assetEvidenceRoles.has(asset.evidenceRole) || !assetAuthenticity.has(asset.sourceAuthenticity)
      || !usefulString(asset.subject, 2) || typeof asset.depictsClaimedObject !== "boolean"
      || asset.placeholder !== false || !/^[a-f0-9]{64}$/i.test(String(asset.fileSha256 || ""))) {
      return `镜头 ${shot.id} 的素材 ${asset.file || "未命名"} 缺少事实角色、真实性、对象、非占位声明或 SHA`;
    }
    if (asset.depictsClaimedObject === true && (!factualAuthenticity.has(asset.sourceAuthenticity)
      || asset.evidenceRole !== "factual_subject")) {
      return `镜头 ${shot.id} 的素材 ${asset.file} 声称呈现事实对象，但来源或证据角色不合格`;
    }
    let assetFile;
    try {
      assetFile = resolveInside(projectRoot, asset.file);
    } catch (error) {
      return `镜头 ${shot.id} 的素材路径非法: ${error.message}`;
    }
    if (!(await exists(assetFile))) return `镜头 ${shot.id} 的素材文件不存在: ${asset.file}`;
    if (await sha256(assetFile) !== String(asset.fileSha256).toLowerCase()) {
      return `镜头 ${shot.id} 的素材 SHA 不匹配: ${asset.file}`;
    }
  }
  return "";
}

async function validateShotSourceRecords(projectRoot, shot) {
  for (const asset of shot.sourceAssets || []) {
    if (!usefulString(asset?.file, 3) || !usefulString(asset?.kind, 3) || !usefulString(asset?.rightsBoundary, 8)) {
      return `镜头 ${shot.id} 的素材必须记录文件、类型、公开来源或来源合同与权利边界`;
    }
    if (/^https?:\/\//.test(String(asset?.source || ""))) continue;

    const isEditorialContext = ["editorial_explanation", "nonfactual_concept"].includes(asset?.evidenceRole)
      && asset?.depictsClaimedObject === false;
    // An authorized internal record may support a bounded factual context without
    // pretending that it has a public URL. It can never stand in for a factual subject.
    const isAuthorizedInternalContext = asset?.evidenceRole === "evidence_context"
      && asset?.sourceAuthenticity === "authorized_internal"
      && asset?.depictsClaimedObject === false;
    const allowsLocalContract = isEditorialContext || isAuthorizedInternalContext;
    const contractRelative = String(asset?.sourceContract || "");
    if (!allowsLocalContract || !contractRelative.startsWith("production-docs/")
      || path.extname(contractRelative).toLowerCase() !== ".json"
      || !/^[a-f0-9]{64}$/i.test(String(asset?.sourceContractSha256 || ""))) {
      return `镜头 ${shot.id} 的素材必须记录文件、类型、公开来源或来源合同与权利边界`;
    }

    let contractFile;
    try {
      contractFile = resolveInside(projectRoot, contractRelative);
    } catch (error) {
      return `镜头 ${shot.id} 的素材来源合同路径非法: ${error.message}`;
    }
    if (!(await exists(contractFile)) || await sha256(contractFile) !== String(asset.sourceContractSha256).toLowerCase()) {
      return `镜头 ${shot.id} 的素材来源合同或 SHA 不匹配: ${contractRelative}`;
    }
  }
  return "";
}

function scanCandidateIntersectsRange(candidate, range) {
  const start = Number(candidate?.startSec);
  const end = Number(candidate?.endSec);
  return Number.isFinite(start) && Number.isFinite(end)
    && start < range.endSec && end >= range.startSec;
}

async function validateDynamicSourceFlashScans(projectRoot, shot, recipes) {
  const evidence = [];
  for (const asset of shot.sourceAssets.filter(isDynamicVisualAsset)) {
    const declaration = asset.visualFlashSource;
    if (!declaration || typeof declaration !== "object") {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 缺少 visualFlashSource 扫描绑定`, evidence };
    }
    if (usesSourceStabilityContract(recipes)) {
      const entryStrategies = new Set(["direct_safe_range", "trim_to_stable_frame", "stable_still_handoff", "opaque_bridge"]);
      const exitStrategies = new Set(["hold_then_cut", "trim_before_unsafe_frame", "stable_still_handoff", "opaque_bridge", "continuous_same_source"]);
      if (!entryStrategies.has(declaration.entryStrategy)
        || !exitStrategies.has(declaration.exitStrategy)
        || !usefulString(declaration.entryStrategyNote, 8)
        || !usefulString(declaration.exitStrategyNote, 8)) {
        return {
          ok: false,
          message: `镜头 ${shot.id} 的动态素材 ${asset.file} 必须声明可审计的入场/出场稳定策略及说明`,
          evidence
        };
      }
    }
    const range = declaration.usedRange || {};
    const startSec = Number(range.startSec);
    const endSec = Number(range.endSec);
    if (!Number.isFinite(startSec) || !Number.isFinite(endSec) || startSec < 0 || endSec <= startSec) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 必须声明有效的 usedRange（[startSec, endSec)）`, evidence };
    }
    let sourceFile;
    let reportFile;
    try {
      sourceFile = resolveInside(projectRoot, asset.file);
      reportFile = resolveInside(projectRoot, declaration.reportFile);
    } catch (error) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材扫描路径无效: ${error.message}`, evidence };
    }
    if (!(await exists(reportFile))) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材扫描报告不存在: ${declaration.reportFile}`, evidence };
    }
    let report;
    try {
      report = await readJson(reportFile);
    } catch (error) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材扫描报告无法解析: ${error.message}`, evidence };
    }
    const sourceSha256 = await sha256(sourceFile);
    const reportSha256 = await sha256(reportFile);
    if (sourceSha256 !== String(asset.fileSha256 || "").toLowerCase()
      || sourceSha256 !== String(declaration.sourceSha256 || "").toLowerCase()
      || report.input?.sha256 !== sourceSha256
      || reportSha256 !== String(declaration.reportSha256 || "").toLowerCase()) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 与闪屏报告或 SHA 不匹配`, evidence };
    }
    if (endSec > Number(report.input?.durationSec) + 0.001) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 的 usedRange 超出扫描素材时长`, evidence };
    }
    const usedRange = { startSec, endSec };
    const candidates = Array.isArray(report.candidates) ? report.candidates : [];
    const transient = candidates.filter((candidate) => candidate?.classification === "transient_pulse" && scanCandidateIntersectsRange(candidate, usedRange));
    if (transient.length) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 在实际使用范围内有瞬时闪屏: ${transient.map((candidate) => `${candidate.startFrame}-${candidate.endFrame}`).join(", ")}`, evidence };
    }
    const sustained = candidates.filter((candidate) => candidate?.classification === "sustained_change" && scanCandidateIntersectsRange(candidate, usedRange));
    const dispositions = Array.isArray(declaration.sustainedChanges) ? declaration.sustainedChanges : [];
    const keyed = new Map(dispositions.map((entry) => [`${entry?.startFrame}:${entry?.endFrame}`, entry]));
    if (keyed.size !== dispositions.length || keyed.size !== sustained.length) {
      return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 必须逐条且仅处置实际使用范围内的持续变化`, evidence };
    }
    for (const candidate of sustained) {
      const entry = keyed.get(`${candidate.startFrame}:${candidate.endFrame}`);
      const midpointFrame = Number(entry?.midpointFrame);
      if (!entry || entry.status !== "pass" || !usefulString(entry.narrativeReason, 8)
        || !usefulString(entry.handoffMechanism, 8) || !usefulString(entry.reviewer, 2)
        || Number.isNaN(Date.parse(String(entry.reviewedAt || "")))
        || !Number.isInteger(midpointFrame) || midpointFrame < candidate.startFrame || midpointFrame > candidate.endFrame) {
        return { ok: false, message: `镜头 ${shot.id} 的动态素材 ${asset.file} 的持续变化 ${candidate.startFrame}-${candidate.endFrame} 缺少人工结论、理由、承接机制或中点帧`, evidence };
      }
    }
    evidence.push(reportFile);
  }
  return { ok: true, evidence };
}

const contentTypes = new Set([
  "product_intro",
  "person_intro",
  "technology_explainer",
  "tech_hotspot_explainer",
  "company_deep_dive"
]);

const contentContractTemplateValues = new Set([
  "本片必须持续可见、可核验的对象；按题材填写产品/人物的已核验决定或作品/技术的输入输出或失效/带时间戳的科技变化。",
  "开场 8 秒内出现的真实界面、实物、原始材料、实验结果或带时间戳的更新证据。",
  "何时值得采用、这一人物的哪项选择确有证据、技术在哪些条件下失效，或热点中什么仍未知。",
  "按方法论 §3.2.2 选择本题材的开场、证据推进、收束与禁区。"
]);

function usesTypeContractV21(framework) {
  const version = Number.parseFloat(String(framework?.version || "0"));
  return Number.isFinite(version) && version >= 2.1;
}

function usesDurationContractV22(framework) {
  const version = Number.parseFloat(String(framework?.version || "0"));
  return Number.isFinite(version) && version >= 2.2;
}

function expectedDurationProfile(durationSec) {
  if (durationSec <= 180) return "short_explainer";
  if (durationSec < 600) return "standard_feature";
  return "deep_dive";
}

async function validateDurationContract({ projectRoot }) {
  let framework;
  try {
    framework = await projectFramework(projectRoot);
  } catch (error) {
    return { ok: false, message: `framework.json 无法解析: ${error.message}` };
  }
  if (!usesDurationContractV22(framework)) return { ok: true, evidence: [] };

  const missing = [];
  const durationSec = Number(framework.durationSecTarget);
  if (!Number.isFinite(durationSec) || durationSec < 60) {
    missing.push("durationSecTarget（至少 60 秒）");
  } else if (framework.durationProfile !== expectedDurationProfile(durationSec)) {
    missing.push(`durationProfile（${durationSec} 秒应为 ${expectedDurationProfile(durationSec)}）`);
  }
  if (!usefulString(framework.durationRationale, 16)) missing.push("durationRationale");

  if (Number.isFinite(durationSec) && durationSec > 180) {
    const chapters = Array.isArray(framework.chapterPlan) ? framework.chapterPlan : [];
    const chaptersReady = chapters.length >= 2 && chapters.every((chapter) => usefulString(chapter?.id, 2)
      && usefulString(chapter?.question, 6)
      && usefulString(chapter?.evidenceGoal, 6)
      && usefulString(chapter?.visibleChange, 6));
    if (!chaptersReady) missing.push("chapterPlan（每章 id、问题、证据目标、可见变化）");
  }

  if (Number.isFinite(durationSec) && durationSec > 900) {
    const split = framework.splitDecision || {};
    if (!["single", "series", "modular_master"].includes(split.decision)
      || !usefulString(split.rationale, 12)) {
      missing.push("splitDecision（15 分钟以上需选择单片/系列/可合并母版并说明理由）");
    }
  }

  return missing.length
    ? { ok: false, message: `时长合同不完整: ${missing.join("；")}` }
    : { ok: true, evidence: [path.join(projectRoot, "production-docs", "framework.json")] };
}

async function validateComparisonContract({ projectRoot }) {
  let framework;
  try {
    framework = await projectFramework(projectRoot);
  } catch (error) {
    return { ok: false, message: `framework.json 无法解析: ${error.message}` };
  }
  if (!usesDurationContractV22(framework)) return { ok: true, evidence: [] };
  const contract = framework.comparisonContract || {};
  if (contract.applicable !== true) return { ok: true, evidence: [] };

  const missing = [];
  const usefulList = (value, minimum, textMinimum = 2) => Array.isArray(value)
    && value.length >= minimum
    && value.every((item) => usefulString(item, textMinimum));
  if (!usefulList(contract.subjectsOrGeographies, 2)) missing.push("subjectsOrGeographies（至少两个主体或地区）");
  if (!usefulList(contract.dimensions, 2, 4)) missing.push("dimensions（至少两个比较维度）");
  const metrics = Array.isArray(contract.comparableMetrics) ? contract.comparableMetrics : [];
  const metricsReady = metrics.length > 0 && metrics.every((metric) => usefulString(metric?.name, 2)
    && usefulString(metric?.period, 2)
    && usefulString(metric?.unit, 1)
    && usefulString(metric?.definition, 4)
    && usefulString(metric?.sourceBoundary, 4));
  if (!metricsReady) missing.push("comparableMetrics（名称、时期、单位、定义、来源边界）");
  if (!usefulList(contract.nonComparableItems, 1, 6)) missing.push("nonComparableItems");
  if (!usefulString(contract.conclusionBoundary, 12)) missing.push("conclusionBoundary");

  return missing.length
    ? { ok: false, message: `比较合同不完整: ${missing.join("；")}` }
    : { ok: true, evidence: [path.join(projectRoot, "production-docs", "framework.json")] };
}

function usefulContentContractText(value, min = 8) {
  return usefulString(value, min) && !contentContractTemplateValues.has(String(value).trim());
}

function studySection(text, heading) {
  const start = text.indexOf(heading);
  if (start < 0) return "";
  const rest = text.slice(start + heading.length);
  const next = rest.search(/^##\s+/m);
  return next < 0 ? rest : rest.slice(0, next);
}

async function validateContentContract({ projectRoot }) {
  let framework;
  try {
    framework = await projectFramework(projectRoot);
  } catch (error) {
    return { ok: false, message: `framework.json 无法解析: ${error.message}` };
  }
  // v2.1 introduced this new-project contract. Older projects remain valid at their original gate.
  if (!usesTypeContractV21(framework)) return { ok: true, evidence: [] };

  const missing = [];
  if (!contentTypes.has(framework.contentType)) missing.push("contentType（产品/人物/技术/科技热点/公司深度五选一）");
  const contract = framework.contentContract || {};
  for (const key of ["factProtagonist", "openingEvidenceObject", "closingBoundary", "typeSpecificPlan"]) {
    if (!usefulContentContractText(contract[key])) missing.push(`contentContract.${key}`);
  }
  if (!["not_applicable", "current_event", "dated_background"].includes(contract.timeSensitivity)) {
    missing.push("contentContract.timeSensitivity");
  }
  if (contract.timeSensitivity === "current_event" && Number.isNaN(Date.parse(String(contract.observedAt || "")))) {
    missing.push("contentContract.observedAt（当前热点需要可解析观察时间）");
  }
  const evidence = Array.isArray(contract.evidenceChain) ? contract.evidenceChain : [];
  const evidenceReady = evidence.length > 0 && evidence.every((entry) => usefulContentContractText(entry?.claim, 6)
    && usefulContentContractText(entry?.evidenceObject, 6)
    && /^https?:\/\//.test(String(entry?.source || ""))
    && ["official", "primary", "named_reliable_media", "editorial_diagram"].includes(entry?.sourceType));
  if (!evidenceReady) missing.push("contentContract.evidenceChain（主张、证据对象、HTTP(S) 来源、来源类型）");

  const typeStudyPath = path.join(projectRoot, "production-docs", "type-study.md");
  let typeStudy = "";
  try {
    typeStudy = await readFile(typeStudyPath, "utf8");
  } catch {
    missing.push("production-docs/type-study.md");
  }
  if (typeStudy) {
    const declaredType = typeStudy.match(/^- 内容类型（只填一种）：\s*(\S.*)$/m)?.[1]?.trim();
    const typeMatches = declaredType === framework.contentType || declaredType === `\`${framework.contentType}\``;
    const protagonist = typeStudy.match(/^- 本片事实主角：\s*(.+)$/m)?.[1]?.trim();
    const discovery = studySection(typeStudy, "## 发现级样本池");
    const deepStudy = studySection(typeStudy, "## 深拆样本");
    const studyReason = /材料不足(?:原因)?：\s*\S+/.test(typeStudy);
    const hasDiscovery = /https?:\/\//.test(discovery) || studyReason;
    const hasDeepStudyPlan = /https?:\/\//.test(deepStudy) || /深拆(?:计划|范围|暂不进行)(?:：|\s)/.test(typeStudy) || studyReason;
    if (!typeMatches || !usefulContentContractText(protagonist, 3)) missing.push("type-study.md 的内容类型与事实主角");
    if (!hasDiscovery || !hasDeepStudyPlan) missing.push("type-study.md 的同类样本或材料不足/深拆计划");
  }
  return missing.length
    ? { ok: false, message: `新片题材合同不完整: ${missing.join("；")}` }
    : { ok: true, evidence: [path.join(projectRoot, "production-docs", "framework.json"), typeStudyPath] };
}

async function projectFramework(projectRoot) {
  return readJson(path.join(projectRoot, "production-docs", "framework.json"));
}

async function timelineBeatIds(projectRoot, relative) {
  const timeline = await readJson(resolveInside(projectRoot, relative));
  const beats = Array.isArray(timeline.beats) ? timeline.beats : [];
  return new Set(beats.map((beat) => String(beat?.id || "")).filter(Boolean));
}

async function validateShotRecipeProof({ projectRoot, step }) {
  const pilot = step?.id === 5;
  const recipeRelative = pilot ? "production-docs/pilot/shot-recipes.json" : "production-docs/shot-recipes.json";
  const timingAuthority = pilot ? "production-docs/pilot/timeline.json" : "production-docs/timeline.json";
  const file = resolveInside(projectRoot, recipeRelative);
  let recipes;
  let beatIds;
  try {
    [recipes, beatIds] = await Promise.all([readJson(file), timelineBeatIds(projectRoot, timingAuthority)]);
  } catch (error) {
    return { ok: false, message: `镜头配方无法解析: ${error.message}` };
  }
  if (recipes.timingAuthority !== timingAuthority || !Array.isArray(recipes.shots) || !recipes.shots.length) {
    return { ok: false, message: `${recipeRelative} 必须以 ${timingAuthority} 为唯一时序并至少定义一个镜头` };
  }
  const ids = new Set();
  const mappedBeats = new Set();
  const sourceFlashEvidence = [];
  for (let index = 0; index < recipes.shots.length; index += 1) {
    const shot = recipes.shots[index] || {};
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(String(shot.id || "")) || ids.has(shot.id)) {
      return { ok: false, message: `镜头 ${index + 1} 缺少唯一 id` };
    }
    ids.add(shot.id);
    if (!beatIds.has(String(shot.timelineBeatId || ""))) return { ok: false, message: `镜头 ${shot.id} 未映射至 timeline.json 的节拍` };
    mappedBeats.add(String(shot.timelineBeatId));
    if (!usefulString(shot.narrativeAction, 12) || !usefulString(shot.mainMotion, 3)
      || !usefulString(shot.startState, 8) || !usefulString(shot.endState, 8)
      || !usefulString(shot.camera?.kind, 3) || !usefulString(shot.camera?.vector, 4)) {
      return { ok: false, message: `镜头 ${shot.id} 缺少叙事动作、起止状态或相机向量` };
    }
    if (!Array.isArray(shot.sourceAssets) || !shot.sourceAssets.length) {
      return { ok: false, message: `镜头 ${shot.id} 的素材必须记录文件、类型、公开来源或来源合同与权利边界` };
    }
    const sourceRecordError = await validateShotSourceRecords(projectRoot, shot);
    if (sourceRecordError) return { ok: false, message: sourceRecordError };
    if (usesFactualAssetContract(recipes)) {
      const factualAssetError = await validateShotFactualAssets(projectRoot, shot);
      if (factualAssetError) return { ok: false, message: factualAssetError };
    }
    if (usesVisualSourceScanContract(recipes)) {
      // Schema 1.3 adds entry/exit stability strategies while keeping schema
      // 1.2 evidence readable for projects created before that contract.
      const sourceFlash = await validateDynamicSourceFlashScans(projectRoot, shot, recipes);
      if (!sourceFlash.ok) return { ok: false, message: sourceFlash.message, evidence: sourceFlashEvidence };
      sourceFlashEvidence.push(...sourceFlash.evidence);
    }
    if (!shot.transitionOut || !["shared_element", "section_boundary", "causal_cut", "hard_cut_evidence", "opaque_bridge"].includes(shot.transitionOut.mechanism) || !usefulString(shot.transitionOut.reason, 8)) {
      return { ok: false, message: `镜头 ${shot.id} 必须声明对象交接或明确的切换原因` };
    }
    if (!shot.hold || !Number.isFinite(Number(shot.hold.minSec)) || Number(shot.hold.minSec) < 0.3 || !Array.isArray(shot.hold.reviewFrames) || !shot.hold.reviewFrames.length) {
      return { ok: false, message: `镜头 ${shot.id} 必须给出至少 0.3 秒停留和审阅帧` };
    }
    if (!shot.audioAnchor || !usefulString(shot.audioAnchor.kind, 3) || !usefulString(shot.audioAnchor.cue, 4)) {
      return { ok: false, message: `镜头 ${shot.id} 缺少音频锚点` };
    }
  }
  const missingBeats = [...beatIds].filter((id) => !mappedBeats.has(id));
  if (missingBeats.length) return { ok: false, message: `以下节拍没有镜头配方: ${missingBeats.join(", ")}` };
  for (let index = 0; index < recipes.shots.length - 1; index += 1) {
    const current = recipes.shots[index];
    const next = recipes.shots[index + 1];
    if (current.transitionOut.mechanism !== "shared_element") continue;
    const shared = new Set((current.sharedObjectIds || []).map(String));
    const handed = String(current.transitionOut.sharedObjectId || "");
    if (!handed || !shared.has(handed) || !(next.sharedObjectIds || []).map(String).includes(handed)) {
      return { ok: false, message: `镜头 ${current.id} 声称 shared_element，但 ${handed || "对象"} 没有连续交接到 ${next.id}` };
    }
  }
  return { ok: true, evidence: [file, ...sourceFlashEvidence] };
}

async function readCaptureFile(projectRoot, relative, label) {
  const file = resolveInside(projectRoot, relative);
  if (!(await exists(file))) throw new Error(`${label} 不存在: ${relative}`);
  return file;
}

async function verifyHashedCaptureFile(projectRoot, entry, label) {
  if (!entry?.file || !/^[a-f0-9]{64}$/i.test(String(entry.sha256 || ""))) throw new Error(`${label} 缺少文件或 SHA`);
  const file = await readCaptureFile(projectRoot, entry.file, label);
  if (await sha256(file) !== entry.sha256) throw new Error(`${label} SHA 不匹配`);
  return file;
}

async function captureVideoInfo(file) {
  const { stdout } = await execFile("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height", "-of", "json", file]);
  const parsed = JSON.parse(stdout);
  const video = (parsed.streams || []).find((stream) => stream.codec_type === "video");
  return { width: Number(video?.width), height: Number(video?.height), durationSec: Number(parsed.format?.duration) };
}

async function validateUiCaptureProof({ projectRoot }) {
  let framework;
  try {
    framework = await projectFramework(projectRoot);
  } catch (error) {
    return { ok: false, message: `无法读取技术档位: ${error.message}` };
  }
  if (framework.techTier === "A") return { ok: true, evidence: [] };
  const file = path.join(projectRoot, "ui-capture", "layout.json");
  let layout;
  try {
    layout = await readJson(file);
  } catch (error) {
    return { ok: false, message: `档位 ${framework.techTier} 需要 ui-capture/layout.json: ${error.message}` };
  }
  const viewport = layout.viewport || {};
  if (Number(viewport.width) !== 1920 || Number(viewport.height) !== 1080 || Number(viewport.deviceScaleFactor) < 1) {
    return { ok: false, message: "产品操作采集必须固定为 1920×1080，且记录 deviceScaleFactor" };
  }
  if (layout.captureBoundary?.authentication !== "none" || layout.captureBoundary?.publicOnly !== true) {
    return { ok: false, message: "产品操作采集必须声明无认证、仅公开页面边界" };
  }
  const clips = Array.isArray(layout.operationClips) ? layout.operationClips : [];
  if (!clips.length) return { ok: false, message: `档位 ${framework.techTier} 需要至少一段真实公开 UI 操作录制` };
  try {
    for (const clip of clips) {
      if (!usefulString(clip?.id, 2) || !/^https?:\/\//.test(String(clip?.url || "")) || !Array.isArray(clip?.actions) || !clip.actions.length) {
        throw new Error("操作片段缺少 id、公开 URL 或受控 actions");
      }
      if (!clip.actions.some((action) => ["click", "focus", "scrollIntoView", "scrollBy"].includes(action?.type))) {
        throw new Error(`操作片段 ${clip.id} 未记录实际滚动、点击或焦点动作`);
      }
      await verifyHashedCaptureFile(projectRoot, clip.before, `操作片段 ${clip.id} 前态`);
      await verifyHashedCaptureFile(projectRoot, clip.after, `操作片段 ${clip.id} 后态`);
      const video = await verifyHashedCaptureFile(projectRoot, clip.video, `操作片段 ${clip.id} 视频`);
      const info = await captureVideoInfo(video);
      if (info.width !== 1920 || info.height !== 1080 || !Number.isFinite(info.durationSec) || info.durationSec < 1) {
        throw new Error(`操作片段 ${clip.id} 不是可用的 1920×1080 视频`);
      }
    }
  } catch (error) {
    return { ok: false, message: error.message };
  }
  return { ok: true, evidence: [file] };
}

async function validateReferenceStudy({ projectRoot }) {
  let framework;
  const file = path.join(projectRoot, "production-docs", "reference-study.json");
  let study;
  try {
    [framework, study] = await Promise.all([projectFramework(projectRoot), readJson(file)]);
  } catch (error) {
    return { ok: false, message: `参考片研究无法解析: ${error.message}` };
  }
  if (framework.techTier !== "C" && study.status === "not_used") return { ok: true, evidence: [file] };
  if (study.status !== "completed" || !Array.isArray(study.studies) || !study.studies.length) {
    return { ok: false, message: "档位 C 或已声明参考片的项目必须完成 reference-study.json" };
  }
  try {
    for (const entry of study.studies) {
      if (!usefulString(entry?.id, 2) || !/^https?:\/\//.test(String(entry?.reference?.url || "")) || !usefulString(entry?.reference?.rightsBoundary, 12) || !usefulString(entry?.reference?.retrievedAt, 10)) {
        throw new Error("参考片条目缺少来源 URL、取得时间或权利边界");
      }
      if (!Array.isArray(entry.samples) || !entry.samples.length || !entry.samples.every((sample) => usefulString(sample?.timecode, 4) && usefulString(sample?.mechanism, 8) && usefulString(sample?.adoptedMechanism, 8) && usefulString(sample?.rejectedSkin, 4))) {
        throw new Error(`参考片 ${entry.id} 缺少带时间码的机制拆解`);
      }
      if (!Array.isArray(entry.recipeMappings) || !entry.recipeMappings.length || !entry.recipeMappings.every((mapping) => usefulString(mapping?.recipeId, 2) && usefulString(mapping?.referenceTimecode, 4) && Array.isArray(mapping?.ownReviewFrames) && mapping.ownReviewFrames.length)) {
        throw new Error(`参考片 ${entry.id} 缺少映射至自有镜头配方和审阅帧的证据`);
      }
      if (entry.humanComparison?.status !== "pass" || !usefulString(entry.humanComparison?.reviewer, 2) || !usefulString(entry.humanComparison?.reviewedAt, 10) || !usefulString(entry.humanComparison?.note, 12)) {
        throw new Error(`参考片 ${entry.id} 缺少人工机制对比结论`);
      }
    }
  } catch (error) {
    return { ok: false, message: error.message };
  }
  return { ok: true, evidence: [file] };
}

async function validateNarrationProof({ projectRoot }) {
  const manifestPath = path.join(projectRoot, "production-docs", "narration.json");
  const reviewPath = path.join(projectRoot, "audio", "tts-review.json");
  let manifest;
  let review;
  try {
    [manifest, review] = await Promise.all([readJson(manifestPath), readJson(reviewPath)]);
  } catch (error) {
    return { ok: false, message: `旁白记录无法解析: ${error.message}` };
  }
  const audioRelative = manifest.audioFile || "audio/narration.mp3";
  let audio;
  try {
    audio = resolveInside(projectRoot, audioRelative);
  } catch (error) {
    return { ok: false, message: error.message };
  }
  if (!(await exists(audio))) return { ok: false, message: `旁白文件不存在: ${audioRelative}` };
  const fingerprint = await sha256(audio);
  const samples = ["opening", "middle", "ending"];
  const reviewsPassed = samples.every((id) => reviewCheck(review.samples?.[id]));
  const reviewerReady = review.verdict === "passed" && review.humanReviewed === true
    && typeof review.reviewer === "string" && review.reviewer.trim()
    && typeof review.reviewedAt === "string" && review.reviewedAt.trim();
  const selection = review.selection || {};
  const manifestPerformance = manifest.performance || {};
  const reviewPerformance = review.performance || {};
  let segmentationReady = false;
  let segmentationMessage = "缺少可还原原稿的长旁白分段/气口记录";
  try {
    const sourceRelative = String(manifest.sourceText || "");
    const sourcePath = resolveInside(projectRoot, sourceRelative);
    const normalizedSource = normalizeNarrationText(await readFile(sourcePath, "utf8"));
    const segmentation = manifest.segmentation || {};
    const segments = Array.isArray(manifest.segments) ? manifest.segments : [];
    // This proof was added after short-form projects existed. Do not retroactively
    // invalidate a legacy one-request track; any declared segmentation, or text
    // beyond the known 1200-character request ceiling, must prove every boundary.
    if (!segments.length && !manifest.segmentation && normalizedSource.length <= 1200) {
      segmentationReady = true;
      segmentationMessage = "legacy single-request narration";
    } else {
    const reconstructed = segments.map((segment, index) => {
      const requestText = String(segment?.requestText || "");
      const requestHashMatches = requestText.length === Number(segment?.requestChars)
        && sha256Text(requestText) === String(segment?.requestTextSha256 || "");
      if (!requestText || !requestHashMatches || Number(segment?.ttsChars) !== requestText.length) {
        throw new Error(`第 ${index + 1} 段请求文本或 TTS 字符数不匹配`);
      }
      if (index === segments.length - 1) return requestText;
      const boundary = segment?.boundaryAfter || {};
      const whitespace = String(boundary.sourceWhitespace || "");
      const boundaryHashMatches = whitespace.length === Number(boundary.sourceWhitespaceChars)
        && sha256Text(whitespace) === String(boundary.sourceWhitespaceSha256 || "");
      const silenceSec = Number(boundary.insertedSilenceSec);
      if (!boundaryHashMatches || !Number.isFinite(silenceSec) || silenceSec <= 0) {
        throw new Error(`第 ${index + 1} 段接缝气口记录不完整`);
      }
      return `${requestText}${whitespace}`;
    }).join("");
    const actualSha = sha256Text(normalizedSource);
    segmentationReady = Boolean(segments.length)
      && actualSha === String(manifest.sourceTextSha256 || "")
      && actualSha === String(segmentation.sourceTextSha256 || "")
      && actualSha === String(segmentation.reconstructedTextSha256 || "")
      && reconstructed === normalizedSource
      && segmentation.reconstructedMatchesSource === true;
    segmentationMessage = segmentationReady
      ? ""
      : "分段请求文本、边界气口与规范化原稿 SHA 必须完全一致";
    }
  } catch (error) {
    segmentationMessage = `分段/气口证据不可用: ${error.message}`;
  }
  const performanceMatchesRequest = typeof manifestPerformance.delivery === "string"
    && manifestPerformance.delivery.trim().length >= 12
    && manifestPerformance.delivery === reviewPerformance.delivery
    && Array.isArray(manifestPerformance.emphasisPhrases)
    && JSON.stringify(manifestPerformance.emphasisPhrases) === JSON.stringify(reviewPerformance.emphasisPhrases)
    && typeof manifestPerformance.pausePolicy === "string"
    && manifestPerformance.pausePolicy === reviewPerformance.pausePolicy
    && Array.isArray(manifestPerformance.contextTexts)
    && manifestPerformance.contextTexts.length > 0;
  const manifestRequestPolicy = manifest.requestPolicy || {};
  const manifestRequestReady = manifestRequestPolicy.providerTextCache === false
    && String(manifestRequestPolicy.performanceRequestFingerprint || "")
      === performanceRequestFingerprint(manifestPerformance);
  let selectionReady = false;
  let selectionMessage = "";
  try {
    const auditionRelative = String(selection.auditionReviewFile || "");
    const auditionPath = resolveInside(projectRoot, auditionRelative);
    const audition = await readJson(auditionPath);
    const auditionShaMatches = selection.auditionReviewSha256 === await sha256(auditionPath);
    const selectedLabel = String(selection.selectedLabel || "");
    const auditionCandidates = Array.isArray(audition.candidates) ? audition.candidates : [];
    const rawAudioShas = new Set();
    const candidatesReady = auditionCandidates.length >= 2 && auditionCandidates.length <= 5
      && auditionCandidates.every((candidate) => {
        const sourceTake = candidate?.sourceTake || {};
        const rawAudioSha = String(sourceTake.rawAudioSha256 || "").toLowerCase();
        const request = sourceTake.request || {};
        if (!/^[a-f0-9]{64}$/.test(rawAudioSha) || rawAudioShas.has(rawAudioSha)) return false;
        rawAudioShas.add(rawAudioSha);
        return typeof candidate?.label === "string" && candidate.label.trim()
          && typeof sourceTake.voice === "string" && sourceTake.voice.trim()
          && Number.isFinite(Number(sourceTake.speedRatio))
          && request.providerTextCache === false
          && String(request.sectionId || "") === String(sourceTake.performance?.sectionId || "")
          && String(request.performanceFingerprint || "") === performanceRequestFingerprint(sourceTake.performance || {});
      });
    const selected = auditionCandidates.find((candidate) => candidate?.label === selectedLabel);
    const selectionApproved = ["selected_for_pilot", "selected_for_final"].includes(audition.status)
      && String(audition.selection?.selectedLabel || "") === selectedLabel
      && typeof audition.reviewer === "string" && audition.reviewer.trim()
      && typeof audition.reviewedAt === "string" && audition.reviewedAt.trim()
      && selected?.listenerReview?.decision === "selected";
    const voiceMatches = String(selection.selectedVoice?.id || "")
      && String(selection.selectedVoice?.id) === String(manifest.voice?.id || "")
      && String(selection.selectedVoice?.id) === String(selected?.sourceTake?.voice || "");
    const speedMatches = Number.isFinite(Number(manifest.speedRatio))
      && Number(manifest.speedRatio) === Number(selected?.sourceTake?.speedRatio);
    const sourceTextSha = String(manifest.sourceTextSha256 || "");
    const sameTextMatches = sourceTextSha && sourceTextSha === String(selection.sameTextSha256 || "")
      && sourceTextSha === String(audition.sourceTextSha256 || "");
    const performanceReady = typeof review.performance?.delivery === "string" && review.performance.delivery.trim().length >= 12
      && Array.isArray(review.performance?.emphasisPhrases)
      && typeof review.performance?.pausePolicy === "string" && review.performance.pausePolicy.trim().length >= 6;
    const selectedPerformanceMatches = performanceSignature(selected?.sourceTake?.performance)
      === performanceSignature(manifestPerformance);
    const selectedRequest = selected?.sourceTake?.request || {};
    const selectedRequestMatches = selectedRequest.providerTextCache === false
      && String(selectedRequest.sectionId || "") === String(selected?.sourceTake?.performance?.sectionId || "")
      && String(selectedRequest.performanceFingerprint || "")
        === performanceRequestFingerprint(selected?.sourceTake?.performance || {})
      && String(selectedRequest.performanceFingerprint || "")
        === String(manifestRequestPolicy.performanceRequestFingerprint || "");
    selectionReady = auditionShaMatches && candidatesReady && selectionApproved && voiceMatches && speedMatches && sameTextMatches
      && selection.selectedVoice?.adultConfirmed === true && performanceReady && selectedPerformanceMatches && selectedRequestMatches;
    if (!selectionReady) {
      selectionMessage = !candidatesReady
        ? "盲听包必须包含 2–5 条关闭文本缓存、请求身份完整且原始音频 SHA 互异的候选"
        : !selectedPerformanceMatches
        ? "最终 TTS 表演意图必须与被选中盲听候选的实际请求一致"
        : !speedMatches
          ? "最终 TTS 语速必须与被选中盲听候选的实际语速一致"
          : !selectedRequestMatches
          ? "被选中盲听候选必须证明关闭文本缓存，且其请求身份与最终单轨一致"
          : "选声证据必须匹配同稿盲听包 SHA、人工选中标签、正式 voice ID、成人确认与表演意图";
    }
  } catch (error) {
    selectionMessage = `选声证据不可用: ${error.message}`;
  }
  let probe;
  try {
    probe = await ffprobeAudio(audio);
  } catch {
    return { ok: false, message: "ffprobe 无法读取旁白音频" };
  }
  const durationMatches = Number.isFinite(probe.durationSec) && probe.durationSec > 0
    && Math.abs(Number(manifest.measured?.durationSec) - probe.durationSec) <= 0.15;
  const fingerprintMatches = manifest.measured?.sha256 === fingerprint && review.audioSha256 === fingerprint;
  const singleTrack = manifest.trackCount === 1 && audioRelative === "audio/narration.mp3";
  if (!singleTrack || !fingerprintMatches || !durationMatches || !probe.audio || !reviewsPassed || !reviewerReady || !selectionReady || !performanceMatchesRequest || !manifestRequestReady || !segmentationReady) {
    const diagnostics = [selectionMessage, segmentationMessage].filter(Boolean).join("；");
    return { ok: false, message: `需单轨旁白、实测时长/SHA、可读音频、同稿选声、关闭缓存的实际 TTS 请求、可还原的分段气口与三段人工试听结论${diagnostics ? `；${diagnostics}` : ""}` };
  }
  return { ok: true, evidence: [manifestPath, audio, reviewPath] };
}

async function validateSfxMap({ projectRoot }) {
  const file = path.join(projectRoot, "production-docs", "sfx-map.json");
  try {
    const value = await readJson(file);
    if (value.status === "skipped") return { ok: true, status: "skipped", evidence: [file] };
    const activeEvents = Array.isArray(value.events) && value.events.length > 0
      && value.events.every((event) => event.enabled !== false && event.file && event.action && event.license);
    return activeEvents
      ? { ok: true, evidence: [file] }
      : { ok: false, message: "sfx-map.json 需显式 status: skipped，或提供已启用且有文件、动作、许可证的 events" };
  } catch (error) {
    return { ok: false, message: `sfx-map.json 无法解析: ${error.message}` };
  }
}

async function validateReleaseCoverProof({ projectRoot }) {
  const distributionPath = path.join(projectRoot, "production-docs", "distribution.json");
  if (!(await exists(distributionPath))) return { ok: true, evidence: [] };
  let distribution;
  try {
    distribution = await readJson(distributionPath);
  } catch (error) {
    return { ok: false, message: `distribution.json 无法解析: ${error.message}` };
  }
  if (!Array.isArray(distribution.targets) || distribution.targets.length === 0) {
    return { ok: true, evidence: [distributionPath] };
  }
  const result = await checkCoverRelease({ projectRoot });
  return result.ok
    ? { ok: true, evidence: result.evidence }
    : { ok: false, message: result.message, evidence: result.evidence };
}

function declaredProofContract(value, expected) {
  const declared = value?.contract ?? value?.version;
  if (declared == null || String(declared).trim() === "") return { active: false };
  return String(declared).trim() === expected
    ? { active: true }
    : { active: true, error: `不支持的合同 ${String(declared)}` };
}

function contractFile(value) {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return value.file;
  return "";
}

function compactCaptionText(value) {
  return String(value || "")
    .normalize("NFC")
    // `---` separates script beats. It is intentionally absent from the spoken
    // narration and must not force an impossible on-screen caption.
    .replace(/^---+\s*$/gmu, "")
    .replace(/\s+/gu, "");
}

function normalizedCaptionSegment(value) {
  return String(value || "").normalize("NFC").trim();
}

async function validateCaptionSourceProof({ projectRoot, step }) {
  const timelineCandidates = (step.machineGate?.all || [])
    .filter((relative) => /(?:^|\/)timeline\.json$/.test(relative));
  if (!timelineCandidates.length) timelineCandidates.push("production-docs/timeline.json");

  const evidence = [];
  for (const timelineRelative of [...new Set(timelineCandidates)]) {
    const timelinePath = resolveInside(projectRoot, timelineRelative);
    if (!(await exists(timelinePath))) continue;
    let timeline;
    try {
      timeline = await readJson(timelinePath);
    } catch (error) {
      return { ok: false, message: `${timelineRelative} 无法解析: ${error.message}` };
    }
    const declaration = declaredProofContract(timeline.captionContract, "caption-source-proof@1");
    if (!declaration.active) continue;
    if (declaration.error) return { ok: false, message: declaration.error, evidence: [timelinePath] };
    evidence.push(timelinePath);

    const timelineVersion = Number.parseFloat(String(timeline.schemaVersion || "0"));
    if (!Number.isFinite(timelineVersion) || timelineVersion < 1.2) {
      return { ok: false, message: `${timelineRelative} 声明字幕同源合同后 schemaVersion 必须不低于 1.2`, evidence };
    }
    const authoritativeRelative = contractFile(timeline.captionContract?.authoritativeText);
    const captionsRelative = contractFile(timeline.captionContract?.captionsFile || timeline.captionContract?.captions);
    const asr = timeline.captionContract?.asr;
    if (timeline.captionContract?.sourceRole !== "reviewed_narration"
      || authoritativeRelative !== "production-docs/narration.txt") {
      return { ok: false, message: "字幕唯一文字源必须声明为 production-docs/narration.txt（reviewed_narration）", evidence };
    }
    if (!captionsRelative || !asr || asr.role !== "timing_only" || !contractFile(asr)) {
      return { ok: false, message: "captionContract 必须指向结构化 captions，并把 ASR 明确声明为 timing_only", evidence };
    }

    let authoritativePath;
    let captionsPath;
    let asrPath;
    try {
      authoritativePath = resolveInside(projectRoot, authoritativeRelative);
      captionsPath = resolveInside(projectRoot, captionsRelative);
      asrPath = resolveInside(projectRoot, contractFile(asr));
    } catch (error) {
      return { ok: false, message: error.message, evidence };
    }
    if (!(await exists(authoritativePath)) || !(await exists(captionsPath)) || !(await exists(asrPath))) {
      return { ok: false, message: "审核旁白、结构化字幕或 ASR 时间证据不存在", evidence };
    }

    let captions;
    let authoritativeText;
    try {
      [captions, authoritativeText] = await Promise.all([
        readJson(captionsPath),
        readFile(authoritativePath, "utf8")
      ]);
    } catch (error) {
      return { ok: false, message: `字幕同源证据无法解析: ${error.message}`, evidence };
    }
    const captionVersion = Number.parseFloat(String(captions.schemaVersion || "0"));
    const segments = Array.isArray(captions.segments) ? captions.segments : [];
    const authoritativeSha = await sha256(authoritativePath);
    const declaredAuthoritative = contractFile(captions.authoritativeText);
    if (!Number.isFinite(captionVersion) || captionVersion < 1
      || captions.authoritativeTextSha256 !== authoritativeSha
      || (declaredAuthoritative && declaredAuthoritative !== authoritativeRelative)
      || !segments.length) {
      return { ok: false, message: "captions.json 必须绑定审核旁白路径/SHA，并包含结构化 segments", evidence: [...evidence, authoritativePath, captionsPath, asrPath] };
    }

    let previousEndSec = -Infinity;
    let previousSourceEnd = 0;
    let assembled = "";
    for (const [index, segment] of segments.entries()) {
      const startSec = Number(segment?.startSec);
      const endSec = Number(segment?.endSec);
      const sourceStart = Number(segment?.sourceTextStart);
      const sourceEnd = Number(segment?.sourceTextEnd);
      const captionText = String(segment?.text || "");
      const sourceSliceValid = Number.isInteger(sourceStart) && Number.isInteger(sourceEnd)
        && sourceStart >= previousSourceEnd && sourceEnd > sourceStart && sourceEnd <= authoritativeText.length;
      const timeValid = Number.isFinite(startSec) && Number.isFinite(endSec)
        && startSec >= 0 && endSec > startSec && startSec >= previousEndSec;
      const skippedSource = sourceSliceValid
        ? authoritativeText.slice(previousSourceEnd, sourceStart)
        : "invalid";
      const sourceSlice = sourceSliceValid
        ? authoritativeText.slice(sourceStart, sourceEnd)
        : "";
      if (!captionText.trim() || /[\r\n]/.test(captionText) || !timeValid || !sourceSliceValid
        || compactCaptionText(skippedSource) !== ""
        || normalizedCaptionSegment(captionText) !== normalizedCaptionSegment(sourceSlice)) {
        return {
          ok: false,
          message: `字幕段 ${index + 1} 必须按时间递增、保持单行，并逐字映射审核旁白的连续区间`,
          evidence: [...evidence, authoritativePath, captionsPath, asrPath]
        };
      }
      assembled += captionText;
      previousEndSec = endSec;
      previousSourceEnd = sourceEnd;
    }
    if (compactCaptionText(authoritativeText.slice(previousSourceEnd)) !== ""
      || compactCaptionText(assembled) !== compactCaptionText(authoritativeText)) {
      return {
        ok: false,
        message: "拼接后的字幕正文必须与审核旁白完整一致；不得使用 ASR 识别文字、替换表或漏字幕",
        evidence: [...evidence, authoritativePath, captionsPath, asrPath]
      };
    }
    evidence.push(authoritativePath, captionsPath, asrPath);
  }
  return { ok: true, evidence };
}

function isRepresentativeScope(scope) {
  return /(?:representative[_-]segment|pilot)/i.test(String(scope || ""));
}

async function validateRepairProof({ projectRoot, runbook }) {
  const registerPath = path.join(projectRoot, "production-docs", "repair-register.json");
  if (!(await exists(registerPath))) return { ok: true, evidence: [] };
  let register;
  try {
    register = await readJson(registerPath);
  } catch (error) {
    return { ok: false, message: `repair-register.json 无法解析: ${error.message}` };
  }
  const declaration = declaredProofContract(register, "repair-proof@1");
  if (!declaration.active) return { ok: true, evidence: [registerPath] };
  if (declaration.error) return { ok: false, message: declaration.error, evidence: [registerPath] };
  if (!/^1(?:\.|$)/.test(String(register.schemaVersion || ""))) {
    return { ok: false, message: "repair-proof@1 需要 schemaVersion 1.x", evidence: [registerPath] };
  }

  const mediaScopes = register.mediaScopes;
  const issues = Array.isArray(register.issues) ? register.issues : null;
  if (!mediaScopes || typeof mediaScopes !== "object" || Array.isArray(mediaScopes) || !issues) {
    return { ok: false, message: "repair-register.json 必须声明 mediaScopes 和 issues", evidence: [registerPath] };
  }
  const policy = runbook.scope?.revisionPolicy || {};
  const blocking = new Set(policy.blockingSeverities || ["release_blocker", "major"]);
  const accepted = new Set(policy.acceptedStatuses || ["verified", "waived"]);
  const allowedStatuses = new Set(["open", "in_progress", "fixed_pending_verification", ...accepted]);
  const ids = new Set();
  const evidence = [registerPath];
  const failures = [];

  for (const [index, issue] of issues.entries()) {
    const label = usefulString(issue?.id, 2) ? issue.id.trim() : `第 ${index + 1} 项`;
    if (!usefulString(issue?.id, 2) || ids.has(issue.id)) {
      failures.push(`${label} 缺少唯一 id`);
      continue;
    }
    ids.add(issue.id);
    if (!allowedStatuses.has(issue.status)) {
      failures.push(`${label} 状态无效`);
      continue;
    }
    const scope = String(issue.scope || "");
    const media = mediaScopes[scope];
    if (!scope || !media || typeof media !== "object") {
      failures.push(`${label} 未绑定已声明 mediaScope`);
      continue;
    }
    if (blocking.has(issue.severity) && !accepted.has(issue.status)) {
      failures.push(`${label} 仍为 ${issue.status}，${issue.severity} 未完成`);
      continue;
    }
    if (!accepted.has(issue.status)) continue;

    let mediaPath;
    try {
      mediaPath = resolveInside(projectRoot, media.mediaFile);
    } catch (error) {
      failures.push(`${label} 的当前媒体路径无效: ${error.message}`);
      continue;
    }
    if (!(await exists(mediaPath))) {
      failures.push(`${label} 绑定的当前媒体不存在`);
      continue;
    }
    const actualMediaSha = await sha256(mediaPath);
    if (!/^[a-f0-9]{64}$/i.test(String(media.mediaSha256 || "")) || media.mediaSha256 !== actualMediaSha) {
      failures.push(`${label} 的 mediaScope SHA 与当前媒体不一致`);
      continue;
    }
    evidence.push(mediaPath);

    if (issue.status === "waived") {
      const waiver = issue.waiver || {};
      if (!usefulString(waiver.reviewer, 2) || !usefulString(waiver.reason, 12)
        || Number.isNaN(Date.parse(String(waiver.reviewedAt || "")))
        || waiver.mediaSha256 !== actualMediaSha) {
        failures.push(`${label} 的 waiver 必须具名、说明理由并绑定当前媒体 SHA`);
      }
      continue;
    }

    const issueEvidence = Array.isArray(issue.evidence) ? issue.evidence : [];
    const kinds = new Set(issueEvidence.map((entry) => entry?.kind));
    if (!kinds.has("machine") || !kinds.has("human")) {
      failures.push(`${label} 的 verified 结论必须同时有 machine 和 human 证据`);
      continue;
    }
    for (const item of issueEvidence) {
      if (!["machine", "human"].includes(item?.kind)
        || item.scope !== scope || item.mediaSha256 !== actualMediaSha
        || (scope === "full_film" && isRepresentativeScope(item.scope))) {
        failures.push(`${label} 的证据未绑定同一 scope 和当前媒体 SHA；代表段不得证明 full_film`);
        break;
      }
      let itemPath;
      try {
        itemPath = resolveInside(projectRoot, item.file);
      } catch (error) {
        failures.push(`${label} 的证据路径无效: ${error.message}`);
        break;
      }
      if (!(await exists(itemPath)) || item.fileSha256 !== await sha256(itemPath)) {
        failures.push(`${label} 的证据文件不存在或 SHA 不匹配`);
        break;
      }
      evidence.push(itemPath);
    }
  }

  return failures.length
    ? { ok: false, message: failures.join("；"), evidence }
    : { ok: true, evidence };
}

async function validateFinalReviewProof({ projectRoot }) {
  const reviewPath = path.join(projectRoot, "production-docs", "final-review.json");
  const frameReviewPath = path.join(projectRoot, "production-docs", "frame-review.md");
  let review;
  try {
    review = await readJson(reviewPath);
  } catch (error) {
    return { ok: false, message: `final-review.json 无法解析: ${error.message}` };
  }
  let mediaPaths;
  try {
    mediaPaths = finalMediaPaths(review);
  } catch (error) {
    return { ok: false, message: `final-review 媒体路径无效: ${error.message}`, evidence: [reviewPath, frameReviewPath] };
  }
  const qa = await mediaQa(projectRoot, mediaPaths.videoRelative, mediaPaths.qaRelative);
  const gates = ["facts", "spoken", "rhythm", "sync", "visual", "mix"];
  const missing = gates.filter((id) => !reviewCheck(review.gates?.[id]));
  const frameReview = await readFile(frameReviewPath, "utf8");
  const videoShaMatches = qa.ok && review.videoSha256 === qa.qa.sourceSha256;
  const flashReview = qa.ok
    ? await validateVisualFlashReview(projectRoot, review, qa)
    : { ok: false, message: qa.reason || "媒体 QA 不可用", evidence: [] };
  const reviewerReady = review.verdict === "passed" && review.humanReviewed === true
    && typeof review.reviewer === "string" && review.reviewer.trim()
    && typeof review.reviewedAt === "string" && review.reviewedAt.trim();
  if (missing.length || !qa.ok || !videoShaMatches || !flashReview.ok || !reviewerReady || !/时间码|帧/.test(frameReview)) {
    return {
      ok: false,
      message: flashReview.ok
        ? "六道终审需逐门时间码、人工结论和匹配成片 QA"
        : `六道终审闪屏预检失败：${flashReview.message}`,
      evidence: qa.ok ? [reviewPath, frameReviewPath, qa.video, qa.qaPath, ...flashReview.evidence] : [reviewPath, frameReviewPath]
    };
  }
  return { ok: true, evidence: [reviewPath, frameReviewPath, qa.video, qa.qaPath, ...flashReview.evidence] };
}

const validators = {
  "framework-signatures": validateFramework,
  "content-contract": validateContentContract,
  "duration-contract": validateDurationContract,
  "comparison-contract": validateComparisonContract,
  "meaningful-text": validateMeaningfulText,
  "hook-review": validateHookReview,
  "cover-contract": validateCoverContract,
  "script-beats": validateScriptBeats,
  "beat-map": validateBeatMap,
  "shot-recipe-proof": validateShotRecipeProof,
  "ui-capture-proof": validateUiCaptureProof,
  "reference-study-proof": validateReferenceStudy,
  "pilot-proof": validatePilotProof,
  "narration-proof": validateNarrationProof,
  "sfx-map": validateSfxMap,
  "caption-source-proof": validateCaptionSourceProof,
  "release-cover-proof": validateReleaseCoverProof,
  "final-review-proof": validateFinalReviewProof,
  "repair-proof": validateRepairProof
};

async function checkStep(projectRoot, runbook, step) {
  const machineGate = step.machineGate || {};
  const missing = [];
  const evidence = [];
  for (const relative of machineGate.all || []) {
    const file = resolveInside(projectRoot, relative);
    if (await exists(file)) evidence.push(file);
    else missing.push(relative);
  }
  if (missing.length) {
    return { id: step.id, name: step.name, status: machineGate.optional ? "skipped" : "failed", missing, evidence };
  }

  const validation = [];
  let skipped = false;
  let reviewRequired = false;
  for (const validatorId of machineGate.validators || []) {
    const validator = validators[validatorId];
    if (!validator) return {
      id: step.id,
      name: step.name,
      status: "failed",
      missing: [`runbook 未知 validator: ${validatorId}`],
      evidence
    };
    const result = await validator({ projectRoot, runbook, step });
    validation.push({ id: validatorId, ...result });
    if (!result.ok) return {
      id: step.id,
      name: step.name,
      status: machineGate.optional ? "failed" : "failed",
      missing: [result.message || `validator failed: ${validatorId}`],
      evidence: [...evidence, ...(result.evidence || [])],
      validation
    };
    if (result.status === "skipped") skipped = true;
    if (result.status === "review_required") reviewRequired = true;
    evidence.push(...(result.evidence || []));
  }
  return { id: step.id, name: step.name, status: skipped ? "skipped" : reviewRequired ? "review_required" : "passed", missing: [], evidence, validation };
}

async function atomicWriteJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temp, file);
}

export async function checkProject(projectDirectory, { writeState = false, runbookPath = defaultRunbookPath } = {}) {
  const projectRoot = path.resolve(projectDirectory);
  const runbook = await readJson(runbookPath);
  if (!Array.isArray(runbook.steps) || !runbook.steps.length) throw new Error("runbook.steps 为空");
  const steps = [];
  for (const step of runbook.steps) steps.push(await checkStep(projectRoot, runbook, step));

  let currentContiguousStep = -1;
  let productionReadyThroughStep = -1;
  for (const result of steps) {
    const optional = Boolean(runbook.steps.find((step) => step.id === result.id)?.machineGate?.optional);
    if (optional) continue;
    if (result.status === "passed") currentContiguousStep = result.id;
    else break;
  }
  for (const result of steps) {
    const optional = Boolean(runbook.steps.find((step) => step.id === result.id)?.machineGate?.optional);
    if (optional) continue;
    if (result.status === "passed" || result.status === "review_required") productionReadyThroughStep = result.id;
    else break;
  }
  const state = {
    schemaVersion: "1.0",
    generatedBy: "video-gate.mjs",
    runbook: { id: runbook.id, version: runbook.version },
    checkedAt: new Date().toISOString(),
    currentContiguousStep,
    productionReadyThroughStep,
    steps: steps.map((step) => ({
      ...step,
      evidence: [...new Set(relativeEvidence(projectRoot, step.evidence))]
    }))
  };
  if (writeState) await atomicWriteJson(path.join(projectRoot, "workflow-state.json"), state);
  return { projectRoot, runbook, state };
}

export function formatGateReport({ projectRoot, state }) {
  const lines = [
    `项目: ${projectRoot}`,
    `runbook: ${state.runbook.id}@${state.runbook.version}`,
    ""
  ];
  for (const step of state.steps) {
    const mark = step.status === "passed" ? "PASS" : step.status === "skipped" ? "SKIP" : step.status === "review_required" ? "REVIEW" : "FAIL";
    const detail = step.missing?.length ? ` — ${step.missing.join("；")}` : "";
    lines.push(`[${String(step.id).padStart(2, "0")}] ${mark}  ${step.name}${detail}`);
  }
  lines.push("");
  lines.push(`签收完成至步骤: ${state.currentContiguousStep}`);
  lines.push(`制作可继续至步骤: ${state.productionReadyThroughStep}`);
  return lines.join("\n");
}

function parseArgs(argv) {
  const options = { writeState: false, json: false, expectStep: null, projectDirectory: null };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--write-state") options.writeState = true;
    else if (arg === "--json") options.json = true;
    else if (arg === "--expect-step") {
      const value = argv[index + 1];
      if (value == null) fail("--expect-step 需要 0–10 的整数");
      options.expectStep = Number(value);
      index += 1;
    } else if (arg.startsWith("--expect-step=")) options.expectStep = Number(arg.slice("--expect-step=".length));
    else if (arg.startsWith("--")) fail(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional[0] === "check") positional.shift();
  if (positional.length !== 1) fail("用法: node video-gate.mjs check <视频目录> [--expect-step N] [--write-state] [--json]");
  options.projectDirectory = positional[0];
  if (options.expectStep != null && (!Number.isInteger(options.expectStep) || options.expectStep < 0 || options.expectStep > 10)) {
    fail("--expect-step 必须是 0–10 的整数");
  }
  return options;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const result = await checkProject(options.projectDirectory, { writeState: options.writeState });
  if (options.json) console.log(JSON.stringify(result.state, null, 2));
  else console.log(formatGateReport(result));
  if (options.expectStep != null && result.state.currentContiguousStep < options.expectStep) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = error.isUsageError ? 2 : 1;
  });
}
