import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame
} from "remotion";
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-pixel-documentary-v5.json";
import timelineSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/timeline-pixel-documentary-v5.json";

const FPS = 30;
const ROAD_Y = 846;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#edf0e9";
const PAPER_DEEP = "#d9e1d8";
const INK = "#18302a";
const ROAD = "#254038";
const GREEN = "#4d896c";
const MOSS = "#72965e";
const COPPER = "#ad7148";
const WHITE = "#ffffff";
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
  displayPosition: {mode: string; bottomPx?: number; topPx?: number; centerXPx?: number};
};

const timeline = timelineSource as {durationSec: number; fps: number};
const captions = captionsSource.segments as Caption[];
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v5/${file}`);

export const PIXEL_DOCUMENTARY_V5_DURATION_FRAMES = Math.ceil(timeline.durationSec * timeline.fps);

const eased = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.bezier(0.16, 1, 0.3, 1)
});

const range = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((segment) => second >= segment.startSec && second < segment.endSec);
  if (!caption) return null;

  const sourceSafe = caption.displayPosition.mode.startsWith("source_safe");
  const top = caption.displayPosition.topPx;
  const bottom = caption.displayPosition.bottomPx;
  const centerX = caption.displayPosition.centerXPx ?? 960;

  return (
    <div
      style={{
        position: "absolute",
        zIndex: 60,
        width: sourceSafe ? 800 : 1480,
        left: centerX - (sourceSafe ? 400 : 740),
        top,
        bottom,
        color: WHITE,
        fontFamily: FONT,
        fontSize: sourceSafe ? 43 : 50,
        lineHeight: 1.18,
        fontWeight: 900,
        letterSpacing: 0,
        textAlign: "center",
        textShadow: "0 3px 0 #101d1a, 3px 0 0 #101d1a, -3px 0 0 #101d1a, 0 -3px 0 #101d1a, 0 8px 20px rgba(0,0,0,.72)",
        pointerEvents: "none"
      }}
    >
      {caption.displayLines.map((line) => <div key={line}>{line}</div>)}
    </div>
  );
};

const Road: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = range(frame, 118, 686);
  const returningFromRace = frame >= 855;
  const visible = frame >= 118 && (frame < 700 || returningFromRace);
  if (!visible) return null;

  const copperStart = Math.max(0, range(frame, 328, 340));
  const greenStart = Math.max(0, range(frame, 561, 573));
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 10, opacity: returningFromRace ? eased(frame, 855, 866) : 1}} aria-hidden="true">
      <path d={`M 142 ${ROAD_Y} L 1778 ${ROAD_Y}`} fill="none" stroke={PAPER_DEEP} strokeWidth="58" strokeLinecap="round" />
      <path d={`M 142 ${ROAD_Y} L 1778 ${ROAD_Y}`} fill="none" stroke={ROAD} strokeWidth="44" strokeLinecap="round" />
      <path d={`M 142 ${ROAD_Y} L 1778 ${ROAD_Y}`} fill="none" stroke="#f7faf3" strokeWidth="3" strokeDasharray="18 16" opacity=".75" />
      <path d={`M 142 ${ROAD_Y} L 744 ${ROAD_Y}`} fill="none" stroke={MOSS} strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
      <path d={`M 744 ${ROAD_Y} L 1210 ${ROAD_Y}`} fill="none" stroke={COPPER} strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(draw, copperStart)} />
      <path d={`M 1210 ${ROAD_Y} L 1778 ${ROAD_Y}`} fill="none" stroke={GREEN} strokeWidth="5" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(draw, greenStart)} />
    </svg>
  );
};

const RouteHeader: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 125 || frame >= 700 || (frame >= 456 && frame < 536)) return null;
  return (
    <div style={{position: "absolute", top: 62, left: 92, zIndex: 18, color: INK, fontFamily: FONT}}>
      <div style={{fontSize: 17, fontWeight: 900, color: GREEN, letterSpacing: 0}}>人物路径｜概念解释</div>
      <div style={{marginTop: 8, fontSize: 40, lineHeight: 1, fontWeight: 940}}>从车队，到造车</div>
    </div>
  );
};

const Pin: React.FC<{x: number; year: string; tone: string; visibleAt: number}> = ({x, year, tone, visibleAt}) => {
  const frame = useCurrentFrame();
  if (frame >= 700) return null;
  const opacity = eased(frame, visibleAt, visibleAt + 10);
  return (
    <div style={{position: "absolute", left: x - 50, top: ROAD_Y - 123, zIndex: 22, opacity, width: 100, color: tone, fontFamily: FONT, textAlign: "center", pointerEvents: "none"}}>
      <div style={{height: 68, margin: "0 auto", width: 5, background: tone}} />
      <div style={{marginTop: 8, color: INK, fontSize: 18, lineHeight: 1, fontWeight: 940}}>{year}</div>
    </div>
  );
};

const RoleChip: React.FC<{x: number; y: number; text: string; tone: string; visibleAt: number}> = ({x, y, text, tone, visibleAt}) => {
  const frame = useCurrentFrame();
  const opacity = eased(frame, visibleAt, visibleAt + 8);
  return (
    <div style={{position: "absolute", left: x, top: y, zIndex: 25, opacity, padding: "8px 11px", color: INK, border: `2px solid ${tone}`, background: PAPER, fontFamily: FONT, fontSize: 17, lineHeight: 1, fontWeight: 860, whiteSpace: "nowrap"}}>{text}</div>
  );
};

const Rider: React.FC<{file: string; x: number; y: number; height: number; visible: boolean}> = ({file, x, y, height, visible}) => {
  if (!visible) return null;
  return <Img src={media(file)} style={{position: "absolute", left: x, top: y, zIndex: 24, height, width: "auto", transform: "translateX(-50%)", imageRendering: "pixelated"}} />;
};

const SkillRoute: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 125 || frame >= 328) return null;
  const riderX = interpolate(range(frame, 132, 300), [0, 1], [330, 1090]);
  const stops = [
    {x: 610, label: "职业车队", at: 158, glyph: "旗"},
    {x: 1010, label: "浙江工厂", at: 210, glyph: "工"},
    {x: 1410, label: "重庆造车", at: 262, glyph: "造"}
  ];
  return (
    <>
      <Rider file="concept-zhangxue-pixel-stage-2006-v4-20260817.png" x={riderX} y={ROAD_Y - 170} height={156} visible />
      {stops.map((stop) => {
        const opacity = eased(frame, stop.at, stop.at + 10);
        return <div key={stop.label} style={{position: "absolute", left: stop.x - 62, top: ROAD_Y - 264, zIndex: 20, opacity, width: 124, color: INK, fontFamily: FONT, textAlign: "center"}}>
          <div style={{margin: "0 auto", width: 54, height: 54, border: `4px solid ${MOSS}`, color: MOSS, fontSize: 25, lineHeight: "46px", fontWeight: 930}}>{stop.glyph}</div>
          <div style={{marginTop: 10, fontSize: 18, lineHeight: 1, fontWeight: 880}}>{stop.label}</div>
        </div>;
      })}
      <RoleChip x={120} y={720} text="车手｜机械师｜造车" tone={MOSS} visibleAt={150} />
    </>
  );
};

const Cofounding: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 328 || frame >= 444) return null;
  const line = range(frame, 334, 370);
  const opacity = eased(frame, 356, 366);
  return (
    <>
      <Rider file="concept-zhangxue-pixel-stage-2013-v4-20260817.png" x={570} y={ROAD_Y - 178} height={165} visible />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 19}} aria-hidden="true">
        <path d="M 700 700 L 865 590 L 1010 700" fill="none" stroke={COPPER} strokeWidth="8" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - line} />
        <path d="M 790 624 L 948 624 L 948 720 L 790 720 Z" fill="none" stroke={COPPER} strokeWidth="6" opacity={opacity} />
        <path d="M 824 674 L 910 674" fill="none" stroke={COPPER} strokeWidth="5" opacity={opacity} />
      </svg>
      <RoleChip x={620} y={642} text="张雪" tone={COPPER} visibleAt={334} />
      <RoleChip x={1018} y={642} text="合伙人" tone={COPPER} visibleAt={344} />
      <div style={{position: "absolute", left: 738, top: 486, zIndex: 22, opacity, color: INK, fontFamily: FONT, textAlign: "center"}}>
        <div style={{color: COPPER, fontSize: 20, fontWeight: 930}}>2017</div>
        <div style={{marginTop: 7, fontSize: 34, fontWeight: 940, lineHeight: 1}}>共同创立凯越</div>
        <div style={{marginTop: 10, color: "#496059", fontSize: 17, fontWeight: 800}}>资料：具名媒体转述总台报道</div>
      </div>
    </>
  );
};

const DakarTracks: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 444 || frame >= 561 || (frame >= 456 && frame < 536)) return null;
  const lanes = [405, 478, 551];
  const restoring = frame >= 536;
  const opacity = restoring ? eased(frame, 536, 544) : 1;
  return (
    <div style={{opacity}}>
      <div style={{position: "absolute", left: 180, top: 210, zIndex: 21, color: INK, fontFamily: FONT}}>
        <div style={{color: COPPER, fontSize: 20, fontWeight: 930}}>2023｜凯越车手团队</div>
        <div style={{marginTop: 9, fontSize: 38, lineHeight: 1, fontWeight: 940}}>三辆赛车完成达喀尔</div>
        <div style={{marginTop: 10, color: "#58615a", fontSize: 17, fontWeight: 800}}>资料：Dakar 官方回顾</div>
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 20}} aria-hidden="true">
        {lanes.map((y, index) => {
          const travel = range(frame, 457 + index * 5, 515 + index * 5);
          const x = interpolate(travel, [0, 1], [350, 1550]);
          return <React.Fragment key={y}>
            <path d={`M 350 ${y} L 1570 ${y}`} fill="none" stroke="#bac5bb" strokeWidth="8" />
            <path d={`M 350 ${y} L ${x} ${y}`} fill="none" stroke={COPPER} strokeWidth="8" />
            <rect x={x - 18} y={y - 18} width="36" height="36" fill={COPPER} />
            <rect x="1570" y={y - 31} width="5" height="62" fill={INK} />
          </React.Fragment>;
        })}
      </svg>
    </div>
  );
};

const DakarDocumentaryWindow: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 456 || frame >= 536) return null;

  const phase = frame < 520 ? eased(frame, 456, 470) : 1 - eased(frame, 520, 536);
  const width = interpolate(phase, [0, 1], [106, 1600]);
  const height = width * 9 / 16;
  const centerX = interpolate(phase, [0, 1], [1070, 960]);
  const centerY = interpolate(phase, [0, 1], [846, 564]);

  return (
    <Sequence from={456} durationInFrames={80}>
      <div
        style={{
          position: "absolute",
          left: centerX - width / 2,
          top: centerY - height / 2,
          zIndex: 36,
          width,
          height,
          overflow: "hidden",
          background: INK,
          boxShadow: phase > .7 ? "0 18px 46px rgba(24,48,42,.28)" : "none"
        }}
      >
        <OffthreadVideo muted src={media("kove-2023-dakar-26.95-28.95-safe-hold.mp4")} endAt={80} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </div>
    </Sequence>
  );
};

const NewBranch: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 561 || frame >= 622) return null;
  const branch = range(frame, 570, 632);
  const card = eased(frame, 620, 630);
  return (
    <>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 20}} aria-hidden="true">
        <path d={`M 1210 ${ROAD_Y} L ${1210 + 418 * branch} ${ROAD_Y}`} fill="none" stroke={GREEN} strokeWidth="14" strokeLinecap="round" />
        <path d={`M 1210 ${ROAD_Y} L ${1210 + 418 * branch} ${ROAD_Y}`} fill="none" stroke="#edf6eb" strokeWidth="3" strokeDasharray="17 15" />
      </svg>
      <Rider file="concept-zhangxue-pixel-stage-founder-v4-20260817.png" x={1380} y={ROAD_Y - 182} height={172} visible={frame >= 586} />
      <div style={{position: "absolute", left: 224, top: 272, zIndex: 23, opacity: card, color: INK, fontFamily: FONT}}>
        <div style={{color: GREEN, fontSize: 20, fontWeight: 930}}>2024.04｜重庆</div>
        <div style={{marginTop: 10, fontSize: 48, lineHeight: 1, fontWeight: 950}}>张雪机车</div>
        <div style={{marginTop: 14, width: 484, paddingTop: 12, borderTop: `3px solid ${GREEN}`, color: "#54665d", fontSize: 18, lineHeight: 1.35, fontWeight: 820}}>成立时间与重庆关系<br />资料：证券日报报道</div>
      </div>
    </>
  );
};

const FactoryReturnWindow: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 622 || frame >= 686) return null;
  return (
    <AbsoluteFill style={{zIndex: 32, background: "#14241f"}}>
      <Img src={media("zhangxue-factory-interview-2026.jpg")} style={{position: "absolute", left: 210, right: 210, top: 72, bottom: 146, width: "calc(100% - 420px)", height: "calc(100% - 218px)", objectFit: "contain"}} />
      <div style={{position: "absolute", left: 62, top: 50, color: WHITE, fontFamily: FONT, fontSize: 20, fontWeight: 880, lineHeight: 1}}>
        新华社资料｜2026-04-01 回访
      </div>
      <div style={{position: "absolute", left: 62, top: 82, width: 106, height: 4, background: GREEN}} />
    </AbsoluteFill>
  );
};

const VictoryDatePins: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 686 || frame >= 700) return null;
  const a = eased(frame, 687, 692);
  const b = eased(frame, 692, 697);
  return (
    <div style={{position: "absolute", inset: 0, zIndex: 30, color: INK, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 462, top: 372, opacity: a, textAlign: "center"}}>
        <div style={{color: GREEN, fontSize: 26, fontWeight: 940}}>03.28</div>
        <div style={{marginTop: 8, fontSize: 34, fontWeight: 950}}>Race 1</div>
      </div>
      <div style={{position: "absolute", left: 1192, top: 372, opacity: b, textAlign: "center"}}>
        <div style={{color: GREEN, fontSize: 26, fontWeight: 940}}>03.29</div>
        <div style={{marginTop: 8, fontSize: 34, fontWeight: 950}}>Race 2</div>
      </div>
      <div style={{position: "absolute", left: 924, top: 495, width: 270, height: 8, background: GREEN, opacity: Math.min(a, b)}} />
    </div>
  );
};

const VictoryRouteReturn: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 889) return null;
  const opacity = eased(frame, 889, 898);
  const pins = [
    {x: 1230, date: "03.28", race: "Race 1"},
    {x: 1570, date: "03.29", race: "Race 2"}
  ];
  return (
    <div style={{position: "absolute", inset: 0, zIndex: 26, opacity, color: INK, fontFamily: FONT}}>
      <div style={{position: "absolute", left: 118, top: 88}}>
        <div style={{color: GREEN, fontSize: 19, fontWeight: 930}}>2026.03｜WorldSSP 葡萄牙站</div>
        <div style={{marginTop: 10, fontSize: 38, lineHeight: 1, fontWeight: 950}}>两场分站胜利</div>
      </div>
      {pins.map((pin) => (
        <div key={pin.date} style={{position: "absolute", left: pin.x - 70, top: 634, width: 140, textAlign: "center"}}>
          <div style={{color: GREEN, fontSize: 29, lineHeight: 1, fontWeight: 950}}>{pin.date}</div>
          <div style={{marginTop: 7, fontSize: 22, lineHeight: 1, fontWeight: 900}}>{pin.race}</div>
          <div style={{width: 5, height: 125, margin: "14px auto 0", background: GREEN}} />
        </div>
      ))}
    </div>
  );
};

const OpeningRecord: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= 125) return null;
  const bridgeTop = interpolate(frame, [117, 123], [1080, 768], clamp);
  return (
    <>
      <Sequence from={0} durationInFrames={123}>
        <OffthreadVideo muted src={media("interview-2006-29.3-33.4-landscape.mp4")} endAt={123} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </Sequence>
      {frame >= 117 ? <div style={{position: "absolute", left: 0, right: 0, top: bridgeTop, bottom: 0, zIndex: 15, background: PAPER}} /> : null}
    </>
  );
};

const EndingRace: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < 700 || frame >= 889) return null;
  const collapse = eased(frame, 855, 888);
  const width = interpolate(collapse, [0, 1], [1920, 96]);
  const height = width * 9 / 16;
  const centerX = interpolate(collapse, [0, 1], [960, 1570]);
  const centerY = interpolate(collapse, [0, 1], [540, ROAD_Y]);
  return (
    <Sequence from={700} durationInFrames={189}>
      <div style={{position: "absolute", left: centerX - width / 2, top: centerY - height / 2, zIndex: 36, width, height, overflow: "hidden", background: INK}}>
        <OffthreadVideo muted src={media("worldssp-race2-8.0-15.4-left-anchor-safe-hold.mp4")} endAt={189} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </div>
    </Sequence>
  );
};

export const ZhangXueTimelinePilotV5: React.FC = () => {
  return (
    <AbsoluteFill style={{background: PAPER, overflow: "hidden"}}>
      {/* AAC in MP4 adds a fixed 2048-sample pre-roll; trim one silent frame so the rendered track aligns to the measured pilot narration. */}
      <Audio src={media("narration-pixel-rider-v2.mp3")} startFrom={1} />
      <OpeningRecord />
      <Road />
      <RouteHeader />
      <Pin x={330} year="2006" tone={MOSS} visibleAt={126} />
      <Pin x={744} year="2017" tone={COPPER} visibleAt={328} />
      <Pin x={1070} year="2023" tone={COPPER} visibleAt={444} />
      <Pin x={1210} year="2024.04" tone={GREEN} visibleAt={561} />
      <Pin x={1650} year="2026.03" tone={GREEN} visibleAt={686} />
      <SkillRoute />
      <Cofounding />
      <DakarTracks />
      <DakarDocumentaryWindow />
      <NewBranch />
      <FactoryReturnWindow />
      <VictoryDatePins />
      <VictoryRouteReturn />
      <EndingRace />
      <CaptionLayer />
    </AbsoluteFill>
  );
};
