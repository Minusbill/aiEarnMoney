#!/usr/bin/env node

import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { apidanceService } from "./lib/apidance.mjs";

const execFile = promisify(execFileCallback);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const defaultCandidateRoot = path.join(workspace, "X运营", "草稿候选");
const defaultReportRoot = path.join(scriptDir, "健康日报");
const lowBalanceThreshold = 100;
const recentGateWindowMs = 24 * 60 * 60 * 1000;
const staleClaimMs = 2 * 60 * 60 * 1000;

const registryPath = configuredPath("HEALTH_REPORT_REGISTRY_PATH", path.join(scriptDir, "消息源注册表.json"));
const scanStatePath = configuredPath("HEALTH_REPORT_SCAN_STATE_PATH", path.join(scriptDir, "消息源扫描状态.json"));
const metricsQueuePath = configuredPath("HEALTH_REPORT_METRICS_QUEUE_PATH", path.join(scriptDir, "metrics_queue.json"));
const publishLedgerPath = configuredPath("HEALTH_REPORT_PUBLISH_LEDGER_PATH", path.join(scriptDir, "发送台账.json"));
const inboundQueuePath = configuredPath("HEALTH_REPORT_INBOUND_QUEUE_PATH", path.join(scriptDir, "入站队列.json"));
const inboundStaleMs = 6 * 60 * 60 * 1000;
const candidateRoot = configuredPath("HEALTH_REPORT_CANDIDATE_ROOT", defaultCandidateRoot);
const reportRoot = configuredPath("HEALTH_REPORT_REPORT_ROOT", defaultReportRoot);
const schedulerPath = path.join(scriptDir, "source_scan_scheduler.mjs");
const recordAggregatePath = path.join(scriptDir, "record_aggregate.mjs");
const styleCheckPath = path.join(workspace, "运营系统", "文风检查.mjs");

function configuredPath(name, fallback) {
  return process.env[name] ? path.resolve(process.env[name]) : fallback;
}

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node health_report.mjs [--json] [--markdown [输出路径]]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = { json: false, markdown: null };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token === "--markdown") {
      const candidate = argv[index + 1];
      if (candidate && !candidate.startsWith("--")) {
        options.markdown = path.resolve(candidate);
        index += 1;
      } else {
        options.markdown = true;
      }
      continue;
    }
    usage(`unexpected argument ${token}`);
  }
  return options;
}

function now() {
  if (!process.env.HEALTH_REPORT_NOW) return new Date();
  const value = new Date(process.env.HEALTH_REPORT_NOW);
  if (!Number.isFinite(value.getTime())) throw new Error("HEALTH_REPORT_NOW must be an ISO timestamp");
  return value;
}

function compact(value, limit = 300) {
  return String(value || "unknown error").replace(/\s+/g, " ").trim().slice(0, limit);
}

function beijingDate(value) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
  const parts = Object.fromEntries(formatter.formatToParts(value)
    .filter((part) => part.type !== "literal")
    .map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function beijingWeekStart(value) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short"
  });
  const parts = Object.fromEntries(formatter.formatToParts(value)
    .filter((part) => part.type !== "literal")
    .map((part) => [part.type, part.value]));
  const weekday = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[parts.weekday];
  if (!Number.isInteger(weekday)) throw new Error(`cannot determine Beijing weekday: ${parts.weekday}`);
  const midnightUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) - 8 * 60 * 60 * 1000;
  return { weekday, startAt: new Date(midnightUtc - weekday * 86_400_000).toISOString() };
}

function displayPath(filePath) {
  const relative = path.relative(workspace, filePath);
  return relative && !relative.startsWith("..") ? relative : filePath;
}

async function readJson(filePath, description) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch (error) {
    throw new Error(`cannot read ${description} (${displayPath(filePath)}): ${compact(error.message)}`);
  }
}

async function recursiveFiles(root, fileName) {
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const entryPath = path.join(root, entry.name);
    if (entry.isDirectory()) files.push(...await recursiveFiles(entryPath, fileName));
    else if (entry.isFile() && entry.name === fileName) files.push(entryPath);
  }
  return files.sort((left, right) => left.localeCompare(right));
}

function check(id, title, state, detail, items = []) {
  return { id, title, state, detail, items };
}

async function sourceHealthChecks(currentTime) {
  const [registry, state] = await Promise.all([
    readJson(registryPath, "消息源注册表"),
    readJson(scanStatePath, "消息源扫描状态")
  ]);
  if (!Array.isArray(registry.sources)) throw new Error("消息源注册表 must contain sources[]");
  if (!state.sources || typeof state.sources !== "object") throw new Error("消息源扫描状态 must contain sources{}");

  const consecutiveFailures = [];
  const silentSources = [];
  for (const source of registry.sources.filter((item) => item.enabled !== false)) {
    const sourceState = state.sources[source.id] || {};
    const failures = Number(sourceState.consecutiveFailures) || 0;
    if (failures >= 3) {
      consecutiveFailures.push({
        sourceId: source.id,
        consecutiveFailures: failures,
        lastStatus: sourceState.lastStatus || null,
        lastAttemptAt: sourceState.lastAttemptAt || null
      });
    }
    const scanEveryMinutes = Number(source.scanEveryMinutes);
    const lastAttemptAtMs = Date.parse(sourceState.lastAttemptAt || "");
    if (!Number.isFinite(scanEveryMinutes) || scanEveryMinutes <= 0) {
      silentSources.push({ sourceId: source.id, reason: "scanEveryMinutes is missing or invalid", lastAttemptAt: sourceState.lastAttemptAt || null });
      continue;
    }
    if (!Number.isFinite(lastAttemptAtMs) || currentTime.getTime() - lastAttemptAtMs > scanEveryMinutes * 3 * 60_000) {
      silentSources.push({
        sourceId: source.id,
        scanEveryMinutes,
        lastAttemptAt: sourceState.lastAttemptAt || null,
        overdueMinutes: Number.isFinite(lastAttemptAtMs) ? Math.floor((currentTime.getTime() - lastAttemptAtMs) / 60_000) : null
      });
    }
  }
  return [
    check(
      "consecutive_failures",
      "连续失败源",
      consecutiveFailures.length ? "alert" : "ok",
      consecutiveFailures.length ? `${consecutiveFailures.length} 个来源连续失败至少 3 次。` : "没有来源连续失败至少 3 次。",
      consecutiveFailures
    ),
    check(
      "silent_sources",
      "静默源",
      silentSources.length ? "alert" : "ok",
      silentSources.length ? `${silentSources.length} 个来源超过自身扫描间隔的 3 倍未尝试。` : "所有启用来源都在自身扫描间隔的 3 倍内尝试过。",
      silentSources
    )
  ];
}

async function runNode(args) {
  try {
    const result = await execFile(process.execPath, args, { cwd: workspace, maxBuffer: 1_000_000 });
    return { exitCode: 0, stdout: result.stdout || "", stderr: result.stderr || "" };
  } catch (error) {
    return {
      exitCode: Number.isInteger(error.code) ? error.code : 1,
      stdout: error.stdout || "",
      stderr: error.stderr || error.message || ""
    };
  }
}

async function coverageAuditCheck() {
  const fixturePath = process.env.HEALTH_REPORT_AUDIT_JSON_PATH;
  if (fixturePath) {
    const audit = await readJson(path.resolve(fixturePath), "audit fixture");
    return auditToCheck(audit);
  }
  const result = await runNode([schedulerPath, "audit", "--json"]);
  let audit;
  try {
    audit = JSON.parse(result.stdout);
  } catch (error) {
    return check("coverage_audit", "覆盖审计", "alert", `scheduler audit 无法解析：${compact(result.stderr || error.message)}`);
  }
  const auditCheck = auditToCheck(audit);
  if (result.exitCode !== 0 && auditCheck.state === "ok") {
    auditCheck.state = "alert";
    auditCheck.detail = `scheduler audit 退出码 ${result.exitCode}：${compact(result.stderr)}`;
  }
  return auditCheck;
}

function auditToCheck(audit) {
  const errors = Array.isArray(audit?.errors) ? audit.errors : [];
  const passes = audit?.passes === true && errors.length === 0;
  return check(
    "coverage_audit",
    "覆盖审计",
    passes ? "ok" : "alert",
    passes ? `PASS：sources=${audit.sourceCount ?? "?"} routes=${audit.routeCount ?? "?"}` : `FAIL：${errors.length ? errors.join("；") : "审计未通过"}`,
    errors.map((detail) => ({ detail }))
  );
}

async function balanceCheck() {
  const fixturePath = process.env.HEALTH_REPORT_BALANCE_JSON_PATH;
  let status;
  if (fixturePath) status = await readJson(path.resolve(fixturePath), "Apidance balance fixture");
  else {
    const service = await apidanceService();
    status = await service.getApidanceStatus();
  }
  const remaining = Number(status?.remaining);
  if (status?.configured !== true || !Number.isFinite(remaining)) {
    return check("apidance_balance", "Apidance 余额", "alert", "无法取得可用余额，读取能力不可观测。");
  }
  return check(
    "apidance_balance",
    "Apidance 余额",
    remaining < lowBalanceThreshold ? "alert" : "ok",
    `${remaining}，低水位为 ${lowBalanceThreshold}。`,
    [{ remaining, checkedAt: status.checkedAt || null }]
  );
}

async function weeklyAbandonedBaseline(currentTime) {
  let entries;
  try {
    entries = await readdir(reportRoot, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  const targetMs = currentTime.getTime() - 7 * 24 * 60 * 60 * 1000;
  let selected = null;
  for (const entry of entries) {
    if (!entry.isFile() || !/^\d{4}-\d{2}-\d{2}\.md$/.test(entry.name)) continue;
    const reportPath = path.join(reportRoot, entry.name);
    let content;
    try {
      content = await readFile(reportPath, "utf8");
    } catch {
      continue;
    }
    const match = /<!-- health-report-snapshot: (.+) -->/.exec(content);
    if (!match) continue;
    try {
      const snapshot = JSON.parse(match[1]);
      const generatedAtMs = Date.parse(snapshot.generatedAt || "");
      if (!Number.isFinite(generatedAtMs) || generatedAtMs > targetMs || !Number.isInteger(snapshot.metricsAbandoned)) continue;
      if (!selected || generatedAtMs > selected.generatedAtMs) {
        selected = { metricsAbandoned: snapshot.metricsAbandoned, generatedAt: snapshot.generatedAt, generatedAtMs, reportPath };
      }
    } catch {
      // 损坏的旧日报不能让当天健康检查中断，仍以可解析快照为唯一比较基准。
    }
  }
  return selected;
}

async function metricsBacklogCheck(currentTime) {
  const queue = await readJson(metricsQueuePath, "metrics_queue");
  if (!queue.tasks || typeof queue.tasks !== "object" || Array.isArray(queue.tasks)) throw new Error("metrics_queue must contain tasks{}");
  const abandoned = Object.values(queue.tasks).filter((task) => task?.status === "abandoned").length;
  const baseline = await weeklyAbandonedBaseline(currentTime);
  if (!baseline) {
    return check("metrics_backlog", "指标欠账", "unknown", `abandoned=${abandoned}；尚无 7 天前健康快照，不能判断周环比。`, [{ abandoned }]);
  }
  const delta = abandoned - baseline.metricsAbandoned;
  return check(
    "metrics_backlog",
    "指标欠账",
    delta > 0 ? "alert" : "ok",
    `abandoned=${abandoned}，相对 ${baseline.generatedAt.slice(0, 10)} ${delta >= 0 ? "+" : ""}${delta}。`,
    [{ abandoned, baseline: baseline.metricsAbandoned, baselineReport: displayPath(baseline.reportPath), delta }]
  );
}

async function inboundQueueCheck(currentTime) {
  const queue = await readJson(inboundQueuePath, "入站队列");
  if (!queue.items || typeof queue.items !== "object" || Array.isArray(queue.items)) throw new Error("入站队列 must contain items{}");
  const updatedAtMs = Date.parse(queue.updatedAt || "");
  const stale = !Number.isFinite(updatedAtMs) || currentTime.getTime() - updatedAtMs > inboundStaleMs;
  const unanswered = Object.values(queue.items).filter((item) => item?.triage === "answerable" && !item.handledAt).length;
  return check(
    "inbound_queue",
    "入站队列",
    stale ? "alert" : "ok",
    stale
      ? `入站队列已 ${Number.isFinite(updatedAtMs) ? Math.floor((currentTime.getTime() - updatedAtMs) / 60_000) : "未知"} 分钟未更新，answerable 未处理 ${unanswered} 条。`
      : `入站队列 ${new Date(updatedAtMs).toISOString()} 已更新，answerable 未处理 ${unanswered} 条。`,
    [{ updatedAt: queue.updatedAt || null, unanswered, stale }]
  );
}

async function staleClaimsCheck(currentTime) {
  const ledger = await readJson(publishLedgerPath, "发送台账");
  if (!ledger.claims || typeof ledger.claims !== "object" || Array.isArray(ledger.claims)) throw new Error("发送台账 must contain claims{}");
  const stale = [];
  for (const [bodySha256, claim] of Object.entries(ledger.claims)) {
    if (claim?.state !== "claimed") continue;
    const claimedAtMs = Date.parse(claim.claimedAt || "");
    if (!Number.isFinite(claimedAtMs) || currentTime.getTime() - claimedAtMs > staleClaimMs) {
      stale.push({
        bodySha256,
        artifactDirectory: claim.artifactDirectory || null,
        claimedAt: claim.claimedAt || null,
        ageMinutes: Number.isFinite(claimedAtMs) ? Math.floor((currentTime.getTime() - claimedAtMs) / 60_000) : null
      });
    }
  }
  return check(
    "stale_claims",
    "悬空 claim",
    stale.length ? "alert" : "ok",
    stale.length ? `${stale.length} 条 claim 超过 2 小时未 commit。` : "没有超过 2 小时的 claimed 台账。",
    stale
  );
}

async function publishedMismatchCheck() {
  const files = await recursiveFiles(candidateRoot, "post.published.json");
  const mismatches = [];
  for (const filePath of files) {
    let published;
    try {
      published = JSON.parse(await readFile(filePath, "utf8"));
    } catch (error) {
      mismatches.push({ path: displayPath(filePath), reason: `cannot parse post.published.json: ${compact(error.message)}`, correctionRecorded: false });
      continue;
    }
    if (published.textMatch !== false && published.body_text_match !== false) continue;
    const recordPath = path.join(path.dirname(filePath), "发布记录.md");
    const correctionRecorded = Array.isArray(published.corrections) && published.corrections.length > 0 || await recordHasCorrections(recordPath);
    mismatches.push({
      path: displayPath(filePath),
      verifiedAt: published.verifiedAt || published.verified_at || null,
      correctionRecorded
    });
  }
  const unresolved = mismatches.filter((item) => !item.correctionRecorded);
  return check(
    "published_text_mismatch",
    "正文回读不一致",
    mismatches.length ? "alert" : "ok",
    mismatches.length ? `${mismatches.length} 条回读不一致，其中 ${unresolved.length} 条未找到更正记录。` : "没有已记录的正文回读不一致。",
    mismatches
  );
}

async function recordHasCorrections(recordPath) {
  try {
    const content = await readFile(recordPath, "utf8");
    const match = /```json\s*\n([\s\S]*?)\n```/.exec(content);
    if (!match) return false;
    const record = JSON.parse(match[1]);
    return Array.isArray(record.corrections) && record.corrections.length > 0;
  } catch {
    return false;
  }
}

async function gateFailureCheck(currentTime) {
  const files = await recursiveFiles(candidateRoot, "post.publish.json");
  const failures = [];
  let recentChecked = 0;
  for (const filePath of files) {
    let manifest;
    try {
      manifest = JSON.parse(await readFile(filePath, "utf8"));
    } catch (error) {
      failures.push({ path: displayPath(filePath), detail: `cannot parse manifest: ${compact(error.message)}` });
      continue;
    }
    const validation = manifest?.validation;
    const validatedAtMs = Date.parse(validation?.validatedAt || "");
    if (!/^publish_gate\.mjs@\d+$/.test(String(validation?.validatedBy || "")) || !Number.isFinite(validatedAtMs)) continue;
    if (currentTime.getTime() - validatedAtMs > recentGateWindowMs || validatedAtMs > currentTime.getTime()) continue;
    recentChecked += 1;
    if (validation.valid === false) {
      failures.push({
        path: displayPath(filePath),
        validatedAt: validation.validatedAt,
        errors: Array.isArray(validation.errors) ? validation.errors : []
      });
    }
  }
  return check(
    "gate_failures",
    "gate 失败",
    failures.length ? "alert" : "ok",
    failures.length ? `过去 24 小时 ${recentChecked} 次可识别 gate 校验中有 ${failures.length} 次失败。` : `过去 24 小时 ${recentChecked} 次可识别 gate 校验均通过。`,
    failures
  );
}

async function originalChartDebtCheck(currentTime) {
  const fixturePath = process.env.HEALTH_REPORT_RECORD_AGGREGATE_JSON_PATH;
  let aggregate;
  if (fixturePath) aggregate = await readJson(path.resolve(fixturePath), "record aggregate fixture");
  else {
    const week = beijingWeekStart(currentTime);
    const result = await runNode([recordAggregatePath, "--since", week.startAt, "--json"]);
    if (result.exitCode !== 0) return check("original_chart_debt", "原创图欠账", "alert", `record_aggregate 无法运行：${compact(result.stderr)}`);
    try {
      aggregate = JSON.parse(result.stdout);
    } catch (error) {
      return check("original_chart_debt", "原创图欠账", "alert", `record_aggregate 输出无法解析：${compact(error.message)}`);
    }
  }
  const week = beijingWeekStart(currentTime);
  const weeklyCount = Number(aggregate?.distribution?.mediaType?.original_chart) || 0;
  const debt = week.weekday >= 2 && weeklyCount === 0;
  return check(
    "original_chart_debt",
    "原创图欠账",
    debt ? "alert" : "ok",
    debt ? "本周原创图为 0，已过周三。" : `本周原创图 ${weeklyCount} 条。`,
    [{ weeklyCount, validPublishedRecords: aggregate?.validPublishedRecords ?? null, skippedInvalidRecords: aggregate?.skippedInvalidRecords ?? null }]
  );
}

async function editorialMixCheck(currentTime) {
  const fixturePath = process.env.HEALTH_REPORT_RECORD_AGGREGATE_JSON_PATH;
  let aggregate;
  if (fixturePath) aggregate = await readJson(path.resolve(fixturePath), "record aggregate fixture");
  else {
    const week = beijingWeekStart(currentTime);
    const result = await runNode([recordAggregatePath, "--since", week.startAt, "--json"]);
    if (result.exitCode !== 0) return check("editorial_mix", "选题结构欠账", "alert", `record_aggregate 无法运行：${compact(result.stderr)}`);
    try {
      aggregate = JSON.parse(result.stdout);
    } catch (error) {
      return check("editorial_mix", "选题结构欠账", "alert", `record_aggregate 输出无法解析：${compact(error.message)}`);
    }
  }
  const week = beijingWeekStart(currentTime);
  const roles = aggregate?.distribution?.contentRole || {};
  const evergreen = Number(roles["常青内容"]) || 0;
  const series = Number(roles["栏目"]) || 0;
  const quick = Number(roles["引用快讯"]) || 0;
  const total = Number(aggregate?.validPublishedRecords) || 0;
  const debt = week.weekday >= 2 && evergreen === 0 && series === 0;
  return check(
    "editorial_mix",
    "选题结构欠账",
    debt ? "alert" : "ok",
    debt ? `本周常青 0 条、栏目 0 条（已过周三）：快讯 ${quick} 条 / 共 ${total} 条，选题只剩当日新闻。` : `本周常青 ${evergreen} 条、栏目 ${series} 条、快讯 ${quick} 条 / 共 ${total} 条。`,
    [{ evergreen, series, quick, total }]
  );
}

async function styleCheck() {
  const fixturePath = process.env.HEALTH_REPORT_STYLE_JSON_PATH;
  if (fixturePath) {
    const fixture = await readJson(path.resolve(fixturePath), "style check fixture");
    const failures = Number(fixture.failures) || 0;
    return check("style_failures", "文风失败", fixture.ok === true && failures === 0 ? "ok" : "alert", failures ? `${failures} 篇稿件未通过文风检查。` : "文风检查通过。", fixture.items || []);
  }
  const result = await runNode([styleCheckPath]);
  const failedFiles = result.stdout.split("\n").filter((line) => line.startsWith("✗ ")).map((line) => line.slice(2).trim());
  if (result.exitCode === 0) return check("style_failures", "文风失败", "ok", "文风检查通过。");
  if (failedFiles.length) {
    return check("style_failures", "文风失败", "alert", `${failedFiles.length} 篇稿件未通过文风检查。`, failedFiles.map((file) => ({ path: file })));
  }
  return check("style_failures", "文风失败", "alert", `文风检查无法完成：${compact(result.stderr || result.stdout)}`);
}

async function guard(title, action) {
  try {
    return await action();
  } catch (error) {
    return check(title, title, "alert", compact(error.message));
  }
}

function markdownState(state) {
  return { ok: "正常", alert: "需处理", unknown: "待基准" }[state] || "异常";
}

function tableEscape(value) {
  return String(value || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function markdownReport(result) {
  const lines = [
    `# X 运营健康日报｜${result.dateBJ}`,
    "",
    `生成时间：${result.generatedAt}`,
    `结论：${result.ok ? "正常" : "需要处理"}`,
    "",
    "| 项 | 状态 | 结果 |",
    "| --- | --- | --- |"
  ];
  for (const item of result.checks) lines.push(`| ${item.title} | ${markdownState(item.state)} | ${tableEscape(item.detail)} |`);
  const alerts = result.checks.filter((item) => item.state === "alert" && item.items.length);
  if (alerts.length) {
    lines.push("", "## 明细");
    for (const item of alerts) {
      lines.push("", `### ${item.title}`);
      for (const detail of item.items.slice(0, 20)) lines.push(`- ${tableEscape(JSON.stringify(detail))}`);
      if (item.items.length > 20) lines.push(`- 其余 ${item.items.length - 20} 条见 JSON 输出。`);
    }
  }
  lines.push("", `<!-- health-report-snapshot: ${JSON.stringify(result.snapshot)} -->`, "");
  return lines.join("\n");
}

async function writeAtomically(filePath, content) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.tmp`;
  await writeFile(temporaryPath, content, "utf8");
  await rename(temporaryPath, filePath);
}

function emit(result, options) {
  if (options.json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(`${result.ok ? "PASS:" : "FAIL:"} alerts=${result.alertCount} date=${result.dateBJ}${result.markdownPath ? ` report=${displayPath(result.markdownPath)}` : ""}`);
  for (const item of result.checks) console.log(`${item.state === "alert" ? "ALERT" : item.state.toUpperCase()} ${item.id}: ${item.detail}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  const currentTime = now();
  const checks = [];
  const sourceChecks = await guard("source_health", () => sourceHealthChecks(currentTime));
  if (Array.isArray(sourceChecks)) checks.push(...sourceChecks);
  else checks.push(sourceChecks);
  checks.push(await guard("coverage_audit", coverageAuditCheck));
  checks.push(await guard("apidance_balance", balanceCheck));
  checks.push(await guard("metrics_backlog", () => metricsBacklogCheck(currentTime)));
  checks.push(await guard("stale_claims", () => staleClaimsCheck(currentTime)));
  checks.push(await guard("inbound_queue", () => inboundQueueCheck(currentTime)));
  checks.push(await guard("published_text_mismatch", publishedMismatchCheck));
  checks.push(await guard("gate_failures", () => gateFailureCheck(currentTime)));
  checks.push(await guard("original_chart_debt", () => originalChartDebtCheck(currentTime)));
  checks.push(await guard("editorial_mix", () => editorialMixCheck(currentTime)));
  checks.push(await guard("style_failures", styleCheck));

  const alertCount = checks.filter((item) => item.state === "alert").length;
  const metricsAbandoned = checks.find((item) => item.id === "metrics_backlog")?.items?.[0]?.abandoned;
  const result = {
    ok: alertCount === 0,
    generatedAt: currentTime.toISOString(),
    dateBJ: beijingDate(currentTime),
    lowBalanceThreshold,
    alertCount,
    checks,
    snapshot: {
      schemaVersion: 1,
      generatedAt: currentTime.toISOString(),
      metricsAbandoned: Number.isInteger(metricsAbandoned) ? metricsAbandoned : null
    }
  };
  if (options.markdown) {
    result.markdownPath = options.markdown === true ? path.join(reportRoot, `${result.dateBJ}.md`) : options.markdown;
    await writeAtomically(result.markdownPath, markdownReport(result));
  }
  emit(result, options);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compact(error.message)}`);
  process.exitCode = 2;
}
