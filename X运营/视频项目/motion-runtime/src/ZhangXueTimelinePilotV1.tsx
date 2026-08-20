import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  Video
} from "remotion";
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-rebuild-v2.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#15201f";
const ROAD = "#293635";
const PAPER = "#e5edef";
const MIST = "#bfd0d3";
const COPPER = "#b77c4d";
const SAGE = "#4f927f";
const LIME = "#bdd45c";
const WHITE = "#ffffff";

type Caption = {
  startSec: number;
  endSec: number;
  text: string;
  displayLines: string[];
};

type Milestone = {
  year: string;
  title: string;
  detail: string;
  source: string;
  tone: string;
  x: number;
  y: number;
  enterFrame: number;
};

type RiderSpec = {
  label: string;
  file: string;
  from: [number, number];
  to: [number, number];
  startFrame: number;
  endFrame: number;
  leaveFrame: number;
  width: number;
};

const captions = captionsSource.segments as Caption[];
const media = (file: string) => staticFile(`zhangxue-timeline-pilot/${file}`);

const milestones: Milestone[] = [
  {
    year: "2017",
    title: "凯越机车",
    detail: "与合伙人共同创立",
    source: "来源：中国青年网转述总台报道",
    tone: COPPER,
    x: 388,
    y: 675,
    enterFrame: 18
  },
  {
    year: "2023",
    title: "达喀尔",
    detail: "三辆赛车全部完赛",
    source: "来源：Dakar 官方 2025 回顾",
    tone: COPPER,
    x: 710,
    y: 546,
    enterFrame: 132
  },
  {
    year: "2024.04",
    title: "重庆｜ZXMOTO",
    detail: "张雪机车成立",
    source: "来源：证券日报报道（福建国资委转载）",
    tone: SAGE,
    x: 1070,
    y: 430,
    enterFrame: 292
  },
  {
    year: "2026.01",
    title: "A 轮",
    detail: "浙创投领投",
    source: "来源：证券日报报道",
    tone: SAGE,
    x: 1300,
    y: 372,
    enterFrame: 358
  },
  {
    year: "2026.03.28–29",
    title: "WorldSSP",
    detail: "葡萄牙站两场胜利",
    source: "来源：WorldSBK 官方赛报",
    tone: LIME,
    x: 1570,
    y: 310,
    enterFrame: 400
  }
];

const riders: RiderSpec[] = [
  {
    label: "少年｜修车",
    file: "concept-zhangxue-stage-teen-20260817.png",
    from: [126, 750],
    to: [430, 700],
    startFrame: 0,
    endFrame: 126,
    leaveFrame: 130,
    width: 370
  },
  {
    label: "青年｜造车",
    file: "concept-zhangxue-stage-young-adult-20260817.png",
    from: [462, 650],
    to: [1090, 448],
    startFrame: 142,
    endFrame: 280,
    leaveFrame: 292,
    width: 378
  },
  {
    label: "当前阶段｜继续向前",
    file: "concept-zhangxue-stage-current-20260817.png",
    from: [1110, 452],
    to: [1576, 330],
    startFrame: 304,
    endFrame: 392,
    leaveFrame: 395,
    width: 386
  }
];

const reveal = (frame: number, from: number, duration = 16) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const travel = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const TimelineRoad: React.FC = () => {
  const frame = useCurrentFrame();
  const pathProgress = travel(frame, 0, 420);
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <path d="M 86 770 C 260 776 286 676 388 675 S 602 610 710 546 S 916 468 1070 430 S 1190 400 1300 372 S 1460 334 1650 282" fill="none" stroke="#9eafb0" strokeWidth="98" strokeLinecap="round" />
      <path d="M 86 770 C 260 776 286 676 388 675 S 602 610 710 546 S 916 468 1070 430 S 1190 400 1300 372 S 1460 334 1650 282" fill="none" stroke={ROAD} strokeWidth="80" strokeLinecap="round" />
      <path d="M 86 770 C 260 776 286 676 388 675 S 602 610 710 546 S 916 468 1070 430 S 1190 400 1300 372 S 1460 334 1650 282" fill="none" stroke={PAPER} strokeWidth="4" strokeLinecap="round" strokeDasharray="20 18" opacity=".72" />
      <path d="M 86 770 C 260 776 286 676 388 675 S 602 610 710 546 S 916 468 1070 430 S 1190 400 1300 372 S 1460 334 1650 282" fill="none" stroke={LIME} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - pathProgress} />
    </svg>
  );
};

const MilestoneFlag: React.FC<{ item: Milestone }> = ({ item }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, item.enterFrame, 14);
  return (
    <div style={{ position: "absolute", left: item.x - 4, top: item.y - 66, zIndex: 20, opacity: entered, transform: `translateY(${(1 - entered) * 12}px)`, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ width: 8, height: 74, background: item.tone }} />
      <div style={{ position: "absolute", left: 8, top: 0, width: 38, height: 27, color: WHITE, background: item.tone, fontSize: 14, fontWeight: 900, lineHeight: "27px", textAlign: "center" }}>{item.year.slice(2, 4)}</div>
      <div style={{ position: "absolute", left: -12, bottom: -8, width: 32, height: 32, borderRadius: "50%", background: item.tone, border: `7px solid ${PAPER}`, boxSizing: "border-box" }} />
    </div>
  );
};

const MovingRider: React.FC<{ item: RiderSpec }> = ({ item }) => {
  const frame = useCurrentFrame();
  const enter = reveal(frame, item.startFrame, 10);
  const leave = reveal(frame, item.leaveFrame, 12);
  const progress = travel(frame, item.startFrame, item.endFrame);
  const x = interpolate(progress, [0, 1], [item.from[0], item.to[0]]);
  const y = interpolate(progress, [0, 1], [item.from[1], item.to[1]]);
  const opacity = enter * (1 - leave);
  return (
    <div style={{ position: "absolute", left: x - item.width / 2, top: y - 272, zIndex: 24, width: item.width, opacity, transform: `translateY(${(1 - enter) * 14}px)` }}>
      <Img src={media(item.file)} style={{ display: "block", width: "100%", height: "auto" }} />
      <div style={{ position: "absolute", left: 24, bottom: 24, padding: "6px 9px", color: WHITE, background: "rgba(15, 31, 30, .86)", fontFamily: FONT, fontSize: 16, fontWeight: 820, lineHeight: 1 }}>{item.label}</div>
    </div>
  );
};

const SourceLine: React.FC = () => {
  const frame = useCurrentFrame();
  const active = milestones.reduce((last, item) => (frame >= item.enterFrame ? item : last), milestones[0]);
  const raceHide = reveal(frame, 390, 10);
  const opacity = reveal(frame, 8, 12) * (1 - raceHide);
  return (
    <div style={{ position: "absolute", left: 74, top: 168, zIndex: 30, width: 528, opacity, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: active.tone, fontSize: 17, fontWeight: 900 }}><span style={{ display: "block", width: 30, height: 4, background: active.tone }} />事实锚点</div>
      <div style={{ marginTop: 8, color: INK, fontSize: 29, fontWeight: 900, lineHeight: 1.16 }}>{active.year}｜{active.title}</div>
      <div style={{ marginTop: 6, color: "#405959", fontSize: 20, fontWeight: 820, lineHeight: 1.28 }}>{active.detail}</div>
      <div style={{ marginTop: 7, color: "#607777", fontSize: 16, fontWeight: 740, lineHeight: 1.34 }}>{active.source}</div>
    </div>
  );
};

const RaceWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const open = reveal(frame, 400, 20);
  const videoWidth = 390 + open * 750;
  const videoLeft = 1150 - open * 1070;
  const videoTop = 490 - open * 252;
  return (
    <>
      <div style={{ position: "absolute", left: videoLeft, top: videoTop, zIndex: 50, width: videoWidth, aspectRatio: "16 / 9", overflow: "hidden", opacity: open, background: "#05090a", border: `3px solid ${LIME}`, boxShadow: "0 24px 52px rgba(9, 22, 22, .32)" }}>
        <Video src={media("worldssp-race2-8.0-15.4-left-anchor-safe-hold.mp4")} volume={0} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 1246, top: 248, zIndex: 52, width: 566, opacity: open, color: INK, fontFamily: FONT, pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: SAGE, fontSize: 18, fontWeight: 900 }}><span style={{ display: "block", width: 34, height: 4, background: SAGE }} />官方资料窗口</div>
        <div style={{ marginTop: 11, color: INK, fontSize: 44, fontWeight: 930, lineHeight: 1.04 }}>WorldSSP<br />葡萄牙站两胜</div>
        <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid #9eb3b5", color: "#405a5a", fontSize: 21, fontWeight: 750, lineHeight: 1.42 }}>2026.03.28–29<br />Debise 驾驶 820RR<br />ZXMOTO Factory Evan Bros Racing</div>
        <div style={{ marginTop: 22, color: "#647d7d", fontSize: 16, fontWeight: 690, lineHeight: 1.36 }}>车手负责驾驶，张雪是品牌创始人。</div>
      </div>
    </>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const raceWindow = frame >= 400;
  const lines = caption.displayLines.map((line) => formatCaptionForDisplay(line));
  return (
    <div style={{ position: "absolute", zIndex: 80, left: raceWindow ? 1238 : 154, right: raceWindow ? 72 : 154, top: raceWindow ? 716 : undefined, bottom: raceWindow ? undefined : 48, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: raceWindow ? 600 : 1500, padding: raceWindow ? "16px 20px 18px" : "17px 30px 19px", color: WHITE, background: "rgba(8, 22, 22, .92)", fontFamily: FONT, fontSize: raceWindow ? 39 : 50, fontWeight: 880, lineHeight: 1.18, letterSpacing: 0, textAlign: "center", boxShadow: "0 8px 24px rgba(10, 20, 20, .22)" }}>
        {lines.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}
      </div>
    </div>
  );
};

export const ZhangXueTimelinePilotV1: React.FC = () => {
  const frame = useCurrentFrame();
  const header = reveal(frame, 0, 14);
  const raceOpen = reveal(frame, 400, 20);
  const timelineHide = reveal(frame, 390, 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: PAPER }}>
      <Audio src={media("narration.mp3")} />
      <Sequence from={130}><Audio src={media("sfx-kove-branch-whoosh.mp3")} volume={0.05} /></Sequence>
      <Sequence from={404}><Audio src={media("sfx-worldssp-impact.mp3")} volume={0.05} /></Sequence>
      <div style={{ position: "absolute", inset: 0, background: "#d7e3e5" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 148, background: PAPER }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 218, background: "#cadbdd" }} />
      <div style={{ position: "absolute", left: 74, top: 52, zIndex: 30, opacity: header * (1 - timelineHide), transform: `translateY(${(1 - header) * 14}px)`, color: INK, fontFamily: FONT, pointerEvents: "none" }}>
        <div style={{ color: SAGE, fontSize: 19, fontWeight: 900 }}>张雪｜人物路径</div>
        <div style={{ marginTop: 7, fontSize: 46, fontWeight: 930, lineHeight: 1.05 }}>一辆车，往前走</div>
      </div>
      <div style={{ position: "absolute", right: 76, top: 66, zIndex: 30, opacity: header * (1 - timelineHide), color: "#58706f", fontFamily: FONT, fontSize: 17, fontWeight: 760, pointerEvents: "none" }}>概念人物动画｜事实由节点资料单独建立</div>
      <div style={{ opacity: 1 - timelineHide }}>
        <TimelineRoad />
        {milestones.map((item) => <MilestoneFlag key={item.year} item={item} />)}
        {riders.map((item) => <MovingRider key={item.file} item={item} />)}
        <SourceLine />
      </div>
      <RaceWindow />
      <CaptionLayer />
    </AbsoluteFill>
  );
};
