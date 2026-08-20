#!/usr/bin/env node
/**
 * Generates one approved narration take through the existing private Volcengine runtime.
 * Credentials stay in that runtime; this script never accepts, serializes or prints them.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { syncNarration } from "./narration-from-script.mjs";

const execFile = promisify(execFileCallback);
const DEFAULT_SERVICE_ROOT = "/Users/bill/mygit/memesearch";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node generate-narration.mjs <视频目录> [--input 相对路径] [--output 相对路径] [--manifest 相对路径] [--voice ID] [--speed 数值] [--force]");
  process.exit(2);
}

function parseArgs(argv) {
  const options = { project: null, input: "production-docs/narration.txt", output: "audio/narration.mp3", manifest: "production-docs/narration.json", voice: null, speed: null, force: false };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = () => {
      const value = argv[index + 1];
      if (value == null) usage(`${arg} 缺少值`);
      index += 1;
      return value;
    };
    if (arg === "--input") options.input = next();
    else if (arg === "--output") options.output = next();
    else if (arg === "--manifest") options.manifest = next();
    else if (arg === "--voice") options.voice = next();
    else if (arg === "--speed") options.speed = Number(next());
    else if (arg === "--force") options.force = true;
    else if (arg.startsWith("--input=")) options.input = arg.slice(8);
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else if (arg.startsWith("--manifest=")) options.manifest = arg.slice(11);
    else if (arg.startsWith("--voice=")) options.voice = arg.slice(8);
    else if (arg.startsWith("--speed=")) options.speed = Number(arg.slice(8));
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1) usage();
  if (options.speed != null && !Number.isFinite(options.speed)) usage("--speed 必须是数值");
  options.project = path.resolve(positional[0]);
  return options;
}

function resolveInside(projectRoot, relative) {
  if (path.isAbsolute(relative)) throw new Error("输入/输出必须是视频目录内的相对路径");
  const resolved = path.resolve(projectRoot, relative);
  if (resolved !== projectRoot && !resolved.startsWith(`${projectRoot}${path.sep}`)) throw new Error("路径越出视频目录");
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

async function hash(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function writeJsonAtomic(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temp, file);
}

async function audioDetails(file) {
  const { stdout } = await execFile("ffprobe", [
    "-v", "error", "-show_entries", "format=duration:stream=codec_name,codec_type,sample_rate", "-of", "json", file
  ]);
  const parsed = JSON.parse(stdout);
  return {
    durationSec: Number(parsed.format?.duration),
    codec: (parsed.streams || []).find((stream) => stream.codec_type === "audio")?.codec_name || ""
  };
}

export function normalizeNarrationText(raw) {
  return raw
    .replace(/<!--.*?-->/gs, "")
    .replace(/^---+\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function splitNarrationText(text, maxChars) {
  const source = String(text || "");
  const limit = Math.floor(Number(maxChars));
  if (!Number.isFinite(limit) || limit < 80) throw new Error("TTS 单段上限必须至少为 80 个字符");
  if (source.length <= limit) return [source];

  const segments = [];
  let start = 0;
  const preferredMinimum = Math.min(
    Math.max(32, Math.floor(limit * 0.45)),
    Math.max(1, limit - 1)
  );
  const naturalBreak = /[。！？；;!?\n]/u;
  while (start < source.length) {
    let end = Math.min(start + limit, source.length);
    if (end < source.length) {
      let breakAt = -1;
      for (let index = end - 1; index >= start + preferredMinimum; index -= 1) {
        if (naturalBreak.test(source[index])) {
          breakAt = index + 1;
          break;
        }
      }
      if (breakAt > start) end = breakAt;
    }
    if (end <= start) throw new Error("无法在 TTS 单段上限内推进文本");
    segments.push(source.slice(start, end));
    start = end;
  }
  if (segments.join("") !== source || segments.some((segment) => !segment.length || segment.length > limit)) {
    throw new Error("TTS 文本分段未能无损保留原稿");
  }
  return segments;
}

function sha256Text(value) {
  return createHash("sha256").update(String(value || "")).digest("hex");
}

function boundarySilenceSec(sourceWhitespace) {
  const newlineCount = (String(sourceWhitespace || "").match(/\n/g) || []).length;
  // A provider request ends a spoken sentence on its own. This short bridge only
  // prevents a new request from colliding with that ending; paragraph breaks get
  // a longer, deliberate beat.
  if (newlineCount >= 2) return 0.42;
  if (newlineCount === 1) return 0.28;
  return 0.16;
}

export function planNarrationSegments(text, maxChars) {
  const source = String(text || "");
  const rawParts = splitNarrationText(source, maxChars);
  const segments = rawParts.map((rawPart, index) => {
    const leadingWhitespace = (rawPart.match(/^\s+/u) || [""])[0];
    const trailingWhitespace = (rawPart.match(/\s+$/u) || [""])[0];
    const requestText = rawPart.trim();
    if (!requestText) throw new Error(`TTS 第 ${index + 1} 段在清理边界后为空`);
    return {
      index: index + 1,
      sourceSegment: rawPart,
      leadingWhitespace,
      trailingWhitespace,
      requestText,
      boundaryAfter: null
    };
  });
  if (segments[0].leadingWhitespace || segments.at(-1).trailingWhitespace) {
    throw new Error("规范化旁白不应以空白开头或结尾");
  }
  for (let index = 0; index < segments.length - 1; index += 1) {
    const sourceWhitespace = `${segments[index].trailingWhitespace}${segments[index + 1].leadingWhitespace}`;
    segments[index].boundaryAfter = {
      sourceWhitespace,
      insertedSilenceSec: boundarySilenceSec(sourceWhitespace)
    };
  }
  const reconstructed = segments.map((segment, index) => (
    `${segment.requestText}${index < segments.length - 1 ? segment.boundaryAfter.sourceWhitespace : ""}`
  )).join("");
  if (reconstructed !== source) {
    throw new Error("TTS 分段无法用请求文本和边界气口无损还原规范化原稿");
  }
  return {
    source,
    sourceSha256: sha256Text(source),
    maxChars: Math.floor(Number(maxChars)),
    segments,
    reconstructedSha256: sha256Text(reconstructed)
  };
}

export function planSectionedNarrationSegments({ rawText, normalizedText, maxChars, basePerformance = {}, defaultSpeedRatio = null, sections = [] } = {}) {
  if (!Array.isArray(sections) || !sections.length) {
    throw new Error("章节表演计划必须包含至少一个章节");
  }
  const source = String(normalizedText || "");
  const sourceGroups = String(rawText || "")
    .split(/\n---+\s*\n/u)
    .map((group) => normalizeNarrationText(group))
    .filter(Boolean);
  if (sourceGroups.length !== sections.length) {
    throw new Error(`章节表演计划与旁白章节数不一致：文本 ${sourceGroups.length} 段，计划 ${sections.length} 段`);
  }
  if (sourceGroups.join("\n\n") !== source) {
    throw new Error("章节表演计划无法无损重建规范化旁白");
  }

  const seenIds = new Set();
  const segments = [];
  for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex += 1) {
    const section = sections[sectionIndex] || {};
    const id = String(section.id || "").trim();
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id) || seenIds.has(id)) {
      throw new Error("章节表演计划的 id 必须唯一，且只使用字母、数字、下划线或连字符");
    }
    seenIds.add(id);
    const performanceOverride = section.performance == null ? {} : section.performance;
    if (!performanceOverride || typeof performanceOverride !== "object" || Array.isArray(performanceOverride)) {
      throw new Error(`章节 ${id} 的 performance 必须是对象`);
    }
    const speedRatio = section.speedRatio == null ? defaultSpeedRatio : Number(section.speedRatio);
    if (speedRatio != null && !Number.isFinite(speedRatio)) {
      throw new Error(`章节 ${id} 的 speedRatio 必须是数值`);
    }
    const beats = section.beats == null ? [] : section.beats;
    if (!Array.isArray(beats)) {
      throw new Error(`章节 ${id} 的 beats 必须是数组`);
    }
    if (section.beats != null && !beats.length) {
      throw new Error(`章节 ${id} 的 beats 不能为空数组`);
    }

    const sourceParagraphs = sourceGroups[sectionIndex].split("\n\n");
    const seenBeatIds = new Set();
    let paragraphCursor = 0;
    const beatPlans = beats.length
      ? beats.map((beat, beatIndex) => {
        const beatId = String(beat?.id || "").trim();
        if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(beatId) || seenBeatIds.has(beatId)) {
          throw new Error(`章节 ${id} 的 beat id 必须唯一，且只使用字母、数字、下划线或连字符`);
        }
        seenBeatIds.add(beatId);
        const paragraphCount = Number(beat?.paragraphCount);
        if (!Number.isInteger(paragraphCount) || paragraphCount < 1) {
          throw new Error(`章节 ${id} 的 beat ${beatId} 必须声明正整数 paragraphCount`);
        }
        const paragraphEnd = paragraphCursor + paragraphCount;
        if (paragraphEnd > sourceParagraphs.length) {
          throw new Error(`章节 ${id} 的 beat ${beatId} 超出可用自然段范围`);
        }
        const beatPerformance = beat.performance == null ? {} : beat.performance;
        if (!beatPerformance || typeof beatPerformance !== "object" || Array.isArray(beatPerformance)) {
          throw new Error(`章节 ${id} 的 beat ${beatId} 的 performance 必须是对象`);
        }
        const beatSpeedRatio = beat.speedRatio == null ? speedRatio : Number(beat.speedRatio);
        if (beatSpeedRatio != null && !Number.isFinite(beatSpeedRatio)) {
          throw new Error(`章节 ${id} 的 beat ${beatId} 的 speedRatio 必须是数值`);
        }
        const source = sourceParagraphs.slice(paragraphCursor, paragraphEnd).join("\n\n");
        paragraphCursor = paragraphEnd;
        return { id: beatId, source, speedRatio: beatSpeedRatio, performance: beatPerformance, index: beatIndex + 1 };
      })
      : [{ id: "", source: sourceGroups[sectionIndex], speedRatio, performance: {}, index: 1 }];
    if (paragraphCursor && paragraphCursor !== sourceParagraphs.length) {
      throw new Error(`章节 ${id} 的 beats 未覆盖全部自然段`);
    }

    for (let beatIndex = 0; beatIndex < beatPlans.length; beatIndex += 1) {
      const beat = beatPlans[beatIndex];
      const performance = {
        ...basePerformance,
        ...performanceOverride,
        ...beat.performance,
        sectionId: `${String(basePerformance.sectionId || "video-narration").trim() || "video-narration"}-${id}${beat.id ? `-${beat.id}` : ""}`
      };
      const beatPlan = planNarrationSegments(beat.source, maxChars);
      const beatSegments = beatPlan.segments.map((segment, index) => ({
        ...segment,
        performance,
        speedRatio: beat.speedRatio,
        performanceSectionId: id,
        ...(beat.id ? { performanceBeatId: beat.id } : {}),
        performancePartIndex: index + 1,
        performancePartCount: beatPlan.segments.length
      }));
      if (beatIndex < beatPlans.length - 1 || sectionIndex < sections.length - 1) {
        beatSegments.at(-1).boundaryAfter = {
          sourceWhitespace: "\n\n",
          insertedSilenceSec: boundarySilenceSec("\n\n")
        };
      }
      segments.push(...beatSegments);
    }
  }
  const reconstructed = segments.map((segment, index) => (
    `${segment.requestText}${index < segments.length - 1 ? segment.boundaryAfter.sourceWhitespace : ""}`
  )).join("");
  if (reconstructed !== source) {
    throw new Error("章节表演计划无法用请求文本和边界气口无损还原规范化旁白");
  }
  return {
    source,
    sourceSha256: sha256Text(source),
    maxChars: Math.floor(Number(maxChars)),
    segments,
    reconstructedSha256: sha256Text(reconstructed)
  };
}

function segmentEvidence(segment) {
  const boundary = segment.boundaryAfter;
  return {
    index: segment.index,
    sourceSegmentChars: segment.sourceSegment.length,
    sourceSegmentSha256: sha256Text(segment.sourceSegment),
    requestChars: segment.requestText.length,
    requestText: segment.requestText,
    requestTextSha256: sha256Text(segment.requestText),
    ...(boundary ? {
      boundaryAfter: {
        sourceWhitespace: boundary.sourceWhitespace,
        sourceWhitespaceChars: boundary.sourceWhitespace.length,
        sourceWhitespaceSha256: sha256Text(boundary.sourceWhitespace),
        insertedSilenceSec: boundary.insertedSilenceSec
      }
    } : {})
  };
}

async function renderCombinedAudio({ parts, boundaries, temporaryOutput }) {
  if (parts.length === 1) {
    await writeFile(temporaryOutput, parts[0].audioBuffer);
    return;
  }
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "chunchun-tts-"));
  try {
    const inputArguments = [];
    let inputCount = 0;
    for (let index = 0; index < parts.length; index += 1) {
      const file = path.join(temporaryDirectory, `part-${String(index + 1).padStart(2, "0")}.mp3`);
      await writeFile(file, parts[index].audioBuffer);
      inputArguments.push("-i", file);
      inputCount += 1;
      const boundary = boundaries[index];
      if (boundary?.insertedSilenceSec > 0) {
        inputArguments.push(
          "-f", "lavfi",
          "-t", String(boundary.insertedSilenceSec),
          "-i", "anullsrc=r=24000:cl=mono"
        );
        inputCount += 1;
      }
    }
    const filterInputs = Array.from({ length: inputCount }, (_, index) => `[${index}:a]`).join("");
    await execFile("ffmpeg", [
      "-y",
      ...inputArguments,
      "-filter_complex", `${filterInputs}concat=n=${inputCount}:v=0:a=1[a]`,
      "-map", "[a]",
      "-ar", "24000",
      "-ac", "1",
      "-c:a", "libmp3lame",
      "-b:a", "128k",
      temporaryOutput
    ]);
  } finally {
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

export function buildPerformanceRequest(performance = {}) {
  const existing = (Array.isArray(performance.contextTexts) ? performance.contextTexts : [performance.contextTexts])
    .map((text) => String(text || "").trim())
    .filter(Boolean);
  const delivery = String(performance.delivery || "").trim();
  const emphasis = Array.isArray(performance.emphasisPhrases)
    ? performance.emphasisPhrases.map((phrase) => String(phrase || "").trim()).filter(Boolean)
    : [];
  const pausePolicy = String(performance.pausePolicy || "").trim();
  const inferred = [
    delivery,
    emphasis.length ? `需要自然强调的词语：${emphasis.join("、")}。` : "",
    pausePolicy ? `停顿策略：${pausePolicy}` : ""
  ].filter(Boolean);
  return {
    // Provider accepts at most three context strings. Performance controls take precedence
    // over optional inherited context so an audition instruction cannot be silently dropped.
    contextTexts: [...new Set([...inferred, ...existing])].slice(0, 3),
    sectionId: String(performance.sectionId || "").trim()
  };
}

export function performanceRequestFingerprint(performance = {}) {
  const request = buildPerformanceRequest(performance);
  return createHash("sha256").update(JSON.stringify({
    contextTexts: request.contextTexts,
    sectionId: request.sectionId
  })).digest("hex");
}

export function assertStreamingTtsConfigured(status = {}) {
  if (!status.enabled) {
    const error = new Error("私有 TTS 运行时已禁用，拒绝生成旁白。");
    error.status = 503;
    error.code = "VIDEO_TTS_DISABLED";
    throw error;
  }
  if (!status.configured || !status.streaming) {
    const error = new Error("私有 TTS 流式运行时未配置，拒绝请求上游。请只在私有运行时恢复 Seed 凭证后重试。");
    error.status = 503;
    error.code = "VIDEO_TTS_STREAM_NOT_CONFIGURED";
    throw error;
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const input = resolveInside(options.project, options.input);
  const output = resolveInside(options.project, options.output);
  const manifestPath = resolveInside(options.project, options.manifest);
  if (!(await exists(input))) throw new Error(`旁白文本不存在: ${options.input}`);
  if (!(await exists(manifestPath))) throw new Error(`旁白 manifest 不存在: ${options.manifest}`);
  if ((await exists(output)) && !options.force) throw new Error(`旁白已存在: ${options.output}；若确认重做，显式传 --force`);
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest.sourceScript) {
    const sourceScript = resolveInside(options.project, manifest.sourceScript);
    if (!(await exists(sourceScript))) throw new Error(`权威逐字稿不存在: ${manifest.sourceScript}`);
    await syncNarration({ scriptFile: sourceScript, narrationFile: input });
  }
  const rawText = await readFile(input, "utf8");
  const text = normalizeNarrationText(rawText);
  const rawTextSha256 = sha256Text(rawText);
  if (text.length < 20) throw new Error("旁白文本过短或仍是模板占位，拒绝合成");
  const performanceRequest = buildPerformanceRequest(manifest.performance);
  const serviceRoot = process.env.VIDEO_TTS_SERVICE_ROOT || DEFAULT_SERVICE_ROOT;
  const serviceFile = path.join(serviceRoot, "server", "services", "ttsProviderService.js");
  if (!(await exists(serviceFile))) throw new Error("未找到已配置的私有 TTS 运行时；不接受在项目文件中写入密钥");

  // The service owns its private runtime configuration and returns only audio plus public metadata.
  process.chdir(serviceRoot);
  const { getTtsStatus, streamTts } = await import(pathToFileURL(serviceFile).href);
  const ttsStatus = getTtsStatus({
    surface: "video-narration",
    userId: "video-narration"
  });
  assertStreamingTtsConfigured(ttsStatus);
  const maxChars = Number(ttsStatus.maxChars);
  const performanceSections = Array.isArray(manifest.performanceSections) ? manifest.performanceSections : [];
  const segmentation = performanceSections.length
    ? planSectionedNarrationSegments({
      rawText,
      normalizedText: text,
      maxChars,
      basePerformance: manifest.performance || {},
      defaultSpeedRatio: options.speed ?? manifest.speedRatio ?? null,
      sections: performanceSections
    })
    : planNarrationSegments(text, maxChars);
  const parts = segmentation.segments;
  const results = [];
  const segmentRequests = [];
  try {
    for (let index = 0; index < parts.length; index += 1) {
      console.error(`正在合成旁白第 ${index + 1}/${parts.length} 段…`);
      const partPerformance = parts[index].performance || manifest.performance || {};
      const partPerformanceRequest = parts[index].performance
        ? buildPerformanceRequest(partPerformance)
        : performanceRequest;
      const partSpeedRatio = parts[index].speedRatio ?? options.speed ?? manifest.speedRatio ?? null;
      const partSectionId = parts[index].performance
        ? (parts[index].performancePartCount > 1
          ? `${partPerformanceRequest.sectionId}-part-${parts[index].performancePartIndex}`
          : partPerformanceRequest.sectionId)
        : (parts.length > 1
          ? `${performanceRequest.sectionId || "video-narration"}-part-${index + 1}`
          : performanceRequest.sectionId);
      const result = await streamTts({
        userId: "video-narration",
        text: parts[index].requestText,
        locale: "zh-CN",
        surface: "video-narration",
        intent: "technical_explainer",
        voice: options.voice ?? manifest.voice?.id ?? "",
        characterId: "explainer-video-single-track",
        speedRatio: partSpeedRatio,
        pitchRatio: Number(partPerformance.pitchRatio ?? 0),
        contextTexts: partPerformanceRequest.contextTexts,
        sectionId: partSectionId,
        sampleRate: manifest.audioSampleRate ?? null,
        // A video audition needs the requested delivery to reach the provider.
        // Do not let a text-only upstream cache reuse a previous performance.
        useTextCache: false
      });
      if (!result?.audioBuffer?.length) throw new Error(`火山 TTS 返回了空音频（第 ${index + 1} 段）`);
      if (result.textStats?.truncated) throw new Error(`火山 TTS 截断了第 ${index + 1} 段，拒绝把不完整旁白写入成片`);
      if (Number(result.textStats?.ttsChars) !== parts[index].requestText.length) {
        throw new Error(`火山 TTS 规范化改写了第 ${index + 1} 段（请求 ${parts[index].requestText.length} 字，实际 ${result.textStats?.ttsChars ?? "未知"} 字），拒绝把不可审计旁白写入成片`);
      }
      results.push(result);
      segmentRequests.push({
        sectionId: partSectionId,
        speedRatio: partSpeedRatio,
        performanceSectionId: parts[index].performanceSectionId || null,
        performanceBeatId: parts[index].performanceBeatId || null,
        performance: partPerformance,
        performanceRequest: partPerformanceRequest
      });
    }
  } catch (error) {
    const safeCode = String(error?.code || "").replace(/[^a-z0-9_.:-]+/gi, "").slice(0, 80);
    const safeCauseCode = String(error?.cause?.code || "").replace(/[^a-z0-9_.:-]+/gi, "").slice(0, 80);
    const safeProviderCode = String(error?.providerCode ?? "").replace(/[^a-z0-9_.:-]+/gi, "").slice(0, 80);
    const status = Number(error?.status);
    const diagnostics = [
      Number.isInteger(status) && status > 0 ? `status=${status}` : "",
      safeCode ? `code=${safeCode}` : "",
      safeCauseCode ? `cause=${safeCauseCode}` : "",
      safeProviderCode ? `provider=${safeProviderCode}` : ""
    ].filter(Boolean).join(", ");
    const suffix = diagnostics ? `（${diagnostics}）` : "（未返回可用错误码）";
    throw new Error(`火山 TTS 未能生成旁白${suffix}。请在私有运行时检查启用状态、授权成人音色和服务额度；密钥与原始响应不会写入日志。`);
  }
  await mkdir(path.dirname(output), { recursive: true });
  const temporaryOutput = `${output}.${process.pid}.${Date.now()}.tmp.mp3`;
  await renderCombinedAudio({
    parts: results,
    boundaries: parts.map((part) => part.boundaryAfter),
    temporaryOutput
  });
  await rename(temporaryOutput, output);
  const details = await audioDetails(output);
  if (!Number.isFinite(details.durationSec) || details.durationSec <= 0) throw new Error("生成的旁白无法被 ffprobe 读取");
  const nextManifest = {
    ...manifest,
    schemaVersion: "1.0",
    language: "zh-CN",
    trackCount: 1,
    sourceText: options.input,
    sourceTextSha256: segmentation.sourceSha256,
    sourceTextHashScope: "normalized_text",
    sourceFileSha256: rawTextSha256,
    sourceTextNormalization: "remove comments and --- separators; collapse 3+ newlines; trim",
    audioFile: options.output,
    provider: results[0].provider || manifest.provider || "volcengine",
    voice: {
      id: results[0].voice?.id || options.voice || manifest.voice?.id || "",
      label: results[0].voice?.label || manifest.voice?.label || ""
    },
    speedRatio: options.speed ?? manifest.speedRatio ?? null,
    performance: {
      ...manifest.performance,
      contextTexts: performanceRequest.contextTexts,
      sectionId: performanceRequest.sectionId
    },
    ...(performanceSections.length ? { performanceSections } : {}),
    requestPolicy: {
      providerTextCache: false,
      performanceRequestFingerprint: performanceRequestFingerprint({
        ...manifest.performance,
        contextTexts: performanceRequest.contextTexts,
        sectionId: performanceRequest.sectionId
      }),
      ...(performanceSections.length ? {
        performanceSections: segmentRequests.map((request, index) => ({
          index: index + 1,
          sectionId: request.sectionId,
          speedRatio: request.speedRatio,
          ...(request.performanceSectionId ? { performanceSectionId: request.performanceSectionId } : {}),
          ...(request.performanceBeatId ? { performanceBeatId: request.performanceBeatId } : {}),
          performanceRequestFingerprint: performanceRequestFingerprint(request.performance)
        }))
      } : {})
    },
    status: "generated_unreviewed",
    measured: {
      durationSec: Number(details.durationSec.toFixed(3)),
      sha256: await hash(output),
      codec: details.codec
    },
    generatedAt: new Date().toISOString(),
    ttsChars: results.reduce((total, result) => total + Number(result.textStats?.ttsChars || 0), 0),
    segmentation: {
      schemaVersion: "1.0",
      sourceTextSha256: segmentation.sourceSha256,
      reconstructedTextSha256: segmentation.reconstructedSha256,
      maxChars: segmentation.maxChars,
      boundaryPolicy: "每个分段接缝保留原稿空白；句末接缝插入 0.16s，单换行 0.28s，段落空行 0.42s 审计静音。",
      reconstructedMatchesSource: segmentation.sourceSha256 === segmentation.reconstructedSha256
    },
    segments: results.map((result, index) => ({
      ...segmentEvidence(parts[index]),
      ttsChars: Number(result.textStats?.ttsChars || 0),
      sectionId: segmentRequests[index].sectionId,
      speedRatio: segmentRequests[index].speedRatio,
      ...(parts[index].performanceSectionId ? {
        performanceSectionId: parts[index].performanceSectionId,
        ...(parts[index].performanceBeatId ? { performanceBeatId: parts[index].performanceBeatId } : {}),
        performanceRequestFingerprint: performanceRequestFingerprint(segmentRequests[index].performance)
      } : {})
    }))
  };
  await writeJsonAtomic(manifestPath, nextManifest);
  console.log(JSON.stringify({
    output: options.output,
    durationSec: nextManifest.measured.durationSec,
    chars: nextManifest.ttsChars,
    trackCount: 1,
    parts: nextManifest.segments.length
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
