import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-founder/timeline-v1.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#07111f";
const PAPER = "#f7f6f1";
const INK = "#111713";
const LIME = "#b8ef31";
const TEAL = "#2c908d";
const CORAL = "#ef4b31";
const MUTED = "#93a1b1";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption: string;
  scene: string;
};

const BEATS = timelineSource.beats as Beat[];
const frameAt = (second: number) => Math.round(second * FPS);
const beatStart = (beat: Beat) => frameAt(beat.startSec);
const beatEnd = (beat: Beat) => frameAt(beat.endSec);
const isIn = (frame: number, beat: Beat) => frame >= beatStart(beat) && frame < beatEnd(beat);
const progress = (frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) => interpolate(frame, [from, to], [0, 1], { ...clamp, easing });

const Pill: React.FC<{ children: React.ReactNode; side?: "left" | "right"; light?: boolean }> = ({ children, side = "right", light = false }) => (
  <div
    style={{
      position: "absolute",
      ...(side === "left" ? { left: 54 } : { right: 54 }),
      top: 42,
      zIndex: 40,
      padding: "10px 16px 11px",
      color: light ? INK : "#f7fafc",
      background: light ? "rgba(250,249,244,.96)" : "rgba(4,10,18,.9)",
      border: light ? "1px solid rgba(17,23,19,.16)" : "1px solid rgba(255,255,255,.18)",
      boxShadow: "0 12px 28px rgba(0,0,0,.24)",
      borderRadius: 7,
      fontFamily: FONT,
      fontSize: 21,
      fontWeight: 710,
      letterSpacing: 0,
      whiteSpace: "nowrap"
    }}
  >
    {children}
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => isIn(frame, item));
  if (!beat?.caption) return null;
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - beatStart(beat) - 4), config: { damping: 22, stiffness: 165, mass: 0.72 } });
  const leave = progress(frame, beatEnd(beat) - 6, beatEnd(beat), Easing.in(Easing.quad));
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        bottom: 54,
        zIndex: 90,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: enter * (1 - leave),
        transform: `translateY(${(1 - enter) * 14}px)`
      }}
    >
      <div
        style={{
          color: "#ffffff",
          background: "rgba(5,10,17,.92)",
          border: "1px solid rgba(255,255,255,.19)",
          boxShadow: "0 14px 36px rgba(0,0,0,.27)",
          borderRadius: 8,
          padding: "14px 26px 16px",
          fontFamily: FONT,
          fontSize: beat.caption.length > 24 ? 40 : 46,
          fontWeight: 790,
          letterSpacing: 0,
          lineHeight: 1.15,
          whiteSpace: "nowrap",
          wordBreak: "keep-all",
          overflowWrap: "normal",
          textAlign: "center"
        }}
      >
        {formatCaptionForDisplay(beat.caption)}
      </div>
    </div>
  );
};

const SourcePage: React.FC<{
  source: string;
  x: number;
  width: number;
  pageHeight: number;
  label: string;
  sourceLabel: string;
  opacity: number;
  transform: string;
  objectPosition?: string;
}> = ({ source, x, width, pageHeight, label, sourceLabel, opacity, transform, objectPosition = "center top" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 148,
      width,
      height: pageHeight,
      overflow: "hidden",
      opacity,
      transform,
      transformOrigin: "50% 50%",
      border: "1px solid rgba(255,255,255,.26)",
      background: "#eef0ed",
      boxShadow: "0 28px 66px rgba(0,0,0,.38)"
    }}
  >
    <Img src={staticFile(source)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "15px 20px 17px", color: "#f7fafc", background: "linear-gradient(transparent, rgba(3,8,14,.94))", fontFamily: FONT, fontSize: 23, fontWeight: 760 }}>{label}</div>
    <div style={{ position: "absolute", left: 18, top: 18, padding: "8px 12px 9px", color: "#f7fafc", background: "rgba(3,8,14,.82)", border: "1px solid rgba(255,255,255,.2)", fontFamily: FONT, fontSize: 17, fontWeight: 680 }}>{sourceLabel}</div>
  </div>
);

const SourceSpreadScene: React.FC = () => {
  const frame = useCurrentFrame();
  const first = BEATS[0];
  const second = BEATS[1];
  if (!isIn(frame, first) && !isIn(frame, second)) return null;
  const local = Math.max(0, frame - beatStart(first));
  const leftIn = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 145, mass: 0.76 } });
  const rightIn = spring({ fps: FPS, frame: Math.max(0, local - 14), config: { damping: 22, stiffness: 145, mass: 0.76 } });
  const focusLeft = progress(local, 140, 184, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 16% 18%, rgba(184,239,49,.11), transparent 32%), radial-gradient(circle at 84% 74%, rgba(44,144,141,.12), transparent 30%)" }} />
      <Pill side="left">第 02 章 · 创始人与技术路径</Pill>
      <Pill>两份学校官方校友页 · 真实来源</Pill>
      <div style={{ position: "absolute", left: 112, top: 62, color: "#f7fafc", fontFamily: FONT, fontSize: 56, fontWeight: 880, letterSpacing: 0 }}>先回到原始材料</div>
      <div style={{ position: "absolute", left: 116, top: 125, color: "#b9c4d0", fontFamily: FONT, fontSize: 25, fontWeight: 600 }}>不是人物标签，而是能核对的教育、作品和时间节点。</div>
      <SourcePage source="unitree-founder-pilot/f02-zstu-full-display-1024w.png" x={164} width={672} pageHeight={750} label="浙江理工大学 · 2013 届机械电子工程" sourceLabel="学校官方校友页 · F02" opacity={0.14 + leftIn * 0.86} transform={`translateY(${(1 - leftIn) * 32}px) scale(${0.97 + leftIn * 0.03})`} objectPosition="center 16%" />
      <SourcePage source="unitree-founder-pilot/f01-shu-full-display-1024w.png" x={1084} width={672} pageHeight={750} label="上海大学 · 硕士、XDog 与 2016" sourceLabel="学校官方校友页 · F01" opacity={0.14 + rightIn * 0.86} transform={`translateY(${(1 - rightIn) * 32}px) scale(${0.97 + rightIn * 0.03})`} objectPosition="center 37%" />
      <div style={{ position: "absolute", left: 834, top: 496, width: 252 * focusLeft, height: 6, background: LIME, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", left: 823, top: 485, width: 28, height: 28, borderRadius: 14, background: LIME, opacity: focusLeft, boxShadow: "0 0 30px rgba(184,239,49,.65)" }} />
      <div style={{ position: "absolute", left: 872, top: 464, color: "#d9e4ef", fontFamily: FONT, fontSize: 20, fontWeight: 740, opacity: focusLeft, whiteSpace: "nowrap" }}>下一步：从完整页进入局部证据</div>
    </AbsoluteFill>
  );
};

const ZstuScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[2];
  if (!isIn(frame, beat)) return null;
  const local = frame - beatStart(beat);
  const establish = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 150, mass: 0.76 } });
  const focus = progress(local, 56, 84, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Pill side="left" light>浙江理工大学校友网 · F02</Pill>
      <Pill light>教育经历 · 学校公开材料</Pill>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, #eff2f5 0%, #f7f6f1 58%, #e7ecec 100%)" }} />
      <div style={{ position: "absolute", left: 104, top: 148, width: 868, height: 710, overflow: "hidden", background: "#ffffff", border: "1px solid rgba(17,23,19,.16)", boxShadow: "0 28px 62px rgba(17,23,19,.18)", opacity: 0.1 + establish * 0.9, transform: `translateY(${(1 - establish) * 26}px)` }}>
        <Img src={staticFile("unitree-founder-pilot/f02-zstu-full-display-1024w.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 17%" }} />
      </div>
      <div style={{ position: "absolute", left: 1080, top: 252, width: 674, color: INK, fontFamily: FONT }}>
        <div style={{ color: TEAL, fontSize: 24, fontWeight: 880 }}>2013</div>
        <div style={{ marginTop: 15, fontSize: 66, lineHeight: 1.12, fontWeight: 900 }}>机械电子工程</div>
        <div style={{ marginTop: 24, width: 620, color: "#58615e", fontSize: 32, lineHeight: 1.45, fontWeight: 590 }}>浙江理工大学校友页记录了届别与专业。这里只说材料明确写出的教育经历。</div>
      </div>
      <div style={{ position: "absolute", left: 1110, top: 622, width: 602, height: 112, border: `4px solid rgba(44,144,141,${focus})`, boxShadow: `0 0 0 13px rgba(44,144,141,${focus * .12})`, opacity: focus }} />
      <div style={{ position: "absolute", left: 1080, top: 822, width: 576 * focus, height: 8, background: TEAL, transformOrigin: "left center" }} />
    </AbsoluteFill>
  );
};

const ShuScene: React.FC = () => {
  const frame = useCurrentFrame();
  const master = BEATS[3];
  const xdog = BEATS[4];
  if (!isIn(frame, master) && !isIn(frame, xdog)) return null;
  const local = Math.max(0, frame - beatStart(master));
  const xdogStart = beatStart(xdog) - beatStart(master);
  const pageIn = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 150, mass: 0.76 } });
  const xdogIn = progress(local, xdogStart + 8, xdogStart + 27, Easing.out(Easing.cubic));
  const pageOut = progress(local, xdogStart + 18, xdogStart + 38, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Pill side="left">上海大学校友会 · F01</Pill>
      <Pill>学校公开材料 · 硕士与 XDog</Pill>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 78% 26%, rgba(184,239,49,.12), transparent 28%)" }} />
      <div style={{ position: "absolute", left: 110, top: 144, width: 790, height: 772, overflow: "hidden", background: "#f7f8f6", border: "1px solid rgba(255,255,255,.25)", boxShadow: "0 30px 68px rgba(0,0,0,.42)", opacity: (0.14 + pageIn * 0.86) * (1 - pageOut), transform: `translateY(${(1 - pageIn) * 28}px) scale(${0.975 + pageIn * 0.025})` }}>
        <Img src={staticFile("unitree-founder-pilot/f01-shu-full-display-1024w.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 38%" }} />
      </div>
      <div style={{ position: "absolute", left: 1006, top: 242, width: 720, color: "#f7fafc", opacity: 1 - xdogIn, fontFamily: FONT }}>
        <div style={{ color: LIME, fontSize: 24, fontWeight: 880 }}>2013 → 2016</div>
        <div style={{ marginTop: 16, fontSize: 66, lineHeight: 1.12, fontWeight: 900 }}>机械工程硕士</div>
        <div style={{ marginTop: 24, color: "#bac5d0", fontSize: 32, fontWeight: 590, lineHeight: 1.48 }}>上海大学校友材料写明：2013 级入学，2016 年毕业。</div>
      </div>
      <div style={{ position: "absolute", inset: 0, zIndex: 10, opacity: xdogIn, pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 108, top: 144, width: 982, height: 772, overflow: "hidden", background: "#f4f5f2", border: `2px solid rgba(184,239,49,${xdogIn})`, boxShadow: "0 30px 72px rgba(0,0,0,.42)" }}>
          <Img src={staticFile("unitree-founder-pilot/f01-shu-xdog-region.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 28%" }} />
        </div>
        <div style={{ position: "absolute", left: 1190, top: 300, width: 550, color: "#f7fafc", fontFamily: FONT }}>
          <div style={{ color: LIME, fontSize: 24, fontWeight: 880 }}>读研期间</div>
          <div style={{ marginTop: 15, fontSize: 78, lineHeight: 1, fontWeight: 920 }}>XDog</div>
          <div style={{ marginTop: 25, color: "#bac5d0", fontSize: 31, lineHeight: 1.45, fontWeight: 590 }}>四足机器人在校友页的原始页面上下文中出现。</div>
          <div style={{ marginTop: 42, width: 476 * xdogIn, height: 8, background: LIME, transformOrigin: "left center" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const TimelineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const startup = BEATS[5];
  const path = BEATS[6];
  if (!isIn(frame, startup) && !isIn(frame, path)) return null;
  const local = Math.max(0, frame - beatStart(startup));
  const rail = progress(local, 8, 52, Easing.inOut(Easing.cubic));
  const startupNode = progress(local, 42, 68, Easing.out(Easing.cubic));
  const pathNode = progress(local, 166, 204, Easing.out(Easing.cubic));
  const nodes = [
    { x: 242, year: "2013", title: "机械电子工程", tone: TEAL, visible: progress(local, 18, 43, Easing.out(Easing.cubic)) },
    { x: 770, year: "2016", title: "毕业后创业", tone: CORAL, visible: startupNode },
    { x: 1300, year: "当前", title: "产品与公司", tone: LIME, visible: pathNode }
  ];
  return (
    <AbsoluteFill style={{ background: "#0c1727", overflow: "hidden" }}>
      <Pill side="left">编辑关系梳理 · 不是人物评价</Pill>
      <Pill>学校材料 + 招股书日期交叉使用</Pill>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 52%, rgba(44,144,141,.14), transparent 38%)" }} />
      <div style={{ position: "absolute", left: 120, top: 154, color: "#f7fafc", fontFamily: FONT, fontSize: 63, fontWeight: 900 }}>从早期作品，到产品路径</div>
      <div style={{ position: "absolute", left: 124, top: 246, width: 1220, color: "#bac5d0", fontFamily: FONT, fontSize: 30, lineHeight: 1.45, fontWeight: 590 }}>时间线标记可核对的教育、毕业和创业节点；“四足到人形”是对已披露路径的编辑梳理。</div>
      <div data-shared-object="founder-timeline" style={{ position: "absolute", left: 242, top: 530, width: 1060 * rail, height: 8, background: "linear-gradient(90deg, #2c908d, #ef4b31 48%, #b8ef31)", transformOrigin: "left center" }} />
      {nodes.map((node) => (
        <div key={node.year} style={{ position: "absolute", left: node.x - 4, top: 494, opacity: node.visible, transform: `translateY(${(1 - node.visible) * 18}px)` }}>
          <div style={{ width: 20, height: 20, borderRadius: 10, background: node.tone, boxShadow: `0 0 30px ${node.tone}8c` }} />
          <div style={{ marginTop: 34, color: node.tone, fontFamily: FONT, fontSize: 32, fontWeight: 900, whiteSpace: "nowrap" }}>{node.year}</div>
          <div style={{ marginTop: 12, color: "#f7fafc", fontFamily: FONT, fontSize: 34, fontWeight: 790, whiteSpace: "nowrap" }}>{node.title}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 778, top: 692, width: 782, display: "flex", gap: 16, opacity: pathNode, transform: `translateY(${(1 - pathNode) * 16}px)` }}>
        {["电驱四足", "整机与部件", "扩到人形"].map((label, index) => <div key={label} style={{ flex: 1, color: "#eef5f8", background: index === 2 ? "rgba(184,239,49,.15)" : "rgba(255,255,255,.08)", border: index === 2 ? `1px solid ${LIME}` : "1px solid rgba(255,255,255,.16)", padding: "17px 16px 19px", fontFamily: FONT, fontSize: 24, fontWeight: 780, textAlign: "center", whiteSpace: "nowrap" }}>{label}</div>)}
      </div>
      <div style={{ position: "absolute", left: 778, top: 778, color: "#99a8b7", fontFamily: FONT, fontSize: 20, fontWeight: 600, opacity: pathNode }}>编辑关系梳理：不等同于学校或交易所对因果链的逐字表述。</div>
    </AbsoluteFill>
  );
};

const ControlScene: React.FC = () => {
  const frame = useCurrentFrame();
  const roles = BEATS[7];
  const control = BEATS[8];
  if (!isIn(frame, roles) && !isIn(frame, control)) return null;
  const local = Math.max(0, frame - beatStart(roles));
  const pageIn = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 150, mass: 0.76 } });
  const rolesIn = progress(local, 22, 56, Easing.out(Easing.cubic));
  const controlStart = beatStart(control) - beatStart(roles);
  const controlIn = progress(local, controlStart + 6, controlStart + 25, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Pill side="left" light>上交所招股意向书 · D05</Pill>
      <Pill light>发行前时点 · 职务与表决权结构</Pill>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, #eff1ec 0%, #f7f6f1 64%, #e4e9e6 100%)" }} />
      <div style={{ position: "absolute", left: 116, top: 142, width: 844, height: 778, overflow: "hidden", background: "#ffffff", border: "1px solid rgba(17,23,19,.18)", boxShadow: "0 28px 64px rgba(17,23,19,.19)", opacity: 0.12 + pageIn * 0.88, transform: `translateY(${(1 - pageIn) * 26}px) scale(${.975 + pageIn * .025})` }}>
        <Img src={staticFile("unitree-founder-pilot/d05-founder-control-full.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
      </div>
      <div style={{ position: "absolute", left: 1052, top: 218, color: INK, fontFamily: FONT }}>
        <div style={{ color: CORAL, fontSize: 24, fontWeight: 900 }}>招股书披露时点</div>
        <div style={{ marginTop: 16, fontSize: 54, fontWeight: 900 }}>当前三项职务</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32, width: 690, opacity: rolesIn }}>
          {["董事长", "总经理", "首席技术官"].map((role) => <div key={role} style={{ color: INK, background: "#ffffff", border: "1px solid rgba(17,23,19,.16)", boxShadow: "0 10px 22px rgba(17,23,19,.10)", padding: "15px 18px 17px", fontSize: 31, fontWeight: 850, whiteSpace: "nowrap" }}>{role}</div>)}
        </div>
        <div style={{ marginTop: 56, color: "#58615e", fontSize: 26, lineHeight: 1.45, fontWeight: 590, opacity: controlIn }}>招股书写的是发行前特别表决权口径。它说明当时的权利结构，不是公司未来经营结果。</div>
        <div style={{ marginTop: 24, color: INK, fontSize: 76, fontWeight: 930, lineHeight: 1, opacity: controlIn, whiteSpace: "nowrap" }}>68.7816%</div>
        <div style={{ marginTop: 14, color: CORAL, fontSize: 30, fontWeight: 850, opacity: controlIn }}>发行前控制的表决权比例</div>
      </div>
      <div style={{ position: "absolute", left: 1088, top: 750, width: 548 * controlIn, height: 9, background: CORAL, transformOrigin: "left center" }} />
    </AbsoluteFill>
  );
};

export const UnitreeFounderEvidencePilotV1: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Audio src={staticFile("unitree-founder-pilot/narration-audition-xiaohe2-minus12.wav")} />
    <SourceSpreadScene />
    <ZstuScene />
    <ShuScene />
    <TimelineScene />
    <ControlScene />
    <CaptionLayer />
  </AbsoluteFill>
);
