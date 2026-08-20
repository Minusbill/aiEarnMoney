#!/usr/bin/env node
/**
 * Captures public product pages as a single reproducible asset bundle:
 * 2x full-page raster, named element cutouts, and CSS-pixel layout metadata.
 * It deliberately has no authentication, cookie-import, or arbitrary-eval API.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { chromium } from "playwright";

const execFile = promisify(execFileCallback);

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node capture-public-ui.mjs <视频目录> [--spec 项目内相对路径]");
  process.exit(2);
}

function parseArgs(argv) {
  const positional = [];
  let spec = "ui-capture/capture-spec.json";
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--spec") {
      spec = argv[++index];
      if (!spec) usage("--spec 缺少路径");
    } else if (arg.startsWith("--spec=")) {
      spec = arg.slice(7);
    } else if (arg.startsWith("--")) {
      usage(`未知参数: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length !== 1) usage();
  return { project: path.resolve(positional[0]), spec };
}

function inside(project, relative) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) {
    throw new Error("采集规格和产物路径必须是视频目录内的相对路径");
  }
  const resolved = path.resolve(project, relative);
  if (resolved !== project && !resolved.startsWith(`${project}${path.sep}`)) {
    throw new Error(`路径越出视频目录: ${relative}`);
  }
  return resolved;
}

function publicUrl(value) {
  const parsed = new URL(String(value));
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`仅允许公开 http(s) URL: ${value}`);
  }
  if (parsed.username || parsed.password) throw new Error("URL 不得携带认证信息");
  return parsed.toString();
}

function safeId(value, label) {
  const id = String(value || "");
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id)) {
    throw new Error(`${label} 只能使用字母、数字、_ 或 -`);
  }
  return id;
}

async function hash(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function settle(page, waitMs) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  if (waitMs > 0) await page.waitForTimeout(waitMs);
}

async function boxInPage(locator) {
  return locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return {
      x: Number((box.x + window.scrollX).toFixed(3)),
      y: Number((box.y + window.scrollY).toFixed(3)),
      w: Number(box.width.toFixed(3)),
      h: Number(box.height.toFixed(3))
    };
  });
}

async function applyAction(page, action) {
  const type = String(action?.type || "");
  const selector = String(action?.selector || "");
  if (type === "scrollBy") {
    const x = Number(action.x ?? 0);
    const y = Number(action.y ?? 0);
    if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 10_000 || Math.abs(y) > 10_000 || (x === 0 && y === 0)) {
      throw new Error("scrollBy 必须提供非零、且绝对值不超过 10000 的 x/y");
    }
    await page.mouse.wheel(x, y);
    await settle(page, Number(action.waitMs ?? 400));
    return { type, x, y, waitMs: Number(action.waitMs ?? 400) };
  }
  if (!selector) throw new Error("采集 action 缺少 selector");
  const locator = page.locator(selector).first();
  if (type === "click") {
    await locator.click({ timeout: 10_000 });
  } else if (type === "focus") {
    await locator.focus({ timeout: 10_000 });
  } else if (type === "scrollIntoView") {
    await locator.scrollIntoViewIfNeeded({ timeout: 10_000 });
  } else {
    throw new Error(`不支持的采集 action: ${type}`);
  }
  await settle(page, Number(action.waitMs ?? 400));
  return { type, selector, waitMs: Number(action.waitMs ?? 400) };
}

async function convertRecording(source, output) {
  await execFile("ffmpeg", [
    "-y", "-i", source,
    "-map", "0:v:0", "-an",
    "-c:v", "libx264", "-preset", "medium", "-crf", "18",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", output
  ]);
}

async function captureOperationClip({ browser, project, pageSpec, operationSpec, viewport }) {
  const id = safeId(operationSpec.id, `operation id in ${pageSpec.id}`);
  const url = publicUrl(pageSpec.url);
  const outputRoot = inside(project, operationSpec.outputRoot || `${pageSpec.outputRoot || `ui-capture/${pageSpec.id}`}/operations/${id}`);
  const actions = Array.isArray(operationSpec.actions) ? operationSpec.actions : [];
  if (!actions.length || actions.length > 8) throw new Error(`操作片段 ${id} 必须有 1–8 个动作`);
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "chunchun-ui-operation-"));
  const width = Number(viewport.width);
  const height = Number(viewport.height);
  let context;
  try {
    await mkdir(outputRoot, { recursive: true });
    context = await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: Number(viewport.deviceScaleFactor),
      recordVideo: { dir: temporaryDirectory, size: { width, height } }
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
    if (pageSpec.readySelector) await page.locator(String(pageSpec.readySelector)).first().waitFor({ state: "visible", timeout: 15_000 });
    await settle(page, Number(operationSpec.waitMs ?? pageSpec.waitMs ?? 700));
    const beforeFile = path.join(outputRoot, "before.png");
    await page.screenshot({ path: beforeFile, fullPage: false });
    const recordedActions = [];
    for (const action of actions) recordedActions.push(await applyAction(page, action));
    const afterFile = path.join(outputRoot, "after.png");
    await page.screenshot({ path: afterFile, fullPage: false });
    const video = page.video();
    await page.waitForTimeout(Number(operationSpec.tailHoldMs ?? 500));
    await context.close();
    context = null;
    if (!video) throw new Error(`操作片段 ${id} 未创建浏览器录制`);
    const rawVideo = await video.path();
    const rawCopy = path.join(temporaryDirectory, `${id}.webm`);
    if (rawVideo !== rawCopy) await copyFile(rawVideo, rawCopy);
    const videoFile = path.join(outputRoot, "operation.mp4");
    await convertRecording(rawCopy, videoFile);
    return {
      id,
      url,
      capturedAt: new Date().toISOString(),
      viewport: { width, height, deviceScaleFactor: Number(viewport.deviceScaleFactor) },
      actions: recordedActions,
      before: { file: path.relative(project, beforeFile), sha256: await hash(beforeFile) },
      after: { file: path.relative(project, afterFile), sha256: await hash(afterFile) },
      video: { file: path.relative(project, videoFile), sha256: await hash(videoFile), codec: "h264", audio: "none" }
    };
  } finally {
    if (context) await context.close();
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const specPath = inside(options.project, options.spec);
  const spec = JSON.parse(await readFile(specPath, "utf8"));
  if (!Array.isArray(spec.pages) || spec.pages.length === 0) {
    throw new Error("capture-spec.pages 至少需要一个页面");
  }
  const viewport = spec.viewport || { width: 1920, height: 1080, deviceScaleFactor: 2 };
  const width = Number(viewport.width);
  const height = Number(viewport.height);
  const deviceScaleFactor = Number(viewport.deviceScaleFactor ?? 2);
  if (![width, height, deviceScaleFactor].every(Number.isFinite) || width < 640 || height < 360 || deviceScaleFactor < 1 || deviceScaleFactor > 4) {
    throw new Error("viewport 必须是有效尺寸，deviceScaleFactor 为 1–4");
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor });
  const page = await context.newPage();
  const capture = {
    schemaVersion: "1.1",
    capturedAt: new Date().toISOString(),
    spec: options.spec,
    viewport: { width, height, deviceScaleFactor },
    captureBoundary: {
      publicOnly: true,
      authentication: "none",
      cookiesImported: false,
      arbitraryEvaluation: false
    },
    pages: {}
  };

  try {
    for (const pageSpec of spec.pages) {
      const id = safeId(pageSpec.id, "page id");
      const url = publicUrl(pageSpec.url);
      const outputRoot = inside(options.project, pageSpec.outputRoot || `ui-capture/${id}`);
      await mkdir(outputRoot, { recursive: true });
      console.log(`采集 ${id}: 打开公开页面`);
      // Product pages often keep analytics or live requests open forever. A visible
      // page-specific readiness target is reproducible; network-idle is not.
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30_000 });
      if (pageSpec.readySelector) await page.locator(String(pageSpec.readySelector)).first().waitFor({ state: "visible", timeout: 15_000 });
      await settle(page, Number(pageSpec.waitMs ?? 700));
      for (const action of pageSpec.actions || []) await applyAction(page, action);

      const fullFile = path.join(outputRoot, "full.png");
      const captureMode = pageSpec.fullPage === false ? "viewport" : "full-page";
      await page.screenshot({ path: fullFile, fullPage: captureMode === "full-page" });
      console.log(`采集 ${id}: 已保存${captureMode === "full-page" ? "整页" : "视口"}`);
      const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
      const record = {
        url,
        capturedAt: new Date().toISOString(),
        pageH: Number(pageHeight),
        full: {
          file: path.relative(options.project, fullFile),
          sha256: await hash(fullFile),
          captureMode
        },
        elements: {}
      };

      for (const elementSpec of pageSpec.elements || []) {
        const elementId = safeId(elementSpec.id, `element id in ${id}`);
        const selector = String(elementSpec.selector || "");
        if (!selector) throw new Error(`element ${elementId} 缺少 selector`);
        const count = Math.max(1, Math.min(20, Number(elementSpec.count ?? 1)));
        const locator = page.locator(selector);
        const found = await locator.count();
        if (found === 0 && elementSpec.required !== false) throw new Error(`页面 ${id} 未找到必需元素: ${elementId}`);
        const entries = [];
        for (let index = 0; index < Math.min(found, count); index += 1) {
          const target = locator.nth(index);
          const bbox = await boxInPage(target);
          if (bbox.w <= 0 || bbox.h <= 0) throw new Error(`元素 ${elementId}[${index}] 没有可用尺寸`);
          const suffix = count > 1 ? `-${index + 1}` : "";
          const file = path.join(outputRoot, `${elementId}${suffix}.png`);
          await target.screenshot({ path: file, omitBackground: Boolean(elementSpec.omitBackground) });
          console.log(`采集 ${id}: 已保存元素 ${elementId}${suffix}`);
          entries.push({ file: path.relative(options.project, file), sha256: await hash(file), ...bbox });
        }
        record.elements[elementId] = count === 1 ? (entries[0] || null) : entries;
      }
      capture.pages[id] = record;
      const clips = [];
      for (const operationSpec of pageSpec.operationClips || []) {
        console.log(`采集 ${id}: 录制公开操作 ${operationSpec.id || ""}`.trim());
        clips.push(await captureOperationClip({ browser, project: options.project, pageSpec, operationSpec, viewport }));
      }
      if (clips.length) capture.operationClips = [...(capture.operationClips || []), ...clips];
    }
  } finally {
    await browser.close();
  }

  const layout = inside(options.project, spec.output || "ui-capture/layout.json");
  await writeJson(layout, capture);
  console.log(JSON.stringify({ output: path.relative(options.project, layout), pages: Object.keys(capture.pages) }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
