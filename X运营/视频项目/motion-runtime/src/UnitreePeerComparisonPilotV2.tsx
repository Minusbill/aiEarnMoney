import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-peer/rebuild-v2/captions.json";
import currentCaptionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
// The full-film master and this current-clock peer segment share one copied
// asset root. Keeping the old pilot root here let stale assets mask missing
// master assets during local preview.
const BASE = "unitree-deep-dive-v5";
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#0b1422";
const PANEL = "#101f2e";
const LIME = "#c8f347";
const TEAL = "#36b9a7";
const CORAL = "#f07862";
const MUTED = "#9aacb8";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const asset = (path: string) => staticFile(`${BASE}/${path}`);

type Caption = { startSec: number; endSec: number; text: string };
type PeerVariant = "legacy" | "current";
type CurrentClock = "v9" | "v10";
type Peer = {
  name: string;
  product: string;
  scope: string;
  revenue: number;
  margin: number;
  media: string;
  poster: string;
  video?: boolean;
  contain?: boolean;
};

const captions = captionsSource.segments as Caption[];
const currentCaptions = currentCaptionsSource.segments as Caption[];
const peers: Peer[] = [
  { name: "优必选", product: "Walker S", scope: "工业人形", revenue: 20.01, margin: -35.71, media: "assets/peer-official/ubtech-walker-s-official.webp", poster: "assets/peer-official/ubtech-walker-s-official.webp" },
  { name: "宇树", product: "G1 / Go2 / B2", scope: "人形、四足、组件", revenue: 16.99, margin: 34.77, media: "assets/official-g1-hero-original.jpg", poster: "assets/official-g1-hero-original.jpg" },
  { name: "越疆", product: "CRA 系列", scope: "协作机械臂", revenue: 4.93, margin: -25.05, media: "assets/peer-official/dobot-cra-safe-1.10-4.70.mp4", poster: "assets/peer-official/dobot-cra-safe-poster.png", video: true },
  { name: "云深处", product: "绝影 X30", scope: "行业四足", revenue: 3.37, margin: 4.48, media: "assets/peer-official/deeprobotics-x30-safe-0.15-2.60-hold-v2.mp4", poster: "assets/peer-official/deeprobotics-x30-safe-poster.png", video: true, contain: true },
  { name: "乐聚", product: "KUAVO 5 / 5-W", scope: "人形与轮式人形", revenue: 2.58, margin: -30.07, media: "assets/peer-official/leju-kuavo-5-official.jpg", poster: "assets/peer-official/leju-kuavo-5-official.jpg" }
];

const eased = (second: number, start: number, duration = 0.35) => interpolate(second, [start, start + duration], [0, 1], clamp);

const Header: React.FC<{ eyebrow: string; title: string; note?: string }> = ({ eyebrow, title, note = "2025 年同口径经营样本\n来源：宇树科技招股书 p140" }) => (
  <div style={{ position: "absolute", left: 72, top: 48, right: 72, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
    <div>
      <div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 850 }}>{eyebrow}</div>
      <div style={{ marginTop: 9, color: "#ffffff", fontFamily: FONT, fontSize: 56, fontWeight: 900, lineHeight: 1.08 }}>{title}</div>
    </div>
    <div style={{ color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 650, textAlign: "right", lineHeight: 1.4 }}>{note.replace(/\\n/g, "\n").split("\n").map((line) => <React.Fragment key={line}>{line}<br /></React.Fragment>)}</div>
  </div>
);

const CaptionLayer: React.FC<{ variant: PeerVariant; beatStartSec: number }> = ({ variant, beatStartSec }) => {
  const localSecond = useCurrentFrame() / FPS;
  const second = variant === "current" ? beatStartSec + localSecond : localSecond;
  const source = variant === "current" ? currentCaptions : captions;
  const caption = source.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 90, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(4,10,16,.92)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const ProductStage: React.FC<{ peer: Peer }> = ({ peer }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 18], [1.025, 1], clamp);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Header eyebrow="国内同行｜先看产品" title={`${peer.name} · ${peer.product}`} note="事实对象：公司官网公开资料\n编辑性引用，仅建立产品形态" />
      <div style={{ position: "absolute", left: 72, top: 194, width: 1240, height: 704, overflow: "hidden", background: "#061018", border: "1px solid rgba(255,255,255,.18)" }}>
        {peer.video ? <OffthreadVideo muted src={asset(peer.media)} style={{ width: "100%", height: "100%", objectFit: peer.contain ? "contain" : "cover", transform: `scale(${scale})` }} /> : <Img src={asset(peer.media)} style={{ width: "100%", height: "100%", objectFit: peer.contain ? "contain" : "cover", transform: `scale(${scale})` }} />}
      </div>
      <div style={{ position: "absolute", left: 1370, top: 278, width: 414 }}>
        <div style={{ color: TEAL, fontFamily: FONT, fontSize: 23, fontWeight: 850 }}>产品形态</div>
        <div style={{ marginTop: 18, color: "#ffffff", fontFamily: FONT, fontSize: 42, fontWeight: 900, lineHeight: 1.18 }}>{peer.scope}</div>
        <div style={{ marginTop: 34, width: 280, height: 7, background: LIME }} />
        <div style={{ marginTop: 31, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 650, lineHeight: 1.45 }}>图源：对应公司官网<br />仅建立产品形态<br />不构成技术排名</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: TEAL }} />
    </AbsoluteFill>
  );
};

const ComparisonStage: React.FC<{ chartStartSec: number; revenueStartSec: number; marginStartSec: number; notesStartSec: number; establishFirstRow: boolean }> = ({ chartStartSec, revenueStartSec, marginStartSec, notesStartSec, establishFirstRow }) => {
  const second = useCurrentFrame() / FPS;
  const grid = establishFirstRow ? 1 : eased(second, chartStartSec, 0.45);
  const revenue = eased(second, revenueStartSec, 0.5);
  const margin = eased(second, marginStartSec, 0.5);
  const notes = eased(second, notesStartSec, 0.45);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Header eyebrow="国内同行｜经营结果" title="产品不同，经营数据不等于技术总榜" />
      <div style={{ position: "absolute", left: 72, top: 188, width: 1776, height: 700, opacity: grid }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 76, display: "grid", gridTemplateColumns: "420px 700px 1fr", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,.2)", color: MUTED, fontFamily: FONT, fontSize: 28, fontWeight: 750 }}>
          <div>公司 / 产品范围</div><div>营业收入（亿元）</div><div>扣非净利率</div>
        </div>
        {peers.map((peer, index) => {
          const y = 104 + index * 104;
          const rowDelay = index * 0.13;
          const rowReveal = establishFirstRow && index === 0 ? 1 : eased(second, chartStartSec + 0.282 + rowDelay, 0.32);
          const barWidth = peer.revenue / 21 * 584 * revenue;
          const positive = peer.margin >= 0;
          // Keep profitability inside its own zero-axis area. The old negative
          // bars began in the revenue column, making the two measures collide.
          const marginBaseline = 1440;
          const marginWidth = Math.abs(peer.margin) / 40 * 270 * margin;
          const revenueLabelLeft = Math.min(930, 452 + barWidth);
          const marginLabelLeft = positive
            ? Math.min(1688, marginBaseline + marginWidth + 12)
            : Math.max(1060, marginBaseline - marginWidth - 120);
          const unitree = peer.name === "宇树";
          return (
            <div key={peer.name} style={{ position: "absolute", left: 0, right: 0, top: y, height: 86, opacity: rowReveal, transform: `translateY(${(1 - rowReveal) * 14}px)` }}>
              <div style={{ position: "absolute", left: 0, top: 2, display: "flex", alignItems: "center", gap: 14, width: 400 }}>
                <Img src={asset(peer.poster)} style={{ width: 74, height: 68, objectFit: peer.contain ? "contain" : "cover", background: PANEL }} />
                <div><div style={{ color: "#ffffff", fontFamily: FONT, fontSize: 32, fontWeight: 850 }}>{peer.name}</div><div style={{ marginTop: 4, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 650 }}>{peer.scope}</div></div>
              </div>
              <div style={{ position: "absolute", left: 440, top: 16, width: 584, height: 42, background: "#263846" }} />
              <div style={{ position: "absolute", left: 440, top: 16, width: barWidth, height: 42, background: unitree ? LIME : TEAL }} />
              <div style={{ position: "absolute", left: revenueLabelLeft, top: 19, color: "#ffffff", opacity: revenue, fontFamily: FONT, fontSize: 30, fontWeight: 850 }}>{peer.revenue.toFixed(2)}</div>
              <div style={{ position: "absolute", left: 1170, top: 36, width: 540, height: 2, background: "#496071" }} />
              <div style={{ position: "absolute", left: positive ? marginBaseline : marginBaseline - marginWidth, top: 20, width: marginWidth, height: 34, background: unitree ? LIME : positive ? TEAL : CORAL }} />
              <div style={{ position: "absolute", left: marginLabelLeft, top: 19, width: 110, color: "#ffffff", opacity: margin, fontFamily: FONT, fontSize: 28, fontWeight: 850, textAlign: positive ? "left" : "right" }}>{peer.margin > 0 ? "+" : ""}{peer.margin.toFixed(2)}%</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 440, bottom: 30, right: 28, minHeight: 58, padding: "14px 18px", boxSizing: "border-box", color: "#d8e2e7", background: "#173040", borderLeft: `7px solid ${CORAL}`, opacity: notes, fontFamily: FONT, fontSize: 22, fontWeight: 760 }}>同一时期、单位和定义下的经营样本。产品范围不同，不代表同类产品性能排名。</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: LIME }} />
    </AbsoluteFill>
  );
};

const BoundaryStage: React.FC<{ startSec: number; establishFirstCard: boolean }> = ({ startSec, establishFirstCard }) => {
  const second = useCurrentFrame() / FPS;
  const cards = [
    ["这组数字", "经营结果"],
    ["不能回答", "技术总排名"],
    ["还要回到", "任务、客户、产品范围"]
  ];
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Header eyebrow="比较边界" title="技术水平，还要回到具体任务" />
      <div style={{ position: "absolute", left: 72, right: 72, top: 244, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {cards.map(([eyebrow, title], index) => {
          const reveal = establishFirstCard && index === 0 ? 1 : eased(second, startSec + index * 0.55, 0.38);
          return <div key={title} style={{ height: 240, boxSizing: "border-box", padding: "34px", color: "#ffffff", background: index === 1 ? "#253849" : PANEL, borderTop: `6px solid ${index === 1 ? CORAL : index === 2 ? TEAL : LIME}`, opacity: reveal, transform: `translateY(${(1 - reveal) * 26}px)` }}><div style={{ color: MUTED, fontFamily: FONT, fontSize: 24, fontWeight: 800 }}>{eyebrow}</div><div style={{ marginTop: 27, fontFamily: FONT, fontSize: index === 2 ? 36 : 42, fontWeight: 900, lineHeight: 1.18 }}>{title}</div></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 534, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
        {peers.map((peer, index) => {
          const reveal = eased(second, startSec + 1.716 + index * 0.24, 0.28);
          return <div key={peer.name} style={{ height: 210, overflow: "hidden", position: "relative", opacity: reveal, background: PANEL }}><Img src={asset(peer.poster)} style={{ width: "100%", height: "100%", objectFit: peer.contain ? "contain" : "cover" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "13px 10px", color: "#ffffff", background: "rgba(3,9,16,.86)", fontFamily: FONT, fontSize: 22, fontWeight: 850, textAlign: "center" }}>{peer.name}</div></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: CORAL }} />
    </AbsoluteFill>
  );
};

export const UnitreePeerComparisonPilotV2: React.FC<{ showCaptions?: boolean; variant?: PeerVariant; durationInFrames?: number; currentBeatStartSec?: number; currentClock?: CurrentClock }> = ({ showCaptions = true, variant = "legacy", durationInFrames, currentBeatStartSec, currentClock = "v9" }) => {
  const second = useCurrentFrame() / FPS;
  const current = variant === "current";
  const baseFrames = current ? 1445 : 1458;
  const totalFrames = current ? Math.max(1, durationInFrames ?? baseFrames) : baseFrames;
  const scaleCurrentFrame = (frame: number) => current ? Math.round(frame / baseFrames * totalFrames) : frame;
  const timing = currentClock === "v10"
    ? { beatStartSec: 195.61, cra: 203.945, x30: 207.43, kuavo: 211.657, comparison: 215.983, revenue: 221.779, margin: 226.88, notes: 230.087, boundary: 238.11 }
    : { beatStartSec: 190.157, cra: 197.109, x30: 201.049, kuavo: 204.997, comparison: 209.138, revenue: 214.392, margin: 219.011, notes: 230.087, boundary: 233.051 };
  const beatStartSec = current ? currentBeatStartSec ?? timing.beatStartSec : 0;
  // The current master is timed to the measured narration. Product changes
  // and data states must land on the matching spoken subject, rather than
  // stretching the former pilot's proportions to a new beat duration.
  const captionFrame = (absoluteSecond: number) => Math.round((absoluteSecond - beatStartSec) * FPS);
  const stageFrames = current
    ? [
        0,
        captionFrame(timing.cra), // CRA
        captionFrame(timing.x30), // X30
        captionFrame(timing.kuavo), // KUAVO
        captionFrame(timing.comparison)  // operating comparison
      ]
    : [0, 236, 327, 447, 576];
  const chartStartSec = stageFrames[4] / FPS;
  const revenueStartSec = current ? captionFrame(timing.revenue) / FPS : scaleCurrentFrame(748) / FPS;
  const marginStartSec = current ? captionFrame(timing.margin) / FPS : scaleCurrentFrame(900) / FPS;
  const notesStartSec = current ? captionFrame(timing.notes) / FPS : scaleCurrentFrame(1234) / FPS;
  const boundaryStartSec = current ? captionFrame(timing.boundary) / FPS : scaleCurrentFrame(1321) / FPS;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Sequence from={stageFrames[0]} durationInFrames={stageFrames[1] - stageFrames[0]}><ProductStage peer={peers[0]} /></Sequence>
      <Sequence from={stageFrames[1]} durationInFrames={stageFrames[2] - stageFrames[1]}><ProductStage peer={peers[2]} /></Sequence>
      <Sequence from={stageFrames[2]} durationInFrames={stageFrames[3] - stageFrames[2]}><ProductStage peer={peers[3]} /></Sequence>
      <Sequence from={stageFrames[3]} durationInFrames={stageFrames[4] - stageFrames[3]}><ProductStage peer={peers[4]} /></Sequence>
      {second >= chartStartSec && second < boundaryStartSec ? <ComparisonStage chartStartSec={chartStartSec} revenueStartSec={revenueStartSec} marginStartSec={marginStartSec} notesStartSec={notesStartSec} establishFirstRow={current} /> : null}
      {second >= boundaryStartSec && second < totalFrames / FPS ? <BoundaryStage startSec={boundaryStartSec} establishFirstCard={current} /> : null}
      {showCaptions ? <CaptionLayer variant={variant} beatStartSec={beatStartSec} /> : null}
    </AbsoluteFill>
  );
};
