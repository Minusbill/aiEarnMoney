#!/usr/bin/env node

import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { collectRecordFiles, readRecordFile, validateRecord } from "./record_schema.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultRoot = path.resolve(scriptDir, "../..");
const root = process.env.RECORD_AGGREGATE_ROOT ? path.resolve(process.env.RECORD_AGGREGATE_ROOT) : defaultRoot;
const metricBuckets = ["h1", "h24", "d7"];
const metricFields = ["views", "likes", "replies", "reposts"];

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node record_aggregate.mjs [--since ISO | --days 30] [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = { days: 30, json: false };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token !== "--since" && token !== "--days") usage(`unexpected argument ${token}`);
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) usage(`missing value for ${token}`);
    if (token === "--since") options.since = value;
    else options.days = Number(value);
    index += 1;
  }
  if (options.since !== undefined && !Number.isFinite(Date.parse(options.since))) usage("--since must be an ISO timestamp");
  if (!Number.isInteger(options.days) || options.days < 1 || options.days > 3650) usage("--days must be an integer from 1 to 3650");
  return options;
}

function median(values) {
  const sorted = values.filter(Number.isFinite).sort((left, right) => left - right);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function countBy(records, field) {
  return Object.fromEntries(Object.entries(Object.groupBy(records, (record) => record.record[field])).map(([key, values]) => [key, values.length]));
}

function detectRuns(records, field) {
  const runs = [];
  let start = 0;
  while (start < records.length) {
    let end = start + 1;
    while (end < records.length && records[end].record[field] === records[start].record[field]) end += 1;
    if (end - start >= 3) {
      runs.push({ field, value: records[start].record[field], count: end - start, firstPublishedAt: records[start].record.publishedAt, lastPublishedAt: records[end - 1].record.publishedAt, paths: records.slice(start, end).map((record) => record.relative) });
    }
    start = end;
  }
  return runs;
}

function summarizeHours(records) {
  const values = {};
  for (const record of records) {
    const hour = String(record.record.publishedHourBJ).padStart(2, "0");
    values[hour] ||= { posts: 0, metrics: Object.fromEntries(metricBuckets.map((bucket) => [bucket, Object.fromEntries(metricFields.map((field) => [field, []]))])) };
    values[hour].posts += 1;
    for (const bucket of metricBuckets) {
      const metric = record.record.metrics[bucket];
      if (!metric?.capturedAt) continue;
      for (const field of metricFields) {
        if (Number.isFinite(metric[field])) values[hour].metrics[bucket][field].push(metric[field]);
      }
    }
  }
  return Object.fromEntries(Object.entries(values).sort(([left], [right]) => left.localeCompare(right)).map(([hour, value]) => [hour, {
    posts: value.posts,
    metrics: Object.fromEntries(metricBuckets.map((bucket) => [bucket, Object.fromEntries(metricFields.map((field) => {
      const samples = value.metrics[bucket][field];
      return [field, { sampleSize: samples.length, median: median(samples) }];
    }))]))
  }]));
}

async function aggregate(options) {
  const since = options.since ? Date.parse(options.since) : Date.now() - options.days * 86_400_000;
  const files = await collectRecordFiles([root]);
  const records = [];
  const invalid = [];
  for (const recordPath of files) {
    try {
      const value = await readRecordFile(recordPath);
      const errors = validateRecord(value.record);
      if (errors.length) {
        invalid.push({ path: recordPath, errors });
        continue;
      }
      if ((value.record.status || "published") !== "published" || Date.parse(value.record.publishedAt) < since) continue;
      records.push({ path: recordPath, relative: path.relative(root, recordPath), record: value.record });
    } catch (error) {
      invalid.push({ path: recordPath, errors: [{ field: "record", detail: String(error.message || error) }] });
    }
  }
  records.sort((left, right) => Date.parse(left.record.publishedAt) - Date.parse(right.record.publishedAt));
  const repeated = ["hookType", "structure"].flatMap((field) => detectRuns(records, field));
  return {
    ok: true,
    operation: "aggregate",
    since: new Date(since).toISOString(),
    validPublishedRecords: records.length,
    skippedInvalidRecords: invalid.length,
    sequence: records.map(({ relative, record }) => ({ path: relative, publishedAt: record.publishedAt, hookType: record.hookType, structure: record.structure })),
    repeated,
    hourBuckets: summarizeHours(records),
    timeConclusion: records.length < 20 ? "样本不足，不得宣布时段结论" : "样本已达到 20 条；仍需按题材、帖龄与时段比较。",
    distribution: {
      form: countBy(records, "form"),
      topic: countBy(records, "topic"),
      mediaType: countBy(records, "mediaType"),
      contentRole: countBy(records, "contentRole")
    }
  };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`PASS: records=${result.validPublishedRecords} skipped_invalid=${result.skippedInvalidRecords}`);
  for (const run of result.repeated) console.log(`REPEAT ${run.field}=${run.value} count=${run.count}`);
  console.log(result.timeConclusion);
  console.log(`FORMS ${JSON.stringify(result.distribution.form)}`);
  console.log(`TOPICS ${JSON.stringify(result.distribution.topic)}`);
  console.log(`MEDIA ${JSON.stringify(result.distribution.mediaType)}`);
  console.log(`ROLES ${JSON.stringify(result.distribution.contentRole)}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  emit(await aggregate(options), options.json);
} catch (error) {
  console.error(`ERROR: ${String(error?.message || error).replace(/\s+/g, " ").trim().slice(0, 300)}`);
  process.exitCode = 2;
}
