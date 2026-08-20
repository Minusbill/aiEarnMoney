import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/timeline.json";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import recipesSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/shot-recipes.json";
import v10TimelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/candidates/v10-b-product-order/timeline.json";
import v10CaptionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/candidates/v10-b-product-order/captions.json";
import v10RecipesSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/candidates/v10-b-product-order/shot-recipes.json";
import { formatCaptionForDisplay } from "./caption-display";
import { UnitreeOverseasRoutesPilotV2 } from "./UnitreeOverseasRoutesPilotV2";
import { UnitreePeerComparisonPilotV2 } from "./UnitreePeerComparisonPilotV2";

const FPS = Number(timelineSource.fps);
const ASSET_BASE = "unitree-deep-dive-v5";
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const PANEL = "#102430";
const PANEL_DARK = "#0d2029";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const BLUE = "#5b91ea";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Beat = { id: string; startSec: number; endSec: number };
type Caption = { startSec: number; endSec: number; text: string };
type SourceAsset = { file: string; subject?: string; source?: string; evidenceRole?: string };
type Recipe = { id: string; timelineBeatId: string; mainMotion: string; sourceAssets: SourceAsset[] };
type ProductActionMeta = readonly [model: string, detail: string, color: string, sourceSuffix: string, sourceFrames: number, stageStartFrame: number];
export type UnitreeMasterClock = "formal" | "v10_candidate";
type ClockSource = { beats: Beat[]; captions: Caption[]; recipes: Recipe[]; audioFile: string };

const FORMAL_CLOCK: ClockSource = {
  beats: timelineSource.beats as Beat[],
  captions: captionsSource.segments as Caption[],
  recipes: recipesSource.shots as Recipe[],
  audioFile: "audio/narration.mp3"
};
const V10_CANDIDATE_CLOCK: ClockSource = {
  beats: v10TimelineSource.beats as Beat[],
  captions: v10CaptionsSource.segments as Caption[],
  recipes: v10RecipesSource.shots as Recipe[],
  audioFile: "audio/auditions/v10-b-product-order.mp3"
};
const clockFor = (clock: UnitreeMasterClock): ClockSource => clock === "v10_candidate" ? V10_CANDIDATE_CLOCK : FORMAL_CLOCK;
const OPENING_COVER_END = 54;
const OPENING_H1_END = 116;
const OPENING_G1_ACTION_END = 302;
// The product scene has to follow the reviewed narration, not merely divide the
// beat into similarly sized display slots. These are local frames within beat 3.
// The G1 and Go2 action clips end at their already-validated safe holds.
const PRODUCT_G1_ACTION_END = 82;
const PRODUCT_G1_PAGE_END = 102;
const PRODUCT_GO2_ACTION_END = 184;
const PRODUCT_GO2_PAGE_END = 367;
const PRODUCT_B2_PAGE_END = 456;
const PRODUCT_B2_ACTION_END = 600;
const OBSERVATION_B2_START = 508;
const frameAt = (seconds: number) => Math.round(seconds * FPS);
// Timed narration boundaries often land between 30 fps frames. Starting a
// new chapter with Math.round() can expose its new subject before the prior
// caption has completed. Prefer the first frame at or after that boundary.
const chapterFrameAt = (seconds: number) => Math.ceil(seconds * FPS);
const asset = (relative: string) => staticFile(`${ASSET_BASE}/${relative}`);
const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const recipesFor = (recipes: Recipe[], beatId: string) => {
  const items = recipes.filter((recipe) => recipe.timelineBeatId === beatId);
  if (!items.length) throw new Error(`shot-recipes.json 缺少 ${beatId}`);
  return items;
};

const sourceFor = (recipes: Recipe[], suffix: string) => {
  const match = recipes.flatMap((recipe) => recipe.sourceAssets).find((source) => source.file.endsWith(suffix));
  if (!match) throw new Error(`镜头配方缺少素材：${suffix}`);
  return asset(match.file);
};

for (const beat of FORMAL_CLOCK.beats) recipesFor(FORMAL_CLOCK.recipes, beat.id);
for (const beat of V10_CANDIDATE_CLOCK.beats) recipesFor(V10_CANDIDATE_CLOCK.recipes, beat.id);

const Header: React.FC<{ eyebrow: string; title: string; source: string }> = ({ eyebrow, title, source }) => (
  <div style={{ position: "absolute", left: 72, top: 48, right: 72, zIndex: 30, display: "flex", justifyContent: "space-between", gap: 40, fontFamily: FONT }}>
    <div style={{ maxWidth: 1230 }}>
      <div style={{ color: LIME, fontSize: 24, fontWeight: 880 }}>{eyebrow}</div>
      <div style={{ marginTop: 10, color: WHITE, fontSize: 56, fontWeight: 920, lineHeight: 1.08 }}>{title}</div>
    </div>
    <div style={{ maxWidth: 400, paddingTop: 52, color: MUTED, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right", whiteSpace: "pre-line" }}>{source.replace(/\\n/g, "\n")}</div>
  </div>
);

const BrandMark: React.FC = () => (
  <div aria-label="纯纯AI原创解读" style={{ position: "absolute", right: 56, top: 42, zIndex: 180, display: "flex", alignItems: "center", gap: 10, padding: "9px 13px", color: WHITE, background: "rgba(3,12,18,.88)", border: "1px solid rgba(200,243,71,.62)", boxShadow: "0 8px 20px rgba(0,0,0,.28)", fontFamily: FONT, whiteSpace: "nowrap" }}>
    <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#ef91a2" }} />
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#f2c45d" }} />
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#7fae93" }} />
    </span>
    <span style={{ color: WHITE, fontSize: 22, fontWeight: 920 }}>纯纯AI</span>
    <span style={{ color: MUTED, fontSize: 15, fontWeight: 760 }}>原创解读</span>
  </div>
);

const SourceBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", right: 56, bottom: 186, zIndex: 50, maxWidth: 540, padding: "9px 13px", color: WHITE, background: "rgba(4,12,18,.86)", borderLeft: `5px solid ${LIME}`, fontFamily: FONT, fontSize: 16, fontWeight: 730, lineHeight: 1.32, textAlign: "right" }}>{children}</div>
);

const CaptionLayer: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const second = useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 200, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", color: WHITE, background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize: text.length > 21 ? 56 : 58, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; unit?: string; note: string; color: string; from: number; compact?: boolean }> = ({ label, value, unit, note, color, from, compact = false }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, from, 18);
  return (
    <div style={{ position: "relative", minHeight: compact ? 188 : 252, overflow: "hidden", padding: compact ? "23px 26px" : "29px 31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${color}`, opacity: entered, transform: `translateY(${(1 - entered) * 24}px)`, fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${reveal(frame, from + 16, 24) * 28}%`, background: color, opacity: 0.16 }} />
      <div style={{ position: "relative", color, fontSize: compact ? 23 : 25, fontWeight: 880 }}>{label}</div>
      <div style={{ position: "relative", marginTop: compact ? 26 : 52, fontSize: compact ? 48 : 65, fontWeight: 920, lineHeight: 1 }}>{value}{unit ? <span style={{ marginLeft: 10, color: MUTED, fontSize: compact ? 23 : 28 }}>{unit}</span> : null}</div>
      <div style={{ position: "relative", marginTop: 16, color: MUTED, fontSize: compact ? 17 : 19, fontWeight: 700, lineHeight: 1.38 }}>{note}</div>
    </div>
  );
};

const OpeningScene: React.FC<{ recipes: Recipe[]; galaFirst?: boolean }> = ({ recipes, galaFirst = false }) => {
  const frame = useCurrentFrame();
  const stage = !galaFirst && frame < OPENING_COVER_END ? "cover" : frame < OPENING_H1_END ? "h1" : frame < OPENING_G1_ACTION_END ? "g1-action" : "g1-context";
  const galaStartFrame = galaFirst ? 0 : OPENING_COVER_END;
  const galaDuration = OPENING_H1_END - galaStartFrame;
  const questions = ["它现在卖什么？", "这门生意跑得怎样？", "走向公开市场后，还要证明什么？"];
  const openingSource = stage === "cover"
    ? "纯纯AI：原创解读。G1、Go2 为 Unitree 官网公开产品素材。"
    : stage === "h1"
    ? "2025 春晚表演：CGTN 公开视频。后续 G1 动作为 Unitree 官网公开素材。"
    : "G1：Unitree 官网公开动作与产品图；不把官网演示写成客户交付或性能排名。";
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {stage === "cover" ? <Img src={sourceFor(recipes, "cover-video-1920x1080.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : stage === "h1" ? <><AbsoluteFill style={{ background: "#07151d" }} /><Sequence from={galaStartFrame} durationInFrames={galaDuration}><div style={{ position: "absolute", left: 570, right: 58, top: 178, aspectRatio: "16 / 9", overflow: "hidden", background: "#02070b", boxShadow: "0 26px 68px rgba(0,0,0,.46)", border: "1px solid rgba(185,247,93,.26)" }}><OffthreadVideo muted src={sourceFor(recipes, "cgtn-unitree-2025-spring-gala-safe-hold-v1.mp4")} endAt={galaDuration} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div><div style={{ position: "absolute", left: 570, right: 58, top: 178, height: 5, background: LIME, zIndex: 4 }} /></Sequence></> : stage === "g1-action" ? <AbsoluteFill><Sequence from={OPENING_H1_END} durationInFrames={OPENING_G1_ACTION_END - OPENING_H1_END}><OffthreadVideo muted src={sourceFor(recipes, "g1-learning.mp4")} endAt={OPENING_G1_ACTION_END - OPENING_H1_END} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Sequence><AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.86), rgba(3,12,18,.12) 67%, rgba(3,12,18,.45))" }} /></AbsoluteFill> : <AbsoluteFill><Img src={sourceFor(recipes, "official-g1-hero-original.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + (frame - OPENING_G1_ACTION_END) * 0.00012})` }} /><AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.86), rgba(3,12,18,.18) 67%, rgba(3,12,18,.46))" }} /></AbsoluteFill>}
      {stage !== "cover" ? <div style={{ position: "absolute", left: 72, top: 122, zIndex: 15, width: 800, color: WHITE, fontFamily: FONT }}>
        <div style={{ color: LIME, fontSize: 25, fontWeight: 880 }}>宇树科技｜公司深度介绍</div>
        <div style={{ marginTop: 16, fontSize: 72, fontWeight: 930, lineHeight: 1.05 }}>春晚舞台之外<br />宇树是什么公司？</div>
      </div> : null}
      {stage !== "cover" ? <div style={{ position: "absolute", left: 72, right: 72, bottom: 210, zIndex: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
        {questions.map((question, index) => {
          const entered = reveal(frame, 190 + index * 54, 18);
          return <div key={question} style={{ minHeight: 145, padding: "23px 26px", boxSizing: "border-box", color: WHITE, background: "rgba(6,19,25,.92)", borderTop: `7px solid ${[LIME, TEAL, CORAL][index]}`, opacity: entered, transform: `translateY(${(1 - entered) * 24}px)`, fontFamily: FONT, fontSize: 32, fontWeight: 900, lineHeight: 1.17 }}>{question}</div>;
        })}
      </div> : null}
      {stage !== "cover" ? <div style={{ position: "absolute", left: 72, top: 352, zIndex: 16, width: 430, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 720, lineHeight: 1.42 }}>{openingSource}</div> : null}
    </AbsoluteFill>
  );
};

const ScopeScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const entries = [["人形", "G1 等人形产品", TEAL], ["四足", "Go2、B2 等四足产品", BLUE], ["组件", "关节电机等组件", CORAL]] as const;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Img src={sourceFor(recipes, "official-g1-hero-original.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.92), rgba(3,12,18,.28) 65%, rgba(3,12,18,.52))" }} />
      <Header eyebrow="公司现在卖什么" title="先把三条产品线分开看" source="真实产品：Unitree G1 官网公开图\n模型收入不作为已兑现收入呈现" />
      <div style={{ position: "absolute", left: 72, right: 650, bottom: 210, zIndex: 20, display: "grid", gap: 14 }}>
        {entries.map(([label, detail, color], index) => {
          const entered = reveal(frame, 45 + index * 52, 17);
          return <div key={label} style={{ display: "grid", gridTemplateColumns: "150px 1fr", gap: 22, alignItems: "center", minHeight: 76, padding: "15px 22px", boxSizing: "border-box", color: WHITE, background: "rgba(5,17,24,.9)", borderLeft: `7px solid ${color}`, opacity: entered, transform: `translateX(${(1 - entered) * -30}px)`, fontFamily: FONT }}><div style={{ color, fontSize: 31, fontWeight: 900 }}>{label}</div><div style={{ fontSize: 23, fontWeight: 760 }}>{detail}</div></div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const ProductScene: React.FC<{ recipes: Recipe[]; clock: UnitreeMasterClock }> = ({ recipes, clock }) => {
  const frame = useCurrentFrame();
  const candidate = clock === "v10_candidate";
  const timing = candidate
    // Align the page/action handoffs to the first frame after their reviewed
    // caption boundaries. B2 must not appear while the Go2 page is described.
    ? { g1ActionEnd: 82, g1PageEnd: 118, go2ActionEnd: 200, go2HoldEnd: 264, go2PageEnd: 387, b2ActionEnd: 468 }
    : { g1ActionEnd: PRODUCT_G1_ACTION_END, g1PageEnd: PRODUCT_G1_PAGE_END, go2ActionEnd: PRODUCT_GO2_ACTION_END, go2HoldEnd: PRODUCT_GO2_ACTION_END, go2PageEnd: PRODUCT_GO2_PAGE_END, b2ActionEnd: PRODUCT_B2_ACTION_END };
  const stage = frame < timing.g1ActionEnd ? "g1-action" : frame < timing.g1PageEnd ? "g1-page" : frame < timing.go2ActionEnd ? "go2-action" : candidate && frame < timing.go2HoldEnd ? "go2-hold" : frame < timing.go2PageEnd ? "go2-page" : candidate && frame < timing.b2ActionEnd ? "b2-action" : candidate ? "b2-page" : frame < PRODUCT_B2_PAGE_END ? "b2-page" : frame < PRODUCT_B2_ACTION_END ? "b2-action" : "b2-hold";
  const stageMeta: ProductActionMeta | null = stage === "g1-action" ? ["G1", "人形机器人｜官网公开动作", LIME, "g1-learning.mp4", timing.g1ActionEnd, 0] : stage === "go2-action" ? ["Go2", "四足机器人｜官网公开跳跃动作", CORAL, "go2-shot-a-safe-hold.mp4", timing.go2ActionEnd - timing.g1PageEnd, timing.g1PageEnd] : stage === "b2-action" ? ["B2", "四足机器人｜官网公开楼梯演示", TEAL, "b2-stairs-action-safe-v2.mp4", timing.b2ActionEnd - timing.go2PageEnd, timing.go2PageEnd] : null;
  const page = stage === "g1-page" ? [sourceFor(recipes, "official-g1-hero-original.jpg"), "G1 官网公开产品图", LIME] : stage === "go2-hold" ? [sourceFor(recipes, "official-go2-product.png"), "Go2 官网公开产品图", CORAL] : stage === "go2-page" ? [sourceFor(recipes, "ui-capture/unitree-go2-2026-08-13/full.png"), "Go2 官网公开产品页", CORAL] : stage === "b2-page" || stage === "b2-hold" ? [sourceFor(recipes, "ui-capture/unitree-b2-2026-08-13/full.png"), stage === "b2-hold" ? "B2 官网公开产品页｜动作后的可读停留" : "B2 官网公开产品页", TEAL] : null;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {stageMeta ? <><Sequence from={stageMeta[5]} durationInFrames={stageMeta[4]}><OffthreadVideo muted src={sourceFor(recipes, stageMeta[3])} endAt={stageMeta[4]} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></Sequence><AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(2,10,13,.48), rgba(2,10,13,.03) 58%, rgba(2,10,13,.2))" }} /><div style={{ position: "absolute", left: 54, top: 44, zIndex: 20, color: WHITE, fontFamily: FONT, textShadow: "0 3px 18px rgba(0,0,0,.9)" }}><span style={{ color: stageMeta[2], fontSize: 58, fontWeight: 900 }}>{stageMeta[0]}</span><span style={{ marginLeft: 15, fontSize: 22, fontWeight: 760 }}>{stageMeta[1]}</span></div></> : stage === "go2-hold" ? <><AbsoluteFill style={{ background: "radial-gradient(circle at 64% 45%, #23445b 0%, #102430 36%, #071216 76%)" }} /><div style={{ position: "absolute", left: 112, top: 254, width: 610, color: WHITE, fontFamily: FONT }}><div style={{ color: CORAL, fontSize: 30, fontWeight: 880 }}>Go2｜四足机器人</div><div style={{ marginTop: 22, fontSize: 62, fontWeight: 920, lineHeight: 1.06 }}>先认清对象，<br />再看产品定位。</div><div style={{ marginTop: 32, width: 128, height: 7, background: CORAL }} /><div style={{ marginTop: 25, color: MUTED, fontSize: 23, fontWeight: 720, lineHeight: 1.4 }}>真实产品图来自 Unitree 官网公开素材。</div></div><Img src={page![0]} style={{ position: "absolute", right: 186, top: 165, width: 660, height: 660, objectFit: "contain", filter: "drop-shadow(0 32px 44px rgba(0,0,0,.42))" }} /></> : <><Img src={page![0]} style={{ width: "100%", height: "100%", objectFit: "cover" }} /><AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(2,10,13,.62), rgba(2,10,13,.08) 58%, rgba(2,10,13,.25))" }} /><div style={{ position: "absolute", left: 54, top: 44, zIndex: 20, color: WHITE, fontFamily: FONT, textShadow: "0 3px 18px rgba(0,0,0,.9)" }}><span style={{ color: page![2], fontSize: 58, fontWeight: 900 }}>{stage === "g1-page" ? "G1" : stage === "go2-page" ? "Go2" : "B2"}</span><span style={{ marginLeft: 15, fontSize: 22, fontWeight: 760 }}>{page![1]}</span></div></>}
      <SourceBadge>产品先用官网公开动作建立对象，再进入对应官网产品页；不把产品演示写成客户交付或性能排名。</SourceBadge>
    </AbsoluteFill>
  );
};

const RevenueMixScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const rows = [["人形机器人", "8.68", "51.78%", TEAL], ["四足机器人", "6.98", "41.62%", BLUE], ["组件及其他", "1.11", "6.60%", CORAL]] as const;
  // Establish the first revenue object with the scene. Only the subsequent
  // categories are revealed, so the chapter never opens on an empty title.
  const built = rows.map((_, index) => index === 0 ? 1 : reveal(frame, 42 + index * 58, 18));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="收入结构｜2025 年" title="三类产品，构成一张收入图" source="单位：亿元、%\n来源：宇树科技招股书主营收入披露" />
      <div style={{ position: "absolute", left: 136, right: 136, top: 306, height: 112, display: "flex", background: "#102934", boxShadow: "0 24px 52px rgba(0,0,0,.28)", fontFamily: FONT }}>
        {rows.map(([label, , share, color], index) => <div key={label} style={{ width: `${Number.parseFloat(share)}%`, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", background: color, clipPath: `inset(0 ${Math.max(0, 100 - built[index] * 100)}% 0 0)`, color: INK, fontSize: index === 2 ? 20 : 28, fontWeight: 930, whiteSpace: "nowrap" }}>{built[index] > 0.72 ? share : ""}</div>)}
      </div>
      <div style={{ position: "absolute", left: 136, right: 136, top: 458, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26 }}>
        {rows.map(([label, value, share, color], index) => <div key={label} style={{ minHeight: 248, padding: "27px 29px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${color}`, opacity: built[index], transform: `translateY(${(1 - built[index]) * 26}px)`, fontFamily: FONT }}><div style={{ color, fontSize: 28, fontWeight: 890 }}>{label}</div><div style={{ marginTop: 48, fontSize: 67, fontWeight: 930, lineHeight: 1 }}>{value}<span style={{ marginLeft: 10, color: MUTED, fontSize: 28 }}>亿元</span></div><div style={{ marginTop: 18, color: MUTED, fontSize: 20, fontWeight: 740 }}>{share}｜主营业务收入</div></div>)}
      </div>
      <div style={{ position: "absolute", left: 136, right: 136, bottom: 188, padding: "16px 22px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${LIME}`, fontFamily: FONT, fontSize: 25, fontWeight: 820 }}>主营业务收入合计 16.76 亿元，不等同于全部口径营业收入。</div>
    </AbsoluteFill>
  );
};

const VolumePriceScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <OffthreadVideo muted src={sourceFor(recipes, "volume-price-stage-v2-safe-hold.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,12,18,.24), transparent 28%, transparent 72%, rgba(3,12,18,.58))" }} />
    <div style={{ position: "absolute", left: 72, top: 226, zIndex: 50, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 720 }}>来源：宇树科技招股书｜3D 仅解释量价关系</div>
  </AbsoluteFill>
);

const HumanoidScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const sales = 1;
  const shipments = reveal(frame, 150, 20);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="人形产品｜2025 年" title="销量与出货，不能混着听" source="单位：台\n来源：招股书产品组合与收入确认说明" />
      <div style={{ position: "absolute", left: 160, right: 160, top: 312, display: "grid", gridTemplateColumns: "1fr 120px 1fr", alignItems: "center", gap: 28, fontFamily: FONT }}>
        <div style={{ minHeight: 280, padding: "31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `8px solid ${TEAL}`, opacity: sales, transform: `translateX(${(1 - sales) * -38}px)` }}><div style={{ color: TEAL, fontSize: 30, fontWeight: 900 }}>销量</div><div style={{ marginTop: 62, fontSize: 78, fontWeight: 940, lineHeight: 1 }}>5,215<span style={{ marginLeft: 13, color: MUTED, fontSize: 31 }}>台</span></div><div style={{ marginTop: 23, color: MUTED, fontSize: 22, fontWeight: 730 }}>按销售口径统计</div></div>
        <div style={{ position: "relative", height: 4, background: "#46616c", opacity: Math.min(sales, shipments) }}><div style={{ position: "absolute", right: -2, top: -11, width: 0, height: 0, borderTop: "13px solid transparent", borderBottom: "13px solid transparent", borderLeft: `22px solid ${LIME}` }} /></div>
        <div style={{ minHeight: 280, padding: "31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `8px solid ${CORAL}`, opacity: shipments, transform: `translateX(${(1 - shipments) * 38}px)` }}><div style={{ color: CORAL, fontSize: 30, fontWeight: 900 }}>出货量</div><div style={{ marginTop: 62, fontSize: 78, fontWeight: 940, lineHeight: 1 }}>5,511<span style={{ marginLeft: 13, color: MUTED, fontSize: 31 }}>台</span></div><div style={{ marginTop: 23, color: MUTED, fontSize: 22, fontWeight: 730 }}>完成发货，不自动等于收入确认</div></div>
      </div>
      <div style={{ position: "absolute", left: 160, right: 160, bottom: 220, padding: "17px 22px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${LIME}`, fontFamily: FONT, fontSize: 27, fontWeight: 860 }}>两个数字分别回答不同的问题，不能相加，也不能相互替代。</div>
    </AbsoluteFill>
  );
};

const FounderScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const stage = frame < 300 ? 0 : frame < 620 ? 1 : frame < 910 ? 2 : 3;
  const timeline = [["2013", "浙江理工大学\n机械电子工程"], ["2016", "上海大学机械工程硕士\nXDog 记录"], ["2016.08", "宇树前身在杭州设立"], ["发行前", "董事长、总经理、CTO\n表决权结构"]] as const;
  const founderPortrait = sourceFor(recipes, "wang-xingxing-cctv-zstu.jpg");
  const xdog = sourceFor(recipes, "xdog-shu.png");
  const active = stage === 0 ? 1 : reveal(frame, stage === 1 ? 324 : stage === 2 ? 644 : 934, 14);
  const stageColor = stage === 0 ? TEAL : stage === 1 ? BLUE : stage === 2 ? LIME : CORAL;
  const stageTitle = stage === 1 ? "2016｜早期四足作品" : stage === 2 ? "2016.08｜公司设立" : "发行前｜权利结构";
  const stageValue = stage === 2 ? "杭州设立\n成为公司节点" : stage === 3 ? "68.7816%" : "XDog";
  const stageNote = stage === 2 ? "成立日期和登记地以招股书原页为准。" : stage === 3 ? "发行前表决权口径，不等于发行后持股比例。" : "真实对象来自上海大学校友会公开材料。";
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="创始人与技术起点" title="从 XDog 到今天，沿日期看路线" source="教育、作品、设立与控制权\n分别回到对应公开记录" />
      {stage === 0 ? <div style={{ position: "absolute", left: 72, top: 236, width: 700, zIndex: 11, opacity: active, transform: `translateY(${(1 - active) * 22}px)`, fontFamily: FONT }}><div style={{ height: 394, overflow: "hidden", background: "#02080d", borderTop: `7px solid ${TEAL}`, boxShadow: "0 22px 46px rgba(0,0,0,.34)" }}><Img src={founderPortrait} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div><div style={{ minHeight: 119, padding: "19px 23px", boxSizing: "border-box", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${TEAL}` }}><div style={{ color: TEAL, fontSize: 26, fontWeight: 880 }}>王兴兴｜真实身份画面</div><div style={{ marginTop: 12, color: MUTED, fontSize: 20, fontWeight: 720, lineHeight: 1.35 }}>保留原画面姓名与身份栏；学历、XDog 和控制权由右侧时间线的独立来源证明。</div></div></div> : stage === 1 ? <div style={{ position: "absolute", left: 72, top: 244, width: 700, height: 540, zIndex: 11, display: "flex", alignItems: "center", justifyContent: "center", opacity: active, transform: `translateX(${(1 - active) * -24}px)` }}><div style={{ position: "absolute", inset: 34, background: "radial-gradient(circle at 48% 44%, rgba(56,188,167,.28), transparent 62%)" }} /><Img src={xdog} style={{ position: "relative", zIndex: 1, maxWidth: "88%", maxHeight: "88%", objectFit: "contain", filter: "drop-shadow(0 28px 34px rgba(0,0,0,.46))" }} /><div style={{ position: "absolute", left: 24, bottom: 16, zIndex: 2, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.9)", borderLeft: `5px solid ${LIME}`, fontFamily: FONT, fontSize: 17, fontWeight: 760 }}>真实对象｜上海大学校友会公开材料中的 XDog</div></div> : <div style={{ position: "absolute", left: 72, top: 272, width: 700, height: 430, zIndex: 11, padding: "38px 42px", boxSizing: "border-box", color: WHITE, background: PANEL_DARK, borderTop: `7px solid ${stageColor}`, opacity: active, transform: `translateY(${(1 - active) * 22}px)`, fontFamily: FONT }}><div style={{ color: stageColor, fontSize: 26, fontWeight: 880 }}>{stageTitle}</div><div style={{ marginTop: 30, fontSize: stage === 3 ? 76 : 62, fontWeight: 930, lineHeight: 1.05, whiteSpace: "pre-line" }}>{stageValue}</div><div style={{ marginTop: 28, color: MUTED, fontSize: 25, lineHeight: 1.42, fontWeight: 720 }}>{stageNote}</div></div>}
      <div style={{ position: "absolute", left: 840, right: 72, top: 282, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {timeline.map(([year, text], index) => {
          const active = index === stage;
          return <div key={year} style={{ minHeight: 155, padding: "21px 24px", boxSizing: "border-box", color: WHITE, background: active ? "#1d3541" : PANEL, borderTop: `6px solid ${[TEAL, BLUE, LIME, CORAL][index]}`, fontFamily: FONT, opacity: index <= stage ? 1 : 0.36 }}><div style={{ color: [TEAL, BLUE, LIME, CORAL][index], fontSize: 28, fontWeight: 900 }}>{year}</div><div style={{ marginTop: 17, fontSize: 23, fontWeight: 800, lineHeight: 1.32, whiteSpace: "pre-line" }}>{text}</div></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 840, right: 72, bottom: 218, color: MUTED, fontFamily: FONT, fontSize: 21, fontWeight: 720, lineHeight: 1.45 }}>路线图只整理有日期的教育、作品、设立和控制权节点，不从履历推断性格或经营能力。</div>
      <SourceBadge>教育、公司设立与表决权分别来自学校公开材料和上交所披露；人物肖像需单独完成编辑性引用审查。</SourceBadge>
    </AbsoluteFill>
  );
};

const OperatingScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const q1 = frame >= 620;
  const annualEntered = 1;
  const revenueFill = interpolate(frame, [68, 162], [0, 1], clamp);
  const marginFill = interpolate(frame, [138, 232], [0, 1], clamp);
  const profitFill = interpolate(frame, [240, 352], [0, 1], clamp);
  const q1Entered = reveal(frame, 594, 18);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow={q1 ? "最新一季｜2026 年 1–3 月" : "经营质量｜2025 年"} title={q1 ? "收入还在长，利润节奏变了" : "增长很快，不等于经营已经稳定"} source={q1 ? "一季度经审阅数据\n不能外推全年" : "单位：亿元、%\n来源：宇树科技招股书"} />
      {!q1 ? <>
        <div style={{ position: "absolute", left: 72, right: 72, top: 258, height: 250, opacity: annualEntered, fontFamily: FONT }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: 770 }}>
            <div style={{ color: TEAL, fontSize: 32, fontWeight: 880 }}>2025 年营业收入</div>
            <div style={{ marginTop: 25, height: 62, background: "#1c3440", overflow: "hidden" }}><div style={{ width: `${revenueFill * 100}%`, height: "100%", background: TEAL }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 15, color: WHITE, fontSize: 50, fontWeight: 920 }}><span>16.99</span><span style={{ color: MUTED, fontSize: 30, alignSelf: "flex-end", marginBottom: 8 }}>亿元｜全部口径</span></div>
          </div>
          <div style={{ position: "absolute", left: 920, top: 0, width: 700 }}>
            <div style={{ color: LIME, fontSize: 32, fontWeight: 880 }}>主营业务毛利率</div>
            <div style={{ position: "relative", marginTop: 25, height: 62, background: "#1c3440", overflow: "hidden" }}><div style={{ width: `${marginFill * 60.13}%`, height: "100%", background: LIME }} /><div style={{ position: "absolute", left: "60.13%", top: 0, bottom: 0, width: 2, background: "rgba(255,255,255,.58)" }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 15, color: WHITE, fontSize: 50, fontWeight: 920 }}><span>60.13%</span><span style={{ color: MUTED, fontSize: 30, alignSelf: "flex-end", marginBottom: 8 }}>不可与综合毛利率混用</span></div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 72, right: 72, top: 532, opacity: profitFill, fontFamily: FONT }}>
          <div style={{ color: MUTED, fontSize: 28, fontWeight: 820 }}>同一年度的两种利润口径｜单位：亿元</div>
          <div style={{ position: "relative", marginTop: 18, height: 212, background: "#0d2029", borderTop: "1px solid rgba(255,255,255,.14)" }}>
            <div style={{ position: "absolute", left: 28, top: 21, width: 650 }}><div style={{ color: BLUE, fontSize: 30, fontWeight: 880 }}>归母净利润</div><div style={{ position: "relative", marginTop: 12, height: 54, background: "#1d3341" }}><div style={{ width: `${profitFill * 47}%`, height: "100%", background: BLUE }} /></div><div style={{ marginTop: 9, color: WHITE, fontSize: 42, fontWeight: 920 }}>2.78<span style={{ marginLeft: 10, color: MUTED, fontSize: 28 }}>亿元</span></div></div>
            <div style={{ position: "absolute", right: 28, top: 21, width: 650 }}><div style={{ color: CORAL, fontSize: 30, fontWeight: 880 }}>扣非归母净利润</div><div style={{ position: "relative", marginTop: 12, height: 54, background: "#1d3341" }}><div style={{ width: `${profitFill * 100}%`, height: "100%", background: CORAL }} /></div><div style={{ marginTop: 9, color: WHITE, fontSize: 42, fontWeight: 920 }}>5.91<span style={{ marginLeft: 10, color: MUTED, fontSize: 28 }}>亿元</span></div></div>
          </div>
          <div style={{ marginTop: 16, padding: "14px 18px", color: "#d8e2e7", background: "#173040", borderLeft: `7px solid ${LIME}`, fontSize: 23, fontWeight: 780 }}>两个数字不相加；股份支付会影响差异，应放回会计口径里理解。</div>
        </div>
      </> : <>
        <div style={{ position: "absolute", left: 136, right: 136, top: 276, opacity: q1Entered, fontFamily: FONT }}>
          <div style={{ color: LIME, fontSize: 25, fontWeight: 880 }}>2026 年第一季度｜同比变化</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 24, padding: "30px 30px 28px", borderTop: "2px solid #3a5260", borderBottom: "2px solid #3a5260" }}>
            <div style={{ minHeight: 222, paddingRight: 28, boxSizing: "border-box", borderRight: "2px solid #3a5260" }}>
              <div style={{ color: TEAL, fontSize: 27, fontWeight: 880 }}>营业收入</div>
              <div style={{ marginTop: 34, color: WHITE, fontSize: 62, fontWeight: 920, lineHeight: 1 }}>4.23<span style={{ marginLeft: 11, color: MUTED, fontSize: 29 }}>亿元</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 25, color: TEAL, fontSize: 39, fontWeight: 900 }}><span style={{ width: 0, height: 0, borderLeft: "13px solid transparent", borderRight: "13px solid transparent", borderBottom: `20px solid ${TEAL}` }} /><span>同比 +68.49%</span></div>
              <div style={{ marginTop: 24, color: MUTED, fontSize: 22, fontWeight: 720 }}>一个季度，不外推全年</div>
            </div>
            <div style={{ minHeight: 222, paddingLeft: 12, boxSizing: "border-box" }}>
              <div style={{ color: CORAL, fontSize: 27, fontWeight: 880 }}>扣非归母净利润</div>
              <div style={{ marginTop: 34, color: WHITE, fontSize: 62, fontWeight: 920, lineHeight: 1 }}>0.40<span style={{ marginLeft: 11, color: MUTED, fontSize: 29 }}>亿元</span></div>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 25, color: CORAL, fontSize: 39, fontWeight: 900 }}><span style={{ width: 0, height: 0, borderLeft: "13px solid transparent", borderRight: "13px solid transparent", borderTop: `20px solid ${CORAL}` }} /><span>同比 -52.55%</span></div>
              <div style={{ marginTop: 24, color: MUTED, fontSize: 22, fontWeight: 720 }}>需与收入和费用变化一起理解</div>
            </div>
          </div>
          <div style={{ marginTop: 22, padding: "15px 18px", color: WHITE, background: "#173040", borderLeft: `7px solid ${CORAL}`, fontSize: 27, fontWeight: 860 }}>收入上行，与扣非利润下行，同时出现。</div>
          <div style={{ marginTop: 22, padding: "14px 18px", color: MUTED, borderTop: `3px solid ${LIME}`, fontSize: 22, fontWeight: 760 }}>公开披露给出的背景是研发和销售费用增长更快；这是不是短期波动，仍要等后续报告验证。</div>
        </div>
      </>}
    </AbsoluteFill>
  );
};

const PeerScene: React.FC<{ beat: Beat; clock: UnitreeMasterClock }> = ({ beat, clock }) => {
  return <UnitreePeerComparisonPilotV2
    showCaptions={false}
    variant="current"
    currentBeatStartSec={beat.startSec}
    durationInFrames={frameAt(beat.endSec - beat.startSec)}
    currentClock={clock === "v10_candidate" ? "v10" : "v9"}
  />;
};

const OverseasScene: React.FC<{ clock: UnitreeMasterClock }> = ({ clock }) => <UnitreeOverseasRoutesPilotV2 showCaptions={false} currentClock={clock === "v10_candidate" ? "v10" : "v9"} />;

const IndustryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const forecastStart = 192;
  const quadrupedStart = 314;
  const conditionsStart = 675;
  const conditions = frame >= conditionsStart;
  const introduction = frame < forecastStart;
  const quadruped = frame >= quadrupedStart;
  const stateFrom = quadruped ? quadrupedStart : forecastStart;
  const forecast = quadruped
    ? { metric: "全球四足机器人市场", value: "超过 80", unit: "亿元人民币", color: BLUE, scope: "四足机器人" }
    : { metric: "全球人形机器人市场", value: "150", unit: "亿美元", color: TEAL, scope: "人形机器人" };
  const entered = 0.78 + reveal(frame, stateFrom, 16) * 0.22;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="行业空间｜机构预测" title={conditions ? "空间不是订单，仍要回到三件事" : "人形和四足，必须分开看"} source="GGII 预测经招股书引用\n产品、币种和单位不可相加" />
      {introduction ? <div style={{ position: "absolute", left: 168, right: 168, top: 330, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, fontFamily: FONT }}>
        {[["人形机器人", "美元口径", TEAL], ["四足机器人", "人民币口径", BLUE]].map(([label, unit, color], index) => {
          const introEntered = 0.76 + reveal(frame, index * 32, 16) * 0.24;
          return <div key={label} style={{ minHeight: 205, padding: "30px 32px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `8px solid ${color}`, opacity: introEntered, transform: `translateY(${(1 - introEntered) * 22}px)` }}><div style={{ color, fontSize: 31, fontWeight: 900 }}>{label}</div><div style={{ marginTop: 74, color: MUTED, fontSize: 28, fontWeight: 800 }}>2030 年机构预测｜{unit}</div></div>;
        })}
      </div> : !conditions ? <div style={{ position: "absolute", left: 168, right: 168, top: 292, minHeight: 390, padding: "36px 44px 40px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `9px solid ${forecast.color}`, opacity: entered, transform: `translateY(${(1 - entered) * 22}px)`, fontFamily: FONT }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 32 }}><div style={{ color: forecast.color, fontSize: 30, fontWeight: 900 }}>2030 年｜机构预测</div><div style={{ padding: "9px 14px", color: WHITE, background: PANEL_DARK, border: `1px solid ${forecast.color}`, fontSize: 21, fontWeight: 820 }}>{forecast.scope}</div></div>
        <div style={{ marginTop: 58, color: WHITE, fontSize: 44, fontWeight: 880 }}>{forecast.metric}</div>
        <div style={{ marginTop: 22, color: WHITE, fontSize: 104, fontWeight: 940, lineHeight: 0.95 }}>{forecast.value}<span style={{ marginLeft: 18, color: MUTED, fontSize: 42, fontWeight: 820 }}>{forecast.unit}</span></div>
        <div style={{ marginTop: 49, paddingTop: 20, color: MUTED, borderTop: "1px solid rgba(255,255,255,.22)", fontSize: 25, fontWeight: 760 }}>独立显示对应币种；不与另一类市场预测相加。</div>
      </div> : <div style={{ position: "absolute", left: 150, right: 150, top: 304, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>{[["任务", "能不能重复？", TEAL], ["成本", "能不能降下来？", CORAL], ["复购", "客户会不会持续付钱？", LIME]].map(([label, detail, color], index) => {
        const cardEntered = 0.76 + reveal(frame, conditionsStart + index * 56, 18) * 0.24;
        return <div key={label} style={{ minHeight: 270, padding: "32px 31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${color}`, opacity: cardEntered, transform: `translateY(${(1 - cardEntered) * 24}px)`, fontFamily: FONT }}><div style={{ color, fontSize: 30, fontWeight: 900 }}>{label}</div><div style={{ marginTop: 94, fontSize: 39, fontWeight: 900, lineHeight: 1.16 }}>{detail}</div></div>;
      })}</div>}
    </AbsoluteFill>
  );
};

const ValuationScene: React.FC<{ recipes: Recipe[]; beat: Beat }> = ({ recipes, beat }) => {
  const frame = useCurrentFrame();
  const totalFrames = frameAt(beat.endSec - beat.startSec);
  const introEnd = Math.round(totalFrames * 0.16);
  const metricEnd = Math.round(totalFrames * 0.49);
  // Keep the comparable PS chart established through the verbal boundary.
  // The prior late state swap removed 19.74 while that number was still read.
  const stage = frame < introEnd ? 0 : frame < metricEnd ? 1 : 2;
  const ratioUnitree = reveal(frame, metricEnd + 22, 18);
  const ratioPeers = reveal(frame, metricEnd + 123, 18);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="发行与估值｜口径边界" title="定价不是预测，数字要放回口径里看" source="融资投后、发行时市值、二级市场成交价\n是不同的口径" />
      {stage === 0 ? <div style={{ position: "absolute", left: 118, right: 118, top: 340, display: "grid", gridTemplateColumns: "1fr 90px 1fr 90px 1fr", alignItems: "center", gap: 18, fontFamily: FONT }}><div style={{ minHeight: 222, padding: "27px 28px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `8px solid ${BLUE}`, opacity: 1 }}><div style={{ color: BLUE, fontSize: 25, fontWeight: 900 }}>2025 年 6 月</div><div style={{ marginTop: 38, fontSize: 38, fontWeight: 890 }}>最近一轮融资</div><div style={{ marginTop: 17, fontSize: 60, fontWeight: 940 }}>127<span style={{ marginLeft: 10, color: MUTED, fontSize: 26 }}>亿元投后估值</span></div></div><div style={{ height: 4, background: "#4b6470", opacity: reveal(frame, 54, 16) }} /><div style={{ minHeight: 222, padding: "27px 28px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `8px solid ${TEAL}`, opacity: reveal(frame, 86, 18) }}><div style={{ color: TEAL, fontSize: 25, fontWeight: 900 }}>本次发行</div><div style={{ marginTop: 38, fontSize: 38, fontWeight: 890 }}>上市时市值</div><div style={{ marginTop: 17, fontSize: 60, fontWeight: 940 }}>约 610<span style={{ marginLeft: 10, color: MUTED, fontSize: 26 }}>亿元</span></div></div><div style={{ height: 4, background: "#4b6470", opacity: reveal(frame, 120, 16) }} /><div style={{ minHeight: 222, padding: "27px 28px", boxSizing: "border-box", color: WHITE, background: PANEL_DARK, borderTop: `8px solid ${MUTED}`, opacity: reveal(frame, 152, 18) }}><div style={{ color: MUTED, fontSize: 25, fontWeight: 900 }}>二级市场成交价</div><div style={{ marginTop: 38, fontSize: 38, fontWeight: 890 }}>不放进同一条线</div><div style={{ marginTop: 27, color: MUTED, fontSize: 24, fontWeight: 760, lineHeight: 1.45 }}>本片不做价格预测或交易建议。</div></div></div> : null}
      {stage === 1 ? <div style={{ position: "absolute", left: 140, right: 140, top: 320, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}><MetricCard label="最近一轮市场化融资" value="127" unit="亿元" note="2025 年 6 月｜投后估值" color={BLUE} from={100} /><MetricCard label="本次发行定价" value="约 610" unit="亿元" note="2026 年 8 月｜上市时市值" color={TEAL} from={245} /></div> : null}
      {stage === 2 ? <div style={{ position: "absolute", left: 164, right: 164, top: 292, fontFamily: FONT }}><div style={{ color: MUTED, fontSize: 25, fontWeight: 800 }}>发行公告列示的市销率比较｜单位：倍</div><div style={{ position: "relative", marginTop: 38, height: 94, background: "#19313c", overflow: "hidden", opacity: ratioUnitree }}><div style={{ height: "100%", width: `${ratioUnitree * 100}%`, background: LIME }} /><div style={{ position: "absolute", left: 30, top: 24, color: INK, fontSize: 30, fontWeight: 930 }}>宇树｜35.89</div></div><div style={{ position: "relative", marginTop: 32, height: 94, background: "#19313c", overflow: "hidden", opacity: ratioPeers }}><div style={{ height: "100%", width: `${ratioPeers * 55.01}%`, background: BLUE }} /><div style={{ position: "absolute", left: 30, top: 24, color: WHITE, fontSize: 30, fontWeight: 930 }}>优必选与越疆平均值｜19.74</div></div><div style={{ marginTop: 38, padding: "18px 23px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${CORAL}`, fontSize: 25, fontWeight: 840 }}>这是发行定价下的可比边界，不是价格预测或交易建议。</div></div> : null}
    </AbsoluteFill>
  );
};

const ObservationScene: React.FC<{ recipes: Recipe[] }> = ({ recipes }) => {
  const frame = useCurrentFrame();
  const final = frame >= OBSERVATION_B2_START;
  const finalFrame = Math.max(0, frame - OBSERVATION_B2_START);
  const conclusionStates = [
    { label: "已确认", value: "已有三类产品收入", color: TEAL, from: 282 },
    { label: "还待观察", value: "持续交付", color: BLUE, from: 414 },
    { label: "还待观察", value: "收入、利润与现金", color: CORAL, from: 652 }
  ];
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {final ? <>
        <Sequence from={OBSERVATION_B2_START} durationInFrames={frameAt(30.2)}>
          <OffthreadVideo muted src={sourceFor(recipes, "b2-stairs-outro-safe-hold-v4.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.46), rgba(3,12,18,.12) 55%, rgba(3,12,18,.57))" }} />
        <div style={{ position: "absolute", left: 72, top: 56, zIndex: 20, color: WHITE, fontFamily: FONT }}>
          <div style={{ color: LIME, fontSize: 24, fontWeight: 860 }}>舞台之外</div>
          <div style={{ marginTop: 10, fontSize: 55, fontWeight: 920 }}>下一份答卷，仍在经营里</div>
        </div>
        <div style={{ position: "absolute", right: 72, top: 278, zIndex: 20, width: 540, display: "grid", gap: 14, fontFamily: FONT }}>
          {conclusionStates.map((state) => {
            const entered = reveal(finalFrame, state.from, 16);
            return <div key={state.value} style={{ minHeight: 116, padding: "18px 22px", boxSizing: "border-box", color: WHITE, background: "rgba(6,20,28,.9)", borderLeft: `7px solid ${state.color}`, opacity: entered, transform: `translateX(${(1 - entered) * 24}px)` }}>
              <div style={{ color: state.color, fontSize: 20, fontWeight: 850 }}>{state.label}</div>
              <div style={{ marginTop: 17, fontSize: 34, fontWeight: 900, lineHeight: 1.12 }}>{state.value}</div>
            </div>;
          })}
        </div>
        <SourceBadge>B2：Unitree 官网公开楼梯演示。官网画面不替代客户交付或复购证据。</SourceBadge>
      </> : <><Header eyebrow="结尾｜从舞台回到生意" title="接下来最值得盯住的，不是一个口号" source="已披露事实与下一期观察项\n不含目标价或经营预测" /><div style={{ position: "absolute", left: 140, right: 140, top: 336, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>{[["产品卖出去以后", "收入", TEAL], ["收入增长以后", "利润", CORAL], ["利润之外", "现金", LIME]].map(([label, value, color], index) => { const entered = index === 0 ? 1 : reveal(frame, 42 + index * 58, 16); return <div key={value} style={{ minHeight: 260, padding: "31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${color}`, opacity: entered, transform: `translateY(${(1 - entered) * 20}px)`, fontFamily: FONT }}><div style={{ color: MUTED, fontSize: 22, fontWeight: 760 }}>{label}</div><div style={{ marginTop: 76, color, fontSize: 65, fontWeight: 930 }}>{value}</div></div>; })}</div><div style={{ position: "absolute", left: 140, right: 140, bottom: 202, color: MUTED, fontFamily: FONT, fontSize: 25, fontWeight: 760, textAlign: "center" }}>从舞台回到经营，这三个词才会落到实际数字里。</div></>}
    </AbsoluteFill>
  );
};

const SceneForBeat: React.FC<{ beat: Beat; recipeSource: Recipe[]; clock: UnitreeMasterClock; galaFirst?: boolean }> = ({ beat, recipeSource, clock, galaFirst = false }) => {
  const recipes = recipesFor(recipeSource, beat.id);
  switch (recipes[0].mainMotion) {
    case "still-to-labeled-event-node": return <OpeningScene recipes={recipes} galaFirst={galaFirst} />;
    case "product-axis-expands": return <ScopeScene recipes={recipes} />;
    case "product-action-to-product-page": return <ProductScene recipes={recipes} clock={clock} />;
    case "primary-record-to-revenue-split": return <RevenueMixScene recipes={recipes} />;
    case "dual-metric-spread": return <VolumePriceScene recipes={recipes} />;
    case "model-change-to-shipment-fork": return <HumanoidScene recipes={recipes} />;
    case "source-page-to-timeline-entry": return <FounderScene recipes={recipes} />;
    case "financial-metric-split": return <OperatingScene recipes={recipes} />;
    case "product-register-to-peer-revenue-positioning": return <PeerScene beat={beat} clock={clock} />;
    case "route-axis-first-focus": return <OverseasScene clock={clock} />;
    case "unit-separated-forecast-containers": return <IndustryScene />;
    case "valuation-containers-separate": return <ValuationScene recipes={recipes} beat={beat} />;
    case "evidence-to-conclusion-gather": return <ObservationScene recipes={recipes} />;
    default: throw new Error(`未实现的正式镜头动作：${recipes[0].mainMotion}`);
  }
};

export const UnitreeDeepDiveMasterV5: React.FC<{ galaFirst?: boolean; clock?: UnitreeMasterClock }> = ({ galaFirst = false, clock = "formal" }) => {
  const source = clockFor(clock);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Audio src={asset(source.audioFile)} />
      {source.beats.map((beat) => {
        const from = chapterFrameAt(beat.startSec);
        const until = chapterFrameAt(beat.endSec);
        return <Sequence key={beat.id} from={from} durationInFrames={Math.max(1, until - from)}><SceneForBeat beat={beat} recipeSource={source.recipes} clock={clock} galaFirst={galaFirst} /></Sequence>;
      })}
      <BrandMark />
      <CaptionLayer captions={source.captions} />
    </AbsoluteFill>
  );
};
