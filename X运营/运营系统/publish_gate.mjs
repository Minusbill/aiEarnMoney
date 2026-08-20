#!/usr/bin/env node

import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFile = promisify(execFileCallback);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const styleCheckPath = path.join(workspace, "运营系统", "文风检查.mjs");
const dedupePath = path.join(scriptDir, "publish_dedupe.mjs");
const recordSchemaPath = path.join(scriptDir, "record_schema.mjs");
const registry = JSON.parse(await readFile(path.join(scriptDir, "消息源注册表.json"), "utf8"));
const requiredGates = [
  "source_hash_exact",
  "body_sha256",
  "body_start_present",
  "body_end_present",
  "post_text_exact",
  "image_hashes_exact",
  "image_count_exact",
  "zero_placeholders",
  "zero_local_or_base64_references",
  "section_order_preserved",
  "account_exact",
  "authorized_mode_exact"
];

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node publish_gate.mjs check <候选目录> [--manifest post.publish.json] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, candidateDirectory, ...tokens] = argv;
  if (command !== "check") usage("command must be check");
  if (!candidateDirectory || candidateDirectory.startsWith("--")) usage("候选目录 is required");
  const options = { command, candidateDirectory, manifest: "post.publish.json", json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token !== "--manifest") usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (!value || value.startsWith("--")) usage("missing value for --manifest");
    options.manifest = value;
    index += 1;
  }
  return options;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function normalizeNewlines(value) {
  return String(value).replace(/\r\n?/g, "\n");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resolvePath(candidateDirectory, value) {
  return path.isAbsolute(value) ? value : path.resolve(candidateDirectory, value);
}

function addError(errors, gate, detail) {
  errors.push({ gate, detail });
}

function extractBody(markdown, bodyHeading) {
  const heading = String(bodyHeading || "").trim();
  if (!heading) throw new Error("content.body_heading is required");
  const headingPattern = new RegExp(`^ {0,3}(#{1,6})\\s+${escapeRegex(heading)}\\s*\\r?$`, "m");
  const match = headingPattern.exec(markdown);
  if (!match) throw new Error(`missing body heading: ${heading}`);

  const level = match[1].length;
  const bodyStart = match.index + match[0].length;
  const remainder = markdown.slice(bodyStart);
  const nextHeading = /^ {0,3}(#{1,6})\s+/gm;
  let bodyEnd = markdown.length;
  for (let candidate = nextHeading.exec(remainder); candidate; candidate = nextHeading.exec(remainder)) {
    if (candidate[1].length <= level) {
      bodyEnd = bodyStart + candidate.index;
      break;
    }
  }

  // 生成时的正文哈希涵盖正文段中的 Markdown 图片；线上正文不会带这些标记。
  const bodyMarkdown = markdown.slice(bodyStart, bodyEnd).trim();
  const bodyText = normalizeNewlines(bodyMarkdown)
    .replace(/^!\[[^\]\n]*\]\([^\)\n]*\)\s*$/gm, "")
    .trim();
  return { bodyMarkdown, bodyText };
}

function markdownImageCount(markdown) {
  return (String(markdown).match(/!\[[^\]\n]*\]\([^\)\n]*\)/g) || []).length;
}

function headingNames(markdown) {
  return [...String(markdown).matchAll(/^ {0,3}#{1,6}\s+(.+?)\s*$/gm)].map((match) => match[1].trim());
}

function sectionName(value) {
  return String(value || "").replace(/^#{1,6}\s+/, "").trim();
}

async function readOptionalBodyText(candidateDirectory, fileName, errors) {
  const artifactPath = path.join(candidateDirectory, fileName);
  let raw;
  try {
    raw = await readFile(artifactPath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    addError(errors, "post_text_exact", `${fileName} cannot be read: ${error.code || error.message}`);
    return null;
  }
  try {
    const artifact = JSON.parse(raw);
    if (typeof artifact.body_text !== "string") {
      addError(errors, "post_text_exact", `${fileName} exists but body_text is missing`);
      return null;
    }
    return { fileName, bodyText: artifact.body_text };
  } catch (error) {
    addError(errors, "post_text_exact", `${fileName} is not valid JSON: ${error.message}`);
    return null;
  }
}

async function writeManifest(manifestPath, manifest) {
  const temporaryPath = `${manifestPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  await rename(temporaryPath, manifestPath);
}

function commandFailure(error) {
  const output = [error?.stdout, error?.stderr, error?.message]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return output.slice(0, 300) || "command failed";
}

async function checkPublishRequirements(candidateDirectory, sourcePath, manifest, targets, errors) {
  if (!targets?.some((target) => target?.mode === "publish")) return;
  if (!sourcePath) {
    addError(errors, "style_check", "cannot run 文风检查 without source.markdown");
    addError(errors, "dedupe", "cannot run publish_dedupe without source.markdown");
  } else {
    try {
      await execFile(process.execPath, [styleCheckPath, sourcePath], { cwd: workspace, maxBuffer: 200_000 });
    } catch (error) {
      addError(errors, "style_check", commandFailure(error));
    }
    try {
      await execFile(process.execPath, [dedupePath, "check", "--text-file", sourcePath, "--hours", "72"], { cwd: workspace, maxBuffer: 200_000 });
    } catch (error) {
      addError(errors, "dedupe", commandFailure(error));
    }
  }
  const quotedPostUrl = manifest.quoted_post_url || manifest.quotedPostUrl;
  if (quotedPostUrl) {
    try {
      await execFile(process.execPath, [dedupePath, "check", "--url", quotedPostUrl], { cwd: workspace, maxBuffer: 200_000 });
    } catch (error) {
      addError(errors, "dedupe", commandFailure(error));
    }
  }

  const recordPath = path.join(candidateDirectory, "发布记录.md");
  try {
    await execFile(process.execPath, [recordSchemaPath, "check", recordPath], { cwd: workspace, maxBuffer: 200_000 });
  } catch (error) {
    addError(errors, "record_schema", commandFailure(error));
  }

  const ledgerPath = path.join(candidateDirectory, "候选台账.md");
  try {
    const ledger = await readFile(ledgerPath, "utf8");
    if (!ledger.includes("证据状态")) {
      addError(errors, "candidate_evidence", "候选台账.md is missing 证据状态");
    } else if (/证据状态[^\n]*(?:unknown|未知)/i.test(ledger)) {
      addError(errors, "candidate_evidence", "候选台账.md evidence status is unknown");
    }
  } catch (error) {
    addError(errors, "candidate_evidence", `cannot read 候选台账.md: ${error.code || error.message}`);
  }
}

async function checkCandidate(options) {
  const candidateDirectory = path.resolve(options.candidateDirectory);
  const manifestPath = resolvePath(candidateDirectory, options.manifest);
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    throw new Error(`cannot read manifest ${manifestPath}: ${error.message}`);
  }
  if (!manifest || Array.isArray(manifest) || typeof manifest !== "object") {
    throw new Error(`manifest ${manifestPath} must contain a JSON object`);
  }

  const errors = [];
  const warnings = [];
  const declaredGates = Array.isArray(manifest.required_gates) ? manifest.required_gates : null;
  if (!declaredGates) {
    addError(errors, "required_gates", "required_gates must be an array");
  } else {
    const seen = new Set();
    for (const gate of declaredGates) {
      if (seen.has(gate)) addError(errors, String(gate), "required_gates contains a duplicate");
      seen.add(gate);
      if (!requiredGates.includes(gate)) addError(errors, String(gate), "unsupported required gate");
    }
    for (const gate of requiredGates) {
      if (!seen.has(gate)) addError(errors, gate, "required_gates is missing this mandatory gate");
    }
  }

  const source = manifest.source && typeof manifest.source === "object" ? manifest.source : {};
  const content = manifest.content && typeof manifest.content === "object" ? manifest.content : {};
  const sourcePath = source.markdown ? resolvePath(candidateDirectory, source.markdown) : null;
  let postMarkdown = null;
  let bodyMarkdown = null;
  let bodyText = null;
  if (!sourcePath) {
    addError(errors, "source_hash_exact", "source.markdown is required");
    addError(errors, "body_sha256", "cannot extract body without source.markdown");
  } else {
    try {
      postMarkdown = await readFile(sourcePath, "utf8");
      if (typeof source.sha256 !== "string" || source.sha256 !== sha256(postMarkdown)) {
        addError(errors, "source_hash_exact", "source.sha256 does not match source.markdown");
      }
      try {
        ({ bodyMarkdown, bodyText } = extractBody(postMarkdown, content.body_heading));
      } catch (error) {
        addError(errors, "body_sha256", error.message);
      }
    } catch (error) {
      addError(errors, "source_hash_exact", `cannot read source.markdown: ${error.code || error.message}`);
      addError(errors, "body_sha256", "cannot extract body because source.markdown cannot be read");
    }
  }

  if (bodyMarkdown !== null) {
    if (typeof content.body_sha256 !== "string" || content.body_sha256 !== sha256(bodyMarkdown)) {
      addError(errors, "body_sha256", "content.body_sha256 does not match the body Markdown");
    }
    if (typeof content.body_start_sentinel !== "string" || !bodyText.startsWith(content.body_start_sentinel)) {
      addError(errors, "body_start_present", "body does not start with body_start_sentinel");
    }
    if (typeof content.body_end_sentinel !== "string" || !bodyText.endsWith(content.body_end_sentinel)) {
      addError(errors, "body_end_present", "body does not end with body_end_sentinel");
    }
    if (/(?:TODO|TBD|待补|XXX|<占位|\{\{)/i.test(bodyText)) {
      addError(errors, "zero_placeholders", "body contains a placeholder");
    }
    if (/file:\/\//i.test(bodyText) || /data:image\//i.test(bodyText) || /(?:^|[\s"'(])\/(?:Users|home|private|tmp|var|Volumes)\//.test(bodyText) || /(?:^|[\s"'(])[A-Za-z]:[\\/]/.test(bodyText)) {
      addError(errors, "zero_local_or_base64_references", "body contains a local or base64 reference");
    }
  } else {
    addError(errors, "body_start_present", "cannot check without body Markdown");
    addError(errors, "body_end_present", "cannot check without body Markdown");
    addError(errors, "zero_placeholders", "cannot check without body text");
    addError(errors, "zero_local_or_base64_references", "cannot check without body text");
  }

  const observedBodies = await Promise.all([
    readOptionalBodyText(candidateDirectory, "post.published.json", errors),
    readOptionalBodyText(candidateDirectory, "x.observed.json", errors)
  ]);
  if (bodyText !== null) {
    for (const observed of observedBodies.filter(Boolean)) {
      if (normalizeNewlines(observed.bodyText) !== normalizeNewlines(bodyText)) {
        addError(errors, "post_text_exact", `${observed.fileName} body_text does not match post.md`);
      }
    }
  }

  const images = Array.isArray(content.images) ? content.images : null;
  if (!images) {
    addError(errors, "image_hashes_exact", "content.images must be an array");
    addError(errors, "image_count_exact", "content.images must be an array");
  } else {
    for (const [index, image] of images.entries()) {
      if (!image || typeof image !== "object" || typeof image.absolute_path !== "string") {
        addError(errors, "image_hashes_exact", `images[${index}] is missing absolute_path`);
        continue;
      }
      try {
        await access(image.absolute_path);
        const imageBytes = await readFile(image.absolute_path);
        if (typeof image.sha256 !== "string" || image.sha256 !== sha256(imageBytes)) {
          addError(errors, "image_hashes_exact", `images[${index}] sha256 does not match ${image.absolute_path}`);
        }
      } catch (error) {
        addError(errors, "image_hashes_exact", `images[${index}] cannot be read: ${error.code || error.message}`);
      }
    }
    const expectedImageCount = Number(content.expected_image_count);
    if (!Number.isInteger(expectedImageCount) || expectedImageCount < 0) {
      addError(errors, "image_count_exact", "content.expected_image_count must be a non-negative integer");
    } else if (images.length !== expectedImageCount) {
      addError(errors, "image_count_exact", `content.images has ${images.length}, expected ${expectedImageCount}`);
    }
    if (postMarkdown !== null && markdownImageCount(postMarkdown) !== expectedImageCount) {
      addError(errors, "image_count_exact", `post.md has ${markdownImageCount(postMarkdown)} Markdown images, expected ${expectedImageCount}`);
    }
  }

  const expectedSections = Array.isArray(content.sections) ? content.sections : null;
  if (!expectedSections) {
    addError(errors, "section_order_preserved", "content.sections must be an array");
  } else if (postMarkdown !== null) {
    const actualSections = headingNames(postMarkdown);
    let previousIndex = -1;
    for (const [index, section] of expectedSections.entries()) {
      const expected = sectionName(section);
      const foundIndex = actualSections.findIndex((actual, actualIndex) => actualIndex > previousIndex && actual === expected);
      if (!expected || foundIndex < 0) {
        addError(errors, "section_order_preserved", `sections[${index}] is missing or out of order: ${expected || "(empty)"}`);
        break;
      }
      previousIndex = foundIndex;
    }
  } else {
    addError(errors, "section_order_preserved", "cannot check without post.md");
  }

  const targets = Array.isArray(manifest.targets) ? manifest.targets : null;
  if (!targets || targets.length === 0) {
    addError(errors, "account_exact", "targets must be a non-empty array");
    addError(errors, "authorized_mode_exact", "targets must be a non-empty array");
  } else {
    const expectedAccount = String(registry.targetAccount || "").toLowerCase();
    for (const [index, target] of targets.entries()) {
      if (!target || typeof target !== "object") {
        addError(errors, "account_exact", `targets[${index}] must be an object`);
        addError(errors, "authorized_mode_exact", `targets[${index}] must be an object`);
        continue;
      }
      if (String(target.account || "").toLowerCase() !== expectedAccount) {
        addError(errors, "account_exact", `targets[${index}].account does not match ${registry.targetAccount}`);
      }
      if (!["draft", "publish"].includes(target.mode)) {
        addError(errors, "authorized_mode_exact", `targets[${index}].mode must be draft or publish`);
      }
    }
  }

  await checkPublishRequirements(candidateDirectory, sourcePath, manifest, targets, errors);

  manifest.validation = {
    valid: errors.length === 0,
    errors,
    warnings,
    validatedAt: new Date().toISOString(),
    validatedBy: "publish_gate.mjs@1"
  };
  await writeManifest(manifestPath, manifest);

  const result = {
    candidateDirectory,
    manifestPath,
    valid: manifest.validation.valid,
    errors,
    warnings
  };
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.valid) {
    console.log(`PASS: gates=${requiredGates.length} candidate=${candidateDirectory}`);
  } else {
    console.log(`FAIL: gates=${requiredGates.length} candidate=${candidateDirectory} errors=${errors.length}`);
    for (const error of errors) console.log(`FAIL ${error.gate}: ${error.detail}`);
  }
  process.exitCode = result.valid ? 0 : 1;
}

try {
  await checkCandidate(parseArgs(process.argv.slice(2)));
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exitCode = 2;
}
