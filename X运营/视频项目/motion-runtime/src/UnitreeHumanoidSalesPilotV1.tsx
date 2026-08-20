import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const CHAPTER_START_SEC = 94.535;
const CHAPTER_DURATION_FRAMES = 445;
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const INK = "#071216";
const PANEL = "#102430";
const LIME = "#c8f347";
const TEAL = "#38bca7";
const CORAL = "#f07862";
const WHITE = "#f4f9fb";
const MUTED = "#adc1ca";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Caption = { startSec: number; endSec: number; text: string };
const captions = captionsSource.segments as Caption[];
const asset = (file: string) => staticFile(`unitree-deep-dive-humanoid-pilot/${file}`);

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
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 62, zIndex: 100, display: "flex", justifyContent: "center", pointerEvents: "none" }}><div style={{ maxWidth: 1650, padding: "18px 34px 20px", borderRadius: 8, color: "#ffffff", background: "rgba(3,10,16,.93)", boxShadow: "0 5px 22px rgba(0,0,0,.35)", fontFamily: FONT, fontSize, fontWeight: 820, lineHeight: 1.08, whiteSpace: "nowrap" }}>{text}</div></div>;
};

const SourceProof: React.FC = () => {
  const frame = useCurrentFrame();
  // The primary record is the first established state, never a blank dark page.
  const arrive = 1;
  const fade = reveal(frame, 75, 24);
  return <div style={{ position: "absolute", right: 72, top: 196, width: 508, height: 420, zIndex: 8, opacity: arrive * (1 - fade * 0.9), transform: `translateX(${(1 - arrive) * 38 + fade * 34}px)`, boxShadow: "0 20px 60px rgba(0,0,0,.42)" }}><div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#dbe5e9", border: "1px solid rgba(255,255,255,.36)" }}><Img src={asset("prospectus-p145-humanoid-sales.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} /><div style={{ position: "absolute", inset: 0, border: "9px solid rgba(5,17,24,.15)" }} /></div><div style={{ position: "absolute", left: 16, right: 16, bottom: 16, padding: "10px 13px", color: WHITE, background: "rgba(5,15,21,.9)", fontFamily: FONT, fontSize: 17, fontWeight: 760, lineHeight: 1.3 }}>出处建立｜招股意向书 p1-1-144，单位：台</div></div>;
};

const NumberLane: React.FC<{ label: string; value: string; endpoint: string; accent: string; from: number; note: string }> = ({ label, value, endpoint, accent, from, note }) => {
  const frame = useCurrentFrame();
  const arrive = reveal(frame, from, 18);
  const draw = reveal(frame, from + 22, 28);
  const end = reveal(frame, from + 56, 18);
  return <div style={{ position: "relative", height: 166, opacity: arrive, transform: `translateY(${(1 - arrive) * 22}px)` }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 400, height: 142, padding: "22px 26px", boxSizing: "border-box", color: WHITE, background: PANEL, borderLeft: `8px solid ${accent}`, fontFamily: FONT }}><div style={{ color: accent, fontSize: 24, fontWeight: 880 }}>{label}</div><div style={{ marginTop: 14, fontSize: 52, fontWeight: 920 }}>{value}<span style={{ marginLeft: 10, color: MUTED, fontSize: 24 }}>台</span></div></div>
    <div style={{ position: "absolute", left: 432, right: 442, top: 70, height: 5, background: "rgba(173,193,202,.22)" }}><div style={{ width: `${draw * 100}%`, height: "100%", background: accent }} /></div>
    <div style={{ position: "absolute", right: 0, top: 16, width: 372, minHeight: 112, padding: "19px 22px", boxSizing: "border-box", color: WHITE, background: "#0d2029", borderTop: `5px solid ${accent}`, opacity: end, fontFamily: FONT }}><div style={{ color: accent, fontSize: 22, fontWeight: 880 }}>{endpoint}</div><div style={{ marginTop: 10, color: MUTED, fontSize: 18, fontWeight: 700, lineHeight: 1.35 }}>{note}</div></div>
  </div>;
};

export const UnitreeHumanoidSalesPilotV1: React.FC<{ showCaptions?: boolean }> = ({ showCaptions = true }) => {
  const frame = useCurrentFrame();
  const title = reveal(frame, 0, 18);
  const boundary = reveal(frame, 330, 18);
  return <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 72, right: 72, top: 50, zIndex: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start", opacity: title }}><div><div style={{ color: LIME, fontFamily: FONT, fontSize: 24, fontWeight: 860 }}>人形产品｜2025 年</div><div style={{ marginTop: 10, color: WHITE, fontFamily: FONT, fontSize: 54, fontWeight: 910, lineHeight: 1.08 }}>销量与出货，不能混着听</div></div><div style={{ maxWidth: 392, paddingTop: 9, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 700, lineHeight: 1.42, textAlign: "right" }}>单位：台<br />来源：宇树科技招股意向书 p1-1-144</div></div>
    <SourceProof />
    <div style={{ position: "absolute", left: 72, right: 72, top: 274, zIndex: 12 }}>
      <NumberLane label="销量" value="5,215" endpoint="已确认收入" accent={TEAL} from={84} note="销售口径，不与出货量混用" />
      <NumberLane label="出货量" value="5,511" endpoint="仍可能等待签收、验收" accent={CORAL} from={183} note="完成发货不自动等于收入确认" />
    </div>
    <div style={{ position: "absolute", left: 72, right: 72, top: 766, zIndex: 14, padding: "20px 26px", color: WHITE, background: "#0d2029", borderLeft: `8px solid ${LIME}`, opacity: boundary, fontFamily: FONT, fontSize: 30, fontWeight: 860 }}>两个数字不能相加，也不能互相替代。</div>
    {showCaptions ? <CaptionLayer /> : null}
  </AbsoluteFill>;
};
