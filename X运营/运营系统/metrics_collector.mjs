#!/usr/bin/env node

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { apidanceService } from "./lib/apidance.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultQueuePath = path.join(scriptDir, "metrics_queue.json");
const defaultIndexPath = path.join(scriptDir, "发布索引.json");
const queuePath = process.env.METRICS_QUEUE_PATH ? path.resolve(process.env.METRICS_QUEUE_PATH) : defaultQueuePath;
const indexPath = process.env.METRICS_PUBLISH_INDEX_PATH ? path.resolve(process.env.METRICS_PUBLISH_INDEX_PATH) : defaultIndexPath;
const bucketOffsetsMs = { h1: 60 * 60 * 1000, h24: 24 * 60 * 60 * 1000, d7: 7 * 24 * 60 * 60 * 1000 };
const buckets = Object.keys(bucketOffsetsMs);

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error([
    "Usage:",
    "  node metrics_collector.mjs enqueue [--json]",
    "  node metrics_collector.mjs due [--limit N] [--now ISO] [--json]",
    "  node metrics_collector.mjs capture --status-id ID --bucket h1|h24|d7 [--json]",
    "  node metrics_collector.mjs status [--json]"
  ].join("\n"));
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (!["enqueue", "due", "capture", "status"].includes(command)) usage("command must be enqueue, due, capture, or status");
  const options = { command, json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (!["--limit", "--now", "--status-id", "--bucket"].includes(token)) usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (value === undefined || value.startsWith("--")) usage(`missing value for ${token}`);
    options[token.slice(2)] = value;
    index += 1;
  }
  if (command === "due") {
    if (options.limit !== undefined && (!Number.isInteger(Number(options.limit)) || Number(options.limit) < 1 || Number(options.limit) > 100)) {
      usage("--limit must be an integer from 1 to 100");
    }
    if (options.now !== undefined && !Number.isFinite(Date.parse(options.now))) usage("--now must be an ISO timestamp");
    if (options["status-id"] !== undefined || options.bucket !== undefined) usage("--status-id and --bucket are only valid for capture");
  } else if (command === "capture") {
    if (!/^\d+$/.test(String(options["status-id"] || ""))) usage("capture requires --status-id with digits only");
    if (!buckets.includes(options.bucket)) usage("capture requires --bucket h1|h24|d7");
    if (options.limit !== undefined || options.now !== undefined) usage("--limit and --now are only valid for due");
  } else if (options.limit !== undefined || options.now !== undefined || options["status-id"] !== undefined || options.bucket !== undefined) {
    usage(`${command} does not accept these options`);
  }
  return options;
}

function emptyQueue() {
  return { schemaVersion: 1, updatedAt: null, tasks: {} };
}

async function readQueue() {
  try {
    const value = JSON.parse(await readFile(queuePath, "utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object" || !value.tasks || Array.isArray(value.tasks) || typeof value.tasks !== "object") {
      throw new Error("metrics queue must contain a tasks object");
    }
    return { ...emptyQueue(), ...value, tasks: { ...value.tasks } };
  } catch (error) {
    if (error.code === "ENOENT") return emptyQueue();
    throw error;
  }
}

async function writeQueue(queue) {
  queue.schemaVersion = 1;
  queue.updatedAt = new Date().toISOString();
  queue.tasks ||= {};
  const temporaryPath = `${queuePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(queue, null, 2)}\n`, "utf8");
  await rename(temporaryPath, queuePath);
}

async function readIndex() {
  const value = JSON.parse(await readFile(indexPath, "utf8"));
  if (!value || !Array.isArray(value.entries)) throw new Error("发布索引 must contain an entries array");
  return value;
}

function taskKey(statusId, bucket) {
  return `${statusId}::${bucket}`;
}

function parsePublishedAt(value) {
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) throw new Error(`invalid publishedAt: ${value}`);
  return milliseconds;
}

function makeTask(entry, bucket, nowMs) {
  const statusId = String(entry.statusId || "");
  if (!/^\d+$/.test(statusId)) throw new Error(`invalid statusId: ${entry.statusId}`);
  if (typeof entry.publicUrl !== "string" || !entry.publicUrl) throw new Error(`missing publicUrl for ${statusId}`);
  if (typeof entry.artifactDirectory !== "string" || !entry.artifactDirectory) throw new Error(`missing artifactDirectory for ${statusId}`);
  const publishedAtMs = parsePublishedAt(entry.publishedAt);
  const offsetMs = bucketOffsetsMs[bucket];
  const windowMissed = nowMs - publishedAtMs > offsetMs * 2;
  return {
    statusId,
    publicUrl: entry.publicUrl,
    artifactDirectory: entry.artifactDirectory,
    bucket,
    dueAt: new Date(publishedAtMs + offsetMs).toISOString(),
    attempts: 0,
    lastAttemptAt: null,
    lastError: windowMissed ? "window_missed" : null,
    status: windowMissed ? "abandoned" : "pending"
  };
}

function countStatuses(tasks) {
  const counts = { pending: 0, captured: 0, abandoned: 0 };
  for (const task of Object.values(tasks)) {
    if (counts[task.status] !== undefined) counts[task.status] += 1;
  }
  return counts;
}

function compactError(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

function numericOrNull(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function findMatchingBrace(text, openingIndex) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = openingIndex; index < text.length; index += 1) {
    const character = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (character === "\\") escaped = true;
      else if (character === "\"") inString = false;
      continue;
    }
    if (character === "\"") inString = true;
    else if (character === "{") depth += 1;
    else if (character === "}") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  throw new Error("unterminated JSON object");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function propertyObjectRange(text, property, start = 0, end = text.length) {
  const matcher = new RegExp(`"${escapeRegex(property)}"\\s*:\\s*\\{`, "g");
  matcher.lastIndex = start;
  const match = matcher.exec(text);
  if (!match || match.index >= end) throw new Error(`missing object property: ${property}`);
  const openingIndex = match.index + match[0].lastIndexOf("{");
  const closingIndex = findMatchingBrace(text, openingIndex);
  if (closingIndex >= end) throw new Error(`property ${property} escapes its JSON object`);
  return { openingIndex, closingIndex };
}

function replaceMetricBucket(jsonText, bucket, value) {
  const metricsRange = propertyObjectRange(jsonText, "metrics");
  const bucketRange = propertyObjectRange(jsonText, bucket, metricsRange.openingIndex + 1, metricsRange.closingIndex);
  const lineStart = jsonText.lastIndexOf("\n", bucketRange.openingIndex) + 1;
  const indentation = (jsonText.slice(lineStart, bucketRange.openingIndex).match(/^[ \t]*/) || [""])[0];
  const replacement = JSON.stringify(value, null, 2).replace(/\n/g, `\n${indentation}`);
  return `${jsonText.slice(0, bucketRange.openingIndex)}${replacement}${jsonText.slice(bucketRange.closingIndex + 1)}`;
}

function locateJsonBlock(markdown) {
  const blocks = [...markdown.matchAll(/```json[ \t]*\r?\n([\s\S]*?)\r?\n```/g)];
  if (blocks.length !== 1) throw new Error(`发布记录.md must contain exactly one JSON block, found ${blocks.length}`);
  const block = blocks[0];
  const jsonText = block[1];
  const jsonStart = block.index + block[0].indexOf(jsonText);
  return { jsonText, jsonStart, jsonEnd: jsonStart + jsonText.length };
}

async function writeRecordMetric(task, post, capturedAt) {
  const recordPath = path.resolve(task.artifactDirectory, "发布记录.md");
  const markdown = await readFile(recordPath, "utf8");
  const block = locateJsonBlock(markdown);
  let record;
  try {
    record = JSON.parse(block.jsonText);
  } catch (error) {
    throw new Error(`发布记录.md JSON parse failed: ${error.message}`);
  }
  // 共用记录会让后一个 statusId 覆盖先前帖的桶，必须在写入前停下。
  if (record.publicUrl !== task.publicUrl) throw new Error("record publicUrl does not match metrics task publicUrl");
  if (!record.metrics || typeof record.metrics !== "object" || !record.metrics[task.bucket] || typeof record.metrics[task.bucket] !== "object") {
    throw new Error(`record metrics.${task.bucket} is missing`);
  }
  const metric = {
    views: numericOrNull(post?.metrics?.views),
    likes: numericOrNull(post?.metrics?.likes),
    replies: numericOrNull(post?.metrics?.replies),
    reposts: numericOrNull(post?.metrics?.retweets),
    bookmarks: null,
    follows: null,
    capturedAt
  };
  const updatedJson = replaceMetricBucket(block.jsonText, task.bucket, metric);
  const updatedMarkdown = `${markdown.slice(0, block.jsonStart)}${updatedJson}${markdown.slice(block.jsonEnd)}`;
  const temporaryPath = `${recordPath}.tmp`;
  await writeFile(temporaryPath, updatedMarkdown, "utf8");
  await rename(temporaryPath, recordPath);
  return { recordPath, metric };
}

function backoffTask(task, error, now) {
  task.attempts = (Number(task.attempts) || 0) + 1;
  task.lastAttemptAt = now;
  task.lastError = compactError(error);
  if (task.attempts >= 5) {
    task.status = "abandoned";
    return;
  }
  const delayMinutes = Math.min(240, 15 * (2 ** (task.attempts - 1)));
  task.dueAt = new Date(Date.parse(now) + delayMinutes * 60_000).toISOString();
  task.status = "pending";
}

function shouldFallbackTweetDetail(error) {
  const message = String(error?.message || error || "");
  return /graphql\/TweetDetail\s+(?:4\d\d|5\d\d)/i.test(message)
    || /GRAPHQL_VALIDATION_FAILED/i.test(message)
    || /includePromoted/i.test(message);
}

function handleFromTask(task) {
  try {
    const parsed = new URL(task.publicUrl);
    const match = parsed.pathname.match(/^\/([^/]+)\/status\/\d+/);
    if (match) return match[1];
  } catch {
    // 没有可用 URL 时退回本账号时间线，不能从别的字段猜作者。
  }
  return "memegoai";
}

async function readPostForMetrics(service, task) {
  let detailError = null;
  try {
    const post = await service.getTweetDetail(task.statusId);
    if (post && String(post.id || "") === task.statusId) return post;
    detailError = new Error(`tweet ${task.statusId} was not found via TweetDetail`);
  } catch (error) {
    if (!shouldFallbackTweetDetail(error)) throw error;
    detailError = error;
  }
  if (typeof service.getUserTweets !== "function") throw detailError;
  const handle = handleFromTask(task);
  const response = await service.getUserTweets(handle, { count: 20, includeReplies: true });
  const post = (response?.posts || []).find((item) => String(item?.id || "") === task.statusId);
  if (!post) {
    const suffix = detailError ? `; TweetDetail: ${String(detailError.message || detailError).replace(/\s+/g, " ").trim().slice(0, 180)}` : "";
    throw new Error(`tweet ${task.statusId} was not found via ${response?.endpoint || "UserTweetsAndReplies"}${suffix}`);
  }
  return post;
}

function windowMissedError() {
  const error = new Error("window_missed tasks cannot be force-captured");
  error.code = "METRICS_WINDOW_MISSED";
  return error;
}

function windowExpired(task, nowMs) {
  const dueAtMs = Date.parse(task.dueAt);
  const offsetMs = bucketOffsetsMs[task.bucket];
  return Number.isFinite(dueAtMs) && Number.isFinite(offsetMs) && nowMs > dueAtMs + offsetMs;
}

async function captureTask(task, service, serviceError) {
  const capturedAt = new Date().toISOString();
  if (task.status === "abandoned" && task.lastError === "window_missed") {
    throw windowMissedError();
  }
  if (windowExpired(task, Date.now())) {
    if (task.status === "pending") {
      task.status = "abandoned";
      task.lastError = "window_missed";
    }
    throw windowMissedError();
  }
  if (serviceError) throw serviceError;
  const post = await readPostForMetrics(service, task);
  if (!post) throw new Error(`tweet ${task.statusId} was not found`);
  if (String(post.id || "") !== task.statusId) throw new Error(`tweet detail returned unexpected id ${post.id || "(missing)"}`);
  const record = await writeRecordMetric(task, post, capturedAt);
  task.status = "captured";
  task.lastAttemptAt = capturedAt;
  task.lastError = null;
  return record;
}

async function initializeService() {
  try {
    return { service: await apidanceService(), error: null };
  } catch (error) {
    return { service: null, error };
  }
}

async function enqueue() {
  const queue = await readQueue();
  const index = await readIndex();
  const nowMs = Date.now();
  let created = 0;
  let abandoned = 0;
  let skipped = 0;
  for (const entry of index.entries) {
    if (!/^\d+$/.test(String(entry.statusId || ""))) {
      skipped += 1;
      continue;
    }
    for (const bucket of buckets) {
      const key = taskKey(entry.statusId, bucket);
      if (queue.tasks[key]) continue;
      const task = makeTask(entry, bucket, nowMs);
      queue.tasks[key] = task;
      created += 1;
      if (task.status === "abandoned") abandoned += 1;
    }
  }
  await writeQueue(queue);
  return { operation: "enqueue", created, abandonedCreated: abandoned, skippedEntries: skipped, tasks: Object.keys(queue.tasks).length, counts: countStatuses(queue.tasks), ok: true };
}

function abandonExpiredTasks(queue, nowMs) {
  let abandoned = 0;
  for (const task of Object.values(queue.tasks)) {
    if (task.status !== "pending" || !windowExpired(task, nowMs)) continue;
    task.status = "abandoned";
    task.lastError = "window_missed";
    abandoned += 1;
  }
  return abandoned;
}

function dueTasks(queue, nowMs, limit) {
  return Object.values(queue.tasks)
    .filter((task) => task.status === "pending" && Number.isFinite(Date.parse(task.dueAt)) && Date.parse(task.dueAt) <= nowMs && !windowExpired(task, nowMs))
    .sort((left, right) => Date.parse(left.dueAt) - Date.parse(right.dueAt))
    .slice(0, limit);
}

async function processTasks(queue, tasks) {
  const { service, error: serviceError } = await initializeService();
  const results = [];
  for (const task of tasks) {
    try {
      const record = await captureTask(task, service, serviceError);
      results.push({ statusId: task.statusId, bucket: task.bucket, status: "captured", recordPath: record.recordPath });
    } catch (error) {
      const at = new Date().toISOString();
      if (error?.code === "METRICS_WINDOW_MISSED") {
        results.push({ statusId: task.statusId, bucket: task.bucket, status: task.status, error: "window_missed" });
        continue;
      }
      backoffTask(task, error, at);
      if (task.status === "abandoned") {
        try {
          await writeRecordMetric(task, null, at);
        } catch (recordError) {
          task.lastError = `${task.lastError}; metrics_record_write_failed: ${compactError(recordError)}`.slice(0, 300);
        }
      }
      results.push({ statusId: task.statusId, bucket: task.bucket, status: task.status, error: task.lastError });
    }
  }
  if (tasks.length) await writeQueue(queue);
  const failures = results.filter((result) => result.error);
  return { results, failures };
}

async function due(options) {
  const queue = await readQueue();
  const nowMs = options.now ? Date.parse(options.now) : Date.now();
  const expired = abandonExpiredTasks(queue, nowMs);
  const tasks = dueTasks(queue, nowMs, Number(options.limit) || 20);
  const processed = await processTasks(queue, tasks);
  if (expired && !tasks.length) await writeQueue(queue);
  return {
    operation: "due",
    now: new Date(nowMs).toISOString(),
    selected: tasks.length,
    expiredAbandoned: expired,
    captured: processed.results.length - processed.failures.length,
    failed: processed.failures.length,
    results: processed.results,
    counts: countStatuses(queue.tasks),
    ok: processed.failures.length === 0
  };
}

async function capture(options) {
  const queue = await readQueue();
  const index = await readIndex();
  const key = taskKey(options["status-id"], options.bucket);
  if (!queue.tasks[key]) {
    const entry = index.entries.find((candidate) => String(candidate.statusId) === options["status-id"]);
    if (!entry) throw new Error(`statusId ${options["status-id"]} is not in 发布索引`);
    queue.tasks[key] = makeTask(entry, options.bucket, Date.now());
  }
  const processed = await processTasks(queue, [queue.tasks[key]]);
  return {
    operation: "capture",
    selected: 1,
    captured: processed.results.length - processed.failures.length,
    failed: processed.failures.length,
    results: processed.results,
    counts: countStatuses(queue.tasks),
    ok: processed.failures.length === 0
  };
}

async function status() {
  const queue = await readQueue();
  const nowMs = Date.now();
  const overdue = dueTasks(queue, nowMs, Number.MAX_SAFE_INTEGER).length;
  return {
    operation: "status",
    tasks: Object.keys(queue.tasks).length,
    overdue,
    counts: countStatuses(queue.tasks),
    ok: true
  };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  const prefix = result.ok ? "PASS:" : "FAIL:";
  if (result.operation === "enqueue") {
    console.log(`${prefix} tasks=${result.tasks} created=${result.created} abandoned=${result.abandonedCreated}`);
  } else if (result.operation === "status") {
    console.log(`${prefix} tasks=${result.tasks} pending=${result.counts.pending} captured=${result.counts.captured} abandoned=${result.counts.abandoned} overdue=${result.overdue}`);
  } else {
    console.log(`${prefix} selected=${result.selected} captured=${result.captured} failed=${result.failed}`);
    for (const item of result.results) {
      if (item.error) console.log(`FAIL ${item.statusId}::${item.bucket}: ${item.error}`);
    }
  }
}

try {
  const options = parseArgs(process.argv.slice(2));
  const result = options.command === "enqueue"
    ? await enqueue()
    : options.command === "due"
      ? await due(options)
      : options.command === "capture"
        ? await capture(options)
        : await status();
  emit(result, options.json);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compactError(error)}`);
  process.exitCode = 2;
}
