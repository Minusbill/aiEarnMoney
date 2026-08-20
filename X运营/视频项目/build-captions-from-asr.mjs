#!/usr/bin/env node
/**
 * Builds single-line viewer captions from the reviewed narration.
 * ASR contributes only time distribution; it never contributes displayed text.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node build-captions-from-asr.mjs <视频目录> --asr production-docs/alignment/timing.json [--source production-docs/narration.txt] [--output production-docs/captions.json] [--max-chars 26]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = {
    project: null,
    source: "production-docs/narration.txt",
    output: "production-docs/captions.json",
    asr: null,
    maxChars: 26
  };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    const next = () => {
      const result = argv[index + 1];
      if (result == null) usage(`${value} 缺少值`);
      index += 1;
      return result;
    };
    if (value === "--source") options.source = next();
    else if (value === "--output") options.output = next();
    else if (value === "--asr") options.asr = next();
    else if (value === "--max-chars") options.maxChars = Number(next());
    else if (value.startsWith("--source=")) options.source = value.slice(9);
    else if (value.startsWith("--output=")) options.output = value.slice(9);
    else if (value.startsWith("--asr=")) options.asr = value.slice(6);
    else if (value.startsWith("--max-chars=")) options.maxChars = Number(value.slice(12));
    else if (value.startsWith("--")) usage(`未知参数: ${value}`);
    else positional.push(value);
  }
  if (positional.length !== 1 || !options.asr) usage();
  if (!Number.isInteger(options.maxChars) || options.maxChars < 12 || options.maxChars > 48) {
    usage("--max-chars 必须是 12–48 的整数");
  }
  options.project = path.resolve(positional[0]);
  return options;
}

function inside(root, relative, label) {
  if (path.isAbsolute(relative)) throw new Error(`${label} 必须是项目内相对路径`);
  const resolved = path.resolve(root, relative);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) throw new Error(`${label} 越出视频目录`);
  return resolved;
}

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function compact(value) {
  return String(value || "").replace(/\s+/gu, "");
}

function isStructuralMarker(line) {
  return /^---+\s*$/u.test(line);
}

function breakLine(line, sourceStart, maxChars) {
  const chunks = [];
  let cursor = 0;
  while (cursor < line.length) {
    const remaining = line.slice(cursor);
    if (remaining.length <= maxChars) {
      chunks.push({ text: remaining, start: sourceStart + cursor, end: sourceStart + line.length });
      break;
    }
    let boundary = -1;
    for (let index = Math.min(cursor + maxChars, line.length) - 1; index > cursor; index -= 1) {
      if (/[，。！？；：、]/u.test(line[index])) {
        boundary = index + 1;
        break;
      }
    }
    // A space can protect an English word from being cut, but must not win over
    // an earlier Chinese punctuation boundary just because it is closer to the limit.
    if (boundary <= cursor) {
      for (let index = Math.min(cursor + maxChars, line.length) - 1; index > cursor; index -= 1) {
        if (/\s/u.test(line[index])) {
          boundary = index + 1;
          break;
        }
      }
    }
    if (boundary <= cursor) {
      throw new Error(`字幕行缺少安全断点，无法保持单行：${line.slice(cursor, cursor + maxChars + 8)}`);
    }
    chunks.push({ text: line.slice(cursor, boundary), start: sourceStart + cursor, end: sourceStart + boundary });
    cursor = boundary;
  }
  return chunks;
}

function sourceChunks(source, maxChars) {
  const result = [];
  let offset = 0;
  for (const part of source.split(/(\n)/u)) {
    if (part === "\n") {
      offset += 1;
      continue;
    }
    if (!part.trim() || isStructuralMarker(part.trim())) {
      offset += part.length;
      continue;
    }
    const leading = (part.match(/^\s*/u) || [""])[0].length;
    const trailing = (part.match(/\s*$/u) || [""])[0].length;
    const text = part.slice(leading, trailing ? -trailing : undefined);
    result.push(...breakLine(text, offset + leading, maxChars));
    offset += part.length;
  }
  if (!result.length) throw new Error("审核旁白没有可显示的口述文本");
  return result;
}

function timingEntries(asr) {
  const entries = Array.isArray(asr?.transcription) ? asr.transcription : [];
  const output = entries.map((entry) => ({
    startSec: Number(entry?.offsets?.from) / 1000,
    endSec: Number(entry?.offsets?.to) / 1000,
    units: compact(entry?.text).length
  })).filter((entry) => Number.isFinite(entry.startSec)
    && Number.isFinite(entry.endSec) && entry.endSec > entry.startSec && entry.units > 0);
  if (!output.length) throw new Error("ASR 时间证据没有可用的 transcription offsets");
  let cursor = 0;
  return output.map((entry) => {
    const startUnit = cursor;
    cursor += entry.units;
    return { ...entry, startUnit, endUnit: cursor };
  });
}

function timeAt(entries, unit) {
  const total = entries.at(-1).endUnit;
  const target = Math.max(0, Math.min(total, unit));
  const entry = entries.find((candidate) => target <= candidate.endUnit) || entries.at(-1);
  const fraction = entry.units ? (target - entry.startUnit) / entry.units : 0;
  return entry.startSec + (entry.endSec - entry.startSec) * Math.max(0, Math.min(1, fraction));
}

async function writeJsonAtomic(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

const options = parseArgs(process.argv.slice(2));
const sourceFile = inside(options.project, options.source, "--source");
const asrFile = inside(options.project, options.asr, "--asr");
const outputFile = inside(options.project, options.output, "--output");

try {
  const [source, asrRaw] = await Promise.all([readFile(sourceFile, "utf8"), readFile(asrFile, "utf8")]);
  const chunks = sourceChunks(source, options.maxChars);
  const entries = timingEntries(JSON.parse(asrRaw));
  const sourceUnits = chunks.reduce((sum, chunk) => sum + compact(chunk.text).length, 0);
  const timingUnits = entries.at(-1).endUnit;
  let sourceCursor = 0;
  let previousEnd = 0;
  const segments = chunks.map((chunk, index) => {
    const units = compact(chunk.text).length;
    const startSec = Math.max(previousEnd, timeAt(entries, sourceCursor / sourceUnits * timingUnits));
    const endSec = index === chunks.length - 1
      ? entries.at(-1).endSec
      : Math.max(startSec + 0.05, timeAt(entries, (sourceCursor + units) / sourceUnits * timingUnits));
    sourceCursor += units;
    previousEnd = endSec;
    return {
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      text: chunk.text,
      sourceTextStart: chunk.start,
      sourceTextEnd: chunk.end
    };
  });
  await writeJsonAtomic(outputFile, {
    schemaVersion: "1.0",
    contract: "caption-source-proof@1",
    generatedBy: "build-captions-from-asr.mjs",
    timingMethod: "ASR timing_only: ASR 文本只按字符密度分配句群时间，所有显示文字逐字来自审核旁白。",
    authoritativeText: options.source,
    authoritativeTextSha256: sha256(source),
    asrTimingFile: options.asr,
    asrTimingSha256: sha256(asrRaw),
    maxChars: options.maxChars,
    segments
  });
  console.log(`PASS: ${path.relative(options.project, outputFile)} (${segments.length} 个单行字幕段)`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
