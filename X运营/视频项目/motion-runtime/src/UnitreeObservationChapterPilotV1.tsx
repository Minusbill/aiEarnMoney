import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const CHAPTER_START_SEC = 356.821;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const PANEL = "#102430";
const PANEL_DARK = "#0d2029";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const BLUE = "#5b91ea";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };
const captions = captionsSource.segments as Caption[];
const asset = (file: string) => staticFile(`unitree-deep-dive-observation-pilot/${file}`);
const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const CaptionLayer: React.FC = () => {
  const second = CHAPTER_START_SEC + useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#fff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize: text.length > 21 ? 56 : 58, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>
        {text}
      </div>
    </div>
  );
};

const Header: React.FC<{ eyebrow: string; title: string; note?: string }> = ({ eyebrow, title, note }) => (
  <div style={{ position: "absolute", left: 72, right: 72, top: 50, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
    <div>
      <div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 860 }}>{eyebrow}</div>
      <div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 910, lineHeight: 1.08 }}>{title}</div>
    </div>
    {note ? <div style={{ maxWidth: 430, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right" }}>{note}</div> : null}
  </div>
);

const StageToBusiness: React.FC = () => {
  const frame = useCurrentFrame();
  const stageOut = reveal(frame, 70, 22);
  const recordIn = reveal(frame, 72, 18);
  const recordOut = reveal(frame, 128, 22);
  const cardsIn = reveal(frame, 126, 18);
  const categories = [
    { title: "人形机器人", detail: "已进入主营业务收入", accent: TEAL },
    { title: "四足机器人", detail: "已进入主营业务收入", accent: BLUE },
    { title: "组件", detail: "第三类主营业务收入", accent: LIME }
  ];
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="结尾｜从舞台回到生意" title="表演之外，先看已经发生的事" note="来源：宇树官方活动回顾与 2025 年招股披露" />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - stageOut, transform: `scale(${1 + frame * 0.00016})` }}>
        <Img src={asset("official-h1-spring-gala.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(3,12,18,.84) 0%, rgba(3,12,18,.37) 52%, rgba(3,12,18,.12) 100%)" }} />
        <div style={{ position: "absolute", left: 72, top: 276, width: 535, color: WHITE, fontFamily: FONT, fontSize: 34, fontWeight: 840, lineHeight: 1.34 }}>舞台画面只负责认识对象。<br />经营证明，要从披露数据开始。</div>
      </div>
      <div style={{ position: "absolute", right: 72, top: 214, width: 310, height: 390, zIndex: 9, overflow: "hidden", background: "#dbe5e9", border: "1px solid rgba(255,255,255,.36)", boxShadow: "0 20px 60px rgba(0,0,0,.42)", opacity: recordIn * (1 - recordOut), transform: `translateX(${(1 - recordIn) * 36 + recordOut * 26}px)` }}>
        <Img src={asset("prospectus-p107-product-revenue-mix.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
        <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.92)", fontFamily: FONT, fontSize: 16, fontWeight: 760 }}>出处建立｜2025 年收入构成</div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 342, zIndex: 12, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24, opacity: cardsIn, transform: `translateY(${(1 - cardsIn) * 22}px)` }}>
        {categories.map((item) => <div key={item.title} style={{ minHeight: 240, padding: "29px 31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${item.accent}`, fontFamily: FONT }}><div style={{ color: item.accent, fontSize: 29, fontWeight: 880 }}>{item.title}</div><div style={{ marginTop: 80, fontSize: 50, fontWeight: 920 }}>{item.detail}</div></div>)}
      </div>
    </AbsoluteFill>
  );
};

const ProductToProof: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 188;
  const first = reveal(local, 0, 16);
  const second = reveal(local, 58, 16);
  const axis = reveal(local, 116, 18);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Header eyebrow="观察轴｜已披露事实" title="从产品，走到经营验证" note="收入分类不等于下一期经营结果" />
      <div style={{ position: "absolute", left: 140, right: 140, top: 286, zIndex: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 38 }}>
        <div style={{ minHeight: 276, padding: "34px 37px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${TEAL}`, opacity: first, transform: `translateY(${(1 - first) * 22}px)`, fontFamily: FONT }}><div style={{ color: TEAL, fontSize: 25, fontWeight: 870 }}>一条整机线</div><div style={{ marginTop: 42, fontSize: 62, fontWeight: 930 }}>人形</div><div style={{ marginTop: 16, color: MUTED, fontSize: 23, fontWeight: 720 }}>已进入收入结构</div></div>
        <div style={{ minHeight: 276, padding: "34px 37px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${BLUE}`, opacity: second, transform: `translateY(${(1 - second) * 22}px)`, fontFamily: FONT }}><div style={{ color: BLUE, fontSize: 25, fontWeight: 870 }}>另一条整机线</div><div style={{ marginTop: 42, fontSize: 62, fontWeight: 930 }}>四足</div><div style={{ marginTop: 16, color: MUTED, fontSize: 23, fontWeight: 720 }}>也已进入收入结构</div></div>
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, top: 683, zIndex: 13, display: "grid", gridTemplateColumns: "180px 1fr", gap: 20, alignItems: "center", opacity: axis, fontFamily: FONT }}>
        <div style={{ color: LIME, fontSize: 28, fontWeight: 880 }}>下一步看什么</div>
        <div style={{ height: 84, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}><div style={{ color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${TEAL}`, padding: "22px 23px", fontSize: 25, fontWeight: 840 }}>产品交付</div><div style={{ color: MUTED, background: PANEL_DARK, padding: "22px 23px", fontSize: 25, fontWeight: 780 }}>收入兑现</div><div style={{ color: MUTED, background: PANEL_DARK, padding: "22px 23px", fontSize: 25, fontWeight: 780 }}>利润与现金</div></div>
      </div>
    </AbsoluteFill>
  );
};

const FinalProof: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - 378;
  const income = reveal(local, 0, 14);
  const profit = reveal(local, 28, 14);
  const cash = reveal(local, 56, 14);
  const metricsVisible = frame < 480;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {metricsVisible ? <Header eyebrow="下一份答卷" title="收入、利润和现金，要继续对上" note="不含目标价、交易建议或经营预测" /> : null}
      {metricsVisible ? <div style={{ position: "absolute", left: 140, right: 140, top: 328, zIndex: 13, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
        {[{ label: "产品卖出去以后", value: "收入", accent: TEAL, opacity: income }, { label: "收入增长以后", value: "利润", accent: CORAL, opacity: profit }, { label: "利润之外", value: "现金", accent: LIME, opacity: cash }].map((item) => <div key={item.value} style={{ minHeight: 255, padding: "31px 31px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${item.accent}`, opacity: item.opacity, transform: `translateY(${(1 - item.opacity) * 20}px)`, fontFamily: FONT }}><div style={{ color: MUTED, fontSize: 22, fontWeight: 760 }}>{item.label}</div><div style={{ marginTop: 75, color: item.accent, fontSize: 65, fontWeight: 930 }}>{item.value}</div></div>)}
      </div> : null}
      <Sequence from={480} durationInFrames={208}>
        <AbsoluteFill>
        <OffthreadVideo src={asset("b2-stairs-conclusion-safe-hold-v2.mp4")} startFrom={0} endAt={208} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(3,12,18,.44), rgba(3,12,18,.12) 55%, rgba(3,12,18,.55))" }} />
        <div style={{ position: "absolute", right: 58, top: 58, padding: "11px 15px", color: WHITE, background: "rgba(3,12,18,.76)", borderLeft: `6px solid ${LIME}`, fontFamily: FONT, fontSize: 19, fontWeight: 780 }}>B2｜官网公开楼梯演示</div>
        <div style={{ position: "absolute", left: 72, top: 52, color: WHITE, fontFamily: FONT }}><div style={{ color: LIME, fontSize: 24, fontWeight: 860 }}>舞台之外</div><div style={{ marginTop: 10, fontSize: 51, fontWeight: 920 }}>下一份答卷，仍在经营里</div></div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export const UnitreeObservationChapterPilotV1: React.FC<{ includeAudio?: boolean; showCaptions?: boolean }> = ({ includeAudio = true, showCaptions = true }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      {includeAudio ? <Audio src={asset("narration.wav")} /> : null}
      {frame < 188 ? <StageToBusiness /> : frame < 378 ? <ProductToProof /> : <FinalProof />}
      {showCaptions ? <CaptionLayer /> : null}
    </AbsoluteFill>
  );
};
