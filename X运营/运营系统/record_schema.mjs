#!/usr/bin/env node

import { readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const excludedDirectories = new Set([".git", "node_modules", "tmp", "output", "data", "images", "__pycache__", "fixtures"]);
// X 发布记录 schema 只覆盖 X 账号；小红书、公众号目录的发布记录格式不同，
// 不能混进同一校验与聚合，否则会被误判为 invalid 并污染健康日报统计。
const nonXDirectoryPattern = /公众号|小红书/;
const enumValues = {
  topic: ["frontier_models", "china_ai", "chips_compute", "robotics_autonomy", "company_disclosures", "ai_policy", "research_benchmarks", "science_engineering", "consumer_tech", "crypto_supplement"],
  contentRole: ["引用快讯", "原创解释", "常青内容", "第一人称", "回复", "栏目"],
  form: ["quote", "repost", "original", "thread", "oneliner", "reply", "image"],
  hookType: ["反差", "数字", "否定转折", "场景", "直述", "提问", "对照"],
  structure: ["三段式", "倒装", "边界前置", "单句", "对照", "提问"],
  sourceTier: ["primary_company", "primary_regulator", "primary_research", "primary_actor", "reliable_media", "community"],
  mediaType: ["none", "quoted_native", "official_image", "original_chart", "native_video"]
};
const metricBuckets = ["h1", "h24", "d7"];
const metricFields = ["views", "likes", "replies", "reposts", "bookmarks", "follows"];

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node record_schema.mjs check [路径…] [--fix-keys] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (command !== "check") usage("command must be check");
  const options = { command, fixKeys: false, json: false, paths: [] };
  for (const token of tokens) {
    if (token === "--fix-keys") {
      options.fixKeys = true;
      continue;
    }
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token.startsWith("--")) usage(`unexpected argument ${token}`);
    options.paths.push(path.resolve(token));
  }
  return options;
}

function compactError(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

function isIso(value) {
  return typeof value === "string" && value && Number.isFinite(Date.parse(value));
}

function addError(errors, field, detail) {
  errors.push({ field, detail });
}

function locateJsonBlock(markdown) {
  const blocks = [...markdown.matchAll(/```json[ \t]*\r?\n([\s\S]*?)\r?\n```/g)];
  if (blocks.length !== 1) throw new Error(`must contain exactly one JSON block, found ${blocks.length}`);
  const block = blocks[0];
  const jsonStart = block.index + block[0].indexOf(block[1]);
  return { jsonText: block[1], jsonStart, jsonEnd: jsonStart + block[1].length };
}

function validateEnum(record, errors, field) {
  if (!enumValues[field].includes(record[field])) {
    addError(errors, field, `must be one of ${enumValues[field].join(" | ")}`);
  }
}

function validateMetrics(record, errors) {
  if (!record.metrics || Array.isArray(record.metrics) || typeof record.metrics !== "object") {
    addError(errors, "metrics", "must be an object with h1, h24, and d7");
    return;
  }
  for (const bucket of metricBuckets) {
    const metric = record.metrics[bucket];
    if (!metric || Array.isArray(metric) || typeof metric !== "object") {
      addError(errors, `metrics.${bucket}`, "must be an object");
      continue;
    }
    const capturedAt = metric.capturedAt;
    if (capturedAt !== null && !isIso(capturedAt)) addError(errors, `metrics.${bucket}.capturedAt`, "must be null or an ISO timestamp");
    for (const field of metricFields) {
      const value = metric[field];
      if (value !== null && (!Number.isFinite(value) || value < 0)) {
        addError(errors, `metrics.${bucket}.${field}`, "must be null or a non-negative number");
      }
      if (capturedAt === null && value !== null) {
        addError(errors, `metrics.${bucket}.${field}`, "must be null when capturedAt is null");
      }
    }
  }
}

function expectedBeijingHour(publishedAt) {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Shanghai", hour: "numeric", hourCycle: "h23" }).format(new Date(publishedAt)));
}

export function validateRecord(record) {
  const errors = [];
  if (!record || Array.isArray(record) || typeof record !== "object") return [{ field: "record", detail: "must be a JSON object" }];
  const status = record.status === undefined ? "published" : record.status;
  if (!["draft", "published", "withdrawn"].includes(status)) addError(errors, "status", "must be draft, published, or withdrawn when present");
  const required = ["topic", "contentRole", "form", "hookType", "structure", "sourceTier", "mediaType", "selectionReason", "metrics", "corrections"];
  for (const field of required) {
    if (!(field in record)) addError(errors, field, "is required");
  }
  for (const field of Object.keys(enumValues)) {
    if (field in record) validateEnum(record, errors, field);
  }
  if (typeof record.selectionReason !== "string" || !record.selectionReason.trim()) addError(errors, "selectionReason", "must be a non-empty string");
  if (!Array.isArray(record.corrections)) addError(errors, "corrections", "must be an array");
  validateMetrics(record, errors);

  if (status === "draft") {
    if (record.publicUrl !== null) addError(errors, "publicUrl", "must be null for draft");
    if (record.publishedAt !== null) addError(errors, "publishedAt", "must be null for draft");
    if (record.publishedHourBJ !== null) addError(errors, "publishedHourBJ", "must be null for draft");
    for (const field of ["platformDraftSavedAt", "platformDraftAccount", "platformDraftVerification"]) {
      if (!(field in record)) addError(errors, field, "is required for draft");
    }
    if (record.platformDraftSavedAt !== null && !isIso(record.platformDraftSavedAt)) addError(errors, "platformDraftSavedAt", "must be null or an ISO timestamp");
    if (typeof record.platformDraftAccount !== "string") addError(errors, "platformDraftAccount", "must be a string");
  } else if (status === "published") {
    if (typeof record.publicUrl !== "string" || !record.publicUrl) addError(errors, "publicUrl", "must be a non-empty string for published");
    if (!isIso(record.publishedAt)) addError(errors, "publishedAt", "must be an ISO timestamp for published");
    if (!Number.isInteger(record.publishedHourBJ) || record.publishedHourBJ < 0 || record.publishedHourBJ > 23) {
      addError(errors, "publishedHourBJ", "must be an integer from 0 to 23 for published");
    } else if (isIso(record.publishedAt) && record.publishedHourBJ !== expectedBeijingHour(record.publishedAt)) {
      addError(errors, "publishedHourBJ", "does not match publishedAt in Asia/Shanghai");
    }
    if (!("lateNightReason" in record)) addError(errors, "lateNightReason", "is required for published");
    if (record.lateNightReason !== null && (typeof record.lateNightReason !== "string" || !record.lateNightReason.trim())) {
      addError(errors, "lateNightReason", "must be null or a non-empty string");
    }
    if (Number(record.publishedHourBJ) >= 0 && Number(record.publishedHourBJ) <= 5 && typeof record.lateNightReason !== "string") {
      addError(errors, "lateNightReason", "is required for posts published from 00:00 to 05:59 Beijing time");
    }
  } else if (status === "withdrawn") {
    // Keep the original public identity so a retraction remains auditable, but
    // distinguish it from material that is still eligible for deduplication.
    if (typeof record.publicUrl !== "string" || !record.publicUrl) addError(errors, "publicUrl", "must be a non-empty string for withdrawn");
    if (!isIso(record.publishedAt)) addError(errors, "publishedAt", "must be an ISO timestamp for withdrawn");
    if (!Number.isInteger(record.publishedHourBJ) || record.publishedHourBJ < 0 || record.publishedHourBJ > 23) {
      addError(errors, "publishedHourBJ", "must be an integer from 0 to 23 for withdrawn");
    }
    if (!isIso(record.withdrawnAt)) addError(errors, "withdrawnAt", "must be an ISO timestamp for withdrawn");
    if (typeof record.withdrawalReason !== "string" || !record.withdrawalReason.trim()) {
      addError(errors, "withdrawalReason", "must be a non-empty string for withdrawn");
    }
  }
  return errors;
}

function applySafeKeyFixes(record) {
  if (!("media" in record) || "mediaType" in record) return false;
  record.mediaType = record.media;
  delete record.media;
  return true;
}

async function findRecordFiles(target) {
  const info = await stat(target);
  if (info.isFile()) return [target];
  if (!info.isDirectory()) return [];
  const files = [];
  for (const entry of await readdir(target, { withFileTypes: true })) {
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) {
      if (excludedDirectories.has(entry.name) || nonXDirectoryPattern.test(entry.name)) continue;
      files.push(...await findRecordFiles(full));
    } else if (entry.name === "发布记录.md") {
      files.push(full);
    }
  }
  return files;
}

export async function collectRecordFiles(targets = [workspace]) {
  const values = (await Promise.all(targets.map((target) => findRecordFiles(target)))).flat();
  return [...new Set(values)].sort();
}

export async function readRecordFile(recordPath) {
  const markdown = await readFile(recordPath, "utf8");
  const block = locateJsonBlock(markdown);
  let record;
  try {
    record = JSON.parse(block.jsonText);
  } catch (error) {
    throw new Error(`JSON parse failed: ${error.message}`);
  }
  return { markdown, block, record };
}

async function writeRecord(recordPath, markdown, block, record) {
  const updated = `${markdown.slice(0, block.jsonStart)}${JSON.stringify(record, null, 2)}${markdown.slice(block.jsonEnd)}`;
  const temporaryPath = `${recordPath}.tmp`;
  await writeFile(temporaryPath, updated, "utf8");
  await rename(temporaryPath, recordPath);
}

async function check(options) {
  const files = await collectRecordFiles(options.paths.length ? options.paths : [workspace]);
  const records = [];
  for (const recordPath of files) {
    try {
      const value = await readRecordFile(recordPath);
      const changed = options.fixKeys && applySafeKeyFixes(value.record);
      if (changed) await writeRecord(recordPath, value.markdown, value.block, value.record);
      records.push({ path: recordPath, errors: validateRecord(value.record), fixedKeys: changed ? ["media→mediaType"] : [] });
    } catch (error) {
      records.push({ path: recordPath, errors: [{ field: "record", detail: compactError(error) }], fixedKeys: [] });
    }
  }
  const invalid = records.filter((record) => record.errors.length);
  return { ok: invalid.length === 0, operation: "check", scanned: records.length, invalid: invalid.length, fixed: records.filter((record) => record.fixedKeys.length).length, records };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`${result.ok ? "PASS:" : "FAIL:"} records=${result.scanned} invalid=${result.invalid} fixed=${result.fixed}`);
  for (const record of result.records.filter((item) => item.errors.length)) {
    console.log(`FAIL ${path.relative(workspace, record.path) || record.path}`);
    for (const error of record.errors) console.log(`  ${error.field}: ${error.detail}`);
  }
}

function isMain() {
  return process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMain()) {
  try {
    const options = parseArgs(process.argv.slice(2));
    const result = await check(options);
    emit(result, options.json);
    process.exitCode = result.ok ? 0 : 1;
  } catch (error) {
    console.error(`ERROR: ${compactError(error)}`);
    process.exitCode = 2;
  }
}
