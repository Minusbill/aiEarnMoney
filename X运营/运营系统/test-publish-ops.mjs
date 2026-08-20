#!/usr/bin/env node

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const execFile = promisify(execFileCallback);
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const fixtureCandidate = path.join(scriptDir, "fixtures/publish-ledger/candidate");

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function extractBodyMarkdown(markdown) {
  const match = markdown.match(/^ {0,3}(#{1,6})\s+X正文\s*$/m);
  if (!match) throw new Error("missing X正文");
  return markdown.slice(match.index + match[0].length).trim();
}

async function writeCandidate(root, name, { body, form, contentRole, validation }) {
  const directory = path.join(root, name);
  await cp(fixtureCandidate, directory, { recursive: true });
  const markdown = `# 发布核验夹具\n\n## X正文\n${body}\n`;
  await writeFile(path.join(directory, "post.md"), markdown, "utf8");
  const manifest = JSON.parse(await readFile(path.join(directory, "post.publish.json"), "utf8"));
  manifest.source.sha256 = sha256(markdown);
  manifest.content.body_sha256 = sha256(extractBodyMarkdown(markdown));
  manifest.content.body_start_sentinel = body.split("\n")[0];
  manifest.content.body_end_sentinel = body.split("\n").at(-1);
  manifest.validation = validation || {
    valid: true,
    errors: [],
    warnings: [],
    validatedAt: "2026-08-12T00:00:00.000Z",
    validatedBy: "publish_gate.mjs@1"
  };
  await writeFile(path.join(directory, "post.publish.json"), `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  const record = `# 发布记录\n\n\`\`\`json\n${JSON.stringify({
    status: "draft",
    platformDraftSavedAt: null,
    platformDraftAccount: "@memegoai",
    platformDraftVerification: null,
    publicUrl: null,
    publishedAt: null,
    publishedHourBJ: null,
    lateNightReason: null,
    topic: "frontier_models",
    contentRole: contentRole || "原创解释",
    form: form || "original",
    hookType: "直述",
    structure: "三段式",
    sourceTier: "primary_company",
    mediaType: "none",
    selectionReason: "隔离夹具用于验证发布节奏。",
    metrics: {
      h1: { views: null, likes: null, replies: null, reposts: null, bookmarks: null, follows: null, capturedAt: null },
      h24: { views: null, likes: null, replies: null, reposts: null, bookmarks: null, follows: null, capturedAt: null },
      d7: { views: null, likes: null, replies: null, reposts: null, bookmarks: null, follows: null, capturedAt: null }
    },
    corrections: []
  }, null, 2)}\n\`\`\`\n`;
  await writeFile(path.join(directory, "发布记录.md"), record, "utf8");
  return directory;
}

async function run(command, args, env = {}) {
  try {
    const result = await execFile(process.execPath, [path.join(scriptDir, command), ...args], {
      cwd: workspace,
      env: { ...process.env, ...env },
      maxBuffer: 400_000
    });
    return { exitCode: 0, stdout: result.stdout || "", stderr: result.stderr || "" };
  } catch (error) {
    return {
      exitCode: Number.isInteger(error.code) ? error.code : 1,
      stdout: error.stdout || "",
      stderr: error.stderr || error.message || ""
    };
  }
}

const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "publish-ops-"));
const cleanup = () => rm(temporaryRoot, { recursive: true, force: true });
process.on("exit", () => { cleanup().catch(() => {}); });

try {
  const indexPath = path.join(temporaryRoot, "index.json");
  await writeFile(indexPath, `${JSON.stringify({
    entries: [{
      topicKey: "other-recent-post",
      publicUrl: "https://x.com/memegoai/status/2080000000000000001",
      publishedAt: new Date().toISOString(),
      bodyText: "unrelated recent post",
      fingerprint: "fixture"
    }]
  }, null, 2)}\n`, "utf8");

  const noCadenceBlockDir = await writeCandidate(temporaryRoot, "no-cadence-block", {
    body: "alpha cadence body\nhttps://example.com/source"
  });

  const noCadenceBlock = await run("publish_gate.mjs", ["check", noCadenceBlockDir, "--json"], { PUBLISH_INDEX_PATH: indexPath });
  assert.equal(noCadenceBlock.exitCode, 0, noCadenceBlock.stdout + noCadenceBlock.stderr);
  const noCadenceBlockResult = JSON.parse(noCadenceBlock.stdout);
  assert.equal(noCadenceBlockResult.valid, true);
  assert.equal(noCadenceBlockResult.errors.some((error) => error.gate === "cadence"), false);

  const ledgerA = path.join(temporaryRoot, "ledger-a.json");
  await writeFile(ledgerA, `${JSON.stringify({ schemaVersion: 1, updatedAt: null, claims: {} }, null, 2)}\n`, "utf8");
  const first = await writeCandidate(temporaryRoot, "ledger-first", {
    body: "ledger first body\nhttps://example.com/source"
  });
  const second = await writeCandidate(temporaryRoot, "ledger-second", {
    body: "ledger second body\nhttps://example.com/source"
  });
  const firstClaim = await run("publish_ledger.mjs", ["claim", first, "--json"], { PUBLISH_LEDGER_PATH: ledgerA });
  assert.equal(firstClaim.exitCode, 0, firstClaim.stdout + firstClaim.stderr);
  const secondClaim = await run("publish_ledger.mjs", ["claim", second, "--json"], { PUBLISH_LEDGER_PATH: ledgerA });
  assert.equal(secondClaim.exitCode, 1, secondClaim.stdout);
  assert.match(secondClaim.stdout, /other_claim_open/);

  const firstCommit = await run("publish_ledger.mjs", [
    "commit", first, "--url", "https://x.com/memegoai/status/2080000000000000002", "--json"
  ], { PUBLISH_LEDGER_PATH: ledgerA });
  assert.equal(firstCommit.exitCode, 0, firstCommit.stdout + firstCommit.stderr);

  const afterCommit = await run("publish_ledger.mjs", ["claim", second, "--json"], { PUBLISH_LEDGER_PATH: ledgerA });
  assert.equal(afterCommit.exitCode, 0, afterCommit.stdout + afterCommit.stderr);

  const abandonTarget = await writeCandidate(temporaryRoot, "ledger-abandon", {
    body: "ledger abandon body\nhttps://example.com/source"
  });
  const ledgerB = path.join(temporaryRoot, "ledger-b.json");
  await writeFile(ledgerB, `${JSON.stringify({ schemaVersion: 1, updatedAt: null, claims: {} }, null, 2)}\n`, "utf8");
  const abandonClaim = await run("publish_ledger.mjs", ["claim", abandonTarget, "--json"], { PUBLISH_LEDGER_PATH: ledgerB });
  assert.equal(abandonClaim.exitCode, 0, abandonClaim.stdout);
  const abandoned = await run("publish_ledger.mjs", ["abandon", abandonTarget, "--reason", "confirmed unpublished", "--json"], {
    PUBLISH_LEDGER_PATH: ledgerB
  });
  assert.equal(abandoned.exitCode, 0, abandoned.stdout + abandoned.stderr);
  assert.equal(JSON.parse(abandoned.stdout).operation, "abandon");

  const due = await run("source_scan_scheduler.mjs", ["due", "--limit", "12", "--json"]);
  assert.equal(due.exitCode, 0, due.stderr);
  const dueResult = JSON.parse(due.stdout);
  const protectedIds = dueResult.dueSources.filter((source) => (
    ["community_forum", "longform_interview", "adoption_signal", "trend_radar", "creator_radar"].includes(source.sourceClass)
  ));
  assert.ok(protectedIds.length >= 2, `expected reserved discovery sources, got ${protectedIds.map((item) => item.id).join(",")}`);
  assert.ok(dueResult.dueSources.some((source) => source.id === "x-public-trends-tech"), due.stdout);

  console.log("PASS: no publish cadence block, ledger claim lock, abandon, and discovery reservation");
} catch (error) {
  await cleanup();
  console.error(`FAIL: ${error.message}`);
  process.exit(1);
}
await cleanup();
