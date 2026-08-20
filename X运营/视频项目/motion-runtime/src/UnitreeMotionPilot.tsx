import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-12-宇树科技-机器人产品介绍/production-docs/pilot/timeline.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#111713";
const NAVY = "#101827";
const PAPER = "#f5f3ec";
const LIME = "#b8ef31";

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
};

const BEATS = timelineSource.beats as Beat[];
const startFrame = (beat: Beat) => Math.round(beat.startSec * FPS);
const endFrame = (beat: Beat) => Math.ceil(beat.endSec * FPS);
const inBeat = (frame: number, beat: Beat) => frame >= startFrame(beat) && frame < endFrame(beat);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function progress(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
}

const SourcePill: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light = false }) => (
  <div
    style={{
      position: "absolute",
      left: 44,
      top: 38,
      zIndex: 30,
      color: light ? INK : "#f7f9fb",
      background: light ? "rgba(247,245,239,.94)" : "rgba(8,12,18,.84)",
      border: light ? "1px solid rgba(17,23,19,.14)" : "1px solid rgba(255,255,255,.18)",
      borderRadius: 7,
      padding: "10px 15px 11px",
      fontFamily: FONT,
      fontSize: 23,
      fontWeight: 650,
      letterSpacing: 0,
      boxShadow: "0 10px 28px rgba(0,0,0,.16)"
    }}
  >
    {children}
  </div>
);

const FocusCorners: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  opacity: number;
  scale?: number;
  label: string;
  labelOpacity?: number;
  labelSide?: "left" | "right";
}> = ({ x, y, width, height, opacity, scale = 1, label, labelOpacity = 1, labelSide = "right" }) => {
  const arm = 42;
  const thick = 7;
  const cornerBase: React.CSSProperties = {
    position: "absolute",
    width: arm,
    height: arm
  };
  const corners = [
    { left: 0, top: 0, sx: 1, sy: 1 },
    { left: width, top: 0, sx: -1, sy: 1 },
    { left: 0, top: height, sx: 1, sy: -1 },
    { left: width, top: height, sx: -1, sy: -1 }
  ];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        zIndex: 24,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%",
        pointerEvents: "none"
      }}
    >
      {corners.map((corner, index) => (
        <div
          key={index}
          style={{
            ...cornerBase,
            left: corner.left,
            top: corner.top,
            transform: `translate(-50%, -50%) scale(${corner.sx}, ${corner.sy})`
          }}
        >
          <div style={{ position: "absolute", left: 0, top: 0, width: arm, height: thick, borderRadius: 3, background: LIME }} />
          <div style={{ position: "absolute", left: 0, top: 0, width: thick, height: arm, borderRadius: 3, background: LIME }} />
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: labelSide === "right" ? width + 18 : undefined,
          right: labelSide === "left" ? width + 18 : undefined,
          top: -8,
          color: INK,
          background: LIME,
          borderRadius: 7,
          padding: "9px 14px 10px",
          fontFamily: FONT,
          fontSize: 25,
          fontWeight: 820,
          whiteSpace: "nowrap",
          boxShadow: "0 10px 28px rgba(0,0,0,.22)",
          opacity: labelOpacity
        }}
      >
        {label}
      </div>
    </div>
  );
};

const CoverScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[0];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const evidence = progress(local, 32, 48, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={staticFile("unitree-pilot-cover.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div
        style={{
          position: "absolute",
          left: 91,
          top: 704,
          width: 660,
          height: 286,
          border: `4px solid rgba(184,239,49,${evidence})`,
          boxShadow: `0 0 0 12px rgba(184,239,49,${0.11 * evidence})`,
          opacity: evidence,
          pointerEvents: "none"
        }}
      />
    </AbsoluteFill>
  );
};

const ProductPairScene: React.FC = () => {
  const frame = useCurrentFrame();
  const pairStart = startFrame(BEATS[1]);
  const pairEnd = startFrame(BEATS[3]);
  if (frame < pairStart || frame >= pairEnd) return null;
  const local = frame - pairStart;
  const establish = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 20, stiffness: 145, mass: 0.78 } });

  const firstLock = progress(frame, pairStart + 34, pairStart + 48, Easing.out(Easing.cubic));
  const shrink = interpolate(frame, [pairStart + 48, pairStart + 63, pairStart + 69, pairStart + 74], [1.62, 1.05, 0.96, 1], clamp);
  const switchT = progress(frame, startFrame(BEATS[2]) + 8, startFrame(BEATS[2]) + 39, Easing.inOut(Easing.cubic));
  const focusX = interpolate(switchT, [0, 1], [98, 1028]);
  const focusLabel = switchT < 0.52 ? "四足 · Go2" : "人形 · G1";
  const focusLabelOpacity = interpolate(switchT, [0, 0.25, 0.42, 0.58, 0.75, 1], [1, 1, 0, 0, 1, 1], clamp);
  const go2Dim = 0.42 * switchT;
  const g1Dim = 0.42 * (1 - switchT);

  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 78, top: 91, color: "#f5f7fb", fontFamily: FONT, fontSize: 50, fontWeight: 830 }}>
        官网公开的两种产品形态
      </div>
      <div style={{ position: "absolute", left: 80, top: 161, width: 154, height: 7, background: LIME }} />

      <div
        style={{
          position: "absolute",
          left: 84,
          top: 220,
          width: 820,
          height: 461,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,.2)",
          boxShadow: "0 26px 58px rgba(0,0,0,.28)",
          opacity: 0.35 + establish * 0.65,
          transform: `translateY(${(1 - establish) * 22}px) scale(${0.975 + establish * 0.025})`,
          transformOrigin: "50% 50%"
        }}
      >
        <Img src={staticFile("unitree-pilot-go2-strip.png")} style={{ position: "absolute", left: 0, top: 0, width: 820, height: 1196 }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(6,10,16,${go2Dim})` }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 1016,
          top: 220,
          width: 820,
          height: 461,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,.2)",
          boxShadow: "0 26px 58px rgba(0,0,0,.28)",
          opacity: 0.35 + establish * 0.65,
          transform: `translateY(${(1 - establish) * 22}px) scale(${0.975 + establish * 0.025})`,
          transformOrigin: "50% 50%"
        }}
      >
        <Img src={staticFile("unitree-pilot-g1.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(6,10,16,${g1Dim})` }} />
      </div>

      <div style={{ position: "absolute", left: 84, top: 721, color: "#f4f6f8", fontFamily: FONT, fontSize: 58, fontWeight: 850 }}>
        四足 Go2
      </div>
      <div style={{ position: "absolute", left: 1016, top: 721, color: "#f4f6f8", fontFamily: FONT, fontSize: 58, fontWeight: 850 }}>
        人形 G1
      </div>
      <div style={{ position: "absolute", left: 84, top: 805, color: "#aeb8c8", fontFamily: FONT, fontSize: 28, fontWeight: 560 }}>
        同一公司官网中的公开产品页面
      </div>

      <FocusCorners
        x={focusX}
        y={234}
        width={792}
        height={433}
        opacity={firstLock}
        scale={shrink}
        label={focusLabel}
        labelOpacity={focusLabelOpacity}
        labelSide={switchT < 0.52 ? "right" : "left"}
      />
      <SourcePill>来源：unitree.com 公开产品页 · 2026.08.12</SourcePill>
    </AbsoluteFill>
  );
};

const Go2ScrollScene: React.FC = () => {
  const frame = useCurrentFrame();
  const from = startFrame(BEATS[3]);
  const g1From = startFrame(BEATS[4]);
  if (frame < from || frame >= g1From + 18) return null;
  const local = frame - from;
  const expand = progress(local, 0, 18, Easing.inOut(Easing.cubic));
  const x = interpolate(expand, [0, 1], [84, 0]);
  const y = interpolate(expand, [0, 1], [220, 0]);
  const width = interpolate(expand, [0, 1], [820, 1920]);
  const height = interpolate(expand, [0, 1], [461, 1080]);
  const scrollProgress = progress(local, 34, 98, Easing.bezier(0.16, 1, 0.3, 1));
  const scrollY = Math.round(interpolate(scrollProgress, [0, 1], [0, 1050]));
  const endpoint = progress(local, 100, 112, Easing.out(Easing.cubic));
  const g1HandoffStarted = frame >= g1From;
  // Establish a neutral stage before the next page becomes readable.
  const go2Exit = g1HandoffStarted ? 1 - progress(frame - g1From, 0, 6, Easing.out(Easing.cubic)) : 1;

  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width,
          height,
          overflow: "hidden",
          borderRadius: interpolate(expand, [0, 1], [2, 0]),
          boxShadow: expand < 1 ? "0 26px 58px rgba(0,0,0,.28)" : undefined,
          opacity: go2Exit
        }}
      >
        <Img
          src={staticFile("unitree-pilot-go2-strip.png")}
          style={{
            position: "absolute",
            left: 0,
            top: -scrollY,
            width: "100%",
            height: width * (2800 / 1920),
            objectFit: "fill"
          }}
        />
        {!g1HandoffStarted && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: NAVY,
              opacity: 0.42 * (1 - expand),
              pointerEvents: "none"
            }}
          />
        )}
      </div>
      {local >= 19 && !g1HandoffStarted && <SourcePill>Unitree Go2 官网公开页面 · 确定性纵向运镜</SourcePill>}
      <div
        style={{
          position: "absolute",
          right: 46,
          top: 44,
          color: INK,
          background: LIME,
          borderRadius: 7,
          padding: "10px 16px 11px",
          fontFamily: FONT,
          fontSize: 26,
          fontWeight: 820,
          opacity: g1HandoffStarted ? 0 : endpoint,
          transform: `translateY(${(1 - endpoint) * -12}px)`
        }}
      >
        Go2 · 四足产品
      </div>
    </AbsoluteFill>
  );
};

const G1Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[4];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  // Go2 owns frames 0-6 of the handoff while it fades to NAVY. G1 only
  // becomes readable afterwards, preventing two full page states from coexisting.
  const reveal = progress(local, 7, 22, Easing.inOut(Easing.cubic));
  const lock = progress(local, 20, 30, Easing.out(Easing.cubic));
  const lockScale = interpolate(local, [30, 43, 48, 53], [1.55, 1.05, 0.96, 1], clamp);
  const labelOpacity = progress(local, 48, 56, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "transparent", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
        <Img src={staticFile("unitree-pilot-g1.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <SourcePill>Unitree G1 官网公开页面 · 2026.08.12</SourcePill>
      </div>
      {reveal < 1 && <div style={{ position: "absolute", left: reveal * 1920 - 7, top: 0, bottom: 0, width: 14, background: LIME, boxShadow: "0 0 28px rgba(184,239,49,.5)" }} />}
      <FocusCorners
        x={218}
        y={112}
        width={720}
        height={815}
        opacity={lock}
        scale={lockScale}
        label="人形 · G1"
        labelOpacity={labelOpacity}
        labelSide="right"
      />
    </AbsoluteFill>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => inBeat(frame, item) && item.caption);
  if (!beat) return null;
  const caption = beat.caption;
  if (!caption) return null;
  const local = frame - startFrame(beat);
  const enter = spring({ fps: FPS, frame: Math.max(0, local - 5), config: { damping: 21, stiffness: 170, mass: 0.72 } });
  const leave = progress(frame, endFrame(beat) - 6, endFrame(beat), Easing.in(Easing.quad));
  const light = beat.captionTheme === "light";
  const long = caption.length > 20;
  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        right: 92,
        bottom: 46,
        zIndex: 50,
        display: "flex",
        justifyContent: "center",
        opacity: enter * (1 - leave),
        transform: `translateY(${(1 - enter) * 13}px)`,
        pointerEvents: "none"
      }}
    >
      <div
        style={{
          color: light ? INK : "#ffffff",
          background: light ? "rgba(248,247,242,.96)" : "rgba(8,11,15,.90)",
          border: light ? "1px solid rgba(17,23,19,.16)" : "1px solid rgba(255,255,255,.18)",
          boxShadow: "0 14px 36px rgba(0,0,0,.25)",
          borderRadius: 9,
          padding: "14px 25px 16px",
          fontFamily: FONT,
          fontSize: long ? 45 : 50,
          fontWeight: 760,
          lineHeight: 1.16,
          letterSpacing: 0,
          whiteSpace: "nowrap",
          wordBreak: "keep-all",
          overflowWrap: "normal",
          textAlign: "center"
        }}
      >
        {formatCaptionForDisplay(caption)}
      </div>
    </div>
  );
};

export const UnitreeMotionPilot: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <CoverScene />
    <ProductPairScene />
    <Go2ScrollScene />
    <G1Scene />
    <CaptionLayer />
    <Audio src={staticFile("unitree-pilot-narration.mp3")} volume={1.65} />
  </AbsoluteFill>
);
