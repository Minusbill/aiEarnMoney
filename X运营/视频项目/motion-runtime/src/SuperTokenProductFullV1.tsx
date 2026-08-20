import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-17-SuperToken-多模型产品介绍/production-docs/timeline.json";
import captionsSource from "../../2026-08-17-SuperToken-多模型产品介绍/production-docs/captions.json";
import { SuperTokenCoverHeroIntroV3 } from "./SuperTokenCoverHeroIntroV3";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#091311";
const GRAPHITE = "#17221f";
const MINT = "#8edabb";
const CYAN = "#57d9cf";
const CORAL = "#ef977d";
const LIME = "#c7e979";
const VIOLET = "#9c90df";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };

const captions = (captionsSource as { segments: Caption[] }).segments;
const frameAt = (seconds: number) => Math.round(seconds * FPS);
const frameCeil = (seconds: number) => Math.ceil(seconds * FPS);
const beats = timelineSource.beats;
const PRELUDE = frameAt(1.2);
// AAC muxing delays the rendered narration by about 42.7 ms; advance one 30 fps frame.
const AUDIO_SYNC_ADVANCE_FRAMES = 1;
const OPENING_END = frameAt(Number(beats[1].endSec));
const ECOSYSTEM_END = frameAt(Number(beats[2].endSec));
const COST_END = frameAt(Number(beats[3].endSec));
const WORKFLOW_END = frameAt(Number(beats[4].endSec));
const SCALE_END = frameAt(Number(beats[5].endSec));
export const SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES = frameCeil(Number(timelineSource.durationSec));

const p = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

const SceneBackground: React.FC<{ children?: React.ReactNode; tone?: "forest" | "teal" | "warm" }> = ({ children, tone = "forest" }) => {
  const backgrounds = {
    forest: "linear-gradient(132deg, #192521 0%, #0c1513 50%, #25342b 100%)",
    teal: "linear-gradient(135deg, #0e2425 0%, #071311 54%, #16332c 100%)",
    warm: "linear-gradient(135deg, #20221c 0%, #0f1613 56%, #2b2c22 100%)"
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: backgrounds[tone] }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.13, backgroundImage: "linear-gradient(rgba(224,246,235,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(224,246,235,.16) 1px, transparent 1px)", backgroundSize: "104px 104px" }} />
      <div style={{ position: "absolute", left: "-10%", right: "-10%", bottom: 0, height: "29%", borderTop: "1px solid rgba(159,225,196,.18)", background: "linear-gradient(180deg, rgba(255,255,255,0), rgba(0,0,0,.22))" }} />
      {children}
    </AbsoluteFill>
  );
};

const SectionKicker: React.FC<{ kicker: string; title: string; align?: "left" | "center" }> = ({ kicker, title, align = "left" }) => (
  <div style={{ position: "absolute", top: 70, left: align === "left" ? 84 : 0, right: align === "left" ? undefined : 0, color: "#f1f8f2", fontFamily: FONT, letterSpacing: 0, textAlign: align }}>
    <div style={{ color: MINT, fontSize: 20, fontWeight: 760, lineHeight: 1.2 }}>{kicker}</div>
    <div style={{ marginTop: 12, fontSize: 48, lineHeight: 1.08, fontWeight: 880 }}>{title}</div>
  </div>
);

const MasterCard: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  compact?: boolean;
}> = ({ x, y, scale = 1, rotate = 0, opacity = 1, compact = false }) => (
  <div style={{ position: "absolute", left: x, top: y, width: compact ? 292 : 420, height: compact ? 142 : 188, opacity, transform: `perspective(1400px) rotateY(${rotate}deg) rotateX(5deg) scale(${scale})`, transformOrigin: "center", fontFamily: FONT, letterSpacing: 0 }}>
    <div style={{ position: "absolute", inset: "16px -12px -20px 15px", background: "rgba(87,217,207,.32)", filter: "blur(22px)" }} />
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(157,233,205,.7)", background: "linear-gradient(140deg, #27433c, #0c1714 68%)", boxShadow: "0 24px 50px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,255,255,.05)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 8, background: "linear-gradient(#c8f0d4, #69cbae)" }} />
      <div style={{ position: "absolute", left: compact ? 28 : 34, top: compact ? 28 : 36, color: "#f5fff8", fontSize: compact ? 31 : 43, fontWeight: 900, lineHeight: 1 }}>SuperToken</div>
      <div style={{ position: "absolute", left: compact ? 29 : 35, bottom: compact ? 25 : 31, display: "flex", alignItems: "center", gap: 10, color: "#b9d7c8", fontSize: compact ? 17 : 21, fontWeight: 740 }}>
        <span style={{ width: compact ? 32 : 40, height: 2, background: MINT, boxShadow: "0 0 12px rgba(142,218,187,.7)" }} />
        同一入口
      </div>
    </div>
  </div>
);

const TaskTile: React.FC<{ label: string; color: string; y: number; index: number }> = ({ label, color, y, index }) => {
  const frame = useCurrentFrame();
  const enter = p(frame, 12 + index * 14, 42 + index * 14, Easing.out(Easing.cubic));
  const gather = p(frame, 224 + index * 5, 305 + index * 5, Easing.inOut(Easing.cubic));
  const leave = p(frame, 314, 346, Easing.in(Easing.cubic));
  const x = interpolate(gather, [0, 1], [126, 704]);
  const scale = interpolate(gather, [0, 1], [1, 0.45]);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 390, opacity: enter * (1 - leave), transform: `perspective(1400px) translateY(${(1 - enter) * 34}px) rotateY(${interpolate(gather, [0, 1], [-8 + index * 4, 0])}deg) scale(${scale})`, transformOrigin: "left center", fontFamily: FONT }}>
      <div style={{ position: "relative", minHeight: 96, display: "flex", alignItems: "center", padding: "0 25px", gap: 17, border: `1px solid ${color}`, borderRadius: 7, color: "#f6fff9", background: "linear-gradient(135deg, #263a35, #101a17)", boxShadow: "0 18px 40px rgba(0,0,0,.34)" }}>
        <span style={{ width: 13, height: 13, borderRadius: "50%", background: color, boxShadow: `0 0 18px ${color}` }} />
        <span style={{ fontSize: 34, fontWeight: 860 }}>{label}</span>
      </div>
    </div>
  );
};

const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const statement = p(frame, -6, 12, Easing.out(Easing.cubic));
  const masterEnter = p(frame, 294, 333, Easing.out(Easing.cubic));
  return (
    <SceneBackground tone="teal">
      <div style={{ position: "absolute", left: 78, top: 100, zIndex: 6, maxWidth: 465, color: "#effaf4", fontFamily: FONT, letterSpacing: 0, opacity: statement * (1 - p(frame, 298, 337, Easing.in(Easing.cubic))), transform: `translateY(${(1 - statement) * 24}px)` }}>
        <div style={{ color: MINT, fontSize: 20, fontWeight: 760 }}>从一件事开始</div>
        <div style={{ marginTop: 10, fontSize: 45, fontWeight: 880, lineHeight: 1.12 }}>不同任务，常常需要不同入口</div>
      </div>
      <TaskTile label="代码" color={CYAN} y={318} index={0} />
      <TaskTile label="图像" color={CORAL} y={488} index={1} />
      <TaskTile label="视频" color={LIME} y={658} index={2} />
      <MasterCard x={750} y={425} opacity={masterEnter} scale={0.84 + masterEnter * 0.16} rotate={interpolate(masterEnter, [0, 1], [-12, 0])} />
    </SceneBackground>
  );
};

const ModelFamilyCard: React.FC<{
  index: number;
  x: number;
  y: number;
  color: string;
  label: string;
  provider: string;
  asset: string;
}> = ({ index, x, y, color, label, provider, asset }) => {
  const frame = useCurrentFrame();
  const enter = p(frame, 22 + index * 7, 52 + index * 7, Easing.out(Easing.back(1.05)));
  const settle = p(frame, 100 + index * 4, 140 + index * 4, Easing.inOut(Easing.cubic));
  const leave = p(frame, 418, 456, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 220, height: 92, opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 30}px) rotate(${interpolate(settle, [0, 1], [index % 2 ? 4 : -4, 0])}deg) scale(${0.82 + enter * 0.18})`, transformOrigin: "center", fontFamily: FONT }}>
      <div style={{ position: "absolute", inset: "11px -7px -12px 10px", borderRadius: 8, background: `${color}22`, filter: "blur(18px)" }} />
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", gap: 16, padding: "0 18px", border: `1px solid ${color}99`, borderRadius: 8, background: "linear-gradient(135deg, rgba(39,61,53,.96), rgba(10,23,19,.96))", boxShadow: `0 16px 34px rgba(0,0,0,.34), inset 0 0 24px ${color}10` }}>
        <div style={{ width: 52, height: 52, flex: "0 0 52px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 7, background: "rgba(248,252,250,.95)", boxShadow: `0 0 18px ${color}26` }}>
          <Img src={staticFile(`supertoken-product-pilot-v5/${asset}`)} style={{ width: 36, height: 36, objectFit: "contain" }} />
        </div>
        <div style={{ minWidth: 0, color: "#f4fbf6" }}>
          <div style={{ fontSize: 25, lineHeight: 1, fontWeight: 880, whiteSpace: "nowrap" }}>{label}</div>
          {provider !== label && <div style={{ marginTop: 8, color: "#a9c6b8", fontSize: 15, lineHeight: 1, fontWeight: 720, whiteSpace: "nowrap" }}>{provider}</div>}
        </div>
      </div>
    </div>
  );
};

const MODEL_FIELD_NODES = [
  { x: 248, y: 258, color: CYAN, label: "GPT", provider: "OpenAI", asset: "market-openai.svg" },
  { x: 500, y: 210, color: CORAL, label: "Claude", provider: "Anthropic", asset: "market-claude.svg" },
  { x: 1200, y: 210, color: "#75bff0", label: "Gemini", provider: "Google", asset: "market-gemini.svg" },
  { x: 1480, y: 270, color: "#d7dce0", label: "Grok", provider: "xAI", asset: "market-grok.svg" },
  { x: 1480, y: 600, color: "#ef5688", label: "MiniMax", provider: "MiniMax", asset: "market-minimax.svg" },
  { x: 1190, y: 746, color: "#58c6ff", label: "即梦", provider: "即梦", asset: "market-jimeng.svg" },
  { x: 450, y: 746, color: LIME, label: "可灵", provider: "快手", asset: "market-kling.svg" }
] as const;

const EcosystemScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = p(frame, 0, 22, Easing.out(Easing.cubic));
  const leave = p(frame, 418, 456, Easing.in(Easing.cubic));
  const ring = p(frame, 54, 150, Easing.inOut(Easing.cubic));
  return (
    <SceneBackground tone="forest">
      <SectionKicker kicker="代表性模型" title="多模型，一处开始" align="center" />
      <div style={{ position: "absolute", left: 746, top: 400, width: 428, height: 236, opacity: enter * (1 - leave), transform: `perspective(1400px) rotateX(${interpolate(enter, [0, 1], [9, 0])}deg) scale(${0.84 + enter * 0.16})` }}>
        <div style={{ position: "absolute", left: -100, top: -100, width: 628, height: 428, borderRadius: "50%", border: "1px solid rgba(142,218,187,.22)", opacity: ring, transform: `rotate(${ring * 24}deg) scale(${0.85 + ring * 0.15})` }} />
        <div style={{ position: "absolute", inset: "14px -10px -22px 12px", background: "rgba(87,217,207,.25)", filter: "blur(25px)" }} />
        <div style={{ position: "relative", height: "100%", border: "1px solid rgba(142,218,187,.76)", borderRadius: 8, background: "linear-gradient(135deg, #315147, #122019)", boxShadow: "0 24px 56px rgba(0,0,0,.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
          <div style={{ color: "#f3fff7", fontSize: 49, fontWeight: 900 }}>SuperToken</div>
          <div style={{ marginTop: 16, color: "#bbdccb", fontSize: 23, fontWeight: 720 }}>一个入口</div>
        </div>
      </div>
      {MODEL_FIELD_NODES.map((node, index) => <ModelFamilyCard key={node.label} index={index} {...node} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", justifyContent: "center", gap: 22 }}>
        <ScaleFactBadge label="已服务" detail="多家企业" color={MINT} index={0} />
        <ScaleFactBadge label="已有" detail="上千名用户" color={CYAN} index={1} />
      </div>
    </SceneBackground>
  );
};

const ScaleFactBadge: React.FC<{ label: string; detail: string; color: string; index: number }> = ({ label, detail, color, index }) => {
  const frame = useCurrentFrame();
  const enter = p(frame, 96 + index * 18, 122 + index * 18, Easing.out(Easing.cubic));
  const leave = p(frame, 406, 446, Easing.in(Easing.cubic));
  return (
    <div style={{ width: 244, height: 66, opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 14}px)`, border: `1px solid ${color}99`, borderRadius: 7, background: "rgba(8,20,16,.82)", boxShadow: `0 12px 28px ${color}20`, color: "#effaf3", fontFamily: FONT, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ color, fontSize: 17, fontWeight: 780 }}>{label}</div>
      <div style={{ marginTop: 4, fontSize: 24, fontWeight: 900 }}>{detail}</div>
    </div>
  );
};

const CostCamera: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const settle = p(frame, 0, 100, Easing.inOut(Easing.cubic));
  camera.position.set(6.2 - settle * 0.9, 4.9 - settle * 0.36, 11.5 - settle * 1.15);
  camera.lookAt(0, 0.55, 0);
  return null;
};

const CostTaskBlock: React.FC<{ index: number; x: number; color: string }> = ({ index, x, color }) => {
  const frame = useCurrentFrame();
  const enter = p(frame, 16 + index * 26, 52 + index * 26, Easing.out(Easing.back(1.25)));
  const y = interpolate(enter, [0, 1], [2.8, 0.72]);
  return (
    <group position={[x, y, 0]} rotation={[0.04, interpolate(enter, [0, 1], [0.42 - index * 0.18, 0]), 0]}>
      <mesh castShadow><boxGeometry args={[1.62, 0.37, 0.88]} /><meshStandardMaterial color="#1a3834" metalness={0.74} roughness={0.18} emissive={color} emissiveIntensity={0.08 + enter * 0.16} /></mesh>
      <mesh position={[0, 0.198, 0]}><boxGeometry args={[1.36, 0.028, 0.7]} /><meshStandardMaterial color={color} metalness={0.42} roughness={0.18} emissive={color} emissiveIntensity={0.22} /></mesh>
      <pointLight color={color} intensity={1.25 * enter} distance={4.2} />
    </group>
  );
};

const CostScene: React.FC = () => {
  const frame = useCurrentFrame();
  const base = p(frame, 0, 34, Easing.out(Easing.cubic));
  const labels = p(frame, 92, 115, Easing.out(Easing.cubic));
  const conclusion = p(frame, 304, 330, Easing.out(Easing.cubic));
  const close = p(frame, 342, 363, Easing.in(Easing.cubic));
  const taskLabels = [
    { text: "快速回答", color: CYAN, left: 450 },
    { text: "深度开发", color: CORAL, left: 828 },
    { text: "视觉创作", color: LIME, left: 1206 }
  ];
  return (
    <SceneBackground tone="teal">
      <ThreeCanvas width={1920} height={1080} camera={{ position: [6.2, 4.9, 11.5], fov: 37, near: 0.1, far: 50 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} shadows style={{ position: "absolute", inset: 0 }}>
        <ambientLight intensity={0.76} color="#e0f5e7" />
        <hemisphereLight intensity={1.12} color="#d7f3e4" groundColor="#081511" />
        <directionalLight position={[-4, 7, 9]} intensity={2.2} color="#ffffff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
        <directionalLight position={[4.8, 3.2, 5]} intensity={1.05} color="#78ddc2" />
        <fog attach="fog" args={["#0b1815", 9, 22]} />
        <gridHelper args={[18, 18, "#356a58", "#19372e"]} position={[0, -0.02, 0]} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.055, 0]} receiveShadow><planeGeometry args={[18, 12]} /><meshStandardMaterial color="#0d211b" roughness={0.72} metalness={0.14} /></mesh>
        <group position={[0, interpolate(base, [0, 1], [-1.4, 0]), 0]}>
          <mesh castShadow receiveShadow><boxGeometry args={[7.6, 0.46, 2.44]} /><meshStandardMaterial color="#1a3932" metalness={0.75} roughness={0.2} /></mesh>
          <mesh position={[0, 0.245, 0]}><boxGeometry args={[7.12, 0.03, 2.08]} /><meshStandardMaterial color="#315d50" metalness={0.5} roughness={0.19} emissive="#315d50" emissiveIntensity={0.2} /></mesh>
        </group>
        <CostTaskBlock index={0} x={-2.38} color={CYAN} />
        <CostTaskBlock index={1} x={0} color={CORAL} />
        <CostTaskBlock index={2} x={2.38} color={LIME} />
        <CostCamera />
      </ThreeCanvas>
      <SectionKicker kicker="任务与选择" title="把能力放到合适的地方" />
      {taskLabels.map((item) => <div key={item.text} style={{ position: "absolute", left: item.left, top: 759, width: 262, color: item.color, opacity: labels * (1 - close), transform: `translateY(${(1 - labels) * 16}px)`, fontFamily: FONT, fontSize: 29, fontWeight: 850, textAlign: "center", textShadow: "0 2px 16px #07110e" }}>{item.text}</div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", opacity: conclusion * (1 - close), transform: `translateY(${(1 - conclusion) * 15}px)`, fontFamily: FONT }}><div style={{ padding: "15px 28px", border: "1px solid rgba(199,233,121,.72)", borderRadius: 7, color: "#efffdc", background: "rgba(12,27,20,.84)", fontSize: 38, fontWeight: 880 }}>成本更可控</div></div>
    </SceneBackground>
  );
};

const WorkflowCamera: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const push = p(frame, 0, 230, Easing.inOut(Easing.cubic));
  camera.position.set(4.75 - push * 0.42, 3.38 - push * 0.16, 7.85 - push * 0.82);
  camera.lookAt(0, 0.82, 0);
  return null;
};

const StructuralModule: React.FC<{ index: number; entry: number; merge: number }> = ({ index, entry, merge }) => {
  const positions = [
    [-1.04, 0.42, -0.32], [-0.38, 0.98, 0.14], [0.34, 0.44, -0.18],
    [-0.78, 1.54, 0.24], [0.03, 1.72, -0.1], [0.76, 1.2, 0.3]
  ];
  const [x, y, z] = positions[index];
  const local = p(useCurrentFrame(), 16 + index * 10, 48 + index * 10, Easing.out(Easing.back(1.08)));
  const color = index % 2 === 0 ? CYAN : "#8dd7ef";
  return (
    <group position={[x + (1 - local) * 1.35, y + (1 - local) * 1.6, z + (1 - local) * 0.7]} rotation={[0.04, (1 - local) * 0.7, 0.08 * (index - 2)]} scale={[entry * (1 - merge * 0.34) * 1.48, entry * (1 - merge * 0.34) * 1.48, entry * (1 - merge * 0.34) * 1.48]}>
      <mesh castShadow><boxGeometry args={[0.54, 0.38, 0.54]} /><meshStandardMaterial color="#1b5355" metalness={0.76} roughness={0.17} emissive={color} emissiveIntensity={0.18} /></mesh>
      <mesh position={[0, 0.202, 0]}><boxGeometry args={[0.4, 0.018, 0.4]} /><meshStandardMaterial color={color} metalness={0.38} roughness={0.13} emissive={color} emissiveIntensity={0.46} /></mesh>
    </group>
  );
};

const StoryboardFrame: React.FC<{ index: number; entry: number; merge: number }> = ({ index, entry, merge }) => {
  const frame = useCurrentFrame();
  const local = p(frame, 84 + index * 15, 120 + index * 15, Easing.out(Easing.cubic));
  const x = (index - 1) * 0.78;
  const color = [CORAL, VIOLET, LIME][index];
  const y = 1.02 + (1 - local) * 1.05;
  const fold = interpolate(local, [0, 1], [index === 1 ? 0 : (index === 0 ? -0.74 : 0.74), 0]);
  const fade = entry * (1 - merge * 0.34);
  return (
    <group position={[x, y, -0.06 + index * 0.16]} rotation={[0.02, fold, 0.05 * (index - 1)]} scale={[fade * 1.44, fade * 1.44, fade * 1.44]}>
      <mesh castShadow><boxGeometry args={[0.62, 1.18, 0.09]} /><meshStandardMaterial color="#4d3c54" metalness={0.67} roughness={0.19} emissive={color} emissiveIntensity={0.16} /></mesh>
      <mesh position={[0, 0, 0.053]}><boxGeometry args={[0.46, 0.93, 0.012]} /><meshStandardMaterial color={color} metalness={0.18} roughness={0.14} emissive={color} emissiveIntensity={0.39} /></mesh>
    </group>
  );
};

const WorkflowStage: React.FC = () => {
  const frame = useCurrentFrame();
  const development = p(frame, 10, 80, Easing.inOut(Easing.cubic));
  const creation = p(frame, 64, 148, Easing.inOut(Easing.cubic));
  const merge = p(frame, 196, 258, Easing.inOut(Easing.cubic));
  const core = p(frame, 220, 270, Easing.out(Easing.cubic));
  const developerX = interpolate(merge, [0, 1], [-2.7, -0.22]);
  const creatorX = interpolate(merge, [0, 1], [2.7, 0.22]);
  return (
    <ThreeCanvas width={1920} height={1080} camera={{ position: [4.75, 3.38, 7.85], fov: 31, near: 0.1, far: 40 }} gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }} shadows style={{ position: "absolute", inset: 0 }}>
      <ambientLight intensity={0.92} color="#e7f2ed" />
      <hemisphereLight intensity={1.28} color="#e6f7f0" groundColor="#0e201a" />
      <directionalLight position={[-5, 7, 9]} intensity={2.65} color="#ffffff" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
      <pointLight position={[-3.5, 2.8, 2]} intensity={6.5} color={CYAN} distance={8} />
      <pointLight position={[3.8, 2.2, 2.5]} intensity={6.2} color={CORAL} distance={8} />
      <fog attach="fog" args={["#14211d", 13, 28]} />
      <gridHelper args={[18, 18, "#355d54", "#173027"]} position={[0, -0.02, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow><planeGeometry args={[18, 12]} /><meshStandardMaterial color="#152920" roughness={0.72} metalness={0.18} /></mesh>
      <group position={[developerX, 0, 0]}>
        {Array.from({ length: 6 }, (_, index) => <StructuralModule key={index} index={index} entry={development} merge={merge} />)}
        <mesh position={[0, 0.11, 0]} receiveShadow><boxGeometry args={[3.05, 0.16, 2.05]} /><meshStandardMaterial color="#163b39" metalness={0.75} roughness={0.24} /></mesh>
      </group>
      <group position={[creatorX, 0, -0.02]}>
        {Array.from({ length: 3 }, (_, index) => <StoryboardFrame key={index} index={index} entry={creation} merge={merge} />)}
        <mesh position={[0, 0.11, 0]} receiveShadow><boxGeometry args={[3.05, 0.16, 2.05]} /><meshStandardMaterial color="#39312f" metalness={0.75} roughness={0.24} /></mesh>
      </group>
      <group position={[0, 0.75, 0.75]} scale={[core, core, core]} rotation={[0, core * Math.PI * 1.2, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.58, 0.58, 0.2, 32]} /><meshStandardMaterial color="#163b35" metalness={0.92} roughness={0.16} emissive={MINT} emissiveIntensity={0.25} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.78, 0.035, 10, 40]} /><meshStandardMaterial color={MINT} emissive={MINT} emissiveIntensity={0.75} /></mesh>
        <pointLight intensity={2.8} color={MINT} distance={4.6} />
      </group>
      <WorkflowCamera />
    </ThreeCanvas>
  );
};

const WorkflowScene: React.FC = () => {
  const frame = useCurrentFrame();
  const developLabel = p(frame, 40, 70, Easing.out(Easing.cubic));
  const createLabel = p(frame, 98, 130, Easing.out(Easing.cubic));
  const merge = p(frame, 196, 258, Easing.inOut(Easing.cubic));
  const close = p(frame, 261, 285, Easing.in(Easing.cubic));
  return (
    <SceneBackground tone="warm">
      <WorkflowStage />
      <SectionKicker kicker="不同工作方式" title="从开发，到图像与视频" align="center" />
      <div style={{ position: "absolute", left: 205, top: 208, width: 318, opacity: developLabel * (1 - merge), transform: `translateY(${(1 - developLabel) * 16}px)`, fontFamily: FONT, color: "#edfbf7" }}><div style={{ color: CYAN, fontSize: 23, fontWeight: 800 }}>开发</div><div style={{ marginTop: 9, fontSize: 32, lineHeight: 1.12, fontWeight: 860 }}>结构逐步落成</div></div>
      <div style={{ position: "absolute", right: 190, top: 208, width: 356, opacity: createLabel * (1 - merge), transform: `translateY(${(1 - createLabel) * 16}px)`, fontFamily: FONT, color: "#fff5ef", textAlign: "right" }}><div style={{ color: CORAL, fontSize: 23, fontWeight: 800 }}>创作</div><div style={{ marginTop: 9, fontSize: 32, lineHeight: 1.12, fontWeight: 860 }}>画面连成镜头</div></div>
      <MasterCard x={676} y={424} scale={1.16 + merge * 0.08} rotate={0} opacity={merge * (1 - close)} compact />
    </SceneBackground>
  );
};

const Gate: React.FC<{ index: number; label: string; accent: string; detail: string[] }> = ({ index, label, accent, detail }) => {
  const frame = useCurrentFrame();
  const enterStart = 8 + index * 102;
  const enter = p(frame, enterStart, enterStart + 28, Easing.out(Easing.cubic));
  const open = p(frame, enterStart + 38, enterStart + 73, Easing.inOut(Easing.cubic));
  const detailEnter = p(frame, enterStart + 66, enterStart + 86, Easing.out(Easing.cubic));
  const left = 248 + index * 470;
  return (
    <div style={{ position: "absolute", left, top: 278, width: 350, height: 430, opacity: enter, transform: `translateY(${(1 - enter) * 36}px) perspective(1500px) rotateY(${(index - 1) * -7}deg)` }}>
      <div style={{ position: "absolute", inset: 0, border: `2px solid ${accent}`, borderRadius: 8, boxShadow: `0 0 34px ${accent}33, inset 0 0 22px ${accent}18`, background: "rgba(11,22,18,.64)" }} />
      <div style={{ position: "absolute", left: 21, right: 21, top: 27, color: accent, fontFamily: FONT, fontSize: 37, fontWeight: 880, textAlign: "center" }}>{label}</div>
      <div style={{ position: "absolute", left: 22, top: 100, width: 150, height: 276, overflow: "hidden", transformOrigin: "left center", transform: `perspective(900px) rotateY(${-open * 94}deg)`, background: "linear-gradient(90deg, #263d34, #15231e)", border: `1px solid ${accent}` }} />
      <div style={{ position: "absolute", right: 22, top: 100, width: 150, height: 276, overflow: "hidden", transformOrigin: "right center", transform: `perspective(900px) rotateY(${open * 94}deg)`, background: "linear-gradient(90deg, #15231e, #263d34)", border: `1px solid ${accent}` }} />
      <div style={{ position: "absolute", left: 28, right: 28, bottom: 28, display: "flex", justifyContent: "center", gap: 8, opacity: detailEnter, transform: `translateY(${(1 - detailEnter) * 12}px)`, fontFamily: FONT }}>
        {detail.map((item) => <span key={item} style={{ padding: "6px 10px", border: `1px solid ${accent}88`, borderRadius: 5, color: "#effbf3", background: "rgba(7,15,12,.68)", fontSize: 16, fontWeight: 720 }}>{item}</span>)}
      </div>
    </div>
  );
};

const ScaleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const carrier = p(frame, 0, 316, Easing.inOut(Easing.cubic));
  const close = p(frame, 370, 411, Easing.in(Easing.cubic));
  const cardX = interpolate(carrier, [0, 0.27, 0.6, 1], [118, 518, 1000, 1416]);
  return (
    <SceneBackground tone="forest">
      <SectionKicker kicker="规模可以继续扩展" title="从个人，到团队与企业" align="center" />
      <Gate index={0} label="个人" accent={CYAN} detail={["先跑通"]} />
      <Gate index={1} label="团队" accent={MINT} detail={["权限", "额度", "费用"]} />
      <Gate index={2} label="企业" accent={LIME} detail={["高并发", "私有化", "专属线路"]} />
      <MasterCard x={cardX} y={724} scale={0.53} rotate={0} compact opacity={1 - close} />
    </SceneBackground>
  );
};

const ClosingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = p(frame, -8, 24, Easing.out(Easing.cubic));
  const focusEnter = p(frame, 18, 54, Easing.out(Easing.cubic));
  const focusSettle = p(frame, 54, 88, Easing.inOut(Easing.cubic));
  const siteEnter = p(frame, 70, 104, Easing.out(Easing.cubic));
  const siteSweep = p(frame, 112, 174, Easing.inOut(Easing.cubic));
  const siteFlare = Math.sin(Math.PI * siteSweep);
  const siteEdge = p(frame, 88, 128, Easing.out(Easing.cubic));
  return (
    <SceneBackground tone="teal">
      <div style={{ position: "absolute", left: 0, right: 0, top: 146, textAlign: "center", opacity: enter, transform: `translateY(${(1 - enter) * 20}px)`, color: "#f5fff7", fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 94, lineHeight: 0.96, letterSpacing: 0, textShadow: "0 14px 34px rgba(74,220,180,.18)" }}>SuperToken</div>
      <div style={{ position: "absolute", left: "33%", right: "33%", top: 267, height: 3, opacity: enter, background: "linear-gradient(90deg, rgba(142,218,187,0), #8edabb, rgba(142,218,187,0))", boxShadow: "0 0 18px rgba(142,218,187,.7)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 314, textAlign: "center", color: "#bfdbc8", fontFamily: FONT, fontSize: 28, fontWeight: 760, opacity: enter }}>多模型，一处开始</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 412, height: 112, display: "flex", alignItems: "center", justifyContent: "center", opacity: focusEnter * (1 - siteEnter * 0.72), transform: `scale(${0.82 + focusEnter * 0.2 - focusSettle * 0.02})` }}>
        <div style={{ position: "absolute", width: 98, height: 98, borderRadius: "50%", border: "1px solid rgba(142,218,187,.62)", boxShadow: "0 0 36px rgba(142,218,187,.2), inset 0 0 26px rgba(87,217,207,.12)", transform: `rotate(${focusSettle * 22}deg)` }} />
        <div style={{ position: "absolute", width: 14, height: 14, borderRadius: "50%", background: MINT, boxShadow: "0 0 25px rgba(142,218,187,.9)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 505, display: "flex", flexDirection: "column", alignItems: "center", opacity: siteEnter, transform: `translateY(${(1 - siteEnter) * 12}px) scale(${0.92 + siteEnter * 0.08})`, fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, color: MINT, fontSize: 19, fontWeight: 780 }}>
          <span style={{ width: 38 * siteEdge, height: 2, background: "linear-gradient(90deg, transparent, #8edabb)", boxShadow: "0 0 12px rgba(142,218,187,.7)" }} />
          访问官网
          <span style={{ width: 38 * siteEdge, height: 2, background: "linear-gradient(90deg, #8edabb, transparent)", boxShadow: "0 0 12px rgba(142,218,187,.7)" }} />
        </div>
        <div style={{ position: "relative", marginTop: 10, minWidth: 420, overflow: "hidden", padding: "14px 28px 15px", border: "1px solid rgba(142,218,187,.76)", borderRadius: 7, background: "rgba(7,20,16,.95)", boxShadow: `0 14px 34px rgba(0,0,0,.28), 0 0 ${24 + siteFlare * 26}px rgba(142,218,187,${0.16 + siteFlare * 0.24})`, color: "#f2fff7", fontFamily: "Arial, sans-serif", fontSize: 56, lineHeight: 1, fontWeight: 820, textAlign: "center", textShadow: `0 0 ${siteFlare * 16}px rgba(202,255,230,.7)` }}>
          <div style={{ position: "absolute", top: -30, bottom: -30, left: `${interpolate(siteSweep, [0, 1], [-32, 116])}%`, width: 128, opacity: siteFlare, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(225,255,241,.38), transparent)" }} />
          <span style={{ position: "relative" }}>supertoken.cc</span>
        </div>
      </div>
    </SceneBackground>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const local = frame - frameAt(caption.startSec);
  const duration = frameAt(caption.endSec - caption.startSec);
  const enter = p(local, 0, 5, Easing.out(Easing.cubic));
  const leave = interpolate(local, [Math.max(duration - 5, 0), duration], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const opacity = Math.min(enter, leave);
  const text = formatCaptionForDisplay(caption.text);
  if (text === "SuperToken") return null;
  const fontSize = text.length > 20 ? 48 : 56;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 52, zIndex: 100, display: "flex", justifyContent: "center", opacity, transform: `translateY(${(1 - opacity) * 15}px)`, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1610, padding: "17px 31px 18px", border: "1px solid rgba(232,248,239,.22)", borderRadius: 7, background: "rgba(5,13,10,.86)", color: "#f8fdfa", boxShadow: "0 15px 35px rgba(0,0,0,.32)", fontFamily: FONT, fontSize, fontWeight: 800, lineHeight: 1.15, letterSpacing: 0, textAlign: "center", whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

export const SuperTokenProductFullV1: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden", background: INK }}>
    <Sequence durationInFrames={PRELUDE}><SuperTokenCoverHeroIntroV3 /></Sequence>
    <Sequence from={PRELUDE} durationInFrames={OPENING_END - PRELUDE}><OpeningScene /></Sequence>
    <Sequence from={OPENING_END} durationInFrames={ECOSYSTEM_END - OPENING_END}><EcosystemScene /></Sequence>
    <Sequence from={ECOSYSTEM_END} durationInFrames={COST_END - ECOSYSTEM_END}><CostScene /></Sequence>
    <Sequence from={COST_END} durationInFrames={WORKFLOW_END - COST_END}><WorkflowScene /></Sequence>
    <Sequence from={WORKFLOW_END} durationInFrames={SCALE_END - WORKFLOW_END}><ScaleScene /></Sequence>
    <Sequence from={SCALE_END} durationInFrames={SUPERTOKEN_PRODUCT_FULL_V1_DURATION_FRAMES - SCALE_END}><ClosingScene /></Sequence>
    <CaptionLayer />
    <Sequence from={PRELUDE - AUDIO_SYNC_ADVANCE_FRAMES}><Audio src={staticFile("supertoken-product-full-v1/narration.mp3")} volume={2.2} /></Sequence>
  </AbsoluteFill>
);
