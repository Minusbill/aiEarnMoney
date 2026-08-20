#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { checkProject } from "./video-gate.mjs";

const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-repair-proof-"));

async function write(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, value);
}

async function writeJson(relative, value) {
  await write(relative, `${JSON.stringify(value, null, 2)}\n`);
}

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

function step(result) {
  return result.state.steps[0];
}

try {
  const runbookPath = path.join(root, "runbook.json");
  await writeJson("runbook.json", {
    id: "repair-proof-fixture",
    version: "1.0",
    scope: {
      revisionPolicy: {
        blockingSeverities: ["release_blocker", "major"],
        acceptedStatuses: ["verified", "waived"]
      }
    },
    steps: [{ id: 9, name: "repair", machineGate: { all: [], validators: ["repair-proof"] } }]
  });

  let result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", "legacy projects without a repair register stay compatible");

  await writeJson("production-docs/repair-register.json", {
    schemaVersion: "0.9",
    issues: [{ id: "legacy-open", severity: "major", status: "open" }]
  });
  result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", "a legacy register does not opt into repair-proof@1");

  const register = {
    schemaVersion: "1.0",
    contract: "repair-proof@1",
    mediaScopes: {
      full_film: { mediaFile: "final/video.mp4", mediaSha256: null },
      peer_comparison_representative_segment: { mediaFile: "final/pilot/peer.mp4", mediaSha256: null }
    },
    issues: [{
      id: "caption-errors",
      title: "字幕仍有错词",
      severity: "release_blocker",
      status: "open",
      scope: "full_film",
      evidence: []
    }]
  };
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /release_blocker 未完成/);

  register.issues[0].severity = "major";
  register.issues[0].status = "fixed_pending_verification";
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /major 未完成/);

  await write("final/video.mp4", "current full-film fixture");
  await write("final/pilot/peer.mp4", "representative segment fixture");
  await writeJson("production-docs/repair-machine.json", { status: "pass" });
  await writeJson("production-docs/repair-human.json", { status: "pass", reviewer: "reviewer" });
  const mediaSha = await hash("final/video.mp4");
  const machineSha = await hash("production-docs/repair-machine.json");
  const humanSha = await hash("production-docs/repair-human.json");
  register.mediaScopes.full_film.mediaSha256 = mediaSha;
  register.mediaScopes.peer_comparison_representative_segment.mediaSha256 = await hash("final/pilot/peer.mp4");
  register.issues[0] = {
    ...register.issues[0],
    status: "verified",
    scope: "full_film",
    evidence: [
      { kind: "machine", file: "production-docs/repair-machine.json", fileSha256: machineSha, scope: "full_film", mediaSha256: mediaSha },
      { kind: "human", file: "production-docs/repair-human.json", fileSha256: humanSha, scope: "full_film", mediaSha256: mediaSha }
    ]
  };
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", step(result).missing.join("；"));

  const humanEvidence = register.issues[0].evidence.pop();
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /同时有 machine 和 human 证据/);
  register.issues[0].evidence.push(humanEvidence);

  register.issues[0].evidence[0].fileSha256 = "0".repeat(64);
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /证据文件不存在或 SHA 不匹配/);
  register.issues[0].evidence[0].fileSha256 = machineSha;

  register.issues[0].evidence[0].scope = "peer_comparison_representative_segment";
  register.issues[0].evidence[0].mediaSha256 = register.mediaScopes.peer_comparison_representative_segment.mediaSha256;
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /代表段不得证明 full_film/);
  register.issues[0].evidence[0].scope = "full_film";
  register.issues[0].evidence[0].mediaSha256 = mediaSha;

  register.mediaScopes.full_film.mediaSha256 = "f".repeat(64);
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /mediaScope SHA 与当前媒体不一致/);
  register.mediaScopes.full_film.mediaSha256 = mediaSha;

  register.issues[0] = {
    ...register.issues[0],
    status: "waived",
    evidence: [],
    waiver: { reviewer: "", reviewedAt: "", reason: "太短", mediaSha256: mediaSha }
  };
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /waiver 必须具名/);

  register.issues[0].waiver = {
    reviewer: "named-reviewer",
    reviewedAt: "2026-08-14T12:00:00+08:00",
    reason: "该问题不影响当前事实、可读性或媒体稳定性，批准保留。",
    mediaSha256: mediaSha
  };
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.equal(step(result).status, "passed", step(result).missing.join("；"));

  register.issues[0].waiver.mediaSha256 = "0".repeat(64);
  await writeJson("production-docs/repair-register.json", register);
  result = await checkProject(root, { runbookPath });
  assert.match(step(result).missing.join("；"), /waiver 必须具名/);

  console.log("PASS: repair-proof blocks open major issues, stale evidence, representative/full-film scope drift, and unnamed waivers");
} finally {
  await rm(root, { recursive: true, force: true });
}
