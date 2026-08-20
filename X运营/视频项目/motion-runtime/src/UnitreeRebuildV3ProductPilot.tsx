import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/rebuild-v3/timeline-rebuild-v3-b.json";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/rebuild-v3/captions-rebuild-v3-b.json";

const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#061316";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
};

type Caption = {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
};

const beats = timelineSource.beats as Beat[];
const captions = captionsSource.segments as Caption[];
const fps = Number(timelineSource.fps);

const frameAt = (seconds: number) => Math.round(seconds * fps);
const frameSpan = (startSec: number, endSec: number) => Math.max(1, frameAt(endSec) - frameAt(startSec));

const productCopy: Record<string, { model: string; detail: string; source: string; color: string; media: "video" | "image"; file: string; boundary?: string }> = {
  "product-g1-action": {
    model: "G1",
    detail: "人形机器人 · 官网公开动作",
    source: "unitree.com/g1",
    color: "#c8f347",
    media: "video",
    file: "unitree-product-v40/g1-learning.mp4"
  },
  "product-g1-page": {
    model: "G1",
    detail: "官网公开产品页",
    source: "unitree.com/g1",
    color: "#c8f347",
    media: "video",
    file: "unitree-product-v40/g1-page-stable-rebuild-v3-safe-hold.mp4"
  },
  "product-go2-action": {
    model: "Go2",
    detail: "四足机器人 · 岩石地形演示",
    source: "unitree.com/go2",
    color: "#f05a47",
    media: "video",
    file: "unitree-product-v40/go2-rocky-terrain.mp4"
  },
  "product-go2-page": {
    model: "Go2",
    detail: "官网首屏 · 价格与 App 下载",
    source: "unitree.com/go2",
    color: "#f05a47",
    media: "image",
    file: "unitree-product-v40/go2-hero-page.png"
  },
  "product-b2-action": {
    model: "B2",
    detail: "行业级四足机器人 · 楼梯演示",
    source: "unitree.com/b2",
    color: "#37c4d3",
    media: "video",
    file: "unitree-product-v40/b2-stairs-continuous-safe-hold-v1.mp4",
    boundary: "官网公开演示；画面含工作人员与牵引线"
  },
  "product-b2-page": {
    model: "B2",
    detail: "官网首屏 · Industry Application",
    source: "unitree.com/b2",
    color: "#37c4d3",
    media: "image",
    file: "unitree-product-v40/b2-hero-page.png"
  }
};

const ProductStage: React.FC<{ beat: Beat }> = ({ beat }) => {
  const spec = productCopy[beat.id];

  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {spec.media === "video" ? (
        <OffthreadVideo
          muted
          src={staticFile(spec.file)}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <Img src={staticFile(spec.file)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      )}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(2,10,13,.55), rgba(2,10,13,.05) 60%, rgba(2,10,13,.2))" }} />
      <div style={{ position: "absolute", left: 54, top: 42, zIndex: 2, display: "flex", alignItems: "baseline", gap: 15, color: "#f7fafc", fontFamily: FONT, textShadow: "0 3px 18px rgba(0,0,0,.9)" }}>
        <span style={{ color: spec.color, fontSize: 60, fontWeight: 900, lineHeight: 1 }}>{spec.model}</span>
        <span style={{ fontSize: 22, fontWeight: 760 }}>{spec.detail}</span>
      </div>
      <div style={{ position: "absolute", right: 54, top: 48, zIndex: 2, color: "rgba(245,250,251,.9)", fontFamily: FONT, fontSize: 17, fontWeight: 680, textShadow: "0 2px 12px rgba(0,0,0,.9)" }}>
        画面：{spec.source}
      </div>
      {spec.boundary ? (
        <div style={{ position: "absolute", left: 54, bottom: 194, zIndex: 2, color: "rgba(247,251,252,.92)", fontFamily: FONT, fontSize: 18, fontWeight: 680, textShadow: "0 2px 12px rgba(0,0,0,.92)" }}>
          {spec.boundary}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const PositionComparison: React.FC = () => (
  <AbsoluteFill style={{ background: "#07111f", color: "#f8fafc", fontFamily: FONT, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 70, top: 46, fontSize: 46, fontWeight: 850 }}>同为四足，官网表达不同</div>
    <div style={{ position: "absolute", left: 70, top: 118, width: 850, height: 650, display: "flex", flexDirection: "column", gap: 16 }}>
      <Img src={staticFile("unitree-product-v40/go2-hero-page.png")} style={{ width: "100%", height: 558, objectFit: "contain", background: "#090b11" }} />
      <div style={{ color: "#f05a47", fontSize: 28, fontWeight: 780 }}>Go2 官网首屏：价格与 App 下载</div>
    </div>
    <div style={{ position: "absolute", right: 70, top: 118, width: 850, height: 650, display: "flex", flexDirection: "column", gap: 16 }}>
      <Img src={staticFile("unitree-product-v40/b2-hero-page.png")} style={{ width: "100%", height: 558, objectFit: "contain", background: "#d7e7fa" }} />
      <div style={{ color: "#37c4d3", fontSize: 28, fontWeight: 780 }}>B2 官网首屏：Industry Application</div>
    </div>
  </AbsoluteFill>
);

const displayCaption = (text: string) => text.replace(/[。？！…]+$/u, "");

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / fps;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const local = frame - frameAt(caption.startSec);
  const duration = frameAt(caption.endSec - caption.startSec);
  const opacity = Math.min(
    interpolate(local, [0, 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
    interpolate(local, [duration - 4, duration], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) })
  );
  return (
    <div style={{ position: "absolute", bottom: 62, left: 0, right: 0, zIndex: 20, display: "flex", justifyContent: "center", pointerEvents: "none", opacity }}>
      <div style={{ maxWidth: 1510, padding: "18px 34px 20px", borderRadius: 8, background: "rgba(6,12,17,.9)", color: "#ffffff", fontFamily: FONT, fontSize: 58, fontWeight: 820, lineHeight: 1.08, letterSpacing: 0, whiteSpace: "nowrap", boxShadow: "0 5px 22px rgba(0,0,0,.34)" }}>
        {displayCaption(caption.text)}
      </div>
    </div>
  );
};

export const UnitreeRebuildV3ProductPilot: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Audio src={staticFile("unitree-rebuild-v3/product-intro-b.wav")} />
    {beats.map((beat) => (
      <Sequence key={beat.id} from={frameAt(beat.startSec)} durationInFrames={frameSpan(beat.startSec, beat.endSec)}>
        {beat.id === "product-four-leg-comparison" ? <PositionComparison /> : <ProductStage beat={beat} />}
      </Sequence>
    ))}
    <CaptionLayer />
  </AbsoluteFill>
);
