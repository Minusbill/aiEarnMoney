#!/usr/bin/env node

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const defaultLedgerPath = path.join(scriptDir, "发送台账.json");
const ledgerPath = process.env.PUBLISH_LEDGER_PATH
  ? path.resolve(process.env.PUBLISH_LEDGER_PATH)
  : defaultLedgerPath;
const defaultStaleHours = 2;

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error([
    "Usage:",
    "  node publish_ledger.mjs claim <候选目录> [--json]",
    "  node publish_ledger.mjs commit <候选目录> --url <公开URL> [--json]",
    "  node publish_ledger.mjs commit <候选目录> --url <公开URL> --reconcile [--json]",
    "  node publish_ledger.mjs abandon <候选目录> --reason <原因> [--json]",
    "  node publish_ledger.mjs status [--stale-hours 2] [--json]"
  ].join("\n"));
  process.exit(2);
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (!["claim", "commit", "abandon", "status"].includes(command)) usage("command must be claim, commit, abandon, or status");
  const options = { command, json: false, staleHours: defaultStaleHours, reconcile: false };
  let candidateDirectory = null;

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token === "--reconcile") {
      options.reconcile = true;
      continue;
    }
    if (token === "--url" || token === "--stale-hours" || token === "--reason") {
      const value = tokens[index + 1];
      if (!value || value.startsWith("--")) usage(`missing value for ${token}`);
      if (token === "--url") options.url = value;
      else if (token === "--reason") options.reason = value;
      else options.staleHours = Number(value);
      index += 1;
      continue;
    }
    if (!candidateDirectory && !token.startsWith("--")) {
      candidateDirectory = token;
      continue;
    }
    usage(`unexpected argument ${token}`);
  }

  if (!Number.isFinite(options.staleHours) || options.staleHours <= 0) usage("--stale-hours must be a positive number");
  if (command === "status") {
    if (candidateDirectory || options.url || options.reason || options.reconcile) usage("status does not accept a candidate directory, --url, --reason, or --reconcile");
  } else {
    if (!candidateDirectory) usage(`${command} requires a candidate directory`);
    options.candidateDirectory = path.resolve(candidateDirectory);
    if (command === "claim" && (options.url || options.reason || options.reconcile)) usage("claim does not accept --url, --reason, or --reconcile");
    if (command === "commit" && !options.url) usage("commit requires --url");
    if (command === "commit" && options.reason) usage("commit does not accept --reason");
    if (command === "abandon" && !String(options.reason || "").trim()) usage("abandon requires --reason");
    if (command === "abandon" && (options.url || options.reconcile)) usage("abandon does not accept --url or --reconcile");
    if (command !== "status" && tokens.includes("--stale-hours")) usage("--stale-hours is only valid for status");
  }
  return options;
}

function emptyLedger() {
  return { schemaVersion: 1, updatedAt: null, claims: {} };
}

function compactError(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

async function readLedger() {
  try {
    const value = JSON.parse(await readFile(ledgerPath, "utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object" || !value.claims || Array.isArray(value.claims) || typeof value.claims !== "object") {
      throw new Error("发送台账 must contain a claims object");
    }
    if (value.schemaVersion !== 1) throw new Error(`unsupported 发送台账 schemaVersion: ${value.schemaVersion}`);
    return { ...emptyLedger(), ...value, claims: { ...value.claims } };
  } catch (error) {
    if (error.code === "ENOENT") return emptyLedger();
    throw error;
  }
}

async function writeLedger(ledger) {
  ledger.schemaVersion = 1;
  ledger.updatedAt = new Date().toISOString();
  const temporaryPath = `${ledgerPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(ledger, null, 2)}\n`, "utf8");
  await rename(temporaryPath, ledgerPath);
}

function ledgerNowMs() {
  if (!process.env.PUBLISH_LEDGER_NOW) return Date.now();
  const value = Date.parse(process.env.PUBLISH_LEDGER_NOW);
  if (!Number.isFinite(value)) throw new Error("PUBLISH_LEDGER_NOW must be an ISO timestamp");
  return value;
}

async function readManifest(candidateDirectory, { requireGate = true } = {}) {
  const manifestPath = path.join(candidateDirectory, "post.publish.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    throw new Error(`cannot read ${manifestPath}: ${error.message}`);
  }
  const bodySha256 = String(manifest?.content?.body_sha256 || "");
  if (!/^[a-f0-9]{64}$/i.test(bodySha256)) throw new Error("post.publish.json content.body_sha256 must be a SHA-256 hex digest");
  if (requireGate && (manifest?.validation?.valid !== true || !/^publish_gate\.mjs@\d+$/.test(String(manifest?.validation?.validatedBy || "")))) {
    throw new Error("publish_gate validation is missing or failed");
  }
  return { candidateDirectory, manifestPath, bodySha256: bodySha256.toLowerCase() };
}

function parsePublicUrl(value) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("--url must be an absolute X post URL");
  }
  if (parsed.protocol !== "https:" || !["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(parsed.hostname.toLowerCase())) {
    throw new Error("--url must point to x.com or twitter.com");
  }
  if (!/^\/[^/]+\/status\/\d+\/?$/.test(parsed.pathname)) throw new Error("--url must contain /<handle>/status/<id>");
  return parsed.toString();
}

function claimAgeHours(claim, nowMs) {
  const claimedAtMs = Date.parse(claim.claimedAt);
  if (!Number.isFinite(claimedAtMs)) return null;
  return Math.max(0, (nowMs - claimedAtMs) / 3_600_000);
}

function invalidClaim(claim) {
  return !claim || typeof claim !== "object" || !["claimed", "committed", "abandoned"].includes(claim.state) || typeof claim.claimedAt !== "string";
}

function findOpenClaimBlock(ledger, nowMs, currentKey) {
  for (const [key, claim] of Object.entries(ledger.claims)) {
    if (key === currentKey || invalidClaim(claim)) continue;
    if (claim.state === "claimed") {
      const ageHours = claimAgeHours(claim, nowMs);
      if (ageHours !== null && ageHours <= defaultStaleHours) {
        return { reason: "other_claim_open", claim: key, claimedAt: claim.claimedAt, artifactDirectory: claim.artifactDirectory };
      }
    }
  }
  return null;
}

async function claim(options) {
  const manifest = await readManifest(options.candidateDirectory);
  const ledger = await readLedger();
  const existing = ledger.claims[manifest.bodySha256];
  const nowMs = ledgerNowMs();
  const now = new Date(nowMs);

  if (existing) {
    if (invalidClaim(existing)) return { ok: false, operation: "claim", reason: "invalid_claim", claim: manifest.bodySha256 };
    if (existing.state === "committed") {
      return { ok: false, operation: "claim", reason: "already_published", claim: manifest.bodySha256, publicUrl: existing.publicUrl };
    }
    if (existing.state === "abandoned") {
      return { ok: false, operation: "claim", reason: "abandoned_claim", claim: manifest.bodySha256, abandonReason: existing.abandonReason || "unspecified" };
    }
    const ageHours = claimAgeHours(existing, now.getTime());
    if (ageHours === null) return { ok: false, operation: "claim", reason: "invalid_claim", claim: manifest.bodySha256 };
    if (ageHours > defaultStaleHours) {
      return {
        ok: false,
        operation: "claim",
        reason: "stale_claim",
        claim: manifest.bodySha256,
        claimedAt: existing.claimedAt,
        ageHours
      };
    }
    return {
      ok: false,
      operation: "claim",
      reason: "already_claimed",
      claim: manifest.bodySha256,
      claimedAt: existing.claimedAt,
      ageHours
    };
  }

  const blocked = findOpenClaimBlock(ledger, nowMs, manifest.bodySha256);
  if (blocked) return { ok: false, operation: "claim", ...blocked };

  ledger.claims[manifest.bodySha256] = {
    artifactDirectory: manifest.candidateDirectory,
    claimedAt: now.toISOString(),
    state: "claimed",
    publicUrl: null,
    committedAt: null,
    abandonReason: null
  };
  await writeLedger(ledger);
  return { ok: true, operation: "claim", claim: manifest.bodySha256, artifactDirectory: manifest.candidateDirectory };
}

function claimsMatchDirectory(claim, candidateDirectory) {
  if (!claim?.artifactDirectory) return false;
  return path.resolve(claim.artifactDirectory) === path.resolve(candidateDirectory);
}

function findClaim(ledger, manifest, { preferOpen = false } = {}) {
  if (preferOpen) {
    const open = Object.entries(ledger.claims).find(([, claim]) => claim?.state === "claimed" && claimsMatchDirectory(claim, manifest.candidateDirectory));
    if (open) return { key: open[0], claim: open[1] };
  }
  const direct = ledger.claims[manifest.bodySha256];
  if (direct) return { key: manifest.bodySha256, claim: direct };
  const matched = Object.entries(ledger.claims).find(([, claim]) => claimsMatchDirectory(claim, manifest.candidateDirectory));
  if (matched) return { key: matched[0], claim: matched[1] };
  return { key: manifest.bodySha256, claim: null };
}

async function commit(options) {
  const manifest = await readManifest(options.candidateDirectory, { requireGate: !options.reconcile });
  const publicUrl = parsePublicUrl(options.url);
  const ledger = await readLedger();
  const found = findClaim(ledger, manifest, { preferOpen: options.reconcile === true });
  const existing = found.claim;
  if (!existing || invalidClaim(existing)) {
    return { ok: false, operation: "commit", reason: "missing_claim", claim: found.key };
  }
  if (existing.state === "committed") {
    if (existing.publicUrl === publicUrl) return { ok: true, operation: "commit", alreadyCommitted: true, claim: found.key, publicUrl };
    return { ok: false, operation: "commit", reason: "committed_url_conflict", claim: found.key, publicUrl: existing.publicUrl };
  }
  if (existing.state !== "claimed") {
    return { ok: false, operation: "commit", reason: "claim_not_open", claim: found.key, state: existing.state };
  }

  existing.state = "committed";
  existing.publicUrl = publicUrl;
  existing.committedAt = new Date(ledgerNowMs()).toISOString();
  existing.abandonReason = null;
  await writeLedger(ledger);
  return { ok: true, operation: "commit", claim: found.key, publicUrl, reconciled: options.reconcile === true };
}

async function abandon(options) {
  const manifest = await readManifest(options.candidateDirectory, { requireGate: false });
  const ledger = await readLedger();
  const found = findClaim(ledger, manifest, { preferOpen: true });
  const existing = found.claim;
  if (!existing || invalidClaim(existing)) {
    return { ok: false, operation: "abandon", reason: "missing_claim", claim: found.key };
  }
  if (existing.state === "committed") {
    return { ok: false, operation: "abandon", reason: "already_published", claim: found.key, publicUrl: existing.publicUrl };
  }
  if (existing.state === "abandoned") {
    return { ok: true, operation: "abandon", alreadyAbandoned: true, claim: found.key, abandonReason: existing.abandonReason };
  }
  existing.state = "abandoned";
  existing.abandonReason = String(options.reason).replace(/\s+/g, " ").trim().slice(0, 300);
  existing.publicUrl = null;
  existing.committedAt = null;
  await writeLedger(ledger);
  return { ok: true, operation: "abandon", claim: found.key, abandonReason: existing.abandonReason };
}

async function status(options) {
  const ledger = await readLedger();
  const nowMs = Date.now();
  const claims = Object.entries(ledger.claims)
    .filter(([, claim]) => claim?.state === "claimed")
    .map(([key, claim]) => {
      const ageHours = claimAgeHours(claim, nowMs);
      return { claim: key, artifactDirectory: claim.artifactDirectory, claimedAt: claim.claimedAt, ageHours, stale: ageHours === null || ageHours > options.staleHours };
    })
    .sort((left, right) => String(left.claimedAt).localeCompare(String(right.claimedAt)));
  const totals = { claimed: 0, committed: 0, abandoned: 0, invalid: 0 };
  for (const value of Object.values(ledger.claims)) {
    if (invalidClaim(value)) totals.invalid += 1;
    else totals[value.state] += 1;
  }
  return { ok: true, operation: "status", ledgerPath, claims, stale: claims.filter((claim) => claim.stale).length, totals };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (result.ok && result.operation === "claim") {
    console.log(`PASS: claim=${result.claim} 允许发送`);
  } else if (result.ok && result.operation === "commit") {
    console.log(`PASS: ${result.alreadyCommitted ? "already_committed" : "committed"} url=${result.publicUrl}`);
  } else if (result.ok && result.operation === "abandon") {
    console.log(`PASS: ${result.alreadyAbandoned ? "already_abandoned" : "abandoned"} reason=${result.abandonReason}`);
  } else if (result.ok && result.operation === "status") {
    console.log(`PASS: claims=${result.claims.length} stale=${result.stale} committed=${result.totals.committed} abandoned=${result.totals.abandoned}`);
    for (const claim of result.claims) {
      console.log(`CLAIM ${claim.claim} claimedAt=${claim.claimedAt} stale=${claim.stale}`);
    }
  } else {
    const detail = result.publicUrl ? ` url=${result.publicUrl}` : result.claimedAt ? ` claimedAt=${result.claimedAt}` : "";
    console.log(`FAIL: ${result.reason}${detail}`);
  }
}

try {
  const options = parseArgs(process.argv.slice(2));
  const result = options.command === "claim"
    ? await claim(options)
    : options.command === "commit"
      ? await commit(options)
      : options.command === "abandon"
        ? await abandon(options)
        : await status(options);
  emit(result, options.json);
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compactError(error)}`);
  process.exitCode = 2;
}
