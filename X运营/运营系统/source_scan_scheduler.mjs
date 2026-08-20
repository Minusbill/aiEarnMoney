#!/usr/bin/env node

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const registryPath = path.join(scriptDir, "消息源注册表.json");
const registry = JSON.parse(await readFile(registryPath, "utf8"));
let statePath = path.join(scriptDir, registry.globalPolicy.scanStatePath || "消息源扫描状态.json");
const primaryClasses = new Set(["primary_actor", "primary_company", "primary_regulator", "primary_research"]);
const priorityOrder = new Map([["critical", 0], ["high", 1], ["medium", 2], ["low", 3]]);

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error([
    "Usage:",
    "  node source_scan_scheduler.mjs due [--limit N] [--coverage ID] [--class CLASS] [--now ISO] [--state PATH] [--json]",
    "  node source_scan_scheduler.mjs record --id SOURCE_ID --status success|partial|failure|skipped [--at ISO] [--items N] [--note TEXT] [--state PATH]",
    "  node source_scan_scheduler.mjs audit [--json]"
  ].join("\n"));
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
  return options;
}

async function readState() {
  try {
    const value = JSON.parse(await readFile(statePath, "utf8"));
    return value && typeof value === "object" ? value : { schemaVersion: 1, sources: {} };
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return { schemaVersion: 1, updatedAt: null, sources: {} };
  }
}

async function writeState(state) {
  state.schemaVersion = 1;
  state.updatedAt = new Date().toISOString();
  state.sources ||= {};
  const temporaryPath = `${statePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
  await rename(temporaryPath, statePath);
}

function parseDate(value, label) {
  const milliseconds = Date.parse(value);
  if (!Number.isFinite(milliseconds)) usage(`${label} must be an ISO timestamp`);
  return milliseconds;
}

function failureDelayMinutes(source, sourceState) {
  const failures = Math.max(1, Number(sourceState.consecutiveFailures) || 1);
  const base = Number(registry.globalPolicy.failureBackoffMinutes) || 15;
  const maximum = Number(registry.globalPolicy.maxFailureBackoffMinutes) || 240;
  return Math.min(maximum, base * (2 ** (failures - 1)), Number(source.scanEveryMinutes) || maximum);
}

function dueMetadata(source, sourceState, nowMs) {
  if (!sourceState?.lastAttemptAt) {
    return { due: true, dueAt: null, minutesOverdue: null, reason: "never_scanned" };
  }
  const lastAttemptMs = Date.parse(sourceState.lastAttemptAt);
  if (!Number.isFinite(lastAttemptMs)) {
    return { due: true, dueAt: null, minutesOverdue: null, reason: "invalid_scan_state" };
  }
  let delayMinutes = Number(source.scanEveryMinutes);
  if (sourceState.lastStatus === "failure") delayMinutes = failureDelayMinutes(source, sourceState);
  if (sourceState.lastStatus === "partial") delayMinutes = Math.min(delayMinutes, 30);
  const dueAtMs = lastAttemptMs + delayMinutes * 60_000;
  return {
    due: nowMs >= dueAtMs,
    dueAt: new Date(dueAtMs).toISOString(),
    minutesOverdue: Math.floor((nowMs - dueAtMs) / 60_000),
    reason: sourceState.lastStatus === "failure" ? "failure_backoff_elapsed" : "interval_elapsed"
  };
}

function isDiscoveryProtected(source) {
  return ["community_forum", "longform_interview", "adoption_signal", "trend_radar", "creator_radar"].includes(source.sourceClass);
}

function reserveDiscoverySlots(ranked, limit) {
  const reservedSlots = Number(registry.globalPolicy.reservedDiscoverySlotsPerCycle) || 0;
  const baseline = ranked.slice(0, limit);
  if (reservedSlots < 1 || ranked.length <= limit) return baseline;
  const protectedDue = ranked.filter((entry) => isDiscoveryProtected(entry.source));
  const protectedInBaseline = baseline.filter((entry) => isDiscoveryProtected(entry.source));
  const need = Math.min(reservedSlots, protectedDue.length) - protectedInBaseline.length;
  if (need <= 0) return baseline;
  const extras = protectedDue.filter((entry) => !baseline.includes(entry)).slice(0, need);
  const evictIds = new Set(
    [...baseline].reverse().filter((entry) => !isDiscoveryProtected(entry.source)).slice(0, extras.length).map((entry) => entry.source.id)
  );
  return [...baseline.filter((entry) => !evictIds.has(entry.source.id)), ...extras].slice(0, limit);
}

function sourceSummary(source, sourceState, due) {
  return {
    id: source.id,
    displayName: source.displayName,
    priority: source.priority,
    sourceClass: source.sourceClass,
    coverage: source.coverage,
    scanEveryMinutes: source.scanEveryMinutes,
    routeCount: source.retrieval.length,
    dueAt: due.dueAt,
    minutesOverdue: due.minutesOverdue,
    reason: due.reason,
    lastAttemptAt: sourceState?.lastAttemptAt || null,
    lastStatus: sourceState?.lastStatus || null,
    consecutiveFailures: sourceState?.consecutiveFailures || 0,
    retrieval: source.retrieval
  };
}

async function listDue(options) {
  const state = await readState();
  const nowMs = options.now ? parseDate(options.now, "--now") : Date.now();
  const configuredLimit = Number(registry.globalPolicy.maxSourcesPerCycle) || 12;
  const limit = options.limit === undefined ? configuredLimit : Number(options.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) usage("--limit must be an integer from 1 to 100");

  const ranked = registry.sources
    .filter((source) => source.enabled)
    .filter((source) => !options.coverage || source.coverage.includes(options.coverage))
    .filter((source) => !options.class || source.sourceClass === options.class)
    .map((source) => {
      const sourceState = state.sources?.[source.id];
      return { source, sourceState, due: dueMetadata(source, sourceState, nowMs) };
    })
    .filter((entry) => entry.due.due)
    .sort((left, right) => {
      const priorityDelta = (priorityOrder.get(left.source.priority) ?? 9) - (priorityOrder.get(right.source.priority) ?? 9);
      if (priorityDelta) return priorityDelta;
      const leftNever = left.sourceState?.lastAttemptAt ? 1 : 0;
      const rightNever = right.sourceState?.lastAttemptAt ? 1 : 0;
      if (leftNever !== rightNever) return leftNever - rightNever;
      return (right.due.minutesOverdue ?? Number.MAX_SAFE_INTEGER) - (left.due.minutesOverdue ?? Number.MAX_SAFE_INTEGER);
    });
  const selected = reserveDiscoverySlots(ranked, limit);
  const dueSources = selected.map(({ source, sourceState, due }) => sourceSummary(source, sourceState, due));

  const result = {
    schemaVersion: 1,
    generatedAt: new Date(nowMs).toISOString(),
    registryUpdatedAt: registry.updatedAt,
    dueCountReturned: dueSources.length,
    dueSources
  };
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  for (const source of dueSources) {
    console.log([
      source.id,
      source.priority,
      source.sourceClass,
      source.reason,
      source.routeCount,
      source.coverage.join(",")
    ].join("\t"));
  }
}

async function recordScan(options) {
  const source = registry.sources.find((candidate) => candidate.id === options.id);
  if (!source) usage(`unknown source id ${options.id || "(missing)"}`);
  const allowedStatuses = new Set(["success", "partial", "failure", "skipped"]);
  if (!allowedStatuses.has(options.status)) usage("--status must be success, partial, failure, or skipped");
  const at = options.at || new Date().toISOString();
  parseDate(at, "--at");
  const itemCount = options.items === undefined ? null : Number(options.items);
  if (itemCount !== null && (!Number.isInteger(itemCount) || itemCount < 0)) usage("--items must be a non-negative integer");
  const note = options.note ? String(options.note).replace(/\s+/g, " ").trim().slice(0, 300) : null;

  const state = await readState();
  state.sources ||= {};
  const previous = state.sources[source.id] || {};
  const next = {
    ...previous,
    lastAttemptAt: at,
    lastStatus: options.status,
    lastItemCount: itemCount,
    lastNote: note
  };
  if (options.status === "success") {
    next.lastSuccessAt = at;
    next.consecutiveFailures = 0;
  } else if (options.status === "partial") {
    next.lastPartialAt = at;
    next.consecutiveFailures = 0;
  } else if (options.status === "failure") {
    next.lastFailureAt = at;
    next.consecutiveFailures = (Number(previous.consecutiveFailures) || 0) + 1;
  } else if (options.status === "skipped") {
    next.lastSkippedAt = at;
    next.consecutiveFailures = 0;
  }
  state.sources[source.id] = next;
  await writeState(state);
  console.log(`PASS: recorded source=${source.id} status=${options.status} at=${at}`);
}

function auditRegistry(options) {
  const errors = [];
  const warnings = [];
  const ids = new Set();
  const routeKeys = new Map();
  const allowedClasses = new Set(Object.keys(registry.globalPolicy.sourceClasses || {}));

  for (const [index, source] of registry.sources.entries()) {
    const label = source.id || `source[${index}]`;
    for (const field of ["id", "displayName", "enabled", "priority", "sourceClass", "coverage", "scanEveryMinutes", "retrieval"]) {
      if (source[field] === undefined || source[field] === null) errors.push(`${label}: missing ${field}`);
    }
    if (ids.has(source.id)) errors.push(`${label}: duplicate id`);
    ids.add(source.id);
    if (!priorityOrder.has(source.priority)) errors.push(`${label}: unsupported priority ${source.priority}`);
    if (!allowedClasses.has(source.sourceClass)) errors.push(`${label}: unsupported sourceClass ${source.sourceClass}`);
    if (!Array.isArray(source.coverage) || source.coverage.length === 0) errors.push(`${label}: coverage must be non-empty`);
    if (!Number.isInteger(source.scanEveryMinutes) || source.scanEveryMinutes < 5) errors.push(`${label}: scanEveryMinutes must be an integer >= 5`);
    if (!Array.isArray(source.retrieval) || source.retrieval.length === 0) {
      errors.push(`${label}: retrieval must be non-empty`);
      continue;
    }
    if (source.retrieval.length > (Number(registry.globalPolicy.maxRoutesPerSourceCycle) || 4) + 1) {
      warnings.push(`${label}: ${source.retrieval.length} routes exceed the normal per-cycle route budget`);
    }
    for (const [routeIndex, route] of source.retrieval.entries()) {
      if (!route.kind) errors.push(`${label}: retrieval[${routeIndex}] missing kind`);
      if (!route.handle && !route.url && !route.queryGroup) errors.push(`${label}: retrieval[${routeIndex}] missing handle, url, or queryGroup`);
      const routeKey = route.handle ? `x:${String(route.handle).toLowerCase()}` : route.url ? `url:${route.url}` : `query:${route.queryGroup}`;
      const owners = routeKeys.get(routeKey) || [];
      owners.push(label);
      routeKeys.set(routeKey, owners);
    }
  }

  const primaryCoverage = {};
  const allCoverage = {};
  for (const source of registry.sources.filter((item) => item.enabled)) {
    for (const coverageId of source.coverage || []) {
      allCoverage[coverageId] = (allCoverage[coverageId] || 0) + 1;
      if (primaryClasses.has(source.sourceClass)) primaryCoverage[coverageId] = (primaryCoverage[coverageId] || 0) + 1;
    }
  }
  const coverage = (registry.globalPolicy.coverageRequirements || []).map((requirement) => {
    const enabled = allCoverage[requirement.id] || 0;
    const primary = primaryCoverage[requirement.id] || 0;
    const passes = enabled >= requirement.minEnabledSources && primary >= requirement.minPrimarySources;
    if (!passes) errors.push(`${requirement.id}: coverage ${enabled}/${requirement.minEnabledSources}, primary ${primary}/${requirement.minPrimarySources}`);
    return { ...requirement, enabledSources: enabled, primarySources: primary, passes };
  });
  const duplicateRoutes = [...routeKeys.entries()]
    .filter(([, owners]) => new Set(owners).size > 1)
    .map(([route, owners]) => ({ route, sources: [...new Set(owners)] }));
  if (duplicateRoutes.length) warnings.push(`${duplicateRoutes.length} retrieval routes are intentionally or accidentally shared across source bundles`);

  const result = {
    schemaVersion: 1,
    auditedAt: new Date().toISOString(),
    registrySchemaVersion: registry.schemaVersion,
    sourceCount: registry.sources.length,
    enabledSourceCount: registry.sources.filter((source) => source.enabled).length,
    primarySourceCount: registry.sources.filter((source) => source.enabled && primaryClasses.has(source.sourceClass)).length,
    routeCount: registry.sources.reduce((sum, source) => sum + (source.retrieval?.length || 0), 0),
    coverage,
    duplicateRoutes,
    warnings,
    errors,
    passes: errors.length === 0
  };
  if (options.json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const item of coverage) console.log(`${item.passes ? "PASS" : "FAIL"}\t${item.id}\tall=${item.enabledSources}/${item.minEnabledSources}\tprimary=${item.primarySources}/${item.minPrimarySources}`);
    for (const warning of warnings) console.log(`WARN\t${warning}`);
    for (const error of errors) console.error(`ERROR\t${error}`);
    console.log(`${result.passes ? "PASS" : "FAIL"}: sources=${result.sourceCount} primary=${result.primarySourceCount} routes=${result.routeCount}`);
  }
  if (!result.passes) process.exitCode = 1;
}

const options = parseArgs(process.argv.slice(2));
if (options.state) statePath = path.resolve(options.state);
if (options.command === "due") await listDue(options);
else if (options.command === "record") await recordScan(options);
else if (options.command === "audit") auditRegistry(options);
else usage("command must be due, record, or audit");
