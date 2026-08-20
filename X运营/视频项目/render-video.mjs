#!/usr/bin/env node
/**
 * Tier-A local compositor. It only animates supplied/attributed assets; it never invents factual visuals.
 */
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { access, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node render-video.mjs <pilot|compose> <视频目录> [--timeline 相对路径] [--output 相对路径]");
  process.exit(2);
}

function parseArgs(argv) {
  const [mode, project, ...rest] = argv;
  if (!['pilot', 'compose'].includes(mode) || !project) usage();
  const options = {
    mode,
    project: path.resolve(project),
    timeline: mode === "pilot" ? "production-docs/pilot/timeline.json" : "production-docs/timeline.json",
    output: mode === "pilot" ? "final/pilot/pilot.mp4" : "final/video.mp4"
  };
  for (let index = 0; index < rest.length; index += 1) {
    const arg = rest[index];
    const next = () => {
      const value = rest[index + 1];
      if (value == null) usage(`${arg} 缺少路径`);
      index += 1;
      return value;
    };
    if (arg === "--timeline") options.timeline = next();
    else if (arg === "--output") options.output = next();
    else if (arg.startsWith("--timeline=")) options.timeline = arg.slice(11);
    else if (arg.startsWith("--output=")) options.output = arg.slice(9);
    else usage(`未知参数: ${arg}`);
  }
  return options;
}

function inside(projectRoot, relative) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) throw new Error("时间线中的路径必须是项目内相对路径");
  const resolved = path.resolve(projectRoot, relative);
  if (resolved !== projectRoot && !resolved.startsWith(`${projectRoot}${path.sep}`)) throw new Error(`路径越出项目目录: ${relative}`);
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

async function command(commandName, args) {
  return execFile(commandName, args, { maxBuffer: 1024 * 1024 * 16 });
}

async function duration(file) {
  const { stdout } = await command("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file]);
  const value = Number(String(stdout).trim());
  if (!Number.isFinite(value) || value <= 0) throw new Error(`无法读取媒体时长: ${file}`);
  return value;
}

async function hash(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

function almostEqual(left, right, tolerance = 0.001) {
  return Math.abs(Number(left) - Number(right)) <= tolerance;
}

async function validateCaptionMap({ project, timeline, beats }) {
  if (timeline.captionMapFile == null) return;
  const mapPath = inside(project, timeline.captionMapFile);
  let captionMap;
  try {
    captionMap = JSON.parse(await readFile(mapPath, "utf8"));
  } catch (error) {
    throw new Error(`字幕映射无法解析: ${error.message}`);
  }
  if (captionMap?.sourceRole !== "reviewed_narration") {
    throw new Error("字幕映射必须声明 sourceRole: reviewed_narration");
  }
  const authoritativeTextPath = inside(project, captionMap.authoritativeText || "");
  const [authoritativeText, authoritativeSha] = await Promise.all([
    readFile(authoritativeTextPath, "utf8"),
    hash(authoritativeTextPath)
  ]);
  if (captionMap.authoritativeTextSha256 !== authoritativeSha) {
    throw new Error("字幕映射绑定的 narration.txt SHA 已失效；请重新映射字幕");
  }
  const segments = captionMap.segments;
  if (!Array.isArray(segments) || !segments.length) throw new Error("字幕映射必须包含至少一个 segment");
  const beatsById = new Map(beats.map((beat) => [beat.id, beat]));
  const mappedBeatIds = new Set();
  let lastSourceEnd = -1;
  let lastEndSec = -1;
  for (const [index, segment] of segments.entries()) {
    const beat = beatsById.get(segment?.beatId);
    if (!beat) throw new Error(`字幕映射第 ${index + 1} 段引用了不存在的 beatId`);
    if (mappedBeatIds.has(beat.id)) throw new Error(`字幕映射重复引用了节拍 ${beat.id}`);
    mappedBeatIds.add(beat.id);
    const sourceStart = Number(segment.sourceTextStart);
    const sourceEnd = Number(segment.sourceTextEnd);
    const startSec = Number(segment.startSec);
    const endSec = Number(segment.endSec);
    if (!Number.isInteger(sourceStart) || !Number.isInteger(sourceEnd)
      || sourceStart < 0 || sourceEnd <= sourceStart || sourceEnd > authoritativeText.length
      || sourceStart < lastSourceEnd || !Number.isFinite(startSec) || !Number.isFinite(endSec)
      || endSec <= startSec || startSec < lastEndSec) {
      throw new Error(`字幕映射第 ${index + 1} 段的字符区间或时间码无效`);
    }
    const sourceText = authoritativeText.slice(sourceStart, sourceEnd);
    if (segment.text !== sourceText) throw new Error(`字幕映射第 ${index + 1} 段未逐字对应 narration.txt`);
    if (!almostEqual(startSec, beat.startSec) || !almostEqual(endSec, beat.endSec)) {
      throw new Error(`字幕映射第 ${index + 1} 段的时间码与节拍 ${beat.id} 不一致`);
    }
    const beatCaption = String(beat.caption || "").trim();
    if (beatCaption) {
      if (segment.text !== beatCaption || !Array.isArray(segment.displayLines)
        || JSON.stringify(segment.displayLines) !== JSON.stringify(beat.captionLines || [stripTerminalCaptionPunctuation(beatCaption)])) {
        throw new Error(`字幕映射第 ${index + 1} 段与节拍 ${beat.id} 的烧录字幕不一致`);
      }
    } else if (segment.displayMode !== "cover_headline") {
      throw new Error(`没有烧录字幕的节拍 ${beat.id} 必须在映射中声明 displayMode: cover_headline`);
    }
    lastSourceEnd = sourceEnd;
    lastEndSec = endSec;
  }
  for (const beat of beats) {
    if (String(beat.caption || "").trim() && !mappedBeatIds.has(beat.id)) {
      throw new Error(`节拍 ${beat.id} 有烧录字幕但未进入字幕映射`);
    }
  }
}

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temp, file);
}

function validateTimeline(timeline, audioDuration, mode) {
  const width = Number(timeline.width || 1920);
  const height = Number(timeline.height || 1080);
  const fps = Number(timeline.fps || 30);
  if (![width, height, fps].every((value) => Number.isInteger(value) && value > 0)) throw new Error("timeline 的 width、height、fps 必须为正整数");
  const beats = timeline.beats;
  if (!Array.isArray(beats) || beats.length < 1) throw new Error("timeline 至少需要一个节拍");
  let cursor = 0;
  for (const beat of beats) {
    const start = Number(beat.startSec);
    const end = Number(beat.endSec);
    if (!beat.id || !Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new Error(`节拍无效: ${beat.id || "未命名"}`);
    if (Math.abs(start - cursor) > 0.05) throw new Error(`节拍 ${beat.id} 与上一个节拍不连续（期望 ${cursor.toFixed(3)}s）`);
    if (!beat.visual || !['image', 'video'].includes(beat.visual.kind) || !beat.visual.src) throw new Error(`节拍 ${beat.id} 缺少 image/video 主视觉`);
    if (beat.visual.tailHoldSec != null) {
      const tailHoldSec = Number(beat.visual.tailHoldSec);
      if (beat.visual.kind !== "video" || !Number.isFinite(tailHoldSec) || tailHoldSec <= 0 || tailHoldSec >= end - start) {
        throw new Error(`节拍 ${beat.id} 的 tailHoldSec 仅支持视频，且必须大于 0、小于节拍时长`);
      }
    }
    const caption = String(beat.caption || "").trim();
    if (/[\r\n]/.test(caption)) throw new Error(`节拍 ${beat.id} 的字幕正文不能包含换行；请用 captionLines 声明画面分行`);
    if (beat.captionLines != null) {
      if (!Array.isArray(beat.captionLines) || beat.captionLines.length < 1 || beat.captionLines.length > 2
        || beat.captionLines.some((line) => typeof line !== "string" || !line.trim() || /[\r\n]/.test(line))) {
        throw new Error(`节拍 ${beat.id} 的 captionLines 必须是 1–2 条无换行的非空字符串`);
      }
      if (!caption) throw new Error(`节拍 ${beat.id} 声明 captionLines 时必须保留原始 caption 作为字幕文字源`);
      const displayed = beat.captionLines.join("");
      if (displayed !== stripTerminalCaptionPunctuation(caption)) {
        throw new Error(`节拍 ${beat.id} 的 captionLines 必须逐字对应 caption，仅可移除最后一个句末标点`);
      }
    }
    if (beat.captionTheme != null && !["light", "dark"].includes(beat.captionTheme)) {
      throw new Error(`节拍 ${beat.id} 的 captionTheme 只能是 light 或 dark`);
    }
    if (beat.captionStyle != null && !["boxed", "outline"].includes(beat.captionStyle)) {
      throw new Error(`节拍 ${beat.id} 的 captionStyle 只能是 boxed 或 outline`);
    }
    if (beat.captionTop != null && beat.captionBottom != null) {
      throw new Error(`节拍 ${beat.id} 的字幕只能指定 captionTop 或 captionBottom 之一`);
    }
    if (beat.captionTop != null && (!Number.isFinite(Number(beat.captionTop)) || Number(beat.captionTop) < 0 || Number(beat.captionTop) > height - 48)) {
      throw new Error(`节拍 ${beat.id} 的 captionTop 必须为 0–${height - 48} 的像素值`);
    }
    if (beat.captionBottom != null && (!Number.isFinite(Number(beat.captionBottom)) || Number(beat.captionBottom) < 48 || Number(beat.captionBottom) > 480)) {
      throw new Error(`节拍 ${beat.id} 的 captionBottom 必须为 48–480 的像素值`);
    }
    if (beat.captionCenterX != null && (!Number.isFinite(Number(beat.captionCenterX)) || Number(beat.captionCenterX) < 0 || Number(beat.captionCenterX) > width)) {
      throw new Error(`节拍 ${beat.id} 的 captionCenterX 必须为 0–${width} 的像素值`);
    }
    if (beat.captionPointSize != null && (!Number.isFinite(Number(beat.captionPointSize)) || Number(beat.captionPointSize) < 48 || Number(beat.captionPointSize) > 72)) {
      throw new Error(`节拍 ${beat.id} 的 captionPointSize 必须为 48–72 的像素值`);
    }
    cursor = end;
  }
  if (Math.abs(cursor - audioDuration) > 0.2) throw new Error(`时间线末尾 ${cursor.toFixed(3)}s 与实测旁白 ${audioDuration.toFixed(3)}s 不一致`);
  if (mode === "pilot" && (cursor < 15 || cursor > 20.5)) throw new Error(`代表段必须为 15–20 秒，当前 ${cursor.toFixed(3)} 秒`);
  return { width, height, fps, beats, durationSec: cursor };
}

function stripTerminalCaptionPunctuation(text) {
  return String(text).replace(/[。！？!?；;]$/u, "");
}

const CAPTION = {
  font: "Hiragino-Sans-GB-W6",
  pointSize: 60,
  maxTextWidth: 1480,
  paddingX: 42,
  paddingY: 24,
  bottom: 68,
  outlineStroke: 4
};

function captionPalette(theme) {
  return theme === "dark"
    ? { foreground: "#ffffff", background: "#10131a" }
    : { foreground: "#10131a", background: "#fbfbf8" };
}

async function imageDimensions(file) {
  const { stdout } = await command("magick", ["identify", "-format", "%w %h", file]);
  const [width, height] = String(stdout).trim().split(/\s+/).map(Number);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    throw new Error(`无法读取字幕图片尺寸: ${file}`);
  }
  return { width, height };
}

function normalizeExclusionZones(beat) {
  const zones = beat.sourceTextExclusionZones || [];
  if (!Array.isArray(zones)) throw new Error(`节拍 ${beat.id} 的 sourceTextExclusionZones 必须是数组`);
  return zones.map((zone, index) => {
    const x = Number(zone?.x);
    const y = Number(zone?.y);
    const width = Number(zone?.width);
    const height = Number(zone?.height);
    if (![x, y, width, height].every(Number.isFinite)
      || x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 1 || y + height > 1) {
      throw new Error(`节拍 ${beat.id} 的第 ${index + 1} 个 sourceTextExclusionZone 必须在 0–1 画面范围内`);
    }
    return { x, y, width, height, reason: String(zone.reason || "源片文字禁区") };
  });
}

function rectanglesIntersect(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function displayedCaptionLines(beat) {
  const sourceText = String(beat.caption || "").trim();
  if (!sourceText) return { sourceText: "", lines: [] };
  return {
    sourceText,
    lines: Array.isArray(beat.captionLines) ? beat.captionLines : [stripTerminalCaptionPunctuation(sourceText)]
  };
}

async function renderCaptionAssets({ beats, renderRoot, width: canvasWidth, height: canvasHeight }) {
  const entries = [];
  for (const [index, beat] of beats.entries()) {
    const { sourceText, lines } = displayedCaptionLines(beat);
    if (!sourceText) continue;
    const palette = captionPalette(beat.captionTheme || "dark");
    const textFile = path.join(renderRoot, `caption-${String(index + 1).padStart(2, "0")}-text.png`);
    const output = path.join(renderRoot, `caption-${String(index + 1).padStart(2, "0")}.png`);
    const style = beat.captionStyle || "boxed";
    const pointSize = Number(beat.captionPointSize ?? CAPTION.pointSize);
    const displayText = lines.join("\n");
    await command("magick", [
      "-background", "none",
      "-fill", palette.foreground,
      "-font", CAPTION.font,
      "-pointsize", String(pointSize),
      "-gravity", "center",
      "-interline-spacing", "12",
      `label:${displayText}`,
      "-trim", "+repage",
      textFile
    ]);
    const textSize = await imageDimensions(textFile);
    if (textSize.width > CAPTION.maxTextWidth) {
      throw new Error(`节拍 ${beat.id} 的字幕行过长（${textSize.width}px > ${CAPTION.maxTextWidth}px）；请在词组边界内分为至多两行`);
    }
    if (style === "outline") {
      const strokeFile = path.join(renderRoot, `caption-${String(index + 1).padStart(2, "0")}-stroke.png`);
      await command("magick", [
        "-background", "none",
        "-fill", palette.background,
        "-stroke", palette.background,
        "-strokewidth", String(CAPTION.outlineStroke),
        "-font", CAPTION.font,
        "-pointsize", String(pointSize),
        "-gravity", "center",
        "-interline-spacing", "12",
        `label:${displayText}`,
        "-trim", "+repage",
        strokeFile
      ]);
      // Draw the white (or dark-theme inverse) glyphs separately so the
      // outline cannot consume the readable text fill on CJK characters.
      await command("magick", [strokeFile, textFile, "-gravity", "center", "-composite", output]);
    } else {
      const width = textSize.width + CAPTION.paddingX * 2;
      const height = textSize.height + CAPTION.paddingY * 2;
      await command("magick", [
        "-size", `${width}x${height}`,
        "xc:none",
        "-fill", palette.background,
        "-draw", `roundrectangle 0,0 ${width - 1},${height - 1} 18,18`,
        textFile,
        "-gravity", "center",
        "-composite",
        output
      ]);
    }
    const imageSize = await imageDimensions(output);
    const centerX = Number(beat.captionCenterX ?? canvasWidth / 2);
    const top = beat.captionTop != null
      ? Number(beat.captionTop)
      : canvasHeight - imageSize.height - Number(beat.captionBottom ?? CAPTION.bottom);
    const bounds = {
      x: Math.round(centerX - imageSize.width / 2),
      y: Math.round(top),
      width: imageSize.width,
      height: imageSize.height
    };
    if (bounds.x < 0 || bounds.y < 0 || bounds.x + bounds.width > canvasWidth || bounds.y + bounds.height > canvasHeight) {
      throw new Error(`节拍 ${beat.id} 的字幕超出 1920×1080 安全画布；请调整字号、分行或位置`);
    }
    for (const zone of normalizeExclusionZones(beat)) {
      const zoneBounds = {
        x: Math.round(zone.x * canvasWidth),
        y: Math.round(zone.y * canvasHeight),
        width: Math.round(zone.width * canvasWidth),
        height: Math.round(zone.height * canvasHeight)
      };
      if (rectanglesIntersect(bounds, zoneBounds)) {
        throw new Error(`节拍 ${beat.id} 的字幕进入源片文字禁区（${zone.reason}）；请调整 captionTop、captionBottom 或 captionCenterX`);
      }
    }
    entries.push({
      file: output,
      startSec: Number(beat.startSec),
      endSec: Number(beat.endSec),
      text: sourceText,
      displayLines: lines,
      theme: beat.captionTheme || "dark",
      style,
      pointSize,
      bounds
    });
  }
  return entries;
}

async function burnCaptions({ videoOnly, captions, durationSec, fps, renderRoot }) {
  if (!captions.length) return videoOnly;
  const output = path.join(renderRoot, "video-with-captions.mp4");
  const args = ["-y", "-i", videoOnly];
  for (const caption of captions) args.push("-loop", "1", "-framerate", String(fps), "-i", caption.file);
  const filters = ["[0:v]setpts=PTS-STARTPTS[v0]"];
  let previous = "[v0]";
  for (const [index, caption] of captions.entries()) {
    const image = `caption${index}`;
    const outputLabel = `captioned${index + 1}`;
    filters.push(`[${index + 1}:v]setpts=PTS-STARTPTS[${image}]`);
    // Caption windows are half-open. `between` includes both ends, which can
    // draw adjacent captions together on the shared boundary frame.
    const enabled = `gte(t\\,${caption.startSec.toFixed(3)})*lt(t\\,${caption.endSec.toFixed(3)})`;
    filters.push(`${previous}[${image}]overlay=x=${caption.bounds.x}:y=${caption.bounds.y}:enable='${enabled}'[${outputLabel}]`);
    previous = `[${outputLabel}]`;
  }
  await command("ffmpeg", [
    ...args,
    "-filter_complex", filters.join(";"),
    "-map", previous,
    "-t", durationSec.toFixed(3),
    "-r", String(fps),
    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
    output
  ]);
  return output;
}

function cameraMotion(visual, fps, durationSec, frameCount = null) {
  if (visual.motion == null) return null;
  if (!visual.motion || visual.motion.type !== "camera") {
    throw new Error("主视觉 motion 仅支持 type: camera");
  }
  const start = Number(visual.motion.scaleStart ?? 1);
  const end = Number(visual.motion.scaleEnd ?? 1);
  const anchorX = Number(visual.motion.anchorX ?? 0.5);
  const anchorY = Number(visual.motion.anchorY ?? 0.5);
  if (![start, end, anchorX, anchorY].every(Number.isFinite)
    || start < 1 || end < 1 || start > 1.25 || end > 1.25
    || anchorX < 0 || anchorX > 1 || anchorY < 0 || anchorY > 1) {
    throw new Error("camera motion 的倍率必须在 1–1.25，焦点必须在 0–1");
  }
  const frames = Number.isInteger(frameCount) ? frameCount : Math.max(2, Math.round(durationSec * fps));
  return { start, end, anchorX, anchorY, frames };
}

function visualFilter({ width, height, fps, fit = "contain", motion = null, durationSec = 0, frameCount = null }) {
  if (fit === "cover") {
    const base = `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}`;
    if (!motion) return `${base},fps=${fps},format=yuv420p`;
    const camera = cameraMotion({ motion }, fps, durationSec, frameCount);
    return `${base},zoompan=z='${camera.start.toFixed(5)}+(${(camera.end - camera.start).toFixed(5)})*on/${camera.frames - 1}':x='(iw-iw/zoom)*${camera.anchorX.toFixed(4)}':y='(ih-ih/zoom)*${camera.anchorY.toFixed(4)}':d=${camera.frames}:s=${width}x${height}:fps=${fps},format=yuv420p`;
  }
  const base = `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:black`;
  if (!motion) return `${base},fps=${fps},format=yuv420p`;
  const camera = cameraMotion({ motion }, fps, durationSec, frameCount);
  return `${base},zoompan=z='${camera.start.toFixed(5)}+(${(camera.end - camera.start).toFixed(5)})*on/${camera.frames - 1}':x='(iw-iw/zoom)*${camera.anchorX.toFixed(4)}':y='(ih-ih/zoom)*${camera.anchorY.toFixed(4)}':d=${camera.frames}:s=${width}x${height}:fps=${fps},format=yuv420p`;
}

async function renderClip({ project, beat, index, clip, durationSec, frameCount, width, height, fps }) {
  const source = inside(project, beat.visual.src);
  if (!(await exists(source))) throw new Error(`节拍 ${beat.id} 的主视觉不存在: ${beat.visual.src}`);
  if (beat.visual.kind === "video" && beat.visual.motion) {
    throw new Error(`节拍 ${beat.id} 的 camera motion 仅支持静态图片素材`);
  }
  const filter = visualFilter({
    width,
    height,
    fps,
    fit: beat.visual.fit,
    motion: beat.visual.motion,
    durationSec,
    frameCount
  });
  if (beat.visual.kind === "image") {
    await command("ffmpeg", [
      "-y", "-loop", "1", "-framerate", String(fps), "-i", source, "-frames:v", String(frameCount),
      "-vf", filter, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", clip
    ]);
    return;
  }
  const sourceStart = Number(beat.visual.sourceStartSec || 0);
  if (!Number.isFinite(sourceStart) || sourceStart < 0) throw new Error(`节拍 ${beat.id} 的 sourceStartSec 无效`);
  const sourceDuration = await duration(source);
  const availableSec = sourceDuration - sourceStart;
  if (!Number.isFinite(availableSec) || availableSec <= 0) {
    throw new Error(`节拍 ${beat.id} 的 sourceStartSec 超出视频时长`);
  }
  const tailHoldSec = Number(beat.visual.tailHoldSec || 0);
  const missingSec = Math.max(0, durationSec - availableSec);
  const durationTolerance = 1 / fps + 0.005;
  if (missingSec > durationTolerance && (tailHoldSec <= 0 || Math.abs(tailHoldSec - missingSec) > durationTolerance)) {
    throw new Error(`节拍 ${beat.id} 的视频仅剩 ${availableSec.toFixed(3)}s，不能静默截短；请显式设置与缺口匹配的 tailHoldSec`);
  }
  if (tailHoldSec > 0 && Math.abs(durationSec - (availableSec + tailHoldSec)) > durationTolerance) {
    throw new Error(`节拍 ${beat.id} 的 tailHoldSec 必须与视频时长缺口匹配，避免伪造或遗漏状态变化`);
  }
  const videoFilter = tailHoldSec > 0
    ? `${filter},tpad=stop_mode=clone:stop_duration=${tailHoldSec.toFixed(3)}`
    : filter;
  await command("ffmpeg", [
    "-y", "-ss", sourceStart.toFixed(3), "-i", source, "-frames:v", String(frameCount),
    "-vf", videoFilter, "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", clip
  ]);
}

function srtTime(seconds) {
  const milliseconds = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(milliseconds / 3600000);
  const minutes = Math.floor((milliseconds % 3600000) / 60000);
  const secs = Math.floor((milliseconds % 60000) / 1000);
  const millis = milliseconds % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(millis).padStart(3, "0")}`;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const timelinePath = inside(options.project, options.timeline);
  const output = inside(options.project, options.output);
  if (!(await exists(timelinePath))) throw new Error(`时间线不存在: ${options.timeline}`);
  const timeline = JSON.parse(await readFile(timelinePath, "utf8"));
  const audio = inside(options.project, timeline.audioFile || "audio/narration.mp3");
  if (!(await exists(audio))) throw new Error(`旁白不存在: ${timeline.audioFile || "audio/narration.mp3"}`);
  const audioDuration = await duration(audio);
  const spec = validateTimeline(timeline, audioDuration, options.mode);
  await validateCaptionMap({ project: options.project, timeline, beats: spec.beats });
  const transition = timeline.transition || { type: "cut", durationSec: 0 };
  const transitionDuration = Number(transition.durationSec || 0);
  const supportedTransitions = new Set(["fade", "wipeleft", "wiperight", "wipeup", "wipedown", "slideleft", "slideright"]);
  if (!['cut', ...supportedTransitions].includes(transition.type) || transitionDuration < 0 || transitionDuration > 1) {
    throw new Error("只支持 cut、fade、wipe/slide 转场，且时长为 0–1 秒");
  }
  if (transition.type !== "cut" && (transitionDuration < 0.12 || spec.beats.some((beat) => beat.endSec - beat.startSec <= transitionDuration))) {
    throw new Error("转场时长需至少 0.12 秒，且小于每个节拍时长");
  }

  const renderRoot = path.join(path.dirname(output), ".render-tmp");
  await rm(renderRoot, { recursive: true, force: true });
  await mkdir(renderRoot, { recursive: true });
  const clips = [];
  for (const [index, beat] of spec.beats.entries()) {
    const baseDuration = beat.endSec - beat.startSec;
    const clipDuration = baseDuration + (transition.type !== "cut" && index < spec.beats.length - 1 ? transitionDuration : 0);
    const baseStartFrame = Math.ceil(beat.startSec * spec.fps - 1e-9);
    const baseEndFrame = Math.ceil(beat.endSec * spec.fps - 1e-9);
    const transitionFrames = transition.type !== "cut" && index < spec.beats.length - 1
      ? Math.round(transitionDuration * spec.fps)
      : 0;
    const frameCount = baseEndFrame - baseStartFrame + transitionFrames;
    if (!Number.isInteger(frameCount) || frameCount < 1) {
      throw new Error(`节拍 ${beat.id} 无法映射到有效的视频帧区间`);
    }
    const clip = path.join(renderRoot, `${String(index).padStart(2, "0")}-${beat.id}.mp4`);
    await renderClip({ project: options.project, beat, index, clip, durationSec: clipDuration, frameCount, width: spec.width, height: spec.height, fps: spec.fps });
    clips.push({ file: clip, baseDuration, clipDuration, frameCount });
  }
  const videoOnly = path.join(renderRoot, "video-only.mp4");
  if (transition.type === "cut" || clips.length === 1) {
    // H.264 stream-copy concat can retain B-frame timestamp references across a cut.
    // Normalize every clip, then concatenate and encode one deterministic video timeline.
    const inputs = clips.flatMap((clip) => ["-i", clip.file]);
    // Image-derived H.264 clips can preserve their source's non-square SAR.
    // Normalize before concat so a portrait still cannot reject the full master.
    const filters = clips.map((_, index) => `[${index}:v]setpts=PTS-STARTPTS,setsar=1[v${index}]`);
    const concatInputs = clips.map((_, index) => `[v${index}]`).join("");
    filters.push(`${concatInputs}concat=n=${clips.length}:v=1:a=0[cutVideo]`);
    await command("ffmpeg", [
      "-y", ...inputs, "-filter_complex", filters.join(";"), "-map", "[cutVideo]",
      "-r", String(spec.fps), "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", videoOnly
    ]);
  } else {
    const inputs = clips.flatMap((clip) => ["-i", clip.file]);
    const filters = clips.map((_, index) => `[${index}:v]setpts=PTS-STARTPTS,setsar=1[v${index}]`);
    let previous = "[v0]";
    let offset = clips[0].baseDuration;
    for (let index = 1; index < clips.length; index += 1) {
      const outputLabel = `x${index}`;
      filters.push(`${previous}[v${index}]xfade=transition=${transition.type}:duration=${transitionDuration.toFixed(3)}:offset=${offset.toFixed(3)}[${outputLabel}]`);
      previous = `[${outputLabel}]`;
      offset += clips[index].baseDuration;
    }
    await command("ffmpeg", [
      "-y", ...inputs, "-filter_complex", filters.join(";"), "-map", previous,
      "-r", String(spec.fps), "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", videoOnly
    ]);
  }
  const captions = await renderCaptionAssets({ beats: spec.beats, renderRoot, width: spec.width, height: spec.height });
  const captionedVideo = await burnCaptions({
    videoOnly,
    captions,
    durationSec: spec.durationSec,
    fps: spec.fps,
    renderRoot
  });
  await mkdir(path.dirname(output), { recursive: true });
  // Remotion/FFmpeg AAC output may carry encoder priming. Rebuild from the
  // approved source track on the measured timeline, rather than letting a
  // container-side `-shortest` decision shift the audio clock.
  await command("ffmpeg", [
    "-y", "-i", captionedVideo, "-i", audio, "-map", "0:v:0", "-map", "1:a:0",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "1",
    "-t", spec.durationSec.toFixed(3), "-movflags", "+faststart", output
  ]);
  const outputDuration = await duration(output);
  const srt = spec.beats
    .filter((beat) => String(beat.caption || "").trim())
    .map((beat, index) => `${index + 1}\n${srtTime(beat.startSec)} --> ${srtTime(beat.endSec)}\n${String(beat.caption).trim()}\n`)
    .join("\n");
  const subtitle = output.replace(/\.mp4$/i, ".srt");
  await writeFile(subtitle, srt);
  const manifest = {
    schemaVersion: "1.0",
    renderer: "render-video.mjs",
    mode: options.mode,
    renderedAt: new Date().toISOString(),
    timeline: options.timeline,
    timelineSha256: await hash(timelinePath),
    audio: { file: timeline.audioFile || "audio/narration.mp3", sha256: await hash(audio), durationSec: Number(audioDuration.toFixed(3)) },
    output: options.output,
    outputDurationSec: Number(outputDuration.toFixed(3)),
    transition: { type: transition.type, durationSec: transitionDuration },
    captions: {
      burnedIntoVideo: captions.length > 0,
      placement: captions.length > 0 ? "per-beat-safe-positioned" : "none",
      linePolicy: "source caption remains a single line; display supports one or two lines and may omit one terminal punctuation mark",
      entries: captions.map(({ startSec, endSec, text, displayLines, theme, style, pointSize, bounds }) => ({ startSec, endSec, text, displayLines, theme, style, pointSize, bounds }))
    },
    beats: spec.beats.map((beat) => ({ id: beat.id, startSec: beat.startSec, endSec: beat.endSec, sourceStatus: beat.sourceStatus || "" }))
  };
  await writeJson(output.replace(/\.mp4$/i, ".render.json"), manifest);
  console.log(JSON.stringify({ output: options.output, durationSec: manifest.outputDurationSec, subtitle: path.relative(options.project, subtitle) }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
