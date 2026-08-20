import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceTextPath = path.join(projectRoot, "production-docs", "narration.txt");
// This compact transcript is aligned to the current 187.008s narration take.
// The source script remains authoritative; this file supplies timing only.
const transcriptPath = path.join(projectRoot, "production-docs", "rebuild-v8-threejs", "alignment", "transcript.json");
const outputDocs = path.join(projectRoot, "production-docs", "rebuild-v8-threejs");
const outputMotion = path.join(projectRoot, "motion", "full-v2-threejs-hyperframes");
const outputMedia = path.join(outputMotion, ".media");
const audioPath = path.join(projectRoot, "audio", "narration.mp3");
const durationSec = 187.008;

const assets = {
  cover: {
    file: "assets/cover-single-subject-v5-1920x1080.png",
    output: "cover.png",
    source: "production-docs/cover.json",
    role: "已签收的梁文锋与 DeepSeek 根封面"
  },
  liang: {
    file: "assets/liangwenfeng-blue-podium-ifeng-source.png",
    output: "liangwenfeng-public-photo.png",
    source: "https://i.ifeng.com/c/8gsXDDgPZ8I",
    role: "梁文锋具名媒体公开讲话形象"
  },
  whale: {
    file: "assets/deepseek-official-blue-whale-crop.png",
    output: "deepseek-official-whale.png",
    source: "https://www.deepseek.com/",
    role: "DeepSeek 官网蓝色鲸鱼标识"
  }
};

const chapters = [
  { id: "opening", label: "01 / DEEPSEEK 时刻", start: null, endAnchor: "做出 DeepSeek 的人，是谁？", motion: "签收封面建立人物与对象；市场反应由自制三维事件场收束到人物问题。" },
  { id: "person", label: "02 / 从机器视觉出发", startAnchor: "1985 年，梁文锋", endAnchor: "一点点试。", motion: "真实人物照片停稳；机器视觉网格在三维路线中变成数据流。" },
  { id: "highflyer", label: "03 / 幻方积累", startAnchor: "2015 年，梁文锋", endAnchor: "一座计算集群。", motion: "年份钉与资源总线由左至右积累，关系图替代官网历史截图。" },
  { id: "branch", label: "04 / 2023 的选择", startAnchor: "2023 年，梁文锋", endAnchor: "押在了研究上。", motion: "量化主线继续，金色决定节点将一部分资源引到独立蓝色研究支线。" },
  { id: "team", label: "05 / 年轻团队与开源", startAnchor: "他定方向、找人、调资源", endAnchor: "把地基亮给所有人。", motion: "研究节点聚集成团队网络，再打开论文、代码与权重三个出口。" },
  { id: "models", label: "06 / V2、V3、R1", startAnchor: "2024 年，V2、V3", endAnchor: "再到这一刻。", motion: "三个版本节点沿同一空间路线依次点亮，不用模型网页或参数截图。" },
  { id: "impact", label: "07 / 世界如何回应", startAnchor: "2025 年 9 月，R1", endAnchor: null, motion: "Nature、Artificial Analysis 与 Vals AI 三项成果按旁白逐项聚焦，落定为路线钉；资本状态只作为较弱的外部反馈，最后退回论文、代码和持续向右的路线。" }
];

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function normalize(char) {
  return /[\p{Script=Han}a-zA-Z0-9]/u.test(char) ? char.toLowerCase() : "";
}

function sourceCharacters(text) {
  const result = [];
  for (let rawIndex = 0; rawIndex < text.length; rawIndex += 1) {
    const value = normalize(text[rawIndex]);
    if (value) result.push({ rawIndex, value });
  }
  return result;
}

function transcriptCharacters(transcript) {
  const result = [];
  const segments = Array.isArray(transcript) ? transcript : Object.values(transcript.transcription || {});
  for (const segment of segments) {
    const segmentStart = Number(segment.start ?? segment.offsets?.from / 1000 ?? 0);
    const segmentEnd = Number(segment.end ?? segment.offsets?.to / 1000 ?? segmentStart);
    if (Array.isArray(segment.tokens) && segment.tokens.length) {
      for (const token of segment.tokens) {
        const tokenText = String(token.text || "");
        if (/^\[.*\]$/u.test(tokenText)) continue;
        const chars = [...tokenText].filter(normalize);
        if (!chars.length) continue;
        const tokenStart = Number(token.offsets?.from ?? 0) / 1000;
        const tokenEnd = Number(token.offsets?.to ?? 0) / 1000;
        const start = Number.isFinite(tokenStart) && tokenEnd > tokenStart ? tokenStart : segmentStart;
        const end = Number.isFinite(tokenStart) && tokenEnd > tokenStart ? tokenEnd : Math.min(segmentEnd, start + 0.12);
        chars.forEach((char, index) => {
          const charStart = start + ((end - start) * index) / chars.length;
          const charEnd = start + ((end - start) * (index + 1)) / chars.length;
          result.push({ value: normalize(char), startSec: charStart, endSec: charEnd });
        });
      }
      continue;
    }
    const chars = [...String(segment.text || "")].filter(normalize);
    chars.forEach((char, index) => {
      const start = segmentStart + ((segmentEnd - segmentStart) * index) / chars.length;
      const end = segmentStart + ((segmentEnd - segmentStart) * (index + 1)) / chars.length;
      result.push({ value: normalize(char), startSec: start, endSec: end });
    });
  }
  return result;
}

function align(source, transcript) {
  const n = source.length;
  const m = transcript.length;
  const width = m + 1;
  const directions = new Uint8Array((n + 1) * width);
  let previous = new Uint16Array(width);
  let current = new Uint16Array(width);
  for (let column = 1; column <= m; column += 1) {
    previous[column] = column;
    directions[column] = 2;
  }
  for (let row = 1; row <= n; row += 1) {
    current[0] = row;
    directions[row * width] = 1;
    for (let column = 1; column <= m; column += 1) {
      const exact = source[row - 1].value === transcript[column - 1].value;
      const diagonal = previous[column - 1] + (exact ? 0 : 2);
      const deletion = previous[column] + 1;
      const insertion = current[column - 1] + 1;
      const offset = row * width + column;
      if (diagonal <= deletion && diagonal <= insertion) {
        current[column] = diagonal;
        directions[offset] = 0;
      } else if (deletion <= insertion) {
        current[column] = deletion;
        directions[offset] = 1;
      } else {
        current[column] = insertion;
        directions[offset] = 2;
      }
    }
    [previous, current] = [current, previous];
  }
  const map = new Array(n);
  let exactMatches = 0;
  let row = n;
  let column = m;
  while (row > 0 || column > 0) {
    const direction = directions[row * width + column];
    if (row > 0 && column > 0 && direction === 0) {
      map[row - 1] = transcript[column - 1];
      if (source[row - 1].value === transcript[column - 1].value) exactMatches += 1;
      row -= 1;
    } else if (row > 0 && (column === 0 || direction === 1)) {
      row -= 1;
    } else {
      column -= 1;
    }
  }
  return { map, exactMatches, distance: previous[m] };
}

function timingForRange(source, alignedMap, start, end) {
  const matches = [];
  source.forEach((char, index) => {
    if (char.rawIndex >= start && char.rawIndex < end && alignedMap[index]) matches.push(alignedMap[index]);
  });
  if (!matches.length) {
    // ASR can mis-hear proper nouns (for example DeepSeek/R1). Bridge the
    // short unmapped span with its nearest timed neighbors instead of
    // dropping the caption or inventing a new clock.
    const before = source.findLastIndex((char, index) => char.rawIndex < start && alignedMap[index]);
    const after = source.findIndex((char, index) => char.rawIndex >= end && alignedMap[index]);
    const startSec = before >= 0 ? alignedMap[before].endSec : 0;
    const endSec = after >= 0 ? alignedMap[after].startSec : durationSec;
    return { startSec, endSec: Math.max(endSec, startSec + 0.18), matches: 0 };
  }
  return {
    startSec: Math.min(...matches.map((match) => match.startSec)),
    endSec: Math.max(...matches.map((match) => match.endSec)),
    matches: matches.length
  };
}

function findAnchor(text, anchor, from = 0) {
  const start = text.indexOf(anchor, from);
  if (start < 0) throw new Error(`Cannot locate anchor: ${anchor}`);
  return { start, end: start + anchor.length };
}

function makeCaptionChunks(text) {
  const chunks = [];
  let position = 0;
  for (const line of text.split(/(?<=\n)/u)) {
    const body = line.endsWith("\n") ? line.slice(0, -1) : line;
    const lineStart = position;
    position += line.length;
    if (!body.trim() || /^---+\s*$/u.test(body)) continue;
    const pieces = body.match(/[^，。！？；：]+[，。！？；：]?[”」』]?/gu) || [body];
    let localOffset = 0;
    for (const piece of pieces) {
      if (!piece.trim()) continue;
      chunks.push({ text: piece, start: lineStart + localOffset, end: lineStart + localOffset + piece.length });
      localOffset += piece.length;
    }
  }
  return chunks;
}

function displayCaption(text) {
  return text.replace(/[。！？]+([”」』]?)$/u, "$1");
}

function buildCaptions(text, source, alignedMap) {
  const raw = makeCaptionChunks(text).map((chunk) => {
    const timing = timingForRange(source, alignedMap, chunk.start, chunk.end);
    // Enter slightly ahead of the ASR boundary so the caption is readable on the first spoken syllable.
    // The timing map remains authoritative; this small lead only compensates for visual reading latency.
    return { ...chunk, rawStart: Math.max(0.08, timing.startSec - 0.12), rawEnd: timing.endSec + 0.045, confidence: timing.matches / [...chunk.text].filter(normalize).length };
  });
  let previousEnd = 0;
  return raw.map((caption, index) => {
    const next = raw[index + 1];
    const startSec = Math.max(previousEnd + 0.025, caption.rawStart);
    const nextStart = next ? next.rawStart : durationSec;
    const endSec = Math.min(Math.max(startSec + 0.38, caption.rawEnd), Math.max(startSec + 0.38, nextStart - 0.025), durationSec);
    previousEnd = endSec;
    return {
      id: `caption-${String(index + 1).padStart(3, "0")}`,
      text: caption.text,
      displayText: displayCaption(caption.text),
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      timingConfidence: Number(caption.confidence.toFixed(3))
    };
  });
}

function buildChapters(text, source, alignedMap) {
  const result = chapters.map((chapter, index) => {
    const startSec = index === 0 ? 0 : timingForRange(source, alignedMap, findAnchor(text, chapter.startAnchor).start, findAnchor(text, chapter.startAnchor).end).startSec;
    return { ...chapter, startSec: Number(startSec.toFixed(3)) };
  });
  return result.map((chapter, index) => {
    const sourceEnd = chapter.endAnchor ? timingForRange(source, alignedMap, findAnchor(text, chapter.endAnchor, index ? findAnchor(text, chapter.startAnchor).start : 0).start, findAnchor(text, chapter.endAnchor, index ? findAnchor(text, chapter.startAnchor).start : 0).end).endSec : durationSec;
    const nextStart = result[index + 1]?.startSec ?? durationSec;
    return { ...chapter, endSec: Number(Math.max(sourceEnd, nextStart - 0.02).toFixed(3)) };
  });
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function captionMarkup(captions) {
  return captions.map((caption) => `<section id="${caption.id}" class="caption clip" data-layout-allow-caption-zone data-start="${caption.startSec}" data-duration="${Math.max(0.12, caption.endSec - caption.startSec).toFixed(3)}" data-track-index="12"><p>${escapeHtml(caption.displayText)}</p></section>`).join("\n");
}

function sceneMarkup() {
  return `
    <section id="scene-opening" class="scene scene-opening">
      <div class="scene-surface opener-cover"><img src=".media/images/cover.png" alt="梁文锋与 DeepSeek 已签收封面"></div>
      <div class="scene-surface opening-event">
        <div class="event-label">2025 / 01 / 27</div><div class="event-value">5930<span>亿美元</span></div>
        <div class="event-rule"></div><div class="event-note">市场反应 / Reuters</div>
        <div class="event-pin pin-a"></div><div class="event-pin pin-b"></div><div class="event-pin pin-c"></div>
        <div class="opening-question">做出 DeepSeek 的人是谁？</div>
      </div>
    </section>
    <section id="scene-person" class="scene scene-person">
      <div class="scene-heading"><span>1985 → 2010</span><b>从机器视觉出发</b></div>
      <div class="scene-surface portrait-layout">
        <div class="portrait-copy"><div class="year-stack"><strong>1985</strong><span>广东湛江</span></div><div class="year-stack"><strong>2003</strong><span>浙江大学</span></div><div class="year-stack focus"><strong>2010</strong><span>机器视觉</span></div></div>
        <figure class="portrait-frame"><img src=".media/images/liangwenfeng-public-photo.png" alt="梁文锋公开讲话照片"><figcaption>梁文锋公开讲话形象 / 具名媒体</figcaption></figure>
        <div class="vision-grid"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><small>视觉 → 数据 → 模型</small></div>
      </div>
    </section>
    <section id="scene-highflyer" class="scene scene-highflyer">
      <div class="scene-heading"><span>2015 → 2021</span><b>量化里攒下的能力</b></div>
      <div class="scene-surface resource-stage">
        <div class="resource-node r-one"><strong>2015</strong><span>幻方量化</span></div><div class="resource-node r-two"><strong>2019</strong><span>幻方 AI</span></div><div class="resource-node r-three"><strong>2021</strong><span>萤火集群</span></div>
        <div class="resource-bus"></div><div class="resource-tags"><span>AI 团队</span><span>训练系统</span><span>计算集群</span></div>
        <div class="resource-note">同一条路，不同层的积累</div>
      </div>
    </section>
    <section id="scene-branch" class="scene scene-branch">
      <div class="scene-heading"><span>2023 / 07</span><b>把积累押向研究</b></div>
      <div class="scene-surface branch-stage">
        <div class="branch-main-label">幻方量化 <small>继续</small></div><div class="branch-main"></div><div class="decision-node">2023</div>
        <div class="branch-blue"></div><div class="branch-target"><img src=".media/images/deepseek-official-whale.png" alt="DeepSeek 官方鲸鱼标识"><strong>独立 DeepSeek</strong><span>研究路线</span></div>
        <div class="branch-chip chip-one">工程能力</div><div class="branch-chip chip-two">算力</div><div class="branch-source">幻方是出资方之一</div>
        <blockquote>做研究，做探索</blockquote><cite>梁文锋 2023 年访谈短引</cite>
      </div>
    </section>
    <section id="scene-team" class="scene scene-team">
      <div class="scene-heading"><span>TEAM / OPEN</span><b>年轻团队，把结果公开</b></div>
      <div class="scene-surface team-stage">
        <div class="team-node node-idea">想法</div><div class="team-node node-curiosity">好奇心</div><div class="team-node node-compute">算力</div><div class="team-node node-people">年轻团队</div><div class="team-core">研究问题</div>
        <svg class="team-links" viewBox="0 0 1400 430" aria-hidden="true"><path d="M190 210 L690 202 L1150 130 M450 105 L690 202 L1110 315 M245 340 L690 202"></path></svg>
        <div class="open-outputs"><span>论文</span><span>代码</span><span>模型权重</span></div>
      </div>
    </section>
    <section id="scene-models" class="scene scene-models">
      <div class="scene-heading"><span>2024 → 2025</span><b>从版本到 DeepSeek 时刻</b></div>
      <div class="scene-surface model-stage">
        <div class="model-line"></div><div class="model-node model-v2"><b>V2</b><span>2024</span></div><div class="model-node model-v3"><b>V3</b><span>2024</span></div><div class="model-node model-r1"><b>R1</b><span>2025 / 01 / 20</span></div>
        <div class="signal-ring ring-one"></div><div class="signal-ring ring-two"></div><div class="signal-ring ring-three"></div>
        <div class="moment-mark">DeepSeek<br>时刻</div><div class="moment-note">一张卡 → 万卡集群 → R1</div>
      </div>
    </section>
    <section id="scene-impact" class="scene scene-impact">
      <div class="scene-heading"><span>2025 → 2026</span><b>一条路线，开始被看见</b></div>
      <div class="scene-surface impact-stage">
        <div class="impact-rail"></div>
        <div class="achievement-spotlight focus-nature"><span class="achievement-kicker">PEER REVIEW</span><strong class="achievement-name">Nature</strong><span class="achievement-detail">R1 训练方法论文 · 2025</span><i class="achievement-scan" aria-hidden="true"></i></div>
        <div class="achievement-spotlight focus-aa"><span class="achievement-kicker">ARTIFICIAL ANALYSIS</span><span class="achievement-rank"><b>全球第</b><strong>10</strong></span><span class="achievement-detail">综合智能榜 · V4 · 2026</span><i class="achievement-scan" aria-hidden="true"></i></div>
        <div class="achievement-spotlight focus-vals"><span class="achievement-kicker">VALS AI</span><span class="achievement-rank"><b>开源第</b><strong>1</strong></span><span class="achievement-detail">代码榜 · V4 · 2026</span><i class="achievement-scan" aria-hidden="true"></i></div>
        <div class="impact-marker marker-nature"><b>Nature</b><span>2025</span></div><div class="impact-marker marker-aa"><b>全球第 10</b><span>AA / V4</span></div><div class="impact-marker marker-vals"><b>开源第 1</b><span>Vals AI</span></div>
        <div class="impact-external"><span>外部反馈</span><b>首轮完成</b><small>第二轮仍在推进</small></div>
        <div class="final-route"><span>论文</span><span>代码</span><span>开放研究</span></div>
        <div class="final-sentence"><strong>继续向右</strong><span>梁文锋 2024 年访谈</span></div>
      </div>
    </section>`;
}

function buildHtml(captions, timedChapters) {
  const chapterStart = (id) => timedChapters.find((chapter) => chapter.id === id).startSec;
  const reveal = (selector, time, duration = 0.4) => `tl.to("${selector}", { autoAlpha: 1, duration: ${duration}, ease: "power2.out" }, ${time.toFixed(3)});`;
  const milestone = (selector, time, duration = 0.52) => `tl.fromTo("${selector}", { autoAlpha: 0, scale: 0.72, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: ${duration}, ease: "power3.out" }, ${time.toFixed(3)});`;
  const achievementFocus = (selector, marker, time, holdSec) => [
    `tl.fromTo("${selector}", { autoAlpha: 0, scale: 0.66, y: 34 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.58, ease: "expo.out" }, ${time.toFixed(3)});`,
    `tl.to("${selector}", { scale: 1.03, duration: 0.36, ease: "sine.inOut" }, ${(time + 0.60).toFixed(3)});`,
    `tl.to("${selector}", { autoAlpha: 0, scale: 0.66, y: -18, duration: 0.32, ease: "power2.inOut" }, ${(time + holdSec).toFixed(3)});`,
    `tl.set("${selector}", { autoAlpha: 0 }, ${(time + holdSec + 0.32).toFixed(3)});`,
    `tl.fromTo("${marker}", { autoAlpha: 0, scale: 0.72, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.42, ease: "power3.out" }, ${(time + holdSec + 0.18).toFixed(3)});`
  ].join("\n      ");
  const signal = (time) => [
    `tl.fromTo("#scene-models .ring-one", { autoAlpha: 0, scale: 0.22 }, { autoAlpha: 0.82, scale: 1, duration: 0.68, ease: "power3.out" }, ${time.toFixed(3)});`,
    `tl.fromTo("#scene-models .ring-two", { autoAlpha: 0, scale: 0.22 }, { autoAlpha: 0.58, scale: 1, duration: 0.78, ease: "power3.out" }, ${(time + 0.12).toFixed(3)});`,
    `tl.fromTo("#scene-models .ring-three", { autoAlpha: 0, scale: 0.22 }, { autoAlpha: 0.34, scale: 1, duration: 0.9, ease: "power3.out" }, ${(time + 0.24).toFixed(3)});`
  ].join("\n      ");
  const sceneTimeline = timedChapters.map((chapter, index) => {
    const selector = `#scene-${chapter.id}`;
    const next = timedChapters[index + 1];
    const enter = chapter.startSec + 0.12;
    const exit = next ? Math.max(enter + 0.5, next.startSec - 0.34) : durationSec - 0.8;
    const focus = chapter.id === "opening" ? `tl.set("${selector} .opener-cover", { autoAlpha: 1 }, ${chapter.startSec.toFixed(3)});\n      tl.set("${selector} .opening-event", { y: 38, autoAlpha: 1 }, ${(chapter.startSec + 6.0).toFixed(3)});\n      tl.to("${selector} .opening-event", { y: 0, duration: 0.58, ease: "power3.out" }, ${(chapter.startSec + 6.0).toFixed(3)});\n      tl.set("${selector} .opener-cover", { autoAlpha: 0 }, ${(chapter.startSec + 6.0).toFixed(3)});` : `tl.set("${selector} .scene-surface", { y: 36 }, ${enter.toFixed(3)});\n      tl.to("${selector} .scene-surface", { y: 0, autoAlpha: 1, duration: 0.58, ease: "power3.out" }, ${enter.toFixed(3)});`;
    const heading = chapter.id === "opening" ? "" : `tl.set("${selector} .scene-heading", { x: -30 }, ${(chapter.startSec + 0.14).toFixed(3)});\n      tl.to("${selector} .scene-heading", { x: 0, autoAlpha: 1, duration: 0.42, ease: "power2.out" }, ${(chapter.startSec + 0.14).toFixed(3)});`;
    return `tl.set("${selector}", { autoAlpha: 1 }, ${chapter.startSec.toFixed(3)});\n      ${focus}\n      ${heading}\n      ${next ? `tl.to("${selector}", { autoAlpha: 0, duration: 0.3, ease: "power1.inOut" }, ${exit.toFixed(3)});\n      tl.set("${selector}", { autoAlpha: 0 }, ${(exit + 0.3).toFixed(3)});` : ""}`;
  }).join("\n      ");
  const headerTimeline = `tl.set(".topline", { autoAlpha: 0 }, 0);\n      tl.set(".topline span", { autoAlpha: 0 }, 0);\n      tl.to(".topline", { autoAlpha: 1, duration: 0.01 }, 6.0);\n      tl.to(".topline span", { autoAlpha: 1, duration: 0.42, ease: "power2.out" }, 7.18);`;
  const phaseTimeline = [
    reveal("#scene-person .year-stack:nth-child(1)", chapterStart("person") + 0.35),
    reveal("#scene-person .year-stack:nth-child(2)", chapterStart("person") + 8.4),
    reveal("#scene-person .year-stack:nth-child(3)", chapterStart("person") + 11.3),
    reveal("#scene-person .vision-grid", chapterStart("person") + 13.1),
    milestone("#scene-highflyer .r-one", chapterStart("highflyer") + 0.35),
    milestone("#scene-highflyer .r-two", chapterStart("highflyer") + 8.1),
    milestone("#scene-highflyer .r-three", chapterStart("highflyer") + 15.1),
    reveal("#scene-highflyer .resource-tags", chapterStart("highflyer") + 16.1),
    reveal("#scene-highflyer .resource-note", chapterStart("highflyer") + 19.2),
    reveal("#scene-branch .branch-target", chapterStart("branch") + 3.8),
    reveal("#scene-branch .branch-chip", chapterStart("branch") + 4.2),
    reveal("#scene-branch .branch-source", chapterStart("branch") + 4.8),
    reveal("#scene-branch blockquote", chapterStart("branch") + 7.2),
    reveal("#scene-branch cite", chapterStart("branch") + 7.6),
    reveal("#scene-team .team-core", chapterStart("team") + 0.5),
    reveal("#scene-team .team-links", chapterStart("team") + 0.8),
    reveal("#scene-team .node-idea", chapterStart("team") + 1.5),
    reveal("#scene-team .node-curiosity", chapterStart("team") + 4.2),
    reveal("#scene-team .node-compute", chapterStart("team") + 7.1),
    reveal("#scene-team .node-people", chapterStart("team") + 10.1),
    reveal("#scene-team .open-outputs", chapterStart("team") + 22.0),
    milestone("#scene-models .model-v2", chapterStart("models") + 0.5),
    milestone("#scene-models .model-v3", chapterStart("models") + 2.2),
    milestone("#scene-models .model-r1", chapterStart("models") + 5.7, 0.64),
    signal(chapterStart("models") + 8.3),
    milestone("#scene-models .moment-mark", chapterStart("models") + 10.2),
    reveal("#scene-models .moment-note", chapterStart("models") + 12.3),
    achievementFocus("#scene-impact .focus-nature", "#scene-impact .marker-nature", chapterStart("impact") + 1.38, 3.0),
    achievementFocus("#scene-impact .focus-aa", "#scene-impact .marker-aa", chapterStart("impact") + 8.2, 4.84),
    achievementFocus("#scene-impact .focus-vals", "#scene-impact .marker-vals", chapterStart("impact") + 13.82, 2.04),
    reveal("#scene-impact .impact-external", chapterStart("impact") + 19.15),
    `tl.to("#scene-impact .impact-external", { autoAlpha: 0, y: -16, duration: 0.34, ease: "power2.inOut" }, ${(chapterStart("impact") + 28.0).toFixed(3)});`,
    reveal("#scene-impact .final-sentence", chapterStart("impact") + 31.0),
    reveal("#scene-impact .final-route", chapterStart("impact") + 36.2)
  ].join("\n      ");
  const achievementStyles = `<style>
.topline{opacity:0;visibility:hidden}
/* Editorial panels own their reading zone; the persistent Three.js route stays visible around them instead of bleeding through cards and diagrams. */
.scene-person .scene-surface,.scene-highflyer .scene-surface,.scene-branch .scene-surface,.scene-team .scene-surface,.scene-models .scene-surface,.scene-impact .scene-surface{background:rgba(13,27,42,.96)}
.opening-event{top:72px;left:0;right:0;height:483px;background:#0d1b2a}
.impact-stage{height:500px}.impact-rail{top:304px;border-top-width:7px}.achievement-spotlight{position:absolute;top:26px;min-height:252px;padding:30px 40px 28px;border:2px solid rgba(143,213,255,.82);background:rgba(10,28,43,.96);overflow:hidden;transform-origin:50% 50%;will-change:transform}.achievement-spotlight::before{content:"";position:absolute;inset:12px;border:1px solid rgba(143,213,255,.22)}.achievement-kicker,.achievement-detail{position:relative;z-index:2;display:block;width:max-content;background:rgba(13,27,42,.94)}.achievement-kicker{padding:6px 9px;color:#8fd5ff;font:800 17px/1 Menlo,monospace;letter-spacing:0}.achievement-name{position:relative;z-index:2;display:block;margin-top:22px;color:#eef4f2;font:900 112px/.9 Georgia,"Songti SC",serif;letter-spacing:0}.achievement-detail{margin-top:20px;padding:8px 10px;color:#c5d9db;font:700 18px/1.2 Menlo,monospace}.achievement-scan{position:absolute;right:12px;bottom:12px;width:210px;height:210px;border:3px solid rgba(84,174,229,.36);border-radius:50%;box-shadow:0 0 0 24px rgba(84,174,229,.08),0 0 0 48px rgba(84,174,229,.05)}.focus-nature{left:105px;width:575px}.focus-aa{left:465px;width:640px}.focus-vals{right:105px;width:520px}.achievement-rank{position:relative;z-index:2;display:flex;align-items:flex-end;gap:18px;margin-top:40px}.achievement-rank b{padding-bottom:20px;color:#d8e4e2;font-size:43px;line-height:1;font-weight:900}.achievement-rank strong{color:#f0c55a;font:900 164px/.78 Menlo,monospace;letter-spacing:0}.impact-marker{position:absolute;top:333px;display:flex;align-items:baseline;gap:14px;width:320px;padding:12px 16px;border-top:3px solid #54aee5;background:rgba(13,27,42,.94);transform-origin:50% 0;will-change:transform}.impact-marker b{font-size:26px;line-height:1;font-weight:900}.impact-marker span{color:#a9c2cb;font:700 15px/1 Menlo,monospace}.marker-nature{left:145px}.marker-aa{left:540px}.marker-vals{left:935px}.impact-external{position:absolute;right:118px;top:115px;width:350px;padding:22px 26px;border:1px solid rgba(185,203,212,.52);background:rgba(13,27,42,.94);transform-origin:50% 50%;will-change:transform}.impact-external span,.impact-external b,.impact-external small{display:block}.impact-external span{color:#a9c2cb;font:800 16px/1 Menlo,monospace}.impact-external b{margin-top:18px;color:#eef4f2;font-size:38px;line-height:1;font-weight:900}.impact-external small{margin-top:12px;color:#c5d9db;font:700 17px/1 Menlo,monospace}.achievement-spotlight,.impact-marker,.impact-external{opacity:0;visibility:hidden}
  .scene-heading{top:132px!important;z-index:8!important;max-width:calc(100% - 220px);min-height:64px;padding:12px 18px 12px 16px;border-left:4px solid var(--blue);background:#0d1b2a!important;isolation:isolate;white-space:nowrap;overflow:hidden}
  .scene-surface{z-index:2!important;isolation:isolate;overflow:hidden}
  .ring-three{top:8px!important;right:40px!important;width:420px!important;height:420px!important}
  .caption{padding:28px 140px 14px!important;font-size:46px!important;line-height:1.22!important}
  </style>`;
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>梁文锋与 DeepSeek</title>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script><script src="./three-scene-bundle.js"></script>${achievementStyles}
<style>
/* The signed cover is a full-frame 16:9 image; never crop its title into the scene window. */
.opener-cover{inset:0!important;top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;overflow:hidden!important;background:#142a3b!important}.opener-cover img{display:block;width:100%;height:100%;object-fit:contain;object-position:center;background:#142a3b}
/* Opaque reading zones prevent the Three.js route and source microcopy from bleeding through. */
.scene-person .scene-surface,.scene-highflyer .scene-surface,.scene-branch .scene-surface,.scene-team .scene-surface,.scene-models .scene-surface,.scene-impact .scene-surface{background:#0d1b2a!important}
.caption-belt{background:#08111c!important}
/* Keep the achievement callouts outside the R1 and capital-card reading zones. */
.moment-mark{right:50px!important}.final-sentence{top:20px!important}
:root{--ink:#0d1b2a;--paper:#e9f0ee;--blue:#54aee5;--gold:#d7a441;--muted:#7d8b97;--line:#29485f;--label-wash:rgba(13,27,42,.94)}@font-face{font-family:"PingFang SC";src:local("PingFang SC")}@font-face{font-family:"Hiragino Sans GB";src:local("Hiragino Sans GB")}@font-face{font-family:"Noto Sans CJK SC";src:local("Noto Sans CJK SC")}*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden;background:var(--ink)}body{font-family:"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC",sans-serif}#root{position:relative;width:1920px;height:1080px;overflow:hidden;color:var(--paper);background:var(--ink)}#three-world{position:absolute;inset:0;z-index:0}.three-route-canvas{display:block;width:100%;height:100%}.topline{position:absolute;z-index:20;top:46px;left:96px;right:96px;display:flex;justify-content:space-between;color:#b7c6cf;font:700 17px/1 Menlo,monospace;letter-spacing:0}.topline b{color:var(--blue);font-weight:800}.scene{position:absolute;z-index:4;inset:0;opacity:0;visibility:hidden}.scene-heading,.scene-surface{opacity:0;visibility:hidden}.scene-heading{position:absolute;top:116px;left:110px;display:flex;align-items:baseline;gap:22px}.scene-heading span{color:var(--blue);font:800 20px/1 Menlo,monospace}.scene-heading b{font-size:48px;line-height:1.1;letter-spacing:0}.scene-surface{position:absolute;left:110px;right:110px;top:210px;height:555px}.opener-cover{inset:0;top:0;left:0;right:0;height:555px;overflow:hidden;background:#142a3b}.opener-cover img{width:100%;height:100%;object-fit:cover;object-position:center}.opening-event{display:grid;grid-template-columns:220px 1fr;grid-template-rows:80px 150px 55px;align-items:end;padding:88px 120px 50px;background:rgba(13,27,42,.78);border:1px solid rgba(84,174,229,.35);overflow:hidden}.event-label{grid-column:1;color:var(--blue);font:800 18px/1 Menlo,monospace}.event-value{grid-column:1;font:900 104px/.9 Menlo,monospace;letter-spacing:0}.event-value span{display:block;margin-top:14px;color:#c9d5d8;font:700 25px/1.2 "PingFang SC",sans-serif}.event-rule{grid-column:2;grid-row:2;width:100%;border-top:6px solid var(--blue);align-self:center}.event-note{grid-column:2;color:#b7c6cf;font-size:24px;font-weight:700}.opening-question{position:absolute;right:120px;bottom:56px;font-size:44px;font-weight:800}.event-pin{position:absolute;width:18px;height:18px;border-radius:50%;background:var(--blue);box-shadow:0 0 0 10px rgba(84,174,229,.13)}.pin-a{top:142px;left:58%}.pin-b{top:260px;left:74%}.pin-c{top:210px;left:88%}.portrait-layout{display:grid;grid-template-columns:1.1fr .9fr;gap:60px}.portrait-copy{display:flex;align-items:center;gap:20px;padding:120px 0 0 55px}.year-stack{min-width:150px;padding:20px 0;border-top:2px solid #436079}.year-stack strong{display:block;color:#b9cbd4;font:800 36px/1 Menlo,monospace}.year-stack span{display:block;margin-top:12px;color:#e9f0ee;font-size:21px;font-weight:700}.year-stack.focus{border-color:var(--blue)}.year-stack.focus strong{color:var(--blue)}.portrait-frame{margin:0;overflow:hidden;border:1px solid rgba(233,240,238,.33);background:#102338}.portrait-frame{position:relative;width:430px;height:500px;justify-self:end}.portrait-frame img{width:100%;height:100%;object-fit:cover;object-position:center top;filter:saturate(.82) contrast(1.02)}.portrait-frame figcaption{position:absolute;left:0;right:0;bottom:0;padding:16px 18px;background:rgba(13,27,42,.88);font:700 15px/1.3 Menlo,monospace;color:#c7d4d8}.vision-grid{position:absolute;left:80px;bottom:22px;display:grid;grid-template-columns:repeat(8,25px);gap:9px;align-items:end}.vision-grid i{display:block;width:25px;height:25px;border:1px solid var(--blue);opacity:.65}.vision-grid i:nth-child(2n){height:48px}.vision-grid i:nth-child(3n){height:72px}.vision-grid small{grid-column:1/-1;width:max-content;margin-top:13px;padding:7px 10px;color:#aabcc7;background:var(--label-wash);font:700 16px/1 Menlo,monospace}.resource-stage{height:500px}.resource-bus{position:absolute;left:150px;right:150px;top:280px;border-top:8px solid var(--blue)}.resource-node{position:absolute;top:154px;width:220px;padding:24px;border:1px solid #557187;background:rgba(13,27,42,.72);transform-origin:50% 100%;will-change:transform}.resource-node strong{display:block;color:var(--blue);font:800 34px/1 Menlo,monospace}.resource-node span{display:block;margin-top:12px;font-size:26px;font-weight:800}.r-one{left:120px}.r-two{left:710px}.r-three{right:120px}.resource-tags{position:absolute;left:250px;right:250px;top:352px;display:flex;justify-content:space-between}.resource-tags span{padding:11px 16px;border:1px solid rgba(233,240,238,.35);color:#d6e1e2;font-size:21px;font-weight:700}.resource-note{position:absolute;right:120px;bottom:24px;width:max-content;padding:8px 10px;color:#b4c4ca;background:var(--label-wash);font-size:23px;font-weight:700}.branch-stage{height:520px}.branch-main-label{position:absolute;left:70px;top:305px;width:max-content;padding:8px 10px;color:#bdc8ce;background:var(--label-wash);font-size:24px;font-weight:800}.branch-main-label small{color:#7d8b97;font-size:17px}.branch-main{position:absolute;left:70px;right:140px;top:350px;border-top:7px solid #72818d}.decision-node{position:absolute;left:690px;top:306px;display:grid;place-items:center;width:92px;height:92px;border:8px solid var(--ink);border-radius:50%;background:var(--gold);color:var(--ink);font:900 20px/1 Menlo,monospace}.branch-blue{position:absolute;left:752px;top:345px;width:625px;border-top:7px solid var(--blue);transform:rotate(-17deg);transform-origin:left}.branch-target{position:absolute;right:100px;top:34px;width:255px;text-align:center}.branch-target img{width:145px;height:110px;object-fit:contain}.branch-target strong,.branch-target span{display:block}.branch-target strong{font-size:32px}.branch-target span{margin-top:6px;color:var(--blue);font:800 19px/1 Menlo,monospace}.branch-chip{position:absolute;padding:11px 16px;border:1px solid var(--blue);background:var(--label-wash);color:#dce9e8;font-size:20px;font-weight:800}.chip-one{left:935px;top:230px}.chip-two{left:1080px;top:180px}.branch-source{position:absolute;left:80px;bottom:22px;width:max-content;padding:7px 10px;color:#aabcc7;background:var(--label-wash);font:700 16px/1 Menlo,monospace}.branch-stage blockquote{position:absolute;left:88px;top:68px;margin:0;color:var(--paper);font-size:66px;line-height:1.15;font-weight:900}.branch-stage cite{position:absolute;left:90px;top:174px;width:max-content;padding:6px 8px;color:#aabcc7;background:var(--label-wash);font:700 17px/1 Menlo,monospace;font-style:normal}.team-stage{height:500px}.team-links{position:absolute;inset:5px 110px;width:1400px;height:430px;overflow:visible}.team-links path{fill:none;stroke:#4b86ad;stroke-width:4;opacity:.7}.team-node,.team-core{position:absolute;display:grid;place-items:center;border:1px solid #5882a1;background:rgba(13,27,42,.86);font-size:24px;font-weight:800}.team-node{width:170px;height:76px}.node-idea{left:100px;top:175px}.node-curiosity{left:360px;top:72px}.node-compute{left:200px;top:315px}.node-people{right:140px;top:275px}.team-core{left:625px;top:155px;width:195px;height:100px;color:var(--blue);font-size:29px}.open-outputs{position:absolute;right:65px;top:60px;display:flex;gap:12px}.open-outputs span,.final-route span{padding:10px 15px;border:1px solid rgba(233,240,238,.45);background:var(--label-wash);font-size:19px;font-weight:800}.model-stage{height:500px}.model-line{position:absolute;left:150px;right:150px;top:290px;border-top:7px solid var(--blue)}.model-node{position:absolute;top:225px;width:156px;height:132px;display:grid;place-items:center;align-content:center;border:1px solid var(--blue);background:rgba(13,27,42,.88);transform-origin:50% 100%;will-change:transform}.model-node b{font:900 48px/1 Menlo,monospace}.model-node span{margin-top:12px;color:#bdd0d6;font:700 15px/1 Menlo,monospace}.model-v2{left:270px}.model-v3{left:750px}.model-r1{right:240px;width:210px;border-color:#d7a441;box-shadow:0 0 0 12px rgba(215,164,65,.1)}.model-r1 b{color:#f0c55a}.signal-ring{position:absolute;border:2px solid rgba(84,174,229,.42);border-radius:50%;transform-origin:50% 50%;will-change:transform}.ring-one{right:150px;top:80px;width:280px;height:280px}.ring-two{right:100px;top:30px;width:380px;height:380px}.ring-three{right:50px;top:-22px;width:480px;height:480px}.moment-mark{position:absolute;right:95px;top:175px;padding:8px 10px;color:var(--paper);background:var(--label-wash);font-size:43px;line-height:1.05;font-weight:900;text-align:center;transform-origin:50% 50%;will-change:transform}.moment-note{position:absolute;left:180px;bottom:34px;width:max-content;padding:7px 10px;color:#b9cbd4;background:var(--label-wash);font:700 19px/1 Menlo,monospace}.impact-stage{height:500px}.impact-rail{position:absolute;left:150px;right:150px;top:255px;border-top:6px solid var(--blue)}.impact-item{position:absolute;top:153px;width:240px;padding:22px;border:1px solid #5b7d94;background:rgba(13,27,42,.84);transform-origin:50% 100%;will-change:transform}.impact-item b,.impact-item span{display:block}.impact-item b{font-size:27px}.impact-item span{margin-top:12px;color:#b9cbd4;font:700 15px/1 Menlo,monospace}.academic{left:145px}.benchmark-a{left:500px}.benchmark-b{left:825px}.capital{left:1150px}.impact-boundary{position:absolute;left:145px;bottom:95px;width:max-content;padding:7px 10px;color:#aebfc7;background:var(--label-wash);font-size:19px;font-weight:700}.final-route{position:absolute;left:145px;bottom:27px;display:flex;gap:14px}.final-sentence{position:absolute;right:110px;top:85px;width:365px;padding:32px 28px;border-top:4px solid var(--gold);background:rgba(13,27,42,.84)}.final-sentence strong,.final-sentence span{display:block}.final-sentence strong{font-size:52px;line-height:1.1}.final-sentence span{margin-top:18px;color:#b9cbd4;font:700 15px/1 Menlo,monospace}.caption-belt{position:absolute;z-index:40;left:0;right:0;bottom:0;height:174px;border-top:3px solid var(--blue);background:rgba(8,17,28,.96)}.caption{position:absolute;z-index:45;left:0;right:0;bottom:0;height:174px;display:flex;align-items:center;justify-content:center;padding:38px 140px 18px;color:var(--paper);text-align:center;font-size:48px;font-weight:700;line-height:1.28;letter-spacing:0}.caption p{max-width:1650px;margin:0}.chapter-progress{position:absolute;z-index:22;left:110px;bottom:198px;width:360px;border-top:3px solid rgba(233,240,238,.22)}.chapter-progress i{display:block;width:38%;border-top:3px solid var(--blue);transform:translateY(-3px)}
 .topline{top:0;left:0;right:0;padding:28px 96px;color:#d7e5e6;background:rgba(13,27,42,.94)}.topline b{color:#8fd5ff}.decision-node{background:#e9f0ee;color:#0d1b2a;box-shadow:0 0 0 8px rgba(215,164,65,.88)}.opening-event{background:#0d1b2a}.scene-person .year-stack,.vision-grid,.resource-node,.resource-tags,.resource-note,.branch-target,.branch-chip,.branch-source,.branch-stage blockquote,.branch-stage cite,.team-node,.team-core,.team-links,.open-outputs,.model-node,.signal-ring,.moment-mark,.moment-note,.impact-item,.impact-boundary,.final-route,.final-sentence{opacity:0;visibility:hidden}
</style></head><body><main id="root" data-composition-id="liang-deepseek-full-v2-threejs" data-start="0" data-duration="${durationSec}" data-width="1920" data-height="1080" data-fps="30"><div id="three-world"></div><div class="topline"><span><b>纯纯 AI</b> / 人物故事</span><span>梁文锋与 DEEPSEEK</span></div><div class="chapter-progress"><i></i></div>${sceneMarkup()}<div class="caption-belt" data-layout-allow-caption-zone></div>${captionMarkup(captions)}<audio id="narration" class="clip" src=".media/audio/narration.mp3" data-start="0" data-duration="${durationSec}" data-track-index="30" data-volume="1"></audio></main><script>
window.__timelines=window.__timelines||{};const state={t:0};const world=window.ThreeNarrative.createThreeNarrative(document.getElementById("three-world"));const tl=gsap.timeline({paused:true});tl.to(state,{t:${durationSec},duration:${durationSec},ease:"none",onUpdate:()=>world.renderAt(state.t)},0);${headerTimeline}${sceneTimeline}${phaseTimeline}tl.seek(0);window.__timelines["liang-deepseek-full-v2-threejs"]=tl;
</script></body></html>`;
}

async function main() {
  const [text, rawTranscript, rawAudio] = await Promise.all([readFile(sourceTextPath, "utf8"), readFile(transcriptPath, "utf8"), readFile(audioPath)]);
  const source = sourceCharacters(text);
  const transcript = transcriptCharacters(JSON.parse(rawTranscript));
  const alignment = align(source, transcript);
  const captions = buildCaptions(text, source, alignment.map);
  const timedChapters = buildChapters(text, source, alignment.map);
  const audioSha = sha256(rawAudio);
  const transcriptSha = sha256(rawTranscript);
  const narrationSha = sha256(text);

  await mkdir(path.join(outputMedia, "audio"), { recursive: true });
  await mkdir(path.join(outputMedia, "images"), { recursive: true });
  await cp(audioPath, path.join(outputMedia, "audio", "narration.mp3"));
  for (const asset of Object.values(assets)) await cp(path.join(projectRoot, asset.file), path.join(outputMedia, "images", asset.output));

  const captionsDoc = { schemaVersion: "1.0", status: "candidate_asr_char_alignment", authoritativeText: "production-docs/narration.txt", authoritativeTextSha256: narrationSha, audio: { file: "audio/narration.mp3", sha256: audioSha, durationSec, voice: "xiaohe2", pitch: 0, speed: -3 }, timingEvidence: { file: "production-docs/rebuild-v8-threejs/alignment/transcript.json", sha256: transcriptSha, method: "source-to-ASR character alignment; transcript is timing-only and display text stays exactly in narration.txt" }, displayPolicy: "白字深色底部安全带；不与任何资料、路线标签、图表或人物照片共用阅读区。", segments: captions };
  const timelineDoc = { schemaVersion: "1.3", status: "candidate_pending_human_review", renderer: "hyperframes:motion/full-v2-threejs-hyperframes", durationSec, width: 1920, height: 1080, fps: 30, timingAuthority: "audio/narration.mp3 (2026-08-20 current xiaohe2 / pitch 0 / speed -3)", audio: captionsDoc.audio, chapters: timedChapters.map(({ startAnchor, endAnchor, ...chapter }) => chapter), captionContract: { authoritativeText: "production-docs/narration.txt", captions: "production-docs/rebuild-v8-threejs/captions.json", displayRule: captionsDoc.displayPolicy } };
  const shotRecipes = { schemaVersion: "1.3", status: "candidate", methodBoundary: "真实人物和 DeepSeek 标识只用已登记的公开素材；路径、年份、关系和比较均为编辑构建的 Three.js/二维解释图，不替代事实对象。没有新闻整页、论文整页、GitHub 截图或生成式人物。", shots: timedChapters.map((chapter) => ({ id: `full-v2-${chapter.id}`, startSec: chapter.startSec, endSec: chapter.endSec, narrativeAction: chapter.motion, renderer: "Three.js deterministic route field + HyperFrames DOM editorial layer", factualSubjects: chapter.id === "opening" ? [assets.cover.role] : chapter.id === "person" || chapter.id === "branch" || chapter.id === "impact" ? [assets.liang.role, assets.whale.role] : [assets.whale.role], sourceAssets: Object.values(assets).filter((asset) => chapter.id === "opening" ? asset === assets.cover : asset !== assets.cover).map((asset) => ({ file: asset.file, source: asset.source, role: asset.role, evidenceRole: "factual_subject_or_signed_cover" })), transition: "persistent Three.js research route remains visible while the outgoing editorial layer becomes unreadable before the next layer enters", captionSafety: "bottom 174px reserved exclusively for white narration captions" })) };
  const timingReport = { sourceCharacters: source.length, transcriptCharacters: transcript.length, exactCharacterMatches: alignment.exactMatches, exactMatchRate: Number((alignment.exactMatches / source.length).toFixed(4)), editDistance: alignment.distance, audioSha256: audioSha, audioDurationSec: durationSec, note: "This is candidate timing. ASR token/segment output is used only to locate approved narration text and still requires human subtitle review." };
  const hyperframesJson = { "$schema": "https://hyperframes.heygen.com/schema/hyperframes.json", registry: "https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry", media: { autoProxy: true }, authoringSkill: "general-video" };
  await Promise.all([
    writeFile(path.join(outputDocs, "captions.json"), `${JSON.stringify(captionsDoc, null, 2)}\n`),
    writeFile(path.join(outputDocs, "timeline.json"), `${JSON.stringify(timelineDoc, null, 2)}\n`),
    writeFile(path.join(outputDocs, "shot-recipes.json"), `${JSON.stringify(shotRecipes, null, 2)}\n`),
    writeFile(path.join(outputDocs, "timing-report.json"), `${JSON.stringify(timingReport, null, 2)}\n`),
    writeFile(path.join(outputMotion, "hyperframes.json"), `${JSON.stringify(hyperframesJson, null, 2)}\n`),
    writeFile(path.join(outputMotion, "index.html"), buildHtml(captions, timedChapters))
  ]);
  console.log(JSON.stringify({ durationSec, chapterCount: timedChapters.length, captions: captions.length, exactMatchRate: timingReport.exactMatchRate, output: path.relative(projectRoot, outputMotion) }, null, 2));
}

main().catch((error) => { console.error(error.stack || error); process.exitCode = 1; });
