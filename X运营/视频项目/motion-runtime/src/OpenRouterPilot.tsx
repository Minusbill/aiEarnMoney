import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

const W = 1920;
const H = 1080;
const BG = "#0e0d13";
const INK = "#15141b";
const PAPER = "#f8f7fb";
const TEXT = "#f5f3ff";
const MUTED = "#b8b2c8";
const ROUTE = "#6757a5";
const PURPLE = "#9b6cff";
const PURPLE_SOFT = "#d7c8ff";

type Point = { x: number; y: number };

const SOURCES = [
  { label: "模型选择", y: 348 },
  { label: "接口适配", y: 470 },
  { label: "账单管理", y: 592 },
  { label: "备用路线", y: 714 }
];

const HUB: Point = { x: 1372, y: 532 };

function ease(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing
  });
}

function cubicPoint(start: Point, c1: Point, c2: Point, end: Point, t: number): Point {
  const p = 1 - t;
  return {
    x: p ** 3 * start.x + 3 * p ** 2 * t * c1.x + 3 * p * t ** 2 * c2.x + t ** 3 * end.x,
    y: p ** 3 * start.y + 3 * p ** 2 * t * c1.y + 3 * p * t ** 2 * end.y
  };
}

function routePath(y: number) {
  return `M 624 ${y} C 910 ${y} 1134 ${HUB.y} ${HUB.x} ${HUB.y}`;
}

const ProductHook: React.FC<{ frame: number }> = ({ frame }) => {
  const enter = ease(frame, 0, 18, Easing.out(Easing.cubic));
  const leave = ease(frame, 186, 212, Easing.in(Easing.cubic));

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden", opacity: enter * (1 - leave) }}>
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 286,
          color: TEXT,
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 64,
          fontWeight: 720,
          letterSpacing: 0,
          lineHeight: 1.17,
          whiteSpace: "nowrap"
        }}
      >
        <div>模型一多，</div>
        <div>接入为什么更复杂？</div>
        <div style={{ width: 88, height: 6, borderRadius: 3, marginTop: 30, background: PURPLE }} />
        <div style={{ marginTop: 28, color: MUTED, fontSize: 30, fontWeight: 520, lineHeight: 1.35 }}>
          先看一个真实的模型选择页面
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 706,
          top: 178,
          width: 1092,
          height: 614,
          overflow: "hidden",
          borderRadius: 24,
          border: "1px solid rgba(255,255,255,.16)",
          background: PAPER,
          boxShadow: "0 32px 100px rgba(0,0,0,.42), 0 0 0 12px rgba(155,108,255,.06)"
        }}
      >
        <Img
          src={staticFile("openrouter/models-full.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 708,
          top: 820,
          color: "rgba(245,243,255,.58)",
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 24,
          whiteSpace: "nowrap"
        }}
      >
        公开产品界面截图 · OpenRouter Models
      </div>
    </AbsoluteFill>
  );
};

const RouteMap: React.FC<{ frame: number }> = ({ frame }) => {
  const enter = ease(frame, 210, 240, Easing.out(Easing.cubic));
  const travelStart = 350;
  const settle = ease(frame, 476, 506, Easing.out(Easing.cubic));
  const conclusion = ease(frame, 472, 500, Easing.out(Easing.cubic));
  const groupX = interpolate(enter, [0, 1], [160, 0]);
  const hubScale = 1 + settle * 0.055 - ease(frame, 506, 536, Easing.out(Easing.cubic)) * 0.055;

  return (
    <AbsoluteFill
      style={{
        background: BG,
        opacity: enter,
        overflow: "hidden",
        transform: `translateX(${groupX}px)`
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 104,
          color: TEXT,
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 50,
          fontWeight: 700,
          letterSpacing: 0,
          whiteSpace: "nowrap"
        }}
      >
        接入要处理的，不只是模型
      </div>
      <div
        style={{
          position: "absolute",
          left: 123,
          top: 175,
          color: MUTED,
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 26,
          fontWeight: 520,
          whiteSpace: "nowrap"
        }}
      >
        编辑解读
      </div>

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {SOURCES.map((source) => (
          <path
            key={source.label}
            d={routePath(source.y)}
            fill="none"
            stroke={ROUTE}
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.92"
          />
        ))}
        {SOURCES.map((source, index) => {
          const start = { x: 624, y: source.y };
          const controlOne = { x: 910, y: source.y };
          const controlTwo = { x: 1134, y: HUB.y };
          const progress = ease(frame, travelStart + index * 7, 442 + index * 8, Easing.inOut(Easing.cubic));
          const token = cubicPoint(start, controlOne, controlTwo, HUB, progress);
          const tokenSize = interpolate(progress, [0, 0.8, 1], [20, 20, 0]);
          const tokenOpacity = 1 - ease(frame, 442 + index * 8, 462 + index * 8, Easing.in(Easing.cubic));

          return (
            <React.Fragment key={source.label}>
              <circle cx={start.x} cy={start.y} r="20" fill={BG} stroke="#8b7dc0" strokeWidth="3" />
              <circle cx={start.x} cy={start.y} r="7" fill={index === 0 ? PURPLE : PURPLE_SOFT} />
              <circle cx={token.x} cy={token.y} r={Math.max(0.1, tokenSize / 2)} fill={PURPLE} opacity={tokenOpacity} />
              <circle cx={token.x} cy={token.y} r={Math.max(0.1, tokenSize / 2 + 10)} fill="none" stroke="rgba(155,108,255,.38)" strokeWidth="2" opacity={tokenOpacity * 0.9} />
            </React.Fragment>
          );
        })}
      </svg>

      {SOURCES.map((source) => (
        <div
          key={source.label}
          style={{
            position: "absolute",
            left: 152,
            top: source.y - 28,
            color: TEXT,
            fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
            fontSize: 40,
            fontWeight: 620,
            letterSpacing: 0,
            lineHeight: 1,
            whiteSpace: "nowrap"
          }}
        >
          {source.label}
        </div>
      ))}

      <div
        style={{
          position: "absolute",
          left: HUB.x - 3,
          top: HUB.y - 66,
          width: 400,
          height: 132,
          borderRadius: 24,
          background: PAPER,
          border: `3px solid ${PURPLE}`,
          boxSizing: "border-box",
          boxShadow: `0 0 ${interpolate(settle, [0, 1], [0, 44])}px rgba(155,108,255,.58), 0 22px 58px rgba(0,0,0,.28)`,
          transform: `scale(${hubScale})`,
          transformOrigin: "left center",
          display: "flex",
          alignItems: "center",
          paddingLeft: 38
        }}
      >
        <div style={{ width: 25, height: 25, borderRadius: "50%", background: PURPLE, flex: "0 0 auto" }} />
        <div
          style={{
            marginLeft: 21,
            color: INK,
            fontFamily: "Arial, PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
            fontSize: 42,
            fontWeight: 720,
            letterSpacing: 0,
            lineHeight: 1,
            whiteSpace: "nowrap"
          }}
        >
          OpenRouter
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 1328,
          top: 694,
          opacity: conclusion,
          color: TEXT,
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 50,
          fontWeight: 700,
          lineHeight: 1.18,
          whiteSpace: "nowrap"
        }}
      >
        先收在一个入口里
      </div>
      <div
        style={{
          position: "absolute",
          left: 1331,
          top: 772,
          opacity: conclusion,
          color: MUTED,
          fontFamily: "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif",
          fontSize: 26,
          fontWeight: 520,
          lineHeight: 1.2,
          whiteSpace: "nowrap"
        }}
      >
        不替代所有技术决策
      </div>
    </AbsoluteFill>
  );
};

export const OpenRouterPilot: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <ProductHook frame={frame} />
      <RouteMap frame={frame} />
    </AbsoluteFill>
  );
};
