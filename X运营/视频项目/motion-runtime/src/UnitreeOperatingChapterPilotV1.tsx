import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const CHAPTER_START_SEC = 152.427;
const CHAPTER_DURATION_FRAMES = 1434;
const Q1_FROM = 612;
const OBSERVATION_FROM = 1078;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const PANEL = "#102430";
const PANEL_DARK = "#0a1b24";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const BLUE = "#5b91ea";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };

const captions = captionsSource.segments as Caption[];
const asset = (file: string) => staticFile(`unitree-deep-dive-operating-pilot/${file}`);

const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], {
  ...clamp,
  easing: Easing.out(Easing.cubic)
});

const CaptionLayer: React.FC = () => {
  const second = CHAPTER_START_SEC + useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  const fontSize = text.length > 21 ? 56 : 58;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

const Header: React.FC<{ eyebrow: string; title: string; source: string }> = ({ eyebrow, title, source }) => (
  <div style={{ position: "absolute", left: 72, right: 72, top: 50, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
    <div>
      <div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 860 }}>{eyebrow}</div>
      <div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 910, lineHeight: 1.08 }}>{title}</div>
    </div>
    <div style={{ maxWidth: 420, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right", whiteSpace: "pre-line" }}>{source}</div>
  </div>
);

const SourcePage: React.FC<{ file: string; visibleFrom?: number; source: string }> = ({ file, visibleFrom = 0, source }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - visibleFrom);
  const arrive = reveal(local, 0, 14);
  const leave = reveal(local, 36, 24);
  const opacity = arrive * (1 - leave * 0.9);
  return (
    <div style={{ position: "absolute", right: 72, top: 198, width: 530, height: 414, zIndex: 9, opacity, transform: `translateX(${(1 - arrive) * 44 + leave * 42}px)`, boxShadow: "0 20px 60px rgba(0,0,0,.42)" }}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#dbe5e9", border: "1px solid rgba(255,255,255,.36)" }}>
        <Img src={asset(file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
        <div style={{ position: "absolute", inset: 0, border: "9px solid rgba(5,17,24,.15)" }} />
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.9)", fontFamily: FONT, fontSize: 17, fontWeight: 760, lineHeight: 1.3 }}>{source}</div>
    </div>
  );
};

const MetricCard: React.FC<{ label: string; value: string; unit?: string; accent: string; from: number; note?: string }> = ({ label, value, unit, accent, from, note }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, from, 18);
  const filled = reveal(frame, from + 16, 24);
  return (
    <div style={{ position: "relative", overflow: "hidden", minHeight: 278, padding: "28px 30px", boxSizing: "border-box", color: WHITE, background: PANEL, border: "1px solid rgba(173,193,202,.22)", borderTop: `6px solid ${accent}`, opacity: entered, transform: `translateY(${(1 - entered) * 28}px)` }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${filled * 32}%`, background: accent, opacity: 0.13 }} />
      <div style={{ position: "relative", color: accent, fontFamily: FONT, fontSize: 25, fontWeight: 880 }}>{label}</div>
      <div style={{ position: "relative", marginTop: 48, fontFamily: FONT, fontSize: 60, fontWeight: 920, letterSpacing: 0 }}>{value}<span style={{ marginLeft: 9, color: MUTED, fontSize: 27 }}>{unit}</span></div>
      {note ? <div style={{ position: "relative", marginTop: 22, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.38 }}>{note}</div> : null}
    </div>
  );
};

const OperatingStage: React.FC = () => {
  const frame = useCurrentFrame();
  const bridge = reveal(frame, 316, 22);
  const boundary = reveal(frame, 486, 18);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="经营质量｜2025 年" title="增长快，不等于经营已经稳定" source={"单位：亿元、%\n来源：宇树科技招股说明书 p1-1-34"} />
      <SourcePage file="prospectus-p035-financial-highlights.png" source="出处建立｜财务摘要与股份支付说明" />
      <div style={{ position: "absolute", left: 72, right: 72, top: 248, zIndex: 12, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
        <MetricCard label="营业收入" value="16.99" unit="亿元" accent={TEAL} from={56} note="2025 年全部口径营业收入" />
        <MetricCard label="主营业务毛利率" value="60.13" unit="%" accent={LIME} from={124} note="不要与综合毛利率混用" />
        <MetricCard label="归母净利润" value="2.78" unit="亿元" accent={BLUE} from={192} note="同年度的会计利润口径" />
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 566, zIndex: 13, display: "grid", gridTemplateColumns: "1.1fr .72fr 1.1fr", alignItems: "center", gap: 16, opacity: bridge }}>
        <div style={{ padding: "20px 26px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${BLUE}`, fontFamily: FONT }}><div style={{ color: MUTED, fontSize: 19, fontWeight: 760 }}>归母净利润</div><div style={{ marginTop: 4, fontSize: 48, fontWeight: 910 }}>2.78 亿元</div></div>
        <div style={{ color: CORAL, fontFamily: FONT, fontSize: 24, fontWeight: 880, textAlign: "center" }}>股份支付<br />影响当期口径</div>
        <div style={{ padding: "20px 26px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${CORAL}`, fontFamily: FONT }}><div style={{ color: MUTED, fontSize: 19, fontWeight: 760 }}>扣非归母净利润</div><div style={{ marginTop: 4, fontSize: 48, fontWeight: 910 }}>5.91 亿元</div></div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 746, zIndex: 14, padding: "19px 24px", color: WHITE, background: "#0d2029", borderLeft: `7px solid ${LIME}`, opacity: boundary, fontFamily: FONT, fontSize: 26, fontWeight: 820, lineHeight: 1.34 }}>看这家公司，归母、扣非和现金要一起看；三者不是同一种口径。</div>
    </AbsoluteFill>
  );
};

const Q1Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const signal = reveal(frame, 38, 22);
  const q1 = reveal(frame, 120, 20);
  const contrast = reveal(frame, 250, 22);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="最新一季｜2026 年 1–3 月" title="收入还在长，利润节奏变了" source={"经审阅数据\n来源：宇树科技招股说明书 p1-1-36"} />
      <SourcePage file="prospectus-p037-q1-update.png" source="出处建立｜2026 年第一季度经审阅数据" />
      <div style={{ position: "absolute", left: 72, top: 250, zIndex: 12, width: 770, padding: "25px 30px", color: WHITE, background: PANEL, borderLeft: `8px solid ${LIME}`, opacity: signal, fontFamily: FONT }}>
        <div style={{ color: LIME, fontSize: 24, fontWeight: 880 }}>读数方式</div>
        <div style={{ marginTop: 12, color: WHITE, fontSize: 43, fontWeight: 920, lineHeight: 1.13 }}>不能只挑一个利润数字</div>
        <div style={{ marginTop: 17, color: MUTED, fontSize: 22, fontWeight: 700, lineHeight: 1.45 }}>收入、扣非利润和现金，回答的是不同问题。</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 502, zIndex: 13, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26, opacity: q1 }}>
        <div style={{ minHeight: 236, padding: "29px 32px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${TEAL}`, fontFamily: FONT }}>
          <div style={{ color: TEAL, fontSize: 27, fontWeight: 880 }}>2026 Q1 营收</div>
          <div style={{ marginTop: 38, fontSize: 56, fontWeight: 920 }}>同比增长</div>
          <div style={{ marginTop: 15, color: MUTED, fontSize: 21, fontWeight: 700 }}>一个季度，不等于全年趋势</div>
        </div>
        <div style={{ minHeight: 236, padding: "29px 32px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${CORAL}`, fontFamily: FONT }}>
          <div style={{ color: CORAL, fontSize: 27, fontWeight: 880 }}>2026 Q1 扣非归母</div>
          <div style={{ marginTop: 38, fontSize: 56, fontWeight: 920 }}>同比 -52.55%</div>
          <div style={{ marginTop: 15, color: MUTED, fontSize: 21, fontWeight: 700 }}>需与收入和费用变化一起理解</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 785, zIndex: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, padding: "18px 24px", color: WHITE, background: "#0d2029", borderLeft: `7px solid ${CORAL}`, opacity: contrast, fontFamily: FONT }}>
        <span style={{ fontSize: 28, fontWeight: 900 }}>收入上行</span><span style={{ color: MUTED, fontSize: 22, fontWeight: 760 }}>与</span><span style={{ fontSize: 28, fontWeight: 900 }}>扣非利润下行</span><span style={{ color: MUTED, fontSize: 20, fontWeight: 700 }}>公开披露的背景：研发和销售费用增长更快</span>
      </div>
    </AbsoluteFill>
  );
};

const ObservationStage: React.FC = () => {
  const frame = useCurrentFrame();
  const first = reveal(frame, 0, 14);
  const second = reveal(frame, 86, 22);
  const conclusion = reveal(frame, 196, 22);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="接下来观察什么" title="这是不是短期波动，还要等后续报告" source={"不外推全年，不给估值或交易判断\n来源：2026 Q1 经审阅披露"} />
      <div style={{ position: "absolute", left: 72, right: 72, top: 310, zIndex: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
        <div style={{ minHeight: 235, padding: "30px 32px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${TEAL}`, opacity: first, transform: `translateY(${(1 - first) * 24}px)`, fontFamily: FONT }}><div style={{ color: TEAL, fontSize: 27, fontWeight: 880 }}>已经看见</div><div style={{ marginTop: 34, fontSize: 51, fontWeight: 920 }}>收入还在增长</div></div>
        <div style={{ minHeight: 235, padding: "30px 32px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${CORAL}`, opacity: second, transform: `translateY(${(1 - second) * 24}px)`, fontFamily: FONT }}><div style={{ color: CORAL, fontSize: 27, fontWeight: 880 }}>需要继续核验</div><div style={{ marginTop: 34, fontSize: 51, fontWeight: 920 }}>利润能否跟上</div></div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 654, zIndex: 12, padding: "25px 30px", color: WHITE, background: "#0d2029", borderTop: `6px solid ${LIME}`, opacity: conclusion, fontFamily: FONT }}><div style={{ color: LIME, fontSize: 24, fontWeight: 880 }}>边界</div><div style={{ marginTop: 12, fontSize: 39, fontWeight: 900, lineHeight: 1.22 }}>一季度的反差不是结论，只是下一份报告要验证的信号。</div></div>
    </AbsoluteFill>
  );
};

export const UnitreeOperatingChapterPilotV1: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => (
  <AbsoluteFill style={{ background: INK }}>
    <Sequence from={0} durationInFrames={Q1_FROM}><OperatingStage /></Sequence>
    <Sequence from={Q1_FROM} durationInFrames={OBSERVATION_FROM - Q1_FROM}><Q1Stage /></Sequence>
    <Sequence from={OBSERVATION_FROM} durationInFrames={CHAPTER_DURATION_FRAMES - OBSERVATION_FROM}><ObservationStage /></Sequence>
    {showCaptions ? <CaptionLayer /> : null}
  </AbsoluteFill>
);
