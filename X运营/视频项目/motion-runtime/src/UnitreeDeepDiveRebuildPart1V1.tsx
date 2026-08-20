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
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";
import { UnitreeDataChapterPilotV1 } from "./UnitreeDataChapterPilotV1";
import { UnitreeProductChapterPilotV1 } from "./UnitreeProductChapterPilotV1";

const FPS = 30;
const PRODUCT_FROM = 815;
const DATA_FROM = 1511;
const DATA_REVENUE_FRAMES = 553;
const DATA_VOLUME_PRICE_FRAMES = 773;
const DATA_CAPTION_FROM_SEC = 50.354;
const DATA_CAPTION_TO_SEC = 94.535;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const MUTED = "#b7c8cf";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };
const captions = captionsSource.segments as Caption[];
const asset = (file: string) => staticFile(`unitree-deep-dive-rebuild-part1/${file}`);

const ease = (frame: number, from: number, duration: number) =>
  interpolate(frame, [from, from + duration], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  // The approved data segment already carries the same reviewed caption layer.
  if (second >= DATA_CAPTION_FROM_SEC && second < DATA_CAPTION_TO_SEC) return null;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const opacity = Math.min(
    ease(frame, Math.round(caption.startSec * FPS), 4),
    1 - ease(frame, Math.max(0, Math.round(caption.endSec * FPS) - 4), 4)
  );
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none", opacity }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

const ApprovedVolumePriceVisual: React.FC = () => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <OffthreadVideo
      muted
      src={asset("data-chapter-v1-approved-visual.mp4")}
      startFrom={DATA_REVENUE_FRAMES}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
  </AbsoluteFill>
);

const SourceLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", right: 56, top: 50, zIndex: 8, color: "rgba(244,250,252,.92)", fontFamily: FONT, fontSize: 18, fontWeight: 700, textShadow: "0 2px 12px rgba(0,0,0,.9)" }}>{children}</div>
);

const SpringGalaQuestion: React.FC = () => {
  const frame = useCurrentFrame();
  const title = ease(frame, 8, 18);
  const image = ease(frame, 14, 22);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Img src={asset("assets/official-h1-spring-gala.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.62, transform: `scale(${1.015 + frame / 9000})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(2,8,11,.94) 0%, rgba(2,8,11,.66) 47%, rgba(2,8,11,.14) 100%), linear-gradient(0deg, rgba(2,8,11,.58), transparent 44%)" }} />
      <div style={{ position: "absolute", left: 72, top: 98, width: 790, zIndex: 6, opacity: title, transform: `translateY(${(1 - title) * 22}px)` }}>
        <div style={{ color: LIME, fontFamily: FONT, fontSize: 26, fontWeight: 850 }}>宇树科技｜公司深度介绍</div>
        <div style={{ marginTop: 28, color: "#ffffff", fontFamily: FONT, fontSize: 78, fontWeight: 920, lineHeight: 1.05 }}>春晚舞台之外，<br />宇树到底是一家什么公司？</div>
        <div style={{ marginTop: 36, paddingLeft: 22, borderLeft: `7px solid ${TEAL}`, color: MUTED, fontFamily: FONT, fontSize: 29, fontWeight: 720, lineHeight: 1.46 }}>先看真实产品，再看经营数据，最后回到还没被证明的事。</div>
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 176, zIndex: 6, padding: "13px 18px", color: "#edf6f8", background: "rgba(5,17,23,.82)", borderTop: `4px solid ${LIME}`, opacity: image, fontFamily: FONT, fontSize: 21, fontWeight: 720 }}>H1 春晚官方回顾｜只作为认知入口，不与后续 G1 混同</div>
      <SourceLabel>图源：Unitree 官网公开回顾</SourceLabel>
    </AbsoluteFill>
  );
};

const CompanyScope: React.FC = () => {
  const frame = useCurrentFrame();
  const g1 = ease(frame, 12, 20);
  const go2 = ease(frame, 35, 20);
  const labels = ease(frame, 66, 18);
  return (
    <AbsoluteFill style={{ background: "#0d1b23", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 72, top: 68, zIndex: 6, color: "#ffffff", fontFamily: FONT }}>
        <div style={{ color: LIME, fontSize: 25, fontWeight: 850 }}>先把范围说清</div>
        <div style={{ marginTop: 12, fontSize: 59, fontWeight: 900, lineHeight: 1.1 }}>它不只是一台<br />春晚上的机器人</div>
      </div>
      <div style={{ position: "absolute", left: 720, top: 56, width: 460, height: 800, opacity: g1, transform: `translateX(${(1 - g1) * 66}px)` }}>
        <Img src={asset("assets/official-g1-hero-original.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "63% center", border: "1px solid rgba(255,255,255,.16)" }} />
        <div style={{ position: "absolute", left: 22, top: 22, padding: "9px 14px", color: "#071216", background: LIME, fontFamily: FONT, fontSize: 26, fontWeight: 900 }}>G1｜人形</div>
      </div>
      <div style={{ position: "absolute", left: 1230, top: 230, width: 570, height: 440, opacity: go2, transform: `translateX(${(1 - go2) * 66}px)` }}>
        <Img src={asset("assets/official-go2-product.png")} style={{ width: "100%", height: "100%", objectFit: "contain", background: "#e3eef2", border: "1px solid rgba(255,255,255,.16)" }} />
        <div style={{ position: "absolute", left: 22, bottom: 20, padding: "9px 14px", color: "#ffffff", background: TEAL, fontFamily: FONT, fontSize: 26, fontWeight: 900 }}>Go2｜四足</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 190, zIndex: 7, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, opacity: labels }}>
        {["人形机器人", "四足机器人", "组件及其他"].map((label, index) => <div key={label} style={{ padding: "18px 22px", color: "#ffffff", background: "#142b35", borderLeft: `6px solid ${index === 0 ? LIME : index === 1 ? TEAL : "#f07862"}`, fontFamily: FONT, fontSize: 29, fontWeight: 850 }}>{label}</div>)}
      </div>
      <SourceLabel>图源：Unitree G1 / Go2 官网公开产品页</SourceLabel>
    </AbsoluteFill>
  );
};

export const UnitreeDeepDiveRebuildPart1V1: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Audio src={asset("audio/narration.mp3")} />
    <Sequence from={0} durationInFrames={300}><SpringGalaQuestion /></Sequence>
    <Sequence from={300} durationInFrames={PRODUCT_FROM - 300}><CompanyScope /></Sequence>
    <Sequence from={PRODUCT_FROM} durationInFrames={696}><UnitreeProductChapterPilotV1 showCaptions={false} /></Sequence>
    <Sequence from={DATA_FROM} durationInFrames={DATA_REVENUE_FRAMES}><UnitreeDataChapterPilotV1 includeAudio={false} /></Sequence>
    <Sequence from={DATA_FROM + DATA_REVENUE_FRAMES} durationInFrames={DATA_VOLUME_PRICE_FRAMES}><ApprovedVolumePriceVisual /></Sequence>
    <CaptionLayer />
  </AbsoluteFill>
);
