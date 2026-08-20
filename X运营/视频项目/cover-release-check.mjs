#!/usr/bin/env node
/**
 * Verify only the platform cover assets selected for a release.
 * This is intentionally separate from the project document gate: a project can
 * be ready for review without being authorized to publish to every platform.
 */
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COVER_PROFILES, checkCoverContract, imageSize } from "../运营系统/cover-check.mjs";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node cover-release-check.mjs <视频目录> [--distribution production-docs/distribution.json] [--json]");
  process.exit(2);
}

function inside(root, relative) {
  if (typeof relative !== "string" || !relative.trim() || path.isAbsolute(relative)) return null;
  const resolved = path.resolve(root, relative);
  return resolved === root || resolved.startsWith(`${root}${path.sep}`) ? resolved : null;
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

function reviewed(value) {
  return value?.status === "passed" && nonEmpty(value?.reviewer) && nonEmpty(value?.reviewedAt);
}

export async function checkCoverRelease({ projectRoot, distributionPath = "production-docs/distribution.json" }) {
  const root = path.resolve(projectRoot);
  const manifestPath = inside(root, distributionPath);
  if (!manifestPath) return { ok: false, message: "distribution.json 路径越出项目目录", targets: [] };
  let manifest;
  try {
    manifest = await readJson(manifestPath);
  } catch (error) {
    return { ok: false, message: `distribution.json 无法解析: ${error.message}`, targets: [] };
  }
  const errors = [];
  const evidence = [manifestPath];
  if (manifest.schemaVersion !== "1.0") errors.push("distribution.json schemaVersion 必须为 1.0");
  if (!Array.isArray(manifest.targets) || manifest.targets.length === 0) {
    errors.push("distribution.json.targets 至少声明一个实际发布目标");
  }
  const seenProfiles = new Set();
  const targets = [];
  for (const target of manifest.targets || []) {
    const profile = COVER_PROFILES[target?.profile];
    const result = { platform: target?.platform, profile: target?.profile, ok: true, errors: [], evidence: [] };
    if (!profile?.variant || !profile.platform) result.errors.push("profile 必须为一个平台专用封面 profile");
    if (seenProfiles.has(target?.profile)) result.errors.push("同一 profile 不得在 targets 中重复");
    seenProfiles.add(target?.profile);
    if (target?.platform !== profile?.platform) result.errors.push(`platform 必须为 ${profile?.platform || "该 profile 对应的平台"}`);
    const cover = profile ? await checkCoverContract({
      root,
      contractPath: "production-docs/cover.json",
      profile: target.profile
    }) : null;
    if (!cover?.ok) result.errors.push(cover?.message || "平台封面合同检查失败");
    else {
      result.evidence.push(...cover.evidence);
      if (!reviewed(cover.target.qa)) result.errors.push("平台封面尚未完成带姓名和时间的人工视觉审核");
    }
    const preview = target?.preview;
    const previewFile = inside(root, preview?.evidenceFile);
    if (!reviewed(preview)) result.errors.push("目标平台预览必须写 passed、reviewer 与 reviewedAt");
    if (!previewFile || !(await exists(previewFile))) result.errors.push("目标平台预览截图不存在或路径越界");
    else {
      try {
        const size = await imageSize(previewFile);
        if (!size.width || !size.height) result.errors.push("目标平台预览截图不可解码");
        else result.evidence.push(previewFile);
      } catch {
        result.errors.push("目标平台预览截图不可解码");
      }
    }
    result.ok = result.errors.length === 0;
    targets.push(result);
    errors.push(...result.errors.map((error) => `${target?.profile || "未知 profile"}: ${error}`));
    evidence.push(...result.evidence);
  }
  return {
    ok: errors.length === 0,
    message: errors.join("；"),
    distributionPath: manifestPath,
    targets,
    evidence: [...new Set(evidence)]
  };
}

function parseArgs(argv) {
  const options = { projectRoot: null, distributionPath: "production-docs/distribution.json", json: false };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--distribution") {
      if (!argv[index + 1]) usage("--distribution 缺少路径");
      options.distributionPath = argv[index + 1];
      index += 1;
    } else if (arg === "--json") options.json = true;
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1) usage();
  options.projectRoot = positional[0];
  return options;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = parseArgs(process.argv.slice(2));
  const result = await checkCoverRelease(options);
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else console.log(`${result.ok ? "PASS" : "FAIL"}: ${result.ok ? "平台封面已通过发布前检查" : result.message}`);
  if (!result.ok) process.exitCode = 1;
}
