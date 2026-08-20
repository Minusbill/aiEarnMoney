import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-founder/timeline-v1.json";
import { UnitreeFounderEvidencePilotV1 } from "./UnitreeFounderEvidencePilotV1";

const FPS = Number(timelineSource.fps);
const NAVY = "#07111f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const TRANSITIONS = [
  { frame: Math.round(6.16 * FPS), color: "#2c908d" },
  { frame: Math.round(11.52 * FPS), color: "#b8ef31" },
  { frame: Math.round(20.44 * FPS), color: "#ef4b31" },
  { frame: Math.round(35.04 * FPS), color: "#b8ef31" }
];

const OpaqueTransitionVeil: React.FC = () => {
  const frame = useCurrentFrame();
  const active = TRANSITIONS.find(({ frame: boundary }) => frame >= boundary - 12 && frame <= boundary + 15);
  if (!active) return null;

  const enter = interpolate(frame, [active.frame - 12, active.frame - 3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const leave = interpolate(frame, [active.frame + 4, active.frame + 15], [1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const opacity = Math.min(enter, leave);
  const railScale = interpolate(opacity, [0, 0.58, 1], [0, 0.7, 1], clamp);

  return (
    <AbsoluteFill style={{ zIndex: 85, pointerEvents: "none", background: NAVY, opacity }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 8,
          background: active.color,
          boxShadow: `0 0 32px ${active.color}`,
          transform: `scaleX(${railScale})`,
          transformOrigin: "center center"
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * V2 keeps V1's factual source scenes intact and only masks scene-boundary
 * luminance jumps. The veil is fully opaque while the underlying scene swaps.
 */
export const UnitreeFounderEvidencePilotV2: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <UnitreeFounderEvidencePilotV1 />
    <OpaqueTransitionVeil />
  </AbsoluteFill>
);
