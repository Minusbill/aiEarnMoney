import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame
} from "remotion";

const FPS = 30;
const DARK = "#071218";
const COVER_FILE = "supertoken-cover-hero-intro-v1/cover-v6-brand-lockup.png";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 = Math.round(1.2 * FPS);

const eased = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

// The cover introduces the editorial token. This deterministic moving version takes over
// only once the original cover has begun its dark bridge, preventing a crop edge or a duplicate token.
const RecedingToken: React.FC = () => {
  const frame = useCurrentFrame();
  const launch = eased(frame, Math.round(0.5 * FPS), SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 1, Easing.inOut(Easing.cubic));
  const enter = eased(frame, Math.round(0.48 * FPS), Math.round(0.68 * FPS), Easing.out(Easing.cubic));
  const sweep = eased(frame, Math.round(0.7 * FPS), SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 1, Easing.out(Easing.cubic));
  const tokenOpacity = enter * (1 - eased(frame, SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 5, SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 1, Easing.in(Easing.quad)));
  const rotation = interpolate(launch, [0, 1], [-12, 222]);
  const scale = interpolate(launch, [0, 1], [1, 0.13]);
  const x = interpolate(launch, [0, 1], [0, 44]);
  const y = interpolate(launch, [0, 1], [0, -28]);
  const lineOpacity = sweep * (1 - launch * 0.18);

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 840,
          top: 246,
          width: 350,
          height: 310,
          zIndex: 4,
          opacity: enter,
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 54% 49%, rgba(5,14,20,.93) 19%, rgba(7,18,24,.66) 56%, rgba(7,18,24,0) 80%)"
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 891,
          top: 286,
          width: 262,
          height: 262,
          zIndex: 6,
          opacity: tokenOpacity,
          transform: `perspective(1300px) translate3d(${x}px, ${y}px, 0) rotateY(${rotation}deg) rotateX(${launch * -7}deg) scale(${scale})`,
          transformOrigin: "51% 49%",
          filter: `drop-shadow(0 0 ${18 + launch * 30}px rgba(111, 242, 213, ${0.15 + launch * 0.42}))`
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: 48, background: "linear-gradient(142deg, #d5ece7 0%, #6f8f88 21%, #263d3c 60%, #b8d4ce 100%)", boxShadow: "inset 0 0 0 3px rgba(239,255,250,.75), inset 0 0 42px rgba(4,20,22,.65), 0 17px 34px rgba(0,0,0,.35)" }} />
        <div style={{ position: "absolute", inset: 18, borderRadius: 37, background: "linear-gradient(138deg, #2f4947, #102020 72%)", border: "3px solid rgba(209,240,232,.7)", boxShadow: "inset 0 0 31px rgba(0,0,0,.6)" }} />
        <div style={{ position: "absolute", inset: 47, borderRadius: 26, background: "linear-gradient(145deg, #f5fffb, #cbded8)", boxShadow: "inset 0 0 18px rgba(37,78,72,.18), 0 0 32px rgba(181,255,232,.24)", display: "flex", alignItems: "center", justifyContent: "center", color: "#172422", fontFamily: "Arial, sans-serif", fontSize: 25, fontWeight: 800, letterSpacing: 0 }}>SuperToken</div>
      </div>
      <div style={{ position: "absolute", left: 1008, top: 414, width: 1, height: 1, zIndex: 5, opacity: lineOpacity, pointerEvents: "none" }}>
        {[[-386, -118, -10], [-310, 172, -2], [342, -88, 5]].map(([endX, endY, delay], index) => {
          const travel = eased(frame, Math.round(0.72 * FPS) + delay, SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 2, Easing.out(Easing.cubic));
          const width = Math.hypot(endX, endY) * travel;
          const angle = Math.atan2(endY, endX) * 180 / Math.PI;
          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width,
                height: 2,
                transform: `rotate(${angle}deg)`,
                transformOrigin: "left center",
                background: "linear-gradient(90deg, rgba(143,255,226,.98), rgba(64,221,207,.24), rgba(64,221,207,0))",
                boxShadow: "0 0 15px rgba(64,221,207,.68)"
              }}
            />
          );
        })}
      </div>
    </>
  );
};

export type SuperTokenCoverHeroIntroProps = {
  coverFile?: string;
};

export const SuperTokenCoverHeroIntroV2: React.FC<SuperTokenCoverHeroIntroProps> = ({ coverFile = COVER_FILE }) => {
  const frame = useCurrentFrame();
  const fade = eased(frame, Math.round(0.6 * FPS), SUPERTOKEN_COVER_HERO_INTRO_FRAMES_V2 - 1, Easing.inOut(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: DARK, overflow: "hidden" }}>
      <Img src={staticFile(coverFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <RecedingToken />
      <AbsoluteFill style={{ background: DARK, opacity: fade }} />
    </AbsoluteFill>
  );
};
