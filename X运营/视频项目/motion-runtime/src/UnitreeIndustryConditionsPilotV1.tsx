import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const CHAPTER_START_SEC = 271.415;
const CHAPTER_DURATION_FRAMES = 908;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const PANEL = "#102430";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const BLUE = "#5b91ea";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };
const captions = captionsSource.segments as Caption[];
const asset = (file: string) => staticFile(`unitree-deep-dive-industry-pilot/${file}`);
const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const CaptionLayer: React.FC = () => {
  const second = CHAPTER_START_SEC + useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}><div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize: text.length > 21 ? 56 : 58, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div></div>;
};

const Header: React.FC = () => <div style={{ position: "absolute", left: 72, right: 72, top: 50, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}><div><div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 860 }}>行业空间｜GGII 预测</div><div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 910, lineHeight: 1.08 }}>市场空间，不等于公司订单</div></div><div style={{ maxWidth: 430, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right" }}>资料由宇树招股材料引用<br />预测不构成公司收入或交付承诺</div></div>;

const SourcePages: React.FC = () => {
  const frame = useCurrentFrame();
  const arrive = reveal(frame, 8, 18);
  const fade = reveal(frame, 72, 22);
  return <div style={{ position: "absolute", right: 72, top: 194, zIndex: 8, display: "flex", gap: 18, opacity: arrive * (1 - fade * 0.9), transform: `translateX(${(1 - arrive) * 42 + fade * 28}px)` }}>
    {["prospectus-p125-humanoid-industry.png", "prospectus-p119-quadruped-industry.png"].map((file) => <div key={file} style={{ position: "relative", width: 252, height: 350, overflow: "hidden", background: "#dbe5e9", border: "1px solid rgba(255,255,255,.36)", boxShadow: "0 20px 60px rgba(0,0,0,.42)" }}><Img src={asset(file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} /></div>)}
    <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.9)", fontFamily: FONT, fontSize: 17, fontWeight: 760 }}>出处建立｜招股书引用的 GGII 预测</div>
  </div>;
};

const ForecastCard: React.FC<{ name: string; metric: string; unit: string; accent: string; from: number; note: string }> = ({ name, metric, unit, accent, from, note }) => {
  const frame = useCurrentFrame();
  const arrive = reveal(frame, from, 20);
  const fill = reveal(frame, from + 18, 32);
  return <div style={{ position: "relative", overflow: "hidden", minHeight: 307, padding: "31px 34px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${accent}`, opacity: arrive, transform: `translateY(${(1 - arrive) * 28}px)` }}><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 42}%`, background: accent, opacity: 0.14 }} /><div style={{ position: "relative", color: accent, fontFamily: FONT, fontSize: 27, fontWeight: 880 }}>{name}</div><div style={{ position: "relative", marginTop: 62, fontFamily: FONT, fontSize: 73, fontWeight: 920 }}>{metric}<span style={{ marginLeft: 10, color: MUTED, fontSize: 30 }}>{unit}</span></div><div style={{ position: "relative", marginTop: 19, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 710 }}>{note}</div></div>;
};

const Conditions: React.FC = () => {
  const frame = useCurrentFrame();
  const cards = ["任务能不能重复", "成本能不能往下走", "客户会不会持续付钱"];
  return <div style={{ position: "absolute", left: 72, right: 72, top: 746, zIndex: 13, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>{cards.map((text, index) => { const enter = reveal(frame, 654 + index * 58, 18); return <div key={text} style={{ minHeight: 142, padding: "25px 27px", boxSizing: "border-box", color: WHITE, background: "#0d2029", borderLeft: `7px solid ${index === 0 ? TEAL : index === 1 ? CORAL : LIME}`, opacity: enter, transform: `translateY(${(1 - enter) * 20}px)`, fontFamily: FONT, fontSize: 29, fontWeight: 880, lineHeight: 1.2 }}>{text}</div>; })}</div>;
};

export const UnitreeIndustryConditionsPilotV1: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => {
  const frame = useCurrentFrame();
  const boundary = reveal(frame, 420, 20);
  const noOrder = reveal(frame, 534, 18);
  return <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <Header />
    <SourcePages />
    <div style={{ position: "absolute", left: 72, right: 72, top: 268, zIndex: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
      <ForecastCard name="全球人形机器人市场" metric="150" unit="亿美元" accent={BLUE} from={102} note="2030 年市场规模预测" />
      <ForecastCard name="全球四足机器人市场" metric="超过 80" unit="亿元人民币" accent={TEAL} from={198} note="2030 年市场规模预测" />
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, top: 570, zIndex: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, opacity: boundary, fontFamily: FONT }}><div style={{ padding: "18px 24px", color: WHITE, background: "#0d2029", borderLeft: `7px solid ${BLUE}`, fontSize: 25, fontWeight: 850 }}>人形：美元口径</div><div style={{ padding: "18px 24px", color: WHITE, background: "#0d2029", borderLeft: `7px solid ${TEAL}`, fontSize: 25, fontWeight: 850 }}>四足：人民币口径</div></div>
    <div style={{ position: "absolute", left: 72, right: 72, top: 652, zIndex: 15, padding: "19px 25px", color: WHITE, background: "#0d2029", borderTop: `6px solid ${CORAL}`, opacity: noOrder, fontFamily: FONT, fontSize: 28, fontWeight: 900 }}>两套货币不能相加；预测也不能当成宇树已经拿到的订单。</div>
    <Conditions />
    {showCaptions ? <CaptionLayer /> : null}
  </AbsoluteFill>;
};
