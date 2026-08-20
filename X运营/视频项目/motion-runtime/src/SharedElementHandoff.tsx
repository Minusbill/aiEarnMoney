import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

type Rect = { x: number; y: number; width: number; height: number; radius?: number };

export type SharedElementHandoffProps = {
  objectId: string;
  label: string;
  start: Rect;
  end: Rect;
  startFrame: number;
  endFrame: number;
  color?: string;
};

const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";

function blend(frame: number, startFrame: number, endFrame: number) {
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic)
  });
}

export const SharedElementHandoff: React.FC<SharedElementHandoffProps> = ({
  objectId,
  label,
  start,
  end,
  startFrame,
  endFrame,
  color = "#742bff"
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = blend(frame, startFrame, endFrame);
  const settled = spring({ fps, frame: Math.max(0, frame - endFrame), config: { damping: 24, stiffness: 160, mass: 0.7 } });
  const x = interpolate(progress, [0, 1], [start.x, end.x]);
  const y = interpolate(progress, [0, 1], [start.y, end.y]);
  const width = interpolate(progress, [0, 1], [start.width, end.width]);
  const height = interpolate(progress, [0, 1], [start.height, end.height]);
  const radius = interpolate(progress, [0, 1], [start.radius ?? 16, end.radius ?? 24]);
  const detailOpacity = interpolate(progress, [0.56, 1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const sourceOpacity = interpolate(progress, [0, 0.42], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#f7f5ef", overflow: "hidden", fontFamily: FONT }}>
      <div style={{ position: "absolute", left: 100, top: 96, color: "#171816", fontSize: 68, fontWeight: 820 }}>同一个对象，持续交接</div>
      <div style={{ position: "absolute", left: 104, top: 192, color: "#65645e", fontSize: 31, fontWeight: 560 }}>
        先建立对象，再移动它；不把两张可读页面叠在一起。
      </div>
      <div style={{ position: "absolute", left: 104, right: 104, top: 288, height: 1, background: "rgba(23,24,22,.16)" }} />

      <div style={{ position: "absolute", left: 154, top: 402, width: 520, height: 360, border: "1px solid rgba(23,24,22,.15)", borderRadius: 26, background: "#ffffff", opacity: sourceOpacity }}>
        <div style={{ padding: "32px 36px", color: "#4e4d48", fontSize: 24, fontWeight: 700 }}>状态 A · 真实页面或已标注的编辑图</div>
        <div style={{ margin: "12px 36px", color: "#171816", fontSize: 42, fontWeight: 800 }}>先让观众认出它</div>
      </div>

      <div style={{ position: "absolute", left: 1126, top: 402, width: 640, height: 360, border: "1px solid rgba(23,24,22,.15)", borderRadius: 26, background: "#ffffff", opacity: detailOpacity }}>
        <div style={{ padding: "32px 38px", color: "#4e4d48", fontSize: 24, fontWeight: 700 }}>状态 B · 同一对象的解释层</div>
        <div style={{ margin: "12px 38px", color: "#171816", fontSize: 42, fontWeight: 800 }}>再扩展它的含义</div>
        <div style={{ margin: "24px 38px", color: "#66645f", fontSize: 29, fontWeight: 560 }}>对象的身份不变，画面关系才连续。</div>
      </div>

      <div
        data-shared-object={objectId}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width,
          height,
          borderRadius: radius,
          background: color,
          boxShadow: `0 20px 46px ${color}38`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ffffff",
          fontSize: interpolate(progress, [0, 1], [28, 42]),
          fontWeight: 800,
          letterSpacing: 0,
          transform: `scale(${1 + (1 - settled) * 0.025})`,
          zIndex: 3,
          whiteSpace: "nowrap"
        }}
      >
        {label}
      </div>
      <div style={{ position: "absolute", left: 104, bottom: 92, color: "#85837d", fontSize: 23, fontWeight: 600 }}>
        shared object: {objectId}
      </div>
    </AbsoluteFill>
  );
};

export const SharedElementHandoffDemo: React.FC = () => (
  <SharedElementHandoff
    objectId="selected-model"
    label="同一对象"
    start={{ x: 250, y: 535, width: 320, height: 86, radius: 18 }}
    end={{ x: 1242, y: 522, width: 390, height: 118, radius: 26 }}
    startFrame={58}
    endFrame={116}
  />
);
