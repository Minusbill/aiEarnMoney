import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-12-宇树科技-发行背景公司介绍/production-docs/pilot/timeline.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f5f3ec";
const INK = "#111713";
const NAVY = "#101827";
const LIME = "#b8ef31";
const TEAL = "#2c908d";
const CORAL = "#ef4b31";
const GOLD = "#dda92f";

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
  captionPlacement?: "chart_header_right";
};

const BEATS = timelineSource.beats as Beat[];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const startFrame = (beat: Beat) => Math.round(beat.startSec * FPS);
// Start and end use the same rounding rule so adjacent authored beats hand off
// on exactly one frame. Mixing round with ceil kept an old caption alive for
// one extra frame at a new scene boundary.
const endFrame = (beat: Beat) => Math.round(beat.endSec * FPS);
const inBeat = (frame: number, beat: Beat) => frame >= startFrame(beat) && frame < endFrame(beat);

function progress(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
}

const SourcePill: React.FC<{ children: React.ReactNode; light?: boolean }> = ({ children, light = false }) => (
  <div
    style={{
      position: "absolute",
      right: 48,
      top: 42,
      zIndex: 20,
      color: light ? INK : "#f8f9fb",
      background: light ? "rgba(249,248,242,.94)" : "rgba(8,12,18,.84)",
      border: light ? "1px solid rgba(17,23,19,.15)" : "1px solid rgba(255,255,255,.18)",
      borderRadius: 7,
      padding: "10px 15px 11px",
      boxShadow: "0 10px 28px rgba(0,0,0,.16)",
      fontFamily: FONT,
      fontSize: 22,
      fontWeight: 650,
      whiteSpace: "nowrap"
    }}
  >
    {children}
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => inBeat(frame, item) && item.caption);
  if (!beat?.caption) return null;
  const local = frame - startFrame(beat);
  const enter = spring({ fps: FPS, frame: Math.max(0, local - 5), config: { damping: 21, stiffness: 170, mass: 0.72 } });
  const leave = progress(frame, endFrame(beat) - 6, endFrame(beat), Easing.in(Easing.quad));
  const light = beat.captionTheme === "light";
  const chartHeader = beat.captionPlacement === "chart_header_right";
  return (
    <div
      style={{
        position: "absolute",
        left: chartHeader ? 1306 : 110,
        right: chartHeader ? undefined : 110,
        top: chartHeader ? 192 : undefined,
        bottom: chartHeader ? undefined : beat.captionBottom ?? 54,
        zIndex: 50,
        display: "flex",
        justifyContent: chartHeader ? "flex-start" : "center",
        opacity: enter * (1 - leave),
        transform: `translateY(${(1 - enter) * 14}px)`,
        pointerEvents: "none"
      }}
    >
      <div
        style={{
          maxWidth: chartHeader ? 520 : 1450,
          color: light ? INK : "#ffffff",
          background: light ? "rgba(249,248,242,.97)" : "rgba(8,11,15,.91)",
          border: light ? "1px solid rgba(17,23,19,.16)" : "1px solid rgba(255,255,255,.18)",
          boxShadow: "0 14px 36px rgba(0,0,0,.25)",
          borderRadius: 9,
          padding: "14px 26px 16px",
          fontFamily: FONT,
          fontSize: chartHeader ? 38 : 48,
          fontWeight: 760,
          letterSpacing: 0,
          lineHeight: 1.16,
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

const HostScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[0];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const focus = progress(local, 22, 50, Easing.out(Easing.cubic));
  const line = progress(local, 44, 82, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={staticFile("unitree-issuer-pilot/cover.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div
        style={{
          position: "absolute",
          left: 98,
          top: 713,
          width: 644,
          height: 275,
          border: `4px solid rgba(184,239,49,${focus})`,
          boxShadow: `0 0 0 12px rgba(184,239,49,${0.11 * focus})`,
          opacity: focus
        }}
      />
      <div
        data-shared-object="issuer-line"
        style={{
          position: "absolute",
          left: 100,
          top: 402,
          width: 610 * line,
          height: 10,
          background: LIME,
          transformOrigin: "left center"
        }}
      />
    </AbsoluteFill>
  );
};

const FilingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[1];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const establish = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 150, mass: 0.78 } });
  const focus = progress(local, 28, 56, Easing.out(Easing.cubic));
  const lineEntry = progress(local, 0, 18, Easing.inOut(Easing.cubic));
  const lineLeft = interpolate(lineEntry, [0, 1], [100, 790]);
  const lineTop = interpolate(lineEntry, [0, 1], [402, 337]);
  const lineWidth = interpolate(lineEntry, [0, 1], [610, 470]);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 76% 32%, rgba(184,239,49,.11), transparent 30%)" }} />
      <div
        style={{
          position: "absolute",
          left: 112,
          top: 86,
          width: 820,
          height: 900,
          overflow: "hidden",
          background: "#e9e5d9",
          border: "1px solid rgba(255,255,255,.26)",
          boxShadow: "0 26px 64px rgba(0,0,0,.38)",
          opacity: 0.14 + establish * 0.86,
          transform: `translateY(${(1 - establish) * 26}px) scale(${0.975 + establish * 0.025})`,
          transformOrigin: "50% 50%"
        }}
      >
        <Img src={staticFile("unitree-issuer-pilot/prospectus.png")} style={{ width: 600, height: 849, objectFit: "contain", marginLeft: 110, marginTop: 26 }} />
      </div>
      <div style={{ position: "absolute", left: 1050, top: 265, color: "#f8f9fb", fontFamily: FONT, fontSize: 62, fontWeight: 840, lineHeight: 1.18 }}>
        一份公开文件，<br />把问题问具体
      </div>
      <div style={{ position: "absolute", left: 1054, top: 450, width: 176, height: 8, background: LIME }} />
      <div style={{ position: "absolute", left: 1050, top: 498, width: 590, color: "#b8c1cf", fontFamily: FONT, fontSize: 31, fontWeight: 580, lineHeight: 1.5 }}>
        先确认公司主体，再拆它公开披露的产品结构。
      </div>
      <div
        style={{
          position: "absolute",
          left: 255,
          top: 283,
          width: 535,
          height: 108,
          border: `6px solid rgba(184,239,49,${focus})`,
          boxShadow: `0 0 0 13px rgba(184,239,49,${0.11 * focus})`,
          opacity: focus
        }}
      />
      <div
        data-shared-object="issuer-line"
        style={{
          position: "absolute",
          left: lineLeft,
          top: lineTop,
          width: lineWidth,
          height: 8,
          background: LIME,
          transformOrigin: "left center"
        }}
      />
      <SourcePill>上交所公开发行材料 · 2026.07</SourcePill>
    </AbsoluteFill>
  );
};

const ProductLine: React.FC<{
  x: number;
  label: string;
  color: string;
  delay: number;
  children: React.ReactNode;
}> = ({ x, label, color, delay, children }) => {
  const frame = useCurrentFrame();
  const beat = BEATS[2];
  const local = frame - startFrame(beat);
  const grow = progress(local, delay, delay + 18, Easing.out(Easing.cubic));
  const drop = progress(local, delay + 14, delay + 31, Easing.out(Easing.cubic));
  const settle = spring({ fps: FPS, frame: Math.max(0, local - delay - 22), config: { damping: 24, stiffness: 145, mass: 0.76 } });
  const horizontalWidth = Math.abs(x - 960) * grow;
  const horizontalLeft = x < 960 ? 960 - horizontalWidth : 960;
  return (
    <>
      <div style={{ position: "absolute", left: horizontalLeft, top: 352, width: horizontalWidth, height: 7, background: color }} />
      <div style={{ position: "absolute", left: x - 4, top: 352, width: 8, height: 68 * drop, background: color, transformOrigin: "top center" }} />
      <div
        style={{
          position: "absolute",
          left: x - 220,
          top: 435,
          width: 440,
          height: 266,
          // A dim, complete source state is visible at the cut. The line then
          // raises the evidence to full focus instead of revealing an empty stage.
          opacity: 0.22 + drop * 0.78,
          transform: `translateY(${(1 - settle) * 22}px) scale(${0.97 + settle * 0.03})`,
          transformOrigin: "50% 0",
          overflow: "hidden",
          border: `2px solid ${color}`,
          background: "#161f31"
        }}
      >
        {children}
      </div>
      <div style={{ position: "absolute", left: x - 220, top: 724, width: 440, opacity: 0.26 + drop * 0.74, color: "#f5f7fa", fontFamily: FONT, fontSize: 34, fontWeight: 790, textAlign: "center", whiteSpace: "nowrap" }}>
        {label}
      </div>
    </>
  );
};

const ProductLinesScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[2];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const handoff = progress(local, 0, 16, Easing.inOut(Easing.cubic));
  const trunkWidth = interpolate(handoff, [0, 1], [470, 170]);
  const nodeOpacity = progress(local, 12, 18, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(120deg, #101827 0%, #142238 100%)" }} />
      <div style={{ position: "absolute", left: 110, top: 84, color: "#f7f9fb", fontFamily: FONT, fontSize: 59, fontWeight: 840 }}>
        宇树的产品，不只一条线
      </div>
      <div data-shared-object="issuer-line" style={{ position: "absolute", left: 790, top: 337, width: trunkWidth, height: 8, background: LIME, transformOrigin: "left center" }} />
      <div data-shared-object="product-line" style={{ position: "absolute", left: 949, top: 341, width: 22, height: 22, borderRadius: 11, background: LIME, opacity: nodeOpacity }} />
      <ProductLine x={340} label="B2 · 四足机器人" color={TEAL} delay={12}>
        <Img src={staticFile("unitree-issuer-pilot/b2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </ProductLine>
      <ProductLine x={960} label="G1 · 人形机器人" color={CORAL} delay={30}>
        <Img src={staticFile("unitree-issuer-pilot/g1.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </ProductLine>
      <ProductLine x={1580} label="机器人组件" color={GOLD} delay={48}>
        <div style={{ position: "absolute", inset: 0, background: "#1a263b", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 220, height: 112, border: `4px solid ${GOLD}`, position: "relative", boxShadow: `0 0 36px ${GOLD}2e` }}>
            {[28, 72, 116, 160].map((left) => <div key={left} style={{ position: "absolute", left, top: 31, width: 24, height: 44, background: GOLD }} />)}
            <div style={{ position: "absolute", left: 36, right: 36, top: -18, height: 8, background: GOLD }} />
            <div style={{ position: "absolute", left: 36, right: 36, bottom: -18, height: 8, background: GOLD }} />
          </div>
          <div style={{ position: "absolute", right: 18, bottom: 16, color: "#aeb8c8", fontFamily: FONT, fontSize: 20, fontWeight: 600 }}>编辑示意</div>
        </div>
      </ProductLine>
      <div style={{ position: "absolute", left: 112, top: 885, color: "#aeb8c8", fontFamily: FONT, fontSize: 24, fontWeight: 600 }}>
        B2、G1：Unitree 官网公开产品画面 · 组件：招股书产品分类的编辑关系图
      </div>
    </AbsoluteFill>
  );
};

const RevenueScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[3];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const reveal = progress(local, 0, 14, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img
        src={staticFile("unitree-issuer-pilot/revenue.png")}
        style={{ width: "100%", height: "100%", objectFit: "contain", opacity: 0.18 }}
      />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - reveal * 100}% 0 0)` }}>
        <Img src={staticFile("unitree-issuer-pilot/revenue.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div data-shared-object="product-line" style={{ position: "absolute", left: 86, top: 253, width: 520 * (1 - reveal), height: 8, background: LIME }} />
    </AbsoluteFill>
  );
};

export const UnitreeIssuerPilot: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <HostScene />
    <FilingScene />
    <ProductLinesScene />
    <RevenueScene />
    <CaptionLayer />
  </AbsoluteFill>
);
