#!/usr/bin/env node
import assert from "node:assert/strict";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const captureScript = path.join(moduleDir, "motion-runtime", "capture-public-ui.mjs");
const fixture = path.join(moduleDir, "..", "运营系统", "fixtures", "video-ui-capture", "capture-spec.json");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-public-ui-capture-"));

function runNode(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => code === 0 ? resolve({ stdout, stderr }) : reject(new Error(stderr || stdout || `capture exited ${code}`)));
  });
}

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

try {
  await cp(fixture, path.join(root, "ui-capture", "capture-spec.json"), { force: true });
  await runNode([captureScript, root]);
  const layout = JSON.parse(await readFile(path.join(root, "ui-capture", "layout.json"), "utf8"));
  assert.equal(layout.viewport.width, 1920);
  assert.equal(layout.viewport.height, 1080);
  assert.deepEqual(layout.captureBoundary, { publicOnly: true, authentication: "none", cookiesImported: false, arbitraryEvaluation: false });
  assert.equal(layout.operationClips.length, 1);
  const clip = layout.operationClips[0];
  assert.deepEqual(clip.actions.map((action) => action.type), ["scrollBy"]);
  assert.equal(await hash(clip.before.file), clip.before.sha256);
  assert.equal(await hash(clip.after.file), clip.after.sha256);
  assert.equal(await hash(clip.video.file), clip.video.sha256);
  console.log("PASS: public UI capture emits a 1920x1080 action clip, state frames, public-only boundary, and SHA evidence");
} finally {
  await rm(root, { recursive: true, force: true });
}
