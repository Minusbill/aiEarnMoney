import React from "react";
import { AbsoluteFill, Audio, Easing, Video, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;

const CAPTIONS = [
  { start: 0, end: 89, text: "模型一多，接入为什么更复杂？", emphasis: "更复杂" },
  { start: 89, end: 188, text: "你要处理的，不只是选哪个模型。", emphasis: "不只是" },
  { start: 188, end: 314, text: "接口、账单，还有故障时的备用路线，都变多了。", emphasis: "备用路线" },
  { start: 314, end: 473, text: "OpenRouter 把这些关系，先收在一个入口里。", emphasis: "一个入口" }
] as const;

function CaptionText({ text, emphasis }: { text: string; emphasis: string }) {
  const [before, after] = text.split(emphasis);
  return (
    <>
      {before}
      <span style={{ color: "#d7c8ff" }}>{emphasis}</span>
      {after}
    </>
  );
}

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const current = CAPTIONS.find((caption) => frame >= caption.start && frame < caption.end);
  if (!current) return null;

  const localFrame = frame - current.start;
  const duration = current.end - current.start;
  const enter = spring({
    fps: FPS,
    frame: localFrame,
    config: { damping: 20, stiffness: 170, mass: 0.7 }
  });
  const leave = interpolate(frame, [current.end - 7, current.end], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic)
  });
  const emphasis = spring({
    fps: FPS,
    frame: Math.max(0, localFrame - 5),
    config: { damping: 18, stiffness: 180, mass: 0.6 }
  });

  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 72,
        display: "flex",
        justifyContent: "center",
        opacity: enter * leave,
        pointerEvents: "none",
        transform: `translateY(${(1 - enter) * 18}px)`
      }}
    >
      <div
        style={{
          color: "#ffffff",
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 62,
          fontWeight: 720,
          letterSpacing: 0,
          lineHeight: 1.28,
          textAlign: "center",
          textShadow: "0 3px 18px rgba(0,0,0,.92)",
          transform: `scale(${1 + emphasis * 0.018})`,
          transformOrigin: "center bottom",
          whiteSpace: "nowrap"
        }}
      >
        <CaptionText text={current.text} emphasis={current.emphasis} />
      </div>
    </div>
  );
};

export const CaptionedPilot: React.FC = () => (
  <AbsoluteFill style={{ background: "#000000" }}>
    <Video src={staticFile("openrouter-pilot-c.mp4")} muted />
    <Audio src={staticFile("openrouter-pilot-c.wav")} />
    <CaptionLayer />
  </AbsoluteFill>
);
