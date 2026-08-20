import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-data/rebuild-v1/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const VOLUME_FROM = 553;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#071621";
const PANEL = "#102838";
const LINE = "#315166";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const BLUE = "#4f8fe7";
const CORAL = "#f07862";
const MUTED = "#a5bac8";
const WHITE = "#f5f9fc";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };

const captions = captionsSource.segments as Caption[];
const revenueRows = [
  { label: "人形机器人", value: "8.68", percent: "51.78%", color: TEAL, note: "2025 年主营业务收入" },
  { label: "四足机器人", value: "6.98", percent: "41.62%", color: BLUE, note: "2025 年主营业务收入" },
  { label: "组件及其他", value: "1.11", percent: "6.60%", color: CORAL, note: "组件 6.19% + 其他 0.41%" }
] as const;

const reveal = (frame: number, from: number, duration = 16) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const CaptionLayer: React.FC = () => {
  const second = useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 90, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

const Header: React.FC<{ eyebrow: string; title: string; note: string }> = ({ eyebrow, title, note }) => (
  <div style={{ position: "absolute", left: 72, top: 50, right: 72, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
    <div>
      <div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 850 }}>{eyebrow}</div>
      <div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 900, lineHeight: 1.08 }}>{title}</div>
    </div>
    <div style={{ maxWidth: 410, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 19, fontWeight: 680, lineHeight: 1.45, textAlign: "right", whiteSpace: "pre-line" }}>{note}</div>
  </div>
);

const RevenueMixStage: React.FC = () => {
  const frame = useCurrentFrame();
  const overview = reveal(frame, 0, 10);
  const overviewVisible = frame < 34;
  const total = reveal(frame, 34, 18);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Header eyebrow="收入结构｜2025 年" title="三类产品，构成一张收入图" note={"单位：亿元、%\n来源：宇树科技招股意向书 p1-1-144"} />
      <div style={{ position: "absolute", left: 72, right: 72, top: 318, zIndex: 3, display: "flex", alignItems: "center", justifyContent: "center", gap: 20, opacity: overviewVisible ? overview : 0, transform: `translateY(${(1 - overview) * 18}px)` }}>
        {revenueRows.map((row, index) => <React.Fragment key={row.label}>
          <div style={{ minWidth: 190, padding: "17px 22px", boxSizing: "border-box", color: row.color, background: "#102838", borderTop: `6px solid ${row.color}`, fontFamily: FONT, fontSize: 28, fontWeight: 880, textAlign: "center" }}>{row.label}</div>
          {index < revenueRows.length - 1 ? <div style={{ color: MUTED, fontFamily: FONT, fontSize: 36, fontWeight: 840 }}>+</div> : null}
        </React.Fragment>)}
        <div style={{ width: 60, height: 4, background: LIME }} />
        <div style={{ padding: "15px 25px", color: NAVY, background: LIME, fontFamily: FONT, fontSize: 30, fontWeight: 930 }}>16.76 亿元</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 246, height: 474, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
        {revenueRows.map((row, index) => {
          const local = Math.max(0, frame - 34 - index * 76);
          // The overview hands off to the first detailed card on one opaque frame.
          // Later cards still establish sequentially, but two readable states never overlap.
          const entered = index === 0 ? (frame >= 34 ? 1 : 0) : spring({ fps: FPS, frame: local, config: { damping: 17, stiffness: 126, mass: 0.78 } });
          const fill = reveal(frame, 74 + index * 76, 30) * Number.parseFloat(row.percent) / 100;
          return (
            <div key={row.label} style={{ position: "relative", overflow: "hidden", padding: "34px 38px", background: PANEL, border: `1px solid ${LINE}`, boxSizing: "border-box", opacity: entered, transform: `translateY(${(1 - entered) * 34}px)` }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 100}%`, background: row.color, opacity: 0.18, transformOrigin: "bottom" }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: 8, height: "100%", background: row.color }} />
              <div style={{ position: "relative", color: row.color, fontFamily: FONT, fontSize: 28, fontWeight: 880 }}>{row.label}</div>
              <div style={{ position: "relative", marginTop: 68, color: WHITE, fontFamily: FONT, fontSize: 74, fontWeight: 900, lineHeight: 0.94 }}>{row.value}<span style={{ marginLeft: 10, color: MUTED, fontSize: 30 }}>亿元</span></div>
              <div style={{ position: "relative", marginTop: 22, color: WHITE, fontFamily: FONT, fontSize: 46, fontWeight: 900 }}>{row.percent}</div>
              <div style={{ position: "relative", marginTop: 22, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 700 }}>{row.note}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 760, height: 104, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", boxSizing: "border-box", color: WHITE, background: "#0b2030", borderLeft: `8px solid ${LIME}`, opacity: total }}>
        <span style={{ fontFamily: FONT, fontSize: 30, fontWeight: 820 }}>主营业务收入合计</span>
        <span style={{ fontFamily: FONT, fontSize: 46, fontWeight: 900 }}>16.76 亿元</span>
        <span style={{ color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 680 }}>主营业务收入，不等同于全部口径的营业收入</span>
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 187, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 670 }}>数据关系图：以原始披露表为准；本图不比较销量、出货量或单一型号价格。</div>
    </AbsoluteFill>
  );
};

const VolumePriceStage: React.FC = () => {
  const frame = useCurrentFrame();
  const source = reveal(frame, 650, 18);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <OffthreadVideo muted src={staticFile("unitree-deep-dive-full/volume-price-stage-v1-clean.mp4")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 176, zIndex: 21, display: "flex", justifyContent: "space-between", color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 680, opacity: source }}><span>数据来源：宇树科技招股意向书 p1-1-143、p1-1-144</span><span>3D 深度为编辑表达；数值、单位和比较口径以标签为准</span></div>
    </AbsoluteFill>
  );
};

export const UnitreeDataChapterPilotV1: React.FC<{ includeAudio?: boolean; showCaptions?: boolean }> = ({ includeAudio = true, showCaptions = true }) => (
  <AbsoluteFill style={{ background: NAVY }}>
    {includeAudio ? <Audio src={staticFile("unitree-deep-dive-data-pilot/narration.wav")} /> : null}
    <Sequence from={0} durationInFrames={VOLUME_FROM}><RevenueMixStage /></Sequence>
    <Sequence from={VOLUME_FROM} durationInFrames={773}><VolumePriceStage /></Sequence>
    {showCaptions ? <CaptionLayer /> : null}
  </AbsoluteFill>
);
