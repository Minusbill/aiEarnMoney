import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame } from "@react-three/fiber";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame
} from "remotion";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NAVY = "#112e3b";
const STAGE = "#0d2530";
const LIME = "#c8f347";
const TEAL = "#2a9d8f";
const CORAL = "#f05a47";

const DATA = [
  { year: "2023", volume: 3121, price: 3.83 },
  { year: "2024", volume: 7136, price: 3.23 },
  { year: "2025", volume: 23037, price: 3.03 }
] as const;

function reveal(frame: number, from: number, duration = 20) {
  return interpolate(frame, [from, from + duration], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic)
  });
}

function CameraRig() {
  const frame = useCurrentFrame();
  useFrame((state) => {
    const move = reveal(frame, 212, 110);
    state.camera.position.set(
      8.1 - move * 0.75,
      6.4 - move * 0.28,
      10.5 - move * 0.8
    );
    state.camera.lookAt(0.2, 1.72, 0);
  });
  return null;
}

const VolumeBars: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {DATA.map((row, index) => {
        const height = row.volume / 23037 * 4.65;
        const enter = spring({ fps: FPS, frame: Math.max(0, frame - 46 - index * 36), config: { damping: 17, stiffness: 100, mass: 0.82 } });
        const raised = height * enter;
        return (
          <group key={row.year} position={[-3 + index * 3, 0, 0]}>
            <mesh position={[0, raised / 2, 0]} scale={[1.20, Math.max(0.02, raised), 0.96]} castShadow>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={index === 2 ? TEAL : "#23516c"} metalness={0.56} roughness={0.27} />
            </mesh>
            <mesh position={[0, raised + 0.015, 0]} scale={[1.13, 0.025, 0.90]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color={index === 2 ? LIME : "#8cb7d1"} transparent opacity={0.88 * enter} />
            </mesh>
            <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.36, 1.1, 1]}>
              <circleGeometry args={[1, 48]} />
              <meshBasicMaterial color="#02070c" transparent opacity={0.42 * enter} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

const DataStage: React.FC = () => (
  <ThreeCanvas
    width={1920}
    height={1080}
    camera={{ position: [8.1, 6.4, 10.5], fov: 36, near: 0.1, far: 50 }}
    gl={{ antialias: true, alpha: true }}
    shadows
    style={{ position: "absolute", inset: 0 }}
  >
    <color attach="background" args={[NAVY]} />
    <fog attach="fog" args={[NAVY, 11, 24]} />
    <ambientLight intensity={0.9} color="#c4dfec" />
    <hemisphereLight intensity={1.26} color="#e9f7fa" groundColor={STAGE} />
    <directionalLight position={[4, 8, 7]} intensity={2.8} color="#ffffff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <directionalLight position={[-4, 4, 3]} intensity={1.1} color="#8bd3e6" />
    <gridHelper args={[16, 16, "#3e7380", "#2a5361"]} position={[0, -0.01, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.035, 0]} receiveShadow>
      <planeGeometry args={[16, 11]} />
      <meshStandardMaterial color={STAGE} roughness={0.68} metalness={0.18} />
    </mesh>
    <VolumeBars />
    <CameraRig />
  </ThreeCanvas>
);

const ValueLabel: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const enter = reveal(frame, 68 + index * 36, 18);
  const row = DATA[index];
  const left = [500, 815, 1130][index];
  return (
    <div style={{ position: "absolute", left, top: 602 - row.volume / 23037 * 280, width: 180, textAlign: "center", opacity: enter, transform: `translateY(${(1 - enter) * 16}px)`, color: "#f4fbff", fontFamily: FONT, letterSpacing: 0 }}>
      <div style={{ fontSize: 30, fontWeight: 900 }}>{row.volume.toLocaleString("en-US")} 台</div>
      <div style={{ marginTop: 6, color: "#aebfce", fontSize: 20, fontWeight: 700 }}>{row.year}</div>
    </div>
  );
};

const PriceLane: React.FC = () => {
  const frame = useCurrentFrame();
  const route = reveal(frame, 176, 20);
  const points = [
    { x: 42, y: 24, labelTop: -30 },
    { x: 376, y: 66, labelTop: 12 },
    { x: 708, y: 108, labelTop: 54 }
  ];
  return (
    <div style={{ position: "absolute", left: 472, top: 348, width: 794, height: 174, opacity: route, fontFamily: FONT, color: CORAL }}>
      <svg width="794" height="174" viewBox="0 0 794 174" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polyline points="42,24 376,66 708,108" fill="none" stroke={CORAL} strokeWidth="3" opacity="0.9" />
        {points.map((point, index) => {
          const enter = spring({ fps: FPS, frame: Math.max(0, frame - 170 - index * 15), config: { damping: 18, stiffness: 140, mass: 0.55 } });
          return <circle key={DATA[index].year} cx={point.x} cy={point.y} r={18 * enter} fill={CORAL} opacity={enter} />;
        })}
      </svg>
      {points.map((point, index) => (
        <div key={DATA[index].year} style={{ position: "absolute", left: point.x - 48, top: point.labelTop, width: 128, color: CORAL, fontSize: 27, fontWeight: 900, textAlign: "center", textShadow: "0 2px 14px #07111f" }}>
          {DATA[index].price.toFixed(2)} 万
        </div>
      ))}
    </div>
  );
};

export const UnitreeVolumePrice3DPilot: React.FC = () => {
  const frame = useCurrentFrame();
  const title = reveal(frame, 8, 22);
  const source = reveal(frame, 248, 20);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: NAVY }}>
      <DataStage />
      <div style={{ position: "absolute", left: 74, top: 58, opacity: title, transform: `translateY(${(1 - title) * 18}px)`, fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: LIME, fontSize: 24, fontWeight: 850 }}>纯纯AI｜3D 数据空间试片</div>
        <div style={{ marginTop: 12, color: "#ffffff", fontSize: 58, fontWeight: 900, lineHeight: 1.06 }}>四足销量向上，均价向下</div>
        <div style={{ marginTop: 16, color: "#b8c6d2", fontSize: 26, fontWeight: 680 }}>柱体只表示销量，红线使用独立的平均售价刻度。</div>
      </div>
      <div style={{ position: "absolute", right: 72, top: 60, width: 392, padding: "16px 18px", color: "#e9f0f6", background: "rgba(5,12,20,.86)", border: "1px solid rgba(200,243,71,.48)", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: LIME, fontSize: 20, fontWeight: 850 }}>读图边界</div>
        <div style={{ marginTop: 8, fontSize: 19, fontWeight: 720, lineHeight: 1.42 }}>销量：台<br />均价：万元 / 台<br />组合均价 ≠ 同一型号连续降价</div>
      </div>
      {DATA.map((_, index) => <ValueLabel key={DATA[index].year} index={index} />)}
      <PriceLane />
      <div style={{ position: "absolute", left: 74, right: 74, bottom: 42, display: "flex", justifyContent: "space-between", opacity: source, color: "#b3c1cc", fontFamily: FONT, fontSize: 19, fontWeight: 650, letterSpacing: 0 }}>
        <span>数据来源：宇树科技招股意向书｜主要产品产销与销售均价表｜2023–2025 年</span>
        <span>3D 深度为编辑表达；数值、单位和比较口径以标签为准</span>
      </div>
    </AbsoluteFill>
  );
};
