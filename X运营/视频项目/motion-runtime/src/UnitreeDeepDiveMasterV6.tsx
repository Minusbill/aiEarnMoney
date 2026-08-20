import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile } from "remotion";
import { UnitreeDeepDiveMasterV5 } from "./UnitreeDeepDiveMasterV5";

// Let the channel cover establish before the first spoken word. The enclosed
// master keeps one measured narration clock; it is shifted as a whole.
export const UNITREE_OPENING_PRELUDE_FRAMES_V6 = 18;

export const UnitreeDeepDiveMasterV6: React.FC = () => (
  <AbsoluteFill style={{ background: "#071216" }}>
    <Img
      src={staticFile("unitree-deep-dive-v5/assets/cover-video-1920x1080.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    <Sequence from={UNITREE_OPENING_PRELUDE_FRAMES_V6}>
      <UnitreeDeepDiveMasterV5 galaFirst />
    </Sequence>
  </AbsoluteFill>
);
