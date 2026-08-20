#!/usr/bin/env node
/** Creates an inspectable linear-gain narration candidate without mutating its input. */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node normalize-narration-loudness.mjs <输入音频> --output <候选.wav> [--manifest <审计.json>] [--target-lufs -16.2] [--max-peak-db -1]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = { input: null, output: null, manifest: null, targetLufs: -16.2, maxPeakDb: -1 };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (value == null) usage(`${arg} 缺少值`);
      index += 1;
      return value;
    };
    if (arg === "--output") options.output = next();
    else if (arg === "--manifest") options.manifest = next();
    else if (arg === "--target-lufs") options.targetLufs = Number(next());
    else if (arg === "--max-peak-db") options.maxPeakDb = Number(next());
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else if (arg.startsWith("--manifest=")) options.manifest = arg.slice(11);
    else if (arg.startsWith("--target-lufs=")) options.targetLufs = Number(arg.slice(14));
    else if (arg.startsWith("--max-peak-db=")) options.maxPeakDb = Number(arg.slice(14));
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1 || !options.output) usage();
  for (const value of [options.targetLufs, options.maxPeakDb]) {
    if (!Number.isFinite(value)) usage("响度与峰值目标必须是数值");
  }
  options.input = path.resolve(positional[0]);
  options.output = path.resolve(options.output);
  options.manifest = path.resolve(options.manifest || `${options.output}.json`);
  if (path.extname(options.output).toLowerCase() !== ".wav") usage("候选必须输出为 WAV，避免在听感比较前引入有损二次编码");
  if (options.output === options.input) usage("候选输出不能覆盖输入音频");
  return options;
}

async function command(commandName, args) {
  return execFile(commandName, args, { maxBuffer: 1024 * 1024 * 16 });
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

function latestMatch(text, pattern) {
  const matches = [...text.matchAll(pattern)];
  return matches.length ? Number(matches.at(-1)[1]) : NaN;
}

async function probeDuration(file) {
  const { stdout } = await command("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file
  ]);
  const durationSec = Number(stdout.trim());
  if (!Number.isFinite(durationSec) || durationSec <= 0) throw new Error(`无法读取音频时长: ${file}`);
  return durationSec;
}

export async function measureLoudness(file) {
  const { stdout, stderr } = await command("ffmpeg", [
    "-v", "info", "-nostats", "-i", file, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"
  ]);
  const output = `${stdout}\n${stderr}`;
  const integratedLufs = latestMatch(output, /I:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g);
  const truePeakDb = latestMatch(output, /Peak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g);
  if (!Number.isFinite(integratedLufs) || !Number.isFinite(truePeakDb)) {
    throw new Error(`无法测得响度或真峰: ${file}`);
  }
  return { integratedLufs, truePeakDb };
}

export function planLinearGain({ sourceLufs, sourcePeakDb, targetLufs, maxPeakDb }) {
  for (const value of [sourceLufs, sourcePeakDb, targetLufs, maxPeakDb]) {
    if (!Number.isFinite(value)) throw new Error("响度计算参数必须是有限数值");
  }
  const requestedGainDb = targetLufs - sourceLufs;
  const peakLimitedGainDb = maxPeakDb - sourcePeakDb;
  const gainDb = Math.min(requestedGainDb, peakLimitedGainDb);
  return {
    requestedGainDb: Number(requestedGainDb.toFixed(3)),
    peakLimitedGainDb: Number(peakLimitedGainDb.toFixed(3)),
    gainDb: Number(gainDb.toFixed(3)),
    targetReachable: requestedGainDb <= peakLimitedGainDb
  };
}

async function writeJsonAtomic(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const sourceLoudness = await measureLoudness(options.input);
  const plan = planLinearGain({
    sourceLufs: sourceLoudness.integratedLufs,
    sourcePeakDb: sourceLoudness.truePeakDb,
    targetLufs: options.targetLufs,
    maxPeakDb: options.maxPeakDb
  });
  await mkdir(path.dirname(options.output), { recursive: true });
  const temporaryOutput = `${options.output}.${process.pid}.${Date.now()}.tmp.wav`;
  try {
    await command("ffmpeg", [
      "-hide_banner", "-y", "-i", options.input,
      "-af", `volume=${plan.gainDb.toFixed(3)}dB`,
      "-c:a", "pcm_s16le", temporaryOutput
    ]);
    await rename(temporaryOutput, options.output);
  } finally {
    await rm(temporaryOutput, { force: true });
  }
  const outputLoudness = await measureLoudness(options.output);
  const sourceDurationSec = await probeDuration(options.input);
  const outputDurationSec = await probeDuration(options.output);
  const durationDriftSec = Number((outputDurationSec - sourceDurationSec).toFixed(6));
  if (Math.abs(durationDriftSec) > 0.002) throw new Error(`线性增益候选时长漂移过大: ${durationDriftSec}s`);
  if (outputLoudness.truePeakDb > options.maxPeakDb + 0.05) {
    throw new Error(`候选真峰超出限制: ${outputLoudness.truePeakDb} dBFS > ${options.maxPeakDb} dBFS`);
  }
  const manifest = {
    schemaVersion: "1.0",
    kind: "linear_loudness_candidate",
    source: {
      file: options.input,
      sha256: await sha256(options.input),
      durationSec: sourceDurationSec,
      loudness: sourceLoudness
    },
    transformation: {
      kind: "linear_gain_only",
      filter: `volume=${plan.gainDb.toFixed(3)}dB`,
      requestedTargetLufs: options.targetLufs,
      maxPeakDb: options.maxPeakDb,
      ...plan,
      excludes: ["tts_regeneration", "speed_change", "pitch_change", "compression", "limiting", "reverb", "bgm"]
    },
    output: {
      file: options.output,
      sha256: await sha256(options.output),
      durationSec: outputDurationSec,
      durationDriftSec,
      loudness: outputLoudness,
      codec: "pcm_s16le",
      humanListening: "pending"
    }
  };
  await writeJsonAtomic(options.manifest, manifest);
  console.log(JSON.stringify({ output: options.output, manifest: options.manifest, ...manifest.transformation, outputLoudness }, null, 2));
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
