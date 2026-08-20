#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { collectRecordFiles, readRecordFile, validateRecord } from "./record_schema.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const recordRoot = process.env.FORM_ADVISOR_RECORD_ROOT ? path.resolve(process.env.FORM_ADVISOR_RECORD_ROOT) : workspace;
const scanRoot = process.env.FORM_ADVISOR_SCAN_ROOT ? path.resolve(process.env.FORM_ADVISOR_SCAN_ROOT) : path.join(scriptDir, "扫描结果");
const knownForms = ["quote", "repost", "original", "thread", "oneliner", "reply", "image"];
const openWeightPattern = /\bopen[- ]?weights?\b|开放权重|模型权重(?:已)?开放|release(?:d|ing)? (?:the )?(?:model )?weights?|weights? (?:are )?(?:out|available)\b/i;
const weeklyOpenSourcePattern = /本周开源|weekly open.?source|open.?source.*week/i;
const licenseSeriesPattern = /许可证|license/i;

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node form_advisor.mjs [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  if (!argv.length) return { json: false };
  if (argv.length === 1 && argv[0] === "--json") return { json: true };
  usage(`unexpected argument ${argv.join(" ")}`);
}

function now() {
  if (!process.env.FORM_ADVISOR_NOW) return new Date();
  const value = new Date(process.env.FORM_ADVISOR_NOW);
  if (!Number.isFinite(value.getTime())) throw new Error("FORM_ADVISOR_NOW must be an ISO timestamp");
  return value;
}

function beijingDateParts(value) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short"
  });
  const parts = Object.fromEntries(formatter.formatToParts(value).filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  const weekday = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[parts.weekday];
  if (!Number.isInteger(weekday)) throw new Error(`cannot determine Beijing weekday: ${parts.weekday}`);
  return { year: Number(parts.year), month: Number(parts.month), day: Number(parts.day), weekday };
}

function currentWeek(value) {
  const parts = beijingDateParts(value);
  const dayMs = 86_400_000;
  // 上海时区没有夏令时，按北京时间午夜构造周边界可避免本机时区影响。
  const todayStart = Date.UTC(parts.year, parts.month - 1, parts.day) - 8 * 3_600_000;
  const start = new Date(todayStart - parts.weekday * dayMs);
  const end = new Date(start.getTime() + 7 * dayMs);
  return {
    startAt: start.toISOString(),
    endAt: end.toISOString(),
    weekday: parts.weekday,
    daysRemaining: 6 - parts.weekday
  };
}

function compact(value, limit = 240) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);
}

function recordMatchesSeries(record, pattern) {
  if (record.contentRole !== "栏目") return false;
  return pattern.test(`${record.selectionReason || ""}\n${record.topic || ""}`);
}

async function loadPublishedRecords() {
  const files = await collectRecordFiles([recordRoot]);
  const records = [];
  const invalid = [];
  let drafts = 0;
  for (const file of files) {
    try {
      const { record } = await readRecordFile(file);
      const errors = validateRecord(record);
      if (errors.length) {
        invalid.push({ path: file, errors });
        continue;
      }
      if ((record.status || "published") !== "published") {
        drafts += 1;
        continue;
      }
      records.push({ path: file, record });
    } catch (error) {
      invalid.push({ path: file, errors: [{ field: "record", detail: compact(error.message, 300) }] });
    }
  }
  records.sort((left, right) => Date.parse(right.record.publishedAt) - Date.parse(left.record.publishedAt));
  return { files: files.length, records, invalid, drafts };
}

async function loadOpenWeightSignals(sinceAt, currentTime) {
  let entries;
  try {
    entries = await readdir(scanRoot, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return { files: 0, readErrors: [{ path: scanRoot, error: "directory does not exist" }], signals: [] };
    throw error;
  }
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".json")).map((entry) => path.join(scanRoot, entry.name)).sort();
  const signals = new Map();
  const readErrors = [];
  const startMs = Date.parse(sinceAt);
  const nowMs = currentTime.getTime();
  for (const file of files) {
    let result;
    try {
      result = JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      readErrors.push({ path: file, error: compact(error.message) });
      continue;
    }
    const scannedAt = Date.parse(result.completedAt || result.startedAt);
    if (!Number.isFinite(scannedAt) || scannedAt < startMs || scannedAt > nowMs) continue;
    for (const source of result.sources || []) {
      for (const route of source.routes || []) {
        if (!["model_hub", "github_org"].includes(route.kind)) continue;
        for (const item of route.items || []) {
          const text = `${item.title || ""}\n${item.summary || ""}`;
          if (!openWeightPattern.test(text)) continue;
          const key = item.url || `${source.id}\u0000${item.title || ""}`;
          const candidate = {
            sourceId: source.id,
            routeKind: route.kind,
            title: compact(item.title, 180),
            url: item.url || null,
            summary: compact(item.summary, 240) || null,
            itemUpdatedAt: item.updatedAt || item.publishedAt || null,
            observedAt: result.completedAt || result.startedAt,
            scanFile: path.basename(file)
          };
          const previous = signals.get(key);
          if (!previous || Date.parse(candidate.observedAt) > Date.parse(previous.observedAt)) signals.set(key, candidate);
        }
      }
    }
  }
  return {
    files: files.length,
    readErrors,
    signals: [...signals.values()].sort((left, right) => Date.parse(right.observedAt) - Date.parse(left.observedAt) || left.title.localeCompare(right.title))
  };
}

function buildAdvice({ currentTime, week, records, scans }) {
  const nowMs = currentTime.getTime();
  const weekStartMs = Date.parse(week.startAt);
  const sevenDaysAgo = nowMs - 7 * 86_400_000;
  const published = records.records.filter(({ record }) => Date.parse(record.publishedAt) <= nowMs);
  const weekRecords = published.filter(({ record }) => Date.parse(record.publishedAt) >= weekStartMs);
  const recentTwenty = published.slice(0, 20);
  const lastThree = recentTwenty.slice(0, 3);
  const weeklyChartCount = weekRecords.filter(({ record }) => record.mediaType === "original_chart").length;
  const forms = new Set(recentTwenty.map(({ record }) => record.form));
  const missingForms = knownForms.filter((form) => !forms.has(form));
  const weeklyOpenSourcePublished = weekRecords.some(({ record }) => recordMatchesSeries(record, weeklyOpenSourcePattern));
  const licenseSeriesPublished = published
    .filter(({ record }) => Date.parse(record.publishedAt) >= sevenDaysAgo)
    .some(({ record }) => recordMatchesSeries(record, licenseSeriesPattern));
  const repeatedPatterns = [];
  for (const field of ["hookType", "structure"]) {
    const values = lastThree.map(({ record }) => record[field]);
    if (values.length === 3 && new Set(values).size === 1) repeatedPatterns.push({ field, value: values[0], count: 3 });
  }

  const weeklyOpenWeightSignals = scans.signals.filter((signal) => Date.parse(signal.observedAt) >= weekStartMs);
  const reminders = [];
  if (week.weekday >= 2 && weeklyChartCount === 0) {
    reminders.push({ kind: "original_chart_debt", level: "reminder", detail: `本周原创图为 0，距周末还有 ${week.daysRemaining} 天。` });
  }
  if (recentTwenty.length && forms.size <= 2) {
    reminders.push({ kind: "form_monotony", level: "reminder", detail: `近 ${recentTwenty.length} 条合规已发仅有 ${forms.size} 种形态。`, unusedForms: missingForms });
  }
  if (week.weekday >= 4 && !weeklyOpenSourcePublished) {
    reminders.push({ kind: "weekly_open_source_due", level: "reminder", detail: "本自然周未找到可识别的「本周开源了什么」栏目记录。", candidates: weeklyOpenWeightSignals });
  }
  if (scans.signals.length && !licenseSeriesPublished) {
    reminders.push({ kind: "license_series_candidates", level: "reminder", detail: "近 7 天有开放权重线索，未找到可识别的「许可证逐条读」栏目记录。", candidates: scans.signals });
  }
  for (const repeated of repeatedPatterns) {
    reminders.push({ kind: "repeated_pattern", level: "hard", detail: `近 3 条 ${repeated.field} 都是「${repeated.value}」，下一条不得继续使用。`, ...repeated });
  }
  if (records.invalid.length) {
    reminders.push({ kind: "record_data_incomplete", level: "reminder", detail: `${records.invalid.length} 条发布记录未通过 schema，提醒仅基于 ${published.length} 条合规已发记录。` });
  }

  return {
    ok: true,
    generatedAt: currentTime.toISOString(),
    week,
    recordCoverage: {
      scanned: records.files,
      validPublished: published.length,
      validDrafts: records.drafts,
      invalid: records.invalid.length,
      weeklyPublished: weekRecords.length,
      recentTwenty: recentTwenty.length
    },
    originalChart: { weeklyCount: weeklyChartCount },
    formDiversity: { forms: [...forms].sort(), missingForms, postsConsidered: recentTwenty.length },
    series: {
      weeklyOpenSourcePublished,
      licenseSeriesPublished,
      weeklyOpenWeightSignals,
      recentOpenWeightSignals: scans.signals,
      scanFiles: scans.files,
      scanReadErrors: scans.readErrors
    },
    repeatedPatterns,
    reminders
  };
}

function emit(advice, json) {
  if (json) {
    console.log(JSON.stringify(advice, null, 2));
    return;
  }
  console.log(`PASS: valid_published=${advice.recordCoverage.validPublished} invalid_records=${advice.recordCoverage.invalid} weekly_open_weight_signals=${advice.series.weeklyOpenWeightSignals.length} recent_open_weight_signals=${advice.series.recentOpenWeightSignals.length}`);
  for (const reminder of advice.reminders) {
    console.log(`${reminder.level === "hard" ? "HARD" : "REMIND"} ${reminder.kind}: ${reminder.detail}`);
    if (reminder.unusedForms?.length) console.log(`  UNUSED_FORMS ${reminder.unusedForms.join(", ")}`);
    for (const candidate of reminder.candidates || []) console.log(`  CANDIDATE ${candidate.routeKind}\t${candidate.title}\t${candidate.url || ""}`);
  }
}

try {
  const options = parseArgs(process.argv.slice(2));
  const currentTime = now();
  const week = currentWeek(currentTime);
  const sevenDaysAgo = new Date(currentTime.getTime() - 7 * 86_400_000).toISOString();
  const [records, scans] = await Promise.all([loadPublishedRecords(), loadOpenWeightSignals(sevenDaysAgo, currentTime)]);
  emit(buildAdvice({ currentTime, week, records, scans }), options.json);
} catch (error) {
  console.error(`ERROR: ${compact(error.message, 300)}`);
  process.exitCode = 2;
}
