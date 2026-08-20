import React from "react";
import { AbsoluteFill, Audio, Easing, Img, staticFile, useCurrentFrame } from "remotion";
import {
  AxisLabel,
  B2PrimaryRecordScene,
  BEATS,
  BoundaryScene,
  CaptionLayer,
  CYAN,
  FrozenVideo,
  G1Scene,
  Go2Scene,
  NAVY,
  SourcePill,
  at,
  inBeat,
  progress,
  startFrame
} from "./UnitreeProductEvidencePilotV32";

const B2SceneV33: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = { ...BEATS[6], endSec: BEATS[7].endSec };
  if (!inBeat(frame, beat)) return null;

  const local = frame - startFrame(beat);
  const chrome = progress(local, 12, 24, Easing.out(Easing.cubic));
  const coverIn = progress(local, 44, 56, Easing.inOut(Easing.cubic));
  const outdoorReveal = progress(local, 58, 70, Easing.out(Easing.cubic));
  const coverOut = progress(local, 198, 210, Easing.inOut(Easing.cubic));
  const factVisible = progress(frame, at(BEATS[7].startSec) + 4, at(BEATS[7].startSec) + 17, Easing.out(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Img src={staticFile("unitree-product-v30/b2-page.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,8,14,.42) 0%, rgba(3,8,14,0) 31%, rgba(3,8,14,.48) 100%)" }} />
      <AxisLabel index="03" title="B2" color={CYAN} visible={chrome} text="官网公开页面" />
      <div style={{ position: "absolute", right: 58, top: 138, zIndex: 22, color: "#eaf0f5", fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif", fontSize: 20, fontWeight: 700, opacity: chrome, textShadow: "0 2px 12px rgba(0,0,0,.88)" }}>官网公开页面录制 · B2 公开视频区</div>
      <div style={{ position: "absolute", left: 58, right: 58, bottom: 150, height: 5, background: CYAN, zIndex: 18, opacity: chrome, transform: `scaleX(${chrome})`, transformOrigin: "left center" }} />

      <div style={{ position: "absolute", inset: 0, zIndex: 24, background: NAVY, opacity: coverIn }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 25, opacity: outdoorReveal }}>
        <FrozenVideo source="unitree-product-v30/b2-outdoor-framed-safe-v33.mp4" from={startFrame(beat) + 58} sourceStart={0} activeFrames={152} />
      </div>
      <div style={{ position: "absolute", inset: 0, zIndex: 26, background: NAVY, opacity: coverOut }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 10, zIndex: 27, background: CYAN, opacity: coverIn * (1 - coverOut), boxShadow: "0 0 34px rgba(49,194,221,.9)", transform: `scaleX(${coverIn})`, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", right: 66, bottom: 174, zIndex: 28, opacity: factVisible * (1 - coverOut), padding: "14px 18px 16px", minWidth: 330, color: "#f8fbfd", background: "rgba(5,10,17,.92)", border: `1px solid ${CYAN}`, boxShadow: "0 14px 34px rgba(0,0,0,.30)", fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif" }}>
        <div style={{ color: CYAN, fontSize: 20, fontWeight: 860 }}>招股书 B2 行</div>
        <div style={{ marginTop: 5, fontSize: 30, fontWeight: 860, whiteSpace: "nowrap" }}>持续行走负载 ＞40kg</div>
      </div>
      <div style={{ opacity: outdoorReveal * (1 - coverOut) }}><SourcePill>真实 B2 跑动：官网公开页面录制 · 参数：招股书 p103</SourcePill></div>
    </AbsoluteFill>
  );
};

export const UnitreeProductEvidencePilotV33: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Audio src={staticFile("unitree-product-v30/narration-v30.wav")} />
    <G1Scene />
    <Go2Scene />
    <B2SceneV33 />
    <B2PrimaryRecordScene />
    <BoundaryScene />
    <CaptionLayer />
  </AbsoluteFill>
);
