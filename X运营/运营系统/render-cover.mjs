#!/usr/bin/env node
/**
 * Deterministic renderer for audited 纯纯AI covers.
 * It composes supplied local fact/concept layers and never generates imagery.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { COVER_PROFILES, checkCoverContract, resolveCoverTarget } from "./cover-check.mjs";

const chromeCandidates = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium"
];

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node render-cover.mjs <cover.json> [--root 目录] [--profile profile]");
  console.error(`可用 profile: ${Object.keys(COVER_PROFILES).join(", ")}`);
  process.exit(2);
}

function inside(root, relative) {
  if (typeof relative !== "string" || !relative.trim() || path.isAbsolute(relative)) return null;
  const resolved = path.resolve(root, relative);
  return resolved === root || resolved.startsWith(`${root}${path.sep}`) ? resolved : null;
}

function html(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function localUrl(file) {
  return pathToFileURL(file).href;
}

function sourceHost(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return "官方公开来源";
  }
}

function percent(value) {
  return `${Math.round(Number(value) * 10000) / 100}%`;
}

function defaultSafeAreas(shape) {
  if (shape === "portrait") {
    return {
      titleSafeArea: { x: 0.07, y: 0.12, width: 0.86, height: 0.27 },
      factSafeArea: { x: 0.07, y: 0.43, width: 0.86, height: 0.18 }
    };
  }
  if (shape === "classic") {
    return {
      titleSafeArea: { x: 0.07, y: 0.14, width: 0.57, height: 0.34 },
      factSafeArea: { x: 0.07, y: 0.66, width: 0.42, height: 0.22 }
    };
  }
  return {
    titleSafeArea: { x: 0.052, y: 0.18, width: 0.49, height: 0.42 },
    factSafeArea: { x: 0.052, y: 0.66, width: 0.335, height: 0.256 }
  };
}

function selectedConceptAsset(contract, layout) {
  if (layout?.presentation === "cutout_group" && layout.presenterMode === "background") {
    return contract.conceptAssets?.find((asset) => asset?.id === layout.backgroundConceptId) || null;
  }
  return contract.conceptAssets?.[0] || null;
}

function coverDocument({ contract, target, officialFiles, conceptFile }) {
  const { definition } = target;
  const layout = target.layout;
  const theme = layout.theme || "default";
  const safeAreas = target.recomposition || layout.safeAreas || defaultSafeAreas(definition.shape);
  const title = safeAreas.titleSafeArea;
  const fact = safeAreas.factSafeArea;
  const subject = safeAreas.subjectSafeArea || { x: 0.66, y: 0.15, width: 0.3, height: 0.78 };
  const styleVariables = [
    `--title-x:${percent(title.x)}`,
    `--title-y:${percent(title.y)}`,
    `--title-w:${percent(title.width)}`,
    `--fact-x:${percent(fact.x)}`,
    `--fact-y:${percent(fact.y)}`,
    `--fact-w:${percent(fact.width)}`,
    `--fact-h:${percent(fact.height)}`,
    `--subject-x:${percent(subject.x)}`,
    `--subject-y:${percent(subject.y)}`,
    `--subject-w:${percent(subject.width)}`,
    `--subject-h:${percent(subject.height)}`
  ].join(";");
  const headline = layout.headlineLines.map((line, index) => {
    const emphasis = layout.brandEmphasis === "first_line" && index === 0 ? " brand-wordmark" : " headline-support";
    return `<span class="${emphasis.trim()}">${html(line)}</span>`;
  }).join("");
  const eyebrow = html(layout.eyebrow || (definition.channel === "video" ? "科技产品解释" : "纯纯AI科技观察"));
  const factLabel = html(layout.factLabel || "官方产品界面");
  const secondaryFactLabel = html(contract.officialAssets[1]?.role || "官方公开事实素材");
  const source = html(sourceHost(contract.officialAssets[0]?.source));
  const sourceList = [...new Set(contract.officialAssets.map((asset) => sourceHost(asset.source)))].join(" / ");
  const centerpiece = layout.centerpiece || "";
  const tokenCenterpiece = centerpiece === "supertoken_token";
  const cutoutGroup = layout.presentation === "cutout_group";
  const backgroundPresenter = cutoutGroup && layout.presenterMode === "background";
  const proofTitle = conceptFile ? "事实画面与概念层分开" : "先从公开材料看公司";
  const proofText = conceptFile
    ? `事实素材来自 ${source}；概念视觉不代表产品界面、使用结果或官方背书。`
    : "发行材料用于核验业务与数据；官方产品页用于确认产品形态，不代表挂牌结果或投资建议。";
  const conceptLayer = conceptFile && (!cutoutGroup || backgroundPresenter)
    ? `<div class="concept-layer"><img src="${html(localUrl(conceptFile))}" alt="" /></div>`
    : "";
  const cutoutLayer = cutoutGroup
    ? `<div class="subject-stage" aria-label="官方产品与纯纯主持人同框">
        ${officialFiles.map((asset, index) => `<figure class="subject subject-${index + 1}"><img src="${html(localUrl(asset.file))}" alt="" /><figcaption><b>${html(asset.contract.subject)}</b><span>${html(sourceHost(asset.contract.source))}</span></figcaption></figure>`).join("")}
        ${!backgroundPresenter && conceptFile ? `<div class="presenter"><img src="${html(localUrl(conceptFile))}" alt="" /></div>` : ""}
      </div>`
    : "";
  const officialFile = officialFiles[0]?.file;
  const officialFit = officialFiles[0]?.contract?.fit || "cover";
  const secondaryOfficialFile = officialFiles[1]?.file;
  const secondaryOfficialFit = officialFiles[1]?.contract?.fit || "contain";
  // The body and paths are an editorial metaphor, never a reconstructed product
  // interface. The company name is deterministic text rather than generated art.
  const brandLabel = html(layout.brandLabel || "纯纯AI");
  const brandMarkup = layout.brandMark !== false
    ? `<span class="brand-mark"><i></i><i></i><i></i></span>`
    : "";
  const tokenLabel = html(layout.tokenLabel || "KEY");
  const tokenNote = html(layout.tokenNote || "ONE KEY");
  const tokenLabels = Array.isArray(layout.tokenLabels) ? layout.tokenLabels : [];
  const tokenLabelMarkup = tokenLabels.slice(0, 3).map((label, index) => `<span class="token-path token-path-${index + 1}">${html(label)}</span>`).join("");
  const tokenLayer = tokenCenterpiece ? `<section class="token-stage" aria-label="SuperToken 编辑令牌概念物">
    <span class="token-orbit token-orbit-a"></span><span class="token-orbit token-orbit-b"></span><span class="token-orbit token-orbit-c"></span>
    <div class="token-chip"><span class="token-rim"></span><span class="token-face"><b>${tokenLabel}</b></span></div>
    <p class="token-note">${tokenNote}</p>${tokenLabelMarkup}
  </section>` : "";
  const siteMarkup = layout.site ? `<div class="stage-site">${html(layout.site)}</div>` : "";
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${html(contract.headline)}</title><style>
* { box-sizing:border-box; }
html, body { width:100%; height:100%; margin:0; overflow:hidden; }
body { --ink:#171916; --paper:#f4f2ec; --muted:#676b63; --lime:#c7ef3e; position:relative; background:var(--paper); color:var(--ink); font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",Arial,sans-serif; letter-spacing:0; }
body::before { content:""; position:absolute; inset:0; background:linear-gradient(90deg,rgba(255,255,255,.42),transparent 58%),repeating-linear-gradient(90deg,transparent 0 73px,rgba(23,25,22,.035) 74px 75px); pointer-events:none; }
.concept-layer { position:absolute; inset:0; overflow:hidden; background:#eceae2; }
.concept-layer::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg,rgba(244,242,236,.98) 0%,rgba(244,242,236,.94) 37%,rgba(244,242,236,.34) 55%,rgba(244,242,236,0) 70%); }
/* Concept layers are editorial backgrounds. Never crop their declared subject a second time. */
	.concept-layer img { width:100%; height:100%; object-fit:contain; object-position:center; display:block; }
	.subject-stage { display:none; }
.brand { position:absolute; top:6.3%; left:5.2%; z-index:4; display:flex; align-items:center; gap:clamp(9px,.83vw,16px); font-size:clamp(18px,1.41vw,27px); font-weight:740; }
.brand-mark { display:flex; gap:clamp(4px,.36vw,7px); }.brand-mark i { width:clamp(8px,.63vw,12px); height:clamp(8px,.63vw,12px); display:block; border-radius:50%; }.brand-mark i:nth-child(1){background:#ef9cac}.brand-mark i:nth-child(2){background:#efc85e}.brand-mark i:nth-child(3){background:#83ad91}
.copy { position:absolute; left:var(--title-x); top:var(--title-y); z-index:4; width:var(--title-w); }.eyebrow { margin:0 0 clamp(14px,1.46vw,28px); display:flex; align-items:center; gap:clamp(8px,.78vw,15px); color:#454941; font:700 clamp(15px,1.2vw,23px)/1.2 Arial,sans-serif; }.eyebrow::before { content:""; width:clamp(28px,2.4vw,46px); height:clamp(5px,.47vw,9px); display:block; background:var(--lime); }
h1 { margin:0; font-size:clamp(38px,3.96vw,76px); line-height:1.13; font-weight:780; } h1 span { display:block; white-space:nowrap; } h1 span:last-child { text-decoration:underline; text-decoration-color:var(--lime); text-decoration-thickness:.18em; text-underline-offset:-.08em; }
.subtitle { max-width:850px; margin:clamp(15px,1.41vw,27px) 0 0; color:#484c46; font-size:clamp(20px,1.62vw,31px); line-height:1.38; font-weight:560; }
.fact { position:absolute; left:var(--fact-x); top:var(--fact-y); z-index:5; width:var(--fact-w); height:var(--fact-h); margin:0; overflow:hidden; border:3px solid var(--ink); background:#10120f; box-shadow:clamp(8px,.73vw,14px) clamp(8px,.73vw,14px) 0 rgba(23,25,22,.1); }.fact img { width:100%; height:100%; display:block; }.fact img.fit-cover { object-fit:cover; }.fact img.fit-contain { object-fit:contain; background:#10120f; }.fact figcaption, .fact-secondary figcaption { position:absolute; top:0; left:0; padding:clamp(6px,.52vw,10px) clamp(9px,.83vw,16px); background:var(--ink); color:#fff; font-size:clamp(11px,.94vw,18px); line-height:1; font-weight:700; white-space:nowrap; }
.fact-secondary { position:absolute; right:8%; top:16%; z-index:5; width:29%; height:67%; margin:0; overflow:hidden; border:3px solid var(--ink); background:#e5e4df; box-shadow:clamp(8px,.73vw,14px) clamp(8px,.73vw,14px) 0 rgba(23,25,22,.1); }.fact-secondary img { width:100%; height:100%; display:block; }.fact-secondary img.fit-cover { object-fit:cover; }.fact-secondary img.fit-contain { object-fit:contain; }
.proof { position:absolute; left:41.8%; bottom:10%; z-index:4; width:20%; color:var(--muted); font-size:clamp(12px,.99vw,19px); line-height:1.48; }.proof strong { display:block; margin-bottom:clamp(6px,.52vw,10px); color:var(--ink); font-size:clamp(16px,1.3vw,25px); line-height:1.25; }.footer { position:absolute; right:4.2%; bottom:5%; z-index:6; color:#555a52; font-size:clamp(11px,.89vw,17px); font-weight:620; }.footer::before { content:""; display:inline-block; width:clamp(28px,3.02vw,58px); height:2px; margin:0 clamp(8px,.83vw,16px) 5px 0; background:var(--ink); }
body[data-layout="founder_story"] .copy { width:calc(var(--title-w) + 3%); } body[data-layout="founder_story"] .proof { left:38.5%; width:19%; }
body[data-layout="evidence"] { background:#f6f6f4; } body[data-layout="evidence"]::before { background:repeating-linear-gradient(90deg,transparent 0 58px,rgba(23,25,22,.035) 59px 60px); } body[data-layout="evidence"] .concept-layer { inset:0 0 0 60%; opacity:.15; } body[data-layout="evidence"] .concept-layer::after { background:linear-gradient(90deg,#f6f6f4 0%,rgba(246,246,244,.8) 25%,rgba(246,246,244,.15) 100%); } body[data-layout="evidence"] .fact { width:33.5%; height:23%; } body[data-layout="evidence"] .proof { left:42%; bottom:10%; width:20%; }
body[data-shape="ultrawide"] .copy { width:min(var(--title-w),49%); } body[data-shape="ultrawide"] .proof { left:41.8%; }
body[data-shape="classic"] .concept-layer { inset:0 0 0 46%; } body[data-shape="classic"] .concept-layer::after { background:linear-gradient(90deg,var(--paper) 0%,rgba(244,242,236,.84) 18%,rgba(244,242,236,0) 48%); } body[data-shape="classic"] .proof { left:54%; bottom:11%; width:35%; } body[data-shape="classic"] .proof strong { font-size:clamp(17px,1.74vw,25px); }
body[data-shape="portrait"]::before { background:linear-gradient(180deg,rgba(255,255,255,.36),transparent 47%),repeating-linear-gradient(90deg,transparent 0 61px,rgba(23,25,22,.035) 62px 63px); } body[data-shape="portrait"] .brand { top:5%; left:7%; } body[data-shape="portrait"] .concept-layer { inset:64% 0 0; } body[data-shape="portrait"] .concept-layer::after { background:linear-gradient(180deg,var(--paper) 0%,rgba(244,242,236,.86) 20%,rgba(244,242,236,0) 52%); } body[data-shape="portrait"] h1 { font-size:clamp(50px,5.8vw,72px); line-height:1.12; } body[data-shape="portrait"] .subtitle { font-size:clamp(23px,2.7vw,30px); max-width:100%; } body[data-shape="portrait"] .proof { display:none; } body[data-shape="portrait"] .footer { top:62.4%; right:auto; bottom:auto; left:7%; } body[data-shape="portrait"] .fact { border-width:3px; }
	body[data-shape="portrait"] .fact-secondary { display:none; }
	body[data-presentation="cutout_group"] { background:#f8f5ed; }
	body[data-presentation="cutout_group"]::before { background:radial-gradient(circle at 78% 43%,rgba(199,239,62,.20),transparent 27%),linear-gradient(90deg,rgba(255,255,255,.55),transparent 58%),repeating-linear-gradient(90deg,transparent 0 73px,rgba(23,25,22,.025) 74px 75px); }
	body[data-presentation="cutout_group"] .concept-layer, body[data-presentation="cutout_group"] .fact, body[data-presentation="cutout_group"] .fact-secondary, body[data-presentation="cutout_group"] .proof { display:none; }
	body[data-presentation="cutout_group"] .copy { width:min(var(--title-w),45%); }
	body[data-presentation="cutout_group"] h1 { font-size:clamp(46px,4.22vw,81px); line-height:1.1; }
	body[data-presentation="cutout_group"] .subtitle { max-width:720px; font-size:clamp(19px,1.48vw,28px); }
	body[data-presentation="cutout_group"] .subject-stage { position:absolute; inset:7% 2.7% 5% 47%; z-index:3; display:block; }
	body[data-presentation="cutout_group"] .subject { position:absolute; margin:0; filter:drop-shadow(0 18px 22px rgba(18,21,19,.16)); }
	body[data-presentation="cutout_group"] .subject img, body[data-presentation="cutout_group"] .presenter img { width:100%; height:100%; object-fit:contain; display:block; }
	body[data-presentation="cutout_group"] .subject-1 { left:0; top:0; width:55%; height:100%; }
	body[data-presentation="cutout_group"] .subject-2 { left:31%; bottom:0; width:30%; height:31%; z-index:4; }
	body[data-presentation="cutout_group"] .presenter { position:absolute; right:0; bottom:0; width:45%; height:91%; z-index:3; filter:drop-shadow(0 18px 22px rgba(18,21,19,.12)); }
	body[data-presentation="cutout_group"] .subject figcaption { position:absolute; display:flex; align-items:center; gap:8px; padding:6px 0 6px 15px; color:var(--ink); font-size:clamp(11px,.73vw,14px); line-height:1; white-space:nowrap; text-shadow:0 1px 0 rgba(248,245,237,.96); }
	body[data-presentation="cutout_group"] .subject figcaption::before { content:""; position:absolute; left:0; width:7px; height:7px; border-radius:50%; background:var(--lime); box-shadow:0 0 0 2px rgba(248,245,237,.92); }
	body[data-presentation="cutout_group"] .subject figcaption span { color:#64695f; font-weight:620; }
	body[data-presentation="cutout_group"] .subject-1 figcaption { left:16%; top:13%; }
	body[data-presentation="cutout_group"] .subject-2 figcaption { left:28%; bottom:7%; }
	body[data-presentation="cutout_group"] .footer { right:4.2%; color:#484d45; }
	body[data-shape="classic"][data-presentation="cutout_group"] .copy { width:min(var(--title-w),48%); }
	body[data-shape="classic"][data-presentation="cutout_group"] h1 { font-size:clamp(50px,5.25vw,76px); }
	body[data-shape="classic"][data-presentation="cutout_group"] .subtitle { max-width:620px; font-size:clamp(18px,1.75vw,25px); }
	body[data-shape="classic"][data-presentation="cutout_group"] .subject-stage { inset:8% 2.5% 5% 45%; }
	body[data-shape="classic"][data-presentation="cutout_group"] .subject-1 { left:0; top:0; width:60%; height:100%; }
	body[data-shape="classic"][data-presentation="cutout_group"] .subject-2 { left:34%; bottom:1%; width:31%; height:31%; }
	body[data-shape="classic"][data-presentation="cutout_group"] .presenter { right:0; bottom:0; width:45%; height:89%; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .copy { width:var(--title-w); }
	body[data-shape="portrait"][data-presentation="cutout_group"] h1 { font-size:clamp(56px,7.2vw,78px); line-height:1.08; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subtitle { margin-top:18px; max-width:100%; font-size:clamp(22px,2.55vw,28px); line-height:1.34; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subject-stage { inset:0; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subject-1 { left:var(--fact-x); top:var(--fact-y); width:var(--fact-w); height:var(--fact-h); }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subject-2 { left:42%; top:72%; width:28%; height:19%; z-index:4; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .presenter { left:var(--subject-x); top:var(--subject-y); right:auto; bottom:auto; width:var(--subject-w); height:var(--subject-h); }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subject-1 figcaption { left:8%; top:5%; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .subject-2 figcaption { left:2%; bottom:-18%; }
	body[data-shape="portrait"][data-presentation="cutout_group"] .footer { left:auto; right:5%; top:auto; bottom:2.6%; }
	/* Image2 supplies the complete pure-pure presenter composition; official product cutouts stay separate. */
	body[data-presentation="cutout_group"][data-presenter-mode="background"] { background:var(--paper); }
	body[data-presentation="cutout_group"][data-presenter-mode="background"]::before { background:none; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer { display:block; z-index:0; background:#f6efdf; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer::after { display:none; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer img { width:100%; height:100%; object-fit:cover; object-position:center; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .subject-stage { inset:0; z-index:3; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .presenter { display:none; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 { left:43%; top:10%; width:30%; height:76%; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 { left:60%; bottom:8%; width:19%; height:27%; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 figcaption { left:14%; top:7%; }
	body[data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 figcaption { left:10%; bottom:-8%; }
	body[data-shape="classic"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 { left:43%; top:14%; width:29%; height:69%; }
	body[data-shape="classic"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 { left:57%; bottom:9%; width:20%; height:26%; }
	body[data-shape="classic"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 figcaption { left:18%; top:6%; }
	body[data-shape="classic"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 figcaption { left:4%; bottom:-8%; }
	body[data-shape="classic"][data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer { inset:0; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer { inset:0; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .concept-layer img { object-position:center 60%; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 { left:6%; top:45%; width:48%; height:43%; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 { left:34%; top:78%; width:25%; height:19%; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-1 figcaption { left:6%; top:3%; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .subject-2 figcaption { left:2%; bottom:-14%; }
	body[data-shape="portrait"][data-presentation="cutout_group"][data-presenter-mode="background"] .footer { left:7%; right:auto; top:auto; bottom:3.2%; }
	/* A single-scene, dark product-explainer treatment. Facts remain real screenshots,
	 * but the display is spatially integrated with the concept layer instead of a card. */
	body[data-theme="graphite_stage"] { --ink:#f5f3ed; --paper:#151a1c; --muted:#bfc8c5; --lime:#8edabb; background:#151a1c; color:var(--ink); }
	body[data-theme="graphite_stage"]::before { z-index:1; background:linear-gradient(90deg,rgba(7,12,14,.18),rgba(7,12,14,0) 48%),repeating-linear-gradient(0deg,transparent 0 72px,rgba(223,243,235,.035) 73px 74px); }
	body[data-theme="graphite_stage"] .concept-layer { background:#111514; }
	body[data-theme="graphite_stage"] .concept-layer::after { display:none; }
	body[data-theme="graphite_stage"] .concept-layer img { width:100%; height:100%; object-fit:cover; object-position:center; }
	body[data-theme="graphite_stage"] .brand { top:6.7%; left:5.5%; z-index:8; color:#f4f1e9; font-size:clamp(18px,1.25vw,24px); }
	body[data-theme="graphite_stage"] .brand-mark i:nth-child(1){background:#ec9aa8;}
	body[data-theme="graphite_stage"] .brand-mark i:nth-child(2){background:#efc86b;}
	body[data-theme="graphite_stage"] .brand-mark i:nth-child(3){background:#8edabb;}
	body[data-theme="graphite_stage"] .copy { z-index:8; }
	body[data-theme="graphite_stage"] .eyebrow { margin-bottom:clamp(13px,1.12vw,22px); color:#9ee0c3; font-size:clamp(14px,1.05vw,20px); }
	body[data-theme="graphite_stage"] .eyebrow::before { width:clamp(24px,2vw,39px); height:2px; background:#8edabb; }
	body[data-theme="graphite_stage"] h1 { color:#f4f1e9; font-size:clamp(54px,4.5vw,87px); line-height:1.08; font-weight:760; }
	body[data-theme="graphite_stage"] h1 span:last-child { text-decoration:none; }
	body[data-theme="graphite_stage"] .subtitle { margin-top:clamp(15px,1.05vw,21px); color:#c7cec8; font-size:clamp(18px,1.36vw,26px); line-height:1.36; font-weight:540; }
	body[data-theme="graphite_stage"] .fact { left:var(--fact-x); top:var(--fact-y); z-index:5; width:var(--fact-w); height:var(--fact-h); overflow:hidden; border:2px solid rgba(155,222,194,.64); border-radius:4px; background:#07100e; box-shadow:0 22px 45px rgba(0,0,0,.34),0 0 0 1px rgba(255,255,255,.08) inset; }
	body[data-theme="graphite_stage"] .fact::after { content:""; position:absolute; inset:0; z-index:1; border:1px solid rgba(235,255,246,.12); border-radius:2px; pointer-events:none; }
body[data-theme="graphite_stage"] .fact img { position:relative; z-index:0; object-fit:cover; filter:saturate(.9) contrast(1.04) brightness(.95); }
body[data-theme="graphite_stage"] .fact figcaption, body[data-theme="graphite_stage"] .fact-secondary, body[data-theme="graphite_stage"] .proof, body[data-theme="graphite_stage"] .footer { display:none; }
	/* Editorial centerpiece for a single entry point. It deliberately contains no UI controls,
	 * model logos, performance figures, or product claims. */
	body[data-theme="graphite_stage"][data-centerpiece="supertoken_token"] .fact,
	body[data-theme="graphite_stage"][data-centerpiece="supertoken_token"] .fact-secondary,
	body[data-theme="graphite_stage"][data-centerpiece="supertoken_token"] .proof,
	body[data-theme="graphite_stage"][data-centerpiece="supertoken_token"] .footer { display:none; }
	body[data-theme="graphite_stage"] .token-stage { position:absolute; left:38.7%; top:24%; z-index:6; width:29.5%; height:51%; pointer-events:none; }
	body[data-theme="graphite_stage"] .token-orbit { position:absolute; left:7%; width:88%; height:28%; border:1px solid rgba(141,219,187,.27); border-left-color:transparent; border-right-color:transparent; border-radius:50%; transform:rotate(-12deg); }
	body[data-theme="graphite_stage"] .token-orbit::after { content:""; position:absolute; width:8px; height:8px; border-radius:50%; background:#96dfc0; box-shadow:0 0 16px rgba(125,224,185,.85); }
	body[data-theme="graphite_stage"] .token-orbit-a { top:19%; } body[data-theme="graphite_stage"] .token-orbit-a::after { right:4%; top:-4px; }
	body[data-theme="graphite_stage"] .token-orbit-b { top:35%; opacity:.72; transform:rotate(13deg) scale(.87); } body[data-theme="graphite_stage"] .token-orbit-b::after { left:6%; bottom:-4px; }
	body[data-theme="graphite_stage"] .token-orbit-c { top:27%; opacity:.48; transform:rotate(-50deg) scale(.76); } body[data-theme="graphite_stage"] .token-orbit-c::after { right:11%; bottom:-4px; }
	body[data-theme="graphite_stage"] .token-chip { position:absolute; top:6%; left:50%; width:min(13vw,250px); aspect-ratio:1; transform:translateX(-50%) rotate(-7deg); border:2px solid rgba(230,247,239,.72); border-radius:31%; background:linear-gradient(145deg,#dae3de 4%,#72817c 42%,#1c2725 67%,#8cc3aa 102%); box-shadow:0 30px 34px rgba(0,0,0,.42),inset 0 2px 2px rgba(255,255,255,.72),inset 0 -14px 18px rgba(4,12,10,.44); }
	body[data-theme="graphite_stage"] .token-rim { position:absolute; inset:10%; border:2px solid rgba(238,250,245,.55); border-radius:29%; box-shadow:inset 0 0 0 12px rgba(13,25,22,.38),0 0 0 10px rgba(118,199,165,.14); }
body[data-theme="graphite_stage"] .token-face { position:absolute; inset:24%; display:grid; place-items:center; border-radius:31%; background:radial-gradient(circle at 35% 28%,#ffffff 0 6%,#dce9e1 38%,#afc8bb 100%); box-shadow:inset 0 1px 2px rgba(255,255,255,.95),inset 0 -8px 14px rgba(24,53,43,.22); }
body[data-theme="graphite_stage"] .token-face b { color:#202a27; font-family:Arial,sans-serif; font-size:clamp(14px,1.02vw,20px); font-weight:760; letter-spacing:0; line-height:1; white-space:nowrap; text-shadow:0 1px 0 rgba(255,255,255,.8); }
body[data-theme="graphite_stage"] .token-note { position:absolute; top:73%; left:0; width:100%; margin:0; text-align:center; color:#9ee0c3; font-family:Arial,sans-serif; font-size:clamp(10px,.65vw,13px); font-weight:700; letter-spacing:.19em; }
body[data-theme="graphite_stage"] .token-path { position:absolute; display:flex; align-items:center; gap:8px; color:#e9f3ee; font-size:clamp(12px,.92vw,18px); font-weight:720; letter-spacing:.01em; white-space:nowrap; }
body[data-theme="graphite_stage"] .token-path::before { content:""; width:8px; height:8px; flex:none; border-radius:50%; background:#efc86b; box-shadow:0 0 0 4px rgba(239,200,107,.12); }
body[data-theme="graphite_stage"] .token-path-1 { left:0; top:22%; transform:translateX(-100%); padding-right:14px; }
body[data-theme="graphite_stage"] .token-path-2 { right:-5%; top:32%; padding-left:14px; }
body[data-theme="graphite_stage"] .token-path-2::before { background:#ec9aa8; }
body[data-theme="graphite_stage"] .token-path-3 { right:2%; top:66%; padding-left:14px; }
body[data-theme="graphite_stage"] .token-path-3::before { background:#8edabb; }
body[data-theme="graphite_stage"] .stage-site { position:absolute; left:5.8%; bottom:6.5%; z-index:8; color:#9ee0c3; font-family:Arial,sans-serif; font-size:clamp(14px,1.05vw,20px); font-weight:700; letter-spacing:.04em; }
/* Product covers can elevate a verified product name without turning the supporting claim into a second headline. */
body[data-theme="graphite_stage"] h1 .brand-wordmark { display:block; color:#effff8; font-family:Arial,sans-serif; font-size:clamp(80px,6vw,116px); font-weight:900; line-height:.94; letter-spacing:0; text-shadow:0 2px 0 rgba(255,255,255,.18),0 12px 30px rgba(63,223,190,.22); }
body[data-theme="graphite_stage"] h1 .brand-wordmark::after { content:""; display:block; width:64%; height:3px; margin-top:clamp(11px,.95vw,18px); background:linear-gradient(90deg,#9ee0c3,rgba(158,224,195,0)); box-shadow:0 0 16px rgba(115,232,190,.48); }
body[data-theme="graphite_stage"] h1 .headline-support { display:block; margin-top:clamp(14px,1.15vw,22px); color:#c7d1cb; font-size:clamp(20px,1.58vw,30px); font-weight:620; line-height:1.16; letter-spacing:0; }
	body[data-theme="graphite_stage"]:has(h1 .brand-wordmark) .token-stage { left:42.2%; }
	/* A founder photo is the entire scene. The logo remains a small factual anchor,
	 * avoiding the card-and-cutout composition used by explanatory product covers. */
	body[data-theme="photo_editorial"] { --ink:#f8fbff; --paper:#102b51; --muted:#d6e2f2; --lime:#79a9ff; background:#102b51; color:var(--ink); }
	body[data-theme="photo_editorial"]::before { z-index:2; background:linear-gradient(90deg,rgba(8,27,54,.95) 0%,rgba(12,37,72,.86) 36%,rgba(14,41,76,.38) 57%,rgba(12,32,61,.02) 82%),linear-gradient(0deg,rgba(5,16,33,.48),transparent 52%); }
	body[data-theme="photo_editorial"] .fact { inset:0; z-index:0; width:100%; height:100%; border:0; border-radius:0; background:#102b51; box-shadow:none; }
	body[data-theme="photo_editorial"] .fact::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg,rgba(11,35,68,.18),transparent 58%); pointer-events:none; }
	body[data-theme="photo_editorial"] .fact img { width:100%; height:100%; object-fit:cover; object-position:63% 46%; filter:saturate(.88) contrast(1.04) brightness(.82); }
	body[data-theme="photo_editorial"] .brand { display:none; }
	body[data-theme="photo_editorial"] .copy { z-index:6; width:min(var(--title-w),46%); }
	body[data-theme="photo_editorial"] .eyebrow { margin-bottom:clamp(14px,1.25vw,24px); color:#9fc1ef; font-size:clamp(14px,1vw,19px); }
	body[data-theme="photo_editorial"] .eyebrow::before { width:clamp(24px,2vw,38px); height:2px; background:#77a8ff; }
	body[data-theme="photo_editorial"] h1 { color:#f8fbff; font-size:clamp(48px,4.35vw,83px); line-height:1.1; font-weight:780; text-shadow:0 3px 16px rgba(5,16,34,.18); }
	body[data-theme="photo_editorial"] h1 span:last-child { color:#b8d4ff; text-decoration:none; }
	body[data-theme="photo_editorial"] .subtitle { max-width:620px; margin-top:clamp(16px,1.32vw,25px); color:#e6f0ff; font-size:clamp(40px,2.5vw,48px); line-height:1.25; font-weight:720; }
	body[data-theme="photo_editorial"] .fact figcaption, body[data-theme="photo_editorial"] .proof, body[data-theme="photo_editorial"] .footer { display:none; }
	body[data-theme="photo_editorial"] .fact-secondary { right:5.3%; top:auto; bottom:6%; z-index:6; width:5.7%; height:auto; aspect-ratio:1; overflow:visible; border:0; background:transparent; box-shadow:none; }
	body[data-theme="photo_editorial"] .fact-secondary img { width:100%; height:100%; object-fit:contain; border-radius:50%; filter:drop-shadow(0 6px 15px rgba(4,17,37,.36)); }
	body[data-theme="photo_editorial"] .fact-secondary figcaption { display:none; }
	body[data-shape="landscape"][data-theme="photo_editorial"] h1 { font-size:clamp(98px,6.67vw,128px); line-height:1.04; }
	body[data-shape="landscape"][data-theme="photo_editorial"] .subtitle { font-size:clamp(58px,3.3vw,64px); line-height:1.16; }
	body[data-shape="classic"][data-theme="photo_editorial"] h1 { font-size:clamp(94px,7.65vw,110px); line-height:1.05; }
	body[data-shape="classic"][data-theme="photo_editorial"] .subtitle { font-size:clamp(54px,4.1vw,58px); line-height:1.18; }
	body[data-shape="portrait"][data-theme="photo_editorial"] .copy { width:min(var(--title-w),46%); }
	body[data-shape="portrait"][data-theme="photo_editorial"] .eyebrow { font-size:clamp(19px,1.95vw,22px); }
	body[data-shape="portrait"][data-theme="photo_editorial"] h1 { font-size:clamp(82px,8.15vw,92px); line-height:1.05; }
	body[data-shape="portrait"][data-theme="photo_editorial"] .subtitle { font-size:clamp(44px,4.65vw,54px); line-height:1.18; }
	body[data-shape="portrait"][data-theme="photo_editorial"] .fact-secondary { display:block; left:7%; right:auto; top:auto; bottom:5%; width:12%; height:auto; }

	</style></head>
		<body data-layout="${html(layout.kind)}" data-theme="${html(theme)}" data-shape="${html(definition.shape)}" data-presentation="${html(layout.presentation || "card")}" data-presenter-mode="${html(layout.presenterMode || "cutout")}" data-centerpiece="${html(centerpiece)}" style="${styleVariables}"><div class="brand">${brandMarkup}<span>${brandLabel}</span></div>${conceptLayer}${cutoutLayer}
	<main class="copy"><p class="eyebrow">${eyebrow}</p><h1>${headline}</h1><p class="subtitle">${html(contract.subtitle)}</p></main>
	${tokenLayer}${siteMarkup}${cutoutGroup || tokenCenterpiece ? "" : `<figure class="fact"><img class="fit-${html(officialFit)}" src="${html(localUrl(officialFile))}" alt="" /><figcaption>${factLabel}</figcaption></figure>`}
	${!cutoutGroup && secondaryOfficialFile ? `<figure class="fact-secondary"><img class="fit-${html(secondaryOfficialFit)}" src="${html(localUrl(secondaryOfficialFile))}" alt="" /><figcaption>${secondaryFactLabel}</figcaption></figure>` : ""}
	<aside class="proof"><strong>${proofTitle}</strong><span>${html(proofText)}</span></aside>
	<div class="footer">来源：${html(sourceList)}</div></body></html>`;
}

async function atomicJson(file, value) {
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

export async function renderCover({ root, contractPath, profile = null }) {
  const projectRoot = path.resolve(root);
  const resolvedContract = path.isAbsolute(contractPath) ? contractPath : path.resolve(projectRoot, contractPath);
  if (resolvedContract !== projectRoot && !resolvedContract.startsWith(`${projectRoot}${path.sep}`)) {
    throw new Error("cover.json 路径越出项目目录");
  }
  const contract = JSON.parse(await readFile(resolvedContract, "utf8"));
  const selectedProfile = profile || contract.channel;
  const preflight = await checkCoverContract({
    root: projectRoot,
    contractPath: resolvedContract,
    profile: selectedProfile,
    phase: "render"
  });
  if (!preflight.ok) throw new Error(`渲染输入不合格: ${preflight.message}`);
  const target = resolveCoverTarget(contract, selectedProfile);
  const output = inside(projectRoot, target.output.file);
	  const officialFiles = contract.officialAssets.map((asset) => ({
	    contract: asset,
	    file: inside(projectRoot, asset.file)
	  }));
  const selectedConcept = selectedConceptAsset(contract, target.layout);
  const concept = selectedConcept ? inside(projectRoot, selectedConcept.file) : null;
  const browser = chromeCandidates.find(existsSync);
  if (!browser) throw new Error("找不到 Google Chrome 或 Chromium，无法渲染封面");

  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "chunchun-cover-"));
  const stagedOutput = `${output}.${process.pid}.${Date.now()}.tmp.png`;
  try {
    const htmlFile = path.join(temporaryDirectory, "cover.html");
	    await writeFile(htmlFile, coverDocument({
	      contract,
	      target,
	      officialFiles,
	      conceptFile: concept
	    }));
    await mkdir(path.dirname(output), { recursive: true });
    const result = spawnSync(browser, [
      "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
      "--force-device-scale-factor=1", "--run-all-compositor-stages-before-draw", "--virtual-time-budget=1200",
      `--window-size=${target.definition.width},${target.definition.height}`, `--screenshot=${stagedOutput}`, pathToFileURL(htmlFile).href
    ], { encoding: "utf8" });
    if (result.status !== 0) throw new Error(result.stderr || "Chrome 渲染封面失败");
    await rename(stagedOutput, output);
  } finally {
    await rm(stagedOutput, { force: true });
    await rm(temporaryDirectory, { recursive: true, force: true });
  }

  const qa = { ...(target.qa || {}), sha256: await sha256(output), status: "pending_human_review" };
  delete qa.reviewer;
  delete qa.reviewedAt;
  if (target.isVariant) contract.platformVariants[selectedProfile].qa = qa;
  else contract.qa = qa;
  await atomicJson(resolvedContract, contract);
  const checked = await checkCoverContract({ root: projectRoot, contractPath: resolvedContract, profile: selectedProfile });
  if (!checked.ok) throw new Error(`渲染后合同检查失败: ${checked.message}`);
  return { output, sha256: qa.sha256, contractPath: resolvedContract, profile: selectedProfile, placement: target.placement };
}

function parseArgs(argv) {
  const values = { contractPath: null, root: null, profile: null };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--root" || value === "--profile") {
      if (!argv[index + 1]) usage(`${value} 缺少值`);
      values[value.slice(2)] = argv[index + 1];
      index += 1;
    } else if (value.startsWith("--")) usage(`未知参数: ${value}`);
    else positional.push(value);
  }
  if (positional.length !== 1) usage();
  values.contractPath = path.resolve(positional[0]);
  values.root = path.resolve(values.root || path.dirname(values.contractPath));
  return values;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2));
    const result = await renderCover(options);
    console.log(`PASS: ${result.output}\nSHA-256: ${result.sha256}`);
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exitCode = 1;
  }
}
