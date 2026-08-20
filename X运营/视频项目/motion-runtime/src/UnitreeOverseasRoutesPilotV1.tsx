import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const BEAT_START_SEC = 247.175;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#071621";
const PANEL = "#102838";
const LINE = "#315166";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const CORAL = "#f07862";
const BLUE = "#5b91ea";
const MUTED = "#a5bac8";
const WHITE = "#f5f9fc";
const BASE = "unitree-deep-dive-full";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };
type PilotVariant = "legacy" | "current";
type Route = {
  company: string;
  name: string;
  task: string;
  source: string;
  asset: string;
  accent: string;
  objectPosition?: string;
};

const captions = captionsSource.segments as Caption[];
const asset = (path: string) => staticFile(`${BASE}/${path}`);
const eased = (frame: number, from: number, duration = 16) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const routes: Route[] = [
  {
    company: "Boston Dynamics",
    name: "Atlas",
    task: "运动、操作与工业任务",
    source: "Boston Dynamics Atlas 页面",
    asset: "ui-capture/atlas-2026-08-13/full.png",
    accent: CORAL,
    objectPosition: "center top"
  },
  {
    company: "Tesla",
    name: "Optimus",
    task: "人工智能与制造体系",
    source: "Tesla AI & Robotics 页面",
    asset: "assets/overseas-official/tesla-optimus-ai-20260815.avif",
    accent: LIME,
    objectPosition: "center 42%"
  },
  {
    company: "Figure",
    name: "Figure 03",
    task: "人形机器人与企业任务",
    source: "Figure 官方产品页",
    asset: "assets/overseas-official/figure-03-official-20260815.jpg",
    accent: TEAL,
    objectPosition: "center 50%"
  },
  {
    company: "Unitree",
    name: "G1 / Go2 / B2",
    task: "公开硬件销售与产品披露",
    source: "Unitree 官网与公开披露",
    asset: "assets/official-g1-hero-original.jpg",
    accent: BLUE,
    objectPosition: "center 30%"
  }
];

const CaptionLayer: React.FC<{ beatStartSec: number }> = ({ beatStartSec }) => {
  const second = beatStartSec + useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: WHITE, background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};

const SourceBadge: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", right: 56, top: 118, zIndex: 40, maxWidth: 460, padding: "11px 15px", color: WHITE, background: "rgba(4,12,18,.88)", borderLeft: `6px solid ${LIME}`, fontFamily: FONT, fontSize: 18, fontWeight: 720, lineHeight: 1.35, textAlign: "right" }}>{children}</div>
);

const stageOpacity = (frame: number) => interpolate(frame, [0, 8], [0, 1], clamp);

const RouteBridge: React.FC<{ opacity: number; accent: string }> = ({ opacity, accent }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", opacity, pointerEvents: "none" }}>
    <div style={{ position: "relative", width: 700, height: 80 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 38, height: 3, background: LINE }} />
      <div style={{ position: "absolute", left: 104, top: 24, width: 30, height: 30, borderRadius: "50%", background: accent, boxShadow: `0 0 24px ${accent}` }} />
      <div style={{ position: "absolute", right: 104, top: 24, width: 30, height: 30, borderRadius: "50%", background: accent, boxShadow: `0 0 24px ${accent}` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 66, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 760, textAlign: "center" }}>海外路线</div>
    </div>
  </div>
);

const OverviewStage: React.FC<{ localFrame: number; immediateObjects: boolean }> = ({ localFrame, immediateObjects }) => {
  const title = eased(localFrame, 8, 18);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 74% 18%, rgba(56,188,167,.15), transparent 32%), radial-gradient(circle at 18% 86%, rgba(200,243,71,.10), transparent 28%)" }} />
      <div style={{ position: "absolute", left: 72, top: 64, zIndex: 10, color: WHITE, fontFamily: FONT, opacity: title, transform: `translateY(${(1 - title) * 18}px)` }}>
        <div style={{ color: LIME, fontSize: 25, fontWeight: 880 }}>海外比较</div>
        <div style={{ marginTop: 12, fontSize: 62, fontWeight: 930, lineHeight: 1.06 }}>先把公开产品路线看清</div>
        <div style={{ marginTop: 16, color: MUTED, fontSize: 25, fontWeight: 720 }}>Atlas、Optimus、Figure：先比任务，不把它们排成经营总榜。</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 304, height: 372, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
        {routes.slice(0, 3).map((route, index) => {
          // The current-timing cut must establish actual products from frame zero.
          const entered = immediateObjects ? 1 : eased(localFrame, 38 + index * 26, 18);
          return <div key={route.company} style={{ position: "relative", overflow: "hidden", background: PANEL, borderTop: `7px solid ${route.accent}`, opacity: entered, transform: `translateY(${(1 - entered) * 26}px)` }}>
            <Img src={asset(route.asset)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: route.objectPosition, transform: `scale(${1.035 - entered * .035})` }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg, rgba(3,10,16,.92), rgba(3,10,16,.10) 72%)" }} />
            <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, color: WHITE, fontFamily: FONT }}><div style={{ color: route.accent, fontSize: 20, fontWeight: 850 }}>{route.company}</div><div style={{ marginTop: 7, fontSize: 35, fontWeight: 920 }}>{route.name}</div></div>
          </div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 204, color: MUTED, fontFamily: FONT, fontSize: 19, fontWeight: 700 }}>事实对象：各公司官网公开产品页或官方产品图。画面只建立公开路线。</div>
      <SourceBadge>不同公司的产品、披露范围与经营口径并不相同。这里先只看公开产品路线。</SourceBadge>
    </AbsoluteFill>
  );
};

const ObjectStage: React.FC<{ route: Route; index: number; localFrame: number; duration: number; immediateObject: boolean }> = ({ route, index, localFrame, duration, immediateObject }) => {
  const imageScale = interpolate(localFrame, [0, Math.max(1, duration - 8)], [1.045, 1], clamp);
  const panel = eased(localFrame, 10, 18);
  const entry = immediateObject ? 1 : stageOpacity(localFrame);
  const exit = immediateObject ? 0 : eased(localFrame, duration - 11, 10);
  const contentOpacity = entry * (1 - exit);
  const bridgeOpacity = Math.max(1 - entry, exit);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity: contentOpacity }}>
        <Img src={asset(route.asset)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: route.objectPosition, transform: `scale(${imageScale})` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(3,12,18,.93) 0%, rgba(3,12,18,.60) 38%, rgba(3,12,18,.08) 76%, rgba(3,12,18,.46) 100%)" }} />
        <div style={{ position: "absolute", left: 72, top: 62, width: 680, color: WHITE, fontFamily: FONT, opacity: panel, transform: `translateY(${(1 - panel) * 18}px)` }}>
          <div style={{ color: route.accent, fontSize: 25, fontWeight: 880 }}>海外路线｜真实对象 {index + 1} / 3</div>
          <div style={{ marginTop: 18, fontSize: 66, fontWeight: 930, lineHeight: 1.05 }}>{route.company}<br />{route.name}</div>
          <div style={{ marginTop: 28, width: 90, height: 6, background: route.accent }} />
          <div style={{ marginTop: 27, maxWidth: 560, fontSize: 32, fontWeight: 820, lineHeight: 1.28 }}>{route.task}</div>
        </div>
        <div style={{ position: "absolute", left: 72, bottom: 208, padding: "13px 17px", color: MUTED, background: "rgba(3,10,16,.86)", borderLeft: `5px solid ${route.accent}`, fontFamily: FONT, fontSize: 20, fontWeight: 720 }}>事实对象：{route.source}</div>
        <SourceBadge>官网公开页面或官方图只建立产品路线，不证明客户效果、出货、收入或利润。</SourceBadge>
      </div>
      <RouteBridge opacity={bridgeOpacity} accent={route.accent} />
    </AbsoluteFill>
  );
};

const RouteAxisStage: React.FC<{ localFrame: number; duration: number; immediateState: boolean }> = ({ localFrame, duration, immediateState }) => {
  // The current-clock cut opens this editorial summary on a real established object,
  // not on an empty title/axis setup frame.
  const axis = immediateState ? 1 : eased(localFrame, 4, 18);
  const boundary = eased(localFrame, 102, 18);
  const opacity = immediateState ? 1 : stageOpacity(localFrame);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, opacity }}>
      <div style={{ position: "absolute", left: 72, top: 48, color: WHITE, fontFamily: FONT }}>
        <div style={{ color: CORAL, fontSize: 24, fontWeight: 860 }}>海外路线</div>
        <div style={{ marginTop: 10, fontSize: 54, fontWeight: 920, lineHeight: 1.08 }}>先比任务，不做经营排名</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 158, height: 4, background: LINE }}><div style={{ width: `${axis * 100}%`, height: "100%", background: CORAL }} /></div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 190, display: "grid", gap: 17 }}>
        {routes.map((route, index) => {
          const entered = immediateState && index === 0 ? 1 : eased(localFrame, 24 + index * 20, 16);
          return <div key={route.company} style={{ height: 110, display: "grid", gridTemplateColumns: "158px 280px 1fr 360px", alignItems: "center", overflow: "hidden", color: WHITE, background: PANEL, borderLeft: `8px solid ${route.accent}`, opacity: entered, transform: `translateX(${(1 - entered) * 32}px)` }}>
            <Img src={asset(route.asset)} style={{ width: 158, height: 110, objectFit: "cover", objectPosition: route.objectPosition }} />
            <div style={{ paddingLeft: 24, fontFamily: FONT }}><div style={{ color: route.accent, fontSize: 19, fontWeight: 840 }}>{route.company}</div><div style={{ marginTop: 5, fontSize: 29, fontWeight: 900 }}>{route.name}</div></div>
            <div style={{ padding: "0 26px", fontFamily: FONT, fontSize: 25, fontWeight: 780 }}>{route.task}</div>
            <div style={{ paddingRight: 25, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.32, textAlign: "right" }}>{route.source}</div>
          </div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 738, minHeight: 102, padding: "20px 28px", boxSizing: "border-box", display: "flex", justifyContent: "space-between", alignItems: "center", color: WHITE, background: "#0b2030", borderLeft: `8px solid ${LIME}`, opacity: boundary, transform: `translateY(${(1 - boundary) * 18}px)`, fontFamily: FONT }}>
        <span style={{ fontSize: 29, fontWeight: 880 }}>缺少一套可与宇树直接并列的机器人业务财务口径</span>
        <span style={{ padding: "12px 19px", color: NAVY, background: LIME, fontSize: 26, fontWeight: 930 }}>不做经营排名</span>
      </div>
      <div style={{ position: "absolute", left: 72, bottom: 185, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 680 }}>任务轴为编辑整理；事实对象来自各公司公开页面或官方图，财务边界以口播限定为准。</div>
      <SourceBadge>Tesla、Boston Dynamics、Figure、Unitree：公开产品或公司页面。不同公司、口径和阶段不可排成总榜。</SourceBadge>
      </div>
      <RouteBridge opacity={1 - opacity} accent={CORAL} />
    </AbsoluteFill>
  );
};

export const UnitreeOverseasRoutesPilotV1: React.FC<{ showCaptions?: boolean; variant?: PilotVariant; currentClock?: "v9" | "v10" }> = ({ showCaptions = true, variant = "legacy", currentClock = "v9" }) => {
  const frame = useCurrentFrame();
  const current = variant === "current";
  const beatStartSec = current ? currentClock === "v10" ? 245.181 : 236.953 : BEAT_START_SEC;
  // Current v5 narration boundaries: overview / Atlas / Optimus / Figure / route boundary.
  // These cuts deliberately follow the reviewed sentence timings rather than the legacy clock.
  const overviewEnd = current ? 233 : 220;
  const atlasEnd = current ? 359 : 342;
  const optimusEnd = current ? 470 : 447;
  const figureEnd = current ? 574 : 549;
  const totalFrames = current ? 754 : 727;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      {frame < overviewEnd ? <OverviewStage localFrame={frame} immediateObjects={current} /> : null}
      {frame >= overviewEnd && frame < atlasEnd ? <ObjectStage route={routes[0]} index={0} localFrame={frame - overviewEnd} duration={atlasEnd - overviewEnd} immediateObject={current} /> : null}
      {frame >= atlasEnd && frame < optimusEnd ? <ObjectStage route={routes[1]} index={1} localFrame={frame - atlasEnd} duration={optimusEnd - atlasEnd} immediateObject={current} /> : null}
      {frame >= optimusEnd && frame < figureEnd ? <ObjectStage route={routes[2]} index={2} localFrame={frame - optimusEnd} duration={figureEnd - optimusEnd} immediateObject={current} /> : null}
      {frame >= figureEnd ? <RouteAxisStage localFrame={frame - figureEnd} duration={totalFrames - figureEnd} immediateState={current} /> : null}
      {showCaptions ? <CaptionLayer beatStartSec={beatStartSec} /> : null}
    </AbsoluteFill>
  );
};
