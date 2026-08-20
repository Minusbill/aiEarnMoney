import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useLoader } from "@react-three/fiber";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";
import { SRGBColorSpace, TextureLoader } from "three";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#112e3b";
const STAGE = "#0d2530";

const progress = (frame: number, from: number, to: number, easing = Easing.out(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

function useSrgbTexture(file: string) {
  const texture = useLoader(TextureLoader, staticFile(file));
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = true;
  return texture;
}

const SoftShadow: React.FC<{ position: [number, number, number]; scale: [number, number, number]; opacity: number }> = ({ position, scale, opacity }) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
    <circleGeometry args={[1, 64]} />
    <meshBasicMaterial color="#000000" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

const ProductPlinth: React.FC<{ position: [number, number, number]; radius: number; color: string }> = ({ position, radius, color }) => (
  <group position={position}>
    <mesh rotation={[0, 0, 0]}>
      <cylinderGeometry args={[radius, radius * 1.04, 0.14, 64]} />
      <meshStandardMaterial color={STAGE} metalness={0.8} roughness={0.28} />
    </mesh>
    <mesh position={[0, 0.075, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[radius * 0.88, 0.028, 10, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.82} />
    </mesh>
  </group>
);

const G1Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const texture = useSrgbTexture("unitree-deep-dive-pilot/g1-cutout.png");
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - 15), config: { damping: 17, stiffness: 105, mass: 0.92 } });
  const settle = progress(frame, 56, 82, Easing.inOut(Easing.cubic));
  const rotate = progress(frame, 72, 210, Easing.inOut(Easing.cubic));
  const x = lerp(0.92, 0.70, rotate);
  const y = lerp(0.18, 0.08, settle);
  const z = lerp(0.5, 0.68, rotate);
  const width = 3.18;
  const height = (width * 2026) / 1464;
  return (
    <group position={[x, y, z]} rotation={[0, lerp(-0.16, 0.18, rotate), 0]} scale={0.88 + enter * 0.12}>
      <SoftShadow position={[0.18, -height / 2 + 0.02, -0.18]} scale={[1.42, 0.38, 1]} opacity={0.30 * enter} />
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.08} toneMapped={false} side={2} />
      </mesh>
      <mesh position={[-width * 0.42, 0.44, -0.035]}>
        <planeGeometry args={[0.22, height * 0.78]} />
        <meshBasicMaterial color="#b8ef31" transparent opacity={0.08 + 0.17 * settle} blending={2} depthWrite={false} />
      </mesh>
      <pointLight position={[-2, 1.5, 1.8]} color="#b8ef31" intensity={1.8 * settle} distance={6} />
    </group>
  );
};

const Go2Hero: React.FC = () => {
  const frame = useCurrentFrame();
  const texture = useSrgbTexture("unitree-deep-dive-pilot/go2-cutout.png");
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - 55), config: { damping: 15, stiffness: 115, mass: 0.75 } });
  const settle = progress(frame, 96, 120, Easing.inOut(Easing.cubic));
  const orbit = progress(frame, 118, 210, Easing.inOut(Easing.cubic));
  const width = 2.56;
  const height = (width * 318) / 312;
  return (
    <group position={[lerp(-2.48, -2.68, orbit), lerp(-1.00, -0.86, settle), lerp(1.42, 1.12, orbit)]} rotation={[0, lerp(0.12, -0.14, orbit), 0]} scale={0.9 + enter * 0.1}>
      <SoftShadow position={[0, -height / 2 + 0.02, -0.12]} scale={[1.08, 0.28, 1]} opacity={0.34 * enter} />
      <mesh>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent alphaTest={0.08} toneMapped={false} side={2} />
      </mesh>
      <mesh position={[width * 0.42, 0.06, -0.03]}>
        <planeGeometry args={[0.18, height * 0.86]} />
        <meshBasicMaterial color="#ef4b31" transparent opacity={0.08 + 0.20 * settle} blending={2} depthWrite={false} />
      </mesh>
      <pointLight position={[1.4, 0.65, 1.2]} color="#ef4b31" intensity={1.6 * settle} distance={5} />
    </group>
  );
};

const BackgroundStructure: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = progress(frame, 72, 224, Easing.inOut(Easing.cubic));
  const bars = useMemo(() => [-7.2, -5.5, 4.25, 6.55], []);
  return (
    <group position={[lerp(-0.22, 0.24, shift), -0.1, -2.65]}>
      {bars.map((x, index) => (
        <mesh key={x} position={[x, -0.2 + index * 0.11, 0]} rotation={[0, 0, index % 2 ? 0.06 : -0.04]}>
          <boxGeometry args={[0.12, 5.2 - index * 0.48, 0.12]} />
          <meshBasicMaterial color={index === 1 ? "#b8ef31" : "#204760"} transparent opacity={index === 1 ? 0.30 : 0.22} />
        </mesh>
      ))}
    </group>
  );
};

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  useFrame((state) => {
    const orbit = progress(frame, 0, 224, Easing.inOut(Easing.cubic));
    state.camera.position.set(lerp(-0.42, 0.52, orbit), lerp(0.10, 0.38, orbit), lerp(10.7, 9.85, orbit));
    state.camera.lookAt(lerp(-0.08, 0.06, orbit), lerp(-0.15, -0.02, orbit), 0.4);
  });
  return null;
};

const ProductStage: React.FC = () => (
  <ThreeCanvas
    width={1920}
    height={1080}
    camera={{ position: [0, 0, 10.4], fov: 36, near: 0.1, far: 100 }}
    gl={{ antialias: true, alpha: true }}
    style={{ position: "absolute", inset: 0 }}
  >
    <color attach="background" args={[INK]} />
    <fog attach="fog" args={[INK, 8, 22]} />
    <ambientLight intensity={1.22} color="#c4dfec" />
    <hemisphereLight intensity={1.42} color="#e9f7fa" groundColor={STAGE} />
    <directionalLight position={[2.4, 5.4, 6]} intensity={2.7} color="#ffffff" />
    <directionalLight position={[-4, 3.4, 3]} intensity={0.85} color="#8bd3e6" />
    <gridHelper args={[18, 22, "#3e7380", "#2a5361"]} position={[0, -2.62, -1.4]} />
    <mesh position={[0, -2.66, -1.4]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[10, 64]} />
      <meshBasicMaterial color={STAGE} transparent opacity={0.70} />
    </mesh>
    <ProductPlinth position={[0.76, -2.46, 0.52]} radius={1.64} color="#b8ef31" />
    <ProductPlinth position={[-3.1, -2.28, 1.0]} radius={1.30} color="#ef4b31" />
    <BackgroundStructure />
    <G1Hero />
    <Go2Hero />
    <CameraRig />
  </ThreeCanvas>
);

const SubjectLabel: React.FC<{ title: string; detail: string; color: string; left: number; top: number; startFrame: number }> = ({ title, detail, color, left, top, startFrame }) => {
  const frame = useCurrentFrame();
  const enter = progress(frame, startFrame, startFrame + 18, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", left, top, opacity: enter, transform: `translateX(${(1 - enter) * -20}px)`, color: "#f7f9fb", fontFamily: FONT, letterSpacing: 0 }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 15px 11px", background: "rgba(8,31,39,.88)", border: `1px solid ${color}`, boxShadow: "0 15px 32px rgba(0,0,0,.28)" }}>
        <span style={{ color, fontSize: 26, fontWeight: 900 }}>{title}</span>
        <span style={{ color: "#e0e8f0", fontSize: 22, fontWeight: 700 }}>{detail}</span>
      </div>
    </div>
  );
};

export const UnitreeSpatialAtlas: React.FC = () => {
  const frame = useCurrentFrame();
  const title = progress(frame, 7, 27, Easing.out(Easing.cubic));
  const copy = progress(frame, 152, 176, Easing.out(Easing.cubic));
  const source = progress(frame, 190, 211, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      <ProductStage />
      <div style={{ position: "absolute", left: 76, top: 62, opacity: title, transform: `translateY(${(1 - title) * 16}px)`, color: "#f7f9fb", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: "#b8ef31", fontSize: 23, fontWeight: 850 }}>纯纯AI产品空间镜头试片</div>
        <div style={{ marginTop: 12, fontSize: 62, fontWeight: 900, lineHeight: 1.08 }}>从春晚画面，回到产品线</div>
      </div>
      <SubjectLabel title="Go2" detail="四足机器人" color="#ef4b31" left={120} top={710} startFrame={80} />
      <SubjectLabel title="G1" detail="人形机器人" color="#b8ef31" left={1120} top={566} startFrame={42} />
      <div style={{ position: "absolute", left: 76, top: 254, opacity: copy, color: "#dfe7ee", fontFamily: FONT, fontSize: 29, fontWeight: 760, letterSpacing: 0 }}>
        真实产品主体，进入同一展示空间。
      </div>
      <div style={{ position: "absolute", left: 76, right: 76, bottom: 48, display: "flex", justifyContent: "space-between", opacity: source, color: "#aab9c9", fontFamily: FONT, fontSize: 20, fontWeight: 650, letterSpacing: 0 }}>
        <span>资料图：Unitree G1 / Go2 官网公开产品素材</span>
        <span>真实透明主体；景深、光线与镜头运动为纯纯AI编辑效果</span>
      </div>
    </AbsoluteFill>
  );
};
