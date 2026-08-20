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
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-story-documentary-v7.json";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#e9ede6";
const INK = "#142c24";
const GREEN = "#4f8e70";
const COPPER = "#ba7a4c";
const WHITE = "#ffffff";
const CAPTION_BOTTOM = 44;

const COVER_END = 48;
const WISH_START = 48;
const WISH_END = 171;
const PRACTICE_START = 171;
const PRACTICE_END = 258;
const ORIGIN_START = 258;
const ORIGIN_END = 803;
const CRAFT_START = 803;
const CRAFT_END = 1323;
const KOVE_START = 1323;
const KOVE_END = 1691;
const ZXMOTO_START = 1691;
const ZXMOTO_END = 2199;
const RACE_SETUP_START = 2199;
const RACE_SETUP_END = 2866;
const RACE_START = 2866;
const RACE_END = 3262;
const CELEBRATION_START = 3262;
const CELEBRATION_END = 3568;
const CLOSING_START = 3568;
const CLOSING_END = 3739;

export const ZHANG_XUE_STORY_V7_DURATION_FRAMES = CLOSING_END;

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v7/${file}`);

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
  position: "bottom" | "source_top";
};

const captions = (captionsSource as {segments: Caption[]}).segments;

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
    left: 58,
    top: 48,
    zIndex: 20,
    fontFamily: FONT,
    fontSize: 19,
    lineHeight: 1,
    fontWeight: 850,
    color: inverse ? WHITE : INK,
    letterSpacing: 0,
    textShadow: inverse ? "0 2px 12px rgba(0,0,0,.8)" : "none"
  }}>
    {children}
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const sourceTop = caption.position === "source_top";
  return (
    <div style={{
      position: "absolute",
      zIndex: 90,
      left: sourceTop ? 180 : 220,
      right: sourceTop ? 180 : 220,
      top: sourceTop ? 136 : undefined,
      bottom: sourceTop ? undefined : CAPTION_BOTTOM,
      color: WHITE,
      fontFamily: FONT,
      fontSize: 51,
      lineHeight: 1.18,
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

const SourceVideo: React.FC<{from: number; to: number; file: string; muted?: boolean; volume?: number}> = ({from, to, file, muted = true, volume = 1}) => (
  <Sequence from={from} durationInFrames={to - from} premountFor={30}>
    <AbsoluteFill style={{background: "#18241f"}}>
      <OffthreadVideo muted={muted} volume={muted ? 0 : volume} src={media(file)} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const LowRoute: React.FC<{from: number; to: number; labels: string[]; tone?: string}> = ({from, to, labels, tone = GREEN}) => {
  const frame = useCurrentFrame();
  const lineProgress = progress(frame, from + 20, to - 24);
  const x = interpolate(lineProgress, [0, 1], [280, 1640]);
  const positions = labels.map((_, index) => 340 + index * (1240 / Math.max(labels.length - 1, 1)));
  return (
    <>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: "absolute", inset: 0, zIndex: 4}} aria-hidden="true">
        <path d="M 280 808 L 1640 808" stroke="rgba(47,76,64,.25)" strokeWidth="3" />
        <path d={`M 280 808 L ${x} 808`} stroke={tone} strokeWidth="7" strokeLinecap="round" />
        <circle cx={x} cy="808" r="12" fill={PAPER} stroke={tone} strokeWidth="5" />
        {positions.map((position) => {
          const active = interpolate(x, [position - 28, position + 28], [0, 1], clamp);
          return <circle key={position} cx={position} cy="808" r="7" fill={tone} opacity={active} />;
        })}
      </svg>
      {labels.map((label, index) => {
        const position = positions[index];
        const active = interpolate(x, [position - 28, position + 28], [0, 1], clamp);
        return (
          <div key={label} style={{
            position: "absolute",
            left: position - 92,
            top: 838,
            width: 184,
            textAlign: "center",
            color: INK,
            fontFamily: FONT,
            fontSize: 23,
            fontWeight: 850,
            opacity: active
          }}>{label}</div>
        );
      })}
    </>
  );
};

const Cover: React.FC = () => (
  <Sequence from={0} durationInFrames={COVER_END} premountFor={30}>
    <AbsoluteFill style={{background: PAPER}}>
      <Img src={media("cover-video-1920x1080.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const OriginalOpening: React.FC = () => (
  <>
    <SourceVideo from={WISH_START} to={WISH_END} file="interview-2006-29.3-33.4-portrait-fit-16x9-v7.mp4" muted={false} volume={0.85} />
    <SourceVideo from={PRACTICE_START} to={PRACTICE_END} file="interview-2006-681.6-684.5-practice-original-audio-internal.mp4" muted={false} volume={0.82} />
  </>
);

const Origin: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < ORIGIN_START || frame >= ORIGIN_END) return null;
  const portrait = enter(frame, ORIGIN_START + 4, 18);
  const steps = [
    {year: "16 岁", label: "修车"},
    {year: "17 岁", label: "开车行"},
    {year: "2006", label: "想进车队"}
  ];
  return (
    <AbsoluteFill style={{background: PAPER, color: INK, fontFamily: FONT}}>
      <SourceLabel>2006｜湖南怀化｜节目同期记录</SourceLabel>
      <div style={{position: "absolute", left: 78, top: 150, width: 692, height: 604, overflow: "hidden", opacity: portrait, background: "#283a32", boxShadow: "0 28px 62px rgba(17,43,33,.2)"}}>
        <Img src={media("zhangxue-2006-portrait-30.5s.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      </div>
      <div style={{position: "absolute", left: 890, top: 326, width: 720, display: "flex", gap: 46, alignItems: "flex-end"}}>
        {steps.map((step, index) => {
          const visible = enter(frame, ORIGIN_START + 44 + index * 52, 14);
          return (
            <div key={step.label} style={{opacity: visible, minWidth: index === 2 ? 260 : 150}}>
              <div style={{color: GREEN, fontSize: 25, fontWeight: 850}}>{step.year}</div>
              <div style={{marginTop: 10, fontSize: index === 2 ? 45 : 38, lineHeight: 1.05, fontWeight: 940}}>{step.label}</div>
            </div>
          );
        })}
      </div>
      <LowRoute from={ORIGIN_START} to={ORIGIN_END} labels={["修车行", "江边练车", "车队"]} />
    </AbsoluteFill>
  );
};

const Craft: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CRAFT_START || frame >= CRAFT_END) return null;
  const phase = progress(frame, CRAFT_START + 22, CRAFT_END - 36);
  return (
    <AbsoluteFill style={{background: "#20372d", color: WHITE, fontFamily: FONT}}>
      <Img src={media("concept-workbench-factory-dakar-image2-20260817-2048x1152.png")} style={{width: "100%", height: "100%", objectFit: "cover", opacity: .72}} />
      <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(12,28,22,.88), rgba(12,28,22,.18) 72%, rgba(12,28,22,.55))"}} />
      <SourceLabel inverse>职业经历｜具名报道转述｜编辑概念层</SourceLabel>
      <div style={{position: "absolute", left: 94, top: 458, display: "flex", gap: 50, alignItems: "center", fontSize: 40, fontWeight: 920}}>
        {["车队", "机械", "工厂"].map((item, index) => {
          const itemProgress = interpolate(phase, [index * .29, index * .29 + .22], [0, 1], clamp);
          return <React.Fragment key={item}>
            {index > 0 ? <span style={{color: "#a9d3bd", opacity: itemProgress}}>→</span> : null}
            <span style={{opacity: itemProgress, transform: `translateY(${(1 - itemProgress) * 16}px)`}}>{item}</span>
          </React.Fragment>;
        })}
      </div>
      <div style={{position: "absolute", left: 94, top: 700, color: "#d8e8dc", fontSize: 25, fontWeight: 760}}>2009–2012 浙江摩托车工厂｜2013 重庆造车</div>
    </AbsoluteFill>
  );
};

const Kove: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < KOVE_START || frame >= KOVE_END) return null;
  const firstVideoStart = KOVE_START;
  const firstVideoEnd = firstVideoStart + 163;
  const secondVideoStart = firstVideoEnd;
  return (
    <AbsoluteFill style={{background: "#2f2721"}}>
      <Sequence from={firstVideoStart} durationInFrames={firstVideoEnd - firstVideoStart} premountFor={30}>
        <AbsoluteFill><OffthreadVideo muted src={media("kove-2023-dakar-26.95-28.95-v7-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>
      </Sequence>
      <Sequence from={secondVideoStart} durationInFrames={KOVE_END - secondVideoStart} premountFor={30}>
        <AbsoluteFill><OffthreadVideo muted src={media("kove-2023-dakar-42.8-44.8-v7-long-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>
      </Sequence>
      <SourceLabel inverse>2017→2023｜凯越达喀尔团队资料</SourceLabel>
    </AbsoluteFill>
  );
};

const ZXMOTO: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < ZXMOTO_START || frame >= ZXMOTO_END) return null;
  const offset = frame - ZXMOTO_START;
  const photo = offset < 169
    ? "01-zhangxue-factory-interview.jpg"
    : offset < 338
      ? "03-zxmoto-workshop-inspection.jpg"
      : "06-zxmoto-820rr-product.jpg";
  return (
    <AbsoluteFill style={{background: "#14261f", color: WHITE, fontFamily: FONT}}>
      <Img src={media(photo)} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,29,22,.8), rgba(10,29,22,.1) 66%, rgba(10,29,22,.38))"}} />
      <SourceLabel inverse>重庆工厂资料｜2026.04</SourceLabel>
    </AbsoluteFill>
  );
};

const RaceSetup: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < RACE_SETUP_START || frame >= RACE_SETUP_END) return null;
  const offset = frame - RACE_SETUP_START;
  const secondDay = offset > 294;
  return (
    <AbsoluteFill style={{background: "#18231f", color: WHITE, fontFamily: FONT}}>
      <Img src={media(offset < 294 ? "05-worldssp-debise-820rr.jpg" : "worldsbk-race2-zxmoto-official.jpg")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
      <div style={{position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(8,18,16,.72), rgba(8,18,16,.08) 68%, rgba(8,18,16,.5))"}} />
      <SourceLabel inverse>2026.03｜WorldSSP 葡萄牙站｜官方赛报</SourceLabel>
      <div style={{position: "absolute", right: 68, top: 166, textAlign: "right", opacity: enter(frame, RACE_SETUP_START + 18, 12)}}>
        <div style={{fontSize: 52, lineHeight: 1, fontWeight: 960}}>{secondDay ? "03.29" : "03.28"}</div>
        <div style={{marginTop: 10, color: "#d7ebdf", fontSize: 25, fontWeight: 850}}>{secondDay ? "Race 2" : "Race 1"}</div>
      </div>
    </AbsoluteFill>
  );
};

const Finish: React.FC = () => (
  <>
    <SourceVideo from={RACE_START} to={RACE_END} file="worldsbk-portimao-race2-finish-and-pit-138.4-151.6-original-audio-internal.mp4" muted={false} volume={0.9} />
    <SourceVideo from={CELEBRATION_START} to={CELEBRATION_END} file="worldsbk-portimao-double-celebration-7.2-17.4-original-audio-internal.mp4" muted={false} volume={0.72} />
    <SourceVideo from={CLOSING_START} to={CLOSING_END} file="interview-2006-1088.9-1094.6-portrait-fit-16x9-v7.mp4" muted={false} volume={0.75} />
  </>
);

export const ZhangXueStoryPilotV7: React.FC = () => (
  <AbsoluteFill style={{background: PAPER, overflow: "hidden"}}>
    <Sequence from={ORIGIN_START} durationInFrames={ORIGIN_END - ORIGIN_START} premountFor={30}><Audio src={media("v7-voice-a.mp3")} /></Sequence>
    <Sequence from={CRAFT_START} durationInFrames={CRAFT_END - CRAFT_START} premountFor={30}><Audio src={media("v7-voice-b.mp3")} /></Sequence>
    <Sequence from={KOVE_START} durationInFrames={KOVE_END - KOVE_START} premountFor={30}><Audio src={media("v7-voice-c.mp3")} /></Sequence>
    <Sequence from={ZXMOTO_START} durationInFrames={ZXMOTO_END - ZXMOTO_START} premountFor={30}><Audio src={media("v7-voice-d.mp3")} /></Sequence>
    <Sequence from={RACE_SETUP_START} durationInFrames={RACE_SETUP_END - RACE_SETUP_START} premountFor={30}><Audio src={media("v7-voice-e.mp3")} /></Sequence>
    <Cover />
    <OriginalOpening />
    <Origin />
    <Craft />
    <Kove />
    <ZXMOTO />
    <RaceSetup />
    <Finish />
    <CaptionLayer />
  </AbsoluteFill>
);
