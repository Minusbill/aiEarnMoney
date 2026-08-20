import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const narrationPath = path.join(projectRoot, "production-docs", "narration.txt");
const alignmentPath = path.join(projectRoot, "production-docs", "alignment", "v7-large-v3", "whisper-full.json");
const sourceAudio = path.join(projectRoot, "audio", "auditions", "xiaohe2-current-script-v7-single-request.mp3");
const finalAudio = path.join(projectRoot, "audio", "narration.mp3");
const outputMotion = path.join(projectRoot, "motion", "full-v1-hyperframes");
const durationSec = 263.568;

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

async function sha256File(relative) {
  return sha256(await readFile(path.join(projectRoot, relative)));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function mediaImagePath(beatIndex, key) {
  const extension = path.extname(assets[key].file) || ".png";
  return `.media/images/beat-${String(beatIndex).padStart(2, "0")}-${key}${extension}`;
}

function normalizeChar(char) {
  return /[\p{Script=Han}a-zA-Z0-9]/u.test(char) ? char.toLowerCase() : "";
}

function readTimestampMs(value) {
  const match = /^(\d+):(\d+):(\d+),(\d+)$/.exec(String(value || ""));
  if (!match) return 0;
  return (((Number(match[1]) * 60 + Number(match[2])) * 60 + Number(match[3])) * 1000) + Number(match[4]);
}

function sourceCharacters(text) {
  const chars = [];
  for (let rawIndex = 0; rawIndex < text.length; rawIndex += 1) {
    const normalized = normalizeChar(text[rawIndex]);
    if (normalized) chars.push({ normalized, rawIndex });
  }
  return chars;
}

function transcriptCharacters(transcription) {
  const chars = [];
  for (const segment of transcription) {
    for (const token of segment.tokens || []) {
      const tokenText = String(token.text || "").replace(/^\s+/u, "");
      if (!tokenText || /^\[_/u.test(tokenText)) continue;
      const startMs = readTimestampMs(token.timestamps?.from);
      const endMs = readTimestampMs(token.timestamps?.to);
      const visible = [...tokenText].filter((char) => normalizeChar(char));
      visible.forEach((char, index) => {
        const start = startMs + ((endMs - startMs) * index) / visible.length;
        const end = startMs + ((endMs - startMs) * (index + 1)) / visible.length;
        chars.push({ normalized: normalizeChar(char), startSec: start / 1000, endSec: end / 1000 });
      });
    }
  }
  return chars;
}

function alignSourceToTranscript(source, transcript) {
  const n = source.length;
  const m = transcript.length;
  const width = m + 1;
  const directions = new Uint8Array((n + 1) * (m + 1));
  let previous = new Uint16Array(width);
  let current = new Uint16Array(width);

  for (let j = 1; j <= m; j += 1) {
    previous[j] = j;
    directions[j] = 2;
  }
  for (let i = 1; i <= n; i += 1) {
    current[0] = i;
    directions[i * width] = 1;
    for (let j = 1; j <= m; j += 1) {
      const exact = source[i - 1].normalized === transcript[j - 1].normalized;
      const diagonal = previous[j - 1] + (exact ? 0 : 2);
      const deletion = previous[j] + 1;
      const insertion = current[j - 1] + 1;
      const offset = i * width + j;
      if (diagonal <= deletion && diagonal <= insertion) {
        current[j] = diagonal;
        directions[offset] = 0;
      } else if (deletion <= insertion) {
        current[j] = deletion;
        directions[offset] = 1;
      } else {
        current[j] = insertion;
        directions[offset] = 2;
      }
    }
    [previous, current] = [current, previous];
  }

  const map = new Array(n);
  let exactMatches = 0;
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const direction = directions[i * width + j];
    if (i > 0 && j > 0 && direction === 0) {
      map[i - 1] = transcript[j - 1];
      if (source[i - 1].normalized === transcript[j - 1].normalized) exactMatches += 1;
      i -= 1;
      j -= 1;
    } else if (i > 0 && (j === 0 || direction === 1)) {
      i -= 1;
    } else {
      j -= 1;
    }
  }
  return { map, exactMatches, distance: previous[m] };
}

function makeTextChunks(text) {
  const chunks = [];
  let offset = 0;
  for (const line of text.split(/(?<=\n)/u)) {
    const body = line.endsWith("\n") ? line.slice(0, -1) : line;
    const lineStart = offset;
    offset += line.length;
    if (!body.trim() || /^---+\s*$/u.test(body)) continue;
    let cursor = 0;
    const pieces = body.match(/[^，。！？；：]+[，。！？；：]?[”」』]?/gu) || [body];
    for (const piece of pieces) {
      if (!piece) continue;
      chunks.push({ text: piece, sourceTextStart: lineStart + cursor, sourceTextEnd: lineStart + cursor + piece.length });
      cursor += piece.length;
    }
  }
  return chunks;
}

function rangeTimes(sourceChars, alignedMap, rawStart, rawEnd) {
  const mapped = [];
  for (let index = 0; index < sourceChars.length; index += 1) {
    const sourceChar = sourceChars[index];
    if (sourceChar.rawIndex >= rawStart && sourceChar.rawIndex < rawEnd && alignedMap[index]) {
      mapped.push(alignedMap[index]);
    }
  }
  if (!mapped.length) return null;
  return {
    startSec: Math.min(...mapped.map((item) => item.startSec)),
    endSec: Math.max(...mapped.map((item) => item.endSec)),
    mappedChars: mapped.length
  };
}

function findRange(text, anchor, from = 0) {
  const start = text.indexOf(anchor, from);
  if (start < 0) throw new Error(`Cannot locate timeline anchor: ${anchor}`);
  return { start, end: start + anchor.length };
}

function displayCaption(text) {
  return text.replace(/[。！？]+([”」』]?)$/u, "$1");
}

function buildCaptionSegments(text, sourceChars, alignedMap) {
  const chunks = makeTextChunks(text);
  const segments = [];
  let previousEnd = 0;
  for (const chunk of chunks) {
    const timing = rangeTimes(sourceChars, alignedMap, chunk.sourceTextStart, chunk.sourceTextEnd);
    if (!timing) throw new Error(`No timing recovered for subtitle: ${chunk.text}`);
    const startSec = Math.max(previousEnd + 0.05, timing.startSec + 0.10);
    const endSec = Math.max(startSec + 0.38, timing.endSec + 0.14);
    segments.push({
      ...chunk,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(Math.min(endSec, durationSec).toFixed(3)),
      displayText: displayCaption(chunk.text),
      timingConfidence: Number((timing.mappedChars / [...chunk.text].filter((char) => normalizeChar(char)).length).toFixed(3))
    });
    previousEnd = endSec;
  }
  return segments;
}

function assetSource({ file, subjectId, subject, sourceAuthenticity, source, kind }) {
  return { file, subjectId, subject, sourceAuthenticity, source, kind };
}

const assets = {
  liang: assetSource({
    file: "assets/liangwenfeng-blue-podium-ifeng-source.png",
    subjectId: "liangwenfeng-public-photo",
    subject: "具名媒体报道中的梁文锋公开讲话形象",
    sourceAuthenticity: "reliable_media",
    source: "https://i.ifeng.com/c/8gsXDDgPZ8I",
    kind: "reliable_media_public_photo"
  }),
  whale: assetSource({
    file: "assets/deepseek-official-blue-whale-crop.png",
    subjectId: "deepseek-official-blue-whale",
    subject: "DeepSeek 官网蓝色鲸鱼图形标识",
    sourceAuthenticity: "official_public",
    source: "https://www.deepseek.com/",
    kind: "official_public_brand_asset_crop"
  }),
  zju: assetSource({
    file: "assets/official-pages/zju-liangwenfeng-education-record-official.png",
    subjectId: "zju-liangwenfeng-education",
    subject: "浙江大学资料中的梁文锋学历与机器视觉研究记录",
    sourceAuthenticity: "official_public",
    source: "http://www.ice.zju.edu.cn/redir.php?catalog_id=9&object_id=686299",
    kind: "official_public_page_crop"
  }),
  hf2019: assetSource({
    file: "assets/pilot-v13/high-flyer-history-2019-official.png",
    subjectId: "highflyer-history-2019",
    subject: "幻方官网 2019 年百亿量化与幻方 AI 节点",
    sourceAuthenticity: "official_public",
    source: "https://www.high-flyer.cn/history/",
    kind: "official_public_page_crop"
  }),
  hf2020: assetSource({
    file: "assets/official-pages/high-flyer-history-2020-official.png",
    subjectId: "highflyer-history-2020",
    subject: "幻方官网 2020 年萤火一号节点",
    sourceAuthenticity: "official_public",
    source: "https://www.high-flyer.cn/history/",
    kind: "official_public_page_crop"
  }),
  hf2021: assetSource({
    file: "assets/official-pages/high-flyer-history-2021-official.png",
    subjectId: "highflyer-history-2021",
    subject: "幻方官网 2021 年萤火二号节点",
    sourceAuthenticity: "official_public",
    source: "https://www.high-flyer.cn/history/",
    kind: "official_public_page_crop"
  }),
  r1Title: assetSource({
    file: "assets/deepseek-r1-official-paper-title-crop.png",
    subjectId: "deepseek-r1-official-paper",
    subject: "DeepSeek-R1 官方技术报告标题页",
    sourceAuthenticity: "official_public",
    source: "https://github.com/deepseek-ai/DeepSeek-R1",
    kind: "official_public_document_crop"
  }),
  r1Table: assetSource({
    file: "assets/official-pages/deepseek-r1-table4-official.png",
    subjectId: "deepseek-r1-table4",
    subject: "DeepSeek-R1 官方技术报告 Table 4 同表比较",
    sourceAuthenticity: "official_public",
    source: "https://github.com/deepseek-ai/DeepSeek-R1",
    kind: "official_public_document_crop"
  }),
  nature: assetSource({
    file: "ui-capture/nature-deepseek-r1-paper/full.png",
    subjectId: "nature-deepseek-r1-paper",
    subject: "Nature 页面中的 DeepSeek-R1 论文题名与发表信息",
    sourceAuthenticity: "official_public",
    source: "https://www.nature.com/articles/s41586-025-09422-z",
    kind: "official_public_page_capture"
  })
};

const beatBlueprints = [
  ["beat-01-global-attention", "2025 / 01 / 27", "一周进入全球视野", "2025 年 1 月 27 日", "ChatGPT。", "cover", ["liang", "whale"], "一张签收封面先建立人物、DeepSeek 与十六年问题。"],
  ["beat-02-r1-question", "2025 / 01", "R1 让更多人第一次听见", "一周前，这家杭州公司", "基础模型研究？", "release", ["r1Title", "liang"], "R1 标题页短读后，画面回到人物问题。"],
  ["beat-03-machine-vision", "1985 → 2010", "从机器视觉开始", "1985 年，梁文锋", "研究机器视觉。", "education", ["zju", "liang"], "浙江大学原页建立学历与机器视觉方向。"],
  ["beat-04-automated-trading", "2008", "算法进入市场", "后来，他把算法", "一点点试。", "route", ["liang"], "特征网格拉直为一条自动化交易数据线。"],
  ["beat-05-highflyer", "2015", "共同创立幻方量化", "2015 年，梁文锋", "万卡规模。", "history", ["hf2019"], "幻方官网 2019 节点短读，路线开始有算力刻度。"],
  ["beat-06-ai-system", "2019 → 2021", "量化公司里长出 AI 系统", "外界看到的是一家量化基金。", "DeepSeek 准备了起点。", "history-dual", ["hf2020", "hf2021"], "2020 与 2021 官网节点依次给路线增加训练系统与实验集群。"],
  ["beat-07-compute-pressure", "2022 → 2023", "算力门槛被抬高", "到 2022 年", "被抬高了。", "constraint", ["whale"], "主路线经过约束门，研究分支仍未出现。"],
  ["beat-08-branch", "2023", "一条路继续，一条路分开", "2023 年，量化业务", "幻方是出资方之一。", "branch", ["hf2019", "whale"], "沿用通过的 2023 分岔语法：量化主线继续运行，资源进入独立公司。"],
  ["beat-09-research-choice", "2023 / 07", "做研究，做探索", "新公司没有先追", "把这张券押在了研究上。", "quote", ["whale"], "访谈短引成为唯一阅读焦点，路线在此停稳。"],
  ["beat-10-young-team", "TEAM", "让年轻团队做难题", "DeepSeek 的成果", "年轻人。", "team", ["liang", "whale"], "人物照片退为组织锚点，研究节点从下向上聚拢。"],
  ["beat-11-open-research", "OPEN", "给试错，也把结果公开", "他招人只看", "团队身上。", "open", ["r1Title", "whale"], "研究节点聚拢后打开论文、代码与模型权重三条出口。"],
  ["beat-12-v2", "2024 / 05", "V2 先改变了价格", "2024 年 5 月", "跟着降价。", "model", ["whale"], "V2 节点把研究路线推入行业价格反应，但不显示新闻截图。"],
  ["beat-13-efficiency-question", "QUESTION", "卡更少，能不能训得足够强", "高端算力的获取", "足够强？", "constraint", ["whale"], "约束门收紧为训练效率问题，给 V3 留出因果入口。"],
  ["beat-14-v3-training", "V3", "一次正式训练的边界", "年底，V3 用它回答", "约 560 万美元。", "training", ["whale"], "用确定性数据台展示正式训练口径，不把成本外推为全部投入。"],
  ["beat-15-v3-boundary", "BOUNDARY", "这不是全部成本", "这笔钱只算", "推到多远。", "route", ["whale"], "账本边界先扣住，路线才继续走向 R1。"],
  ["beat-16-r1-table", "2025 / 01 / 20", "R1 走进同一张表", "2025 年 1 月 20 日", "也有项目落后。", "benchmark", ["r1Title", "r1Table"], "官方标题页只建立 R1，Table 4 随后短读并显示同表的正反差异。"],
  ["beat-17-r1-route", "R1", "不是总分，是进入讨论中心", "官方报告没有写", "攒了十六年。", "route-summary", ["r1Table", "whale"], "比较图收回到持续路线，避免把局部同表结果讲成全面胜负。"],
  ["beat-18-public-route", "2025", "代码和权重，把路线交出去", "2025 年，下载变化", "接住了这条路线。", "impact", ["whale"], "下载、市场与开发者是三层外部回应，不互相替代。"],
  ["beat-19-nature-capital", "2025 → 2026", "同行讨论与外部下注", "同年，R1 训练方法", "愿意为这条路线下注。", "nature", ["nature", "whale"], "Nature 页面只短读题名和发表信息；融资状态单列为外部回应。"],
  ["beat-20-decision", "THE DECISION", "把积累交给基础研究", "V2、V3、R1 都是团队", "基础研究。", "conclusion", ["liang", "whale"], "把团队成果与梁文锋的资源配置决定重新分开，回到人物主线。"],
  ["beat-21-statement", "2024 / QUOTE", "不永远处在跟随的位置", "他在 2024 年", "跟随的位置。", "quote", ["liang", "whale"], "人物原话落在一条已经走到台前的研究路上。"],
  ["beat-22-route-continues", "2026 / 08", "路线仍在更新", "到 2026 年 8 月", "来自中国的 AI 路线。", "final", ["whale", "r1Title"], "V4 只作为官方文档更新节点；最后回到论文、代码和向右的路线。"]
];

function asSeconds(value) {
  return Number(value.toFixed(3));
}

function buildBeats(text, sourceChars, alignedMap) {
  const beats = beatBlueprints.map(([id, year, title, startAnchor, endAnchor, visualType, assetKeys, visualTask], index) => {
    const start = findRange(text, startAnchor);
    const end = findRange(text, endAnchor, start.start);
    const startTiming = rangeTimes(sourceChars, alignedMap, start.start, start.end);
    const endTiming = rangeTimes(sourceChars, alignedMap, end.start, end.end);
    if (!startTiming || !endTiming) throw new Error(`No timing recovered for ${id}`);
    return {
      id,
      index: index + 1,
      year,
      title,
      startSec: asSeconds(startTiming.startSec),
      endSec: asSeconds(endTiming.endSec),
      narration: text.slice(start.start, end.end),
      visualTask,
      visualType,
      assetKeys,
      mainSubject: assets[assetKeys[0]].subject
    };
  });
  beats[0].startSec = 0;
  for (let index = 0; index < beats.length - 1; index += 1) {
    beats[index].endSec = Math.max(beats[index].endSec, asSeconds(beats[index + 1].startSec - 0.02));
  }
  beats.at(-1).endSec = durationSec;
  return beats;
}

function makeSourceAsset(key, hashes) {
  const asset = assets[key];
  return {
    ...asset,
    evidenceRole: "factual_subject",
    depictsClaimedObject: true,
    placeholder: false,
    fileSha256: hashes[asset.file],
    rightsBoundary: "只展示与本拍旁白直接对应的公开事实对象；不从该素材补推未写入台词的时间、人物动机、性能、估值或商业结论。"
  };
}

function motionFor(beat) {
  const motions = {
    cover: "cover-holds-then-route-activates",
    release: "evidence-lens-opens-then-retracts",
    education: "record-lens-opens-then-route-continues",
    route: "route-state-progresses-rightward",
    history: "official-history-lens-locks-to-route",
    "history-dual": "year-nodes-advance-on-one-route",
    constraint: "route-passes-through-constraint-gate",
    branch: "resources-branch-without-stopping-mainline",
    quote: "quote-resolves-into-held-route",
    team: "research-nodes-gather-into-team",
    open: "research-outputs-open-from-one-node",
    model: "model-node-unlocks-next-route-state",
    training: "training-boundary-builds-and-holds",
    benchmark: "paired-results-build-with-counterexample",
    "route-summary": "paired-results-fold-back-into-route",
    impact: "public-route-connects-to-developer-nodes",
    nature: "paper-lens-then-capital-layer-separates",
    conclusion: "portrait-recedes-while-team-route-remains",
    final: "route-extends-right-and-settles"
  };
  return motions[beat.visualType] || "route-state-progresses-rightward";
}

function buildShotRecipes(beats, hashes) {
  return {
    schemaVersion: "1.3",
    timingAuthority: "production-docs/timeline.json",
    methodBoundary: "全片候选按已签收的 2023 分岔语法扩展。真实资料只短读后回到同一条横向研究路线；图形、路线与数据台只解释关系，不替代人物、公司、网页或论文的事实对象。",
    shots: beats.map((beat, index) => {
      const sourceAssets = beat.assetKeys.map((key) => makeSourceAsset(key, hashes));
      const next = beats[index + 1];
      return {
        id: `full-shot-${String(index + 1).padStart(2, "0")}-${beat.id.replace(/^beat-\d+-/u, "")}`,
        timelineBeatId: beat.id,
        renderer: "hyperframes:motion/full-v1-hyperframes",
        narrativeAction: beat.visualTask,
        mainMotion: motionFor(beat),
        factualSubjects: sourceAssets.map((asset) => ({ id: asset.subjectId, label: asset.subject, assetFile: asset.file })),
        sourceAssets,
        startState: `研究路线停在 ${beat.year} 前一个已读节点，当前资料或关系尚未成为第一阅读点。`,
        endState: `${beat.title} 的事实对象或解释状态完整可读，路线保留并在切换前稳定停留。`,
        camera: {
          kind: "virtual-route-follow",
          vector: index === 0 ? "从封面左侧标题留白进入右侧人物，再落回下方横向路线。" : "沿横向研究路线向右推进；资料窗口建立后停止移动，退出时由同一节点交接到下一拍。"
        },
        sharedObjectIds: next ? ["research-route", `route-node-${index + 1}`] : ["research-route"],
        transitionOut: next ? {
          mechanism: "shared_element",
          sharedObjectId: "research-route",
          reason: "同一条横向研究路线贯穿相邻节拍；前一拍的资料窗口在下一拍可读状态建立前退为不可读。"
        } : {
          mechanism: "section_boundary",
          reason: "结尾只留下向右延伸的路线、论文与代码，作为全片稳定终态。"
        },
        hold: {
          minSec: 0.55,
          reviewFrames: [Math.max(0, Math.round((beat.endSec - 0.62) * 30))]
        },
        audioAnchor: {
          kind: "narration_v7_measured_audio",
          cue: `${beat.startSec.toFixed(3)}–${beat.endSec.toFixed(3)}：${beat.title}`
        }
      };
    })
  };
}

function visualMarkup(beat) {
  const firstAsset = assets[beat.assetKeys[0]];
  const firstSrc = mediaImagePath(beat.index, beat.assetKeys[0]);
  const secondAsset = beat.assetKeys[1] ? assets[beat.assetKeys[1]] : null;
  const secondSrc = secondAsset ? mediaImagePath(beat.index, beat.assetKeys[1]) : "";
  const isQuote = beat.visualType === "quote";
  const common = `
    <div class="beat-label${isQuote ? " beat-label--quote" : ""}"><span>${escapeHtml(beat.year)}</span><b>${escapeHtml(isQuote ? "访谈原话" : beat.title)}</b></div>
    <div class="beat-index">${String(beat.index).padStart(2, "0")}/22</div>`;
  if (beat.visualType === "cover") {
    return `<div class="cover-art" id="visual-${beat.index}"><img src=".media/images/beat-01-cover.png" alt="梁文锋与 DeepSeek 封面"></div>`;
  }
  if (beat.visualType === "branch") {
    return `${common}<div class="branch-stage scene-content" id="visual-${beat.index}">
      <div class="branch-mainline">幻方量化 · 继续运行</div>
      <div class="branch-line branch-main"></div><div class="branch-line branch-split"></div>
      <div class="branch-node">2023</div><div class="resource-chip chip-a">工程师</div><div class="resource-chip chip-b">算力</div>
      <div class="branch-target"><img src="${secondSrc}" alt="DeepSeek 官方蓝鲸"><b>深度求索</b><small>独立公司</small></div>
      <div class="branch-source">幻方官网历史页 / 梁文锋 2023 年访谈 / DeepSeek 官网</div>
    </div>`;
  }
  if (beat.visualType === "quote") {
    return `${common}<div class="quote-stage scene-content" id="visual-${beat.index}">
      <div class="quote-mark">“</div><div class="quote-copy">${beat.id.includes("statement") ? "中国 AI 不可能永远处在跟随的位置" : "做研究，做探索"}</div>
      <div class="quote-rule"></div><div class="quote-source">梁文锋访谈原话 · 文字短引</div>
      <img class="quote-whale" src="${firstSrc}" alt="DeepSeek 官方蓝鲸">
    </div>`;
  }
  if (beat.visualType === "benchmark") {
    return `${common}<div class="benchmark-stage scene-content" id="visual-${beat.index}">
      <div class="paired-bars"><span>同表比较</span><div><i style="--h:72%"></i><em style="--h:70%"></em></div><div><i style="--h:66%"></i><em style="--h:74%"></em></div><small>R1 蓝 / o1 灰 · 有接近项，也有落后项</small></div>
      <figure class="evidence-lens"><img src="${secondSrc}" alt="DeepSeek-R1 官方报告同表比较"><figcaption>DeepSeek 技术报告同表比较 / 非独立测评</figcaption></figure>
    </div>`;
  }
  if (["education", "history", "history-dual", "release", "nature"].includes(beat.visualType)) {
    const additional = beat.visualType === "history-dual" ? `<img class="secondary-evidence" src="${secondSrc}" alt="幻方官网历史页">` : "";
    return `${common}<div class="evidence-stage scene-content" id="visual-${beat.index}">
      <figure class="evidence-lens"><img src="${firstSrc}" alt="${escapeHtml(firstAsset.subject)}"><figcaption>${escapeHtml(firstAsset.subject)}</figcaption></figure>${additional}
    </div>`;
  }
  if (beat.visualType === "team") {
    return `${common}<div class="team-stage scene-content" id="visual-${beat.index}">
      <div class="team-route"></div><div class="team-node n1">应届生</div><div class="team-node n2">博士</div><div class="team-node n3">年轻研究者</div>
      <div class="team-core"><img src="${secondSrc}" alt="DeepSeek 官方蓝鲸"><span>团队成果</span></div>
    </div>`;
  }
  if (["model", "training", "constraint", "route", "route-summary", "impact", "open", "conclusion", "final"].includes(beat.visualType)) {
    const hasSecond = Boolean(secondSrc);
    const icon = `<img class="fact-mark" src="${firstSrc}" alt="${escapeHtml(firstAsset.subject)}">`;
    const modelDetails = beat.visualType === "training"
      ? `<div class="metric-band"><b>278.8 万</b><span>H800 GPU 小时</span><b>约 560 万美元</b><small>一次正式训练 / 非全部投入</small></div>`
      : beat.visualType === "impact"
        ? `<div class="route-exits"><span>论文</span><span>代码</span><span>模型权重</span></div>`
        : beat.visualType === "final"
          ? `<div class="route-exits"><span>V4-Flash</span><span>V4-Pro</span><span>仍在更新</span></div>`
          : `<div class="route-exits"><span>研究</span><span>工程</span><span>算力</span></div>`;
    return `${common}<div class="route-stage scene-content" id="visual-${beat.index}">${icon}
      <div class="route-diagram"><div class="route-track"></div><div class="route-current"></div><div class="route-point"></div></div>${modelDetails}
      ${hasSecond ? `<img class="small-evidence" src="${secondSrc}" alt="${escapeHtml(secondAsset.subject)}">` : ""}
    </div>`;
  }
  return `${common}<div class="route-stage scene-content" id="visual-${beat.index}"></div>`;
}

function buildHtml(beats, captions) {
  const beatMarkup = beats.map((beat) => `<section id="beat-${beat.index}" class="beat clip" data-start="${beat.startSec}" data-duration="${(beat.endSec - beat.startSec).toFixed(3)}" data-track-index="2">${visualMarkup(beat)}</section>`).join("\n");
  const captionMarkup = captions.map((caption, index) => `<section id="caption-${String(index + 1).padStart(2, "0")}" class="caption clip" data-layout-allow-caption-zone data-start="${caption.startSec}" data-duration="${Math.max(0.12, caption.endSec - caption.startSec).toFixed(3)}" data-track-index="10"><p>${escapeHtml(caption.displayText)}</p></section>`).join("\n");
  // Each new factual object is readable on its first active frame. The permanent route
  // already provides the visual handoff, so a delayed opacity reveal only creates a blank beat.
  const beatAnimations = beats.map((beat) => beat.index === 1
    ? `\n      tl.set("#visual-1", { x: 0, opacity: 1 }, 0);\n      tl.to("#visual-1", { opacity: 0, duration: 0.44, ease: "power1.out" }, ${(beat.endSec - 0.46).toFixed(3)});\n      tl.set("#visual-1", { opacity: 0 }, ${beats[1].startSec.toFixed(3)});`
    : `\n      tl.set("#visual-${beat.index}", { x: 0, opacity: 1 }, ${beat.startSec.toFixed(3)});`).join("");
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>梁文锋与 DeepSeek：十六年的深度求索</title>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
  <style>
    :root { --paper:#f4f4ee; --ink:#14201d; --muted:#596a62; --blue:#2f6fdb; --amber:#d6a12f; --red:#a7534b; --caption:#14201d; --line:#9caaa4; }
    * { box-sizing:border-box; } html,body { width:100%; height:100%; margin:0; overflow:hidden; background:#000; }
    @font-face { font-family:"PingFang SC"; src:local("PingFang SC"); }
    @font-face { font-family:"Hiragino Sans GB"; src:local("Hiragino Sans GB"); }
    @font-face { font-family:"Noto Sans CJK SC"; src:local("Noto Sans CJK SC"); }
    body { font-family:"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC",sans-serif; }
    #root { position:relative; width:1920px; height:1080px; overflow:hidden; color:var(--ink); }
    .stage-fill { position:absolute; inset:0; z-index:0; background:var(--paper); }
    .stage-fill::before { content:""; position:absolute; left:0; right:0; top:95px; height:4px; background:var(--ink); }
    .stage-fill::after { content:""; position:absolute; left:120px; right:120px; top:852px; height:1px; background:#c6cec9; }
    .film-meta { position:absolute; z-index:40; top:40px; left:120px; color:var(--muted); font:700 18px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; letter-spacing:0; }
    .film-name { position:absolute; z-index:40; top:40px; right:120px; color:var(--muted); font:700 17px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .route-svg { position:absolute; z-index:40; left:120px; top:785px; width:1680px; height:100px; overflow:visible; }
    .route-base { fill:none; stroke:#afbbb5; stroke-width:3; }
    .route-progress { fill:none; stroke:var(--blue); stroke-width:8; stroke-linecap:round; }
    .route-year { position:absolute; z-index:40; top:752px; color:var(--muted); font:800 18px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .route-year.y1 { left:120px; } .route-year.y2 { left:540px; } .route-year.y3 { left:940px; } .route-year.y4 { left:1335px; } .route-year.y5 { left:1724px; }
    .beat { position:absolute; z-index:10; inset:0; }
    .beat-label { position:absolute; z-index:4; top:142px; left:120px; display:flex; align-items:baseline; gap:22px; }
    .beat-label span { color:var(--blue); font:800 24px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .beat-label b { color:var(--ink); font-size:42px; line-height:1.08; letter-spacing:0; }
    .beat-index { position:absolute; z-index:4; top:154px; right:120px; color:var(--muted); font:700 17px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .scene-content, .cover-art { position:absolute; z-index:1; top:240px; left:120px; right:120px; height:460px; will-change:transform,opacity; }
    .cover-art { top:112px; left:0; right:0; height:640px; overflow:hidden; background:#e3e6e2; }
    .cover-art img { display:block; width:100%; height:100%; object-fit:cover; object-position:center; }
    .evidence-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .evidence-lens { position:absolute; top:0; right:0; width:820px; height:460px; margin:0; overflow:hidden; border:2px solid #adb9b2; border-radius:6px; background:#e8ece7; }
    .evidence-lens img { display:block; width:100%; height:100%; object-fit:cover; object-position:top center; filter:saturate(.68) contrast(.94); }
    .evidence-lens figcaption { position:absolute; left:0; bottom:0; right:0; padding:14px 20px; color:var(--paper); background:rgba(20,32,29,.86); font:700 18px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .secondary-evidence { position:absolute; top:160px; right:564px; width:320px; height:210px; object-fit:cover; border:2px solid #adb9b2; border-radius:6px; filter:saturate(.62); }
    .branch-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .branch-mainline { position:absolute; left:80px; top:290px; color:var(--muted); font-size:24px; font-weight:750; }
    .branch-line { position:absolute; height:0; border-top:8px solid var(--muted); transform-origin:left center; }
    .branch-main { left:80px; top:338px; width:1600px; } .branch-split { left:760px; top:334px; width:770px; border-color:var(--blue); transform:rotate(-18deg); }
    .branch-node { position:absolute; left:710px; top:288px; display:grid; place-items:center; width:100px; height:100px; border:8px solid var(--paper); border-radius:50%; color:var(--paper); background:var(--amber); font:900 23px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .resource-chip { position:absolute; display:grid; place-items:center; height:50px; padding:0 18px; border:2px solid var(--blue); border-radius:6px; color:var(--blue); background:var(--paper); font-size:22px; font-weight:800; }
    .chip-a { left:980px; top:236px; } .chip-b { left:1148px; top:182px; }
    .branch-target { position:absolute; right:190px; top:48px; width:236px; color:var(--blue); text-align:center; }
    .branch-target img { display:block; width:145px; height:104px; margin:0 auto 12px; object-fit:contain; } .branch-target b { display:block; font-size:34px; } .branch-target small { color:var(--muted); font:700 16px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .branch-source { position:absolute; left:80px; bottom:8px; color:var(--muted); font:650 16px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .quote-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .quote-mark { position:absolute; top:34px; left:36px; color:var(--amber); font:700 92px/.7 Georgia,serif; }
    .quote-copy { position:absolute; top:92px; left:100px; max-width:1130px; color:var(--ink); font-size:72px; line-height:1.18; font-weight:900; letter-spacing:0; }
    .quote-rule { position:absolute; top:300px; left:100px; width:800px; height:7px; background:var(--blue); } .quote-source { position:absolute; top:338px; left:100px; color:var(--muted); font:700 20px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .quote-whale { position:absolute; right:70px; top:55px; width:250px; height:220px; object-fit:contain; opacity:.95; }
    .team-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .team-route { position:absolute; left:120px; top:255px; width:1120px; border-top:8px solid var(--blue); } .team-node { position:absolute; display:grid; place-items:center; width:176px; height:80px; border:2px solid #9bb0a7; border-radius:6px; color:var(--ink); background:var(--paper); font-size:23px; font-weight:800; }
    .n1{left:160px;top:120px}.n2{left:440px;top:300px}.n3{left:735px;top:120px}.team-core{position:absolute;right:115px;top:94px;width:260px;text-align:center;color:var(--blue);font-size:30px;font-weight:900}.team-core img{display:block;width:210px;height:160px;object-fit:contain;margin:auto}.team-core span{display:block;margin-top:6px}
    .route-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .fact-mark { position:absolute; top:54px; left:45px; width:220px; height:160px; object-fit:contain; }
    .route-diagram { position:absolute; left:330px; right:120px; top:172px; height:150px; }
    .route-track,.route-current { position:absolute; top:72px; left:0; right:0; height:0; border-top:9px solid #b4c0ba; } .route-current{right:auto;width:68%;border-color:var(--blue)} .route-point{position:absolute;top:43px;left:65%;width:66px;height:66px;border:8px solid var(--paper);border-radius:50%;background:var(--amber)}
    .route-exits { position:absolute; left:360px; top:350px; display:flex; gap:18px; } .route-exits span { min-width:144px; padding:13px 19px; border:2px solid #aab8b1; border-radius:6px; color:var(--ink); background:var(--paper); font-size:22px; font-weight:800; text-align:center; }
    .metric-band { position:absolute; left:330px; top:342px; display:flex; align-items:baseline; gap:18px; color:var(--ink); } .metric-band b { color:var(--blue); font:900 44px/1 ui-monospace,SFMono-Regular,Menlo,monospace; } .metric-band span { font-size:23px; font-weight:800; } .metric-band small { position:absolute; top:60px; left:0; color:var(--muted); font-size:18px; font-weight:700; }
    .small-evidence { position:absolute; right:0; top:12px; width:330px; height:220px; object-fit:cover; object-position:top; border:2px solid #aab8b1; border-radius:6px; filter:saturate(.64); }
    .benchmark-stage { position:absolute; top:0; left:0; right:0; height:490px; }
    .paired-bars { position:absolute; top:74px; left:60px; width:650px; color:var(--ink); } .paired-bars>span { color:var(--blue); font:800 20px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }.paired-bars>div{display:inline-flex;align-items:end;gap:12px;width:250px;height:190px;margin:35px 35px 0 0;border-bottom:5px solid #9eaca5}.paired-bars i,.paired-bars em{display:block;width:72px;height:var(--h);background:var(--blue);}.paired-bars em{background:#7e8a85}.paired-bars small{display:block;margin-top:28px;color:var(--muted);font-size:20px;font-weight:700}.benchmark-stage .evidence-lens{width:760px;right:0;top:0}
    /* Scene-specific selectors define their internals. This rule reserves one shared visual zone beneath the chapter header. */
    #root .scene-content { top:240px; left:120px; right:120px; height:460px; }
    .caption-belt { position:absolute; z-index:80; left:0; right:0; bottom:0; height:162px; border-top:6px solid var(--blue); background:var(--caption); }
    .caption-meta { position:absolute; z-index:82; left:120px; bottom:124px; color:#cbd4ce; font:700 16px/1 ui-monospace,SFMono-Regular,Menlo,monospace; }
    .caption { position:absolute; z-index:85; left:0; right:0; bottom:0; height:162px; display:flex; align-items:center; justify-content:center; padding:34px 130px 20px; color:var(--paper); text-align:center; font-size:43px; font-weight:650; line-height:1.28; letter-spacing:0; }
    .caption p { max-width:1650px; margin:0; }
  </style>
</head>
<body>
  <main id="root" data-composition-id="liang-deepseek-full-v1" data-start="0" data-duration="${durationSec}" data-width="1920" data-height="1080">
    <div class="stage-fill"></div><div class="film-meta">纯纯 AI · 人物故事</div><div class="film-name">梁文锋与 DeepSeek</div>
    <div class="route-year y1">2008</div><div class="route-year y2">2015</div><div class="route-year y3">2023</div><div class="route-year y4">2025</div><div class="route-year y5">2026</div>
    <svg class="route-svg" viewBox="0 0 1680 100" aria-hidden="true"><path class="route-base" d="M0 50 H1680"></path><path id="route-progress" class="route-progress" d="M0 50 H1680"></path></svg>
    ${beatMarkup}
    <div class="caption-belt" data-layout-allow-caption-zone></div><div class="caption-meta" data-layout-allow-caption-zone>NARRATION · 字幕逐字来自审定稿</div>
    ${captionMarkup}
    <audio id="narration" class="clip" src=".media/audio/narration.mp3" data-start="0" data-duration="${durationSec}" data-track-index="30" data-volume="1"></audio>
  </main>
  <script>
    window.__timelines = window.__timelines || {};
    const route = document.getElementById("route-progress");
    const length = route.getTotalLength();
    route.style.strokeDasharray = length + " " + length;
    route.style.strokeDashoffset = String(length);
    const tl = gsap.timeline({ paused: true });
    tl.to(route, { strokeDashoffset: 0, duration: ${durationSec - 1}, ease: "none" }, 0.4);${beatAnimations}
    tl.seek(0);
    window.__timelines["liang-deepseek-full-v1"] = tl;
  </script>
</body>
</html>`;
}

async function main() {
  const [narration, rawAlignment] = await Promise.all([readFile(narrationPath, "utf8"), readFile(alignmentPath, "utf8")]);
  const alignment = JSON.parse(rawAlignment);
  const source = sourceCharacters(narration);
  const transcript = transcriptCharacters(alignment.transcription || []);
  const { map, exactMatches, distance } = alignSourceToTranscript(source, transcript);
  const captions = buildCaptionSegments(narration, source, map);
  const beats = buildBeats(narration, source, map);
  const hashes = {};
  for (const asset of Object.values(assets)) hashes[asset.file] = await sha256File(asset.file);
  const narrationSha = await sha256File("production-docs/narration.txt");
  const alignmentSha = sha256(rawAlignment);
  const audioSha = await sha256File("audio/auditions/xiaohe2-current-script-v7-single-request.mp3");

  const captionsDocument = {
    schemaVersion: "1.0",
    timingStatus: "candidate_whisper_token_alignment",
    authoritativeText: "production-docs/narration.txt",
    authoritativeTextSha256: narrationSha,
    sourceDerivation: "每条显示字幕逐字连续摘自 narration.txt。Whisper large-v3 原始 token 仅用于定位句群开口和收尾；识别错误的专名、型号和数字不进入显示文字。每条字幕在实际开口后约 0.10 秒进入。",
    timingEvidence: {
      role: "timing_only",
      file: "production-docs/alignment/v7-large-v3/whisper-full.json",
      fileSha256: alignmentSha,
      model: "whisper.cpp large-v3",
      audioFile: "audio/narration.mp3",
      audioSha256: audioSha,
      alignmentMethod: "source-to-token dynamic alignment; source text stays authoritative"
    },
    segments: captions.map(({ displayText, timingConfidence, ...segment }) => segment)
  };

  const timeline = {
    schemaVersion: "1.3",
    status: "candidate_pending_full_human_review",
    renderer: "hyperframes:motion/full-v1-hyperframes",
    width: 1920,
    height: 1080,
    fps: 30,
    durationSec,
    timingAuthority: "audio/narration.mp3（当前 v7 单请求 xiaohe2 候选）",
    openingPreRollSec: 0,
    audio: {
      file: "audio/narration.mp3",
      fileSha256: audioSha,
      sourceAudio: "audio/auditions/xiaohe2-current-script-v7-single-request.mp3",
      sourceAudioSha256: audioSha,
      durationSec,
      voice: "xiaohe2",
      selectionBoundary: "用户已确认小何 A / pitch 0 为声纹基线；此文件仍待开头、中段、结尾全片人工试听，不能视为正式发布旁白。"
    },
    captionContract: {
      contract: "caption-source-proof@1",
      authoritativeText: "production-docs/narration.txt",
      sourceRole: "reviewed_narration",
      captionsFile: "production-docs/captions.json",
      asr: {
        role: "timing_only",
        file: "production-docs/alignment/v7-large-v3/whisper-full.json",
        fileSha256: alignmentSha,
        model: "whisper.cpp large-v3"
      },
      displayRule: "白字，固定深色底部安全带；不覆盖真实资料、路线标签、原始网页文字或可能存在的原始视频字幕。"
    },
    beats
  };

  const packageJson = {
    name: "liang-deepseek-full-v1-hyperframes",
    private: true,
    type: "module",
    scripts: {
      dev: "npx --yes hyperframes@0.8.3 preview",
      check: "npx --yes hyperframes@0.8.3 check",
      render: "npx --yes hyperframes@0.8.3 render"
    }
  };
  const hyperframesJson = { "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json", registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry", media: { autoProxy: true }, authoringSkill: "general-video" };
  const timingReport = {
    schemaVersion: "1.0",
    audio: "audio/narration.mp3",
    audioSha256: audioSha,
    alignment: "production-docs/alignment/v7-large-v3/whisper-full.json",
    alignmentSha256: alignmentSha,
    sourceCharacters: source.length,
    transcriptCharacters: transcript.length,
    exactCharacterMatches: exactMatches,
    exactMatchRate: Number((exactMatches / source.length).toFixed(4)),
    editDistance: distance,
    note: "ASR 字词不作为字幕正文。自动定位覆盖完整候选音频；全片字幕与节奏仍待人工听看。"
  };

  const mediaImages = path.join(outputMotion, ".media", "images");
  const mediaAudio = path.join(outputMotion, ".media", "audio");
  await Promise.all([mkdir(mediaImages, { recursive: true }), mkdir(mediaAudio, { recursive: true })]);
  await cp(sourceAudio, finalAudio);
  await cp(finalAudio, path.join(mediaAudio, "narration.mp3"));
  await cp(path.join(projectRoot, "assets", "cover-single-subject-v5-1920x1080.png"), path.join(mediaImages, "beat-01-cover.png"));
  for (const beat of beats) {
    for (const key of beat.assetKeys) {
      await cp(path.join(projectRoot, assets[key].file), path.join(outputMotion, mediaImagePath(beat.index, key)));
    }
  }
  await Promise.all([
    writeFile(path.join(projectRoot, "production-docs", "captions.json"), `${JSON.stringify(captionsDocument, null, 2)}\n`),
    writeFile(path.join(projectRoot, "production-docs", "timeline.json"), `${JSON.stringify(timeline, null, 2)}\n`),
    writeFile(path.join(projectRoot, "production-docs", "shot-recipes.json"), `${JSON.stringify(buildShotRecipes(beats, hashes), null, 2)}\n`),
    writeFile(path.join(projectRoot, "production-docs", "alignment", "v7-large-v3", "timing-report.json"), `${JSON.stringify(timingReport, null, 2)}\n`),
    writeFile(path.join(outputMotion, "package.json"), `${JSON.stringify(packageJson, null, 2)}\n`),
    writeFile(path.join(outputMotion, "hyperframes.json"), `${JSON.stringify(hyperframesJson, null, 2)}\n`),
    writeFile(path.join(outputMotion, "index.html"), buildHtml(beats, captions))
  ]);
  console.log(JSON.stringify({ durationSec, captions: captions.length, beats: beats.length, exactMatchRate: timingReport.exactMatchRate, outputMotion: path.relative(projectRoot, outputMotion) }, null, 2));
}

main().catch((error) => { console.error(error.stack || error); process.exitCode = 1; });
