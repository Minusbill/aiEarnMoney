#!/usr/bin/env node

import { mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { gunzip, gzip } from "node:zlib";
import { promisify } from "node:util";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultScanRoot = path.join(scriptDir, "扫描结果");
const scanRoot = process.env.SCAN_RETENTION_ROOT ? path.resolve(process.env.SCAN_RETENTION_ROOT) : defaultScanRoot;
const archiveRoot = path.join(scanRoot, "归档");
const gzipAsync = promisify(gzip);
const gunzipAsync = promisify(gunzip);

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node scan_retention.mjs prune [--keep-days 7] [--dry-run] [--no-dry-run] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (command !== "prune") usage("command must be prune");
  const options = { command, keepDays: 7, dryRun: true, json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--dry-run") {
      options.dryRun = true;
      continue;
    }
    if (token === "--no-dry-run") {
      options.dryRun = false;
      continue;
    }
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token !== "--keep-days") usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (!value || value.startsWith("--")) usage("missing value for --keep-days");
    options.keepDays = Number(value);
    index += 1;
  }
  if (!Number.isInteger(options.keepDays) || options.keepDays < 1 || options.keepDays > 365) usage("--keep-days must be an integer from 1 to 365");
  return options;
}

function currentTime() {
  if (!process.env.SCAN_RETENTION_NOW) return new Date();
  const value = new Date(process.env.SCAN_RETENTION_NOW);
  if (!Number.isFinite(value.getTime())) throw new Error("SCAN_RETENTION_NOW must be an ISO timestamp");
  return value;
}

function compact(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

function scanTimestamp(result, fileName) {
  const fromResult = Date.parse(result.completedAt || result.startedAt);
  if (Number.isFinite(fromResult)) return fromResult;
  const fromFile = Date.parse(fileName.replace(/\.json$/, "").replace(/^(.{10})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z.*$/, "$1T$2:$3:$4.$5Z"));
  return Number.isFinite(fromFile) ? fromFile : NaN;
}

function utcDay(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10);
}

function utcMonth(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 7);
}

function hasFailureSample(result) {
  return (result.sources || []).some((source) => {
    if (source.status !== "success") return true;
    return (source.routes || []).some((route) => route.status === "failure");
  });
}

async function loadScanFiles() {
  let entries;
  try {
    entries = await readdir(scanRoot, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return { scans: [], errors: [{ path: scanRoot, error: "directory does not exist" }] };
    throw error;
  }
  const scans = [];
  const errors = [];
  for (const entry of entries.filter((item) => item.isFile() && item.name.endsWith(".json")).sort((left, right) => left.name.localeCompare(right.name))) {
    const filePath = path.join(scanRoot, entry.name);
    try {
      const result = JSON.parse(await readFile(filePath, "utf8"));
      const timestamp = scanTimestamp(result, entry.name);
      if (!Number.isFinite(timestamp)) throw new Error("missing completedAt/startedAt and unparseable filename timestamp");
      scans.push({ filePath, fileName: entry.name, result, timestamp, hasFailure: hasFailureSample(result) });
    } catch (error) {
      errors.push({ path: filePath, error: compact(error) });
    }
  }
  return { scans, errors };
}

function latestSuccessBySourceDay(scans) {
  const retained = new Set();
  const latest = new Map();
  for (const scan of scans) {
    for (const source of scan.result.sources || []) {
      if (source.status !== "success" || !source.id) continue;
      const key = `${source.id}\u0000${utcDay(scan.timestamp)}`;
      const previous = latest.get(key);
      if (!previous || scan.timestamp > previous.timestamp) latest.set(key, scan);
    }
  }
  for (const scan of latest.values()) retained.add(scan.filePath);
  return retained;
}

function planRetention(scans, options, nowMs) {
  const keepMs = options.keepDays * 86_400_000;
  const archiveMs = 30 * 86_400_000;
  const young = [];
  const middle = [];
  const old = [];
  for (const scan of scans) {
    const ageMs = Math.max(0, nowMs - scan.timestamp);
    if (ageMs < keepMs) young.push(scan);
    else if (ageMs <= archiveMs) middle.push(scan);
    else old.push(scan);
  }
  const latest = latestSuccessBySourceDay(middle);
  const keepLatestSuccess = middle.filter((scan) => latest.has(scan.filePath));
  const keepFailure = middle.filter((scan) => scan.hasFailure && !latest.has(scan.filePath));
  const deleteFiles = middle.filter((scan) => !latest.has(scan.filePath) && !scan.hasFailure);
  const archives = Object.entries(Object.groupBy(old, (scan) => utcMonth(scan.timestamp)))
    .map(([month, files]) => ({ month, files }))
    .sort((left, right) => left.month.localeCompare(right.month));
  return { young, keepLatestSuccess, keepFailure, deleteFiles, archives };
}

async function readArchiveLines(archivePath) {
  try {
    const compressed = await readFile(archivePath);
    const content = (await gunzipAsync(compressed)).toString("utf8");
    const lines = content.split("\n").filter(Boolean);
    const archivedFiles = new Set();
    for (const line of lines) {
      const value = JSON.parse(line);
      if (typeof value.archivedFrom !== "string" || !value.archivedFrom) throw new Error("archive line is missing archivedFrom");
      archivedFiles.add(value.archivedFrom);
    }
    return { content: lines.length ? `${lines.join("\n")}\n` : "", archivedFiles };
  } catch (error) {
    if (error.code === "ENOENT") return { content: "", archivedFiles: new Set() };
    throw new Error(`cannot read archive ${archivePath}: ${compact(error)}`);
  }
}

async function archiveMonth(month, scans) {
  const archivePath = path.join(archiveRoot, `${month}.jsonl.gz`);
  const existing = await readArchiveLines(archivePath);
  const additions = scans.filter((scan) => !existing.archivedFiles.has(scan.fileName));
  if (!additions.length) return { archivePath, additions: 0 };
  await mkdir(archiveRoot, { recursive: true });
  const lines = additions.map((scan) => JSON.stringify({ archivedFrom: scan.fileName, archivedAt: new Date().toISOString(), result: scan.result }));
  const temporaryPath = `${archivePath}.tmp`;
  await writeFile(temporaryPath, await gzipAsync(`${existing.content}${lines.join("\n")}\n`));
  await rename(temporaryPath, archivePath);
  return { archivePath, additions: additions.length };
}

async function applyPlan(plan) {
  const archives = [];
  for (const group of plan.archives) archives.push(await archiveMonth(group.month, group.files));
  const removals = [...plan.deleteFiles, ...plan.archives.flatMap((group) => group.files)];
  for (const scan of removals) await unlink(scan.filePath);
  return { archives, removed: removals.length };
}

function summarize(plan, loaded, options, now) {
  return {
    ok: loaded.errors.length === 0,
    operation: "prune",
    dryRun: options.dryRun,
    scanRoot,
    archiveRoot,
    keepDays: options.keepDays,
    now: now.toISOString(),
    scanned: loaded.scans.length,
    unreadable: loaded.errors,
    retained: {
      withinKeepWindow: plan.young.length,
      latestSuccessPerSourceDay: plan.keepLatestSuccess.length,
      failureOrPartialSamples: plan.keepFailure.length
    },
    delete: plan.deleteFiles.map((scan) => scan.fileName),
    archive: plan.archives.map((group) => ({ month: group.month, files: group.files.map((scan) => scan.fileName) }))
  };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`${result.ok ? "PASS:" : "FAIL:"} dry_run=${result.dryRun} scanned=${result.scanned} delete=${result.delete.length} archive=${result.archive.reduce((sum, group) => sum + group.files.length, 0)}`);
  console.log(`RETAIN young=${result.retained.withinKeepWindow} latest_success=${result.retained.latestSuccessPerSourceDay} failure_or_partial=${result.retained.failureOrPartialSamples}`);
  for (const file of result.delete) console.log(`DELETE ${file}`);
  for (const group of result.archive) for (const file of group.files) console.log(`ARCHIVE ${group.month}\t${file}`);
  for (const error of result.unreadable) console.log(`FAIL ${error.path}: ${error.error}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  const now = currentTime();
  const loaded = await loadScanFiles();
  const plan = planRetention(loaded.scans, options, now.getTime());
  const result = summarize(plan, loaded, options, now);
  if (!options.dryRun && result.ok) result.applied = await applyPlan(plan);
  emit(result, options.json);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compact(error)}`);
  process.exitCode = 2;
}
