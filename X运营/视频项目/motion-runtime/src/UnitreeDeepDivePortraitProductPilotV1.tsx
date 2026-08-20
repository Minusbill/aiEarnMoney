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
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/candidates/v10-b-product-order/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const PRELUDE_FRAMES = 18;
const CONTENT_FRAMES = 597;
const AUDIO_START_FRAME = Math.round(25.722 * FPS);
const ASSET_BASE = "unitree-deep-dive-v5";
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const WHITE = "#f5f8fa";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const CORAL = "#f07862";

type Caption = { startSec: number; endSec: number; text: string };

const asset = (relative: string) => staticFile(`${ASSET_BASE}/${relative}`);
const PRODUCT_CAPTIONS = (captionsSource.segments as Caption[]).filter(
  (caption) => caption.endSec > 25.722 && caption.startSec < 45.622
);

const reveal = (frame: number, from: number, duration = 14) => interpolate(
  frame,
  [from, from + duration],
  [0, 1],
  { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
);

const BrandMark: React.FC = () => (
  <div style={{
    position: "absolute", top: 58, right: 58, zIndex: 30, padding: "12px 17px",
    display: "flex", alignItems: "center", gap: 10, color: WHITE, background: "rgba(3, 12, 18, .88)",
    border: "1px solid rgba(200, 243, 71, .58)", fontFamily: FONT, fontSize: 28, fontWeight: 900
  }}>
    <span style={{ display: "flex", gap: 5 }}>
      {["#ef91a2", "#f2c45d", "#7fae93"].map((color) => <i key={color} style={{ width: 11, height: 11, borderRadius: 9, background: color }} />)}
    </span>
    纯纯AI
  </div>
);

const CaptionLayer: React.FC = () => {
  const second = 25.722 + useCurrentFrame() / FPS;
  const caption = PRODUCT_CAPTIONS.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 18 ? 43 : text.length > 14 ? 48 : 54;
  return (
    <div style={{ position: "absolute", zIndex: 50, left: 34, right: 34, bottom: 248, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1000, padding: "18px 26px 20px", color: WHITE, background: "rgba(3, 10, 16, .94)", boxShadow: "0 8px 28px rgba(0,0,0,.40)", fontFamily: FONT, fontSize, fontWeight: 850, lineHeight: 1.05, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

const Header: React.FC<{ model: string; detail: string; color: string; frame: number }> = ({ model, detail, color, frame }) => {
  const opacity = reveal(frame, 3);
  return (
    <div style={{ position: "absolute", top: 128, left: 70, right: 70, zIndex: 20, opacity, transform: `translateY(${(1 - opacity) * -18}px)`, fontFamily: FONT }}>
      <div style={{ color, fontSize: 28, fontWeight: 900 }}>宇树真实产品</div>
      <div style={{ marginTop: 10, color: WHITE, fontSize: 64, lineHeight: 1, fontWeight: 940 }}>{model}</div>
      <div style={{ marginTop: 13, color: "#b8cbd3", fontSize: 29, fontWeight: 760 }}>{detail}</div>
    </div>
  );
};

const SourceTag: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <div style={{ position: "absolute", top: 330, left: 70, zIndex: 21, padding: "9px 14px", color: WHITE, background: "rgba(3, 12, 18, .86)", borderLeft: `6px solid ${color}`, fontFamily: FONT, fontSize: 21, fontWeight: 750 }}>
    {children}
  </div>
);

const MediaWindow: React.FC<{ children: React.ReactNode; color: string }> = ({ children, color }) => (
  <div style={{ position: "absolute", top: 402, left: 70, right: 70, height: 562, overflow: "hidden", background: "#02070b", border: `1px solid ${color}55`, boxShadow: "0 26px 56px rgba(0,0,0,.44)" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, zIndex: 3, background: color }} />
    {children}
  </div>
);

const ProductCard: React.FC<{ model: string; detail: string; color: string; image: string }> = ({ model, detail, color, image }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, 8);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 64% 44%, #274b5c 0%, #102430 44%, #071216 78%)" }}>
      <Header model={model} detail={detail} color={color} frame={frame} />
      <SourceTag color={color}>Unitree 官网公开产品图</SourceTag>
      <MediaWindow color={color}>
        <Img src={asset(image)} style={{ width: "100%", height: "100%", objectFit: "contain", opacity: 1, transform: `scale(${0.98 + entered * 0.02})`, filter: "drop-shadow(0 30px 34px rgba(0,0,0,.44))" }} />
      </MediaWindow>
    </AbsoluteFill>
  );
};

const ProductVideo: React.FC<{ model: string; detail: string; color: string; video: string; duration: number }> = ({ model, detail, color, video, duration }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Header model={model} detail={detail} color={color} frame={frame} />
      <SourceTag color={color}>Unitree 官网公开动作演示</SourceTag>
      <MediaWindow color={color}>
        <OffthreadVideo muted src={asset(video)} endAt={duration} style={{ width: "100%", height: "100%", objectFit: "contain", background: "#02070b" }} />
      </MediaWindow>
    </AbsoluteFill>
  );
};

const Go2Page: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(150deg, #101d27 0%, #071216 72%)" }}>
      <Header model="Go2" detail="官网首屏的价格与 App 下载入口" color={CORAL} frame={frame} />
      <SourceTag color={CORAL}>Unitree Go2 公开产品页</SourceTag>
      <MediaWindow color={CORAL}>
        <Img src={asset("ui-capture/unitree-go2-2026-08-13/full.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "left center", transform: "scale(1.23)", transformOrigin: "left center" }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 80, background: "linear-gradient(90deg, rgba(2,7,11,.28), transparent)" }} />
      </MediaWindow>
    </AbsoluteFill>
  );
};

const ProductSequence: React.FC = () => (
  <AbsoluteFill>
    <Sequence from={0} durationInFrames={46}><ProductCard model="三种产品" detail="先认清对象，再看定位" color={LIME} image="assets/official-g1-hero-cutout.png" /></Sequence>
    <Sequence from={46} durationInFrames={79}><ProductVideo model="G1" detail="人形机器人" color={LIME} video="assets/official-video/g1-learning.mp4" duration={79} /></Sequence>
    <Sequence from={125} durationInFrames={76}><ProductVideo model="Go2" detail="四足机器人" color={CORAL} video="assets/official-video/go2-shot-a-safe-hold.mp4" duration={76} /></Sequence>
    <Sequence from={201} durationInFrames={71}><ProductVideo model="B2" detail="行业应用侧的四足机器人" color={TEAL} video="assets/official-video/b2-stairs-action-safe-v2.mp4" duration={71} /></Sequence>
    <Sequence from={272} durationInFrames={153}><Go2Page /></Sequence>
    <Sequence from={425} durationInFrames={100}><ProductVideo model="B2" detail="楼梯演示后的产品停留" color={TEAL} video="assets/official-video/b2-stairs-action-safe-v2.mp4" duration={100} /></Sequence>
    <Sequence from={525} durationInFrames={72}><ProductCard model="B2" detail="官网公开产品主体" color={TEAL} image="assets/official-b2-industry.jpg" /></Sequence>
  </AbsoluteFill>
);

export const UNITREE_PORTRAIT_PRODUCT_PILOT_FRAMES_V1 = PRELUDE_FRAMES + CONTENT_FRAMES;

// This is a portrait representative segment, not a crop or a release master.
// It starts 25.722 seconds into the selected v10 single-request narration.
export const UnitreeDeepDivePortraitProductPilotV1: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Img src={asset("assets/cover-wechat-channels-1080x1920.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    <Sequence from={PRELUDE_FRAMES} durationInFrames={CONTENT_FRAMES}>
      <Audio src={asset("audio/auditions/v10-b-product-order.mp3")} startFrom={AUDIO_START_FRAME} />
      <ProductSequence />
      <BrandMark />
      <CaptionLayer />
    </Sequence>
  </AbsoluteFill>
);
