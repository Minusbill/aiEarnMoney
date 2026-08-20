import React from "react";
import { AbsoluteFill, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#061316";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type StageProps = {
  source: string;
  durationInFrames: number;
  model: string;
  detail: string;
  sourceLabel: string;
  accent: string;
  boundary?: string;
  entranceVeil?: boolean;
  exitVeil?: boolean;
};

const StageLabel: React.FC<Omit<StageProps, "source" | "durationInFrames">> = ({ model, detail, sourceLabel, accent, boundary }) => {
  const frame = useCurrentFrame();
  const visible = interpolate(frame, [8, 20, 46, 58], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 54,
          top: 42,
          zIndex: 4,
          color: "#ffffff",
          fontFamily: FONT,
          opacity: visible,
          textShadow: "0 3px 18px rgba(0,0,0,.84)"
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <span style={{ color: accent, fontSize: 58, fontWeight: 900, lineHeight: 1 }}>{model}</span>
          <span style={{ fontSize: 22, fontWeight: 760 }}>{detail}</span>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 54,
          top: 46,
          zIndex: 4,
          color: "rgba(245,250,251,.88)",
          fontFamily: FONT,
          fontSize: 17,
          fontWeight: 680,
          opacity: visible,
          textShadow: "0 2px 12px rgba(0,0,0,.84)",
          whiteSpace: "nowrap"
        }}
      >
        画面：{sourceLabel}
      </div>
      {boundary ? (
        <div
          style={{
            position: "absolute",
            left: 54,
            bottom: 42,
            zIndex: 4,
            maxWidth: 900,
            color: "rgba(247,251,252,.92)",
            fontFamily: FONT,
            fontSize: 18,
            fontWeight: 680,
            opacity: visible,
            textShadow: "0 2px 12px rgba(0,0,0,.92)"
          }}
        >
          {boundary}
        </div>
      ) : null}
    </>
  );
};

const TransitionVeil: React.FC<{ durationInFrames: number; entranceVeil: boolean; exitVeil: boolean }> = ({ durationInFrames, entranceVeil, exitVeil }) => {
  const frame = useCurrentFrame();
  const enter = entranceVeil ? interpolate(frame, [0, 10], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const exit = exitVeil ? interpolate(frame, [durationInFrames - 20, durationInFrames - 1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const opacity = Math.max(enter, exit);

  return (
    <AbsoluteFill
      style={{
        zIndex: 6,
        opacity,
        background: "linear-gradient(118deg, rgba(6,19,22,.78) 0%, rgba(12,43,46,.74) 55%, rgba(5,20,25,.80) 100%)",
        backdropFilter: "blur(22px) saturate(.70)"
      }}
    />
  );
};

export const ProductStage: React.FC<StageProps> = ({ source, durationInFrames, model, detail, sourceLabel, accent, boundary, entranceVeil = true, exitVeil = true }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <OffthreadVideo
      muted
      src={staticFile(source)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
    <div style={{ position: "absolute", inset: 0, zIndex: 2, background: "linear-gradient(90deg, rgba(2,10,13,.45) 0%, rgba(2,10,13,.02) 55%, rgba(2,10,13,.18) 100%)" }} />
    <StageLabel model={model} detail={detail} sourceLabel={sourceLabel} accent={accent} boundary={boundary} />
    <TransitionVeil durationInFrames={durationInFrames} entranceVeil={entranceVeil} exitVeil={exitVeil} />
  </AbsoluteFill>
);

export const UnitreeProductMotionBridgeV2: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={216}>
      <ProductStage
        source="unitree-product-v40/g1-learning.mp4"
        durationInFrames={216}
        model="G1"
        detail="人形机器人｜官网公开动作"
        sourceLabel="unitree.com/g1"
        accent="#c8f347"
        entranceVeil={false}
      />
    </Sequence>
    <Sequence from={216} durationInFrames={72}>
      <ProductStage
        source="unitree-product-v40/g1-page-stable.mp4"
        durationInFrames={72}
        model="G1"
        detail="官网公开产品页"
        sourceLabel="unitree.com/g1"
        accent="#c8f347"
      />
    </Sequence>
    <Sequence from={288} durationInFrames={156}>
      <ProductStage
        source="unitree-product-v40/go2-rocky-terrain.mp4"
        durationInFrames={156}
        model="Go2"
        detail="四足机器人｜岩石地形演示"
        sourceLabel="unitree.com/go2"
        accent="#f05a47"
      />
    </Sequence>
    <Sequence from={444} durationInFrames={72}>
      <ProductStage
        source="unitree-product-v40/go2-page-stable.mp4"
        durationInFrames={72}
        model="Go2"
        detail="官网公开产品页"
        sourceLabel="unitree.com/go2"
        accent="#f05a47"
      />
    </Sequence>
    <Sequence from={516} durationInFrames={332}>
      <ProductStage
        source="unitree-product-v40/b2-stairs-continuous-safe-hold-v1.mp4"
        durationInFrames={332}
        model="B2"
        detail="行业级四足机器人｜楼梯演示"
        sourceLabel="unitree.com/b2"
        accent="#37c4d3"
        boundary="画面含工作人员与牵引线；仅作为官网公开演示。"
        exitVeil={false}
      />
    </Sequence>
  </AbsoluteFill>
);
