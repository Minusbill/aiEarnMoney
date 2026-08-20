import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
export const OPENING_PRELUDE_FRAMES = 18;
export const OPENING_CONTENT_FRAMES = 506;
const COVER_END = 54;
const GALA_END = 116;
const G1_ACTION_END = 302;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const asset = (relative: string) => staticFile(`unitree-deep-dive-v5/${relative}`);

type Caption = { startSec: number; endSec: number; text: string };
const CAPTIONS = captionsSource.segments as Caption[];

const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const BrandMark: React.FC = () => (
  <div style={{ position: "absolute", right: 56, top: 42, zIndex: 180, display: "flex", alignItems: "center", gap: 10, padding: "9px 13px", color: WHITE, background: "rgba(3,12,18,.88)", border: "1px solid rgba(200,243,71,.62)", boxShadow: "0 8px 20px rgba(0,0,0,.28)", fontFamily: FONT, whiteSpace: "nowrap" }}>
    <span aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#ef91a2" }} />
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#f2c45d" }} />
      <i style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: "#7fae93" }} />
    </span>
    <span style={{ color: WHITE, fontSize: 22, fontWeight: 920 }}>纯纯AI</span>
    <span style={{ color: MUTED, fontSize: 15, fontWeight: 760 }}>原创解读</span>
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < OPENING_PRELUDE_FRAMES) return null;
  const second = (frame - OPENING_PRELUDE_FRAMES) / FPS;
  const caption = CAPTIONS.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 200, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", color: WHITE, background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize: text.length > 21 ? 56 : 58, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const OpeningContent: React.FC = () => {
  const frame = useCurrentFrame();
  const stage = frame < COVER_END ? "cover" : frame < GALA_END ? "gala" : frame < G1_ACTION_END ? "g1-action" : "g1-context";
  const questions = ["它现在卖什么？", "这门生意跑得怎样？", "走向公开市场后，还要证明什么？"];
  const source = stage === "cover"
    ? "纯纯AI：原创解读。G1、Go2 为 Unitree 官网公开产品素材。"
    : stage === "gala"
    ? "2025 春晚表演：CGTN 公开视频。后续 G1 动作为 Unitree 官网公开素材。"
    : "G1：Unitree 官网公开动作与产品图；不把官网演示写成客户交付或性能排名。";
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {stage === "cover" ? <Img src={asset("assets/cover-video-1920x1080.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {stage === "gala" ? <>
        <AbsoluteFill style={{ background: "#07151d" }} />
        <div style={{ position: "absolute", left: 570, right: 58, top: 178, aspectRatio: "16 / 9", overflow: "hidden", background: "#02070b", boxShadow: "0 26px 68px rgba(0,0,0,.46)", border: "1px solid rgba(185,247,93,.26)" }}>
          <Sequence from={COVER_END} durationInFrames={GALA_END - COVER_END}>
            <OffthreadVideo muted src={asset("assets/official-video/cgtn-unitree-2025-spring-gala-safe-hold-v1.mp4")} endAt={GALA_END - COVER_END} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 5, background: LIME }} />
        </div>
      </> : null}
      {stage === "g1-action" ? <>
        <Sequence from={GALA_END} durationInFrames={G1_ACTION_END - GALA_END}>
          <OffthreadVideo muted src={asset("assets/official-video/g1-learning.mp4")} endAt={G1_ACTION_END - GALA_END} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Sequence>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.86), rgba(3,12,18,.12) 67%, rgba(3,12,18,.45))" }} />
      </> : null}
      {stage === "g1-context" ? <>
        <Img src={asset("assets/official-g1-hero-original.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.02 + (frame - G1_ACTION_END) * 0.00012})` }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(3,12,18,.86), rgba(3,12,18,.18) 67%, rgba(3,12,18,.46))" }} />
      </> : null}
      {stage !== "cover" ? <>
        <div style={{ position: "absolute", left: 72, top: 122, zIndex: 15, width: 800, color: WHITE, fontFamily: FONT }}>
          <div style={{ color: LIME, fontSize: 25, fontWeight: 880 }}>宇树科技｜公司深度介绍</div>
          <div style={{ marginTop: 16, fontSize: 72, fontWeight: 930, lineHeight: 1.05 }}>春晚舞台之外<br />宇树是什么公司？</div>
        </div>
        <div style={{ position: "absolute", left: 72, top: 352, zIndex: 16, width: 430, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 720, lineHeight: 1.42 }}>{source}</div>
        <div style={{ position: "absolute", left: 72, right: 72, bottom: 210, zIndex: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 }}>
          {questions.map((question, index) => {
            const entered = reveal(frame, 190 + index * 54, 18);
            return <div key={question} style={{ minHeight: 145, padding: "23px 26px", boxSizing: "border-box", color: WHITE, background: "rgba(6,19,25,.92)", borderTop: `7px solid ${[LIME, TEAL, CORAL][index]}`, opacity: entered, transform: `translateY(${(1 - entered) * 24}px)`, fontFamily: FONT, fontSize: 32, fontWeight: 900, lineHeight: 1.17 }}>{question}</div>;
          })}
        </div>
      </> : null}
    </AbsoluteFill>
  );
};

// Keeps the first frame quiet long enough for the cover to establish, then starts
// the selected B narration and the caption clock together without altering the master.
export const UnitreeOpeningPreludePilotV5: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Img src={asset("assets/cover-video-1920x1080.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Sequence from={OPENING_PRELUDE_FRAMES} durationInFrames={OPENING_CONTENT_FRAMES}>
      <OpeningContent />
      <Audio src={asset("audio/narration.mp3")} />
    </Sequence>
    <BrandMark />
    <CaptionLayer />
  </AbsoluteFill>
);
