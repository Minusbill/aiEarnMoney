#!/usr/bin/env node
/** Local, non-publishing video QA. Writes inspectable evidence instead of a bare pass marker. */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const moduleDir = path.dirname(fileURLToPath(import.meta.url));

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node verify-video.mjs <视频文件> [--output qa.json] [--expected-duration 秒] [--expect-width px] [--expect-height px] [--reference-audio 旁白文件] [--reference-audio-offset-sec 秒] [--max-audio-offset-ms 毫秒] [--visual-flash-output scan.json]");
  process.exit(2);
}

function visualFlashOutputFor(qaOutput) {
  const parsed = path.parse(qaOutput);
  const name = parsed.name === "qa" ? "visual-flash-scan" : `${parsed.name}-visual-flash-scan`;
  return path.join(parsed.dir, `${name}.json`);
}

function parseArgs(argv) {
  const options = { file: null, output: null, visualFlashOutput: null, expectedDuration: null, width: null, height: null, referenceAudio: null, referenceAudioOffsetSec: 0, maxAudioOffsetMs: 20 };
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
    else if (arg === "--visual-flash-output") options.visualFlashOutput = next();
    else if (arg === "--expected-duration") options.expectedDuration = Number(next());
    else if (arg === "--expect-width") options.width = Number(next());
    else if (arg === "--expect-height") options.height = Number(next());
    else if (arg === "--reference-audio") options.referenceAudio = next();
    else if (arg === "--reference-audio-offset-sec") options.referenceAudioOffsetSec = Number(next());
    else if (arg === "--max-audio-offset-ms") options.maxAudioOffsetMs = Number(next());
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else if (arg.startsWith("--visual-flash-output=")) options.visualFlashOutput = arg.slice(22);
    else if (arg.startsWith("--expected-duration=")) options.expectedDuration = Number(arg.slice(20));
    else if (arg.startsWith("--expect-width=")) options.width = Number(arg.slice(15));
    else if (arg.startsWith("--expect-height=")) options.height = Number(arg.slice(16));
    else if (arg.startsWith("--reference-audio=")) options.referenceAudio = arg.slice(18);
    else if (arg.startsWith("--reference-audio-offset-sec=")) options.referenceAudioOffsetSec = Number(arg.slice(29));
    else if (arg.startsWith("--max-audio-offset-ms=")) options.maxAudioOffsetMs = Number(arg.slice(22));
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1) usage();
  for (const value of [options.expectedDuration, options.width, options.height, options.maxAudioOffsetMs]) {
    if (value != null && (!Number.isFinite(value) || value <= 0)) usage("期望时长和分辨率必须为正数");
  }
  if (!Number.isFinite(options.referenceAudioOffsetSec) || options.referenceAudioOffsetSec < 0) {
    usage("参考音频起始秒数必须为非负数");
  }
  options.file = path.resolve(positional[0]);
  options.output = path.resolve(options.output || path.join(path.dirname(options.file), "qa.json"));
  options.visualFlashOutput = path.resolve(options.visualFlashOutput || visualFlashOutputFor(options.output));
  options.referenceAudio = options.referenceAudio ? path.resolve(options.referenceAudio) : null;
  return options;
}

async function command(command, args) {
  return execFile(command, args, { maxBuffer: 1024 * 1024 * 16 });
}

async function hashFile(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function atomicJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temp, file);
}

function latestMatch(text, regex) {
  const matches = [...text.matchAll(regex)];
  return matches.length ? matches.at(-1)[1] : null;
}

async function extractFrames(file, durationSec, outputDirectory) {
  await mkdir(outputDirectory, { recursive: true });
  const points = [
    ["opening", Math.min(0.05, Math.max(0, durationSec - 0.01))],
    ["quarter", durationSec * 0.25],
    ["middle", durationSec * 0.5],
    // Leave enough decoding headroom for the terminal frame on H.264 MP4 files.
    ["ending", Math.max(0, durationSec - 0.25)]
  ];
  const files = [];
  for (const [id, second] of points) {
    const frame = path.join(outputDirectory, `${id}.png`);
    await command("ffmpeg", ["-y", "-ss", second.toFixed(3), "-i", file, "-frames:v", "1", "-vf", "scale=480:270:force_original_aspect_ratio=decrease,pad=480:270:(ow-iw)/2:(oh-ih)/2:black", frame]);
    files.push({ id, second: Number(second.toFixed(3)), file: frame });
  }
  const contactSheet = path.join(outputDirectory, "contact-sheet.png");
  const inputs = files.flatMap((frame) => ["-i", frame.file]);
  await command("ffmpeg", [
    "-y", ...inputs,
    "-filter_complex", "[0:v][1:v][2:v][3:v]hstack=inputs=4",
    "-frames:v", "1", contactSheet
  ]);
  return { files, contactSheet };
}

async function scanVisualFlashes(file, output) {
  const commandArgs = [path.join(moduleDir, "scan-visual-flashes.mjs"), file, "--output", output, "--assert-no-transient"];
  let commandError = null;
  try {
    await execFile(process.execPath, commandArgs, { maxBuffer: 1024 * 1024 * 8 });
  } catch (error) {
    commandError = error;
  }
  let report;
  try {
    report = JSON.parse(await readFile(output, "utf8"));
  } catch (error) {
    return {
      status: "fail",
      reportFile: output,
      detail: `扫描报告未生成或无法解析: ${String(error.message || error).slice(0, 300)}`
    };
  }
  const transientCount = (report.candidates || []).filter((candidate) => candidate.classification === "transient_pulse").length;
  const shaMatches = report.input?.sha256 === await hashFile(file);
  const passed = !commandError && shaMatches && report.status !== "transient_pulse_found" && transientCount === 0;
  return {
    status: passed ? "pass" : "fail",
    reportFile: output,
    reportSha256: await hashFile(output),
    sourceSha256: report.input?.sha256 || null,
    sourceShaMatches: shaMatches,
    scanStatus: report.status || "unknown",
    transientCount,
    sustainedChangeCount: (report.candidates || []).filter((candidate) => candidate.classification === "sustained_change").length,
    detail: passed
      ? `瞬时脉冲=0；需人工复核的持续变化=${(report.candidates || []).filter((candidate) => candidate.classification === "sustained_change").length}`
      : (commandError ? String(commandError.stderr || commandError.message).trim().slice(0, 300) : "报告 SHA 或瞬时脉冲状态不合格")
  };
}

const ALIGNMENT_SAMPLE_RATE = 48000;
const ALIGNMENT_SEARCH_MS = 120;
const ALIGNMENT_COARSE_STEP = 16;

async function decodeMonoPcm(file, output) {
  await command("ffmpeg", ["-y", "-v", "error", "-i", file, "-map", "0:a:0", "-ac", "1", "-ar", String(ALIGNMENT_SAMPLE_RATE), "-f", "f32le", output]);
  const raw = await readFile(output);
  if (raw.byteLength < ALIGNMENT_SAMPLE_RATE || raw.byteLength % 4 !== 0) {
    throw new Error(`无法解码出可用于对齐的音频: ${file}`);
  }
  return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
}

function normalizedCorrelation(reference, rendered, referenceStart, renderedStart, sampleCount, stride) {
  let dot = 0;
  let referencePower = 0;
  let renderedPower = 0;
  for (let index = 0; index < sampleCount; index += stride) {
    const a = reference[referenceStart + index];
    const b = rendered[renderedStart + index];
    dot += a * b;
    referencePower += a * a;
    renderedPower += b * b;
  }
  return dot / Math.sqrt(referencePower * renderedPower || 1);
}

function findAudioOffset(reference, rendered, startSec, windowSec, referenceAudioOffsetSec) {
  const referenceStart = Math.round(startSec * ALIGNMENT_SAMPLE_RATE);
  const renderedNominalStart = referenceStart + Math.round(referenceAudioOffsetSec * ALIGNMENT_SAMPLE_RATE);
  const windowSamples = Math.round(windowSec * ALIGNMENT_SAMPLE_RATE);
  const maxShiftSamples = Math.round((ALIGNMENT_SEARCH_MS / 1000) * ALIGNMENT_SAMPLE_RATE);
  let best = { offsetSamples: 0, correlation: -Infinity };
  for (let offsetSamples = -maxShiftSamples; offsetSamples <= maxShiftSamples; offsetSamples += ALIGNMENT_COARSE_STEP) {
    const renderedStart = renderedNominalStart + offsetSamples;
    if (renderedStart < 0 || renderedStart + windowSamples > rendered.length || referenceStart + windowSamples > reference.length) continue;
    const correlation = normalizedCorrelation(reference, rendered, referenceStart, renderedStart, windowSamples, ALIGNMENT_COARSE_STEP);
    if (correlation > best.correlation) best = { offsetSamples, correlation };
  }
  const refineStart = Math.max(-maxShiftSamples, best.offsetSamples - ALIGNMENT_COARSE_STEP);
  const refineEnd = Math.min(maxShiftSamples, best.offsetSamples + ALIGNMENT_COARSE_STEP);
  for (let offsetSamples = refineStart; offsetSamples <= refineEnd; offsetSamples += 1) {
    const renderedStart = renderedNominalStart + offsetSamples;
    if (renderedStart < 0 || renderedStart + windowSamples > rendered.length || referenceStart + windowSamples > reference.length) continue;
    const correlation = normalizedCorrelation(reference, rendered, referenceStart, renderedStart, windowSamples, 4);
    if (correlation > best.correlation) best = { offsetSamples, correlation };
  }
  if (!Number.isFinite(best.correlation)) throw new Error(`无法在 ${startSec.toFixed(3)} 秒处建立音轨对齐窗口`);
  return {
    startSec: Number(startSec.toFixed(3)),
    windowSec: Number(windowSec.toFixed(3)),
    offsetSamples: best.offsetSamples,
    // Positive means the rendered MP4 audio lags the source narration.
    offsetMs: Number((best.offsetSamples / ALIGNMENT_SAMPLE_RATE * 1000).toFixed(3)),
    correlation: Number(best.correlation.toFixed(6))
  };
}

async function verifyAudioSync(videoFile, referenceAudio, maxOffsetMs, referenceAudioOffsetSec) {
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "chunchunai-audio-sync-"));
  try {
    const reference = await decodeMonoPcm(referenceAudio, path.join(temporaryDirectory, "reference.f32"));
    const rendered = await decodeMonoPcm(videoFile, path.join(temporaryDirectory, "rendered.f32"));
    const placementSamples = Math.round(referenceAudioOffsetSec * ALIGNMENT_SAMPLE_RATE);
    const availableSamples = Math.min(reference.length, rendered.length - placementSamples);
    const availableSec = availableSamples / ALIGNMENT_SAMPLE_RATE;
    const windowSec = Math.min(4, Math.max(1, availableSec / 5));
    if (availableSec < windowSec * 2) throw new Error("音频太短，无法建立多个同步对齐窗口");
    const latestStart = availableSec - windowSec - (ALIGNMENT_SEARCH_MS / 1000);
    const candidates = [0.4, availableSec * 0.25, availableSec * 0.5, availableSec * 0.75, latestStart]
      .map((second) => Math.max(0, Math.min(latestStart, second)));
    const starts = [...new Set(candidates.map((second) => Number(second.toFixed(3))))];
    const windows = starts.map((startSec) => findAudioOffset(reference, rendered, startSec, windowSec, referenceAudioOffsetSec));
    const offsets = windows.map((window) => window.offsetMs);
    const maxAbsoluteOffsetMs = Math.max(...offsets.map((offset) => Math.abs(offset)));
    const offsetRangeMs = Math.max(...offsets) - Math.min(...offsets);
    return {
      status: maxAbsoluteOffsetMs <= maxOffsetMs ? "pass" : "fail",
      referenceAudio,
      referenceAudioSha256: await hashFile(referenceAudio),
      referenceAudioOffsetSec,
      sampleRate: ALIGNMENT_SAMPLE_RATE,
      toleranceMs: maxOffsetMs,
      maxAbsoluteOffsetMs: Number(maxAbsoluteOffsetMs.toFixed(3)),
      offsetRangeMs: Number(offsetRangeMs.toFixed(3)),
      windows
    };
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  let probe;
  let probeError = null;
  try {
    const result = await command("ffprobe", ["-v", "error", "-show_format", "-show_streams", "-of", "json", options.file]);
    probe = JSON.parse(result.stdout);
  } catch (error) {
    probeError = error;
  }
  const format = probe?.format || {};
  const streams = probe?.streams || [];
  const video = streams.find((stream) => stream.codec_type === "video");
  const audio = streams.find((stream) => stream.codec_type === "audio");
  const durationSec = Number(format.duration);
  const checks = [];
  checks.push({
    id: "container",
    status: format.format_name?.includes("mp4") || format.format_name?.includes("mov") ? "pass" : "fail",
    detail: format.format_name || probeError?.message || "未识别容器"
  });
  checks.push({
    id: "video",
    status: video && Number(video.width) > 0 && Number(video.height) > 0 ? "pass" : "fail",
    detail: video ? `${video.codec_name} ${video.width}x${video.height}` : "无视频流"
  });
  checks.push({
    id: "audio",
    status: audio && Number.isFinite(durationSec) && durationSec > 0 ? "pass" : "fail",
    detail: audio ? `${audio.codec_name || "audio"} ${audio.sample_rate || ""}`.trim() : "无音频流"
  });
  try {
    await command("ffmpeg", ["-v", "error", "-i", options.file, "-map", "0", "-f", "null", "-"]);
    checks.push({ id: "fullDecode", status: "pass", detail: "ffmpeg 完整解码无错误" });
  } catch (error) {
    checks.push({ id: "fullDecode", status: "fail", detail: String(error.stderr || error.message).slice(0, 600) });
  }
  if (options.expectedDuration != null) {
    const drift = Math.abs(durationSec - options.expectedDuration);
    checks.push({
      id: "duration",
      status: Number.isFinite(durationSec) && drift <= 0.2 ? "pass" : "fail",
      detail: `actual=${durationSec.toFixed(3)}s expected=${options.expectedDuration.toFixed(3)}s drift=${drift.toFixed(3)}s`
    });
  }
  if (options.width != null || options.height != null) {
    const sizeMatches = (!options.width || video?.width === options.width) && (!options.height || video?.height === options.height);
    checks.push({
      id: "dimensions",
      status: sizeMatches ? "pass" : "fail",
      detail: `actual=${video?.width || "?"}x${video?.height || "?"} expected=${options.width || "*"}x${options.height || "*"}`
    });
  }
  let loudness = { status: "unavailable", integratedLufs: null, truePeakDb: null };
  try {
    const result = await command("ffmpeg", ["-v", "info", "-i", options.file, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]);
    const output = `${result.stdout}\n${result.stderr}`;
    loudness = {
      status: "measured",
      integratedLufs: Number(latestMatch(output, /I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)),
      truePeakDb: Number(latestMatch(output, /Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g))
    };
  } catch {
    // Loudness is assistive evidence only. A decode-capable video remains inspectable.
  }
  let audioSync = { status: "not_requested" };
  if (options.referenceAudio) {
    try {
      audioSync = await verifyAudioSync(options.file, options.referenceAudio, options.maxAudioOffsetMs, options.referenceAudioOffsetSec);
      checks.push({
        id: "audioSync",
        status: audioSync.status,
        detail: `placement=${audioSync.referenceAudioOffsetSec.toFixed(3)}s maxOffset=${audioSync.maxAbsoluteOffsetMs.toFixed(3)}ms tolerance=${audioSync.toleranceMs.toFixed(3)}ms range=${audioSync.offsetRangeMs.toFixed(3)}ms`
      });
    } catch (error) {
      audioSync = { status: "fail", referenceAudio: options.referenceAudio, error: String(error.message || error) };
      checks.push({ id: "audioSync", status: "fail", detail: audioSync.error });
    }
  }
  const visualFlashScan = await scanVisualFlashes(options.file, options.visualFlashOutput);
  checks.push({
    id: "visualFlashScan",
    status: visualFlashScan.status,
    detail: visualFlashScan.detail
  });
  let frames = null;
  if (Number.isFinite(durationSec) && durationSec > 0 && video) {
    try {
      frames = await extractFrames(options.file, durationSec, path.join(path.dirname(options.output), "qa-frames"));
    } catch (error) {
      checks.push({ id: "frames", status: "warn", detail: `抽帧失败: ${String(error.message).slice(0, 300)}` });
    }
  }
  const failed = checks.filter((check) => check.status === "fail");
  const evidence = {
    schemaVersion: "1.1",
    verifier: "verify-video.mjs",
    verifiedAt: new Date().toISOString(),
    sourceFile: options.file,
    sourceSha256: await hashFile(options.file),
    passed: failed.length === 0,
    durationSec,
    streams: {
      video: video ? { codec: video.codec_name, width: video.width, height: video.height, frameRate: video.avg_frame_rate } : null,
      audio: audio ? { codec: audio.codec_name, sampleRate: audio.sample_rate, channels: audio.channels } : null
    },
    loudness,
    audioSync,
    visualFlashScan,
    checks,
    frames: frames ? {
      contactSheet: frames.contactSheet,
      samples: frames.files
    } : null
  };
  await atomicJson(options.output, evidence);
  console.log(JSON.stringify({ output: options.output, passed: evidence.passed, durationSec, sha256: evidence.sourceSha256 }, null, 2));
  if (!evidence.passed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
