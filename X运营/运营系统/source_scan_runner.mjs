#!/usr/bin/env node

import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { apidanceService } from "./lib/apidance.mjs";

const execFile = promisify(execFileCallback);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const registry = JSON.parse(await readFile(path.join(scriptDir, "消息源注册表.json"), "utf8"));
const schedulerPath = path.join(scriptDir, "source_scan_scheduler.mjs");
const inboundPath = path.join(scriptDir, "inbound_triage.mjs");
const defaultOutputDir = path.join(scriptDir, "扫描结果");
const snapshotPath = path.join(scriptDir, "消息源内容快照.json");
const requestTimeoutMs = 12_000;

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node source_scan_runner.mjs due [--limit N] [--ids ID[,ID...]] [--output-dir PATH] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  const options = { command, json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (!token.startsWith("--")) usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (value === undefined || value.startsWith("--")) usage(`missing value for ${token}`);
    options[token.slice(2)] = value;
    index += 1;
  }
  if (command !== "due") usage("command must be due");
  if (options.limit !== undefined && (!Number.isInteger(Number(options.limit)) || Number(options.limit) < 1 || Number(options.limit) > 100)) {
    usage("--limit must be an integer from 1 to 100");
  }
  if (options.ids !== undefined && !String(options.ids).trim()) usage("--ids must contain at least one source ID");
  return options;
}

function compact(value, limit = 600) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);
}

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function readSnapshots() {
  try {
    const value = JSON.parse(await readFile(snapshotPath, "utf8"));
    return value && typeof value === "object" ? { schemaVersion: 1, routes: {}, ...value } : { schemaVersion: 1, routes: {} };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return { schemaVersion: 1, routes: {} };
  }
}

async function writeSnapshots(snapshots) {
  snapshots.schemaVersion = 1;
  snapshots.updatedAt = new Date().toISOString();
  snapshots.routes ||= {};
  const temporaryPath = `${snapshotPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(snapshots, null, 2)}\n`, "utf8");
  await rename(temporaryPath, snapshotPath);
}

function snapshotItem(item) {
  return {
    title: compact(item.title || item.text, 500),
    url: item.url || null,
    publishedAt: item.publishedAt || item.updatedAt || null,
    summary: compact(item.summary, 800),
    downloads: Number.isFinite(item.downloads) ? item.downloads : null
  };
}

function snapshotFingerprint(items) {
  return createHash("sha256").update(JSON.stringify(items)).digest("hex");
}

function routeSnapshotKey(source, route) {
  return [source.id, route.kind, route.url || route.handle || route.queryGroup].join("::");
}

function summarizeChange(previousItems, currentItems) {
  const keyFor = (item) => item.url || `${item.title}|${item.publishedAt || ""}`;
  const previous = new Map(previousItems.map((item) => [keyFor(item), item]));
  const current = new Map(currentItems.map((item) => [keyFor(item), item]));
  const added = currentItems.filter((item) => !previous.has(keyFor(item)));
  const removed = previousItems.filter((item) => !current.has(keyFor(item)));
  const changed = currentItems.filter((item) => {
    const before = previous.get(keyFor(item));
    return before && JSON.stringify(before) !== JSON.stringify(item);
  });
  const examples = [...added, ...changed].slice(0, 3).map((item) => item.title).filter(Boolean);
  return {
    addedItemCount: added.length,
    removedItemCount: removed.length,
    changedItemCount: changed.length,
    summary: [
      added.length ? `新增 ${added.length}` : null,
      changed.length ? `变更 ${changed.length}` : null,
      removed.length ? `移除 ${removed.length}` : null,
      examples.length ? `例：${examples.join("；")}` : null
    ].filter(Boolean).join("，") || "内容指纹变化，未能归类为条目差异"
  };
}

function trackRouteChange(source, route, items, snapshots, capturedAt) {
  if (!route.changeDetection) return null;
  const key = routeSnapshotKey(source, route);
  const currentItems = items.map(snapshotItem);
  const fingerprint = snapshotFingerprint(currentItems);
  const previous = snapshots.routes[key]?.current || null;
  const current = { capturedAt, fingerprint, items: currentItems };
  snapshots.routes[key] = { current, previous };
  if (!previous) return { status: "baseline", previousCapturedAt: null, summary: "已建立首个可比快照" };
  if (previous.fingerprint === fingerprint) {
    return { status: "unchanged", previousCapturedAt: previous.capturedAt, summary: "本轮无变化" };
  }
  return { status: "changed", previousCapturedAt: previous.capturedAt, ...summarizeChange(previous.items || [], currentItems) };
}

function sortByDate(left, right) {
  return Date.parse(right.publishedAt || right.updatedAt || 0) - Date.parse(left.publishedAt || left.updatedAt || 0);
}

async function fetchResponse(url, { json = false } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), requestTimeoutMs);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "memegoai-source-radar/1.0 newsroom@example.com",
        Accept: json ? "application/json, text/plain;q=0.9, */*;q=0.1" : "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.1"
      },
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return json ? await response.json() : await response.text();
  } finally {
    clearTimeout(timer);
  }
}

async function scanApidanceAccount(route) {
  const service = await apidanceService();
  const response = await service.getUserTweets(route.handle, {
    count: Number(registry.globalPolicy.maxPostsPerRetrievalRequest) || 20,
    includeReplies: route.includeReplies === true
  });
  const items = (response.posts || [])
    .map((post) => ({
      id: post.id,
      url: post.url,
      handle: post.handle,
      authorName: post.authorName,
      publishedAt: post.createdAt,
      text: compact(post.text),
      mediaCount: (post.media || []).length,
      metrics: post.metrics || null,
      quotedPostUrl: post.quotedPost?.url || null
    }))
    .sort(sortByDate);
  return { endpoint: response.endpoint, items };
}

async function scanApidanceSearch(route) {
  const query = registry.globalPolicy.searchQueryGroups?.[route.queryGroup];
  if (!query) throw new Error(`unconfigured query group: ${route.queryGroup}`);
  const service = await apidanceService();
  const request = () => service.searchTweets({
    query,
    count: Number(registry.globalPolicy.maxPostsPerRetrievalRequest) || 20,
    product: "Latest"
  });
  let retriedAfter404 = false;
  let response;
  try {
    response = await request();
  } catch (error) {
    if (!route.retryOnSearch404 || !/graphql\/SearchTimeline 404/.test(String(error?.message || ""))) throw error;
    retriedAfter404 = true;
    await delay(600);
    response = await request();
  }
  const items = (response.posts || []).map((post) => ({
    id: post.id,
    url: post.url,
    handle: post.handle,
    authorName: post.authorName,
    publishedAt: post.createdAt,
    text: compact(post.text),
    mediaCount: (post.media || []).length,
    metrics: post.metrics || null,
    quotedPostUrl: post.quotedPost?.url || null
  })).sort(sortByDate);
  return { endpoint: response.endpoint, retriedAfter404, items };
}

function profileCountOrNull(value) {
  const count = Number(value);
  return Number.isFinite(count) && count >= 0 ? count : null;
}

async function scanXProfile(route) {
  const service = await apidanceService();
  if (typeof service.getUserProfile !== "function") {
    const error = new Error("Apidance does not expose getUserProfile; refusing to infer follower or post counts from a timeline");
    error.code = "APIDANCE_PROFILE_UNAVAILABLE";
    throw error;
  }
  const response = await service.getUserProfile(route.handle);
  const profile = response?.user || response?.data?.user || response?.data || response;
  const followersCount = profileCountOrNull(profile?.followers_count ?? profile?.followersCount ?? profile?.legacy?.followers_count);
  const statusesCount = profileCountOrNull(profile?.statuses_count ?? profile?.statusesCount ?? profile?.legacy?.statuses_count);
  if (followersCount === null && statusesCount === null) {
    const error = new Error("Apidance profile response does not contain followers_count or statuses_count");
    error.code = "APIDANCE_PROFILE_INVALID";
    throw error;
  }
  const handle = String(profile?.screen_name || profile?.username || route.handle).replace(/^@/, "");
  // 快照只保留标题、链接和摘要，计数必须放入摘要才能参与已有的变化检测。
  return {
    endpoint: "UserProfile",
    items: [{
      title: `@${handle} profile`,
      url: `https://x.com/${handle}`,
      summary: `followers_count=${followersCount ?? "null"}; statuses_count=${statusesCount ?? "null"}`,
      followers_count: followersCount,
      statuses_count: statusesCount
    }]
  };
}

function tagValue(xml, tag) {
  const match = String(xml).match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return compact(match?.[1]?.replace(/<[^>]+>/g, " "));
}

function rssItems(xml, url) {
  const chunks = String(xml).match(/<(entry|item)\b[\s\S]*?<\/\1>/gi) || [];
  return chunks.slice(0, 20).map((chunk) => ({
    title: tagValue(chunk, "title"),
    publishedAt: tagValue(chunk, "updated") || tagValue(chunk, "published") || tagValue(chunk, "pubDate"),
    url: chunk.match(/<link[^>]+href=["']([^"']+)/i)?.[1] || tagValue(chunk, "link") || url,
    summary: tagValue(chunk, "summary") || tagValue(chunk, "description")
  })).filter((item) => item.title);
}

function htmlSummary(html, url) {
  const source = String(html);
  const title = compact(source.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/<[^>]+>/g, " "));
  const description = compact(
    source.match(/<meta[^>]+(?:name|property)=["'](?:description|og:description)["'][^>]+content=["']([^"']+)/i)?.[1] ||
    source.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:description|og:description)/i)?.[1]
  );
  return [{ title, url, summary: description }].filter((item) => item.title || item.summary);
}

function resolveHttpItemUrl(route, item) {
  if (item.html_url || item.url || item.pdf_url) return item.html_url || item.url || item.pdf_url;
  if (item.slug && item.id) return new URL(`/t/${item.slug}/${item.id}`, route.url).href;
  if (item.id && route.itemUrlTemplate) {
    return route.itemUrlTemplate.replaceAll("{id}", encodeURIComponent(String(item.id)));
  }
  if (item.id && route.kind === "model_hub") return `https://huggingface.co/${item.id}`;
  return route.url;
}

async function scanHttpRoute(route) {
  if (["github_org", "model_hub", "http_json"].includes(route.kind)) {
    const data = await fetchResponse(route.url, { json: true });
    const metricValue = Number(data?.downloads);
    const values = Array.isArray(data)
      ? data
      : data.items || data.results || data.data || data.topic_list?.topics || data.incidents
        || (Number.isFinite(metricValue) ? [{ title: route.metricLabel || route.url, downloads: metricValue, updatedAt: data.end || data.timestamp || null }] : []);
    return {
      items: values.slice(0, 20).map((raw) => {
        const item = raw.paper || raw;
        return {
          title: item.title || item.full_name || item.name || item.id || item.document_number || "untitled",
          url: resolveHttpItemUrl(route, item),
          updatedAt: item.updated_at || item.lastModified || item.last_modified || item.publication_date || item.published_at || item.last_posted_at || item.updatedAt || null,
          summary: compact(item.description || item.abstract || item.pipeline_tag || item.type || (item.private === true ? "private repository" : "")),
          downloads: Number.isFinite(item.downloads) ? item.downloads : Number.isFinite(Number(item[route.metricField])) ? Number(item[route.metricField]) : null
        };
      })
    };
  }
  const body = await fetchResponse(route.url);
  return { items: ["rss", "atom"].includes(route.kind) ? rssItems(body, route.url) : htmlSummary(body, route.url) };
}

async function scanRoute(route) {
  if (route.kind === "apidance_account") return scanApidanceAccount(route);
  if (route.kind === "apidance_search") return scanApidanceSearch(route);
  if (route.kind === "x_profile") return scanXProfile(route);
  if (["github_org", "model_hub", "http_json", "rss", "atom", "web_page"].includes(route.kind)) return scanHttpRoute(route);
  throw new Error(`unsupported route kind: ${route.kind}`);
}

async function schedulerDue(limit) {
  const { stdout } = await execFile(process.execPath, [schedulerPath, "due", "--limit", String(limit), "--json"], { maxBuffer: 2_000_000 });
  return JSON.parse(stdout);
}

function explicitDue(ids) {
  const requestedIds = [...new Set(String(ids).split(",").map((id) => id.trim()).filter(Boolean))];
  const sources = requestedIds.map((id) => registry.sources.find((source) => source.id === id));
  const missing = requestedIds.filter((id, index) => !sources[index]);
  if (missing.length) usage(`unknown source IDs: ${missing.join(", ")}`);
  return {
    generatedAt: new Date().toISOString(),
    dueCountReturned: sources.length,
    dueSources: sources
  };
}

async function record(sourceId, status, items, note) {
  await execFile(process.execPath, [schedulerPath, "record", "--id", sourceId, "--status", status, "--items", String(items), "--note", note], { maxBuffer: 20_000 });
}

async function refreshInboundQueue(outputDir) {
  const env = { ...process.env, INBOUND_SCAN_RESULTS_DIR: outputDir };
  if (outputDir !== defaultOutputDir && !process.env.INBOUND_QUEUE_PATH) {
    env.INBOUND_QUEUE_PATH = path.join(outputDir, "inbound-queue.json");
  }
  try {
    const { stdout } = await execFile(process.execPath, [inboundPath, "scan", "--hours", "24", "--json"], {
      maxBuffer: 2_000_000,
      env
    });
    return JSON.parse(stdout);
  } catch (error) {
    return { ok: false, error: compact(error?.stderr || error?.stdout || error.message, 240) };
  }
}

async function scanSource(source, snapshots) {
  const allowedRoutes = source.retrieval.slice(0, Number(registry.globalPolicy.maxRoutesPerSourceCycle) || 4);
  const routes = [];
  for (const route of allowedRoutes) {
    try {
      const result = await scanRoute(route);
      const capturedAt = new Date().toISOString();
      const change = trackRouteChange(source, route, result.items, snapshots, capturedAt);
      routes.push({ ...route, status: "success", itemCount: result.items.length, endpoint: result.endpoint || null, retriedAfter404: result.retriedAfter404 || false, change, items: result.items });
    } catch (error) {
      const skipped = error?.code === "APIDANCE_PROFILE_UNAVAILABLE";
      routes.push({
        ...route,
        status: skipped ? "skipped" : "failure",
        itemCount: 0,
        error: compact(error.message, 240),
        errorCode: typeof error?.code === "string" ? error.code : null,
        items: []
      });
    }
  }
  const successful = routes.filter((route) => route.status === "success");
  const skipped = routes.filter((route) => route.status === "skipped");
  const failed = routes.filter((route) => route.status === "failure");
  const itemCount = routes.reduce((sum, route) => sum + route.itemCount, 0);
  const status = failed.length === 0 && successful.length === 0 && skipped.length
    ? "skipped"
    : failed.length === 0
      ? (successful.length === routes.length ? "success" : "partial")
      : successful.length || skipped.length
        ? "partial"
        : "failure";
  const notConfigured = routes.some((route) => route.errorCode === "APIDANCE_NOT_CONFIGURED");
  const profileUnavailable = routes.some((route) => route.errorCode === "APIDANCE_PROFILE_UNAVAILABLE");
  const note = `${successful.length}/${routes.length} routes completed${notConfigured ? "; APIDANCE_NOT_CONFIGURED" : ""}${profileUnavailable ? "; APIDANCE_PROFILE_UNAVAILABLE" : ""}`;
  await record(source.id, status, itemCount, note);
  return { id: source.id, displayName: source.displayName, sourceClass: source.sourceClass, status, itemCount, routes };
}

function recentSignals(sources, nowMs) {
  const cutoffMs = nowMs - 48 * 60 * 60 * 1000;
  const signals = [];
  for (const source of sources) {
    // self-* 只服务复盘和入站队列，不能把本账号产物重新送回选题候选层。
    if (["self_account", "self_inbound"].includes(source.sourceClass)) continue;
    for (const route of source.routes) {
      // Repository activity and generic web pages are leads, not dated publication events.
      if (!["apidance_account", "apidance_search", "rss", "atom", "http_json"].includes(route.kind)) continue;
      if (route.signalOnChangeOnly && route.change?.status !== "changed") continue;
      for (const item of route.items || []) {
        const occurredAt = item.publishedAt || item.updatedAt;
        if (!occurredAt || Date.parse(occurredAt) < cutoffMs) continue;
        signals.push({
          sourceId: source.id,
          sourceClass: source.sourceClass,
          routeKind: route.kind,
          occurredAt,
          title: item.title || item.text || "untitled",
          url: item.url || route.url || null,
          mediaCount: item.mediaCount || 0
        });
      }
    }
  }
  return signals.sort((left, right) => Date.parse(right.occurredAt) - Date.parse(left.occurredAt));
}

const options = parseArgs(process.argv.slice(2));
const due = options.ids
  ? explicitDue(options.ids)
  : await schedulerDue(options.limit || registry.globalPolicy.maxSourcesPerCycle || 12);
const snapshots = await readSnapshots();
const sources = [];
for (const source of due.dueSources) sources.push(await scanSource(source, snapshots));
await writeSnapshots(snapshots);

const completedAt = new Date().toISOString();
const output = {
  schemaVersion: 1,
  startedAt: due.generatedAt,
  completedAt,
  sourceCount: sources.length,
  sources,
  recentSignals: recentSignals(sources, Date.parse(completedAt))
};
const outputDir = path.resolve(options["output-dir"] || defaultOutputDir);
await mkdir(outputDir, { recursive: true });
const outputPath = path.join(outputDir, `${completedAt.replace(/[:.]/g, "-")}.json`);
await writeFile(outputPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");

const inbound = await refreshInboundQueue(outputDir);
const summary = {
  output: outputPath,
  sourceCount: output.sourceCount,
  statuses: Object.fromEntries([...new Set(sources.map((source) => source.status))].map((status) => [status, sources.filter((source) => source.status === status).length])),
  recentSignalCount: output.recentSignals.length,
  inbound
};
if (options.json) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`PASS: sources=${summary.sourceCount} signals=${summary.recentSignalCount} output=${summary.output}`);
  if (inbound?.ok) console.log(`PASS: inbound created=${inbound.created} refreshed=${inbound.refreshed} answerable=${inbound.counts?.answerable || 0}`);
  else if (inbound?.error) console.log(`FAIL: inbound ${inbound.error}`);
}
