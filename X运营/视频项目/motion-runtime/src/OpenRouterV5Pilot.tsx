import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/pilot/timeline.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const WIDTH = Number(timelineSource.width);
const HEIGHT = Number(timelineSource.height);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#171816";
const PAPER = "#f7f5ef";
const PURPLE = "#7b2cff";

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
  visual: { src: string };
};

const BEATS = timelineSource.beats as Beat[];

const frameAt = (seconds: number) => Math.round(seconds * FPS);
const frameStart = (beat: Beat) => frameAt(beat.startSec);
const frameEnd = (beat: Beat) => frameAt(beat.endSec);
const asset = (beat: Beat) => staticFile(`openrouter-v5/${beat.visual.src.split("/").at(-1)}`);

function ease(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing
  });
}

function between(frame: number, beat: Beat) {
  return frame >= frameStart(beat) && frame < frameEnd(beat);
}

const CoverScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  if (!between(frame, beat)) return null;
  // The cover owns the opening question. It stays still long enough to be read.
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Img src={asset(beat)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const ModelsScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  if (!between(frame, beat)) return null;
  const local = frame - frameStart(beat);
  const total = frameEnd(beat) - frameStart(beat);
  const scale = interpolate(local, [0, total], [1.004, 1.018], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic)
  });
  const scan = ease(local, 10, Math.max(22, total - 14), Easing.inOut(Easing.cubic));
  const scanX = interpolate(scan, [0, 1], [360, 1430]);
  return (
    <AbsoluteFill style={{ background: "#ffffff", overflow: "hidden" }}>
      <Img
        src={asset(beat)}
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${scale})`, transformOrigin: "center 45%" }}
      />
      <div
        style={{
          position: "absolute",
          top: 160,
          bottom: 206,
          left: scanX,
          width: 4,
          background: PURPLE,
          boxShadow: "0 0 0 12px rgba(123,44,255,.12), 0 0 28px rgba(123,44,255,.55)",
          opacity: 0.86
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 170,
          left: Math.min(1470, scanX + 24),
          color: INK,
          background: "rgba(255,255,255,.96)",
          border: "1px solid rgba(23,24,22,.16)",
          borderRadius: 8,
          padding: "10px 14px",
          fontFamily: FONT,
          fontSize: 27,
          fontWeight: 700,
          whiteSpace: "nowrap"
        }}
      >
        选择不止一个
      </div>
    </AbsoluteFill>
  );
};

const RelationshipsScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  if (!between(frame, beat)) return null;
  const local = frame - frameStart(beat);
  const total = frameEnd(beat) - frameStart(beat);
  const starts = [20, 47, 74];
  const positions = [
    { y: 595, endX: 1396, endY: 680, color: "#f27726" },
    { y: 714, endX: 1396, endY: 714, color: "#3e8cff" },
    { y: 835, endX: 1396, endY: 742, color: "#20ae79" }
  ];
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={asset(beat)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {positions.map((route, index) => {
          const progress = ease(local, starts[index], Math.min(total - 26, starts[index] + 74), Easing.inOut(Easing.cubic));
          const x = interpolate(progress, [0, 1], [430, route.endX]);
          const y = interpolate(progress, [0, 1], [route.y, route.endY]);
          const opacity = 1 - ease(local, total - 28, total - 6, Easing.in(Easing.cubic));
          return (
            <React.Fragment key={route.color}>
              <circle cx={x} cy={y} r="13" fill={route.color} opacity={opacity} />
              <circle cx={x} cy={y} r="26" fill="none" stroke={route.color} strokeWidth="2" opacity={opacity * 0.42} />
            </React.Fragment>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const UnifiedEntryScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const frame = useCurrentFrame();
  if (!between(frame, beat)) return null;
  const local = frame - frameStart(beat);
  const arrival = spring({ fps: FPS, frame: Math.max(0, local - 8), config: { damping: 16, stiffness: 155, mass: 0.72 } });
  const ring = 1 + arrival * 0.075;
  const pulse = 0.28 + (1 - arrival) * 0.42;
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={asset(beat)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx="960" cy="714" r={150 * ring} fill="none" stroke="rgba(123,44,255,.48)" strokeWidth="4" opacity={pulse} />
        <circle cx="960" cy="714" r={126 * ring} fill="none" stroke="rgba(123,44,255,.24)" strokeWidth="12" opacity={pulse * 0.52} />
      </svg>
    </AbsoluteFill>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((candidate) => between(frame, candidate) && String(candidate.caption || "").trim());
  if (!beat) return null;
  const caption = beat.caption;
  if (!caption) return null;
  const local = frame - frameStart(beat);
  const enter = spring({ fps: FPS, frame: local, config: { damping: 20, stiffness: 180, mass: 0.68 } });
  const leave = ease(frame, frameEnd(beat) - 8, frameEnd(beat), Easing.in(Easing.quad));
  const dark = beat.captionTheme === "dark";
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: beat.captionBottom ?? 68,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: enter * (1 - leave),
        transform: `translateY(${(1 - enter) * 18}px)`,
        zIndex: 20
      }}
    >
      <div
        style={{
          color: dark ? "#ffffff" : "#10131a",
          background: dark ? "rgba(16,19,26,.97)" : "rgba(251,251,248,.98)",
          border: dark ? "1px solid rgba(255,255,255,.22)" : "1px solid rgba(16,19,26,.15)",
          boxShadow: "0 14px 30px rgba(16,19,26,.18)",
          borderRadius: 12,
          padding: "18px 30px 19px",
          fontFamily: FONT,
          fontSize: 60,
          fontWeight: 720,
          letterSpacing: 0,
          lineHeight: 1.16,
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

export const OpenRouterV5Pilot: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <CoverScene beat={BEATS[0]} />
    <ModelsScene beat={BEATS[1]} />
    <RelationshipsScene beat={BEATS[2]} />
    <UnifiedEntryScene beat={BEATS[3]} />
    <CaptionLayer />
    <Audio src={staticFile("openrouter-v5/narration.mp3")} />
  </AbsoluteFill>
);
