#!/usr/bin/env node
/**
 * Local contract checker for 纯纯AI covers.
 * It validates provenance, deterministic output profiles and declared safe areas.
 * Human review still owns factual interpretation and visual taste.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const TOPIC_CLASSES = new Set([
  "ai_tool",
  "light_product",
  "creative_workflow",
  "life_tech",
  "serious_tech_explainer",
  "serious_fact"
]);
// A presenter is permitted for bounded technology explainers, but never turns
// finance, policy, legal, safety, medical, or breaking-fact covers into mascot art.
const CHUNCHUN_ALLOWED = new Set(["ai_tool", "light_product", "creative_workflow", "life_tech", "serious_tech_explainer"]);
const FINANCIAL_COVER_COPY = /估值|市值|市盈率|市销率|目标价|股价|申购|买入|卖出|交易建议|投资建议/;
const LAYOUT_KINDS = new Set(["product_explainer", "evidence", "founder_story"]);
const FACT_PRESENTATIONS = new Set(["card", "cutout_group"]);
const PRESENTER_MODES = new Set(["cutout", "background"]);
const SUPPORTED_SCHEMA_VERSIONS = new Set(["1.0", "1.1", "1.2", "1.3"]);
const FACTUAL_AUTHENTICITY = new Set(["official_public", "primary_record", "reliable_media", "licensed_original"]);
const CONCEPT_AUTHENTICITY = new Set(["editorial", "generated"]);

/**
 * These are production output sizes, not a claim that every platform stores
 * exactly these pixels. Each profile corresponds to a separately reviewed UI
 * placement, so equal aspect ratios still have independent files and QA.
 */
export const COVER_PROFILES = Object.freeze({
  video: { channel: "video", width: 1920, height: 1080, shape: "landscape", placement: "横版视频首帧", variant: false },
  article: { channel: "article", width: 2400, height: 960, shape: "ultrawide", placement: "文章横封面", variant: false },
  youtube_thumbnail_16_9: { channel: "video", width: 1280, height: 720, shape: "landscape", placement: "YouTube 自定义缩略图", platform: "youtube", variant: true },
  x_video_first_frame_16_9: { channel: "video", width: 1920, height: 1080, shape: "landscape", placement: "X 视频首帧预览", platform: "x", variant: true },
  bilibili_home_4_3: { channel: "video", width: 1440, height: 1080, shape: "classic", placement: "B站首页推荐封面", platform: "bilibili", variant: true },
  bilibili_profile_16_9: { channel: "video", width: 1920, height: 1080, shape: "landscape", placement: "B站个人空间封面", platform: "bilibili", variant: true },
  douyin_horizontal_4_3: { channel: "video", width: 1440, height: 1080, shape: "classic", placement: "抖音横封面", platform: "douyin", variant: true },
  douyin_vertical_3_4: { channel: "video", width: 1080, height: 1440, shape: "portrait", placement: "抖音竖封面", platform: "douyin", variant: true },
  // These dimensions were observed in the Channels creator console on
  // 2026-08-18. They describe two distinct placement surfaces, not a claim
  // that all Channels uploads use one fixed cover specification.
  wechat_channels_profile_3_4: { channel: "video", width: 1080, height: 1440, shape: "portrait", placement: "视频号个人主页卡片", platform: "wechat_channels", variant: true, previewRequired: true },
  wechat_channels_share_4_3: { channel: "video", width: 1440, height: 1080, shape: "classic", placement: "视频号分享卡片", platform: "wechat_channels", variant: true, previewRequired: true },
  // This is a full-screen vertical first-frame preview candidate, not a claim
  // about a fixed WeChat Channels cover-upload specification. A creator-console
  // preview is still mandatory before release.
  wechat_channels_vertical_preview_9_16: { channel: "video", width: 1080, height: 1920, shape: "portrait", placement: "视频号竖版正片首帧预览候选", platform: "wechat_channels", variant: true, previewRequired: true },
  // This is an internal review render, not an asserted platform specification.
  // A real creator-console preview remains required before publication.
  xiaohongshu_feed_preview_3_4: { channel: "video", width: 1080, height: 1440, shape: "portrait", placement: "小红书信息流预览候选", platform: "xiaohongshu", variant: true, previewRequired: true }
});

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node cover-check.mjs <cover.json> [--root 目录] [--profile profile] [--json]");
  console.error(`可用 profile: ${Object.keys(COVER_PROFILES).join(", ")}`);
  process.exit(2);
}

function pathInside(root, candidate) {
  const resolved = path.resolve(root, candidate);
  return resolved === root || resolved.startsWith(`${root}${path.sep}`) ? resolved : null;
}

function resolveProjectPath(root, value) {
  if (typeof value !== "string" || !value.trim() || path.isAbsolute(value)) return null;
  return pathInside(root, value);
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function usesFactualCoverAssetContract(contract) {
  const version = Number.parseFloat(String(contract?.schemaVersion || "0"));
  return Number.isFinite(version) && version >= 1.3;
}

function validSeriousFactPresenterException(contract) {
  const exception = contract?.characterException;
  return contract?.topicClass === "serious_fact"
    && contract?.characterMode === "chunchun"
    && isPlainObject(exception)
    && exception.authorizedByUser === true
    && exception.presenterOnly === true
    && exception.factAndConceptSeparated === true
    && exception.noFinancialOrTradingCopy === true
    && !FINANCIAL_COVER_COPY.test(`${contract.headline || ""}${contract.subtitle || ""}`);
}

function validHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function compactTitle(value) {
  return String(value || "").replace(/\s+/g, "");
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validRectangle(rectangle) {
  if (!isPlainObject(rectangle)) return false;
  const values = [rectangle.x, rectangle.y, rectangle.width, rectangle.height].map(Number);
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 1)) return false;
  const [x, y, width, height] = values;
  return width > 0 && height > 0 && x + width <= 1 && y + height <= 1;
}

function rectanglesOverlap(first, second) {
  return first.x < second.x + second.width
    && first.x + first.width > second.x
    && first.y < second.y + second.height
    && first.y + first.height > second.y;
}

/**
 * Resolve the root cover or a platform-specific recomposed variant. The caller
 * never falls back from a requested platform profile to the 16:9 primary cover.
 */
export function resolveCoverTarget(contract, profile = null) {
  const selectedProfile = profile || contract?.channel;
  const definition = COVER_PROFILES[selectedProfile];
  if (!definition) return { profile: selectedProfile, definition: null, isVariant: false, variant: null };
  const variant = definition.variant ? contract?.platformVariants?.[selectedProfile] : null;
  return {
    profile: selectedProfile,
    definition,
    isVariant: definition.variant,
    variant,
    output: definition.variant ? variant?.output : contract?.output,
    layout: definition.variant ? variant?.layout : contract?.layout,
    qa: definition.variant ? variant?.qa : contract?.qa,
    recomposition: definition.variant ? variant?.recomposition : null,
    placement: definition.variant ? variant?.placement : definition.placement
  };
}

function addLayoutErrors(errors, { layout, headline, characterMode, label }) {
  if (!isPlainObject(layout)) {
    errors.push(`${label}.layout 必须指定确定性构图`);
    return;
  }
  if (!LAYOUT_KINDS.has(layout.kind)) {
    errors.push(`${label}.layout.kind 必须为 product_explainer、evidence 或 founder_story`);
  }
  if (layout.presentation != null && !FACT_PRESENTATIONS.has(layout.presentation)) {
    errors.push(`${label}.layout.presentation 必须为 card 或 cutout_group`);
  }
  if (layout.presentation === "cutout_group" && layout.kind !== "product_explainer") {
    errors.push(`${label}.layout.presentation=cutout_group 只适用于 product_explainer`);
  }
  if (layout.presenterMode != null && !PRESENTER_MODES.has(layout.presenterMode)) {
    errors.push(`${label}.layout.presenterMode 必须为 cutout 或 background`);
  }
  if (layout.presenterMode === "background" && layout.presentation !== "cutout_group") {
    errors.push(`${label}.layout.presenterMode=background 只适用于 cutout_group`);
  }
  if (layout.presenterMode === "background" && !nonEmpty(layout.backgroundConceptId)) {
    errors.push(`${label}.layout.presenterMode=background 必须指定 backgroundConceptId`);
  }
  if (layout.presenterMode !== "background" && layout.backgroundConceptId != null) {
    errors.push(`${label}.layout.backgroundConceptId 只能与 presenterMode=background 一起使用`);
  }
  if (layout.safeAreas != null) {
    const safeAreas = layout.safeAreas;
    const title = safeAreas?.titleSafeArea;
    const fact = safeAreas?.factSafeArea;
    if (!isPlainObject(safeAreas) || !validRectangle(title) || !validRectangle(fact)) {
      errors.push(`${label}.layout.safeAreas 必须包含画幅内的 titleSafeArea 和 factSafeArea`);
    } else if (rectanglesOverlap(title, fact)) {
      errors.push(`${label}.layout.safeAreas 的标题安全区与事实画面安全区不得重叠`);
    }
  }
  if (!Array.isArray(layout.headlineLines) || layout.headlineLines.length < 1 || layout.headlineLines.length > 3) {
    errors.push(`${label}.layout.headlineLines 必须为 1–3 条标题行`);
    return;
  }
  const lines = layout.headlineLines;
  if (lines.some((line) => !nonEmpty(line) || /\r|\n/.test(line))) {
    errors.push(`${label}.layout.headlineLines 的每行必须是非空单行文字`);
  }
  if (compactTitle(lines.join("")) !== compactTitle(headline)) {
    errors.push(`${label}.layout.headlineLines 合并后必须等于 headline`);
  }
  for (let index = 0; index < lines.length - 1; index += 1) {
    if (/[A-Za-z0-9]$/.test(lines[index]) && /^[A-Za-z0-9]/.test(lines[index + 1])) {
      errors.push(`${label}.layout.headlineLines 不得在英文或数字词内部断行`);
      break;
    }
  }
  if (layout.kind === "evidence" && characterMode !== "none") {
    errors.push(`${label}.layout.kind=evidence 必须使用 characterMode: none`);
  }
}

function addVariantRegistryErrors(errors, contract) {
  if (contract.platformVariants == null) return;
  if (!new Set(["1.1", "1.2", "1.3"]).has(contract.schemaVersion)) {
    errors.push("使用 platformVariants 的 cover.json 必须为 schemaVersion 1.1、1.2 或 1.3");
  }
  if (!isPlainObject(contract.platformVariants)) {
    errors.push("platformVariants 必须是按 profile 命名的对象");
    return;
  }
  const outputOwners = new Map();
  for (const profile of Object.keys(contract.platformVariants)) {
    if (!COVER_PROFILES[profile]?.variant) {
      errors.push(`platformVariants.${profile} 不是可用的平台封面 profile`);
      continue;
    }
    const file = contract.platformVariants[profile]?.output?.file;
    if (file && file === contract.output?.file) {
      errors.push(`platformVariants.${profile}.output.file 不得复用 root.output.file`);
    }
    if (file) {
      const existing = outputOwners.get(file);
      if (existing) errors.push(`platformVariants.${profile}.output.file 与 ${existing} 重复，展示位必须有独立成品`);
      else outputOwners.set(file, profile);
    }
  }
}

function addVariantErrors(errors, contract, target) {
  if (!target.isVariant) return;
  const label = `platformVariants.${target.profile}`;
  const variant = target.variant;
  if (!isPlainObject(variant)) {
    errors.push(`${label} 缺失；不得把 ${target.profile} 回退为主 16:9 封面`);
    return;
  }
  if (!nonEmpty(variant.placement)) errors.push(`${label}.placement 不得为空`);
  if (!isPlainObject(variant.recomposition)) {
    errors.push(`${label}.recomposition 必须记录专用重构图与安全区`);
    return;
  }
  if (variant.recomposition.strategy !== "recompose") {
    errors.push(`${label}.recomposition.strategy 必须为 recompose，禁止直接裁主封面`);
  }
  const title = variant.recomposition.titleSafeArea;
  const fact = variant.recomposition.factSafeArea;
  const subject = variant.recomposition.subjectSafeArea;
  if (!validRectangle(title)) errors.push(`${label}.recomposition.titleSafeArea 必须是画幅内的比例矩形`);
  if (!validRectangle(fact)) errors.push(`${label}.recomposition.factSafeArea 必须是画幅内的比例矩形`);
  const portraitCharacter = contract.characterMode === "chunchun" && target.definition?.shape === "portrait";
  if (subject != null && !validRectangle(subject)) {
    errors.push(`${label}.recomposition.subjectSafeArea 必须是画幅内的比例矩形`);
  }
  if (portraitCharacter && !validRectangle(subject)) {
    errors.push(`${label}.recomposition.subjectSafeArea 是竖版纯纯封面的必填主体安全区`);
  }
  if (validRectangle(title) && validRectangle(fact) && rectanglesOverlap(title, fact)) {
    errors.push(`${label} 的标题安全区与事实画面安全区不得重叠`);
  }
  if (validRectangle(title) && validRectangle(subject) && rectanglesOverlap(title, subject)) {
    errors.push(`${label} 的标题安全区不得遮挡主体安全区`);
  }
  if (validRectangle(fact) && validRectangle(subject) && rectanglesOverlap(fact, subject)) {
    errors.push(`${label} 的事实画面安全区不得遮挡主体安全区`);
  }
}

function addOutputErrors(errors, root, output, expected, label) {
  const outputFile = resolveProjectPath(root, output?.file);
  if (!outputFile) errors.push(`${label}.output.file 必须是项目内相对路径`);
  if (!Number.isInteger(Number(output?.width)) || Number(output?.width) <= 0) errors.push(`${label}.output.width 必须为正整数`);
  if (!Number.isInteger(Number(output?.height)) || Number(output?.height) <= 0) errors.push(`${label}.output.height 必须为正整数`);
  if (expected && (Number(output?.width) !== expected.width || Number(output?.height) !== expected.height)) {
    errors.push(`${label}.output 必须为 ${expected.width}x${expected.height}`);
  }
  return outputFile;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function addFactualAssetContractErrors(errors, root, contract) {
  if (!usesFactualCoverAssetContract(contract)) return;

  for (const [index, asset] of contract.officialAssets.entries()) {
    const label = `officialAssets[${index}]`;
    if (asset?.evidenceRole !== "factual_subject" || !nonEmpty(asset?.subjectId)
      || !nonEmpty(asset?.subject) || !FACTUAL_AUTHENTICITY.has(asset?.sourceAuthenticity)
      || asset?.depictsClaimedObject !== true || asset?.placeholder !== false
      || !/^[a-f0-9]{64}$/i.test(String(asset?.fileSha256 || ""))) {
      errors.push(`${label} 必须绑定具名事实对象、合格真实来源、非占位声明和文件 SHA`);
      continue;
    }
    const file = resolveProjectPath(root, asset.file);
    if (file && await exists(file) && await sha256(file) !== asset.fileSha256.toLowerCase()) {
      errors.push(`${label}.fileSha256 与实际文件不一致`);
    }
  }

  for (const [index, asset] of (contract.conceptAssets || []).entries()) {
    const label = `conceptAssets[${index}]`;
    if (!new Set(["nonfactual_concept", "editorial_explanation"]).has(asset?.evidenceRole)
      || !nonEmpty(asset?.subject) || !CONCEPT_AUTHENTICITY.has(asset?.sourceAuthenticity)
      || asset?.depictsClaimedObject !== false || asset?.containsNamedFactualSubject !== false
      || asset?.placeholder !== false || !/^[a-f0-9]{64}$/i.test(String(asset?.fileSha256 || ""))) {
      errors.push(`${label} 必须声明为非事实概念层，且不得包含具名事实对象、占位替身或未绑定 SHA 的素材`);
      continue;
    }
    const file = resolveProjectPath(root, asset.file);
    if (file && await exists(file) && await sha256(file) !== asset.fileSha256.toLowerCase()) {
      errors.push(`${label}.fileSha256 与实际文件不一致`);
    }
  }
}

export async function imageSize(file) {
  const { stdout } = await execFile("ffprobe", [
    "-v", "error",
    "-show_entries", "stream=width,height",
    "-of", "json",
    file
  ]);
  const stream = JSON.parse(stdout).streams?.find((item) => Number(item.width) > 0 && Number(item.height) > 0);
  return { width: Number(stream?.width), height: Number(stream?.height) };
}

async function imageHasTransparency(file) {
  const { stdout } = await execFile("magick", ["identify", "-format", "%[opaque]", file]);
  return stdout.trim().toLowerCase() === "false";
}

async function addPresentationErrors(errors, root, contract, target) {
  if (target.layout?.presentation !== "cutout_group") return;
  if (target.definition?.channel !== "video") {
    errors.push("layout.presentation=cutout_group 只支持视频封面");
  }
  if (contract.officialAssets.length !== 2) {
    errors.push("layout.presentation=cutout_group 必须使用两个独立官方事实主体");
  }
  for (const [index, asset] of contract.officialAssets.entries()) {
    const label = `officialAssets[${index}]`;
    if (asset?.fit !== "contain") errors.push(`${label}.fit 在 cutout_group 中必须为 contain`);
    const file = resolveProjectPath(root, asset?.file);
    if (!file || !(await exists(file))) continue;
    try {
      if (!(await imageHasTransparency(file))) {
        errors.push(`${label} 在 cutout_group 中必须包含实际透明像素`);
      }
    } catch {
      errors.push(`${label} 无法验证实际透明像素`);
    }
  }
  const presenterMode = target.layout.presenterMode || "cutout";
  const presenter = presenterMode === "background"
    ? contract.conceptAssets?.find((asset) => asset?.id === target.layout.backgroundConceptId)
    : contract.conceptAssets?.[0];
  if (!presenter) {
    errors.push(presenterMode === "background"
      ? "cutout_group 的 backgroundConceptId 必须对应一项概念层素材"
      : "cutout_group 必须包含一项纯纯主持人概念层");
    return;
  }
  if (presenterMode === "background") return;
  const presenterFile = resolveProjectPath(root, presenter?.file);
  if (!presenterFile || !(await exists(presenterFile))) return;
  try {
    if (!(await imageHasTransparency(presenterFile))) {
      errors.push("cutout_group 的主持人概念层必须包含实际透明像素");
    }
  } catch {
    errors.push("cutout_group 的主持人概念层无法验证实际透明像素");
  }
}

function addAssetErrors(errors, root, assets, field, { requireSource }) {
  if (!Array.isArray(assets) || assets.length === 0) {
    errors.push(`${field} 至少需要一项`);
    return [];
  }
  const evidence = [];
  assets.forEach((asset, index) => {
    const label = `${field}[${index}]`;
    const local = resolveProjectPath(root, asset?.file);
    if (!local) errors.push(`${label}.file 必须是项目内相对路径`);
    else evidence.push(local);
    if (!nonEmpty(asset?.role)) errors.push(`${label}.role 不得为空`);
    if (requireSource && !validHttpUrl(asset?.source)) errors.push(`${label}.source 必须是 http(s) 可追溯来源`);
    if (asset?.fit != null && !["cover", "contain"].includes(asset.fit)) {
      errors.push(`${label}.fit 只能为 cover 或 contain`);
    }
  });
  return evidence;
}

/**
 * @param {{ root: string, contractPath: string, profile?: string|null, phase?: "check"|"render" }} input
 */
export async function checkCoverContract({ root, contractPath, profile = null, phase = "check" }) {
  const projectRoot = path.resolve(root);
  const resolvedContract = path.isAbsolute(contractPath)
    ? pathInside(projectRoot, contractPath)
    : pathInside(projectRoot, contractPath);
  if (!resolvedContract) return { ok: false, message: "cover.json 路径越出项目目录", evidence: [] };

  let contract;
  try {
    contract = JSON.parse(await readFile(resolvedContract, "utf8"));
  } catch (error) {
    return { ok: false, message: `cover.json 无法解析: ${error.message}`, evidence: [resolvedContract] };
  }

  const errors = [];
  const evidence = [resolvedContract];
  if (!SUPPORTED_SCHEMA_VERSIONS.has(contract.schemaVersion)) errors.push("schemaVersion 必须为 1.0、1.1、1.2 或 1.3");
  if (!["video", "article"].includes(contract.channel)) errors.push("channel 必须为 video 或 article");
  for (const field of ["headline", "subtitle", "visualMetaphor", "evidenceBoundary"]) {
    if (!nonEmpty(contract[field])) errors.push(`${field} 不得为空`);
  }
  if (/\r|\n/.test(`${contract.headline || ""}${contract.subtitle || ""}`)) {
    errors.push("headline 和 subtitle 不得含换行");
  }
  if (!TOPIC_CLASSES.has(contract.topicClass)) errors.push("topicClass 无效");
  if (!['chunchun', 'none'].includes(contract.characterMode)) {
    errors.push("characterMode 必须已决为 chunchun 或 none，不能保留 auto");
  }
  if (contract.characterMode === "chunchun"
    && !CHUNCHUN_ALLOWED.has(contract.topicClass)
    && !validSeriousFactPresenterException(contract)) {
    errors.push("严肃事实题材使用纯纯时，必须记录用户授权、主持人用途、事实/概念分层和无估值交易封面文案的单项目例外");
  }
  if (!Array.isArray(contract.verifiedClaims) || contract.verifiedClaims.length === 0) {
    errors.push("verifiedClaims 至少需要一项可追溯主张");
  } else {
    contract.verifiedClaims.forEach((claim, index) => {
      const label = `verifiedClaims[${index}]`;
      if (!nonEmpty(claim?.claim)) errors.push(`${label}.claim 不得为空`);
      if (!validHttpUrl(claim?.source)) errors.push(`${label}.source 必须是 http(s) 可追溯来源`);
      if (!nonEmpty(claim?.sourceType)) errors.push(`${label}.sourceType 不得为空`);
    });
  }

  const target = resolveCoverTarget(contract, profile);
  if (!target.definition) errors.push(`未知 profile: ${target.profile}`);
  else if (contract.channel !== target.definition.channel) errors.push(`profile ${target.profile} 要求 channel=${target.definition.channel}`);
  addVariantRegistryErrors(errors, contract);
  addLayoutErrors(errors, { layout: target.layout, headline: contract.headline, characterMode: contract.characterMode, label: target.isVariant ? `platformVariants.${target.profile}` : "root" });
  addVariantErrors(errors, contract, target);

  const officialEvidence = addAssetErrors(errors, projectRoot, contract.officialAssets, "officialAssets", { requireSource: true });
  evidence.push(...officialEvidence);
  if (Array.isArray(contract.conceptAssets) && contract.conceptAssets.length) {
    evidence.push(...addAssetErrors(errors, projectRoot, contract.conceptAssets, "conceptAssets", { requireSource: false }));
  }
  if (contract.characterMode === "chunchun" && (!Array.isArray(contract.conceptAssets) || contract.conceptAssets.length === 0)) {
    errors.push("纯纯封面需要明确列出 conceptAssets");
  }
  await addFactualAssetContractErrors(errors, projectRoot, contract);
  await addPresentationErrors(errors, projectRoot, contract, target);

  const outputFile = target.definition
    ? addOutputErrors(errors, projectRoot, target.output, target.definition, target.isVariant ? `platformVariants.${target.profile}` : "root")
    : null;
  const qa = target.qa || {};
  if (phase !== "render") {
    if (!/^[a-f0-9]{64}$/i.test(String(qa.sha256 || ""))) errors.push("qa.sha256 必须是 64 位 SHA-256");
    if (!["pending_human_review", "passed"].includes(qa.status)) {
      errors.push("qa.status 必须为 pending_human_review 或 passed");
    }
    if (qa.status === "passed" && (!nonEmpty(qa.reviewer) || !nonEmpty(qa.reviewedAt))) {
      errors.push("qa.status=passed 需要人工 reviewer 和 reviewedAt");
    }
  }

  const referencedFiles = [...officialEvidence];
  if (Array.isArray(contract.conceptAssets)) {
    for (const asset of contract.conceptAssets) {
      const local = resolveProjectPath(projectRoot, asset?.file);
      if (local) referencedFiles.push(local);
    }
  }
  if (outputFile) {
    referencedFiles.push(outputFile);
    evidence.push(outputFile);
  }
  for (const file of referencedFiles.filter((file) => file !== outputFile)) {
    if (!(await exists(file))) errors.push(`引用素材不存在: ${path.relative(projectRoot, file)}`);
  }
  for (const file of referencedFiles.filter((file) => file !== outputFile)) {
    if (!(await exists(file))) continue;
    try {
      const size = await imageSize(file);
      if (!size.width || !size.height) errors.push(`引用素材不是可解码图像: ${path.relative(projectRoot, file)}`);
    } catch {
      errors.push(`引用素材不是可解码图像: ${path.relative(projectRoot, file)}`);
    }
  }

  if (outputFile && phase !== "render") {
    if (!(await exists(outputFile))) {
      errors.push(`引用素材不存在: ${path.relative(projectRoot, outputFile)}`);
    } else {
      try {
        const size = await imageSize(outputFile);
        if (size.width !== Number(target.output.width) || size.height !== Number(target.output.height)) {
          errors.push(`封面尺寸不匹配: ${size.width || "?"}x${size.height || "?"}，合同为 ${target.output.width}x${target.output.height}`);
        }
        const actualSha = await sha256(outputFile);
        if (qa.sha256 && actualSha !== qa.sha256) errors.push("qa.sha256 与实际封面不一致");
      } catch {
        errors.push("ffprobe 无法读取封面图像");
      }
    }
  }

  return {
    ok: errors.length === 0,
    message: errors.join("；"),
    evidence: [...new Set(evidence.filter(Boolean))],
    contract,
    target,
    profile: target.profile
  };
}

function parseArgs(argv) {
  const result = { contract: null, root: null, profile: null, json: false };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--root") {
      if (!argv[index + 1]) usage("--root 缺少目录");
      result.root = argv[index + 1];
      index += 1;
    } else if (value === "--profile") {
      if (!argv[index + 1]) usage("--profile 缺少值");
      result.profile = argv[index + 1];
      index += 1;
    } else if (value === "--json") result.json = true;
    else if (value.startsWith("--")) usage(`未知参数: ${value}`);
    else positional.push(value);
  }
  if (positional.length !== 1) usage();
  result.contract = path.resolve(positional[0]);
  result.root = path.resolve(result.root || path.dirname(result.contract));
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parseArgs(process.argv.slice(2));
  const result = await checkCoverContract({
    root: options.root,
    contractPath: options.contract,
    profile: options.profile
  });
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else console.log(`${result.ok ? "PASS" : "FAIL"}: ${result.ok ? path.relative(options.root, options.contract) : result.message}`);
  if (!result.ok) process.exitCode = 1;
}
