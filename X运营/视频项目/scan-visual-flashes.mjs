#!/usr/bin/env node
/**
 * Finds abrupt full-frame luminance changes for human visual review.
 * It does not certify a video: a deliberate cut can be bright, while a
 * two-frame loading state can be subtle but still unacceptable.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback, spawn } from "node:child_process";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);

const LOCAL_SAMPLE_WIDTH = 160;
const LOCAL_SAMPLE_HEIGHT = 90;
const LOCAL_DELTA_THRESHOLD = 48;
const LOCAL_CHANGED_AREA_THRESHOLD = 0.08;
const LOCAL_BRIGHT_DARK_AREA_THRESHOLD = 0.025;
// Keep a compact baseline signature for every frame. The adjacent-frame test
// needs the full 160x90 sample, but pulse classification only needs to know
// whether a later frame returned to the state before the pulse. Storing these
// signatures avoids buffering hundreds of MB for long-form videos.
const SIGNATURE_WIDTH = 32;
const SIGNATURE_HEIGHT = 18;
const SIGNATURE_DELTA_THRESHOLD = 24;
// A loading state can last longer than a two-frame codec glitch. A return to
// the prior image within this interval is still a transient pulse.
const PULSE_RETURN_WINDOW_SEC = 1;

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node scan-visual-flashes.mjs <视频文件> [--output scan.json] [--threshold 亮度差] [--assert-no-transient]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = { file: null, output: null, threshold: 18, assertNoTransient: false };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (value == null) usage(`${arg} 缺少数值`);
      index += 1;
      return value;
    };
    if (arg === "--output") options.output = next();
    else if (arg === "--threshold") options.threshold = Number(next());
    else if (arg === "--assert-no-transient") options.assertNoTransient = true;
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else if (arg.startsWith("--threshold=")) options.threshold = Number(arg.slice(12));
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1 || !Number.isFinite(options.threshold) || options.threshold <= 0) usage();
  options.file = path.resolve(positional[0]);
  options.output = path.resolve(options.output || path.join(path.dirname(options.file), "visual-flash-scan.json"));
  return options;
}

async function hashFile(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function atomicJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

function decimal(value) {
  return Number(Number(value).toFixed(3));
}

function consumeSignalStatsLine(state, line) {
  const frame = line.match(/^frame:(\d+)\s+pts:\S+\s+pts_time:([\d.]+)/);
  if (frame) {
    if (state.current?.yavg != null && state.current?.ydif != null) state.frames.push(state.current);
    state.current = { frame: Number(frame[1]), timeSec: decimal(frame[2]), yavg: null, ydif: null };
    return;
  }
  if (!state.current) return;
  const yavg = line.match(/lavfi\.signalstats\.YAVG=([\d.]+)/);
  if (yavg) state.current.yavg = decimal(yavg[1]);
  const ydif = line.match(/lavfi\.signalstats\.YDIF=([\d.]+)/);
  if (ydif) state.current.ydif = decimal(ydif[1]);
}

async function sampleGlobalSignalStats(file) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", [
      "-hide_banner", "-loglevel", "error", "-i", file,
      "-vf", "signalstats,metadata=print:file=-", "-an", "-f", "null", "-"
    ], { stdio: ["ignore", "pipe", "pipe"] });
    const state = { frames: [], current: null };
    let carry = "";
    let stderr = "";
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve(state.frames);
    };
    child.stdout.on("data", (chunk) => {
      const text = carry + chunk.toString();
      const lines = text.split(/\r?\n/);
      carry = lines.pop() || "";
      for (const line of lines) consumeSignalStatsLine(state, line);
    });
    child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
    child.once("error", (error) => finish(error));
    child.once("close", (code) => {
      if (code !== 0) return finish(new Error(`全局亮度扫描解码失败: ${stderr.trim().slice(0, 500)}`));
      if (carry) consumeSignalStatsLine(state, carry);
      if (state.current?.yavg != null && state.current?.ydif != null) state.frames.push(state.current);
      return finish();
    });
  });
}

function frameSignature(frame) {
  const signature = Buffer.allocUnsafe(SIGNATURE_WIDTH * SIGNATURE_HEIGHT);
  for (let y = 0; y < SIGNATURE_HEIGHT; y += 1) {
    const top = Math.floor(y * LOCAL_SAMPLE_HEIGHT / SIGNATURE_HEIGHT);
    const bottom = Math.floor((y + 1) * LOCAL_SAMPLE_HEIGHT / SIGNATURE_HEIGHT);
    for (let x = 0; x < SIGNATURE_WIDTH; x += 1) {
      const left = Math.floor(x * LOCAL_SAMPLE_WIDTH / SIGNATURE_WIDTH);
      const right = Math.floor((x + 1) * LOCAL_SAMPLE_WIDTH / SIGNATURE_WIDTH);
      let sum = 0;
      let count = 0;
      for (let sampleY = top; sampleY < bottom; sampleY += 1) {
        const offset = sampleY * LOCAL_SAMPLE_WIDTH;
        for (let sampleX = left; sampleX < right; sampleX += 1) {
          sum += frame[offset + sampleX];
          count += 1;
        }
      }
      signature[y * SIGNATURE_WIDTH + x] = Math.round(sum / count);
    }
  }
  return signature;
}

function compareSignatures(before, after) {
  if (!before || !after || before.length !== after.length) {
    return { meanAbsDiff: Infinity, changedAreaRatio: 1 };
  }
  let difference = 0;
  let changed = 0;
  for (let index = 0; index < before.length; index += 1) {
    const delta = Math.abs(before[index] - after[index]);
    difference += delta;
    if (delta >= SIGNATURE_DELTA_THRESHOLD) changed += 1;
  }
  return {
    meanAbsDiff: difference / before.length,
    changedAreaRatio: changed / before.length
  };
}

async function sampleLocalFrameChanges(file, expectedFrames) {
  const frameBytes = LOCAL_SAMPLE_WIDTH * LOCAL_SAMPLE_HEIGHT;
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", [
      "-v", "error", "-i", file,
      "-vf", `scale=${LOCAL_SAMPLE_WIDTH}:${LOCAL_SAMPLE_HEIGHT}:flags=area,format=gray`,
      "-an", "-f", "rawvideo", "pipe:1"
    ], { stdio: ["ignore", "pipe", "pipe"] });
    let carry = Buffer.alloc(0);
    let previous = null;
    let stderr = "";
    const values = [];
    const signatures = [];
    let settled = false;

    const finish = (error) => {
      if (settled) return;
      settled = true;
      if (error) reject(error);
      else resolve({ frameCount: values.length, values, signatures });
    };

    const consume = (current) => {
      if (!previous) {
        values.push({ localMeanAbsDiff: 0, localChangedAreaRatio: 0, newBrightAreaRatio: 0, newDarkAreaRatio: 0 });
      } else {
        let difference = 0;
        let changed = 0;
        let bright = 0;
        let dark = 0;
        for (let pixel = 0; pixel < frameBytes; pixel += 1) {
          const prior = previous[pixel];
          const value = current[pixel];
          const delta = Math.abs(value - prior);
          difference += delta;
          if (delta >= LOCAL_DELTA_THRESHOLD) changed += 1;
          if (value >= 220 && prior <= 172 && delta >= LOCAL_DELTA_THRESHOLD) bright += 1;
          if (value <= 32 && prior >= 84 && delta >= LOCAL_DELTA_THRESHOLD) dark += 1;
        }
        values.push({
          localMeanAbsDiff: decimal(difference / frameBytes),
          localChangedAreaRatio: decimal(changed / frameBytes),
          newBrightAreaRatio: decimal(bright / frameBytes),
          newDarkAreaRatio: decimal(dark / frameBytes)
        });
      }
      signatures.push(frameSignature(current));
      previous = current;
    };

    child.stdout.on("data", (chunk) => {
      carry = carry.length ? Buffer.concat([carry, chunk]) : chunk;
      while (carry.length >= frameBytes) {
        // Copy exactly one image because carry may be replaced by the next chunk.
        const current = Buffer.from(carry.subarray(0, frameBytes));
        carry = carry.subarray(frameBytes);
        consume(current);
      }
    });
    child.stderr.on("data", (chunk) => { stderr += chunk.toString(); });
    child.once("error", (error) => finish(error));
    child.once("close", (code) => {
      if (code !== 0) return finish(new Error(`局部闪变扫描解码失败: ${stderr.trim().slice(0, 500)}`));
      if (!values.length || carry.length) return finish(new Error("无法以灰度帧读取局部闪变样本；请检查视频解码输出。"));
      if (Math.abs(values.length - expectedFrames) > 1) {
        return finish(new Error(`全局与局部扫描帧数不一致（global=${expectedFrames}, local=${values.length}）。`));
      }
      return finish();
    });
  });
}

function isLocalSignal(record) {
  return record.localChangedAreaRatio >= LOCAL_CHANGED_AREA_THRESHOLD
    || record.newBrightAreaRatio >= LOCAL_BRIGHT_DARK_AREA_THRESHOLD
    || record.newDarkAreaRatio >= LOCAL_BRIGHT_DARK_AREA_THRESHOLD;
}

function eventType(records, start, end, threshold, localFrames) {
  const before = records[Math.max(0, start - 1)];
  const after = records[Math.min(records.length - 1, end + 1)];
  const baseline = before?.yavg ?? records[start].yavg;
  const peakDistance = Math.max(...records.slice(start, end + 1).map((record) => Math.abs(record.yavg - baseline)));
  const baselineSignature = localFrames.signatures[Math.max(0, start - 1)];
  const localPeak = Math.max(...records.slice(start, end + 1).map((record) => (
    compareSignatures(baselineSignature, localFrames.signatures[record.sampleIndex]).changedAreaRatio
  )));
  const pulseDeadline = records[end].timeSec + PULSE_RETURN_WINDOW_SEC;
  const returnRecord = records.slice(end + 1).find((record) => {
    if (record.timeSec > pulseDeadline) return false;
    const localDifference = compareSignatures(baselineSignature, localFrames.signatures[record.sampleIndex]);
    return Math.abs(record.yavg - baseline) <= threshold * 0.55
      && localDifference.meanAbsDiff <= threshold * 0.55
      && localDifference.changedAreaRatio <= 0.025;
  });
  const direction = (after?.yavg ?? records[end].yavg) >= baseline ? "brighten" : "darken";
  return {
    classification: returnRecord && (peakDistance >= threshold || localPeak >= LOCAL_BRIGHT_DARK_AREA_THRESHOLD)
      ? "transient_pulse"
      : "sustained_change",
    direction,
    yavgBefore: decimal(baseline),
    yavgAfter: decimal(after?.yavg ?? records[end].yavg),
    peakDistance: decimal(peakDistance),
    returnFrame: returnRecord?.frame ?? null,
    returnSec: returnRecord?.timeSec ?? null
  };
}

function findCandidates(records, threshold, localFrames) {
  const flagged = records.filter((record) => record.ydif >= threshold || isLocalSignal(record));
  const groups = [];
  for (const record of flagged) {
    const current = groups.at(-1);
    if (current && record.frame <= current.end.frame + 2) current.end = record;
    else groups.push({ start: record, end: record });
  }
  return groups.map((group) => {
    const start = records.findIndex((record) => record.frame === group.start.frame);
    const end = records.findIndex((record) => record.frame === group.end.frame);
    const groupRecords = records.slice(start, end + 1);
    const signals = [];
    if (groupRecords.some((record) => record.ydif >= threshold)) signals.push("global_luma_delta");
    if (groupRecords.some((record) => record.localChangedAreaRatio >= LOCAL_CHANGED_AREA_THRESHOLD)) signals.push("local_changed_area");
    if (groupRecords.some((record) => record.newBrightAreaRatio >= LOCAL_BRIGHT_DARK_AREA_THRESHOLD)) signals.push("new_bright_region");
    if (groupRecords.some((record) => record.newDarkAreaRatio >= LOCAL_BRIGHT_DARK_AREA_THRESHOLD)) signals.push("new_dark_region");
    const details = eventType(records, start, end, threshold, localFrames);
    return {
      startFrame: group.start.frame,
      endFrame: group.end.frame,
      startSec: group.start.timeSec,
      endSec: group.end.timeSec,
      signals,
      maxYdif: decimal(Math.max(...groupRecords.map((record) => record.ydif))),
      maxLocalChangedAreaRatio: decimal(Math.max(...groupRecords.map((record) => record.localChangedAreaRatio))),
      maxNewBrightAreaRatio: decimal(Math.max(...groupRecords.map((record) => record.newBrightAreaRatio))),
      maxNewDarkAreaRatio: decimal(Math.max(...groupRecords.map((record) => record.newDarkAreaRatio))),
      ...details,
      reviewAction: details.classification === "transient_pulse"
        ? "疑似加载帧、解码异常或无叙事意义的闪变：裁掉源帧，或在不透明承接层后再揭示稳定状态。"
        : "可能是有意的状态/场景改变：必须在镜头配方中写明原因、承接机制和中点帧；若不是有意改变，按瞬时闪变修复。"
    };
  });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  await stat(options.file);
  const probe = JSON.parse((await execFile("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=avg_frame_rate", "-of", "json", options.file], { maxBuffer: 1024 * 1024 * 8 })).stdout);
  const frames = await sampleGlobalSignalStats(options.file);
  if (!frames.length) throw new Error("未从 ffmpeg signalstats 读取到视频帧；请检查文件是否可解码。");
  const localFrames = await sampleLocalFrameChanges(options.file, frames.length);
  for (let index = 0; index < frames.length; index += 1) {
    frames[index].sampleIndex = index;
    Object.assign(frames[index], localFrames.values[Math.min(index, localFrames.values.length - 1)]);
  }
  const candidates = findCandidates(frames, options.threshold, localFrames);
  const transientCount = candidates.filter((candidate) => candidate.classification === "transient_pulse").length;
  const report = {
    schemaVersion: "1.2",
    generatedAt: new Date().toISOString(),
    input: {
      file: options.file,
      sha256: await hashFile(options.file),
      durationSec: decimal(probe.format?.duration || 0),
      averageFrameRate: probe.streams?.find((stream) => stream.avg_frame_rate)?.avg_frame_rate || null,
      sampledFrames: frames.length
    },
    threshold: {
      ydif: options.threshold,
      units: "8-bit luma average absolute frame difference",
      localSample: {
        width: LOCAL_SAMPLE_WIDTH,
        height: LOCAL_SAMPLE_HEIGHT,
        severePixelDelta: LOCAL_DELTA_THRESHOLD,
        changedAreaRatio: LOCAL_CHANGED_AREA_THRESHOLD,
        brightOrDarkAreaRatio: LOCAL_BRIGHT_DARK_AREA_THRESHOLD
      },
      pulseReturnWindowSec: PULSE_RETURN_WINDOW_SEC
    },
    candidates,
    status: transientCount ? "transient_pulse_found" : candidates.length ? "review_required" : "no_threshold_events_still_needs_human_review",
    reviewBoundary: "此扫描同时标记全屏亮度突变与缩小画面中的局部亮/暗块突变，不能把有意场景切换判为通过，也不能证明不存在低对比度闪烁、抖动、叠页或字幕时序问题。每个候选必须由人工结合全分辨率帧和镜头配方判定；未知或无叙事意义的瞬时脉冲不得进入候选成片。"
  };
  await atomicJson(options.output, report);
  console.log(JSON.stringify({ output: options.output, status: report.status, candidates: candidates.length, transientCount }, null, 2));
  if (options.assertNoTransient && transientCount) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.stack : String(error));
  process.exit(1);
});
