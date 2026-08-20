import React, { useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { CatmullRomCurve3, Vector3 } from "three";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";

const FPS = 30;
const TOTAL_FRAMES = 489;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#0d1216";
const CYAN = "#3fe2d0";
const CORAL = "#ff7b67";
const LIME = "#c5ed4a";
const VIOLET = "#9d7aff";

const taskSpecs = [
  { label: "大模型", detail: "GPT / Claude", color: CYAN, top: 324, y: 2.15 },
  { label: "图片", detail: "Image2 / Nano Banana", color: CORAL, top: 504, y: 0 },
  { label: "视频", detail: "Seedance / Kling", color: LIME, top: 684, y: -2.15 }
] as const;

const progress = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

const InboundRoute: React.FC<{ index: number; color: string; startY: number }> = ({ index, color, startY }) => {
  const frame = useCurrentFrame();
  const curve = useMemo(() => new CatmullRomCurve3([
    new Vector3(-5.4, startY, 0.1),
    new Vector3(-3.3, startY + (index - 1) * 0.46, 0.55),
    new Vector3(-1.55, (index - 1) * 0.18, 0.92),
    new Vector3(-0.28, 0, 1.18)
  ]), [index, startY]);
  const points = useMemo(() => curve.getPoints(80), [curve]);
  const draw = progress(frame, 218 + index * 14, 286 + index * 14, Easing.out(Easing.cubic));
  const pulse = progress(frame, 272 + index * 14, 332 + index * 14, Easing.inOut(Easing.cubic));
  const orb = curve.getPoint(Math.min(0.98, pulse));
  return (
    <>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(points.flatMap((point) => [point.x, point.y, point.z])), 3]} count={points.length} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={draw * 0.56} />
      </line>
      {draw > 0.05 && (
        <mesh position={orb.toArray()} scale={0.08 + draw * 0.13}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshBasicMaterial color={color} transparent opacity={0.94} />
        </mesh>
      )}
    </>
  );
};

const OutboundRoute: React.FC<{ index: number; color: string; endY: number }> = ({ index, color, endY }) => {
  const frame = useCurrentFrame();
  const curve = useMemo(() => new CatmullRomCurve3([
    new Vector3(0.15, 0, 1.15),
    new Vector3(1.45, (index - 1) * 0.26, 0.8),
    new Vector3(2.8, endY + (index - 1) * 0.24, 0.48),
    new Vector3(4.4, endY, 0.08)
  ]), [index, endY]);
  const points = useMemo(() => curve.getPoints(80), [curve]);
  const draw = progress(frame, 342 + index * 13, 398 + index * 13, Easing.out(Easing.cubic));
  const pulse = progress(frame, 374 + index * 13, 440 + index * 13, Easing.inOut(Easing.cubic));
  const orb = curve.getPoint(Math.min(0.98, pulse));
  return (
    <>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(points.flatMap((point) => [point.x, point.y, point.z])), 3]} count={points.length} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={draw * 0.62} />
      </line>
      {draw > 0.05 && (
        <mesh position={orb.toArray()} scale={0.07 + draw * 0.11}>
          <sphereGeometry args={[1, 18, 18]} />
          <meshBasicMaterial color={color} transparent opacity={0.92} />
        </mesh>
      )}
    </>
  );
};

const Token: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - 278), config: { damping: 15, stiffness: 104, mass: 0.72 } });
  const settle = progress(frame, 370, 416, Easing.inOut(Easing.cubic));
  const x = lerp(-0.28, 0.12, settle);
  const y = lerp(0, 0.06, settle);
  return (
    <group position={[x, y, 1.18]} rotation={[0.34, frame * 0.012, -0.18]} scale={0.08 + enter * 0.96}>
      <mesh castShadow>
        <cylinderGeometry args={[0.78, 0.78, 0.22, 56]} />
        <meshStandardMaterial color="#8d71ff" metalness={0.88} roughness={0.18} emissive="#2f126f" emissiveIntensity={0.36} />
      </mesh>
      <mesh position={[0, 0.117, 0]}>
        <cylinderGeometry args={[0.59, 0.59, 0.028, 56]} />
        <meshStandardMaterial color="#f4f1ff" metalness={0.36} roughness={0.2} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <torusGeometry args={[1.0, 0.032, 10, 64]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.78} />
      </mesh>
      <pointLight color="#a580ff" intensity={2.8 * enter} distance={5} />
    </group>
  );
};

const ThreeStage: React.FC = () => (
  <ThreeCanvas
    width={1920}
    height={1080}
    camera={{ position: [0.05, 0.1, 13.2], fov: 42, near: 0.1, far: 50 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    shadows
    style={{ position: "absolute", inset: 0, zIndex: 3, pointerEvents: "none" }}
  >
    <ambientLight intensity={0.56} color="#e8f5ff" />
    <hemisphereLight intensity={1.0} color="#f7fcff" groundColor="#13191e" />
    <directionalLight position={[-4, 7, 8]} intensity={2.1} color="#ffffff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <directionalLight position={[4, 2.5, 5]} intensity={1.25} color="#a7f5ec" />
    {taskSpecs.map((task, index) => <InboundRoute key={`in-${task.label}`} index={index} color={task.color} startY={task.y} />)}
    {taskSpecs.map((task, index) => <OutboundRoute key={`out-${task.label}`} index={index} color={task.color} endY={task.y} />)}
    <Token />
  </ThreeCanvas>
);

const ProductCard: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - 5), config: { damping: 19, stiffness: 100, mass: 0.82 } });
  const leave = progress(frame, 120, 168, Easing.in(Easing.cubic));
  const visible = enter * (1 - leave);
  const rotateY = lerp(13, 0, enter);
  const scale = lerp(0.93, 1, enter);
  return (
    <div style={{ position: "absolute", left: 1192, top: 170, width: 530, zIndex: 4, opacity: visible, transform: `perspective(1600px) rotateY(${rotateY}deg) rotateX(1deg) scale(${scale})`, transformOrigin: "center center", boxShadow: "0 34px 86px rgba(0,0,0,.46)", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(118,255,226,.43)" }}>
      <Img src={staticFile("supertoken-pilot/product-card.jpg")} style={{ display: "block", width: "100%", height: "auto" }} />
    </div>
  );
};

const TaskCards: React.FC = () => {
  const frame = useCurrentFrame();
  const converge = progress(frame, 130, 250, Easing.inOut(Easing.cubic));
  const depart = progress(frame, 250, 284, Easing.in(Easing.cubic));
  return (
    <>
      {taskSpecs.map((task, index) => {
        const enter = spring({ fps: FPS, frame: Math.max(0, frame - 30 - index * 18), config: { damping: 18, stiffness: 118, mass: 0.72 } });
        const x = lerp(86, 690, converge);
        const y = lerp(task.top, 486, converge);
        const scale = lerp(1, 0.34, converge) * (1 - depart * 0.72);
        return (
          <div key={task.label} style={{ position: "absolute", left: x, top: y, width: 360, zIndex: 7, opacity: enter * (1 - depart), transform: `translateY(${(1 - enter) * 28}px) scale(${scale})`, transformOrigin: "left center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 15, padding: "16px 18px", color: "#f8fafb", background: "rgba(14,19,24,.95)", border: `1px solid ${task.color}`, boxShadow: `0 16px 30px ${task.color}22`, borderRadius: 7, fontFamily: FONT, letterSpacing: 0 }}>
              <span style={{ display: "block", width: 13, height: 13, borderRadius: "50%", background: task.color, boxShadow: `0 0 22px ${task.color}` }} />
              <span style={{ fontSize: 30, fontWeight: 860 }}>{task.label}</span>
              <span style={{ marginLeft: "auto", color: "#b9c2cb", fontSize: 18, fontWeight: 640 }}>{task.detail}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

const UseCaseCards: React.FC = () => {
  const frame = useCurrentFrame();
  const useCases = [
    { title: "开发", detail: "写代码", top: 324, color: CYAN },
    { title: "创作", detail: "图片 / 视频", top: 504, color: CORAL },
    { title: "产品", detail: "多类任务", top: 684, color: LIME }
  ];
  return (
    <>
      {useCases.map((item, index) => {
        const enter = spring({ fps: FPS, frame: Math.max(0, frame - 360 - index * 13), config: { damping: 18, stiffness: 116, mass: 0.68 } });
        return (
          <div key={item.title} style={{ position: "absolute", left: 1390, top: item.top, width: 320, zIndex: 7, opacity: enter, transform: `translateX(${(1 - enter) * 40}px)`, fontFamily: FONT, letterSpacing: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "15px 18px", color: "#f7fafb", background: "rgba(15,20,25,.94)", border: `1px solid ${item.color}`, borderRadius: 7, boxShadow: `0 14px 30px ${item.color}1f` }}>
              <span style={{ display: "block", width: 11, height: 11, borderRadius: "50%", background: item.color }} />
              <span style={{ fontSize: 28, fontWeight: 850 }}>{item.title}</span>
              <span style={{ marginLeft: "auto", color: "#bdc6cf", fontSize: 18, fontWeight: 650 }}>{item.detail}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const caption = frame < 48
    ? "SuperToken 是什么"
    : frame < 116
      ? "它不是又一个单独的模型"
      : frame < 218
        ? "它把大模型、生图和做视频，收进同一套接入方式里"
        : frame < 292
          ? "先把入口放在一起"
          : frame < 374
            ? "对同时写代码、做内容、做产品的人来说"
            : "少管几套 Key，工作流会更集中";
  return (
    <div style={{ position: "absolute", left: 72, right: 72, bottom: 43, zIndex: 20, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1500, color: "#f7f9fc", background: "rgba(12,16,21,.9)", border: "1px solid rgba(255,255,255,.16)", borderRadius: 6, padding: "15px 30px 16px", fontFamily: FONT, fontSize: 52, fontWeight: 770, lineHeight: 1.14, letterSpacing: 0, textAlign: "center", boxShadow: "0 14px 32px rgba(0,0,0,.22)" }}>
        {caption}
      </div>
    </div>
  );
};

export const SuperToken3DTokenPilot: React.FC = () => {
  const frame = useCurrentFrame();
  const intro = spring({ fps: FPS, frame: Math.max(0, frame - 8), config: { damping: 18, stiffness: 120, mass: 0.7 } });
  const introOpacity = intro * (1 - progress(frame, 104, 138, Easing.in(Easing.cubic)));
  const conclusion = progress(frame, 378, 424, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0d1216 0%, #111920 51%, #0c1217 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,.06)" }} />
      <ProductCard />
      <ThreeStage />
      <TaskCards />
      <UseCaseCards />
      <div style={{ position: "absolute", left: 86, top: 76, width: 490, zIndex: 10, opacity: introOpacity, transform: `translateY(${(1 - intro) * 18}px)`, fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: CYAN, fontSize: 22, fontWeight: 860 }}>纯纯AI · 产品介绍</div>
        <div style={{ marginTop: 12, color: "#ffffff", fontSize: 58, fontWeight: 900, lineHeight: 1.08 }}>多类 AI，<br />一套接入</div>
      </div>
      <div style={{ position: "absolute", left: 86, top: 112, width: 480, zIndex: 10, opacity: conclusion, transform: `translateY(${(1 - conclusion) * 16}px)`, color: "#f4f8fb", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: VIOLET, fontSize: 20, fontWeight: 820 }}>SuperToken</div>
        <div style={{ marginTop: 8, fontSize: 46, fontWeight: 900 }}>一套接入，多类任务</div>
      </div>
      <CaptionLayer />
      <Audio src={staticFile("supertoken-pilot/pilot-narration.mp3")} startFrom={1} volume={2} />
    </AbsoluteFill>
  );
};
