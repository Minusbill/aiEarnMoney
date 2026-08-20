import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  Video
} from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot/timeline-v29.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#0b1422";
const PAPER = "#f5f2ea";
const INK = "#111713";
const LIME = "#b8ef31";
const CORAL = "#ef4b31";
const TEAL = "#2c908d";
const GOLD = "#dda92f";

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
};

const BEATS = timelineSource.beats as Beat[];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const startFrame = (beat: Beat) => Math.round(beat.startSec * FPS);
const endFrame = (beat: Beat) => Math.ceil(beat.endSec * FPS);
const inBeat = (frame: number, beat: Beat) => frame >= startFrame(beat) && frame < endFrame(beat);

function progress(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
}

const SourcePill: React.FC<{ children: React.ReactNode; side?: "left" | "right" }> = ({ children, side = "right" }) => (
  <div
    style={{
      position: "absolute",
      left: side === "left" ? 48 : undefined,
      right: side === "right" ? 48 : undefined,
      top: 42,
      zIndex: 30,
      color: "#f7f8fa",
      background: "rgba(7,10,15,.84)",
      border: "1px solid rgba(255,255,255,.20)",
      borderRadius: 7,
      padding: "10px 16px 11px",
      boxShadow: "0 12px 34px rgba(0,0,0,.25)",
      fontFamily: FONT,
      fontSize: 22,
      fontWeight: 650,
      whiteSpace: "nowrap",
      letterSpacing: 0
    }}
  >
    {children}
  </div>
);

const H1Stage: React.FC<{ scale?: number; dim?: number; readingPlate?: boolean }> = ({ scale = 1, dim = 0, readingPlate = false }) => (
  <AbsoluteFill style={{ overflow: "hidden", background: "#7a1d0f" }}>
    <Img
      src={staticFile("unitree-deep-dive-pilot/h1-spring-gala.jpg")}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        transform: `scale(${scale})`,
        transformOrigin: "50% 50%"
      }}
    />
    <div style={{ position: "absolute", inset: 0, background: `rgba(5,9,14,${dim})` }} />
    {readingPlate ? (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(5,9,14,0) 0%, rgba(5,9,14,.08) 28%, rgba(5,9,14,.30) 40%, rgba(5,9,14,.86) 57%, rgba(5,9,14,.97) 100%)"
        }}
      />
    ) : null}
  </AbsoluteFill>
);

const OpeningScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[0];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const curtain = progress(local, 9, 20, Easing.inOut(Easing.cubic));
  const h1Scale = interpolate(local, [20, 24], [1.018, 1], clamp);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage scale={h1Scale} readingPlate />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${curtain * 100}% 0)`, background: PAPER }}>
        <Img src={staticFile("unitree-deep-dive-pilot/cover.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {curtain > 0 && curtain < 1 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: curtain * 1080 - 5,
            height: 10,
            background: LIME,
            boxShadow: "0 0 26px rgba(184,239,49,.5)"
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const EvidenceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[1];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const layout = progress(local, 3, 20, Easing.out(Easing.cubic));
  const copy = progress(local, 16, 34, Easing.out(Easing.cubic));
  const underline = progress(local, 30, 61, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage dim={0.25} readingPlate />
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: 1056,
          background: PAPER,
          transform: `translateX(${(layout - 1) * 1056}px)`,
          boxShadow: "34px 0 72px rgba(0,0,0,.32)",
          zIndex: 4
        }}
      >
        <div style={{ position: "absolute", left: 86, top: 104, color: CORAL, fontFamily: FONT, fontSize: 25, fontWeight: 820, letterSpacing: 0 }}>招股意向书披露</div>
        <div style={{ position: "absolute", left: 86, top: 156, width: 682, height: 3, background: CORAL }} />
        <div style={{ position: "absolute", left: 86, top: 242, width: 800, color: INK, fontFamily: FONT, fontSize: 78, fontWeight: 900, lineHeight: 1.1, letterSpacing: 0, opacity: copy, transform: `translateY(${(1 - copy) * 18}px)` }}>
          品牌知名度与关注度
          <br />
          持续提升
        </div>
        <div style={{ position: "absolute", left: 88, top: 456, width: 630 * underline, height: 10, background: LIME }} />
        <div style={{ position: "absolute", left: 88, top: 552, width: 750, color: "#4f5a56", fontFamily: FONT, fontSize: 31, fontWeight: 650, lineHeight: 1.44, letterSpacing: 0, opacity: copy }}>
          2025 年初春晚演出后，<br />
          公司在全国范围内的品牌关注提升。
        </div>
        <div style={{ position: "absolute", left: 88, bottom: 184, color: "#55615c", fontFamily: FONT, fontSize: 23, fontWeight: 680, letterSpacing: 0 }}>来源：宇树招股意向书 / Unitree H1 官方回顾</div>
      </div>
      <div style={{ position: "absolute", left: 1056, right: 0, top: 0, bottom: 0, overflow: "hidden", zIndex: 3, opacity: layout, transform: `translateX(${(1 - layout) * 120}px)` }}>
        <Img src={staticFile("unitree-deep-dive-pilot/h1-spring-gala.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "6% 50%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(9,17,28,.15) 0%, rgba(9,17,28,0) 45%, rgba(9,17,28,.20) 100%)" }} />
        <div style={{ position: "absolute", left: 36, bottom: 177, color: "#ffffff", background: "rgba(7,10,15,.88)", border: "1px solid rgba(255,255,255,.24)", boxShadow: "0 12px 28px rgba(0,0,0,.30)", padding: "13px 18px 14px", fontFamily: FONT, fontSize: 24, fontWeight: 760, whiteSpace: "nowrap", letterSpacing: 0 }}>Unitree H1 · 春晚官方回顾</div>
      </div>
    </AbsoluteFill>
  );
};

const LabelCard: React.FC<{ scale: number; opacity: number; glow?: number }> = ({ scale, opacity, glow = 0 }) => (
  <div
    data-shared-object="performance-label"
    style={{
      position: "absolute",
      left: 170,
      top: 278,
      width: 650,
      height: 286,
      background: "rgba(246,242,233,.97)",
      border: `4px solid ${CORAL}`,
      boxShadow: `0 24px 60px rgba(0,0,0,.35), 0 0 ${42 + glow * 110}px rgba(255,207,58,${0.10 + glow * 0.43})`,
      transform: `scale(${scale})`,
      transformOrigin: "50% 50%",
      opacity,
      color: INK,
      fontFamily: FONT,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 8
    }}
  >
    <div style={{ position: "absolute", top: -38, left: 0, color: "#ffffff", background: CORAL, padding: "9px 18px 10px", fontSize: 22, fontWeight: 780 }}>编辑观察</div>
    <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1, letterSpacing: 0 }}>会跳舞</div>
    <div style={{ marginTop: 26, width: 432, height: 8, background: CORAL }} />
  </div>
);

const QuestionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[2];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const label = spring({ fps: FPS, frame: Math.max(0, local - 8), config: { damping: 19, stiffness: 175, mass: 0.75 } });
  const question = progress(local, 22, 39, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage dim={0.43} readingPlate />
      <SourcePill>画面：H1 官方回顾 · 标签：纯纯AI编辑观察</SourcePill>
      <div style={{ transform: `translateX(${(1 - label) * -42}px)` }}><LabelCard scale={0.95 + label * 0.05} opacity={label} /></div>
      <div
        style={{
          position: "absolute",
          left: 890,
          top: 310,
          color: "#ffffff",
          fontFamily: FONT,
          fontSize: 108,
          fontWeight: 900,
          lineHeight: 1.04,
          opacity: question,
          transform: `translateX(${(1 - question) * 30}px)`,
          letterSpacing: 0
        }}
      >
        真的只有这一面？
      </div>
    </AbsoluteFill>
  );
};

const DanceDominatesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[3];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const focus = progress(local, 10, 38, Easing.inOut(Easing.cubic));
  const word = progress(local, 24, 48, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage dim={0.31 + focus * 0.22} readingPlate />
      <SourcePill>H1 官方回顾 · 焦点关系为纯纯AI编辑解释</SourcePill>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 33% 42%, rgba(255,207,58,${0.10 + focus * 0.25}) 0%, rgba(255,207,58,0) 32%)` }} />
      <LabelCard scale={1 + focus * 0.13} opacity={1} glow={focus} />
      <div
        style={{
          position: "absolute",
          left: 910,
          top: 328,
          color: "#ffffff",
          fontFamily: FONT,
          fontSize: 74,
          fontWeight: 830,
          opacity: word,
          transform: `translateY(${(1 - word) * 18}px)`,
          letterSpacing: 0
        }}
      >
        最醒目的画面
        <div style={{ marginTop: 22, width: 440 * word, height: 8, background: LIME }} />
      </div>
    </AbsoluteFill>
  );
};

const LabelBrightScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[4];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const bright = progress(local, 5, 20, Easing.out(Easing.cubic));
  const settle = progress(local, 30, 43, Easing.inOut(Easing.cubic));
  const glow = bright * (1 - settle * 0.22);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage dim={0.54} readingPlate />
      <SourcePill>“标签太亮”为纯纯AI编辑隐喻</SourcePill>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 33% 42%, rgba(255,222,88,${0.10 + glow * 0.28}) 0%, rgba(255,222,88,0) 36%)` }} />
      <LabelCard scale={1.13 + bright * 0.04} opacity={1} glow={glow} />
      <div style={{ position: "absolute", left: 912, top: 359, width: 600, color: "#d9e1eb", fontFamily: FONT, fontSize: 43, fontWeight: 700, lineHeight: 1.36, letterSpacing: 0 }}>
        一个标签很亮，
        <br />
        其他问题就更难被看见。
      </div>
    </AbsoluteFill>
  );
};

const CompanyObscuredScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[5];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const question = progress(local, 7, 25, Easing.out(Easing.cubic));
  const veil = progress(local, 25, 47, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <H1Stage dim={0.55} readingPlate />
      <SourcePill>画面：H1 官方回顾 · 遮住关系为编辑解释</SourcePill>
      <div
        style={{
          position: "absolute",
          left: 875,
          top: 310,
          color: "#ffffff",
          fontFamily: FONT,
          fontSize: 90,
          fontWeight: 860,
          lineHeight: 1.11,
          opacity: question,
          transform: `translateX(${(1 - question) * 26}px)`,
          letterSpacing: 0
        }}
      >
        宇树到底
        <br />
        是什么公司？
      </div>
      <div style={{ position: "absolute", left: 146, top: 252, width: 760, height: 350, borderRadius: 28, background: `rgba(255,220,86,${0.12 + veil * 0.34})`, filter: `blur(${14 + veil * 18}px)` }} />
      <LabelCard scale={1.17} opacity={1} glow={0.85} />
      <div style={{ position: "absolute", left: 916, top: 572, width: 480 * veil, height: 7, background: LIME }} />
    </AbsoluteFill>
  );
};

const PauseIcon: React.FC<{ opacity: number; scale: number }> = ({ opacity, scale }) => (
  <div
    style={{
      width: 174,
      height: 174,
      borderRadius: 87,
      background: LIME,
      boxShadow: "0 20px 48px rgba(184,239,49,.32)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 22,
      opacity,
      transform: `scale(${scale})`
    }}
  >
    <div style={{ width: 25, height: 76, borderRadius: 4, background: NAVY }} />
    <div style={{ width: 25, height: 76, borderRadius: 4, background: NAVY }} />
  </div>
);

const PauseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[6];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const hit = spring({ fps: FPS, frame: Math.max(0, local - 3), config: { damping: 14, stiffness: 210, mass: 0.58 } });
  const collapse = progress(local, 20, 43, Easing.inOut(Easing.cubic));
  const nodeLeft = interpolate(collapse, [0, 1], [170, 78]);
  const nodeTop = interpolate(collapse, [0, 1], [278, 369]);
  const nodeWidth = interpolate(collapse, [0, 1], [650, 440]);
  const nodeHeight = interpolate(collapse, [0, 1], [286, 178]);
  const pauseOpacity = 1 - progress(local, 25, 43, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, #0b1422 0%, #142238 100%)" }} />
      <div
        data-shared-object="performance-label"
        style={{
          position: "absolute",
          left: nodeLeft,
          top: nodeTop,
          width: nodeWidth,
          height: nodeHeight,
          overflow: "hidden",
          border: `4px solid ${CORAL}`,
          background: "#f6f2e9",
          color: INK,
          boxShadow: "0 24px 60px rgba(0,0,0,.32)",
          fontFamily: FONT,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <Img src={staticFile("unitree-deep-dive-pilot/h1-spring-gala.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: collapse }} />
        <div style={{ position: "absolute", inset: 0, background: `rgba(7,10,15,${0.44 * collapse})` }} />
        {collapse < 0.5 ? (
          <div style={{ position: "relative", color: INK, fontSize: interpolate(collapse, [0, 1], [84, 31]), fontWeight: 900, lineHeight: 1, letterSpacing: 0 }}>会跳舞</div>
        ) : (
          <div style={{ position: "absolute", left: 20, bottom: 18, color: "#ffffff", fontSize: 31, fontWeight: 850, lineHeight: 1, letterSpacing: 0, whiteSpace: "nowrap" }}>H1 · 春晚表演节点</div>
        )}
      </div>
      <div style={{ position: "absolute", left: 900, top: 244 }}><PauseIcon opacity={pauseOpacity} scale={0.72 + hit * 0.28} /></div>
      <div style={{ position: "absolute", left: 1152, top: 286, color: "#ffffff", fontFamily: FONT, fontSize: 72, fontWeight: 870, opacity: hit * pauseOpacity, transform: `translateX(${(1 - hit) * 25}px)`, letterSpacing: 0 }}>
        先暂停这个标签
      </div>
    </AbsoluteFill>
  );
};

const ProductNode: React.FC<{ x: number; color: string; delay: number; label: string; sublabel: string; image: string; imageFit?: "cover" | "contain" }> = ({ x, color, delay, label, sublabel, image, imageFit = "cover" }) => {
  const frame = useCurrentFrame();
  const beat = BEATS[7];
  const local = frame - startFrame(beat);
  const branch = progress(local, delay, delay + 11, Easing.out(Easing.cubic));
  const settle = progress(local, delay + 4, delay + 19, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 518, top: 457, width: Math.max(0, x - 723) * branch, height: 7, background: color, zIndex: 1 }} />
      <div style={{ position: "absolute", left: x - 205, top: 255, width: 410, height: 360, border: `3px solid ${color}`, background: "#152239", overflow: "hidden", opacity: settle, transform: `translateY(${(1 - settle) * 24}px) scale(${0.97 + settle * 0.03})`, boxShadow: "0 24px 56px rgba(0,0,0,.30)", zIndex: 3 }}>
        <Img src={staticFile(image)} style={{ width: "100%", height: 235, objectFit: imageFit, objectPosition: "center", background: imageFit === "contain" ? "#e7edf6" : "#101a2c" }} />
        <div style={{ padding: "18px 21px", color: "#ffffff", fontFamily: FONT }}>
          <div style={{ fontSize: 36, fontWeight: 850, whiteSpace: "nowrap", letterSpacing: 0 }}>{label}</div>
          <div style={{ marginTop: 7, color: "#aeb8c8", fontSize: 22, fontWeight: 600, whiteSpace: "nowrap", letterSpacing: 0 }}>{sublabel}</div>
        </div>
      </div>
    </>
  );
};

const ProductChainScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[7];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const b2Source = progress(local, 8, 20, Easing.out(Easing.cubic));
  const g1Source = progress(local, 16, 28, Easing.out(Easing.cubic));
  const im6014Source = progress(local, 24, 36, Easing.out(Easing.cubic));
  const sourceStyle = (left: number, opacity: number): React.CSSProperties => ({ position: "absolute", left, top: 822, color: "#aeb8c8", fontFamily: FONT, fontSize: 21, fontWeight: 600, whiteSpace: "nowrap", opacity });
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, #0b1422 0%, #142238 100%)" }} />
      <div style={{ position: "absolute", left: 80, top: 66, color: "#ffffff", fontFamily: FONT, fontSize: 58, fontWeight: 870, letterSpacing: 0 }}>从舞台印象，看见真实产品</div>
      <div style={{ position: "absolute", left: 82, top: 142, width: 250, height: 8, background: LIME }} />
      <div data-shared-object="capability-chain" style={{ position: "absolute", left: 78, top: 369, width: 440, height: 178, overflow: "hidden", border: `3px solid ${CORAL}`, background: "#191f2b", zIndex: 3 }}>
        <Img src={staticFile("unitree-deep-dive-pilot/h1-spring-gala.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "rgba(7,10,15,.46)" }} />
        <div style={{ position: "absolute", left: 20, bottom: 18, color: "#ffffff", fontFamily: FONT, fontSize: 31, fontWeight: 850, whiteSpace: "nowrap" }}>H1 · 春晚表演节点</div>
      </div>
      <ProductNode x={780} color={TEAL} delay={4} label="B2 · 四足机器人" sublabel="Unitree 官网公开产品" image="unitree-deep-dive-pilot/b2.jpg" />
      <ProductNode x={1240} color={CORAL} delay={10} label="G1 · 人形机器人" sublabel="Unitree 官网公开产品" image="unitree-deep-dive-pilot/g1.png" />
      <ProductNode x={1675} color={GOLD} delay={16} label="IM6014 · 关节电机" sublabel="Unitree 官网 Components" image="unitree-deep-dive-pilot/im6014.png" imageFit="contain" />
      <div style={sourceStyle(80, 1)}>H1：unitree.com/news/31</div>
      <div style={sourceStyle(575, b2Source)}>B2：unitree.com/b2</div>
      <div style={sourceStyle(1035, g1Source)}>G1：unitree.com/g1</div>
      <div style={sourceStyle(1470, im6014Source)}>IM6014：unitree.com/IM6014</div>
    </AbsoluteFill>
  );
};

const OfficialMotionSource: React.FC<{
  source: string;
  timelineStartFrame: number;
  sourceStartFrame: number;
  activeFrames: number;
  freezeFrame?: number;
  scale: number;
  clipPath?: string;
  opacity?: number;
  zIndex?: number;
}> = ({ source, timelineStartFrame, sourceStartFrame, activeFrames, freezeFrame, scale, clipPath, opacity = 1, zIndex = 1 }) => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      transform: `scale(${scale})`,
      transformOrigin: "50% 50%",
      clipPath,
      opacity,
      zIndex
    }}
  >
    <Sequence from={timelineStartFrame} durationInFrames={activeFrames}>
      <Video startFrom={sourceStartFrame} src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Sequence>
    {freezeFrame === undefined ? null : (
      <Sequence from={timelineStartFrame + activeFrames}>
        <Freeze frame={freezeFrame}>
          <Video src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </Freeze>
      </Sequence>
    )}
  </AbsoluteFill>
);

const OfficialMotionLabel: React.FC<{
  model: string;
  detail: string;
  accent: string;
  visible: number;
}> = ({ model, detail, accent, visible }) => (
  <div
    style={{
      position: "absolute",
      left: 48,
      top: 42,
      zIndex: 24,
      display: "flex",
      alignItems: "baseline",
      gap: 16,
      padding: "13px 48px 15px 18px",
      background: "linear-gradient(90deg, rgba(3,9,15,.9) 0%, rgba(3,9,15,.70) 72%, rgba(3,9,15,0) 100%)",
      color: "#f7fafc",
      fontFamily: FONT,
      opacity: visible,
      transform: `translateY(${(1 - visible) * -16}px)`,
      letterSpacing: 0,
      textShadow: "0 2px 14px rgba(0,0,0,.92)"
    }}
  >
    <span style={{ color: accent, fontSize: 68, lineHeight: 1, fontWeight: 900 }}>{model}</span>
    <span style={{ fontSize: 28, fontWeight: 760 }}>{detail}</span>
  </div>
);

const OfficialMotionSourcePill: React.FC<{ visible: number }> = ({ visible }) => (
  <div
    style={{
      position: "absolute",
      right: 48,
      top: 48,
      zIndex: 24,
      color: "#eff4f7",
      background: "rgba(3,9,15,.80)",
      border: "1px solid rgba(255,255,255,.24)",
      boxShadow: "0 12px 32px rgba(0,0,0,.25)",
      padding: "10px 15px 11px",
      fontFamily: FONT,
      fontSize: 21,
      fontWeight: 700,
      whiteSpace: "nowrap",
      opacity: visible,
      transform: `translateY(${(1 - visible) * -14}px)`,
      letterSpacing: 0
    }}
  >
    画面：宇树官网公开视频
  </div>
);

const OfficialMotionChrome: React.FC<{ visible: number; accent: string }> = ({ visible, accent }) => (
  <>
    <div style={{ position: "absolute", inset: 0, zIndex: 18, background: "linear-gradient(180deg, rgba(3,8,14,.57) 0%, rgba(3,8,14,.02) 39%, rgba(3,8,14,.74) 100%)", opacity: visible }} />
    <div style={{ position: "absolute", left: 48, right: 48, bottom: 36, height: 5, zIndex: 25, background: accent, opacity: visible, transformOrigin: "left center", transform: `scaleX(${visible})` }} />
  </>
);

const ProductEntryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[8];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const visible = progress(local, 3, 19, Easing.out(Easing.cubic));
  const scale = interpolate(local, [0, endFrame(beat) - startFrame(beat)], [1.035, 1.01], clamp);
  return (
    <AbsoluteFill style={{ background: "#07111f", overflow: "hidden" }}>
      <OfficialMotionSource source="unitree-deep-dive-pilot/official-video/g1-learning.mp4" timelineStartFrame={startFrame(beat)} sourceStartFrame={0} activeFrames={endFrame(beat) - startFrame(beat)} scale={scale} />
      <OfficialMotionChrome visible={visible} accent={LIME} />
      <OfficialMotionLabel model="G1" detail="人形机器人" accent={LIME} visible={visible} />
      <OfficialMotionSourcePill visible={visible} />
    </AbsoluteFill>
  );
};

const ProductPairScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[9];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const duration = endFrame(beat) - startFrame(beat);
  const portalStart = 33;
  const portalEnd = 58;
  const ring = progress(local, portalStart, portalEnd, Easing.inOut(Easing.cubic));
  const g1LabelVisible = progress(local, 3, 14, Easing.out(Easing.cubic)) * (1 - progress(local, 26, 33, Easing.in(Easing.cubic)));
  const go2LabelVisible = progress(local, 62, 76, Easing.out(Easing.cubic));
  const g1Scale = interpolate(local, [0, portalEnd], [1.01, 1], clamp);
  const go2ActiveFrames = 96;
  const go2Scale = interpolate(local, [portalStart, go2ActiveFrames], [1.07, 1.015], clamp);
  const go2Duration = Math.max(0, duration - portalStart);
  // An opaque hard-edge editorial reveal keeps two separately sourced models from appearing as one scene.
  const ringDiameter = ring * 2300;
  return (
    <AbsoluteFill style={{ background: "#07111f", overflow: "hidden" }}>
      <OfficialMotionSource source="unitree-deep-dive-pilot/official-video/g1-learning.mp4" timelineStartFrame={startFrame(beat)} sourceStartFrame={102} activeFrames={duration} scale={g1Scale} />
      <OfficialMotionChrome visible={g1LabelVisible} accent={LIME} />
      <OfficialMotionLabel model="G1" detail="人形机器人" accent={LIME} visible={g1LabelVisible} />
      <OfficialMotionSourcePill visible={g1LabelVisible} />

      <OfficialMotionSource
        source="unitree-deep-dive-pilot/official-video/go2-hero-4-7.mp4"
        timelineStartFrame={startFrame(beat) + portalStart}
        sourceStartFrame={0}
        activeFrames={Math.min(go2ActiveFrames, go2Duration)}
        freezeFrame={Math.max(0, Math.min(go2ActiveFrames, go2Duration) - 1)}
        scale={go2Scale}
        clipPath={`circle(${ringDiameter}px at 50% 50%)`}
        zIndex={7}
      />
      <OfficialMotionChrome visible={go2LabelVisible} accent={CORAL} />
      <OfficialMotionLabel model="Go2" detail="四足机器人" accent={CORAL} visible={go2LabelVisible} />
      <OfficialMotionSourcePill visible={go2LabelVisible} />
      {ring > 0 && ring < 1 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: ringDiameter,
            height: ringDiameter,
            zIndex: 20,
            border: "11px solid #b8ef31",
            borderRadius: "50%",
            boxShadow: "0 0 78px rgba(184,239,49,.48), inset 0 0 54px rgba(184,239,49,.16)",
            transform: `translate(-50%, -50%) rotate(${ring * 164}deg)`
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => inBeat(frame, item) && item.caption);
  if (!beat?.caption) return null;
  const local = frame - startFrame(beat);
  const enter = progress(local, 3, 14, Easing.out(Easing.cubic));
  const light = beat.captionTheme === "light";
  const long = beat.caption.length > 20;
  return (
    <div style={{ position: "absolute", left: 84, right: 84, bottom: beat.captionBottom ?? 54, zIndex: 60, display: "flex", justifyContent: "center", opacity: enter, transform: `translateY(${(1 - enter) * 11}px)`, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1640, color: light ? INK : "#ffffff", background: light ? "rgba(248,247,242,.97)" : "rgba(5,8,12,.91)", border: light ? "1px solid rgba(17,23,19,.16)" : "1px solid rgba(255,255,255,.20)", boxShadow: "0 14px 38px rgba(0,0,0,.30)", borderRadius: 8, padding: "13px 25px 15px", fontFamily: FONT, fontSize: long ? 43 : 49, fontWeight: 780, lineHeight: 1.16, letterSpacing: 0, whiteSpace: "nowrap", wordBreak: "keep-all", overflowWrap: "normal", textAlign: "center" }}>
        {formatCaptionForDisplay(beat.caption)}
      </div>
    </div>
  );
};

export const UnitreeDeepDivePilotV29: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Audio src={staticFile("unitree-deep-dive-pilot/narration-v29.wav")} />
    <OpeningScene />
    <EvidenceScene />
    <QuestionScene />
    <DanceDominatesScene />
    <LabelBrightScene />
    <CompanyObscuredScene />
    <PauseScene />
    <ProductChainScene />
    <ProductEntryScene />
    <ProductPairScene />
    <CaptionLayer />
  </AbsoluteFill>
);
