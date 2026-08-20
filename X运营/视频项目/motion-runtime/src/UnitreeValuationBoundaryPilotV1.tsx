import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const CHAPTER_START_SEC = 301.683;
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
const asset = (file: string) => staticFile(`unitree-deep-dive-valuation-pilot/${file}`);
const reveal = (frame: number, from: number, duration = 18) => interpolate(frame, [from, from + duration], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });

const CaptionLayer: React.FC = () => {
  const second = CHAPTER_START_SEC + useCurrentFrame() / FPS;
  const caption = captions.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  const text = formatCaptionForDisplay(caption.text);
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}><div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#fff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize: text.length > 21 ? 56 : 58, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div></div>;
};

const Header: React.FC = () => <div style={{ position: "absolute", left: 72, right: 72, top: 50, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}><div><div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 860 }}>发行与估值｜口径边界</div><div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 910, lineHeight: 1.08 }}>定价不是预测，数字要放回口径里看</div></div><div style={{ maxWidth: 440, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right" }}>融资投后、发行时市值与二级市场成交价<br />是三种不同的口径</div></div>;

const SourceProofs: React.FC = () => {
  const frame = useCurrentFrame();
  const arrive = reveal(frame, 8, 16);
  const leave = reveal(frame, 94, 26);
  const opacity = arrive * (1 - leave);
  const pages = [
    { file: "prospectus-p039-financing-valuation.png", label: "融资估值披露" },
    { file: "issuance-p002-price-and-multiples.png", label: "发行公告" }
  ];
  return <div style={{ position: "absolute", right: 72, top: 196, zIndex: 8, display: "flex", gap: 18, opacity, transform: `translateX(${(1 - arrive) * 42 + leave * 28}px)` }}>{pages.map((page) => <div key={page.file} style={{ position: "relative", width: 252, height: 350, overflow: "hidden", background: "#dbe5e9", border: "1px solid rgba(255,255,255,.36)", boxShadow: "0 20px 60px rgba(0,0,0,.42)" }}><Img src={asset(page.file)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} /><div style={{ position: "absolute", left: 13, right: 13, bottom: 13, padding: "8px 10px", color: WHITE, background: "rgba(5,15,21,.9)", fontFamily: FONT, fontSize: 16, fontWeight: 780 }}>{page.label}</div></div>)}<div style={{ position: "absolute", left: 16, right: 16, bottom: 16, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.92)", fontFamily: FONT, fontSize: 17, fontWeight: 760 }}>出处建立｜融资披露与发行公告</div></div>;
};

const ValueCard: React.FC<{ label: string; period: string; value: string; unit: string; accent: string; from: number }> = ({ label, period, value, unit, accent, from }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, from, 20);
  const fill = reveal(frame, from + 18, 30);
  return <div style={{ position: "relative", minHeight: 294, overflow: "hidden", padding: "30px 34px", boxSizing: "border-box", color: WHITE, background: PANEL, borderTop: `7px solid ${accent}`, opacity: entered, transform: `translateY(${(1 - entered) * 28}px)` }}><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${fill * 35}%`, background: accent, opacity: 0.14 }} /><div style={{ position: "relative", color: accent, fontFamily: FONT, fontSize: 27, fontWeight: 880 }}>{label}</div><div style={{ position: "relative", marginTop: 12, color: MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 720 }}>{period}</div><div style={{ position: "relative", marginTop: 53, fontFamily: FONT, fontSize: 73, fontWeight: 920 }}>{value}<span style={{ marginLeft: 10, color: MUTED, fontSize: 30 }}>{unit}</span></div></div>;
};

const MultipleLane: React.FC<{ label: string; value: string; note: string; accent: string; from: number }> = ({ label, value, note, accent, from }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, from, 18);
  return <div style={{ minHeight: 142, padding: "21px 27px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${accent}`, opacity: entered, transform: `translateY(${(1 - entered) * 20}px)`, fontFamily: FONT }}><div style={{ color: accent, fontSize: 23, fontWeight: 880 }}>{label}</div><div style={{ marginTop: 8, fontSize: 48, fontWeight: 920 }}>{value}</div><div style={{ marginTop: 8, color: MUTED, fontSize: 18, fontWeight: 700 }}>{note}</div></div>;
};

const ConditionCard: React.FC<{ text: string; accent: string; from: number }> = ({ text, accent, from }) => {
  const frame = useCurrentFrame();
  const entered = reveal(frame, from, 16);
  return <div style={{ minHeight: 116, padding: "22px 25px", boxSizing: "border-box", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${accent}`, opacity: entered, transform: `translateY(${(1 - entered) * 18}px)`, fontFamily: FONT, fontSize: 28, fontWeight: 880, lineHeight: 1.2 }}>{text}</div>;
};

export const UnitreeValuationBoundaryPilotV1: React.FC = () => {
  const frame = useCurrentFrame();
  const boundary = reveal(frame, 420, 20);
  const noAdvice = reveal(frame, 825, 18);
  const proofHeader = reveal(frame, 948, 20);
  const valuationOut = 1 - reveal(frame, 924, 20);
  return <AbsoluteFill style={{ background: INK, overflow: "hidden" }}><Header /><SourceProofs /><div style={{ opacity: valuationOut }}><div style={{ position: "absolute", left: 72, right: 72, top: 278, zIndex: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}><ValueCard label="最近一轮市场化融资" period="2025 年 6 月｜投后估值" value="127" unit="亿元" accent={BLUE} from={126} /><ValueCard label="本次发行定价" period="2026 年 8 月｜上市时市值" value="约 610" unit="亿元" accent={TEAL} from={252} /></div><div style={{ position: "absolute", left: 72, right: 72, top: 606, zIndex: 14, padding: "18px 25px", color: WHITE, background: PANEL_DARK, borderTop: `6px solid ${CORAL}`, opacity: boundary, fontFamily: FONT, fontSize: 27, fontWeight: 880 }}>融资投后估值、发行时市值和二级市场成交价，不能混在一起。</div><div style={{ position: "absolute", left: 72, right: 72, top: 690, zIndex: 13, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}><MultipleLane label="摊薄后静态市销率" value="35.89 倍" note="发行公告口径｜以 2025 年收入为分母" accent={LIME} from={528} /><MultipleLane label="公告列示的两家公司均值" value="19.74 倍" note="优必选 + 越疆｜数据截点 2026-08-05" accent={BLUE} from={656} /></div><div style={{ position: "absolute", left: 72, right: 72, top: 848, zIndex: 15, padding: "17px 24px", color: WHITE, background: PANEL_DARK, borderLeft: `7px solid ${CORAL}`, opacity: noAdvice, fontFamily: FONT, fontSize: 26, fontWeight: 850 }}>这只是定价时的一组部分可比边界，不是价格预测，也不是交易建议。</div></div><div style={{ position: "absolute", left: 72, right: 72, top: 255, zIndex: 21, opacity: proofHeader, pointerEvents: "none" }}><div style={{ color: LIME, fontFamily: FONT, fontSize: 27, fontWeight: 880 }}>接下来还要由经营来证明</div></div><div style={{ position: "absolute", left: 72, right: 72, top: 333, zIndex: 21, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}><ConditionCard text="人形销量放大后，产品组合怎么变" accent={TEAL} from={1055} /><ConditionCard text="四足行业任务，能不能持续交付" accent={BLUE} from={1168} /><ConditionCard text="收入增长后，利润和现金能不能跟上" accent={CORAL} from={1275} /><ConditionCard text="研发和销售投入，能不能换来更稳定的产品能力和客户需求" accent={LIME} from={1380} /></div><CaptionLayer /></AbsoluteFill>;
};
