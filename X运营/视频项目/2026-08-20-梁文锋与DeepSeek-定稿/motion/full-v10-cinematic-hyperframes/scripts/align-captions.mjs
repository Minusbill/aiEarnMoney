import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const compositionDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const projectDir = resolve(compositionDir, "../..");
const narrationFile = resolve(projectDir, "production-docs/narration.txt");
const narrationManifestFile = resolve(projectDir, "production-docs/narration.json");
const captionsFile = resolve(projectDir, "production-docs/captions.json");
const transcriptFile = resolve(compositionDir, "assets/transcript-detailed-v10.json");
const audioFile = resolve(projectDir, "audio/narration.mp3");
const generatedCuesFile = resolve(compositionDir, "captions.generated.js");

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const round = (value) => Number(value.toFixed(3));

const chineseDigits = new Map([
  ["零", 0], ["〇", 0], ["一", 1], ["二", 2], ["两", 2], ["三", 3],
  ["四", 4], ["五", 5], ["六", 6], ["七", 7], ["八", 8], ["九", 9]
]);
const chineseUnits = new Map([["十", 10], ["百", 100], ["千", 1000], ["万", 10000], ["亿", 100000000]]);

function parseChineseNumber(text) {
  if (![...text].some((char) => chineseUnits.has(char))) {
    return [...text].map((char) => chineseDigits.get(char)).join("");
  }
  let total = 0;
  let section = 0;
  let digit = 0;
  for (const char of text) {
    if (chineseDigits.has(char)) {
      digit = chineseDigits.get(char);
      continue;
    }
    const unit = chineseUnits.get(char);
    if (unit < 10000) {
      section += (digit || 1) * unit;
    } else {
      section += digit;
      total += (section || 1) * unit;
      section = 0;
    }
    digit = 0;
  }
  return String(total + section + digit);
}

function normalizeUnits(text, metadataForRange) {
  const units = [];
  const chars = [...String(text)
    .replace(/[他她]/g, "它")
    .replace(/纪录/g, "记录")];
  const numeralPattern = /[零〇一二两三四五六七八九十百千万亿]/;
  for (let index = 0; index < chars.length;) {
    const char = chars[index];
    if (numeralPattern.test(char)) {
      let end = index + 1;
      while (end < chars.length && numeralPattern.test(chars[end])) end += 1;
      const normalized = parseChineseNumber(chars.slice(index, end).join(""));
      for (const output of normalized) {
        units.push({ value: output, ...metadataForRange(index, end) });
      }
      index = end;
      continue;
    }
    if (/^[\p{L}\p{N}]$/u.test(char)) {
      units.push({ value: char.toLocaleLowerCase("zh-CN"), ...metadataForRange(index, index + 1) });
    }
    index += 1;
  }
  return units;
}

function buildAuthoritativeUnits(text) {
  const offsets = [];
  let utf16Offset = 0;
  for (const char of text) {
    offsets.push(utf16Offset);
    utf16Offset += char.length;
  }
  offsets.push(utf16Offset);
  return normalizeUnits(text, (start, end) => ({
    sourceStart: offsets[start],
    sourceEnd: offsets[end]
  }));
}

const traditionalToSimplified = new Map([
  ["偉", "伟"], ["發", "发"], ["創", "创"], ["華", "华"], ["爾", "尔"],
  ["記", "记"], ["錄", "录"], ["週", "周"], ["佈", "布"], ["聽", "听"],
  ["豐", "锋"], ["廣", "广"], ["畢", "毕"], ["視", "视"], ["覺", "觉"],
  ["數", "数"], ["據", "据"], ["應", "应"], ["蘋", "苹"], ["競", "竞"],
  ["爭", "争"], ["檔", "档"], ["這", "这"], ["個", "个"], ["國", "国"],
  ["與", "与"], ["壓", "押"], ["團", "团"], ["隊", "队"], ["資", "资"],
  ["源", "源"], ["開", "开"], ["權", "权"], ["聲", "声"], ["錢", "钱"],
  ["學", "学"], ["從", "从"], ["萬", "万"], ["時", "时"], ["門", "门"],
  ["點", "点"], ["進", "进"], ["還", "还"], ["沒", "没"], ["讓", "让"],
  ["後", "后"], ["輪", "轮"], ["體", "体"], ["雲", "云"], ["軟", "软"],
  ["亞", "亚"], ["遜", "逊"], ["務", "务"], ["載", "载"], ["誰", "谁"],
  ["碩", "硕"], ["業", "业"], ["歷", "历"], ["隨", "随"], ["內", "内"],
  ["卻", "却"], ["訓", "训"], ["練", "练"], ["統", "统"], ["獨", "独"],
  ["變", "变"], ["麼", "么"], ["繼", "继"], ["悶", "闷"], ["賺", "赚"],
  ["調", "调"], ["難", "难"], ["輕", "轻"], ["員", "员"], ["屆", "届"],
  ["論", "论"], ["碼", "码"], ["護", "护"], ["擇", "择"], ["錶", "表"],
  ["勝", "胜"], ["負", "负"], ["產", "产"], ["類", "类"], ["測", "测"],
  ["將", "将"], ["綜", "综"], ["經", "经"], ["採", "采"], ["遠", "远"],
  ["處", "处"], ["寫", "写"], ["達", "达"], ["稱", "称"], ["單", "单"],
  ["億", "亿"], ["陣", "阵"], ["緣", "缘"], ["歸", "归"], ["規", "规"],
  ["為", "为"], ["訪", "访"], ["裡", "里"]
]);

function canonicalizeAsrToken(text) {
  const simplified = [...String(text || "")].map((char) => traditionalToSimplified.get(char) || char).join("");
  return simplified
    .replace(/Deep(?:seak|Sync)/gi, "DeepSeek")
    .replace(/Deep(?:Sig|Sync)/gi, "DeepSeek")
    .replace(/\bRE\b/g, "R1")
    .replace(/\bO1\b/g, "o1")
    .replace(/\bOE\b/g, "o1")
    .replace(/Spotnik/gi, "Sputnik")
    .replace(/\bMark\b/g, "Marc")
    .replace(/\bVios\b/g, "Vals")
    .replace(/LeaveBench/gi, "LiveBench")
    .replace(/梁文锋/g, "梁文锋")
    .replace(/[換换]方/g, "幻方")
    .replace(/百一[絲丝]木/g, "百亿私募")
    .replace(/[機机]身百亿私募/g, "跻身百亿私募")
    .replace(/战江/g, "湛江")
    .replace(/这大/g, "浙大")
    .replace(/引火/g, "萤火")
    .replace(/深度求锁/g, "深度求索")
    .replace(/归骨|规股/g, "硅谷")
    .replace(/首先是改/g, "首先是敢")
    .replace(/阵缘/g, "震源")
    .replace(/因为达/g, "英伟达")
    .replace(/推流|征留|徵留/g, "蒸馏")
    .replace(/以套/g, "一套")
    .replace(/以做/g, "一座")
    .replace(/量给/g, "亮给")
    .replace(/梁文峰/g, "梁文锋")
    .replace(/恢徒/g, "灰度")
    .replace(/介入/g, "接入")
    .replace(/LMA-?RENA/gi, "LMArena")
    .replace(/Vels/gi, "Vals")
    .replace(/Levbench/gi, "LiveBench")
    .replace(/接近/g, "接进")
    .replace(/^sig$/i, "Seek")
    .replace(/^sync$/i, "Seek")
    .replace(/^以$/, "一");
}

function buildAsrUnits(transcript) {
  const units = [];
  for (const segment of transcript.transcription) {
    const segmentText = canonicalizeAsrToken(segment.text);
    const startSec = Number(segment.offsets?.from) / 1000;
    const endSec = Number(segment.offsets?.to) / 1000;
    if (!segmentText || !Number.isFinite(startSec) || !Number.isFinite(endSec) || endSec <= startSec) continue;
    const segmentUnits = normalizeUnits(segmentText, (start, end) => {
      const count = [...segmentText].length;
      const span = endSec - startSec;
      return {
        startSec: startSec + span * (start / count),
        endSec: startSec + span * (end / count)
      };
    });
    units.push(...segmentUnits);
  }
  return units;
}

function alignExactMatches(authoritative, recognized) {
  const rows = authoritative.length + 1;
  const cols = recognized.length + 1;
  const costs = Array.from({ length: rows }, () => new Uint16Array(cols));
  const trace = Array.from({ length: rows }, () => new Uint8Array(cols));
  for (let row = 1; row < rows; row += 1) {
    costs[row][0] = row;
    trace[row][0] = 1;
  }
  for (let col = 1; col < cols; col += 1) {
    costs[0][col] = col;
    trace[0][col] = 2;
  }
  for (let row = 1; row < rows; row += 1) {
    for (let col = 1; col < cols; col += 1) {
      const equal = authoritative[row - 1].value === recognized[col - 1].value;
      const diagonal = costs[row - 1][col - 1] + (equal ? 0 : 1);
      const up = costs[row - 1][col] + 1;
      const left = costs[row][col - 1] + 1;
      const best = Math.min(diagonal, up, left);
      costs[row][col] = best;
      trace[row][col] = best === diagonal ? 0 : best === up ? 1 : 2;
    }
  }

  const mapping = new Map();
  let row = authoritative.length;
  let col = recognized.length;
  while (row > 0 || col > 0) {
    const direction = trace[row][col];
    if (row > 0 && col > 0 && direction === 0) {
      mapping.set(row - 1, {
        recognizedIndex: col - 1,
        exact: authoritative[row - 1].value === recognized[col - 1].value
      });
      row -= 1;
      col -= 1;
    } else if (row > 0 && (col === 0 || direction === 1)) {
      row -= 1;
    } else {
      col -= 1;
    }
  }
  return { mapping, editCost: costs[authoritative.length][recognized.length] };
}

function cueTiming(segment, authoritative, recognized, mapping) {
  const cueIndexes = [];
  for (let index = 0; index < authoritative.length; index += 1) {
    const unit = authoritative[index];
    if (unit.sourceStart >= segment.sourceTextStart && unit.sourceEnd <= segment.sourceTextEnd) {
      cueIndexes.push(index);
    }
  }
  const matches = cueIndexes
    .filter((index) => mapping.has(index))
    .map((index) => ({ ...mapping.get(index), unit: recognized[mapping.get(index).recognizedIndex] }));
  if (matches.length === 0) {
    throw new Error(`No timing matches for ${segment.id}: ${segment.text}`);
  }
  return {
    ...segment,
    startSec: round(Math.min(...matches.map(({ unit }) => unit.startSec))),
    endSec: round(Math.max(...matches.map(({ unit }) => unit.endSec))),
    alignment: {
      method: "authoritative_text_to_whisper_token_time",
      mappedUnits: matches.length,
      exactUnits: matches.filter(({ exact }) => exact).length,
      authoritativeUnits: cueIndexes.length,
      confidence: round(matches.filter(({ exact }) => exact).length / cueIndexes.length)
    }
  };
}

function addReadableBoundaries(segments, audioDurationSec) {
  const bounded = segments.map((segment, index) => {
    const previous = segments[index - 1];
    const next = segments[index + 1];
    const availableBefore = previous ? Math.max(0, segment.startSec - previous.endSec) : segment.startSec;
    const availableAfter = next ? Math.max(0, next.startSec - segment.endSec) : audioDurationSec - segment.endSec;
    let startSec = Math.max(previous?.endSec ?? 0, segment.startSec - Math.min(0.04, availableBefore / 3));
    let endSec = Math.min(next?.startSec ?? audioDurationSec, segment.endSec + Math.min(0.08, availableAfter / 3));
    const minimumBaseDuration = segment.alignment.authoritativeUnits * 0.92 / 8.5;
    let missingDuration = Math.max(0, minimumBaseDuration - (endSec - startSec));
    const roomBefore = Math.max(0, startSec - (previous?.endSec ?? 0));
    const expandBefore = Math.min(roomBefore, missingDuration / 2);
    startSec -= expandBefore;
    missingDuration -= expandBefore;
    const roomAfter = Math.max(0, (next?.startSec ?? audioDurationSec) - endSec);
    const expandAfter = Math.min(roomAfter, missingDuration);
    endSec += expandAfter;
    missingDuration -= expandAfter;
    startSec -= Math.min(Math.max(0, startSec - (previous?.endSec ?? 0)), missingDuration);
    return {
      ...segment,
      startSec: round(startSec),
      endSec: round(endSec)
    };
  });
  return bounded.map((segment, index) => {
    const previous = bounded[index - 1];
    const startSec = round(Math.max(segment.startSec, previous?.endSec ?? 0));
    return {
      ...segment,
      startSec,
      endSec: round(Math.max(segment.endSec, startSec))
    };
  });
}

function assertMonotonicCues(segments, audioDurationSec) {
  for (let index = 0; index < segments.length; index += 1) {
    const current = segments[index];
    const previous = segments[index - 1];
    if (current.endSec < current.startSec) {
      throw new Error(`Caption end precedes start: ${current.text}`);
    }
    if (previous && current.startSec < previous.startSec) {
      throw new Error(`Caption order reversed: ${previous.text} -> ${current.text}`);
    }
    if (current.endSec > audioDurationSec) {
      throw new Error(`Caption extends beyond narration: ${current.text}`);
    }
  }
}

const [narrationBuffer, narrationManifestBuffer, captionsBuffer, transcriptBuffer, audioBuffer] = await Promise.all([
  readFile(narrationFile),
  readFile(narrationManifestFile),
  readFile(captionsFile),
  readFile(transcriptFile),
  readFile(audioFile)
]);
const narrationText = narrationBuffer.toString("utf8");
const narrationManifest = JSON.parse(narrationManifestBuffer.toString("utf8"));
const captions = JSON.parse(captionsBuffer.toString("utf8"));
const transcript = JSON.parse(transcriptBuffer.toString("utf8"));
const authoritative = buildAuthoritativeUnits(narrationText);
const recognized = buildAsrUnits(transcript);
const { mapping, editCost } = alignExactMatches(authoritative, recognized);
const audioDurationSec = Number(narrationManifest.measured?.durationSec);
const audioSha256 = sha256(audioBuffer);
if (!Number.isFinite(audioDurationSec) || audioDurationSec <= 0) {
  throw new Error("正式旁白 manifest 缺少可用实测时长");
}
if (narrationManifest.measured?.sha256 !== audioSha256) {
  throw new Error("正式旁白 manifest 的 SHA 与 audio/narration.mp3 不一致");
}
const aligned = addReadableBoundaries(
  captions.segments.map((segment) => cueTiming(segment, authoritative, recognized, mapping)),
  audioDurationSec
);
assertMonotonicCues(aligned, audioDurationSec);
const minimumConfidence = Math.min(...aligned.map((segment) => segment.alignment.confidence));

if (minimumConfidence < 0.58) {
  const weakestCues = [...aligned]
    .sort((left, right) => left.alignment.confidence - right.alignment.confidence)
    .slice(0, 5)
    .map(({ id, text, alignment }) => ({ id, text, confidence: alignment.confidence }));
  throw new Error(`Alignment confidence too low: ${minimumConfidence}; weakest cues: ${JSON.stringify(weakestCues)}`);
}

const output = {
  ...captions,
  authoritativeTextSha256: sha256(narrationBuffer),
  asrTimingFile: "motion/full-v10-cinematic-hyperframes/assets/transcript-detailed-v10.json",
  asrTimingSha256: sha256(transcriptBuffer),
  timingMethod: "ASR timing_only: 只以 Whisper token 时间定位审核旁白；所有显示文字逐字来自审核旁白。",
  timingEvidence: {
    role: "timing_only",
    recognizedTextUsedAsCaption: false,
    audioFile: "audio/narration.mp3",
    audioSha256,
    audioDurationSec,
    transcriptFile: "motion/full-v10-cinematic-hyperframes/assets/transcript-detailed-v10.json",
    transcriptSha256: sha256(transcriptBuffer),
    engine: "whisper.cpp",
    model: "small",
    language: "zh",
    alignmentMethod: "global_character_alignment_with_token_timestamps",
    globalEditCost: editCost,
    minimumCueConfidence: minimumConfidence
  },
  segments: aligned
};

const cues = aligned.map((segment) => [segment.startSec, segment.endSec, segment.text]);
const generatedCues = `// Generated by scripts/align-captions.mjs from production-docs/captions.json.\nwindow.__CAPTION_CUES = ${JSON.stringify(cues, null, 2)};\n`;

await Promise.all([
  writeFile(captionsFile, `${JSON.stringify(output, null, 2)}\n`),
  writeFile(generatedCuesFile, generatedCues)
]);

console.log(JSON.stringify({
  cueCount: aligned.length,
  audioSha256: output.timingEvidence.audioSha256,
  transcriptSha256: output.timingEvidence.transcriptSha256,
  minimumCueConfidence: minimumConfidence,
  firstCue: aligned[0],
  lastCue: aligned.at(-1)
}, null, 2));
