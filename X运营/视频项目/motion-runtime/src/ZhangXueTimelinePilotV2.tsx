import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame
} from "remotion";
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-pixel-rider-v2.json";
import timelineSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/timeline-pixel-rider-v2.json";

const FPS = 30;
const ROAD_Y = 665;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#172523";
const ROAD = "#2a3935";
const PAPER = "#e8f0ed";
const PALE_SAGE = "#d6e2d9";
const SAGE = "#407960";
const MOSS = "#739b58";
const COPPER = "#b47c4c";
const WHITE = "#ffffff";

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
};

type Milestone = {
  year: string;
  title: string;
  detail: string;
  source: string;
  x: number;
  enterFrame: number;
  tone: string;
};

type Rider = {
  id: string;
  file: string;
  label: string;
  from: number;
  to: number;
  startFrame: number;
  endFrame: number;
  width: number;
};

const timeline = timelineSource as { durationSec: number; fps: number };
const captions = captionsSource.segments as Caption[];
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v2/${file}`);

export const PIXEL_RIDER_V2_DURATION_FRAMES = Math.ceil(timeline.durationSec * timeline.fps);

const milestones: Milestone[] = [
  { year: "2006", title: "车队愿望", detail: "19 岁，想进摩托车队", source: "2006 年原始采访", x: 240, enterFrame: 0, tone: MOSS },
  { year: "2009–2013", title: "车队｜工厂｜造车", detail: "职业车队、浙江工厂、重庆", source: "中国青年网转述总台报道", x: 500, enterFrame: 125, tone: SAGE },
  { year: "2017", title: "共同创立凯越", detail: "张雪与合伙人", source: "中国青年网转述总台报道", x: 760, enterFrame: 328, tone: COPPER },
  { year: "2023", title: "达喀尔", detail: "凯越三辆赛车完成比赛", source: "Dakar 官方回顾", x: 1020, enterFrame: 445, tone: COPPER },
  { year: "2024.04", title: "重庆｜张雪机车", detail: "公司成立", source: "证券日报报道（福建国资委转载）", x: 1280, enterFrame: 560, tone: SAGE },
  { year: "2026.03", title: "WorldSSP", detail: "葡萄牙站两场胜利", source: "WorldSBK 官方赛报", x: 1535, enterFrame: 685, tone: MOSS }
];

const riders: Rider[] = [
  { id: "teen", file: "concept-zhangxue-pixel-stage-teen-repair-v2-20260817.png", label: "少年｜修车", from: 68, to: 240, startFrame: 0, endFrame: 104, width: 132 },
  { id: "rider-2006", file: "concept-zhangxue-pixel-stage-2006-rider-v2-20260817.png", label: "19 岁｜通勤车", from: 252, to: 500, startFrame: 116, endFrame: 208, width: 140 },
  { id: "builder", file: "concept-zhangxue-pixel-stage-young-builder-v2-20260817.png", label: "青年｜造车", from: 512, to: 760, startFrame: 220, endFrame: 348, width: 146 },
  { id: "kove", file: "concept-zhangxue-pixel-stage-kove-era-v2-20260817.png", label: "创业｜越野车", from: 772, to: 1020, startFrame: 360, endFrame: 462, width: 148 },
  { id: "street", file: "concept-zhangxue-pixel-stage-current-street-v2-20260817.png", label: "再造车｜街车", from: 1032, to: 1280, startFrame: 474, endFrame: 578, width: 150 },
  { id: "sport", file: "concept-zhangxue-pixel-stage-current-sport-v2-20260817.png", label: "当前｜运动型", from: 1292, to: 1535, startFrame: 590, endFrame: 704, width: 156 }
];

const entered = (frame: number, from: number, duration = 14) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const progress = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const TimelineRoad: React.FC = () => {
  const frame = useCurrentFrame();
  const trail = progress(frame, 0, 704);
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
      <path d={`M 70 ${ROAD_Y} L 1765 ${ROAD_Y}`} fill="none" stroke="#b9cbc1" strokeWidth="82" strokeLinecap="round" />
      <path d={`M 70 ${ROAD_Y} L 1765 ${ROAD_Y}`} fill="none" stroke={ROAD} strokeWidth="66" strokeLinecap="round" />
      <path d={`M 70 ${ROAD_Y} L 1765 ${ROAD_Y}`} fill="none" stroke="#eef4e8" strokeWidth="3" strokeDasharray="18 16" opacity="0.72" />
      <path d={`M 70 ${ROAD_Y} L 1765 ${ROAD_Y}`} fill="none" stroke={MOSS} strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - trail} />
    </svg>
  );
};

const Checkpoint: React.FC<{ item: Milestone }> = ({ item }) => {
  const frame = useCurrentFrame();
  const opacity = entered(frame, item.enterFrame, 12);
  return (
    <div style={{ position: "absolute", left: item.x - 2, top: ROAD_Y - 58, zIndex: 12, opacity, transform: `translateY(${(1 - opacity) * 10}px)`, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ width: 6, height: 70, background: item.tone }} />
      <div style={{ position: "absolute", left: 6, top: 0, width: 48, height: 25, background: item.tone, color: WHITE, fontSize: 14, fontWeight: 900, lineHeight: "25px", textAlign: "center" }}>{item.year.slice(2, 4)}</div>
      <div style={{ position: "absolute", left: -8, top: 53, width: 24, height: 24, border: `5px solid ${PAPER}`, boxSizing: "border-box", background: item.tone }} />
      <div style={{ position: "absolute", top: 88, left: -42, width: 174, color: INK, fontSize: 16, fontWeight: 900, lineHeight: 1.18, textAlign: "left" }}>
        <div>{item.year}</div>
        <div style={{ marginTop: 3, color: "#47605a", fontSize: 14, fontWeight: 760 }}>{item.title}</div>
      </div>
    </div>
  );
};

const PassingRider: React.FC<{ item: Rider }> = ({ item }) => {
  const frame = useCurrentFrame();
  if (frame < item.startFrame || frame > item.endFrame) return null;
  const distance = progress(frame, item.startFrame, item.endFrame);
  const x = interpolate(distance, [0, 1], [item.from, item.to]);
  const step = Math.sin((frame - item.startFrame) * 0.58) * 1.3;
  const fade = entered(frame, item.startFrame, 6) * (1 - entered(frame, item.endFrame - 2, 4));
  return (
    <div style={{ position: "absolute", left: x - item.width / 2, top: ROAD_Y - 188 + step, zIndex: 25, width: item.width, opacity: fade, pointerEvents: "none" }}>
      <Img src={media(item.file)} style={{ display: "block", width: "100%", height: "auto", imageRendering: "pixelated" }} />
      <div style={{ position: "absolute", left: "50%", bottom: 2, transform: "translateX(-50%)", padding: "4px 7px", color: WHITE, background: "rgba(20, 36, 31, .9)", fontFamily: FONT, fontSize: 13, fontWeight: 850, lineHeight: 1, whiteSpace: "nowrap" }}>{item.label}</div>
    </div>
  );
};

const FactPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const active = milestones.reduce((last, item) => (frame >= item.enterFrame ? item : last), milestones[0]);
  const hide = entered(frame, 704, 18);
  return (
    <div style={{ position: "absolute", left: 76, top: 174, zIndex: 30, width: 548, opacity: 1 - hide, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: active.tone, fontSize: 16, fontWeight: 900 }}><span style={{ width: 34, height: 4, background: active.tone }} />事实节点</div>
      <div style={{ marginTop: 10, color: INK, fontSize: 39, fontWeight: 930, lineHeight: 1.08 }}>{active.year}</div>
      <div style={{ marginTop: 5, color: INK, fontSize: 26, fontWeight: 880, lineHeight: 1.2 }}>{active.title}</div>
      <div style={{ marginTop: 8, color: "#466059", fontSize: 19, fontWeight: 760, lineHeight: 1.35 }}>{active.detail}</div>
      <div style={{ marginTop: 10, color: "#657b73", fontSize: 14, fontWeight: 710, lineHeight: 1.4 }}>来源：{active.source}</div>
    </div>
  );
};

const WorldSspWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const open = entered(frame, 720, 18);
  const photoWidth = interpolate(open, [0, 1], [300, 860]);
  const photoLeft = interpolate(open, [0, 1], [1390, 86]);
  return (
    <div style={{ opacity: open, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: photoLeft, top: 164, zIndex: 42, width: photoWidth, height: photoWidth * 0.5625, overflow: "hidden", background: "#12211f", border: `3px solid ${MOSS}` }}>
        <Img src={media("worldsbk-race2-zxmoto-official-quiet-evidence.jpg")} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 1032, top: 184, zIndex: 44, width: 720, color: INK, fontFamily: FONT }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: MOSS, fontSize: 17, fontWeight: 900 }}><span style={{ width: 34, height: 4, background: MOSS }} />官方资料窗</div>
        <div style={{ marginTop: 11, fontSize: 46, fontWeight: 930, lineHeight: 1.06 }}>WorldSSP<br />葡萄牙站两场胜利</div>
        <div style={{ marginTop: 20, paddingTop: 14, borderTop: "1px solid #aabeb3", color: "#405a51", fontSize: 21, fontWeight: 770, lineHeight: 1.43 }}>2026.03.28–29<br />Debise 驾驶 ZXMOTO 820RR<br />ZXMOTO Factory Evan Bros Racing</div>
        <div style={{ marginTop: 18, color: "#60776d", fontSize: 16, fontWeight: 710, lineHeight: 1.38 }}>820RR 是三缸运动车型。驾驶者是 Debise，张雪是品牌创始人。</div>
        <div style={{ marginTop: 16, color: "#71877e", fontSize: 14, fontWeight: 680 }}>图片与赛果来源：WorldSBK 官方</div>
      </div>
    </div>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, bottom: 52, zIndex: 80, color: WHITE, fontFamily: FONT, fontSize: 46, fontWeight: 900, lineHeight: 1.22, letterSpacing: 0, textAlign: "center", textShadow: "0 3px 0 #152421, 3px 0 0 #152421, -3px 0 0 #152421, 0 -3px 0 #152421, 0 8px 18px rgba(0, 0, 0, .32)", pointerEvents: "none" }}>
      {caption.displayLines.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}
    </div>
  );
};

export const ZhangXueTimelinePilotV2: React.FC = () => {
  const frame = useCurrentFrame();
  const header = entered(frame, 0, 12);
  const routeFade = entered(frame, 704, 18);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: PAPER }}>
      <Audio src={media("narration-pixel-rider-v2.mp3")} />
      <div style={{ position: "absolute", inset: 0, background: PAPER }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: "#f5f8f4" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 374, background: PALE_SAGE }} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.56 }}>
        <path d="M0 390 L280 298 L560 410 L835 250 L1160 395 L1460 275 L1920 416 L1920 520 L0 520 Z" fill="#d7e4dc" />
        <path d="M0 500 L210 406 L465 494 L760 368 L1060 497 L1395 401 L1700 487 L1920 430 L1920 566 L0 566 Z" fill="#c6d8cd" />
      </svg>
      <div style={{ position: "absolute", left: 74, top: 50, zIndex: 35, opacity: header * (1 - routeFade), transform: `translateY(${(1 - header) * 12}px)`, color: INK, fontFamily: FONT }}>
        <div style={{ color: SAGE, fontSize: 18, fontWeight: 900 }}>张雪｜人物路径</div>
        <div style={{ marginTop: 7, fontSize: 43, fontWeight: 930, lineHeight: 1.05 }}>从 2006 年开始往前走</div>
      </div>
      <div style={{ position: "absolute", right: 76, top: 68, zIndex: 35, width: 430, opacity: header * (1 - routeFade), color: "#5d746b", fontFamily: FONT, fontSize: 15, fontWeight: 720, lineHeight: 1.38, textAlign: "right" }}>概念年龄层与通用车演进<br />事实车型和赛事由资料窗单独建立</div>
      <div style={{ opacity: 1 - routeFade }}>
        <TimelineRoad />
        {milestones.map((item) => <Checkpoint key={item.year} item={item} />)}
        {riders.map((item) => <PassingRider key={item.id} item={item} />)}
        <FactPanel />
      </div>
      <WorldSspWindow />
      <CaptionLayer />
    </AbsoluteFill>
  );
};
