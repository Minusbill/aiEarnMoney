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
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-story-documentary-v6.json";
import timelineSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/timeline-story-documentary-v6.json";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#edf0e9";
const PAPER_DEEP = "#d8e0d7";
const INK = "#173029";
const ROAD = "#29443b";
const MOSS = "#6d9563";
const GREEN = "#4d896c";
const COPPER = "#ad7148";
const WHITE = "#ffffff";
// The route owns a band below the factual cards and above the subtitle safe area.
// No label or factual image is placed in this band.
const ROUTE_Y = 822;
const ROUTE_CONNECTOR_Y = 806;
const ROUTE_START_X = 180;
const ROUTE_END_X = 1740;
const BOTTOM_CAPTION_BOTTOM = 42;
const COVER_END = 63;
const INTERVIEW_END = 186;
const EARLY_START = 201;
const EARLY_END = 828;
const SKILL_START = 842;
const SKILL_END = 1476;
const KOVE_START = 1491;
const KOVE_END = 2056;
const ZXMOTO_START = 2071;
const ZXMOTO_END = 2629;
const RACE_PRELUDE_START = 2644;
const RACE_PRELUDE_END = 3366;
const RACE_ORIGINAL_START = 3381;
const RACE_ORIGINAL_END = 3777;
const CELEBRATION_START = 3792;
const CELEBRATION_END = 4098;
const CLOSING_THEME_START = 4113;
const CLOSING_THEME_END = 4284;
const FPS_DURATION = Number((timelineSource as {durationSec: number}).durationSec) * FPS;
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v6/${file}`);

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
  position: "bottom" | "source_top";
};

const captions = (captionsSource as {segments: Caption[]}).segments;

export const STORY_DOCUMENTARY_V6_DURATION_FRAMES = Math.ceil(FPS_DURATION);

const enter = (frame: number, start: number, duration = 12) => interpolate(frame, [start, start + duration], [0, 1], {
  ...clamp,
  easing: Easing.bezier(0.16, 1, 0.3, 1)
});

const progress = (frame: number, start: number, end: number) => interpolate(frame, [start, end], [0, 1], {
  ...clamp,
  easing: Easing.inOut(Easing.cubic)
});

const SourceLabel: React.FC<{children: React.ReactNode; inverse?: boolean}> = ({children, inverse = false}) => (
  <div style={{
    position: "absolute",
    left: 64,
    top: 52,
    zIndex: 52,
    color: inverse ? WHITE : INK,
    fontFamily: FONT,
    fontSize: 18,
    fontWeight: 850,
    lineHeight: 1,
    letterSpacing: 0,
    textShadow: inverse ? "0 2px 10px rgba(0,0,0,.76)" : "none"
  }}>
    {children}
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const top = caption.position === "source_top" ? 142 : undefined;
  const bottom = caption.position === "source_top" ? undefined : BOTTOM_CAPTION_BOTTOM;
  return (
    <div style={{
      position: "absolute",
      zIndex: 90,
      left: caption.position === "source_top" ? 170 : 220,
      right: caption.position === "source_top" ? 170 : 220,
      top,
      bottom,
      color: WHITE,
      fontFamily: FONT,
      fontSize: 52,
      lineHeight: 1.2,
      fontWeight: 900,
      letterSpacing: 0,
      textAlign: "center",
      textShadow: "0 3px 0 #13221d, 3px 0 0 #13221d, -3px 0 0 #13221d, 0 -3px 0 #13221d, 0 8px 20px rgba(0,0,0,.68)",
      pointerEvents: "none"
    }}>
      {caption.displayLines.map((line) => <div key={line}>{line}</div>)}
    </div>
  );
};

const BottomRoute: React.FC<{
  from: number;
  to: number;
  tone?: string;
  riderAsset?: string;
  riderFrom?: number;
  riderTo?: number;
  riderHeight?: number;
  waypoints?: number[];
}> = ({
  from,
  to,
  tone = GREEN,
  riderAsset,
  riderFrom = from + 18,
  riderTo = to - 18,
  riderHeight = 138,
  waypoints = []
}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const ride = progress(frame, riderFrom, Math.max(riderFrom + 1, riderTo));
  const riderX = interpolate(ride, [0, 1], [ROUTE_START_X + 24, ROUTE_END_X - 24]);
  const exit = interpolate(frame, [to - 16, to - 1], [1, 0], clamp);
  const riderTop = ROUTE_Y - riderHeight - 18;
  return (
    <>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 2, opacity: exit}} aria-hidden="true">
        <path d={`M ${ROUTE_START_X} ${ROUTE_Y} L ${ROUTE_END_X} ${ROUTE_Y}`} stroke={PAPER_DEEP} strokeWidth="4" strokeLinecap="round" opacity=".72" />
        <path d={`M ${ROUTE_START_X} ${ROUTE_Y} L ${riderX} ${ROUTE_Y}`} stroke={tone} strokeWidth="8" strokeLinecap="round" />
        <path d={`M ${ROUTE_START_X + 10} ${ROUTE_Y} L ${riderX - 10} ${ROUTE_Y}`} stroke="#f7f9f4" strokeWidth="2" strokeDasharray="10 14" opacity=".72" />
        {waypoints.map((waypoint) => {
          const passed = interpolate(riderX, [waypoint - 24, waypoint + 24], [0, 1], clamp);
          const ring = interpolate(passed, [0, .18, .72, 1], [0, 1, .34, 0], clamp);
          return (
            <React.Fragment key={waypoint}>
              <circle cx={waypoint} cy={ROUTE_Y} r="11" fill={PAPER} stroke={tone} strokeWidth="3" opacity={.2 + passed * .8} />
              <circle cx={waypoint} cy={ROUTE_Y} r="5" fill={tone} opacity={passed} />
              <circle cx={waypoint} cy={ROUTE_Y} r={12 + ring * 22} fill="none" stroke={tone} strokeWidth="3" opacity={ring * .72} />
            </React.Fragment>
          );
        })}
      </svg>
      {riderAsset ? (
        <Img src={media(riderAsset)} style={{
          position: "absolute",
          left: riderX,
          top: riderTop,
          zIndex: 18,
          height: riderHeight,
          width: "auto",
          transform: "translateX(-50%)",
          imageRendering: "pixelated",
          opacity: enter(frame, riderFrom, 10) * exit
        }} />
      ) : (
        <div style={{
          position: "absolute",
          left: riderX,
          top: ROUTE_Y - 11,
          zIndex: 18,
          width: 18,
          height: 18,
          borderRadius: 10,
          transform: "translateX(-50%)",
          background: tone,
          border: `5px solid ${PAPER}`,
          boxShadow: `0 0 0 5px ${tone}`,
          opacity: exit
        }} />
      )}
    </>
  );
};

const InterviewOpening: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < COVER_END || frame >= INTERVIEW_END) return null;
  return (
    <Sequence from={COVER_END} durationInFrames={INTERVIEW_END - COVER_END} premountFor={30}>
      <AbsoluteFill>
        <OffthreadVideo muted src={media("interview-2006-29.3-33.4-landscape.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </AbsoluteFill>
    </Sequence>
  );
};

const CoverOpening: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= COVER_END) return null;
  return (
    <Sequence from={0} durationInFrames={COVER_END} premountFor={30}>
      <AbsoluteFill style={{background: PAPER}}>
        <Img src={media("cover-video-1920x1080.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </AbsoluteFill>
    </Sequence>
  );
};

const EarlyYears: React.FC = () => {
  const frame = useCurrentFrame();
  const start = EARLY_START;
  const end = EARLY_END;
  if (frame < start || frame >= end) return null;
  const facts = [
    {year: "14 岁", lines: ["开始独立生活"], x: 860, at: start + 58},
    {year: "16 岁", lines: ["放弃读书", "开始修车"], x: 1195, at: start + 170},
    {year: "17 岁", lines: ["自己开起车行"], x: 1530, at: start + 290}
  ];
  const showPortrait = frame < start + 185;
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2006｜湖南怀化</SourceLabel>
      <div style={{position: "absolute", left: 80, top: 142, fontSize: 56, lineHeight: 1.05, fontWeight: 950}}>先让车队看见自己</div>
      <div style={{position: "absolute", left: 82, top: 222, color: "#547064", fontSize: 23, fontWeight: 760}}>一间修车行，和一条通往车队的路</div>
      {showPortrait ? (
        <div style={{position: "absolute", left: 94, top: 336, width: 580, height: 406, overflow: "hidden", background: "#253b33", boxShadow: "0 22px 48px rgba(27,53,43,.18)"}}>
          <Img src={media("zhangxue-2006-portrait-30.5s.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </div>
      ) : null}
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 3}} aria-hidden="true">
        {facts.map((fact) => {
          const reveal = enter(frame, fact.at, 15);
          return <path key={fact.year} d={`M ${fact.x} 592 L ${fact.x} ${ROUTE_CONNECTOR_Y}`} stroke={MOSS} strokeWidth="4" opacity={reveal * .62} />;
        })}
      </svg>
      {facts.map((fact) => {
        const opacity = enter(frame, fact.at, 15);
        return (
          <div key={fact.year} style={{position: "absolute", left: fact.x - 126, top: 398, width: 252, textAlign: "center", opacity, transform: `translateY(${(1 - opacity) * 16}px)`}}>
            <div style={{width: 30, height: 30, borderRadius: 15, background: MOSS, border: `8px solid ${PAPER}`, margin: "0 auto 15px"}} />
            <div style={{fontSize: 25, color: MOSS, fontWeight: 950}}>{fact.year}</div>
            <div style={{marginTop: 8, fontSize: 34, lineHeight: 1.08, fontWeight: 940}}>{fact.lines.map((line) => <div key={line}>{line}</div>)}</div>
          </div>
        );
      })}
      <BottomRoute from={start + 185} to={end} tone={MOSS} riderAsset="concept-zhangxue-pixel-stage-2006-v4-20260817.png" waypoints={facts.map((fact) => fact.x)} />
    </AbsoluteFill>
  );
};

const SkillRoute: React.FC = () => {
  const frame = useCurrentFrame();
  const start = SKILL_START;
  const end = SKILL_END;
  if (frame < start || frame >= end) return null;
  const riderX = interpolate(progress(frame, start + 18, end - 18), [0, 1], [ROUTE_START_X + 24, ROUTE_END_X - 24]);
  const milestones = [
    {year: "职业车队", detail: "特技车手｜机械师", x: 400, at: start + 70},
    {year: "2009–2012", detail: "浙江摩托车工厂", x: 960, at: start + 220},
    {year: "2013", detail: "重庆造车", x: 1510, at: start + 370}
  ];
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>职业积累｜具名媒体转述总台报道</SourceLabel>
      <div style={{position: "absolute", left: 84, top: 154, fontSize: 58, fontWeight: 950, lineHeight: 1.05}}>一台车，从上场到造出来</div>
      <div style={{position: "absolute", left: 88, top: 237, color: "#567066", fontSize: 24, fontWeight: 760}}>车队、维修和工厂，一段段接上他的造车经验</div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 3}} aria-hidden="true">
        {milestones.map((milestone) => {
          const passed = interpolate(riderX, [milestone.x - 54, milestone.x + 54], [0, 1], clamp);
          return <path key={milestone.year} d={`M ${milestone.x} 612 L ${milestone.x} ${ROUTE_CONNECTOR_Y}`} stroke={MOSS} strokeWidth="4" opacity={passed * .62} />;
        })}
      </svg>
      {milestones.map((milestone) => {
        const opacity = interpolate(riderX, [milestone.x - 54, milestone.x + 54], [0, 1], clamp);
        return (
          <div key={milestone.year} style={{position: "absolute", left: milestone.x - 150, top: 420, width: 300, textAlign: "center", opacity, transform: `translateY(${(1 - opacity) * 12}px)`}}>
            <div style={{width: 32, height: 32, borderRadius: 20, background: MOSS, margin: "0 auto 24px", border: `8px solid ${PAPER}`}} />
            <div style={{fontSize: 32, lineHeight: 1, fontWeight: 950}}>{milestone.year}</div>
            <div style={{marginTop: 13, color: "#567066", fontSize: 21, fontWeight: 800}}>{milestone.detail}</div>
          </div>
        );
      })}
      <BottomRoute from={start} to={end} tone={MOSS} riderAsset="concept-zhangxue-pixel-stage-2013-v4-20260817.png" waypoints={milestones.map((milestone) => milestone.x)} />
    </AbsoluteFill>
  );
};

const KoveChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const start = KOVE_START;
  const end = KOVE_END;
  if (frame < start || frame >= end) return null;
  const relationship = frame < 1662;
  const result = frame >= 1818;
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      {relationship ? (
        <>
          <SourceLabel>2017｜共同创业事实｜具名媒体转述总台报道</SourceLabel>
          <div style={{position: "absolute", left: 0, right: 0, top: 212, textAlign: "center", fontSize: 62, fontWeight: 950, lineHeight: 1}}>张雪 <span style={{color: COPPER}}>＋</span> 合伙人</div>
          <div style={{position: "absolute", left: 0, right: 0, top: 306, textAlign: "center", color: COPPER, fontSize: 42, fontWeight: 950}}>共同创立凯越机车</div>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
            <path d="M 570 510 L 960 690 L 1350 510" fill="none" stroke={COPPER} strokeWidth="10" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - progress(frame, start + 12, start + 90)} />
            <rect x="830" y="654" width="260" height="96" fill="none" stroke={COPPER} strokeWidth="7" opacity={enter(frame, start + 78, 12)} />
          </svg>
          <div style={{position: "absolute", left: 0, right: 0, top: 788, textAlign: "center", color: "#61766d", fontSize: 22, fontWeight: 780}}>2017 同期现场影像仍未找到，不用后年图片补造。</div>
        </>
      ) : null}
      <Sequence from={1662} durationInFrames={88} premountFor={30}>
        <AbsoluteFill style={{background: "#263b33"}}>
          <OffthreadVideo muted src={media("kove-2023-dakar-26.95-28.95-safe-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={1750} durationInFrames={68} premountFor={30}>
        <AbsoluteFill style={{background: "#263b33"}}>
          <OffthreadVideo muted src={media("kove-2023-dakar-42.8-44.8-safe-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
        </AbsoluteFill>
      </Sequence>
      {result ? <KoveResult from={1818} /> : null}
    </AbsoluteFill>
  );
};

const KoveResult: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const lanes = [560, 670, 780];
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2023｜Dakar 官方回顾</SourceLabel>
      <div style={{position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", fontSize: 58, fontWeight: 950}}>三辆赛车全部抵达终点</div>
      <div style={{position: "absolute", left: 0, right: 0, top: 426, textAlign: "center", color: COPPER, fontSize: 25, fontWeight: 850}}>凯越车手团队的结果</div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
        {lanes.map((y, index) => {
          const ride = progress(frame, from + index * 10, from + 96 + index * 10);
          const x = interpolate(ride, [0, 1], [390, 1530]);
          return <React.Fragment key={y}>
            <path d={`M 390 ${y} L 1540 ${y}`} stroke="#b7c4b7" strokeWidth="10" />
            <path d={`M 390 ${y} L ${x} ${y}`} stroke={COPPER} strokeWidth="10" />
            <rect x={x - 18} y={y - 18} width="36" height="36" fill={COPPER} />
            <rect x="1540" y={y - 36} width="7" height="72" fill={INK} />
          </React.Fragment>;
        })}
      </svg>
    </AbsoluteFill>
  );
};

const ZXMOTOChapter: React.FC = () => {
  const frame = useCurrentFrame();
  const start = ZXMOTO_START;
  const end = ZXMOTO_END;
  if (frame < start || frame >= end) return null;
  if (frame < 2260) {
    return (
      <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
        <SourceLabel>2024.04｜重庆｜公司成立事实</SourceLabel>
        <div style={{position: "absolute", left: 132, top: 250, fontSize: 30, color: GREEN, fontWeight: 930}}>2024.04｜新的起点</div>
        <div style={{position: "absolute", left: 128, top: 304, fontSize: 72, fontWeight: 960, lineHeight: 1}}>重庆，重新起线</div>
        <div style={{position: "absolute", left: 134, top: 396, color: "#567066", fontSize: 30, fontWeight: 780}}>重庆张雪机车工业有限公司成立</div>
        <div style={{position: "absolute", left: 134, top: 452, color: GREEN, fontSize: 40, fontWeight: 930}}>品牌：ZXMOTO</div>
        <BottomRoute from={start} to={2260} tone={GREEN} riderAsset="concept-zhangxue-pixel-stage-founder-v4-20260817.png" riderFrom={start + 24} riderTo={2237} riderHeight={190} waypoints={[1540]} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: "#15271f"}}>
      <Img src={media("zhangxue-factory-interview-2026.jpg")} style={{width: "100%", height: "100%", objectFit: "cover", opacity: .96}} />
      <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(16,34,27,.76), rgba(16,34,27,.08) 60%, rgba(16,34,27,.28))"}} />
      <SourceLabel inverse>新华社资料｜2026-04-01 重庆工厂回访</SourceLabel>
      <div style={{position: "absolute", left: 82, top: 660, color: WHITE, fontFamily: FONT, fontSize: 58, fontWeight: 950, lineHeight: 1.08}}>重新回到重庆造车</div>
      <div style={{position: "absolute", left: 86, top: 738, color: "#d6e7dc", fontFamily: FONT, fontSize: 22, fontWeight: 800}}>资料发生在 2026 年，用来建立重庆造车语境。</div>
    </AbsoluteFill>
  );
};

const RacePrelude: React.FC = () => {
  const frame = useCurrentFrame();
  const start = RACE_PRELUDE_START;
  if (frame < start || frame >= RACE_PRELUDE_END) return null;
  const opacity = enter(frame, start, 15);
  const race1 = enter(frame, start + 28, 10);
  const race2 = enter(frame, start + 76, 10);
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT, opacity}}>
      <SourceLabel>2026.03｜WorldSSP 葡萄牙站｜WorldSBK 官方赛报</SourceLabel>
      <div style={{position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", fontSize: 54, fontWeight: 950}}>一台 820RR，两个比赛日</div>
      <div style={{position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", color: "#547064", fontSize: 22, fontWeight: 800}}>驾驶者、车队、赛车品牌与创始人，分别落在自己的位置</div>
      <div style={{position: "absolute", left: 452, top: 440, opacity: race1, textAlign: "center"}}>
        <div style={{fontSize: 58, color: GREEN, fontWeight: 960}}>03.28</div><div style={{fontSize: 30, fontWeight: 900, marginTop: 12}}>Race 1</div>
      </div>
      <div style={{position: "absolute", left: 1230, top: 440, opacity: race2, textAlign: "center"}}>
        <div style={{fontSize: 58, color: GREEN, fontWeight: 960}}>03.29</div><div style={{fontSize: 30, fontWeight: 900, marginTop: 12}}>Race 2</div>
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0}} aria-hidden="true">
        <path d="M 600 606 L 1320 606" stroke={GREEN} strokeWidth="8" strokeDasharray="20 18" opacity={Math.min(race1, race2)} />
      </svg>
      <div style={{position: "absolute", left: 0, right: 0, top: 680, display: "flex", justifyContent: "center", gap: 46, color: "#425f53", fontSize: 26, fontWeight: 850}}>
        <span>Debise｜驾驶</span><span>Evan Bros｜参赛</span><span>ZXMOTO｜赛车品牌</span><span>张雪｜创始人</span>
      </div>
    </AbsoluteFill>
  );
};

const RaceOriginal: React.FC = () => (
  <Sequence from={RACE_ORIGINAL_START} durationInFrames={RACE_ORIGINAL_END - RACE_ORIGINAL_START} premountFor={30}>
    <AbsoluteFill style={{background: "#13231d"}}>
      <OffthreadVideo src={media("worldsbk-race2-finish-and-pit-original-audio-internal.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const CelebrationOriginal: React.FC = () => (
  <Sequence from={CELEBRATION_START} durationInFrames={CELEBRATION_END - CELEBRATION_START} premountFor={30}>
    <AbsoluteFill style={{background: "#14261f"}}>
      <OffthreadVideo src={media("worldsbk-portimao-double-celebration-original-audio-internal.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const ClosingTheme: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CLOSING_THEME_START || frame >= CLOSING_THEME_END) return null;
  return (
    <Sequence from={CLOSING_THEME_START} durationInFrames={CLOSING_THEME_END - CLOSING_THEME_START} premountFor={30}>
      <AbsoluteFill style={{background: "#233b31"}}>
        <OffthreadVideo src={media("interview-2006-1088.9-1094.6-closing-theme-internal.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </AbsoluteFill>
    </Sequence>
  );
};

export const ZhangXueTimelinePilotV6: React.FC = () => (
  <AbsoluteFill style={{background: PAPER, overflow: "hidden"}}>
    <Sequence from={COVER_END} durationInFrames={INTERVIEW_END - COVER_END} premountFor={30}><Audio src={media("interview-2006-29.3-33.4-original-audio-internal.m4a")} /></Sequence>
    <Sequence from={EARLY_START} durationInFrames={EARLY_END - EARLY_START} premountFor={30}><Audio src={media("v6-voice-a.mp3")} /></Sequence>
    <Sequence from={SKILL_START} durationInFrames={SKILL_END - SKILL_START} premountFor={30}><Audio src={media("v6-voice-b.mp3")} /></Sequence>
    <Sequence from={KOVE_START} durationInFrames={KOVE_END - KOVE_START} premountFor={30}><Audio src={media("v6-voice-c.mp3")} /></Sequence>
    <Sequence from={ZXMOTO_START} durationInFrames={ZXMOTO_END - ZXMOTO_START} premountFor={30}><Audio src={media("v6-voice-d.mp3")} /></Sequence>
    <Sequence from={RACE_PRELUDE_START} durationInFrames={RACE_PRELUDE_END - RACE_PRELUDE_START} premountFor={30}><Audio src={media("v6-voice-e.mp3")} /></Sequence>
    <CoverOpening />
    <InterviewOpening />
    <EarlyYears />
    <SkillRoute />
    <KoveChapter />
    <ZXMOTOChapter />
    <RacePrelude />
    <RaceOriginal />
    <CelebrationOriginal />
    <ClosingTheme />
    <CaptionLayer />
  </AbsoluteFill>
);
