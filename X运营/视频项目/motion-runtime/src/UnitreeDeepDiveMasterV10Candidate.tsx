import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { UnitreeDeepDiveMasterV5 } from "./UnitreeDeepDiveMasterV5";

export const UNITREE_OPENING_PRELUDE_FRAMES_V10_CANDIDATE = 18;

export const UnitreeDeepDiveMasterV10Candidate: React.FC = () => (
  <AbsoluteFill style={{ background: "#071216" }}>
    <Img
      src={staticFile("unitree-deep-dive-v5/assets/cover-video-1920x1080.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <Sequence from={UNITREE_OPENING_PRELUDE_FRAMES_V10_CANDIDATE}>
      <UnitreeDeepDiveMasterV5 galaFirst clock="v10_candidate" />
    </Sequence>
  </AbsoluteFill>
);
