#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { fingerprint, normalizeText } from "./rebuild_publish_index.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultIndexPath = path.join(scriptDir, "发布索引.json");
const indexPath = process.env.PUBLISH_INDEX_PATH ? path.resolve(process.env.PUBLISH_INDEX_PATH) : defaultIndexPath;

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error([
    "Usage:",
    "  node publish_dedupe.mjs check --url <原始URL> [--hours 72] [--json]",
    "  node publish_dedupe.mjs check --text-file <post.md> [--hours 72] [--json]",
    "  node publish_dedupe.mjs check --entity <主体> [--hours 72] [--json]",
    "  node publish_dedupe.mjs recent [--hours 3] [--json]"
  ].join("\n"));
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (!["check", "recent"].includes(command)) usage("command must be check or recent");
  const options = { command, hours: command === "recent" ? 3 : 72, json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (!["--url", "--text-file", "--entity", "--hours"].includes(token)) usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (!value || value.startsWith("--")) usage(`missing value for ${token}`);
    if (token === "--hours") options.hours = Number(value);
    else options[token.slice(2)] = value;
    index += 1;
  }
  if (!Number.isFinite(options.hours) || options.hours <= 0 || options.hours > 8760) usage("--hours must be a positive number no greater than 8760");
  const selectors = ["url", "text-file", "entity"].filter((key) => options[key] !== undefined);
  if (command === "recent") {
    if (selectors.length) usage("recent only accepts --hours and --json");
  } else if (selectors.length !== 1) {
    usage("check requires exactly one of --url, --text-file, or --entity");
  }
  return options;
}

function compactError(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

async function readIndex() {
  const index = JSON.parse(await readFile(indexPath, "utf8"));
  if (!index || !Array.isArray(index.entries)) throw new Error("发布索引 must contain an entries array");
  return index;
}

function withinHours(entry, hours, nowMs = Date.now()) {
  const publishedAt = Date.parse(entry.publishedAt);
  return Number.isFinite(publishedAt) && publishedAt >= nowMs - hours * 3_600_000 && publishedAt <= nowMs;
}

function entryUrls(entry) {
  const urls = [entry.publicUrl, entry.quotedPostUrl];
  urls.push(...(String(entry.bodyText || "").match(/https?:\/\/\S+/g) || []));
  return new Set(urls.filter((value) => typeof value === "string" && value));
}

function bodyFromPost(markdown) {
  const lines = String(markdown).split(/\r?\n/);
  const headingIndex = lines.findIndex((line) => /^#{1,3}\s+X正文\s*$/.test(line));
  const body = headingIndex < 0 ? lines : lines.slice(headingIndex + 1);
  const output = [];
  for (const line of body) {
    // X Article 正文允许使用 ### 小标题；只有同级或更高的 ## 标题才结束正文。
    if (headingIndex >= 0 && /^#{1,2}\s+/.test(line)) break;
    if (/^!\[[^\]]*\]\([^)]*\)\s*$/.test(line)) continue;
    output.push(line);
  }
  return output.join("\n").trim();
}

async function candidateFromTextFile(textFile) {
  const absolutePath = path.resolve(textFile);
  const markdown = await readFile(absolutePath, "utf8");
  const directory = path.dirname(absolutePath);
  let quotedPostUrl = null;
  try {
    const manifest = JSON.parse(await readFile(path.join(directory, "post.publish.json"), "utf8"));
    quotedPostUrl = manifest.quoted_post_url || manifest.quotedPostUrl || null;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const entry = { bodyText: bodyFromPost(markdown), publicUrl: "", quotedPostUrl, topicKey: path.basename(directory) };
  return { path: absolutePath, directory, normalizedText: normalizeText(entry.bodyText), fingerprint: fingerprint(entry), entry };
}

function characterShingles(value) {
  const compact = normalizeText(value).replace(/\s+/g, "");
  if (!compact) return new Set();
  if (compact.length < 3) return new Set([compact]);
  return new Set(Array.from({ length: compact.length - 2 }, (_, index) => compact.slice(index, index + 3)));
}

function similarity(left, right) {
  const leftSet = characterShingles(left);
  const rightSet = characterShingles(right);
  if (!leftSet.size || !rightSet.size) return 0;
  let intersection = 0;
  for (const token of leftSet) if (rightSet.has(token)) intersection += 1;
  return intersection / (leftSet.size + rightSet.size - intersection);
}

function entrySummary(entry) {
  return { publicUrl: entry.publicUrl, publishedAt: entry.publishedAt, topicKey: entry.topicKey, quotedPostUrl: entry.quotedPostUrl, fingerprint: entry.fingerprint };
}

async function check(options) {
  const index = await readIndex();
  const recentEntries = index.entries.filter((entry) => withinHours(entry, options.hours));
  if (options.url !== undefined) {
    const conflicts = index.entries.filter((entry) => entryUrls(entry).has(options.url)).map(entrySummary);
    return { ok: conflicts.length === 0, operation: "check", kind: "url", url: options.url, hours: options.hours, conflicts };
  }
  if (options.entity !== undefined) {
    const needle = normalizeText(options.entity);
    const conflicts = recentEntries
      .filter((entry) => normalizeText([entry.topicKey, entry.bodyText, entry.quotedPostUrl].filter(Boolean).join(" ")).includes(needle))
      .map(entrySummary);
    return { ok: conflicts.length === 0, operation: "check", kind: "entity", entity: options.entity, hours: options.hours, conflicts };
  }
  const candidate = await candidateFromTextFile(options["text-file"]);
  // 发布后重跑同一候选的门时，索引中会已有它自己的公开帖；这不是新的重复。
  // 只按完整候选目录排除自身，不能放宽其他候选之间的 72 小时去重。
  const comparableEntries = recentEntries.filter((entry) => path.resolve(entry.artifactDirectory || "") !== candidate.directory);
  // 候选在发送前可能尚无引用链接；正文完全相同仍是明确重复，不能因缺少回读字段放行。
  const conflicts = comparableEntries
    .filter((entry) => entry.fingerprint === candidate.fingerprint || normalizeText(entry.bodyText) === candidate.normalizedText)
    .map(entrySummary);
  const similar = comparableEntries
    .map((entry) => ({ ...entrySummary(entry), similarity: Number(similarity(candidate.entry.bodyText, entry.bodyText).toFixed(4)) }))
    .filter((entry) => entry.similarity > 0)
    .sort((left, right) => right.similarity - left.similarity || String(right.publishedAt).localeCompare(String(left.publishedAt)))
    .slice(0, 3);
  return { ok: conflicts.length === 0, operation: "check", kind: "text", textFile: candidate.path, hours: options.hours, fingerprint: candidate.fingerprint, conflicts, similar };
}

async function recent(options) {
  const index = await readIndex();
  const entries = index.entries.filter((entry) => withinHours(entry, options.hours)).map(entrySummary);
  return { ok: true, operation: "recent", hours: options.hours, entries };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (result.operation === "recent") {
    console.log(`PASS: recent=${result.entries.length} hours=${result.hours}`);
    for (const entry of result.entries) console.log(`${entry.publishedAt}\t${entry.publicUrl}\t${entry.topicKey}`);
    return;
  }
  console.log(`${result.ok ? "PASS:" : "FAIL:"} ${result.kind}_conflicts=${result.conflicts.length} hours=${result.hours}`);
  for (const entry of result.conflicts) console.log(`CONFLICT ${entry.publicUrl}\t${entry.topicKey}`);
  for (const entry of result.similar || []) console.log(`SIMILAR ${entry.similarity}\t${entry.publicUrl}\t${entry.topicKey}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  const result = options.command === "recent" ? await recent(options) : await check(options);
  emit(result, options.json);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compactError(error)}`);
  process.exitCode = 2;
}
