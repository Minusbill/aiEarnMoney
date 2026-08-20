import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const progress = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

const TopLabel: React.FC<{ model: string; detail: string; color: string; visible: number }> = ({ model, detail, color, visible }) => (
  <div
    style={{
      position: "absolute",
      left: 54,
      top: 54,
      display: "flex",
      alignItems: "baseline",
      gap: 18,
      color: "#f7fafc",
      fontFamily: FONT,
      opacity: visible,
      transform: `translateY(${(1 - visible) * -18}px)`,
      zIndex: 12,
      letterSpacing: 0,
      padding: "14px 62px 16px 18px",
      background: "linear-gradient(90deg, rgba(3,9,15,.86) 0%, rgba(3,9,15,.64) 70%, rgba(3,9,15,0) 100%)",
      textShadow: "0 2px 14px rgba(0,0,0,.9)"
    }}
  >
    <span style={{ color, fontSize: 76, fontWeight: 900, lineHeight: 1 }}>{model}</span>
    <span style={{ fontSize: 29, fontWeight: 760, textShadow: "0 2px 14px rgba(0,0,0,.96)" }}>{detail}</span>
  </div>
);

const SourceLabel: React.FC<{ visible: number }> = ({ visible }) => (
  <div
    style={{
      position: "absolute",
      right: 72,
      top: 72,
      color: "#e8eef3",
      background: "rgba(5,12,20,.72)",
      border: "1px solid rgba(255,255,255,.24)",
      padding: "11px 15px 12px",
      fontFamily: FONT,
      fontSize: 22,
      fontWeight: 690,
      opacity: visible,
      transform: `translateY(${(1 - visible) * -14}px)`,
      zIndex: 12,
      letterSpacing: 0
    }}
  >
    画面：宇树官网公开视频
  </div>
);

const Footer: React.FC<{ text: string; visible: number }> = ({ text, visible }) => (
  <div
    style={{
      position: "absolute",
      left: 74,
      bottom: 60,
      color: "#f4f7fa",
      fontFamily: FONT,
      fontSize: 34,
      fontWeight: 790,
      opacity: visible,
      transform: `translateY(${(1 - visible) * 16}px)`,
      textShadow: "0 3px 18px rgba(0,0,0,.78)",
      zIndex: 12,
      letterSpacing: 0
    }}
  >
    {text}
  </div>
);

const Horizon: React.FC<{ color: string; visible: number }> = ({ color, visible }) => (
  <div
    style={{
      position: "absolute",
      left: 72,
      right: 72,
      bottom: 34,
      height: 5,
      background: color,
      opacity: visible,
      zIndex: 12,
      transformOrigin: "left center",
      transform: `scaleX(${visible})`
    }}
  />
);

const OfficialVideoLayer: React.FC<{
  source: string;
  from: number;
  length: number;
  freezeFrom?: number;
  transform: string;
  opacity?: number;
  clipPath?: string;
  zIndex?: number;
}> = ({ source, from, length, freezeFrom, transform, opacity = 1, clipPath, zIndex }) => (
  <AbsoluteFill style={{ overflow: "hidden", transform, transformOrigin: "50% 50%", opacity, clipPath, zIndex }}>
    <Sequence from={from} durationInFrames={length}>
      <Video src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Sequence>
    {freezeFrom === undefined ? null : (
      <Sequence from={from + length}>
        <Freeze frame={freezeFrom}>
          <Video src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
      </Sequence>
    )}
  </AbsoluteFill>
);

const PortalTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 88;
  if (local < 0 || local >= 30) return null;
  const ring = spring({ fps: FPS, frame: local, config: { damping: 18, stiffness: 110, mass: 0.82 } });
  const turn = progress(local, 2, 24, Easing.inOut(Easing.cubic));
  const outer = 40 + ring * 1640;
  return (
    <AbsoluteFill style={{ overflow: "hidden", zIndex: 20, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: outer,
          height: outer,
          border: "12px solid #b8ef31",
          borderRadius: "50%",
          boxShadow: "0 0 84px rgba(184,239,49,.48), inset 0 0 64px rgba(184,239,49,.18)",
          transform: `translate(-50%, -50%) rotate(${turn * 172}deg)`,
          opacity: 0.98
        }}
      />
      <div style={{ position: "absolute", left: 72, right: 72, top: "50%", height: 4, background: "#b8ef31", opacity: ring * 0.84, transform: `scaleX(${ring})`, transformOrigin: "left center" }} />
    </AbsoluteFill>
  );
};

export const UnitreeOfficialMotionShowcase: React.FC = () => {
  const frame = useCurrentFrame();
  const g1Visible = progress(frame, 8, 24, Easing.out(Easing.cubic));
  const go2Visible = progress(frame, 130, 149, Easing.out(Easing.cubic));
  const g1Exit = progress(frame, 84, 91, Easing.in(Easing.cubic));
  const finalVisible = progress(frame, 224, 244, Easing.out(Easing.cubic));
  const g1Scale = interpolate(frame, [0, 112], [1.04, 1], clamp);
  const go2Scale = interpolate(frame, [126, 216], [1.075, 1.015], clamp);
  const portalRadius = interpolate(frame, [88, 118], [0, 1840], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const go2PortalOpacity = progress(frame, 88, 100, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: "#07111f", overflow: "hidden" }}>
      <Img
        src={staticFile("unitree-deep-dive-pilot/official-video/g1-learning-opening.png")}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      <OfficialVideoLayer
        source="unitree-deep-dive-pilot/official-video/g1-learning.mp4"
        from={3}
        length={90}
        freezeFrom={89}
        transform={`scale(${g1Scale})`}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,8,14,.62) 0%, rgba(3,8,14,.05) 37%, rgba(3,8,14,.65) 100%)", opacity: 1 - g1Exit, zIndex: 4 }} />
      <TopLabel model="G1" detail="人形机器人 · 真实动作" color="#b8ef31" visible={g1Visible * (1 - g1Exit)} />
      <SourceLabel visible={g1Visible * (1 - g1Exit)} />
      <Footer text="不是静态概念图，动作来自官网公开视频。" visible={g1Visible * (1 - g1Exit)} />
      <Horizon color="#b8ef31" visible={g1Visible * (1 - g1Exit)} />

      <OfficialVideoLayer
        source="unitree-deep-dive-pilot/official-video/go2-hero-4-7.mp4"
        from={88}
        length={90}
        freezeFrom={89}
        transform={`scale(${go2Scale})`}
        opacity={go2PortalOpacity}
        clipPath={`circle(${portalRadius}px at 50% 50%)`}
        zIndex={6}
      />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,8,14,.58) 0%, rgba(3,8,14,.04) 39%, rgba(3,8,14,.70) 100%)", opacity: go2Visible, zIndex: 5 }} />
      <TopLabel model="Go2" detail="四足机器人 · 正面到侧面" color="#ef6a4d" visible={go2Visible} />
      <SourceLabel visible={go2Visible} />
      <Footer text="同一家公司，两种真实产品形态。" visible={go2Visible * (1 - finalVisible)} />
      <Horizon color="#ef6a4d" visible={go2Visible} />

      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 62,
          maxWidth: 860,
          color: "#f5f8fa",
          fontFamily: FONT,
          fontSize: 53,
          fontWeight: 900,
          lineHeight: 1.14,
          opacity: finalVisible,
          transform: `translateY(${(1 - finalVisible) * 20}px)`,
          textShadow: "0 4px 22px rgba(0,0,0,.84)",
          zIndex: 14,
          letterSpacing: 0
        }}
      >
        真实画面负责真实动作，
        <br />
        动效只负责把重点讲清楚。
      </div>
      <PortalTransition />
    </AbsoluteFill>
  );
};
