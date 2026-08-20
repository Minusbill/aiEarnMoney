#!/usr/bin/env node
/**
 * Produces level-matched, blind-listening TTS audition assets without touching
 * the project's approved narration track or any provider credentials.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, mkdir, readFile, readdir, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const TARGET_LUFS = -16;
const TARGET_TRUE_PEAK = -1.5;

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node preflight-voice-auditions.mjs <视频目录> [--index 项目内相对路径] [--output 项目内相对目录] [--force]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = {
    project: null,
    index: "audio/auditions/index.json",
    output: "audio/auditions/listener-package",
    force: false
  };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (value == null) usage(`${arg} 缺少值`);
      index += 1;
      return value;
    };
    if (arg === "--index") options.index = next();
    else if (arg === "--output") options.output = next();
    else if (arg === "--force") options.force = true;
    else if (arg.startsWith("--index=")) options.index = arg.slice(8);
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1) usage();
  options.project = path.resolve(positional[0]);
  return options;
}

function resolveInside(projectRoot, relative, name) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) {
    throw new Error(`${name} 必须是视频目录内的相对路径`);
  }
  const resolved = path.resolve(projectRoot, relative);
  if (resolved !== projectRoot && !resolved.startsWith(`${projectRoot}${path.sep}`)) {
    throw new Error(`${name} 越出视频目录`);
  }
  return resolved;
}

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

async function ensureEmptyDirectory(directory, force) {
  if (!(await exists(directory))) {
    await mkdir(directory, { recursive: true });
    return;
  }
  const entries = await readdir(directory);
  if (entries.length && !force) {
    throw new Error(`输出目录非空: ${directory}；如确认重做请显式传 --force`);
  }
  await mkdir(directory, { recursive: true });
}

async function hash(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function writeJsonAtomic(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function command(name, args) {
  return execFile(name, args, { maxBuffer: 1024 * 1024 * 16 });
}

function latestMatch(text, regex) {
  const matches = [...text.matchAll(regex)];
  return matches.length ? matches.at(-1)[1] : null;
}

async function probeAudio(file) {
  const result = await command("ffprobe", [
    "-v", "error", "-show_entries", "format=duration:stream=codec_name,codec_type,sample_rate,channels", "-of", "json", file
  ]);
  const parsed = JSON.parse(result.stdout);
  const audio = (parsed.streams || []).find((stream) => stream.codec_type === "audio");
  const durationSec = Number(parsed.format?.duration);
  if (!audio || !Number.isFinite(durationSec) || durationSec <= 0) {
    throw new Error("ffprobe 未识别可用音频流");
  }
  return {
    durationSec: Number(durationSec.toFixed(3)),
    codec: audio.codec_name || "",
    sampleRate: Number(audio.sample_rate) || null,
    channels: Number(audio.channels) || null
  };
}

async function fullDecode(file) {
  try {
    await command("ffmpeg", ["-v", "error", "-i", file, "-map", "0:a:0", "-f", "null", "-"]);
    return { status: "pass", detail: "ffmpeg 完整解码无错误" };
  } catch (error) {
    return {
      status: "fail",
      detail: String(error.stderr || error.message).replace(/\s+/g, " ").slice(0, 500)
    };
  }
}

async function measureLoudness(file) {
  try {
    const result = await command("ffmpeg", ["-v", "info", "-i", file, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"]);
    const output = `${result.stdout}\n${result.stderr}`;
    const integrated = Number(latestMatch(output, /I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g));
    const truePeak = Number(latestMatch(output, /Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g));
    return {
      status: Number.isFinite(integrated) && Number.isFinite(truePeak) ? "measured" : "unavailable",
      integratedLufs: Number.isFinite(integrated) ? integrated : null,
      truePeakDb: Number.isFinite(truePeak) ? truePeak : null
    };
  } catch {
    return { status: "unavailable", integratedLufs: null, truePeakDb: null };
  }
}

function silenceSegments(output, durationSec) {
  const starts = [...output.matchAll(/silence_start:\s*([\d.]+)/g)].map((match) => Number(match[1]));
  const ends = [...output.matchAll(/silence_end:\s*([\d.]+)/g)].map((match) => Number(match[1]));
  const segments = [];
  for (let index = 0; index < starts.length; index += 1) {
    const start = starts[index];
    const end = ends[index] ?? durationSec;
    if (Number.isFinite(start) && Number.isFinite(end) && end >= start) {
      segments.push({ startSec: Number(start.toFixed(3)), endSec: Number(end.toFixed(3)), durationSec: Number((end - start).toFixed(3)) });
    }
  }
  return segments;
}

async function measureSilence(file, durationSec) {
  try {
    const result = await command("ffmpeg", ["-v", "info", "-i", file, "-af", "silencedetect=n=-50dB:d=0.25", "-f", "null", "-"]);
    const segments = silenceSegments(`${result.stdout}\n${result.stderr}`, durationSec);
    const opening = segments.find((segment) => segment.startSec <= 0.01) || null;
    const trailing = [...segments].reverse().find((segment) => Math.abs(segment.endSec - durationSec) <= 0.08) || null;
    return {
      status: "measured",
      openingSec: opening?.durationSec ?? 0,
      trailingSec: trailing?.durationSec ?? 0,
      longestInternalSec: Number(Math.max(0, ...segments
        .filter((segment) => segment !== opening && segment !== trailing)
        .map((segment) => segment.durationSec)).toFixed(3)),
      segments
    };
  } catch {
    return { status: "unavailable", openingSec: null, trailingSec: null, longestInternalSec: null, segments: [] };
  }
}

function warningsFrom(technical) {
  const warnings = [];
  if (technical.loudness.status === "measured" && technical.loudness.truePeakDb > -0.1) {
    warnings.push("源音频接近削波；请以监听版判断，不要把响度当作人声表现。");
  }
  if (technical.silence.status === "measured" && technical.silence.openingSec > 1.2) {
    warnings.push("开头静音超过 1.2 秒，可能影响开场节奏。");
  }
  if (technical.silence.status === "measured" && technical.silence.longestInternalSec > 1.5) {
    warnings.push("存在超过 1.5 秒的内部静音，需人工确认是否为不自然停顿。");
  }
  return warnings;
}

async function renderListeningCopy(source, output) {
  await command("ffmpeg", [
    "-y", "-i", source,
    "-map", "0:a:0",
    "-af", `loudnorm=I=${TARGET_LUFS}:LRA=11:TP=${TARGET_TRUE_PEAK}`,
    "-ar", "24000", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k", output
  ]);
}

function formatTimecode(seconds) {
  const wholeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const secondsPart = wholeSeconds % 60;
  const pad = (value) => String(value).padStart(2, "0");
  return hours > 0 ? `${pad(hours)}:${pad(minutes)}:${pad(secondsPart)}` : `${pad(minutes)}:${pad(secondsPart)}`;
}

function listenerChecks(durationSec) {
  const split = (fraction) => Number((durationSec * fraction).toFixed(3));
  return {
    opening: { timecode: "00:00", status: "pending", note: "问句是否自然起势；首句是否赶、平或像念稿。" },
    middle: { timecode: formatTimecode(split(0.48)), status: "pending", note: "信息密度变高时，重音和停顿是否仍像在讲解。" },
    ending: { timecode: formatTimecode(split(0.82)), status: "pending", note: "收束是否自然落下；不要为赶时长吞字。" }
  };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const indexPath = resolveInside(options.project, options.index, "试听索引");
  const outputDirectory = resolveInside(options.project, options.output, "输出目录");
  const index = JSON.parse(await readFile(indexPath, "utf8"));
  if (String(index.status || "").startsWith("invalid_")) {
    throw new Error(`试听索引已作废: ${String(index.invalidReason || index.status)}`);
  }
  if (!Array.isArray(index.takes) || index.takes.length < 2 || index.takes.length > 5) {
    throw new Error("试听索引必须包含 2–5 条候选");
  }
  const labels = new Set();
  const rawAudioShas = new Map();
  for (const take of index.takes) {
    if (!take?.id || !take?.label || !take?.audioFile || !take?.sha256) {
      throw new Error("试听索引中的候选必须包含 id、label、audioFile 和 sha256");
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/.test(String(take.label))) {
      throw new Error(`试听标签只能使用字母、数字、_ 或 -: ${take.label}`);
    }
    if (labels.has(take.label)) throw new Error(`试听标签重复: ${take.label}`);
    labels.add(take.label);
    const sha = String(take.sha256).trim();
    if (rawAudioShas.has(sha)) {
      throw new Error(`候选 ${rawAudioShas.get(sha)} 与 ${take.label} 的原始音频 SHA 相同，不能生成伪盲听包`);
    }
    rawAudioShas.set(sha, take.label);
  }
  await ensureEmptyDirectory(outputDirectory, options.force);
  const outputRelative = path.relative(options.project, outputDirectory).split(path.sep).join("/");

  const candidates = [];
  for (const take of index.takes) {
    const source = resolveInside(options.project, take.audioFile, `候选 ${take.label} 音频`);
    const actualSha = await hash(source);
    if (actualSha !== take.sha256) throw new Error(`候选 ${take.label} 的 SHA 与试听索引不一致，拒绝生成评审包`);
    const raw = await probeAudio(source);
    const decode = await fullDecode(source);
    if (decode.status !== "pass") throw new Error(`候选 ${take.label} 无法完整解码`);

    const listenerRelative = path.posix.join(outputRelative, `${take.label}.mp3`);
    const listenerFile = resolveInside(options.project, listenerRelative, `候选 ${take.label} 监听音频`);
    await renderListeningCopy(source, listenerFile);
    const listener = await probeAudio(listenerFile);
    const listenerDecode = await fullDecode(listenerFile);
    if (listenerDecode.status !== "pass") throw new Error(`候选 ${take.label} 的监听版无法完整解码`);
    const technical = {
      raw: {
        ...raw,
        sha256: actualSha,
        loudness: await measureLoudness(source),
        silence: await measureSilence(source, raw.durationSec)
      },
      listener: {
        ...listener,
        sha256: await hash(listenerFile),
        loudness: await measureLoudness(listenerFile),
        silence: await measureSilence(listenerFile, listener.durationSec)
      },
      fullDecode: { raw: decode, listener: listenerDecode }
    };
    candidates.push({
      id: String(take.id),
      label: String(take.label),
      sourceTake: {
        voice: String(take.voice || ""),
        speedRatio: Number(take.speedRatio),
        performance: take.performance && typeof take.performance === "object" ? take.performance : {},
        request: take.request && typeof take.request === "object" ? take.request : {},
        rawAudioFile: take.audioFile,
        rawAudioSha256: actualSha
      },
      listenerAudioFile: listenerRelative,
      technical,
      warnings: warningsFrom(technical.raw),
      listenerReview: {
        decision: "pending",
        overallNote: "",
        samples: listenerChecks(listener.durationSec)
      }
    });
  }

  const review = {
    schemaVersion: "1.0",
    purpose: "Level-matched blind-listening selection. Technical measurements do not prove a human-like voice.",
    generatedAt: new Date().toISOString(),
    sourceIndex: options.index,
    sourceIndexSha256: await hash(indexPath),
    sourceTextSha256: String(index.sourceTextSha256 || ""),
    listenerNormalization: { targetIntegratedLufs: TARGET_LUFS, targetTruePeakDb: TARGET_TRUE_PEAK, codec: "mp3", sampleRate: 24000 },
    status: "pending_human_listening",
    reviewer: "",
    reviewedAt: "",
    selection: { selectedLabel: "", note: "请先听完整候选，再填写；未明确同意不得生成正式单轨。" },
    criteria: [
      "语气像在解释，而非逐字朗读。",
      "首句起势自然，中段有重音层次，结尾能平稳收束。",
      "不以更快、更响或更甜替代清晰、自然和稳定。"
    ],
    candidates
  };
  const reviewPath = path.join(outputDirectory, "listener-review.json");
  await writeJsonAtomic(reviewPath, review);
  console.log(JSON.stringify({
    output: path.relative(options.project, reviewPath),
    status: review.status,
    candidates: candidates.map((candidate) => ({ label: candidate.label, audioFile: candidate.listenerAudioFile, durationSec: candidate.technical.listener.durationSec }))
  }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
