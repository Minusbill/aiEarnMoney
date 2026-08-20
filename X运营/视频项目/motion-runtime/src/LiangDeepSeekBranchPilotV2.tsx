import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot-branch/timeline.json";
import captionsSource from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot-branch/captions.json";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#06162d";
const INK = "#112846";
const BLUE = "#70a9ff";
const BLUE_SOFT = "#c5dcff";
const MINT = "#86e3ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AUDIO_PRIMING_COMPENSATION_FRAMES = 1.28;
const frameAt = (seconds: number) => Math.round(seconds * FPS);
const BEAT_01_END = frameAt(4.181);
const BEAT_02_END = frameAt(11.376);

type Caption = { startSec: number; endSec: number; text: string };

const pilotAsset = (file: string) => staticFile(`liangwenfeng-deepseek-branch-pilot/${file}`);

function ease(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], { ...clamp, easing });
}

function rangeOpacity(frame: number, enterStart: number, enterEnd: number, exitStart: number, exitEnd: number) {
  return ease(frame, enterStart, enterEnd, Easing.out(Easing.cubic))
    * (1 - ease(frame, exitStart, exitEnd, Easing.in(Easing.cubic)));
}

const EditorialFrame: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY, overflow: "hidden", fontFamily: FONT }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 82% 16%, rgba(27,78,139,.86), rgba(8,29,59,.12) 42%, transparent 68%)" }} />
    <div style={{ position: "absolute", inset: 0, opacity: .13, backgroundImage: "linear-gradient(rgba(171,205,255,.26) 1px, transparent 1px), linear-gradient(90deg, rgba(171,205,255,.26) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(2,10,25,.12), rgba(2,10,25,.42))" }} />
    <div style={{ position: "absolute", left: 84, top: 74, width: 56, height: 4, background: BLUE }} />
    <div style={{ position: "absolute", left: 158, top: 61, color: "rgba(214,229,251,.82)", fontSize: 22, fontWeight: 760 }}>纯纯AI · 人物故事</div>
    <div style={{ position: "absolute", left: 116, top: 146, color: "rgba(212,231,255,.75)", fontSize: 26, fontWeight: 760 }}>2023 · 一次分岔</div>
  </AbsoluteFill>
);

const RouteSystem: React.FC = () => {
  const frame = useCurrentFrame();
  const mainDraw = ease(frame, 4, 72, Easing.out(Easing.cubic));
  const branchDraw = ease(frame, BEAT_01_END - 10, BEAT_01_END + 64, Easing.out(Easing.cubic));
  const priorityDraw = ease(frame, BEAT_02_END - 4, BEAT_02_END + 54, Easing.out(Easing.cubic));
  const mainPath = "M 134 765 C 415 764, 612 765, 908 765 S 1422 765, 1770 765";
  const branchPath = "M 908 765 C 1022 729, 1075 595, 1220 530 S 1454 486, 1652 388";
  const mainPointX = interpolate(mainDraw, [0, 1], [134, 1770]);
  const mainPointY = 765;
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 8, pointerEvents: "none" }}>
      <path d={mainPath} fill="none" stroke="rgba(94,155,245,.16)" strokeWidth="22" strokeLinecap="round" />
      <path d={mainPath} fill="none" stroke={BLUE} strokeWidth="4" strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={400 * (1 - mainDraw)} />
      <circle cx={mainPointX} cy={mainPointY} r="9" fill="#dceaff" opacity={mainDraw} />
      <circle cx={mainPointX} cy={mainPointY} r="22" fill="none" stroke="rgba(125,178,255,.55)" strokeWidth="2" opacity={mainDraw * .7} />
      <circle cx="908" cy="765" r="14" fill="#e4efff" stroke="#6ea6ff" strokeWidth="5" opacity={mainDraw} />
      <path d={branchPath} fill="none" stroke="rgba(127,228,201,.16)" strokeWidth="22" strokeLinecap="round" opacity={branchDraw} />
      <path d={branchPath} fill="none" stroke={MINT} strokeWidth="4" strokeLinecap="round" strokeDasharray="14 12" strokeDashoffset={360 * (1 - branchDraw)} opacity={branchDraw} />
      <circle cx="1652" cy="388" r="13" fill="#dcfff3" stroke={MINT} strokeWidth="5" opacity={branchDraw} />
      <path d="M 1652 388 C 1690 357, 1748 346, 1801 338" fill="none" stroke="rgba(197,220,255,.72)" strokeWidth="2" strokeLinecap="round" strokeDasharray="5 9" opacity={priorityDraw} />
    </svg>
  );
};

const SourceWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = rangeOpacity(frame, 8, 30, BEAT_01_END - 17, BEAT_01_END + 12);
  const scale = interpolate(alpha, [0, 1], [.96, 1]);
  if (alpha <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 116, top: 230, width: 585, zIndex: 12, opacity: alpha, transform: `scale(${scale})`, transformOrigin: "left top" }}>
      <div style={{ position: "relative", overflow: "hidden", border: "1px solid rgba(184,214,255,.4)", background: "#172a45", boxShadow: "0 26px 58px rgba(0,0,0,.34)" }}>
        <Img src={pilotAsset("high-flyer-history-2019.png")} style={{ width: "100%", height: 305, display: "block", objectFit: "cover", objectPosition: "center" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,20,39,.02), rgba(5,20,39,.34))" }} />
      </div>
      <div style={{ marginTop: 13, display: "flex", alignItems: "center", gap: 11, color: "rgba(217,233,255,.84)", fontSize: 19, fontWeight: 720 }}>
        <span style={{ width: 9, height: 9, borderRadius: "50%", background: BLUE }} />
        幻方官网 2019 年历史页 · 量化路线的来源锚点
      </div>
    </div>
  );
};

const YearAndMainRoute: React.FC = () => {
  const frame = useCurrentFrame();
  const yearAlpha = ease(frame, 58, 90, Easing.out(Easing.cubic));
  const mainLabelAlpha = ease(frame, 26, 54, Easing.out(Easing.cubic));
  return (
    <>
      <div style={{ position: "absolute", left: 844, top: 805, zIndex: 14, opacity: yearAlpha, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 15, height: 15, borderRadius: "50%", background: BLUE_SOFT, boxShadow: "0 0 0 8px rgba(105,165,255,.15)" }} />
        <span style={{ color: "#e5f0ff", fontSize: 25, fontWeight: 830 }}>2023</span>
      </div>
      <div style={{ position: "absolute", left: 121, top: 808, zIndex: 13, opacity: mainLabelAlpha, color: "rgba(205,224,250,.76)", fontSize: 23, fontWeight: 760 }}>
        量化路线
      </div>
      <div style={{ position: "absolute", right: 126, top: 808, zIndex: 13, opacity: mainLabelAlpha, color: "rgba(205,224,250,.62)", fontSize: 21, fontWeight: 680 }}>
        继续运行
      </div>
    </>
  );
};

const BranchRelation: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = rangeOpacity(frame, BEAT_01_END - 1, BEAT_01_END + 23, BEAT_02_END - 24, BEAT_02_END - 5);
  const engineers = ease(frame, BEAT_01_END + 13, BEAT_01_END + 62, Easing.out(Easing.cubic));
  const compute = ease(frame, BEAT_01_END + 36, BEAT_01_END + 84, Easing.out(Easing.cubic));
  const quoteAlpha = ease(frame, BEAT_01_END + 10, BEAT_01_END + 32, Easing.out(Easing.cubic));
  if (alpha <= 0) return null;
  const tokenStyle = (progress: number, top: number, label: string) => ({
    position: "absolute" as const,
    left: interpolate(progress, [0, 1], [918, 1315]),
    top,
    opacity: progress,
    transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [.8, 1])})`,
    padding: "12px 18px",
    border: "1px solid rgba(165,246,222,.56)",
    borderRadius: 8,
    background: "rgba(7,34,48,.9)",
    color: "#dcfff4",
    fontSize: 25,
    fontWeight: 800,
    boxShadow: "0 10px 24px rgba(0,0,0,.2)",
    whiteSpace: "nowrap" as const
  });
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 16, opacity: alpha }}>
      <div style={{ position: "absolute", left: 1124, top: 245, width: 612, opacity: quoteAlpha }}>
        <div style={{ color: "rgba(197,220,255,.72)", fontSize: 19, fontWeight: 760, letterSpacing: .4 }}>梁文锋 2023 年访谈 · 自有短引</div>
        <div style={{ marginTop: 14, padding: "22px 26px 23px", borderLeft: `5px solid ${MINT}`, background: "rgba(13,34,59,.88)", color: "#f6fbff", fontSize: 37, lineHeight: 1.35, fontWeight: 830 }}>
          独立建立深度求索<br />幻方是出资方之一
        </div>
      </div>
      <div style={tokenStyle(engineers, 628, "工程师")}>工程师</div>
      <div style={tokenStyle(compute, 548, "算力")}>算力</div>
      <div style={{ position: "absolute", left: 1470, top: 430, opacity: ease(frame, BEAT_01_END + 57, BEAT_01_END + 82, Easing.out(Easing.cubic)), color: "#dffff4", fontSize: 26, fontWeight: 850 }}>
        深度求索
        <span style={{ marginLeft: 12, color: "rgba(216,255,244,.7)", fontSize: 18, fontWeight: 700 }}>独立新公司</span>
      </div>
    </div>
  );
};

const ResearchPriority: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = ease(frame, BEAT_02_END - 3, BEAT_02_END + 24, Easing.out(Easing.cubic));
  const scale = interpolate(alpha, [0, 1], [.96, 1]);
  return (
    <div style={{ position: "absolute", left: 1080, top: 218, width: 674, zIndex: 19, opacity: alpha, transform: `scale(${scale})`, transformOrigin: "right top" }}>
      <div style={{ color: "rgba(200,222,255,.72)", fontSize: 19, fontWeight: 760 }}>梁文锋 2023 年访谈 · 研究目标</div>
      <div style={{ marginTop: 15, padding: "27px 30px 30px", border: "1px solid rgba(179,211,255,.38)", background: "linear-gradient(135deg, rgba(18,48,84,.96), rgba(10,33,61,.96))", boxShadow: "0 28px 64px rgba(0,0,0,.3)" }}>
        <div style={{ color: "rgba(220,235,255,.84)", fontSize: 26, fontWeight: 760 }}>不先追一款容易变现的应用</div>
        <div style={{ marginTop: 18, color: "#ffffff", fontSize: 54, lineHeight: 1.12, fontWeight: 900 }}>“做研究，<span style={{ color: MINT }}>做探索</span>”</div>
      </div>
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 15 }}>
        <span style={{ color: "rgba(216,235,255,.72)", fontSize: 17, fontWeight: 800, letterSpacing: 1 }}>DEEPSEEK</span>
        <Img src={pilotAsset("deepseek-official-blue-whale.png")} style={{ width: 62, height: 52, objectFit: "contain", mixBlendMode: "screen" }} />
      </div>
    </div>
  );
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = (captionsSource.segments as Caption[]).find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const start = frameAt(caption.startSec);
  const end = frameAt(caption.endSec);
  const alpha = rangeOpacity(frame, start + 5, start + 12, end - 9, end);
  return (
    <div style={{ position: "absolute", left: 128, right: 128, bottom: 38, minHeight: 86, zIndex: 40, display: "flex", justifyContent: "center", alignItems: "flex-end", opacity: alpha, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1640, padding: "8px 24px 11px", color: "#ffffff", background: "rgba(5,17,34,.6)", fontFamily: FONT, fontSize: 48, lineHeight: 1.25, fontWeight: 860, letterSpacing: 0, textAlign: "center", textShadow: "0 3px 0 #071429, 3px 0 0 #071429, -3px 0 0 #071429, 0 -3px 0 #071429, 0 10px 22px rgba(0,0,0,.55)" }}>
        {caption.text.replace(/[。！？]$/u, "")}
      </div>
    </div>
  );
};

export const LiangDeepSeekBranchPilotV2: React.FC = () => (
  <AbsoluteFill>
    <EditorialFrame />
    <SourceWindow />
    <YearAndMainRoute />
    <RouteSystem />
    <BranchRelation />
    <ResearchPriority />
    <CaptionLayer />
    <Audio src={pilotAsset("narration-branch-v1-xiaohe2.mp3")} startFrom={AUDIO_PRIMING_COMPENSATION_FRAMES} />
  </AbsoluteFill>
);
