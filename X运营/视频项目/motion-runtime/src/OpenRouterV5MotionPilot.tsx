import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/pilot/timeline-motion-v2.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const WIDTH = Number(timelineSource.width);
const HEIGHT = Number(timelineSource.height);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f7f5ef";
const INK = "#171816";
const MUTED = "#64645e";
const PURPLE = "#742bff";
const ROUTES = [
  { label: "模型选择", color: "#ee7b31", y: 458, controlY: 438 },
  { label: "接口适配", color: "#3d8bff", y: 570, controlY: 590 },
  { label: "账单管理", color: "#b46de9", y: 682, controlY: 662 },
  { label: "备用路线", color: "#1caa78", y: 794, controlY: 770 }
];

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
};

const BEATS = timelineSource.beats as Beat[];
const frameStart = (beat: Beat) => Math.round(beat.startSec * FPS);
const frameEnd = (beat: Beat) => Math.ceil(beat.endSec * FPS);
const isInBeat = (frame: number, beat: Beat) => frame >= frameStart(beat) && frame < frameEnd(beat);

function progress(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing
  });
}

function bezierPath(y: number, controlY: number, endX: number, endY: number) {
  return `M 438 ${y} C 760 ${y}, 910 ${controlY}, ${endX} ${endY}`;
}

const CoverScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[0];
  if (!isInBeat(frame, beat)) return null;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Img src={staticFile("openrouter-v5/cover-video-1920x1080.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const ModelsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[1];
  if (!isInBeat(frame, beat)) return null;
  const local = frame - frameStart(beat);
  const reveal = progress(local, 3, 15, Easing.out(Easing.cubic));
  const scan = progress(local, 23, 62, Easing.inOut(Easing.cubic));
  const focusX = interpolate(scan, [0, 1], [800, 1190]);
  const wipeIn = progress(local, 59, 68, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#fbfbfc", overflow: "hidden" }}>
      <Img
        src={staticFile("openrouter-v5/openrouter-models-2026-08-11.png")}
        style={{ width: "100%", height: "100%", objectFit: "cover", opacity: reveal }}
      />
      <div
        style={{
          position: "absolute",
          left: focusX - 175,
          top: 214,
          width: 350,
          height: 540,
          border: `4px solid ${PURPLE}`,
          borderRadius: 18,
          boxShadow: "0 0 0 14px rgba(116,43,255,.12), 0 24px 54px rgba(44,16,102,.18)",
          opacity: reveal
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 164,
          left: focusX - 56,
          color: "#ffffff",
          background: PURPLE,
          borderRadius: 999,
          padding: "10px 18px 11px",
          fontFamily: FONT,
          fontWeight: 760,
          fontSize: 28,
          whiteSpace: "nowrap",
          opacity: reveal,
          transform: `translateY(${(1 - reveal) * -10}px)`
        }}
      >
        选择开始变多
      </div>
      <div
        style={{
          position: "absolute",
          left: 52,
          top: 986,
          color: "#55555b",
          background: "rgba(255,255,255,.97)",
          border: "1px solid rgba(23,24,22,.16)",
          borderRadius: 8,
          padding: "8px 12px",
          fontFamily: FONT,
          fontSize: 22,
          fontWeight: 600,
          opacity: reveal
        }}
      >
        OpenRouter Models 公开页面 · 采集于 2026.08.11
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: PURPLE,
          transform: `translateX(${interpolate(wipeIn, [0, 1], [-100, 0])}%)`,
          zIndex: 10
        }}
      />
    </AbsoluteFill>
  );
};

const RelationCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const relationBeat = BEATS[2];
  const unifiedBeat = BEATS[3];
  const inRelation = isInBeat(frame, relationBeat);
  const inUnified = isInBeat(frame, unifiedBeat);
  if (!inRelation && !inUnified) return null;

  const relationStart = frameStart(relationBeat);
  const local = frame - relationStart;
  const relationEnd = frameEnd(relationBeat);
  const unifiedLocal = Math.max(0, frame - frameStart(unifiedBeat));
  const unified = inUnified ? progress(unifiedLocal, 6, 39, Easing.inOut(Easing.cubic)) : 0;
  const hubX = interpolate(unified, [0, 1], [1534, 1086]);
  const hubY = 622;
  const productX = 1594;
  const routeEndX = interpolate(unified, [0, 1], [1514, hubX - 124]);
  const lineToProduct = progress(unifiedLocal, 36, 65, Easing.out(Easing.cubic));
  const entryScale = spring({ fps: FPS, frame: Math.max(0, unifiedLocal - 22), config: { damping: 17, stiffness: 164, mass: 0.72 } });

  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 88, right: 88, top: 70, height: 2, background: "#20201e" }} />
      <div style={{ position: "absolute", left: 88, top: 96, display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ width: 30, height: 30, borderRadius: "50%", background: PURPLE, display: "block" }} />
        <span style={{ color: INK, fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>OPENROUTER</span>
      </div>
      <div style={{ position: "absolute", right: 92, top: 108, color: "#77766f", fontFamily: FONT, fontWeight: 600, fontSize: 28 }}>
        编辑分析 · 调用关系
      </div>
      <div style={{ position: "absolute", left: 118, top: 214, color: INK, fontFamily: FONT, fontWeight: 820, fontSize: 72, lineHeight: 1.16 }}>
        {inUnified ? "先把关系收进一层" : "复杂的是关系"}
      </div>
      <div style={{ position: "absolute", left: 122, top: 310, color: MUTED, fontFamily: FONT, fontWeight: 560, fontSize: 34 }}>
        {inUnified ? "一个入口，接住选择、适配、计费与备用。" : "模型越多，周边的接口、账单和备用方案也会增加。"}
      </div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 394, height: 1, background: "rgba(23,24,22,.16)" }} />

      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
        {ROUTES.map((route, index) => {
          const start = 18 + index * 26;
          const draw = progress(local, start, start + 46, Easing.inOut(Easing.cubic));
          const d = bezierPath(route.y, route.controlY, routeEndX, hubY + (index - 1.5) * (1 - unified) * 22);
          const length = 1250;
          const dotX = interpolate(draw, [0, 1], [438, routeEndX]);
          const dotY = interpolate(draw, [0, 1], [route.y, hubY + (index - 1.5) * (1 - unified) * 22]);
          return (
            <React.Fragment key={route.label}>
              <path d={d} fill="none" stroke={route.color} strokeWidth="10" strokeLinecap="round" strokeDasharray={length} strokeDashoffset={length * (1 - draw)} />
              {draw > 0.06 && <circle cx={dotX} cy={dotY} r="12" fill={route.color} />}
            </React.Fragment>
          );
        })}
        {inUnified && (
          <path
            d={`M ${hubX + 128} ${hubY} L ${interpolate(lineToProduct, [0, 1], [hubX + 128, productX])} ${hubY}`}
            fill="none"
            stroke={PURPLE}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
      </svg>

      {ROUTES.map((route, index) => {
        const localStart = 18 + index * 26;
        const reveal = progress(local, localStart, localStart + 18, Easing.out(Easing.cubic));
        return (
          <div key={route.label} style={{ position: "absolute", left: 122, top: route.y - 35, display: "flex", alignItems: "center", gap: 18, opacity: reveal, transform: `translateX(${(1 - reveal) * -18}px)` }}>
            <span style={{ width: 34, height: 34, borderRadius: "50%", background: route.color, display: "block" }} />
            <span style={{ color: INK, fontFamily: FONT, fontWeight: 760, fontSize: 38 }}>{route.label}</span>
          </div>
        );
      })}

      {!inUnified && (
        <div style={{ position: "absolute", left: 1440, top: 514, width: 300, height: 218, borderRadius: 28, background: "#191918", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
          <span style={{ color: "#ffffff", fontFamily: FONT, fontWeight: 800, fontSize: 44 }}>你的产品</span>
          <span style={{ marginTop: 16, color: "#c9c8c1", fontFamily: FONT, fontWeight: 560, fontSize: 26 }}>调用模型的地方</span>
        </div>
      )}

      {inUnified && (
        <>
          <div style={{ position: "absolute", left: hubX - 128, top: hubY - 128, width: 256, height: 256, borderRadius: "50%", background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${0.88 + entryScale * 0.12})`, boxShadow: "0 26px 65px rgba(116,43,255,.28)" }}>
            <span style={{ color: "#ffffff", fontFamily: FONT, fontWeight: 800, fontSize: 39, whiteSpace: "nowrap" }}>OpenRouter</span>
            <span style={{ marginTop: 12, color: "rgba(255,255,255,.84)", fontFamily: FONT, fontWeight: 640, fontSize: 28 }}>统一入口</span>
          </div>
          <div style={{ position: "absolute", left: productX - 20, top: 532, width: 250, height: 180, borderRadius: 26, background: "#191918", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: lineToProduct }}>
            <span style={{ color: "#ffffff", fontFamily: FONT, fontWeight: 800, fontSize: 38 }}>你的产品</span>
            <span style={{ marginTop: 13, color: "#c9c8c1", fontFamily: FONT, fontWeight: 560, fontSize: 24 }}>调用模型的地方</span>
          </div>
          <div style={{ position: "absolute", left: hubX - 144, top: 446, color: PURPLE, background: "#eae1ff", borderRadius: 999, padding: "12px 24px", fontFamily: FONT, fontWeight: 760, fontSize: 28, opacity: entryScale, whiteSpace: "nowrap" }}>一个入口</div>
        </>
      )}
      <div style={{ position: "absolute", left: 120, bottom: 186, color: "#85847d", fontFamily: FONT, fontWeight: 560, fontSize: 24 }}>
        图示仅解释关系，不代表官方系统架构
      </div>
    </AbsoluteFill>
  );
};

const Wipe: React.FC = () => {
  const frame = useCurrentFrame();
  const modelEnd = frameEnd(BEATS[1]);
  const start = modelEnd - 8;
  const local = frame - start;
  if (local < 0 || local > 18) return null;
  const cover = progress(local, 0, 8, Easing.in(Easing.cubic));
  const reveal = progress(local, 8, 18, Easing.out(Easing.cubic));
  const translate = local <= 8 ? interpolate(cover, [0, 1], [-100, 0]) : interpolate(reveal, [0, 1], [0, 100]);
  return <div style={{ position: "absolute", inset: 0, background: PURPLE, transform: `translateX(${translate}%)`, zIndex: 30 }} />;
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => isInBeat(frame, item) && item.caption);
  if (!beat) return null;
  const caption = beat.caption;
  if (!caption) return null;
  const local = frame - frameStart(beat);
  const enter = spring({ fps: FPS, frame: Math.max(0, local - 8), config: { damping: 19, stiffness: 180, mass: 0.68 } });
  const leave = progress(frame, frameEnd(beat) - 8, frameEnd(beat), Easing.in(Easing.quad));
  const dark = beat.captionTheme === "dark";
  return (
    <div style={{ position: "absolute", left: 96, right: 96, bottom: beat.captionBottom ?? 64, zIndex: 40, display: "flex", justifyContent: "center", opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 16}px)`, pointerEvents: "none" }}>
      <div style={{ color: dark ? "#ffffff" : "#11120f", background: dark ? "#121310" : "#fbfaf5", border: dark ? "1px solid rgba(255,255,255,.2)" : "1px solid rgba(17,18,15,.16)", boxShadow: "0 16px 34px rgba(10,10,8,.18)", borderRadius: 12, padding: "17px 28px 18px", fontFamily: FONT, fontSize: 58, fontWeight: 760, lineHeight: 1.16, whiteSpace: "nowrap", wordBreak: "keep-all", overflowWrap: "normal", textAlign: "center" }}>
        {formatCaptionForDisplay(caption)}
      </div>
    </div>
  );
};

export const OpenRouterV5MotionPilot: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <CoverScene />
    <ModelsScene />
    <RelationCanvas />
    <Wipe />
    <CaptionLayer />
    <Audio src={staticFile("openrouter-v5/narration-motion-v2.mp3")} volume={2.05} />
  </AbsoluteFill>
);
