import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot/timeline.json";
import captionsSource from "../../2026-08-18-梁文锋与DeepSeek-人物介绍/production-docs/pilot/captions.json";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const NAVY = "#07182f";
const NAVY_MID = "#102b4f";
const BLUE = "#69a5ff";
const BLUE_SOFT = "#bcd7ff";
const PAPER = "#f7f8fb";
const INK = "#14243d";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Remotion's MP3-to-AAC path delays decoded audio by two 1024-sample packets.
// Advance the source by the measured 42.667ms so the rendered waveform follows the pilot clock.
const AUDIO_PRIMING_COMPENSATION_FRAMES = 1.28;

type Caption = { startSec: number; endSec: number; text: string };

const frameAt = (seconds: number) => Math.round(seconds * FPS);
const BEAT_01_END = frameAt(5.7);
const BEAT_02_END = frameAt(10.1);
const BEAT_03_END = frameAt(14.7);

function ease(frame: number, start: number, end: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [start, end], [0, 1], { ...clamp, easing });
}

function rangeOpacity(frame: number, enterStart: number, enterEnd: number, exitStart: number, exitEnd: number) {
  return ease(frame, enterStart, enterEnd, Easing.out(Easing.cubic))
    * (1 - ease(frame, exitStart, exitEnd, Easing.in(Easing.cubic)));
}

const pilotAsset = (file: string) => staticFile(`liangwenfeng-deepseek-pilot/${file}`);

const EditorialFrame: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY, overflow: "hidden", fontFamily: FONT }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 87% 22%, #173d73 0%, rgba(23,61,115,.05) 36%, transparent 60%)" }} />
    <div style={{ position: "absolute", inset: 0, opacity: 0.13, backgroundImage: "linear-gradient(rgba(175,208,255,.28) 1px, transparent 1px), linear-gradient(90deg, rgba(175,208,255,.28) 1px, transparent 1px)", backgroundSize: "56px 56px" }} />
    <div style={{ position: "absolute", left: 84, top: 74, width: 56, height: 4, background: BLUE }} />
    <div style={{ position: "absolute", left: 158, top: 61, color: "rgba(214,229,251,.82)", fontSize: 22, fontWeight: 760 }}>纯纯AI · 人物故事</div>
  </AbsoluteFill>
);

const ComputationRoute: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = ease(frame, 8, 74, Easing.out(Easing.cubic));
  const routeOpacity = frame < BEAT_02_END
    ? 0.92
    : frame < BEAT_03_END
      ? 0.84
      : 1;
  const path = "M 124 790 C 430 784, 605 700, 858 736 S 1220 794, 1470 644 S 1670 578, 1796 638";
  const pointX = interpolate(draw, [0, 1], [124, 1796]);
  const pointY = interpolate(draw, [0, 1], [790, 638]);

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, zIndex: 10, pointerEvents: "none", opacity: routeOpacity }}>
      <path d={path} fill="none" stroke="rgba(98,157,246,.18)" strokeWidth="18" strokeLinecap="round" />
      <path d={path} fill="none" stroke={BLUE} strokeWidth="4" strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={410 * (1 - draw)} />
      <circle cx={pointX} cy={pointY} r="9" fill="#dceaff" opacity={draw} />
      <circle cx={pointX} cy={pointY} r="22" fill="none" stroke="rgba(125,178,255,.58)" strokeWidth="2" opacity={draw * 0.65} />
      <circle cx="1470" cy="644" r="9" fill={BLUE_SOFT} opacity={frame >= BEAT_03_END ? 1 : 0.72} />
    </svg>
  );
};

const IdentityAnchor: React.FC = () => {
  const frame = useCurrentFrame();
  const early = frame < BEAT_01_END ? 0.22 : ease(frame, BEAT_01_END + 5, BEAT_01_END + 35, Easing.out(Easing.cubic));
  const fadeForRepository = 1 - ease(frame, BEAT_02_END - 22, BEAT_02_END + 16, Easing.in(Easing.cubic));
  const final = ease(frame, BEAT_03_END - 2, BEAT_03_END + 26, Easing.out(Easing.cubic));
  const photoOpacity = Math.max(early * fadeForRepository, final);
  const copyOpacity = Math.max((frame < BEAT_01_END ? 0.18 : early) * fadeForRepository, final);
  const finalScale = interpolate(final, [0, 1], [0.91, 1]);

  return (
    <>
      <div style={{ position: "absolute", right: 0, top: 0, width: 890, height: 920, zIndex: 4, opacity: photoOpacity, overflow: "hidden", WebkitMaskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.78) 31%, #000 62%, #000 100%)", maskImage: "linear-gradient(90deg, transparent 0%, rgba(0,0,0,.78) 31%, #000 62%, #000 100%)" }}>
        <Img src={pilotAsset("liangwenfeng-blue-podium.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "58% 36%", filter: "saturate(.82) contrast(1.05)" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(7,24,47,.12), rgba(7,24,47,.48))" }} />
      </div>
      <div style={{ position: "absolute", left: 112, top: 176, zIndex: 12, opacity: copyOpacity, transform: `scale(${finalScale})`, transformOrigin: "left top" }}>
        <div style={{ color: "rgba(220,234,255,.85)", fontSize: 24, fontWeight: 760 }}>梁文锋与 DeepSeek</div>
        <div style={{ marginTop: 13, color: "#ffffff", fontSize: 55, lineHeight: 1.1, fontWeight: 880, whiteSpace: "nowrap" }}>十六年的<span style={{ color: "#a9c9ff", boxShadow: "inset 0 -11px 0 rgba(104,165,255,.34)" }}>「深度求索」</span></div>
      </div>
    </>
  );
};

const MarketLoss: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = rangeOpacity(frame, 12, 36, BEAT_01_END - 18, BEAT_01_END + 10);
  const fill = ease(frame, 28, 92, Easing.out(Easing.cubic));
  if (alpha <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 670, top: 318, width: 570, zIndex: 16, opacity: alpha }}>
      <div style={{ color: "rgba(218,232,253,.72)", fontSize: 24, fontWeight: 720, letterSpacing: 1 }}>2025.01.27 · 市场反应</div>
      <div style={{ marginTop: 26, color: "#ffffff", fontSize: 80, lineHeight: 1, fontWeight: 900 }}>5930 亿美元</div>
      <div style={{ marginTop: 14, color: "#b8cce8", fontSize: 30, fontWeight: 700 }}>英伟达市值单日减少</div>
      <div style={{ position: "relative", marginTop: 38, height: 20, borderRadius: 999, background: "rgba(191,216,251,.17)", overflow: "hidden" }}>
        <div style={{ width: `${fill * 100}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #477dd7, #9ec5ff)" }} />
      </div>
      <div style={{ marginTop: 18, color: "rgba(207,224,248,.74)", fontSize: 20, fontWeight: 650 }}>Reuters 报道 · 市场反应，非技术评测</div>
    </div>
  );
};

const AppDownloadRelation: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = rangeOpacity(frame, BEAT_01_END + 2, BEAT_01_END + 25, BEAT_02_END - 24, BEAT_02_END - 6);
  const deepSeekWidth = ease(frame, BEAT_01_END + 33, BEAT_01_END + 85, Easing.out(Easing.cubic));
  if (alpha <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 670, top: 330, width: 560, zIndex: 16, opacity: alpha }}>
      <div style={{ color: "rgba(218,232,253,.72)", fontSize: 24, fontWeight: 720, letterSpacing: 1 }}>同一天 · 美国苹果应用商店</div>
      <div style={{ marginTop: 24, color: "#ffffff", fontSize: 54, lineHeight: 1.08, fontWeight: 880 }}>下载量超过 ChatGPT</div>
      <div style={{ marginTop: 46, display: "grid", gap: 23 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "rgba(216,230,249,.82)", fontSize: 25, fontWeight: 720 }}><span>ChatGPT</span><span>比较基线</span></div>
          <div style={{ marginTop: 9, height: 19, borderRadius: 999, background: "rgba(194,217,250,.17)" }}><div style={{ width: "55%", height: "100%", borderRadius: 999, background: "#8a9db7" }} /></div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#d9e9ff", fontSize: 25, fontWeight: 800 }}><span>DeepSeek App</span><span style={{ color: "#9ec6ff" }}>超过</span></div>
          <div style={{ marginTop: 9, height: 19, borderRadius: 999, background: "rgba(194,217,250,.17)" }}><div style={{ width: `${56 + deepSeekWidth * 36}%`, height: "100%", borderRadius: 999, background: "linear-gradient(90deg, #4f88ee, #b6d4ff)" }} /></div>
        </div>
      </div>
      <div style={{ marginTop: 25, color: "rgba(207,224,248,.74)", fontSize: 20, fontWeight: 650 }}>Reuters 报道的下载关系，不呈现 App 界面或模型评分</div>
    </div>
  );
};

const RepositoryWindow: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = rangeOpacity(frame, BEAT_02_END + 4, BEAT_02_END + 24, BEAT_03_END - 23, BEAT_03_END - 5);
  const scale = interpolate(alpha, [0, 1], [0.94, 1]);
  if (alpha <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 144, top: 130, width: 1632, height: 730, zIndex: 20, opacity: alpha, transform: `scale(${scale})`, transformOrigin: "center center", border: "1px solid rgba(180,207,247,.46)", background: PAPER, boxShadow: "0 30px 78px rgba(0,0,0,.42)", overflow: "hidden" }}>
      <Img src={pilotAsset("deepseek-r1-github-full.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 15%" }} />
      <div style={{ position: "absolute", left: 40, bottom: 30, display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", color: "#4c607c", background: "rgba(247,248,251,.94)", border: "1px solid rgba(38,73,117,.18)", fontSize: 18, fontWeight: 760 }}>DeepSeek 官方 GitHub 公开页面 · 采集于 2026.08.19</div>
    </div>
  );
};

const FinalYearNode: React.FC = () => {
  const frame = useCurrentFrame();
  const alpha = ease(frame, BEAT_03_END + 4, BEAT_03_END + 26, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: 1220, top: 652, zIndex: 15, opacity: alpha, display: "flex", alignItems: "center", gap: 12 }}>
      <span style={{ width: 15, height: 15, display: "block", borderRadius: "50%", background: BLUE_SOFT, boxShadow: "0 0 0 8px rgba(105,165,255,.14)" }} />
      <span style={{ color: "rgba(218,234,255,.85)", fontSize: 22, fontWeight: 800 }}>2025</span>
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
    <div style={{ position: "absolute", left: 146, right: 146, bottom: 42, minHeight: 82, zIndex: 40, display: "flex", justifyContent: "center", alignItems: "flex-end", opacity: alpha, pointerEvents: "none" }}>
      <div style={{ maxWidth: 1640, padding: "8px 24px 11px", color: "#ffffff", background: "rgba(5,17,34,.48)", fontFamily: FONT, fontSize: 48, lineHeight: 1.25, fontWeight: 860, letterSpacing: 0, textAlign: "center", textShadow: "0 3px 0 #071429, 3px 0 0 #071429, -3px 0 0 #071429, 0 -3px 0 #071429, 0 10px 22px rgba(0,0,0,.55)" }}>
        {caption.text.replace(/[。！？]$/u, "")}
      </div>
    </div>
  );
};

export const LiangDeepSeekOpeningPilotV1: React.FC = () => (
  <AbsoluteFill>
    <EditorialFrame />
    <IdentityAnchor />
    <MarketLoss />
    <AppDownloadRelation />
    <RepositoryWindow />
    <FinalYearNode />
    <ComputationRoute />
    <CaptionLayer />
    <Audio src={pilotAsset("narration-opening-v3-xiaohe2.mp3")} startFrom={AUDIO_PRIMING_COMPENSATION_FRAMES} />
  </AbsoluteFill>
);
