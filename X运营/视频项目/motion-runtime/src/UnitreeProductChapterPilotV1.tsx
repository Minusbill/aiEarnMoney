import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/rebuild-v4/captions.json";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = {
  startSec: number;
  endSec: number;
  text: string;
};

type StageSpec = {
  model: string;
  detail: string;
  sourceLabel: string;
  accent: string;
};

const frameAt = (second: number) => Math.round(second * FPS);
const captions = captionsSource.segments as Caption[];

const displayCaption = (text: string) => text.replace(/[。？！…]+$/u, "");

const StageMeta: React.FC<StageSpec> = ({ model, detail, sourceLabel, accent }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [8, 20], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 54,
          top: 42,
          zIndex: 4,
          display: "flex",
          alignItems: "baseline",
          gap: 15,
          opacity,
          color: "#f7fafc",
          fontFamily: FONT,
          textShadow: "0 3px 18px rgba(0,0,0,.9)"
        }}
      >
        <span style={{ color: accent, fontSize: 58, fontWeight: 900, lineHeight: 1 }}>{model}</span>
        <span style={{ fontSize: 22, fontWeight: 760 }}>{detail}</span>
      </div>
      <div
        style={{
          position: "absolute",
          right: 54,
          top: 48,
          zIndex: 4,
          opacity,
          color: "rgba(245,250,251,.9)",
          fontFamily: FONT,
          fontSize: 17,
          fontWeight: 680,
          textShadow: "0 2px 12px rgba(0,0,0,.9)",
          whiteSpace: "nowrap"
        }}
      >
        {sourceLabel}
      </div>
    </>
  );
};

const ActionStage: React.FC<StageSpec & { source: string }> = ({ source, ...meta }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <OffthreadVideo muted src={staticFile(source)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    <div style={{ position: "absolute", inset: 0, zIndex: 2, background: "linear-gradient(90deg, rgba(2,10,13,.48), rgba(2,10,13,.03) 58%, rgba(2,10,13,.18))" }} />
    <StageMeta {...meta} />
  </AbsoluteFill>
);

const PageStage: React.FC<StageSpec & { source: string; focalPoint: string }> = ({ source, focalPoint, ...meta }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 112], [1, 1.025], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Img
        src={staticFile(source)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: focalPoint,
          transform: `scale(${scale})`
        }}
      />
      <div style={{ position: "absolute", inset: 0, zIndex: 2, background: "linear-gradient(90deg, rgba(2,10,13,.34), rgba(2,10,13,0) 64%), linear-gradient(0deg, rgba(2,10,13,.44), transparent 34%)" }} />
      <StageMeta {...meta} />
    </AbsoluteFill>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const local = frame - frameAt(caption.startSec);
  const duration = frameAt(caption.endSec - caption.startSec);
  const opacity = Math.min(
    interpolate(local, [0, 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }),
    interpolate(local, [duration - 4, duration], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) })
  );
  const text = displayCaption(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", bottom: 62, left: 0, right: 0, zIndex: 20, display: "flex", justifyContent: "center", pointerEvents: "none", opacity }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, background: "rgba(6,12,17,.9)", color: "#ffffff", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, letterSpacing: 0, whiteSpace: "nowrap", boxShadow: "0 5px 22px rgba(0,0,0,.34)" }}>
        {text}
      </div>
    </div>
  );
};

export const UnitreeProductChapterPilotV1: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={134}>
      <ActionStage source="unitree-product-v40/g1-learning.mp4" model="G1" detail="人形机器人｜官网公开动作" sourceLabel="unitree.com/g1" accent="#c8f347" />
    </Sequence>
    <Sequence from={134} durationInFrames={123}>
      <ActionStage source="unitree-product-v40/go2-rocky-terrain.mp4" model="Go2" detail="四足机器人｜官网公开地形演示" sourceLabel="unitree.com/go2" accent="#f05a47" />
    </Sequence>
    <Sequence from={257} durationInFrames={115}>
      <PageStage source="unitree-product-v40/go2-hero-page.png" model="Go2" detail="官网公开产品页" sourceLabel="unitree.com/go2" accent="#f05a47" focalPoint="50% 50%" />
    </Sequence>
    <Sequence from={372} durationInFrames={104}>
      <PageStage source="unitree-product-v40/b2-hero-page.png" model="B2" detail="官网公开产品页" sourceLabel="unitree.com/b2" accent="#37c4d3" focalPoint="50% 50%" />
    </Sequence>
    <Sequence from={476} durationInFrames={220}>
      <ActionStage source="unitree-product-v40/b2-stairs-continuous-safe-hold-v1.mp4" model="B2" detail="官网公开楼梯演示" sourceLabel="unitree.com/b2" accent="#37c4d3" />
    </Sequence>
    {showCaptions ? <CaptionLayer /> : null}
  </AbsoluteFill>
);
