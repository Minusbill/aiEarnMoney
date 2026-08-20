import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { ProductStage } from "./UnitreeProductMotionBridgeV2";

const INK = "#061316";

export const UnitreeProductMotionMontageV3: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={216}>
      <ProductStage
        source="unitree-product-v40/g1-learning.mp4"
        durationInFrames={216}
        model="G1"
        detail="人形机器人｜官网公开动作"
        sourceLabel="unitree.com/g1"
        accent="#c8f347"
        entranceVeil={false}
        exitVeil={false}
      />
    </Sequence>
    <Sequence from={216} durationInFrames={156}>
      <ProductStage
        source="unitree-product-v40/go2-rocky-terrain.mp4"
        durationInFrames={156}
        model="Go2"
        detail="四足机器人｜岩石地形演示"
        sourceLabel="unitree.com/go2"
        accent="#f05a47"
        entranceVeil={false}
        exitVeil={false}
      />
    </Sequence>
    <Sequence from={372} durationInFrames={332}>
      <ProductStage
        source="unitree-product-v40/b2-stairs-continuous-safe-hold-v1.mp4"
        durationInFrames={332}
        model="B2"
        detail="行业级四足机器人｜楼梯演示"
        sourceLabel="unitree.com/b2"
        accent="#37c4d3"
        boundary="画面含工作人员与牵引线；仅作为官网公开演示。"
        entranceVeil={false}
        exitVeil={false}
      />
    </Sequence>
  </AbsoluteFill>
);
