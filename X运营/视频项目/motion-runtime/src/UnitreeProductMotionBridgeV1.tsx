import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const ROOM = "#0b2429";
const INK = "#061316";
const LIME = "#c8f347";
const CORAL = "#f05a47";
const CYAN = "#37c4d3";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type ProductStageProps = {
  source: string;
  model: string;
  detail: string;
  sourceLabel: string;
};

const StageHeader: React.FC<Omit<ProductStageProps, "source">> = ({ model, detail, sourceLabel }) => (
  <>
    <div style={{ position: "absolute", right: 52, top: 36, zIndex: 3, color: "rgba(247,251,251,.72)", fontFamily: FONT, fontSize: 16, fontWeight: 650, textShadow: "0 2px 12px rgba(0,0,0,.72)", whiteSpace: "nowrap" }}>
      来源 · {sourceLabel}
    </div>
    <div style={{ position: "absolute", left: 54, top: 42, zIndex: 3, color: "#ffffff", fontFamily: FONT, textShadow: "0 3px 20px rgba(0,0,0,.72)" }}>
      <div style={{ fontSize: 54, lineHeight: 1, fontWeight: 900 }}>{model}</div>
      <div style={{ marginTop: 8, color: "rgba(225,238,240,.90)", fontSize: 18, fontWeight: 680 }}>{detail}</div>
    </div>
  </>
);

const ProductStage: React.FC<ProductStageProps> = ({ source, model, detail, sourceLabel }) => {
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <OffthreadVideo
        muted
        src={staticFile(source)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(2,12,14,.78) 0%, rgba(2,12,14,.35) 36%, rgba(2,12,14,.03) 66%, rgba(2,12,14,.20) 100%)", zIndex: 2 }} />
      <StageHeader model={model} detail={detail} sourceLabel={sourceLabel} />
    </AbsoluteFill>
  );
};

const OpaqueBridge: React.FC<{ from: string; to: string; accent: string }> = ({ from, to, accent }) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(frame, [3, 7], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: ROOM, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, #0a2228 0%, #12373b 57%, #071b21 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", color: "#eff8f8", fontFamily: FONT, fontSize: 56, fontWeight: 720, opacity: reveal, textAlign: "center", transform: `translateY(calc(-50% + ${(1 - reveal) * 8}px))` }}>
        {from} <span style={{ color: accent }}>→</span> {to}
      </div>
    </AbsoluteFill>
  );
};

export const UnitreeProductMotionBridgeV1: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={108}>
      <ProductStage source="unitree-deep-dive-pilot/official-video/g1-learning.mp4" model="G1" detail="人形机器人｜官网公开动作" sourceLabel="Unitree 官网公开视频" />
    </Sequence>
    <Sequence from={108} durationInFrames={42}>
      <OpaqueBridge from="G1 动作" to="G1 官网页" accent={LIME} />
    </Sequence>
    <Sequence from={150} durationInFrames={54}>
      <ProductStage source="unitree-product-v34/g1-page-stable.mp4" model="G1" detail="官网公开产品页｜稳定状态" sourceLabel="unitree.com/g1" />
    </Sequence>
    <Sequence from={204} durationInFrames={42}>
      <OpaqueBridge from="G1 官网页" to="Go2 动作" accent={CORAL} />
    </Sequence>
    <Sequence from={246} durationInFrames={82}>
      <ProductStage source="unitree-deep-dive-pilot/official-video/go2-shot-a-safe-hold.mp4" model="Go2" detail="四足机器人｜官网公开动作" sourceLabel="Unitree 官网公开视频" />
    </Sequence>
    <Sequence from={328} durationInFrames={42}>
      <OpaqueBridge from="Go2 动作" to="Go2 官网页" accent={CORAL} />
    </Sequence>
    <Sequence from={370} durationInFrames={86}>
      <ProductStage source="unitree-product-v34/go2-page-stable.mp4" model="Go2" detail="官网公开产品页｜稳定状态" sourceLabel="unitree.com/go2" />
    </Sequence>
    <Sequence from={456} durationInFrames={42}>
      <OpaqueBridge from="Go2 官网页" to="B2 跑动" accent={CYAN} />
    </Sequence>
    <Sequence from={498} durationInFrames={198}>
      <ProductStage source="unitree-product-v30/b2-outdoor-framed-safe-v33.mp4" model="B2" detail="行业级四足机器人｜官网公开跑动" sourceLabel="unitree.com/b2" />
    </Sequence>
  </AbsoluteFill>
);
