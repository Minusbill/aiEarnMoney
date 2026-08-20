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
import pilotCaptionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-story-documentary-v9.json";
import formalCaptionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/captions.json";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#edf0e9";
const PAPER_DEEP = "#d6ded5";
const INK = "#173029";
const MUTED = "#5a7067";
const MOSS = "#6d9563";
const COPPER = "#ad7148";
const GREEN = "#3f8062";
const WHITE = "#ffffff";
const ROUTE_Y = 816;
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;

const COVER_END = 72;
const INTRO_SOURCE_START = COVER_END;
const INTRO_SOURCE_END = 195;

type ChapterSeconds = {
  hookEnd: number;
  earlyEnd: number;
  skillEnd: number;
  koveEnd: number;
  zxmotoEnd: number;
  earlyPractice: number;
  age14: number;
  age16: number;
  age17: number;
  skillTeam: number;
  skillFactory: number;
  skillChongqing: number;
  skillSettle: number;
  koveEvidence: number;
  zxmotoProduct: number;
  race2: number;
  firstWin: number;
};

type StoryTiming = {
  id: "pilot" | "formal";
  narrationStart: number;
  narrationSplitLocalFrame: number;
  narrationTotalFrames: number;
  narrationPartOneEnd: number;
  raceBridgeEnd: number;
  raceSourceEnd: number;
  celebrationEnd: number;
  recapStart: number;
  narrationPartTwoFrames: number;
  closingSourceStart: number;
  closingSourceEnd: number;
  narrationAudioFile: string;
  chapters: ChapterSeconds;
};

const createStoryTiming = (input: {
  id: StoryTiming["id"];
  splitSec: number;
  narrationSec: number;
  narrationAudioFile: string;
  chapters: ChapterSeconds;
}): StoryTiming => {
  const narrationStart = 219;
  const narrationSplitLocalFrame = Math.round(input.splitSec * FPS);
  const narrationTotalFrames = input.id === "formal"
    ? Math.ceil(input.narrationSec * FPS)
    : Math.round(input.narrationSec * FPS);
  const narrationPartOneEnd = narrationStart + narrationSplitLocalFrame;
  const raceBridgeEnd = narrationPartOneEnd + 18;
  const raceSourceEnd = raceBridgeEnd + 396;
  const celebrationEnd = raceSourceEnd + 204;
  const recapStart = celebrationEnd + 36;
  const narrationPartTwoFrames = narrationTotalFrames - narrationSplitLocalFrame;
  const closingSourceStart = recapStart + narrationPartTwoFrames;
  const closingSourceEnd = closingSourceStart + 312;
  return {
    id: input.id,
    narrationStart,
    narrationSplitLocalFrame,
    narrationTotalFrames,
    narrationPartOneEnd,
    raceBridgeEnd,
    raceSourceEnd,
    celebrationEnd,
    recapStart,
    narrationPartTwoFrames,
    closingSourceStart,
    closingSourceEnd,
    narrationAudioFile: input.narrationAudioFile,
    chapters: input.chapters
  };
};

const V9_TIMING = createStoryTiming({
  id: "pilot",
  splitSec: 144.833,
  narrationSec: 169.667,
  narrationAudioFile: "v9-story-spine-xiaohe2.mp3",
  chapters: {
    hookEnd: 31.92,
    earlyEnd: 53.24,
    skillEnd: 76.72,
    koveEnd: 95.2,
    zxmotoEnd: 112.28,
    earlyPractice: 36.08,
    age14: 42.88,
    age16: 45,
    age17: 48,
    skillTeam: 53.385,
    skillFactory: 64.584,
    skillChongqing: 66.329,
    skillSettle: 72.108,
    koveEvidence: 81.08,
    zxmotoProduct: 102.12,
    race2: 124.76,
    firstWin: 129.88
  }
});

const FORMAL_TIMING = createStoryTiming({
  id: "formal",
  splitSec: 140.662,
  narrationSec: 165.576,
  narrationAudioFile: "narration-xiaohe2-formal-v10.mp3",
  chapters: {
    hookEnd: 30.806,
    earlyEnd: 52.677,
    skillEnd: 75.715,
    koveEnd: 93.847,
    zxmotoEnd: 110.857,
    earlyPractice: 34.996,
    age14: 39.86,
    age16: 44.308,
    age17: 46.8,
    skillTeam: 52.677,
    skillFactory: 63.929,
    skillChongqing: 65.552,
    skillSettle: 71.029,
    koveEvidence: 79.957,
    zxmotoProduct: 100.568,
    race2: 121.771,
    firstWin: 127.099
  }
});

const StoryTimingContext = React.createContext<StoryTiming>(V9_TIMING);
const useStoryTiming = () => React.useContext(StoryTimingContext);

export const ZHANG_XUE_STORY_V9_DURATION_FRAMES = V9_TIMING.closingSourceEnd;
export const ZHANG_XUE_STORY_V10_DURATION_FRAMES = FORMAL_TIMING.closingSourceEnd;

const v7 = (file: string) => staticFile(`zhangxue-timeline-pilot-v7/${file}`);
const pixel = (file: string) => staticFile(`zhangxue-timeline-pilot-v4/${file}`);

type CaptionSegment = {
  startSec: number;
  endSec: number;
  text: string;
};

const pilotCaptions = (pilotCaptionsSource as {segments: CaptionSegment[]}).segments;
const formalCaptions = (formalCaptionsSource as {segments: CaptionSegment[]}).segments;

const ease = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.bezier(0.16, 1, 0.3, 1)
});

const smooth = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const narrationLocalSec = (frame: number, timing: StoryTiming) => {
  if (frame >= timing.narrationStart && frame < timing.narrationPartOneEnd) {
    return (frame - timing.narrationStart) / FPS;
  }
  if (frame >= timing.recapStart && frame < timing.closingSourceStart) {
    return timing.narrationSplitLocalFrame / FPS + (frame - timing.recapStart) / FPS;
  }
  return null;
};

const CaptionLayer: React.FC = () => {
  const timing = useStoryTiming();
  const frame = useCurrentFrame();
  const second = narrationLocalSec(frame, timing);
  if (second == null) return null;
  const captions = timing.id === "formal" ? formalCaptions : pilotCaptions;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = caption.text.replace(/[。！？]$/u, "");
  return (
    <div style={{
      position: "absolute",
      zIndex: 100,
      left: 176,
      right: 176,
      bottom: 34,
      minHeight: 64,
      color: WHITE,
      fontFamily: FONT,
      fontSize: 54,
      lineHeight: 1.16,
      fontWeight: 900,
      letterSpacing: 0,
      textAlign: "center",
      textShadow: "0 3px 0 #14241f, 3px 0 0 #14241f, -3px 0 0 #14241f, 0 -3px 0 #14241f, 0 8px 22px rgba(0,0,0,.68)",
      pointerEvents: "none"
    }}>{text}</div>
  );
};

const SourceLabel: React.FC<{children: React.ReactNode; inverse?: boolean}> = ({children, inverse = false}) => (
  <div style={{
    position: "absolute",
    left: 58,
    top: 46,
    zIndex: 72,
    color: inverse ? WHITE : INK,
    fontFamily: FONT,
    fontSize: 17,
    lineHeight: 1,
    fontWeight: 850,
    letterSpacing: 0,
    textShadow: inverse ? "0 2px 10px rgba(0,0,0,.72)" : "none"
  }}>{children}</div>
);

const routeNodes = [
  {x: 100, year: "14 岁", title: "独立生活", tone: MOSS, width: 112},
  {x: 230, year: "16 岁", title: "开始修车", tone: MOSS, width: 112},
  {x: 360, year: "17 岁", title: "开起车行", tone: MOSS, width: 112},
  {x: 520, year: "2006", title: "十九岁｜想进车队", tone: MOSS, width: 150},
  {x: 720, year: "2009–2013", title: "车队｜工厂｜重庆", tone: MOSS, width: 180},
  {x: 920, year: "2017", title: "共同创立凯越", tone: COPPER, width: 170},
  {x: 1110, year: "2023", title: "凯越达喀尔", tone: COPPER, width: 160},
  {x: 1330, year: "2024.04", title: "张雪机车｜重庆", tone: GREEN, width: 180},
  {x: 1710, year: "2026.03", title: "ZXMOTO｜WorldSSP", tone: GREEN, width: 190}
];

const JourneyStrip: React.FC<{
  riderX: number;
  riderAsset: string;
  opacity?: number;
  showAll?: boolean;
  motionStartFrame?: number;
  motionEndFrame?: number;
  spriteChangeFrame?: number;
  riderOpacity?: number;
  activeNodeX?: number;
}> = ({
  riderX,
  riderAsset,
  opacity = 1,
  showAll = false,
  motionStartFrame,
  motionEndFrame,
  spriteChangeFrame,
  riderOpacity = 1,
  activeNodeX
}) => {
  const timing = useStoryTiming();
  const frame = useCurrentFrame();
  const motion = motionStartFrame != null && motionEndFrame != null
    ? Math.min(
      ease(frame, motionStartFrame, motionStartFrame + 12),
      1 - ease(frame, motionEndFrame - 14, motionEndFrame)
    )
    : 0;
  const spriteBurst = spriteChangeFrame == null
    ? 0
    : Math.max(0, 1 - Math.abs(frame - spriteChangeFrame) / 12);
  const arrivalBurst = motionEndFrame == null
    ? 0
    : Math.max(0, 1 - Math.abs(frame - motionEndFrame) / 16);
  const riderTop = 635 - motion * 3 - spriteBurst * 7;
  const reached2017 = Math.max(0, Math.min(1, (riderX - 920) / 190));
  const reached2023 = Math.max(0, Math.min(1, (riderX - 1110) / 220));
  const activeNodePulse = activeNodeX == null ? 0 : Math.max(0, 1 - Math.abs(frame - timing.closingSourceStart - 24) / 28);
  return (
    <div style={{position: "absolute", inset: 0, zIndex: 30, opacity, pointerEvents: "none"}}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
        <path d={`M 100 ${ROUTE_Y} L 1710 ${ROUTE_Y}`} stroke={PAPER_DEEP} strokeWidth="42" strokeLinecap="round" />
        <path d={`M 100 ${ROUTE_Y} L 1710 ${ROUTE_Y}`} stroke="#30473f" strokeWidth="28" strokeLinecap="round" />
        <path d={`M 100 ${ROUTE_Y} L 1710 ${ROUTE_Y}`} stroke="#f7faf5" strokeWidth="2" strokeDasharray="14 13" opacity=".72" />
        <path d={`M 100 ${ROUTE_Y} L ${Math.min(riderX, 920)} ${ROUTE_Y}`} stroke={MOSS} strokeWidth="6" strokeLinecap="round" />
        {riderX > 920 ? <path d={`M 920 ${ROUTE_Y} L ${Math.min(riderX, 1110)} ${ROUTE_Y}`} stroke={COPPER} strokeWidth="6" strokeLinecap="round" opacity={reached2017} /> : null}
        {riderX > 1110 ? <path d={`M 1110 ${ROUTE_Y} L ${Math.min(riderX, 1710)} ${ROUTE_Y}`} stroke={GREEN} strokeWidth="6" strokeLinecap="round" opacity={reached2023} /> : null}
        {routeNodes.map((node) => {
          const reached = showAll || riderX >= node.x - 18;
          const active = node.x === activeNodeX;
          return (
            <React.Fragment key={node.year}>
              <path d={`M ${node.x} ${ROUTE_Y - 72} L ${node.x} ${ROUTE_Y}`} stroke={node.tone} strokeWidth="4" opacity={reached ? .82 : .18} />
              <circle cx={node.x} cy={ROUTE_Y} r="10" fill={reached ? node.tone : PAPER} stroke={node.tone} strokeWidth="4" opacity={reached ? 1 : .32} />
              {active && activeNodePulse > 0 ? <circle cx={node.x} cy={ROUTE_Y} r={24 + (1 - activeNodePulse) * 28} fill="none" stroke="#f7faf5" strokeWidth="5" opacity={activeNodePulse * .88} /> : null}
            </React.Fragment>
          );
        })}
        {arrivalBurst > 0 ? (
          <circle
            cx={riderX}
            cy={ROUTE_Y}
            r={18 + (1 - arrivalBurst) * 34}
            fill="none"
            stroke={GREEN}
            strokeWidth="5"
            opacity={arrivalBurst * .72}
          />
        ) : null}
      </svg>
      {routeNodes.map((node) => {
        const reached = showAll || riderX >= node.x - 18;
        return (
          <div key={node.year} style={{
            position: "absolute",
            left: node.x - node.width / 2,
            top: 846,
            width: node.width,
            color: reached ? INK : "#84938d",
            fontFamily: FONT,
            textAlign: "center",
            opacity: reached ? 1 : .38
          }}>
            <div style={{color: reached ? node.tone : "#84938d", fontSize: node.x < 500 ? 16 : 18, lineHeight: 1, fontWeight: 930}}>{node.year}</div>
            <div style={{marginTop: 7, fontSize: node.x < 500 ? 13 : 15, lineHeight: 1.12, fontWeight: 800}}>{node.title}</div>
          </div>
        );
      })}
      {motion > 0 ? (
        <div style={{
          position: "absolute",
          left: riderX - 158,
          top: 690,
          width: 112,
          opacity: motion * .58
        }}>
          {[58, 38, 22].map((width, index) => (
            <div key={width} style={{
              width,
              height: 4,
              marginTop: index === 0 ? 0 : 13,
              marginLeft: index * 16,
              background: index === 0 ? MOSS : "#8ca497"
            }} />
          ))}
        </div>
      ) : null}
      <Img src={pixel(riderAsset)} style={{
        position: "absolute",
        left: riderX,
        top: riderTop,
        height: 174,
        width: "auto",
        transform: `translateX(-50%) rotate(${-2.1 * motion}deg)`,
        transformOrigin: "50% 88%",
        imageRendering: "pixelated",
        filter: "drop-shadow(0 10px 11px rgba(24,48,42,.18))",
        opacity: riderOpacity
      }} />
      {motion > 0 ? (
        <div style={{position: "absolute", left: riderX - 104, top: 785, display: "flex", gap: 8, opacity: motion * .48}}>
          {[0, 1, 2].map((item) => <div key={item} style={{width: 8, height: 8, background: "#6f8379", transform: `translateY(${item * 4}px)`}} />)}
        </div>
      ) : null}
      {spriteBurst > 0 ? (
        <div style={{position: "absolute", left: riderX - 84, top: 677, width: 168, height: 126, opacity: spriteBurst}}>
          {[
            [8, 64, 12], [28, 26, 9], [48, 82, 11], [75, 16, 8],
            [102, 72, 12], [126, 34, 9], [148, 88, 7]
          ].map(([left, top, size]) => (
            <div key={`${left}-${top}`} style={{position: "absolute", left, top, width: size, height: size, background: left % 2 === 0 ? MOSS : "#aabda9"}} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

const portalPhase = (frame: number, from: number, to: number) => Math.min(
  ease(frame, from, from + 18),
  1 - ease(frame, to - 18, to)
);

const EvidencePortal: React.FC<{
  from: number;
  to: number;
  originX: number;
  label: string;
  children: React.ReactNode;
  inverse?: boolean;
}> = ({from, to, originX, label, children, inverse = true}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const phase = portalPhase(frame, from, to);
  const width = interpolate(phase, [0, 1], [82, 1680]);
  const height = interpolate(phase, [0, 1], [46, 820]);
  const centerX = interpolate(phase, [0, 1], [originX, 960]);
  const centerY = interpolate(phase, [0, 1], [ROUTE_Y, 474]);
  const portalOpacity = interpolate(phase, [0, .14, .3, 1], [0, 0, 1, 1], clamp);
  return (
    <div style={{
      position: "absolute",
      left: centerX - width / 2,
      top: centerY - height / 2,
      zIndex: 60,
      width,
      height,
      overflow: "hidden",
      background: "#172a23",
      opacity: portalOpacity,
      boxShadow: phase > .7 ? "0 22px 55px rgba(22,48,39,.28)" : "none"
    }}>
      <div style={{position: "absolute", inset: 0}}>{children}</div>
      {phase > .72 ? <div style={{position: "absolute", left: 26, top: 24, zIndex: 8, color: inverse ? WHITE : INK, fontFamily: FONT, fontSize: 17, fontWeight: 860, textShadow: inverse ? "0 2px 9px rgba(0,0,0,.72)" : "none"}}>{label}</div> : null}
    </div>
  );
};

const CoverAndOriginal: React.FC = () => {
  const timing = useStoryTiming();
  const frame = useCurrentFrame();
  if (frame < COVER_END) {
    return <AbsoluteFill style={{background: PAPER}}><Img src={v7("cover-video-1920x1080.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>;
  }
  if (frame < INTRO_SOURCE_END) {
    return (
      <Sequence from={INTRO_SOURCE_START} durationInFrames={INTRO_SOURCE_END - INTRO_SOURCE_START} premountFor={30}>
        <AbsoluteFill style={{background: "#17271f"}}>
          <OffthreadVideo muted src={v7("interview-2006-29.3-33.4-landscape.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
          <Audio src={v7("interview-2006-29.3-33.4-original-audio-internal.m4a")} volume={1} />
          <SourceLabel inverse>2006｜湖南怀化｜节目原始采访短引</SourceLabel>
        </AbsoluteFill>
      </Sequence>
    );
  }
  if (frame < timing.narrationStart) {
    const reveal = ease(frame, INTRO_SOURCE_END, timing.narrationStart);
    return (
      <AbsoluteFill style={{background: PAPER}}>
        <JourneyStrip
          riderX={100}
          riderAsset="concept-zhangxue-pixel-stage-teen-v4-20260817.png"
          opacity={reveal}
          riderOpacity={0}
        />
        <div style={{
          position: "absolute",
          inset: 0,
          background: "#17271f",
          transform: `translateY(${-1080 * reveal}px)`
        }} />
      </AbsoluteFill>
    );
  }
  return null;
};

const HookChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START} = timing;
  const {hookEnd} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START;
  const end = NARRATION_START + Math.round(hookEnd * FPS);
  if (frame < start || frame >= end) return null;
  const evidenceFrom = start + Math.round((hookEnd - 20.886) * FPS);
  const evidenceTo = start + Math.round((hookEnd - 5.906) * FPS);
  const phase = frame >= evidenceFrom && frame < evidenceTo ? portalPhase(frame, evidenceFrom, evidenceTo) : 0;
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>同一条人物路线｜2006 年的目标</SourceLabel>
      <div style={{position: "absolute", left: 78, top: 126, opacity: 1 - phase, transform: `translateY(${phase * -16}px)`}}>
        <div style={{color: MOSS, fontSize: 22, fontWeight: 920}}>2006｜十九岁</div>
        <div style={{marginTop: 12, fontSize: 62, lineHeight: 1.03, fontWeight: 960}}>他先想进一支车队</div>
        <div style={{marginTop: 18, width: 800, color: MUTED, fontSize: 27, lineHeight: 1.28, fontWeight: 780}}>这条路更早从十四岁独立生活开始，二十年后走到世界赛场。</div>
      </div>
      <JourneyStrip riderX={520} riderAsset="concept-zhangxue-pixel-stage-teen-v4-20260817.png" riderOpacity={0} opacity={1 - phase} />
      <EvidencePortal from={evidenceFrom} to={evidenceTo} originX={1710} label="2026｜ZXMOTO Factory Evan Bros Racing 团队资料">
        <Img src={v7("05-worldssp-debise-820rr.jpg")} style={{width: "100%", height: "100%", objectFit: "cover", filter: "saturate(.66) contrast(.94) brightness(.82)"}} />
        <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(17,36,29,.74), rgba(17,36,29,.05) 60%, rgba(17,36,29,.36))"}} />
        <div style={{position: "absolute", left: 54, bottom: 86, color: WHITE, fontFamily: FONT}}>
          <div style={{fontSize: 45, fontWeight: 950}}>ZXMOTO 820RR</div>
          <div style={{marginTop: 13, fontSize: 24, fontWeight: 820}}>三缸运动型摩托车｜WorldSSP 葡萄牙站两场分站胜利</div>
        </div>
      </EvidencePortal>
    </AbsoluteFill>
  );
};

const EarlyYearsChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START} = timing;
  const {hookEnd, earlyEnd, earlyPractice, age14, age16, age17} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START + Math.round(hookEnd * FPS);
  const end = NARRATION_START + Math.round(earlyEnd * FPS);
  if (frame < start || frame >= end) return null;
  const practiceFrom = NARRATION_START + Math.round(earlyPractice * FPS);
  const practiceTo = practiceFrom + 87;
  const phase = frame >= practiceFrom && frame < practiceTo ? portalPhase(frame, practiceFrom, practiceTo) : 0;
  const facts = [
    {year: "14 岁", detail: "开始独立生活", at: NARRATION_START + Math.round(age14 * FPS)},
    {year: "16 岁", detail: "放弃读书，开始修车", at: NARRATION_START + Math.round(age16 * FPS)},
    {year: "17 岁", detail: "自己开起车行", at: NARRATION_START + Math.round(age17 * FPS)}
  ];
  const age14Frame = facts[0].at;
  const age16Frame = facts[1].at;
  const age17Frame = facts[2].at;
  const reach16Frame = age16Frame + 4;
  const reach17Frame = age17Frame + 8;
  const reach2006Frame = end - 82;
  const mountFrame = end - 61;
  const riderX = frame < reach16Frame
    ? interpolate(smooth(frame, age14Frame + 8, reach16Frame), [0, 1], [100, 230])
    : frame < reach17Frame
      ? interpolate(smooth(frame, reach16Frame, reach17Frame), [0, 1], [230, 360])
      : interpolate(smooth(frame, reach17Frame, reach2006Frame), [0, 1], [360, 520]);
  const riderReveal = ease(frame, age16Frame, age16Frame + 10);
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2006｜原始采访与节目记录</SourceLabel>
      <div style={{position: "absolute", left: 76, top: 124, opacity: 1 - phase}}>
        <div style={{fontSize: 54, fontWeight: 950}}>十四岁起，路在脚下</div>
        <div style={{marginTop: 14, color: MUTED, fontSize: 25, fontWeight: 780}}>十六岁开始修车，十七岁开车行；十九岁，他想进一支车队</div>
      </div>
      <div style={{
        position: "absolute",
        left: 74,
        top: 326,
        width: 520,
        padding: "20px 24px 22px",
        borderLeft: `7px solid ${MOSS}`,
        background: "#e1e8df",
        opacity: ease(frame, age14Frame, age14Frame + 14) * (1 - phase)
      }}>
        <div style={{color: MOSS, fontSize: 21, lineHeight: 1, fontWeight: 940}}>少年时期｜节目记录</div>
        <div style={{marginTop: 11, color: INK, fontSize: 29, lineHeight: 1.25, fontWeight: 900}}>14 岁独立生活 → 16 岁修车 → 17 岁开车行 → 2006 年想进车队</div>
      </div>
      <JourneyStrip
        riderX={riderX}
        riderAsset={frame < mountFrame
          ? "concept-zhangxue-pixel-stage-teen-v4-20260817.png"
          : "concept-zhangxue-pixel-stage-2006-v4-20260817.png"}
        opacity={1 - phase}
        spriteChangeFrame={mountFrame}
        riderOpacity={riderReveal}
      />
      <EvidencePortal from={practiceFrom} to={practiceTo} originX={520} label="2006｜江边练车同期画面">
        <Sequence from={practiceFrom} durationInFrames={practiceTo - practiceFrom} premountFor={30}>
          <OffthreadVideo muted src={v7("interview-2006-681.6-684.5-practice-original-audio-internal.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </Sequence>
      </EvidencePortal>
    </AbsoluteFill>
  );
};

const SkillChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START} = timing;
  const {earlyEnd, skillEnd, skillTeam, skillFactory, skillChongqing, skillSettle} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START + Math.round(earlyEnd * FPS);
  const end = NARRATION_START + Math.round(skillEnd * FPS);
  if (frame < start || frame >= end) return null;
  const teamStart = NARRATION_START + Math.round(skillTeam * FPS);
  const teamEnd = NARRATION_START + Math.round((skillTeam + 5.096) * FPS);
  const factoryEnd = NARRATION_START + Math.round(skillFactory * FPS);
  const chongqingEnd = NARRATION_START + Math.round(skillChongqing * FPS);
  const settleEnd = NARRATION_START + Math.round(skillSettle * FPS);
  const riderX = frame < teamStart
    ? 520
    : frame < teamEnd
      ? interpolate(smooth(frame, teamStart, teamEnd), [0, 1], [520, 720])
      : frame < factoryEnd
        ? interpolate(smooth(frame, teamEnd, factoryEnd), [0, 1], [720, 840])
        : frame < chongqingEnd
          ? interpolate(smooth(frame, factoryEnd, chongqingEnd), [0, 1], [840, 880])
          : frame < settleEnd
            ? interpolate(smooth(frame, chongqingEnd, settleEnd), [0, 1], [880, 920])
            : 920;
  const milestones = [
    {year: "职业车队", detail: "特技车手｜机械师", x: 360, at: start + 35},
    {year: "2009–2012", detail: "浙江摩托车工厂", x: 910, at: start + 170},
    {year: "2013", detail: "到重庆造车", x: 1460, at: start + 315}
  ];
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>职业积累｜具名媒体时间线</SourceLabel>
      <div style={{position: "absolute", left: 78, top: 124}}>
        <div style={{fontSize: 57, lineHeight: 1.02, fontWeight: 950}}>先在车队学比赛，再进工厂学造车</div>
        <div style={{marginTop: 15, color: MUTED, fontSize: 25, fontWeight: 780}}>从职业车队，到浙江工厂，再到重庆造车</div>
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
        <path d="M 310 552 L 1510 552" stroke="#bcc9bf" strokeWidth="7" />
        {milestones.map((item) => {
          const reveal = ease(frame, item.at, item.at + 14);
          return <path key={item.year} d={`M ${item.x} 552 L ${item.x} 654`} stroke={MOSS} strokeWidth="5" opacity={reveal} />;
        })}
      </svg>
      {milestones.map((item) => {
        const reveal = ease(frame, item.at, item.at + 14);
        return (
          <div key={item.year} style={{position: "absolute", left: item.x - 180, top: 388, width: 360, opacity: reveal, textAlign: "center"}}>
            <div style={{width: 28, height: 28, margin: "0 auto 17px", background: MOSS, transform: "rotate(45deg)"}} />
            <div style={{fontSize: 30, fontWeight: 940}}>{item.year}</div>
            <div style={{marginTop: 10, color: MUTED, fontSize: 22, fontWeight: 820}}>{item.detail}</div>
          </div>
        );
      })}
      <JourneyStrip
        riderX={riderX}
        riderAsset="concept-zhangxue-pixel-stage-2006-v4-20260817.png"
        motionStartFrame={teamStart}
        motionEndFrame={settleEnd}
      />
    </AbsoluteFill>
  );
};

const KoveChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START} = timing;
  const {skillEnd, koveEnd, koveEvidence} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START + Math.round(skillEnd * FPS);
  const end = NARRATION_START + Math.round(koveEnd * FPS);
  if (frame < start || frame >= end) return null;
  const evidenceFrom = NARRATION_START + Math.round(koveEvidence * FPS);
  const evidenceTo = end - 54;
  const switchAt = evidenceFrom + 163;
  const phase = frame >= evidenceFrom && frame < evidenceTo ? portalPhase(frame, evidenceFrom, evidenceTo) : 0;
  const spriteChangeFrame = start + 70;
  const motionStart = start + 94;
  const motionEnd = evidenceFrom + 8;
  const riderX = interpolate(smooth(frame, motionStart, motionEnd), [0, 1], [920, 1110]);
  const relation = ease(frame, start + 12, start + 86);
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>{frame >= evidenceFrom && frame < evidenceTo - 18 ? "2023｜凯越达喀尔团队资料" : "2017｜共同创业关系｜具名媒体时间线"}</SourceLabel>
      <div style={{opacity: 1 - phase}}>
        <div style={{position: "absolute", left: 0, right: 0, top: 136, textAlign: "center"}}>
          <div style={{color: COPPER, fontSize: 22, fontWeight: 920}}>2017｜共同创业</div>
          <div style={{marginTop: 10, fontSize: 48, fontWeight: 950}}>张雪和合伙人，共同创立凯越机车</div>
        </div>
        <div style={{position: "absolute", left: 430, top: 336, width: 270, padding: "17px 0", borderTop: `6px solid ${COPPER}`, color: INK, textAlign: "center", fontSize: 31, fontWeight: 940, opacity: relation}}>张雪</div>
        <div style={{position: "absolute", left: 1220, top: 336, width: 270, padding: "17px 0", borderTop: `6px solid ${COPPER}`, color: INK, textAlign: "center", fontSize: 31, fontWeight: 940, opacity: relation}}>合伙人</div>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
          <path d="M 565 420 L 960 540 L 1355 420" fill="none" stroke={COPPER} strokeWidth="8" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - relation} />
          <rect x="805" y="510" width="310" height="84" fill={PAPER} stroke={COPPER} strokeWidth="6" opacity={relation} />
        </svg>
        <div style={{position: "absolute", left: 805, top: 510, width: 310, height: 84, display: "flex", alignItems: "center", justifyContent: "center", color: COPPER, fontSize: 31, fontWeight: 950, opacity: relation}}>凯越机车</div>
        {frame >= evidenceTo ? (
          <div style={{position: "absolute", left: 244, right: 244, top: 354}}>
            <div style={{fontSize: 39, fontWeight: 950}}>三辆赛车全部抵达终点</div>
            <div style={{marginTop: 11, color: COPPER, fontSize: 23, fontWeight: 850}}>凯越车手团队的结果｜Dakar 官方回顾</div>
          </div>
        ) : null}
      </div>
      <JourneyStrip
        riderX={riderX}
        riderAsset={frame < spriteChangeFrame
          ? "concept-zhangxue-pixel-stage-2006-v4-20260817.png"
          : "concept-zhangxue-pixel-stage-kove-team-v4-20260817.png"}
        opacity={1 - phase}
        motionStartFrame={motionStart}
        motionEndFrame={motionEnd}
        spriteChangeFrame={spriteChangeFrame}
      />
      <EvidencePortal from={evidenceFrom} to={evidenceTo} originX={1110} label="2023｜同届凯越车手团队与赛车">
        <Sequence from={evidenceFrom} durationInFrames={switchAt - evidenceFrom} premountFor={30}>
          <OffthreadVideo muted src={v7("kove-2023-dakar-26.95-28.95-v7-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </Sequence>
        <Sequence from={switchAt} durationInFrames={evidenceTo - switchAt} premountFor={30}>
          <AbsoluteFill style={{background: COPPER}}>
            <OffthreadVideo muted src={v7("kove-2023-dakar-42.8-44.8-v7-long-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
          </AbsoluteFill>
        </Sequence>
      </EvidencePortal>
    </AbsoluteFill>
  );
};

const ZxmotoChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START} = timing;
  const {koveEnd, zxmotoEnd, zxmotoProduct} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START + Math.round(koveEnd * FPS);
  const end = NARRATION_START + Math.round(zxmotoEnd * FPS);
  if (frame < start || frame >= end) return null;
  const productFrom = NARRATION_START + Math.round(zxmotoProduct * FPS);
  const productTo = end;
  const phase = frame >= productFrom ? portalPhase(frame, productFrom, productTo) : 0;
  const spriteChangeFrame = start + 16;
  const motionStart = start + 28;
  const motionEnd = start + 126;
  const riderX = interpolate(smooth(frame, motionStart, motionEnd), [0, 1], [1110, 1330]);
  const branch = ease(frame, start + 24, start + 98);
  const financing = ease(frame, start + 72, start + 102);
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      {frame < productFrom ? <SourceLabel>2024.04｜重庆｜公司成立事实</SourceLabel> : null}
      <div style={{position: "absolute", left: 80, top: 132, opacity: 1 - phase}}>
        <div style={{color: GREEN, fontSize: 23, fontWeight: 930}}>2024.04｜一条新线从重庆开始</div>
        <div style={{marginTop: 12, fontSize: 61, lineHeight: 1.02, fontWeight: 960}}>张雪机车成立</div>
        <div style={{marginTop: 16, color: MUTED, fontSize: 28, fontWeight: 820}}>品牌：<span style={{color: GREEN, fontWeight: 950}}>ZXMOTO</span></div>
      </div>
      <div style={{
        position: "absolute",
        right: 82,
        top: 136,
        width: 474,
        paddingTop: 14,
        borderTop: `6px solid ${GREEN}`,
        opacity: financing * (1 - phase)
      }}>
        <div style={{color: MUTED, fontSize: 18, fontWeight: 820}}>公司里程碑｜据《证券日报》报道</div>
        <div style={{marginTop: 10, color: GREEN, fontSize: 30, fontWeight: 950}}>2026.01</div>
        <div style={{marginTop: 6, fontSize: 34, fontWeight: 950}}>A 轮融资</div>
        <div style={{marginTop: 8, color: MUTED, fontSize: 21, fontWeight: 820}}>浙创投完成领投</div>
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, opacity: 1 - phase}} aria-hidden="true">
        <path d="M 1110 594 L 1110 510 L 1480 510" fill="none" stroke={GREEN} strokeWidth="12" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - branch} />
        <circle cx="1480" cy="510" r="15" fill={GREEN} opacity={branch} />
      </svg>
      <JourneyStrip
        riderX={riderX}
        riderAsset={frame < spriteChangeFrame
          ? "concept-zhangxue-pixel-stage-kove-team-v4-20260817.png"
          : "concept-zhangxue-pixel-stage-founder-v4-20260817.png"}
        opacity={1 - phase}
        motionStartFrame={motionStart}
        motionEndFrame={motionEnd}
        spriteChangeFrame={spriteChangeFrame}
      />
      <EvidencePortal from={productFrom} to={productTo} originX={1330} label="2026｜重庆工厂回访资料">
        <Img src={v7("06-zxmoto-820rr-product.jpg")} style={{width: "100%", height: "100%", objectFit: "cover", filter: "saturate(.8) contrast(.98) brightness(.88)"}} />
        <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(18,39,31,.72), rgba(18,39,31,.03) 58%, rgba(18,39,31,.3))"}} />
        <div style={{position: "absolute", left: 46, bottom: 70, width: 640, color: WHITE, fontFamily: FONT}}>
          <div style={{fontSize: 43, fontWeight: 950}}>从重庆车间，朝赛场走去</div>
          <div style={{marginTop: 12, fontSize: 20, fontWeight: 800}}>画面为后期工厂回访，不冒充 2024 年成立现场</div>
        </div>
      </EvidencePortal>
    </AbsoluteFill>
  );
};

const RaceSetupChapter: React.FC = () => {
  const timing = useStoryTiming();
  const {narrationStart: NARRATION_START, narrationPartOneEnd: NARRATION_PART_ONE_END} = timing;
  const {zxmotoEnd, race2, firstWin} = timing.chapters;
  const frame = useCurrentFrame();
  const start = NARRATION_START + Math.round(zxmotoEnd * FPS);
  const end = NARRATION_PART_ONE_END;
  if (frame < start || frame >= end) return null;
  const spriteChangeFrame = start + 10;
  const motionStart = start + 22;
  const motionEnd = start + 112;
  const riderX = interpolate(smooth(frame, motionStart, motionEnd), [0, 1], [1330, 1710]);
  const relation = ease(frame, start + 105, start + 165);
  const race2Reveal = ease(frame, NARRATION_START + Math.round(race2 * FPS), NARRATION_START + Math.round((race2 + 3.84) * FPS));
  const firstWinReveal = ease(frame, NARRATION_START + Math.round(firstWin * FPS), NARRATION_START + Math.round((firstWin + 6.52) * FPS));
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2026.03｜WorldSSP 葡萄牙站｜官方赛报与赛事资料</SourceLabel>
      <div style={{position: "absolute", left: 72, top: 112, width: 940, height: 500, overflow: "hidden", background: "#233b32"}}>
        <Img src={v7("04-zxmoto-workshop-detail.jpg")} style={{width: "100%", height: "100%", objectFit: "cover", filter: "saturate(.62) contrast(.94) brightness(.88)"}} />
        <div style={{position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(20,43,35,.08), rgba(20,43,35,.65))"}} />
        <div style={{position: "absolute", left: 34, bottom: 30, color: WHITE}}>
          <div style={{fontSize: 34, fontWeight: 950}}>820RR 进入 WorldSSP 赛道</div>
          <div style={{marginTop: 8, fontSize: 20, fontWeight: 820}}>车手与车队归因由右侧 WorldSBK 官方赛报关系建立</div>
        </div>
      </div>
      <div style={{position: "absolute", left: 1055, right: 68, top: 118, opacity: relation}}>
        <div style={{fontSize: 44, lineHeight: 1.04, fontWeight: 950}}>一台车，两个比赛日</div>
        <div style={{marginTop: 23, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18}}>
          <div style={{borderTop: `7px solid ${GREEN}`, paddingTop: 14}}>
            <div style={{color: GREEN, fontSize: 31, fontWeight: 950}}>03.28</div>
            <div style={{marginTop: 7, fontSize: 28, fontWeight: 920}}>Race 1</div>
          </div>
          <div style={{borderTop: `7px solid ${GREEN}`, paddingTop: 14, opacity: race2Reveal}}>
            <div style={{color: GREEN, fontSize: 31, fontWeight: 950}}>03.29</div>
            <div style={{marginTop: 7, fontSize: 28, fontWeight: 920}}>Race 2</div>
          </div>
        </div>
        <div style={{marginTop: 27, paddingTop: 20, borderTop: "2px solid #b8c7bd", color: MUTED, fontSize: 21, lineHeight: 1.45, fontWeight: 820}}>
          <div>Debise｜驾驶</div>
          <div>Evan Bros｜参赛运营</div>
          <div>ZXMOTO｜赛车品牌</div>
          <div style={{marginTop: 10, color: GREEN, opacity: firstWinReveal}}>中国摩博会赛后口径｜中国品牌 WorldSSP 首胜</div>
        </div>
      </div>
      <JourneyStrip
        riderX={riderX}
        riderAsset={frame < spriteChangeFrame
          ? "concept-zhangxue-pixel-stage-founder-v4-20260817.png"
          : "concept-zhangxue-pixel-stage-sport-v4-20260817.png"}
        motionStartFrame={motionStart}
        motionEndFrame={motionEnd}
        spriteChangeFrame={spriteChangeFrame}
      />
    </AbsoluteFill>
  );
};

const RaceAndCelebration: React.FC = () => {
  const timing = useStoryTiming();
  const {
    narrationPartOneEnd: NARRATION_PART_ONE_END,
    raceBridgeEnd: RACE_BRIDGE_END,
    raceSourceEnd: RACE_SOURCE_END,
    celebrationEnd: CELEBRATION_END,
    recapStart: RECAP_START
  } = timing;
  const frame = useCurrentFrame();
  if (frame < NARRATION_PART_ONE_END || frame >= RECAP_START) return null;
  if (frame < RACE_BRIDGE_END) {
    const wipe = ease(frame, NARRATION_PART_ONE_END, RACE_BRIDGE_END);
    return <AbsoluteFill style={{background: GREEN}}><div style={{position: "absolute", left: 0, right: 0, top: interpolate(wipe, [0, 1], [1080, 0]), bottom: 0, background: "#14271f"}} /></AbsoluteFill>;
  }
  if (frame < RACE_SOURCE_END) {
    return (
      <Sequence from={RACE_BRIDGE_END} durationInFrames={RACE_SOURCE_END - RACE_BRIDGE_END} premountFor={30}>
        <AbsoluteFill style={{background: "#13231d"}}>
          <OffthreadVideo src={v7("worldsbk-portimao-race2-finish-and-pit-138.4-151.6-original-audio-internal.mp4")} volume={.9} style={{width: "100%", height: "100%", objectFit: "cover"}} />
          <SourceLabel inverse>WorldSBK 官方精华｜Race 2 冲线与 pit lane 原声</SourceLabel>
        </AbsoluteFill>
      </Sequence>
    );
  }
  if (frame < CELEBRATION_END) {
    return (
      <Sequence from={RACE_SOURCE_END} durationInFrames={CELEBRATION_END - RACE_SOURCE_END} premountFor={30}>
        <AbsoluteFill style={{background: "#14271f"}}>
          <OffthreadVideo muted src={v7("worldsbk-portimao-double-celebration-7.2-17.4-original-audio-internal.mp4")} style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter: "blur(26px) brightness(.48) saturate(.72)", transform: "scale(1.08)"}} />
          <OffthreadVideo src={v7("worldsbk-portimao-double-celebration-7.2-17.4-original-audio-internal.mp4")} volume={.72} style={{position: "absolute", left: "50%", top: 0, height: "100%", width: "auto", transform: "translateX(-50%)", objectFit: "contain"}} />
          <SourceLabel inverse>WorldSBK 官方发布｜ZXMOTO double 庆祝现场原声</SourceLabel>
        </AbsoluteFill>
      </Sequence>
    );
  }
  const bridge = ease(frame, CELEBRATION_END, RECAP_START);
  return (
    <AbsoluteFill style={{background: "#14271f"}}>
      <AbsoluteFill style={{background: PAPER}}>
        <div style={{opacity: bridge}}>
          <RecapHeader />
        </div>
        <JourneyStrip
          riderX={1710}
          riderAsset="concept-zhangxue-pixel-stage-sport-v4-20260817.png"
          opacity={bridge}
          showAll
        />
      </AbsoluteFill>
      <div style={{position: "absolute", inset: 0, background: "#14271f", transform: `translateY(${-1080 * bridge}px)`}} />
    </AbsoluteFill>
  );
};

const recapGroups = [
  {
    label: "人物与创业路径",
    items: [
      {date: "2006", title: "想进车队", detail: "人物起点", tone: MOSS, revealAt: 24},
      {date: "2017", title: "与合伙人创立凯越", detail: "共同创业", tone: COPPER, revealAt: 112},
      {date: "2024.04", title: "创立张雪机车", detail: "重庆｜ZXMOTO", tone: GREEN, revealAt: 210}
    ]
  },
  {
    label: "公司与赛事里程碑",
    items: [
      {date: "2023", title: "凯越首次征战达喀尔", detail: "车手团队｜三车完赛", tone: COPPER, revealAt: 304},
      {date: "2026.01", title: "张雪机车完成 A 轮融资", detail: "浙创投领投", tone: GREEN, revealAt: 398},
      {date: "2026.03", title: "820RR 葡萄牙站", detail: "两场分站胜利", tone: GREEN, revealAt: 492}
    ]
  }
] as const;

const RecapHeader: React.FC = () => (
  <div style={{position: "absolute", left: 78, top: 118, color: INK, fontFamily: FONT}}>
    <div style={{color: GREEN, fontSize: 22, fontWeight: 930}}>二十年，一直向前</div>
    <div style={{marginTop: 12, fontSize: 60, lineHeight: 1.04, fontWeight: 960}}>从想上场，到把车送上场</div>
    <div style={{marginTop: 18, color: MUTED, fontSize: 25, fontWeight: 800}}>2026 年 1 月，公司完成 A 轮融资；3 月，820RR 获葡萄牙站两场分站胜利</div>
  </div>
);

const ClosingRecap: React.FC = () => {
  const timing = useStoryTiming();
  const {recapStart: RECAP_START, closingSourceStart: CLOSING_SOURCE_START} = timing;
  const frame = useCurrentFrame();
  if (frame < RECAP_START || frame >= CLOSING_SOURCE_START) return null;
  const local = frame - RECAP_START;
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2006 → 2026｜人物路径与公司里程碑</SourceLabel>
      <RecapHeader />
      <div style={{position: "absolute", left: 78, right: 78, top: 304, display: "grid", gap: 17}}>
        {recapGroups.map((group) => (
          <div key={group.label} style={{display: "grid", gridTemplateColumns: "210px 1fr", alignItems: "stretch", gap: 18}}>
            <div style={{paddingTop: 15, borderTop: `3px solid ${PAPER_DEEP}`, color: MUTED, fontSize: 20, lineHeight: 1.18, fontWeight: 900}}>{group.label}</div>
            <div style={{display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16}}>
              {group.items.map((item) => {
                const reveal = ease(local, item.revealAt, item.revealAt + 18);
                return (
                  <div key={`${item.date}-${item.title}`} style={{minHeight: 104, padding: "13px 16px 12px", borderLeft: `6px solid ${item.tone}`, background: "#e1e8df", opacity: reveal, transform: `translateY(${(1 - reveal) * 10}px)`}}>
                    <div style={{color: item.tone, fontSize: 20, lineHeight: 1, fontWeight: 950}}>{item.date}</div>
                    <div style={{marginTop: 8, fontSize: 25, lineHeight: 1.08, fontWeight: 930}}>{item.title}</div>
                    <div style={{marginTop: 7, color: MUTED, fontSize: 17, lineHeight: 1.08, fontWeight: 820}}>{item.detail}</div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <JourneyStrip riderX={1710} riderAsset="concept-zhangxue-pixel-stage-sport-v4-20260817.png" showAll />
    </AbsoluteFill>
  );
};

const ClosingSource: React.FC = () => {
  const timing = useStoryTiming();
  const {closingSourceStart: CLOSING_SOURCE_START, closingSourceEnd: CLOSING_SOURCE_END} = timing;
  const frame = useCurrentFrame();
  if (frame < CLOSING_SOURCE_START || frame >= CLOSING_SOURCE_END) return null;
  const local = frame - CLOSING_SOURCE_START;
  const reveal = smooth(local, 66, 102);
  const videoOpacity = ease(local, 66, 72);
  const width = interpolate(reveal, [0, 1], [320, 1920]);
  const height = interpolate(reveal, [0, 1], [180, 1080]);
  const centerX = interpolate(reveal, [0, 1], [520, 960]);
  const centerY = interpolate(reveal, [0, 1], [700, 540]);
  const bridgeOpacity = 1 - ease(local, 48, 62);
  const routeOpacity = 1 - ease(local, 84, 102);
  const riderX = interpolate(smooth(local, 50, 78), [0, 1], [1710, 2040]);
  const riderOpacity = 1 - ease(local, 70, 82);
  return (
    <Sequence from={CLOSING_SOURCE_START} durationInFrames={CLOSING_SOURCE_END - CLOSING_SOURCE_START} premountFor={30}>
      <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
        <div style={{opacity: bridgeOpacity}}>
          <SourceLabel>2006 → 2026｜从终点回看最早的愿望</SourceLabel>
          <div style={{position: "absolute", left: 78, top: 132, width: 720}}>
            <div style={{color: MOSS, fontSize: 23, fontWeight: 930}}>2006 年节目片尾</div>
            <div style={{marginTop: 12, fontSize: 52, lineHeight: 1.05, fontWeight: 960}}>回到那句给年轻人的鼓励</div>
          </div>
        </div>
        <JourneyStrip
          riderX={riderX}
          riderAsset="concept-zhangxue-pixel-stage-sport-v4-20260817.png"
          showAll
          activeNodeX={520}
          opacity={routeOpacity}
          riderOpacity={riderOpacity}
          motionStartFrame={CLOSING_SOURCE_START + 50}
          motionEndFrame={CLOSING_SOURCE_START + 78}
        />
        <div style={{
          position: "absolute",
          zIndex: 80,
          left: centerX - width / 2,
          top: centerY - height / 2,
          width,
          height,
          overflow: "hidden",
          background: "#173027",
          opacity: videoOpacity
        }}>
          <Sequence from={66} durationInFrames={246} premountFor={30}>
            <OffthreadVideo src={v7("interview-2006-1088.9-1091.1-phrase-hold-v9r7.mp4")} volume={.76} style={{width: "100%", height: "100%", objectFit: "cover"}} />
          </Sequence>
        </div>
        {reveal > .72 ? <div style={{position: "absolute", left: 58, top: 46, zIndex: 100, color: WHITE, fontFamily: FONT, fontSize: 17, lineHeight: 1, fontWeight: 850, textShadow: "0 2px 10px rgba(0,0,0,.72)"}}>2006 年节目片尾原始字幕｜不归因为张雪本人语录</div> : null}
      </AbsoluteFill>
    </Sequence>
  );
};

const StoryComposition: React.FC<{timing: StoryTiming}> = ({timing}) => (
  <StoryTimingContext.Provider value={timing}>
    <AbsoluteFill style={{background: PAPER, overflow: "hidden"}}>
      <Sequence from={timing.narrationStart} durationInFrames={timing.narrationSplitLocalFrame} premountFor={30}>
        <Audio src={v7(timing.narrationAudioFile)} endAt={timing.narrationSplitLocalFrame} />
      </Sequence>
      <Sequence from={timing.recapStart} durationInFrames={timing.narrationPartTwoFrames} premountFor={30}>
        <Audio src={v7(timing.narrationAudioFile)} startFrom={timing.narrationSplitLocalFrame} />
      </Sequence>
      <CoverAndOriginal />
      <HookChapter />
      <EarlyYearsChapter />
      <SkillChapter />
      <KoveChapter />
      <ZxmotoChapter />
      <RaceSetupChapter />
      <RaceAndCelebration />
      <ClosingRecap />
      <ClosingSource />
      <CaptionLayer />
    </AbsoluteFill>
  </StoryTimingContext.Provider>
);

export const ZhangXueStoryPilotV9: React.FC = () => <StoryComposition timing={V9_TIMING} />;
export const ZhangXueStoryMasterV10: React.FC = () => <StoryComposition timing={FORMAL_TIMING} />;
