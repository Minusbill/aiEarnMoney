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
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-pixel-rider-v4.json";
import timelineSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/timeline-pixel-rider-v4.json";

const FPS = 30;
const ROAD_Y = 722;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#172523";
const PAPER = "#e8f0ed";
const PALE_SAGE = "#d6e2d9";
const ROAD = "#293a35";
const SAGE = "#407960";
const MOSS = "#739b58";
const COPPER = "#b47c4c";
const WHITE = "#ffffff";

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
};

type Stage = {
  id: string;
  year: string;
  age: string;
  title: string;
  detail: string;
  role: string;
  vehicle: string;
  vehicleBoundary: string;
  source: string;
  file: string;
  from: number;
  to: number;
  startFrame: number;
  endFrame: number;
  height: number;
  tone: string;
  scene: "garage" | "team" | "blueprint" | "rally" | "factory" | "finish";
};

const timeline = timelineSource as { durationSec: number; fps: number };
const captions = captionsSource.segments as Caption[];
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v4/${file}`);

export const PIXEL_RIDER_V4_DURATION_FRAMES = Math.ceil(timeline.durationSec * timeline.fps);

const stages: Stage[] = [
  {
    id: "2006",
    year: "2006",
    age: "19 岁",
    title: "修车行里的车队愿望",
    detail: "想争取一次进入车队的机会",
    role: "张雪本人｜青年修车人",
    vehicle: "旧摩托｜无名概念车",
    vehicleBoundary: "原始采访只建立修车行与车队愿望，具体车型未公开。",
    source: "2006 年原始采访",
    file: "concept-zhangxue-pixel-stage-teen-v4-20260817.png",
    from: 120,
    to: 350,
    startFrame: 0,
    endFrame: 125,
    height: 218,
    tone: MOSS,
    scene: "garage"
  },
  {
    id: "2009-2013",
    year: "2009–2013",
    age: "二十多岁",
    title: "车手兼机械师",
    detail: "职业车队、浙江工厂、重庆",
    role: "张雪本人｜车手兼机械师",
    vehicle: "训练街车｜无名概念车",
    vehicleBoundary: "可核验的是职业车队、工厂和造车经历，个人座驾型号未公开。",
    source: "中国青年网转述总台报道",
    file: "concept-zhangxue-pixel-stage-2006-v4-20260817.png",
    from: 350,
    to: 630,
    startFrame: 125,
    endFrame: 328,
    height: 224,
    tone: SAGE,
    scene: "team"
  },
  {
    id: "2017",
    year: "2017",
    age: "三十岁前后",
    title: "共同创立凯越",
    detail: "张雪与合伙人共同创业",
    role: "张雪｜创业者",
    vehicle: "研发样车｜无名概念车",
    vehicleBoundary: "这里讲共同创业与造车，不把画中的车写成张雪实际座驾。",
    source: "中国青年网转述总台报道",
    file: "concept-zhangxue-pixel-stage-2013-v4-20260817.png",
    from: 630,
    to: 890,
    startFrame: 328,
    endFrame: 444,
    height: 224,
    tone: COPPER,
    scene: "blueprint"
  },
  {
    id: "2023",
    year: "2023",
    age: "三十多岁",
    title: "凯越达喀尔",
    detail: "三辆赛车完成比赛",
    role: "凯越车手团队｜非张雪驾驶",
    vehicle: "越野赛车｜无名概念车",
    vehicleBoundary: "这是凯越与车手团队节点；2023 同届实际车型待补证，不能画成张雪参赛。",
    source: "Dakar 官方回顾",
    file: "concept-zhangxue-pixel-stage-kove-team-v4-20260817.png",
    from: 890,
    to: 1160,
    startFrame: 444,
    endFrame: 561,
    height: 232,
    tone: COPPER,
    scene: "rally"
  },
  {
    id: "2024",
    year: "2024.04",
    age: "三十多岁",
    title: "重庆｜张雪机车",
    detail: "公司成立，重新造车",
    role: "张雪｜品牌创始人",
    vehicle: "工程样车｜无名概念车",
    vehicleBoundary: "成立节点由报道建立；画面只解释重新造车，不表示具体产品或驾驶行为。",
    source: "证券日报报道（福建国资委转载）",
    file: "concept-zhangxue-pixel-stage-founder-v4-20260817.png",
    from: 1160,
    to: 1430,
    startFrame: 561,
    endFrame: 686,
    height: 234,
    tone: SAGE,
    scene: "factory"
  },
  {
    id: "2026",
    year: "2026.03",
    age: "三十多岁",
    title: "WorldSSP",
    detail: "葡萄牙站两场分站胜利",
    role: "赛事车手 Debise｜非张雪驾驶",
    vehicle: "赛事资料 → ZXMOTO 820RR",
    vehicleBoundary: "概念精灵不代表 820RR；赛事资料窗才建立车手、车型、车队和赛果。",
    source: "WorldSBK 官方赛报",
    file: "concept-zhangxue-pixel-stage-sport-v4-20260817.png",
    from: 1430,
    to: 1714,
    startFrame: 686,
    endFrame: 770,
    height: 226,
    tone: MOSS,
    scene: "finish"
  }
];

const entered = (frame: number, from: number, duration = 12) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const progress = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const stagePresence = (frame: number, stage: Stage) => {
  return frame >= stage.startFrame && frame < stage.endFrame ? 1 : 0;
};

const PixelScene: React.FC<{ stage: Stage }> = ({ stage }) => {
  const frame = useCurrentFrame();
  const opacity = stagePresence(frame, stage);
  const center = (stage.from + stage.to) / 2;
  const common = { opacity, transform: `translateY(${(1 - opacity) * 14}px)` };

  if (stage.scene === "garage") {
    return (
      <div style={{ position: "absolute", left: center - 135, top: 394, width: 270, height: 166, zIndex: 6, ...common }}>
        <div style={{ position: "absolute", left: 31, top: 56, width: 208, height: 98, border: `5px solid ${SAGE}`, borderBottom: 0, background: "#d5e0d7" }} />
        <div style={{ position: "absolute", left: 14, top: 19, width: 242, height: 52, background: SAGE, clipPath: "polygon(50% 0,100% 100%,0 100%)" }} />
        <div style={{ position: "absolute", left: 98, top: 90, width: 72, height: 64, background: "#f4f7f2", border: `4px solid ${SAGE}` }} />
        <div style={{ position: "absolute", left: 197, top: 105, width: 37, height: 8, background: COPPER, transform: "rotate(-34deg)", transformOrigin: "left center" }} />
      </div>
    );
  }

  if (stage.scene === "team") {
    return (
      <div style={{ position: "absolute", left: center - 154, top: 398, width: 308, height: 170, zIndex: 6, ...common }}>
        <div style={{ position: "absolute", left: 36, top: 44, width: 5, height: 112, background: SAGE }} />
        <div style={{ position: "absolute", left: 41, top: 47, width: 67, height: 43, background: SAGE, clipPath: "polygon(0 0,100% 23%,0 54%)" }} />
        <div style={{ position: "absolute", left: 136, top: 59, width: 126, height: 94, border: `5px solid ${SAGE}`, background: "#d5e0d7" }} />
        <div style={{ position: "absolute", left: 158, top: 32, width: 10, height: 122, background: SAGE }} />
        <div style={{ position: "absolute", left: 191, top: 84, width: 42, height: 70, border: `4px solid ${SAGE}`, background: PAPER }} />
        <div style={{ position: "absolute", left: 241, top: 44, width: 7, height: 110, background: COPPER }} />
      </div>
    );
  }

  if (stage.scene === "blueprint") {
    return (
      <div style={{ position: "absolute", left: center - 152, top: 390, width: 304, height: 180, zIndex: 6, ...common }}>
        <div style={{ position: "absolute", left: 40, top: 44, width: 222, height: 122, border: `4px solid ${COPPER}`, background: "#f6f1e7", transform: "rotate(-4deg)" }} />
        <div style={{ position: "absolute", left: 77, top: 101, width: 130, height: 4, background: COPPER, transform: "rotate(-4deg)" }} />
        <div style={{ position: "absolute", left: 98, top: 78, width: 52, height: 28, border: `4px solid ${COPPER}`, borderRadius: 18 }} />
        <div style={{ position: "absolute", left: 145, top: 115, width: 4, height: 21, background: COPPER }} />
        <div style={{ position: "absolute", left: 213, top: 35, width: 9, height: 138, background: COPPER, transform: "rotate(22deg)" }} />
      </div>
    );
  }

  if (stage.scene === "rally") {
    return (
      <div style={{ position: "absolute", left: center - 165, top: 403, width: 330, height: 162, zIndex: 6, ...common }}>
        <svg width="330" height="162" viewBox="0 0 330 162" aria-hidden="true">
          <path d="M0 142 L77 77 L133 122 L209 46 L330 133 L330 162 L0 162 Z" fill="#b9cfbc" />
          <path d="M0 151 L94 104 L160 143 L259 80 L330 128 L330 162 L0 162 Z" fill="#98b19d" />
          <path d="M42 28 L42 122" stroke={COPPER} strokeWidth="5" />
          <path d="M46 29 L117 54 L46 76 Z" fill={COPPER} />
          <circle cx="246" cy="116" r="11" fill="#f4f0e8" stroke={COPPER} strokeWidth="5" />
          <circle cx="286" cy="116" r="11" fill="#f4f0e8" stroke={COPPER} strokeWidth="5" />
          <path d="M246 108 L266 89 L294 103 L298 112 L246 112 Z" fill={COPPER} />
        </svg>
      </div>
    );
  }

  if (stage.scene === "factory") {
    return (
      <div style={{ position: "absolute", left: center - 154, top: 388, width: 308, height: 182, zIndex: 6, ...common }}>
        <div style={{ position: "absolute", left: 35, top: 56, width: 235, height: 105, background: "#c7d8cc", border: `5px solid ${SAGE}` }} />
        <div style={{ position: "absolute", left: 52, top: 31, width: 74, height: 44, background: SAGE, clipPath: "polygon(0 100%,24% 0,55% 100%,76% 0,100% 100%)" }} />
        <div style={{ position: "absolute", left: 153, top: 19, width: 19, height: 142, background: SAGE }} />
        <div style={{ position: "absolute", left: 204, top: 85, width: 42, height: 50, border: `4px solid ${SAGE}`, background: PAPER }} />
        <div style={{ position: "absolute", left: 203, top: 50, width: 10, height: 18, background: COPPER }} />
        <div style={{ position: "absolute", left: 218, top: 32, width: 10, height: 36, background: COPPER, opacity: 0.74 }} />
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", left: center - 160, top: 392, width: 320, height: 176, zIndex: 6, ...common }}>
      <svg width="320" height="176" viewBox="0 0 320 176" aria-hidden="true">
        <path d="M41 145 L41 50 L113 50 L113 145" fill="none" stroke={MOSS} strokeWidth="8" />
        <path d="M48 50 L77 18 L106 50" fill="none" stroke={MOSS} strokeWidth="8" />
        <path d="M54 128 L102 128" stroke={MOSS} strokeWidth="4" strokeDasharray="9 7" />
        <path d="M180 139 L214 95 L236 121 L264 68 L307 139" fill="none" stroke="#97b89a" strokeWidth="10" strokeLinecap="round" />
        <circle cx="213" cy="121" r="10" fill="#f4f0e8" stroke={MOSS} strokeWidth="5" />
        <circle cx="268" cy="121" r="10" fill="#f4f0e8" stroke={MOSS} strokeWidth="5" />
        <path d="M212 113 L241 88 L278 106 L284 117 L212 117 Z" fill={MOSS} />
      </svg>
    </div>
  );
};

const TimelineRoad: React.FC = () => {
  const frame = useCurrentFrame();
  const trail = progress(frame, 0, 770);
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 8 }} aria-hidden="true">
      <path d={`M 86 ${ROAD_Y} L 1810 ${ROAD_Y}`} fill="none" stroke="#b9cbc1" strokeWidth="94" strokeLinecap="round" />
      <path d={`M 86 ${ROAD_Y} L 1810 ${ROAD_Y}`} fill="none" stroke={ROAD} strokeWidth="76" strokeLinecap="round" />
      <path d={`M 86 ${ROAD_Y} L 1810 ${ROAD_Y}`} fill="none" stroke="#edf5eb" strokeWidth="3" strokeDasharray="22 17" opacity="0.75" />
      <path d={`M 86 ${ROAD_Y} L 1810 ${ROAD_Y}`} fill="none" stroke={MOSS} strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - trail} />
    </svg>
  );
};

const Checkpoint: React.FC<{ stage: Stage; index: number }> = ({ stage, index }) => {
  const frame = useCurrentFrame();
  const markerX = stage.to;
  const opacity = entered(frame, stage.startFrame + 8, 10);
  return (
    <div style={{ position: "absolute", left: markerX - 6, top: ROAD_Y - 96, zIndex: 16, opacity, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ width: 8, height: 114, background: stage.tone }} />
      <div style={{ position: "absolute", left: -14, top: 0, width: 38, height: 26, color: WHITE, background: stage.tone, fontSize: 13, lineHeight: "26px", textAlign: "center", fontWeight: 900 }}>{stage.year.slice(2, 4)}</div>
      <div style={{ position: "absolute", left: -5, top: 82, width: 18, height: 18, background: stage.tone, border: `4px solid ${PAPER}`, boxSizing: "border-box" }} />
      {index === stages.length - 1 ? <div style={{ position: "absolute", left: -27, top: -42, color: stage.tone, fontSize: 15, fontWeight: 950 }}>FINISH</div> : null}
    </div>
  );
};

const PixelBurst: React.FC<{ stage: Stage }> = ({ stage }) => {
  const frame = useCurrentFrame();
  if (stage.id === "2026") return null;
  const opacity = interpolate(frame, [stage.endFrame - 4, stage.endFrame, stage.endFrame + 10], [0, 1, 0], clamp);
  const travel = interpolate(frame, [stage.endFrame - 4, stage.endFrame + 10], [0, 1], clamp);
  const pieces = [
    { x: -24, y: -32, size: 9 }, { x: -9, y: -46, size: 7 }, { x: 11, y: -38, size: 10 },
    { x: 28, y: -15, size: 7 }, { x: -31, y: -8, size: 8 }, { x: 2, y: -8, size: 11 },
    { x: -15, y: 12, size: 6 }, { x: 19, y: 14, size: 8 }
  ];
  return (
    <div style={{ position: "absolute", left: stage.to, top: ROAD_Y - 111, zIndex: 28, opacity, pointerEvents: "none" }}>
      {pieces.map((piece, index) => (
        <div
          key={`${stage.id}-piece-${index}`}
          style={{
            position: "absolute",
            width: piece.size,
            height: piece.size,
            background: stage.tone,
            transform: `translate(${piece.x * travel}px, ${piece.y * travel}px) rotate(${index % 2 === 0 ? 0 : 45}deg)`
          }}
        />
      ))}
    </div>
  );
};

const PassingRider: React.FC<{ stage: Stage }> = ({ stage }) => {
  const frame = useCurrentFrame();
  const opacity = stagePresence(frame, stage);
  if (opacity <= 0) return null;
  const travelEnds = stage.startFrame + Math.max(36, Math.round((stage.endFrame - stage.startFrame) * 0.76));
  const distance = progress(frame, stage.startFrame, travelEnds);
  const x = interpolate(distance, [0, 1], [stage.from, stage.to]);
  const bob = Math.sin((frame - stage.startFrame) * 0.38) * 1.4;
  return (
    <div style={{ position: "absolute", left: x, top: ROAD_Y - stage.height + bob, zIndex: 24, height: stage.height, opacity, pointerEvents: "none", transform: "translateX(-50%)" }}>
      <Img src={media(stage.file)} style={{ display: "block", height: "100%", width: "auto", imageRendering: "pixelated" }} />
      <div style={{ position: "absolute", left: "50%", bottom: -25, transform: "translateX(-50%)", padding: "5px 9px", color: WHITE, background: "rgba(23, 37, 35, .94)", fontFamily: FONT, fontSize: 14, fontWeight: 860, lineHeight: 1, whiteSpace: "nowrap" }}>{stage.vehicle}</div>
    </div>
  );
};

const ActiveFact: React.FC = () => {
  const frame = useCurrentFrame();
  const active = stages.reduce((last, stage) => (frame >= stage.startFrame ? stage : last), stages[0]);
  const fadeOut = entered(frame, 770, 16);
  return (
    <div style={{ position: "absolute", left: 86, top: 165, zIndex: 34, width: 510, opacity: 1 - fadeOut, fontFamily: FONT, pointerEvents: "none" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: active.tone, fontSize: 16, fontWeight: 900 }}><span style={{ width: 34, height: 4, background: active.tone }} />人物路径｜概念演绎</div>
      <div style={{ marginTop: 10, color: INK, fontSize: 52, fontWeight: 930, lineHeight: 1 }}>{active.year}</div>
      <div style={{ marginTop: 6, color: active.tone, fontSize: 20, fontWeight: 890 }}>{active.age} · {active.role}</div>
      <div style={{ marginTop: 4, color: INK, fontSize: 29, fontWeight: 900, lineHeight: 1.18 }}>{active.title}</div>
      <div style={{ marginTop: 10, color: "#466059", fontSize: 19, fontWeight: 760, lineHeight: 1.34 }}>{active.detail}</div>
      <div style={{ marginTop: 10, color: "#60776d", fontSize: 15, fontWeight: 790, lineHeight: 1.34 }}>车辆：{active.vehicle}</div>
      <div style={{ marginTop: 5, color: "#657b73", fontSize: 14, fontWeight: 700, lineHeight: 1.36 }}>{active.vehicleBoundary}</div>
      <div style={{ marginTop: 8, color: "#657b73", fontSize: 14, fontWeight: 700, lineHeight: 1.36 }}>事实来源：{active.source}</div>
    </div>
  );
};

const WorldSspWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const open = entered(frame, 780, 18);
  const photoWidth = interpolate(open, [0, 1], [320, 690]);
  const photoLeft = interpolate(open, [0, 1], [1400, 94]);
  return (
    <div style={{ opacity: open, pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: photoLeft, top: 184, zIndex: 44, width: photoWidth, height: photoWidth * 0.5625, overflow: "hidden", background: "#12211f", border: `3px solid ${MOSS}` }}>
        <Img src={media("worldsbk-race2-zxmoto-official-quiet-evidence.jpg")} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 920, top: 198, zIndex: 45, width: 805, color: INK, fontFamily: FONT }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: MOSS, fontSize: 17, fontWeight: 900 }}><span style={{ width: 34, height: 4, background: MOSS }} />真实赛事资料</div>
        <div style={{ marginTop: 11, fontSize: 46, fontWeight: 930, lineHeight: 1.06 }}>WorldSSP<br />葡萄牙站两场胜利</div>
        <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid #aabeb3", color: "#405a51", fontSize: 21, fontWeight: 770, lineHeight: 1.43 }}>2026.03.28–29<br />Debise 驾驶 ZXMOTO 820RR<br />ZXMOTO Factory Evan Bros Racing</div>
        <div style={{ marginTop: 16, color: "#60776d", fontSize: 16, fontWeight: 710, lineHeight: 1.38 }}>820RR 是三缸运动车型。张雪是品牌创始人，不是该场驾驶者。</div>
        <div style={{ marginTop: 14, color: "#71877e", fontSize: 14, fontWeight: 680 }}>图片与赛果来源：WorldSBK 官方</div>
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
    <div style={{ position: "absolute", left: 120, right: 120, bottom: 52, zIndex: 90, color: WHITE, fontFamily: FONT, fontSize: 46, fontWeight: 900, lineHeight: 1.22, letterSpacing: 0, textAlign: "center", textShadow: "0 3px 0 #152421, 3px 0 0 #152421, -3px 0 0 #152421, 0 -3px 0 #152421, 0 8px 18px rgba(0, 0, 0, .32)", pointerEvents: "none" }}>
      {caption.displayLines.map((line, index) => <div key={`${line}-${index}`}>{line}</div>)}
    </div>
  );
};

export const ZhangXueTimelinePilotV4: React.FC = () => {
  const frame = useCurrentFrame();
  const header = entered(frame, 0, 12);
  const routeFade = entered(frame, 770, 18);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: PAPER }}>
      <Audio src={media("narration-pixel-rider-v2.mp3")} />
      <div style={{ position: "absolute", inset: 0, background: PAPER }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 132, background: "#f5f8f4" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 350, background: PALE_SAGE }} />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: 0.56 }} aria-hidden="true">
        <path d="M0 364 L280 275 L560 384 L835 230 L1160 370 L1460 252 L1920 393 L1920 515 L0 515 Z" fill="#d7e4dc" />
        <path d="M0 490 L210 400 L465 486 L760 360 L1060 489 L1395 396 L1700 480 L1920 424 L1920 560 L0 560 Z" fill="#c6d8cd" />
      </svg>
      <div style={{ position: "absolute", left: 84, top: 49, zIndex: 35, opacity: header * (1 - routeFade), transform: `translateY(${(1 - header) * 12}px)`, color: INK, fontFamily: FONT }}>
        <div style={{ color: SAGE, fontSize: 18, fontWeight: 900 }}>张雪｜人物与机车的二十年</div>
        <div style={{ marginTop: 7, fontSize: 43, fontWeight: 930, lineHeight: 1.05 }}>从少年修车，到世界赛场</div>
      </div>
      <div style={{ position: "absolute", right: 84, top: 61, zIndex: 35, width: 460, opacity: header * (1 - routeFade), color: "#5d746b", fontFamily: FONT, fontSize: 15, fontWeight: 720, lineHeight: 1.38, textAlign: "right" }}>年龄与车形只作概念演绎<br />人物、团队与车手的真实归属由节点卡与资料窗建立</div>
      <div style={{ opacity: 1 - routeFade }}>
        {stages.map((stage) => <PixelScene key={`${stage.id}-scene`} stage={stage} />)}
        <TimelineRoad />
        {stages.map((stage, index) => <Checkpoint key={`${stage.id}-checkpoint`} stage={stage} index={index} />)}
        {stages.map((stage) => <PassingRider key={`${stage.id}-rider`} stage={stage} />)}
        {stages.map((stage) => <PixelBurst key={`${stage.id}-burst`} stage={stage} />)}
        <ActiveFact />
      </div>
      <WorldSspWindow />
      <CaptionLayer />
    </AbsoluteFill>
  );
};
