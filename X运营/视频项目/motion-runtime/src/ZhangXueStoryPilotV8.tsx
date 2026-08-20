import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame
} from "remotion";
import captionsSource from "../../2026-08-14-张雪与张雪机车-人物介绍/production-docs/pilot/captions-story-documentary-v8r4.json";

const FPS = 30;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#e9ede6";
const INK = "#142c24";
const WHITE = "#ffffff";

const COVER_END = 48;
const WISH_START = 48;
const WISH_END = 171;
const PRACTICE_START = 171;
const PRACTICE_END = 258;
const ORIGIN_START = 258;
const ORIGIN_END = 658;
const CRAFT_START = 658;
const CRAFT_END = 1084;
const KOVE_START = 1084;
const KOVE_END = 1548;
const ZXMOTO_START = 1548;
const ZXMOTO_END = 2088;
const RACE_SETUP_START = 2088;
const RACE_SETUP_END = 3163;
const RACE_START = 3163;
const RACE_END = 3559;
const CELEBRATION_START = 3559;
const CELEBRATION_END = 3865;
const CLOSING_START = 3865;
const CLOSING_END = 4036;

export const ZHANG_XUE_STORY_V8_DURATION_FRAMES = CLOSING_END;

const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const media = (file: string) => staticFile(`zhangxue-timeline-pilot-v7/${file}`);

type Caption = {
  startSec: number;
  endSec: number;
  displayLines: string[];
};

const captions = (captionsSource as {segments: Caption[]}).segments;

const SourceLabel: React.FC<{from: number; to: number; children: React.ReactNode; inverse?: boolean}> = ({from, to, children, inverse = false}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  return <div style={{
    position: "absolute",
    left: 58,
    top: 48,
    zIndex: 30,
    color: inverse ? WHITE : INK,
    fontFamily: FONT,
    fontSize: 17,
    lineHeight: 1,
    fontWeight: 800,
    letterSpacing: 0,
    textShadow: inverse ? "0 2px 12px rgba(0,0,0,.78)" : "none"
  }}>{children}</div>;
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const isSourceAudio =
    (frame >= WISH_START && frame < ORIGIN_START) ||
    (frame >= RACE_START && frame < CLOSING_END);
  const second = frame / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption || isSourceAudio) return null;
  const youngSourceFrame = frame >= ORIGIN_START && frame < ORIGIN_START + 201;
  return (
    <div style={{
      position: "absolute",
      zIndex: 90,
      left: youngSourceFrame ? 72 : 196,
      right: youngSourceFrame ? "auto" : 196,
      width: youngSourceFrame ? 620 : "auto",
      bottom: youngSourceFrame ? 92 : 44,
      color: WHITE,
      fontFamily: FONT,
      fontSize: youngSourceFrame ? 42 : 49,
      lineHeight: 1.17,
      fontWeight: 900,
      letterSpacing: 0,
      textAlign: youngSourceFrame ? "left" : "center",
      textShadow: "0 3px 0 #13221d, 3px 0 0 #13221d, -3px 0 0 #13221d, 0 -3px 0 #13221d, 0 8px 20px rgba(0,0,0,.68)"
    }}>
      {caption.displayLines.map((line) => <div key={line}>{line}</div>)}
    </div>
  );
};

type PhotoFocus = "center" | "left" | "right";

const DocumentaryPhoto: React.FC<{
  from: number;
  to: number;
  file: string;
  fit?: "cover" | "contain";
  focus?: PhotoFocus;
  tone?: "light" | "dark";
  filter?: string;
}> = ({from, to, file, fit = "cover", focus = "center", tone = "dark", filter}) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const localFrame = frame - from;
  const span = to - from;
  const scale = interpolate(localFrame, [0, span], [1, 1.024], clamp);
  const translateX = focus === "left" ? 12 : focus === "right" ? -12 : 0;
  const background = tone === "dark" ? "#14261f" : PAPER;
  const shade = tone === "dark"
    ? "linear-gradient(180deg, rgba(10,24,19,.16), rgba(10,24,19,.04) 55%, rgba(10,24,19,.78))"
    : "linear-gradient(180deg, rgba(233,237,230,.04), rgba(233,237,230,.02) 55%, rgba(20,44,36,.38))";
  return (
    <AbsoluteFill style={{background, overflow: "hidden"}}>
      {fit === "contain" ? (
        <Img
          src={media(file)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(22px) brightness(.68) saturate(.74)",
            transform: "scale(1.08)"
          }}
        />
      ) : null}
      <Img
        src={media(file)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: fit,
          objectPosition: focus,
          filter,
          transform: `translateX(${translateX}px) scale(${scale})`,
          transformOrigin: focus
        }}
      />
      <div style={{position: "absolute", inset: 0, background: shade}} />
    </AbsoluteFill>
  );
};

const SourceVideo: React.FC<{from: number; to: number; file: string; volume?: number}> = ({from, to, file, volume = 0.8}) => (
  <Sequence from={from} durationInFrames={to - from} premountFor={30}>
    <AbsoluteFill style={{background: "#18241f"}}>
      <OffthreadVideo src={media(file)} volume={volume} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const Cover: React.FC = () => (
  <Sequence from={0} durationInFrames={COVER_END} premountFor={30}>
    <AbsoluteFill style={{background: PAPER}}>
      <Img src={media("cover-video-1920x1080.png")} style={{width: "100%", height: "100%", objectFit: "cover"}} />
    </AbsoluteFill>
  </Sequence>
);

const OriginalOpening: React.FC = () => (
  <>
    <SourceVideo from={WISH_START} to={WISH_END} file="interview-2006-29.3-33.4-portrait-fit-16x9-v7.mp4" volume={0.85} />
    <SourceVideo from={PRACTICE_START} to={PRACTICE_END} file="interview-2006-681.6-684.5-practice-original-audio-internal.mp4" volume={0.82} />
  </>
);

const Origin: React.FC = () => {
  return (
    <>
      <DocumentaryPhoto from={ORIGIN_START} to={ORIGIN_START + 201} file="02-2006-footage-still.jpg" focus="center" />
      <DocumentaryPhoto from={ORIGIN_START + 201} to={ORIGIN_END} file="01-zhangxue-factory-interview.jpg" focus="left" />
      <SourceLabel from={ORIGIN_START + 201} to={ORIGIN_END} inverse>2026｜重庆｜工厂回访资料</SourceLabel>
    </>
  );
};

const Craft: React.FC = () => {
  return (
    <>
      <DocumentaryPhoto from={CRAFT_START} to={CRAFT_START + 227} file="03-zxmoto-workshop-inspection.jpg" focus="right" />
      <DocumentaryPhoto from={CRAFT_START + 227} to={CRAFT_END} file="06-zxmoto-820rr-product.jpg" focus="center" />
      <SourceLabel from={CRAFT_START} to={CRAFT_END} inverse>职业经历｜具名报道与工厂回访资料</SourceLabel>
    </>
  );
};

const Kove: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < KOVE_START || frame >= KOVE_END) return null;
  const firstEnd = KOVE_START + 163;
  return (
    <AbsoluteFill style={{background: "#2f2721"}}>
      <Sequence from={KOVE_START} durationInFrames={firstEnd - KOVE_START} premountFor={30}>
        <AbsoluteFill><OffthreadVideo muted src={media("kove-2023-dakar-26.95-28.95-v7-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>
      </Sequence>
      <Sequence from={firstEnd} durationInFrames={KOVE_END - firstEnd} premountFor={30}>
        <AbsoluteFill><OffthreadVideo muted src={media("kove-2023-dakar-42.8-44.8-v8-long-hold.mp4")} style={{width: "100%", height: "100%", objectFit: "cover"}} /></AbsoluteFill>
      </Sequence>
      <SourceLabel from={KOVE_START} to={KOVE_END} inverse>2017→2023｜凯越达喀尔团队资料</SourceLabel>
    </AbsoluteFill>
  );
};

const ZXMOTO: React.FC = () => {
  return (
    <>
      <DocumentaryPhoto from={ZXMOTO_START} to={ZXMOTO_START + 252} file="03-zxmoto-workshop-inspection.jpg" focus="right" />
      <DocumentaryPhoto from={ZXMOTO_START + 252} to={ZXMOTO_END} file="06-zxmoto-820rr-product.jpg" focus="center" />
      <SourceLabel from={ZXMOTO_START} to={ZXMOTO_END} inverse>重庆工厂资料｜2026 年回访</SourceLabel>
    </>
  );
};

const RaceSetup: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < RACE_SETUP_START || frame >= RACE_SETUP_END) return null;
  return (
    <AbsoluteFill style={{background: "#18231f", color: WHITE, fontFamily: FONT}}>
      <DocumentaryPhoto from={RACE_SETUP_START} to={RACE_SETUP_START + 240} file="05-worldssp-debise-820rr.jpg" focus="center" />
      <DocumentaryPhoto from={RACE_SETUP_START + 240} to={RACE_SETUP_START + 600} file="04-zxmoto-workshop-detail.jpg" focus="right" filter="saturate(.72) contrast(.96) brightness(.92)" />
      <DocumentaryPhoto from={RACE_SETUP_START + 600} to={RACE_SETUP_END} file="worldsbk-race2-zxmoto-crop.png" focus="center" filter="saturate(.58) contrast(.94) brightness(.92)" />
      <SourceLabel from={RACE_SETUP_START} to={RACE_SETUP_START + 600} inverse>2026.03｜WorldSSP 葡萄牙站｜具名报道赛图</SourceLabel>
      <SourceLabel from={RACE_SETUP_START + 600} to={RACE_SETUP_END} inverse>2026.03｜WorldSSP 葡萄牙站｜WorldSBK 官方赛图</SourceLabel>
    </AbsoluteFill>
  );
};

const Finish: React.FC = () => (
  <>
    <SourceVideo from={RACE_START} to={RACE_END} file="worldsbk-portimao-race2-finish-and-pit-138.4-151.6-original-audio-internal.mp4" volume={0.9} />
    <SourceVideo from={CELEBRATION_START} to={CELEBRATION_END} file="worldsbk-portimao-double-celebration-7.2-17.4-original-audio-internal.mp4" volume={0.72} />
    <SourceVideo from={CLOSING_START} to={CLOSING_END} file="interview-2006-1088.9-1091.1-phrase-hold-v8r3.mp4" volume={0.75} />
  </>
);

export const ZhangXueStoryPilotV8: React.FC = () => (
  <AbsoluteFill style={{background: PAPER, overflow: "hidden"}}>
    <Sequence from={ORIGIN_START} durationInFrames={ORIGIN_END - ORIGIN_START} premountFor={30}><Audio src={media("v8r4-voice-a.mp3")} /></Sequence>
    <Sequence from={CRAFT_START} durationInFrames={CRAFT_END - CRAFT_START} premountFor={30}><Audio src={media("v8r4-voice-b.mp3")} /></Sequence>
    <Sequence from={KOVE_START} durationInFrames={KOVE_END - KOVE_START} premountFor={30}><Audio src={media("v8r4-voice-c.mp3")} /></Sequence>
    <Sequence from={ZXMOTO_START} durationInFrames={ZXMOTO_END - ZXMOTO_START} premountFor={30}><Audio src={media("v8r4-voice-d.mp3")} /></Sequence>
    <Sequence from={RACE_SETUP_START} durationInFrames={RACE_SETUP_END - RACE_SETUP_START} premountFor={30}><Audio src={media("v8r4-voice-e.mp3")} /></Sequence>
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
