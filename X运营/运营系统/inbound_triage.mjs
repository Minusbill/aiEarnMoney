#!/usr/bin/env node

import { readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const scanResultsDir = process.env.INBOUND_SCAN_RESULTS_DIR
  ? path.resolve(process.env.INBOUND_SCAN_RESULTS_DIR)
  : path.join(scriptDir, "扫描结果");
const queuePath = process.env.INBOUND_QUEUE_PATH
  ? path.resolve(process.env.INBOUND_QUEUE_PATH)
  : path.join(scriptDir, "入站队列.json");
const indexPath = process.env.INBOUND_PUBLISH_INDEX_PATH
  ? path.resolve(process.env.INBOUND_PUBLISH_INDEX_PATH)
  : path.join(scriptDir, "发布索引.json");
const registryPath = path.join(scriptDir, "消息源注册表.json");
const riskLexiconPath = process.env.INBOUND_RISK_LEXICON_PATH
  ? path.resolve(process.env.INBOUND_RISK_LEXICON_PATH)
  : path.join(scriptDir, "入站风险词表.json");

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node inbound_triage.mjs scan [--hours 24] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (command !== "scan") usage("command must be scan");
  const options = { command, hours: 24, json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token !== "--hours") usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (value === undefined || value.startsWith("--")) usage("missing value for --hours");
    options.hours = Number(value);
    index += 1;
  }
  if (!Number.isInteger(options.hours) || options.hours < 1 || options.hours > 168) usage("--hours must be an integer from 1 to 168");
  return options;
}

function emptyQueue() {
  return { schemaVersion: 1, updatedAt: null, items: {} };
}

async function readQueue() {
  try {
    const value = JSON.parse(await readFile(queuePath, "utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object" || !value.items || Array.isArray(value.items) || typeof value.items !== "object") {
      throw new Error("入站队列 must contain an items object");
    }
    return { ...emptyQueue(), ...value, items: { ...value.items } };
  } catch (error) {
    if (error.code === "ENOENT") return emptyQueue();
    throw error;
  }
}

async function writeQueue(queue) {
  queue.schemaVersion = 1;
  queue.updatedAt = new Date().toISOString();
  queue.items ||= {};
  const temporaryPath = `${queuePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(queue, null, 2)}\n`, "utf8");
  await rename(temporaryPath, queuePath);
}

function canonicalUrl(value) {
  try {
    const url = new URL(String(value || ""));
    const hostname = url.hostname.toLowerCase() === "www.x.com" ? "x.com" : url.hostname.toLowerCase();
    return `${url.protocol.toLowerCase()}//${hostname}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return "";
  }
}

function numericOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function normalizedBody(text) {
  return String(text || "")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/@[A-Za-z0-9_]{1,15}/g, " ")
    .replace(/^RT\s*:/i, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function classify(text, categories) {
  const comparable = String(text || "").toLocaleLowerCase();
  for (const [category, terms] of Object.entries(categories)) {
    for (const term of terms) {
      if (comparable.includes(String(term).toLocaleLowerCase())) {
        return { triage: "risky", triageReason: `命中风险词：${category}/${term}` };
      }
    }
  }
  const body = normalizedBody(text);
  if (!/[\p{L}\p{N}]/u.test(body)) return { triage: "no_action", triageReason: "无有效正文" };
  if (Array.from(body).length < 4) return { triage: "no_action", triageReason: "有效正文少于 4 个字符" };
  return { triage: "answerable", triageReason: "未命中机械风险或忽略条件，留待人工判断是否回复" };
}

async function loadRiskCategories() {
  const value = JSON.parse(await readFile(riskLexiconPath, "utf8"));
  if (!value || typeof value !== "object" || !value.categories || Array.isArray(value.categories)) {
    throw new Error("入站风险词表 must contain a categories object");
  }
  const categories = {};
  for (const [category, terms] of Object.entries(value.categories)) {
    if (!Array.isArray(terms) || terms.some((term) => !String(term).trim())) throw new Error(`risk category ${category} must contain non-empty terms`);
    categories[category] = terms.map((term) => String(term));
  }
  return categories;
}

async function readOwnPostUrls() {
  const index = JSON.parse(await readFile(indexPath, "utf8"));
  if (!index || !Array.isArray(index.entries)) throw new Error("发布索引 must contain an entries array");
  return new Set(index.entries.map((entry) => canonicalUrl(entry.publicUrl)).filter(Boolean));
}

async function recentResultFiles(cutoffMs) {
  const entries = await readdir(scanResultsDir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const filePath = path.join(scanResultsDir, entry.name);
    const metadata = await stat(filePath);
    if (metadata.mtimeMs >= cutoffMs) files.push(filePath);
  }
  return files.sort();
}

async function loadRecentOutputs(cutoffMs) {
  const outputs = [];
  for (const filePath of await recentResultFiles(cutoffMs)) {
    const output = JSON.parse(await readFile(filePath, "utf8"));
    if (!output || !Array.isArray(output.sources)) throw new Error(`扫描结果 missing sources: ${filePath}`);
    outputs.push({ filePath, output });
  }
  return outputs;
}

function ownTimelineUrls(outputs, targetHandle) {
  const urls = new Set();
  for (const { output } of outputs) {
    for (const source of output.sources) {
      if (source.id !== "self-memegoai-timeline") continue;
      for (const route of source.routes || []) {
        for (const item of route.items || []) {
          if (String(item.handle || "").toLowerCase() !== targetHandle) continue;
          const url = canonicalUrl(item.url);
          if (url) urls.add(url);
        }
      }
    }
  }
  return urls;
}

function collectInboundPosts(outputs, cutoffMs, ownUrls, targetHandle, categories) {
  const candidates = new Map();
  for (const { output } of outputs) {
    for (const source of output.sources) {
      if (source.id !== "self-memegoai-mentions") continue;
      for (const route of source.routes || []) {
        if (route.status !== "success") continue;
        for (const item of route.items || []) {
          const id = String(item.id || "");
          const publishedAtMs = Date.parse(item.publishedAt);
          if (!/^\d+$/.test(id) || !Number.isFinite(publishedAtMs) || publishedAtMs < cutoffMs) continue;
          if (String(item.handle || "").toLowerCase() === targetHandle) continue;
          const quotedPostUrl = canonicalUrl(item.quotedPostUrl);
          const kind = quotedPostUrl && ownUrls.has(quotedPostUrl) ? "quote_of_us" : "mention";
          const classification = classify(item.text, categories);
          candidates.set(id, {
            kind,
            url: item.url || null,
            handle: String(item.handle || ""),
            text: String(item.text || ""),
            createdAt: new Date(publishedAtMs).toISOString(),
            targetPostUrl: kind === "quote_of_us" ? item.quotedPostUrl : null,
            metrics: {
              views: numericOrNull(item.metrics?.views),
              likes: numericOrNull(item.metrics?.likes),
              replies: numericOrNull(item.metrics?.replies)
            },
            ...classification,
            handledAt: null,
            ourReplyUrl: null
          });
        }
      }
    }
  }
  return candidates;
}

function countTriage(items) {
  const counts = { pending: 0, answerable: 0, no_action: 0, risky: 0 };
  for (const item of Object.values(items)) {
    if (counts[item.triage] !== undefined) counts[item.triage] += 1;
  }
  return counts;
}

async function scan(options) {
  const registry = JSON.parse(await readFile(registryPath, "utf8"));
  const targetHandle = String(registry.targetAccount || "").replace(/^@/, "").toLowerCase();
  if (!targetHandle) throw new Error("消息源注册表 targetAccount is missing");
  const cutoffMs = Date.now() - options.hours * 60 * 60 * 1000;
  const [queue, categories, indexUrls, riskMetadata] = await Promise.all([
    readQueue(),
    loadRiskCategories(),
    readOwnPostUrls(),
    stat(riskLexiconPath)
  ]);
  const previousScanMs = Date.parse(queue.updatedAt);
  // 词表变更必须重新评估未处理入站，不能等下一条重复提及来修正分流。
  const riskLexiconChanged = !Number.isFinite(previousScanMs) || riskMetadata.mtimeMs > previousScanMs;
  const scanSinceMs = riskLexiconChanged ? cutoffMs : Math.max(cutoffMs, previousScanMs);
  const outputs = await loadRecentOutputs(scanSinceMs);
  const ownUrls = new Set([...indexUrls, ...ownTimelineUrls(outputs, targetHandle)]);
  const candidates = collectInboundPosts(outputs, cutoffMs, ownUrls, targetHandle, categories);
  let created = 0;
  let refreshed = 0;
  for (const [id, candidate] of candidates) {
    const existing = queue.items[id];
    if (!existing) {
      queue.items[id] = candidate;
      created += 1;
      continue;
    }
    queue.items[id] = {
      ...candidate,
      triage: existing.handledAt ? existing.triage : candidate.triage,
      triageReason: existing.handledAt ? existing.triageReason : candidate.triageReason,
      handledAt: existing.handledAt || null,
      ourReplyUrl: existing.ourReplyUrl || null
    };
    refreshed += 1;
  }
  await writeQueue(queue);
  return {
    operation: "scan",
    hours: options.hours,
    resultFiles: outputs.length,
    rescanReason: riskLexiconChanged ? "risk_lexicon_updated" : null,
    candidates: candidates.size,
    created,
    refreshed,
    counts: countTriage(queue.items),
    ok: true
  };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`PASS: candidates=${result.candidates} created=${result.created} refreshed=${result.refreshed} answerable=${result.counts.answerable} risky=${result.counts.risky}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  const result = await scan(options);
  emit(result, options.json);
} catch (error) {
  console.error(`ERROR: ${String(error?.message || error).replace(/\s+/g, " ").trim().slice(0, 300)}`);
  process.exitCode = 2;
}
