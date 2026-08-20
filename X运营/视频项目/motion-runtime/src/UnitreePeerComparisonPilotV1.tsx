import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame
} from "remotion";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = 30;
const BASE = "unitree-deep-dive-peer-pilot";
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f4f1e8";
const INK = "#10221f";
const NAVY = "#0b1422";
const MUTED = "#60706b";
const LIME = "#c8f347";
const TEAL = "#2a9d8f";
const CORAL = "#f05a47";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const file = (relative: string) => staticFile(`${BASE}/${relative}`);

type Caption = { startSec: number; endSec: number; text: string };

const CAPTIONS: Caption[] = [
  { startSec: 0, endSec: 3.5, text: "单看一家公司，容易被增长速度带着走。" },
  { startSec: 3.5, endSec: 6.9, text: "我们拿招股书里列出的五家公司放一起看。" },
  { startSec: 6.9, endSec: 10.3, text: "2025 年，优必选收入大约 20 亿元，" },
  { startSec: 10.3, endSec: 13.0, text: "宇树大约 17 亿元，排在第二。" },
  { startSec: 13.0, endSec: 15.9, text: "后面是越疆、云深处和乐聚。" },
  { startSec: 15.9, endSec: 17.5, text: "盈利差距更大。" },
  { startSec: 17.5, endSec: 20.7, text: "宇树的扣非净利率大约 35%。" },
  { startSec: 20.7, endSec: 22.8, text: "云深处大约 4%。" },
  { startSec: 22.8, endSec: 26.7, text: "优必选、越疆和乐聚当年都是扣非亏损。" },
  { startSec: 26.7, endSec: 29.8, text: "宇树的综合毛利率 60.44%，" },
  { startSec: 29.8, endSec: 31.3, text: "也高于这四家。" },
  { startSec: 31.3, endSec: 33.7, text: "这组数字比的是经营结果。" },
  { startSec: 33.7, endSec: 37.0, text: "优必选覆盖教育、物流和消费机器人。" },
  { startSec: 37.0, endSec: 39.3, text: "越疆主要做协作机器人。" },
  { startSec: 39.3, endSec: 42.1, text: "云深处更聚焦四足和轮足。" },
  { startSec: 42.1, endSec: 44.7, text: "乐聚的人形产品结构也不同。" },
  { startSec: 44.7, endSec: 48.3, text: "同一年的收入和利润率，能看出经营好坏。" },
  { startSec: 48.3, endSec: 49.5, text: "技术站在哪，" },
  { startSec: 49.5, endSec: 52.1, text: "还得回到具体任务和客户结构。" }
];

const peers = [
  { name: "优必选", revenue: 20.01, margin: -35.71, scope: "教育、物流、消费等" },
  { name: "宇树", revenue: 16.99, margin: 34.77, scope: "人形、四足、组件" },
  { name: "越疆", revenue: 4.93, margin: -25.05, scope: "协作机器人为主" },
  { name: "云深处", revenue: 3.37, margin: 4.48, scope: "四足、轮足及组件" },
  { name: "乐聚", revenue: 2.58, margin: -30.07, scope: "人形与教育/服务" }
];

function showAt(second: number, start: number, duration = 0.35) {
  return interpolate(second, [start, start + duration], [0, 1], clamp);
}

const Header: React.FC<{ eyebrow: string; title: string; dark?: boolean }> = ({ eyebrow, title, dark = false }) => (
  <div style={{ position: "absolute", left: 74, top: 58, right: 74, display: "flex", alignItems: "flex-end", justifyContent: "space-between", zIndex: 20 }}>
    <div>
      <div style={{ color: dark ? LIME : TEAL, fontFamily: FONT, fontSize: 25, fontWeight: 800 }}>{eyebrow}</div>
      <div style={{ marginTop: 10, color: dark ? "#ffffff" : INK, fontFamily: FONT, fontSize: 52, fontWeight: 900, lineHeight: 1.08 }}>{title}</div>
    </div>
    <div style={{ color: dark ? "#aebac6" : MUTED, fontFamily: FONT, fontSize: 20, fontWeight: 650, textAlign: "right" }}>2025 年同口径经营样本<br />来源：宇树科技招股书 p140</div>
  </div>
);

const CaptionLayer: React.FC = () => {
  const second = useCurrentFrame() / FPS;
  const caption = CAPTIONS.find((item) => second >= item.startSec && second < item.endSec);
  if (!caption) return null;
  return (
    <div style={{ position: "absolute", left: 200, right: 200, bottom: 38, height: 72, zIndex: 80, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(7,10,15,.94)", border: "1px solid rgba(255,255,255,.18)", boxShadow: "0 12px 30px rgba(0,0,0,.24)" }}>
      <div style={{ color: "#ffffff", fontFamily: FONT, fontSize: 40, fontWeight: 760, whiteSpace: "nowrap", lineHeight: 1 }}>{formatCaptionForDisplay(caption.text)}</div>
    </div>
  );
};

const RevenueScene: React.FC = () => {
  const second = useCurrentFrame() / FPS;
  const sourceVisible = second < 2.35 ? 1 : 0;
  const chartVisible = second >= 2.35 ? 1 : 0;
  const revealTimes = [6.9, 10.3, 13.0, 13.35, 13.7];
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Header eyebrow="国内同行｜经营结果" title="收入位置，要放在产品范围里看" />
      <div style={{ position: "absolute", left: 74, top: 192, width: 1772, height: 704, overflow: "hidden", background: "#ffffff", border: "1px solid #d7dfdb", opacity: sourceVisible }}>
        <Img src={file("assets/source-pages/prospectus-p140-peers-operating-table.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
        <div style={{ position: "absolute", left: 26, bottom: 22, color: INK, background: "rgba(244,241,232,.96)", padding: "10px 14px", fontFamily: FONT, fontSize: 20, fontWeight: 700 }}>先建立原始表，再进入编辑图</div>
      </div>
      <div style={{ position: "absolute", left: 74, top: 192, width: 1772, height: 704, opacity: chartVisible, background: PAPER }}>
        <div style={{ position: "absolute", left: 0, top: 6, width: 270, color: MUTED, fontFamily: FONT, fontSize: 21, fontWeight: 700 }}>公司 / 产品范围</div>
        <div style={{ position: "absolute", left: 322, top: 6, color: MUTED, fontFamily: FONT, fontSize: 21, fontWeight: 700 }}>营业收入（亿元）</div>
        {peers.map((peer, index) => {
          const reveal = showAt(second, revealTimes[index], 0.42);
          const y = 65 + index * 116;
          const width = (peer.revenue / 22) * 1180 * reveal;
          const unitree = peer.name === "宇树";
          return (
            <div key={peer.name} style={{ position: "absolute", left: 0, right: 0, top: y, height: 96 }}>
              <div style={{ position: "absolute", left: 0, top: 8, width: 262, color: INK, fontFamily: FONT, fontSize: 28, fontWeight: 850 }}>{peer.name}</div>
              <div style={{ position: "absolute", left: 0, top: 48, width: 270, color: MUTED, fontFamily: FONT, fontSize: 19, fontWeight: 600 }}>{peer.scope}</div>
              <div style={{ position: "absolute", left: 322, top: 10, width: 1180, height: 54, background: "#e3e9e6" }} />
              <div style={{ position: "absolute", left: 322, top: 10, width, height: 54, background: unitree ? LIME : TEAL }} />
              <div style={{ position: "absolute", left: 338 + width, top: 17, color: INK, fontFamily: FONT, fontSize: 25, fontWeight: 850, opacity: reveal }}>{peer.revenue.toFixed(2)}</div>
              {unitree ? <div style={{ position: "absolute", left: 322, top: 72, width: 1180, height: 4, background: LIME, opacity: reveal }} /> : null}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 322, bottom: 24, width: 1180, height: 2, background: "#bbc8c3" }} />
        <div style={{ position: "absolute", right: 20, bottom: 7, color: CORAL, fontFamily: FONT, fontSize: 21, fontWeight: 750 }}>产品范围不同，不构成技术排名</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: LIME }} />
    </AbsoluteFill>
  );
};

const ProfitScene: React.FC = () => {
  const second = useCurrentFrame() / FPS;
  const revealTimes = [22.8, 17.5, 22.8, 20.7, 22.8];
  const center = 920;
  const scale = 11.5;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Header eyebrow="国内同行｜盈利差异" title="同一公司行，只切换经营指标" />
      <div style={{ position: "absolute", left: 74, top: 198, width: 1772, height: 690 }}>
        <div style={{ position: "absolute", left: center, top: 34, bottom: 55, width: 3, background: "#9eb0aa" }} />
        <div style={{ position: "absolute", left: center - 28, top: 0, color: MUTED, fontFamily: FONT, fontSize: 19, fontWeight: 700 }}>0%</div>
        <div style={{ position: "absolute", left: 310, top: 0, color: CORAL, fontFamily: FONT, fontSize: 19, fontWeight: 750 }}>扣非亏损</div>
        <div style={{ position: "absolute", left: 1020, top: 0, color: TEAL, fontFamily: FONT, fontSize: 19, fontWeight: 750 }}>扣非盈利</div>
        {peers.map((peer, index) => {
          const reveal = showAt(second, revealTimes[index], 0.4);
          const y = 72 + index * 108;
          const width = Math.abs(peer.margin) * scale * reveal;
          const positive = peer.margin >= 0;
          const unitree = peer.name === "宇树";
          return (
            <div key={peer.name} style={{ position: "absolute", left: 0, right: 0, top: y, height: 76 }}>
              <div style={{ position: "absolute", left: 20, top: 11, width: 240, color: INK, fontFamily: FONT, fontSize: 27, fontWeight: 850 }}>{peer.name}</div>
              <div style={{ position: "absolute", left: 20, top: 47, width: 250, color: MUTED, fontFamily: FONT, fontSize: 18, fontWeight: 600 }}>{peer.scope}</div>
              <div style={{ position: "absolute", left: 286, right: 40, top: 34, height: 2, background: "#d6dfdb" }} />
              <div style={{ position: "absolute", left: positive ? center : center - width, top: 17, width, height: 38, background: unitree ? LIME : positive ? TEAL : CORAL }} />
              <div style={{ position: "absolute", left: positive ? center + width + 14 : center - width - 102, top: 20, width: 90, color: INK, fontFamily: FONT, fontSize: 22, fontWeight: 850, opacity: reveal, textAlign: positive ? "left" : "right" }}>{peer.margin > 0 ? "+" : ""}{peer.margin.toFixed(2)}%</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 28, bottom: 18, width: 410, height: 132, boxSizing: "border-box", background: NAVY, opacity: showAt(second, 26.7, 0.35), padding: "16px 20px" }}>
          <div style={{ color: LIME, fontFamily: FONT, fontSize: 36, fontWeight: 900 }}>60.44%</div>
          <div style={{ marginTop: 6, color: "#d3dbe3", fontFamily: FONT, fontSize: 18, fontWeight: 650, lineHeight: 1.2 }}>宇树 2025 年综合毛利率<br />与扣非净利率不是同一口径</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: TEAL }} />
    </AbsoluteFill>
  );
};

type ProductStageProps = {
  company: string;
  product: string;
  scope: string;
  source: string;
  media: string;
  video?: boolean;
  contain?: boolean;
};

const ProductStage: React.FC<ProductStageProps> = ({ company, product, scope, source, media, video = false, contain = false }) => {
  const frame = useCurrentFrame();
  const settle = interpolate(frame, [0, 18], [1.025, 1], clamp);
  const accent = interpolate(frame, [0, 12], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Header eyebrow="真实产品建立｜公司官网" title={`${company} · ${product}`} dark />
      <div style={{ position: "absolute", left: 72, top: 196, width: 1220, height: 702, overflow: "hidden", background: "#111a25", border: "1px solid rgba(255,255,255,.18)" }}>
        {video ? (
          <OffthreadVideo muted src={file(media)} style={{ width: "100%", height: "100%", objectFit: contain ? "contain" : "cover", transform: `scale(${settle})` }} />
        ) : (
          <Img src={file(media)} style={{ width: "100%", height: "100%", objectFit: contain ? "contain" : "cover", transform: `scale(${settle})` }} />
        )}
      </div>
      <div style={{ position: "absolute", left: 1350, top: 262, width: 476 }}>
        <div style={{ color: LIME, fontFamily: FONT, fontSize: 25, fontWeight: 800 }}>产品范围</div>
        <div style={{ marginTop: 18, color: "#ffffff", fontFamily: FONT, fontSize: 43, fontWeight: 900, lineHeight: 1.18 }}>{scope}</div>
        <div style={{ marginTop: 34, height: 7, width: 320, background: LIME }} />
        <div style={{ marginTop: 34, color: "#aebac6", fontFamily: FONT, fontSize: 21, fontWeight: 650, lineHeight: 1.5 }}>图源：{source}<br />仅建立产品形态，不证明技术排名</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: TEAL, zIndex: 60, transform: `scaleY(${accent})`, transformOrigin: "top center" }} />
    </AbsoluteFill>
  );
};

const ProductRelay: React.FC = () => (
  <>
    <Sequence from={Math.round(31.3 * FPS)} durationInFrames={Math.round(5.7 * FPS)}>
      <ProductStage company="优必选" product="Walker S" scope="工业人形机器人" source="优必选官网" media="assets/peer-official/ubtech-walker-s-official.webp" />
    </Sequence>
    <Sequence from={Math.round(37.0 * FPS)} durationInFrames={Math.round(2.3 * FPS)}>
      <ProductStage company="越疆" product="CRA 系列" scope="协作机械臂" source="越疆官网" media="assets/peer-official/dobot-cra-safe-1.10-4.70.mp4" video />
    </Sequence>
    <Sequence from={Math.round(39.3 * FPS)} durationInFrames={Math.round(2.8 * FPS)}>
      <ProductStage company="云深处" product="绝影 X30" scope="行业四足机器人" source="云深处科技官网" media="assets/peer-official/deeprobotics-x30-safe-0.15-2.60-hold.mp4" video contain />
    </Sequence>
    <Sequence from={Math.round(42.1 * FPS)} durationInFrames={Math.round(3.1 * FPS)}>
      <ProductStage company="乐聚" product="KUAVO 5 / 5-W" scope="人形与轮式人形" source="乐聚官网" media="assets/peer-official/leju-kuavo-5-official.jpg" />
    </Sequence>
  </>
);

const BoundaryScene: React.FC = () => {
  const second = useCurrentFrame() / FPS;
  const productReveal = showAt(second, 46.3, 0.35);
  const taskReveal = showAt(second, 48.3, 0.35);
  const cardGap = 24;
  const bodyWidth = 1772;
  const halfWidth = (bodyWidth - cardGap) / 2;
  // The main comparison begins complete, then opens one stable second axis. A
  // third axis is a separate rail so no readable card contracts into another.
  const operatingWidth = interpolate(productReveal, [0, 1], [bodyWidth, halfWidth], clamp);
  const operatingHeight = interpolate(productReveal, [0, 1], [400, 166], clamp);
  const operatingDetail = 1 - productReveal;
  const productLeft = 74 + operatingWidth + cardGap;
  const thumbs = [
    ["宇树", "assets/unitree/official-g1-hero-original.jpg"],
    ["优必选", "assets/peer-official/ubtech-walker-s-official.webp"],
    ["越疆", "assets/peer-official/dobot-cra-safe-poster.png"],
    ["云深处", "assets/peer-official/deeprobotics-x30-safe-poster.png"],
    ["乐聚", "assets/peer-official/leju-kuavo-5-official.jpg"]
  ];
  return (
    <AbsoluteFill style={{ background: NAVY, zIndex: 70 }}>
      <Header eyebrow="比较边界" title="经营可比，不等于技术总排名" dark />
      <div style={{ position: "absolute", left: 0, right: 0, top: 190, bottom: 0, zIndex: 10, overflow: "hidden", background: PAPER }}>
        <div style={{ position: "absolute", left: 74, top: 28, height: operatingHeight, width: operatingWidth, boxSizing: "border-box", overflow: "hidden", padding: "26px 30px", background: NAVY, border: `2px solid ${NAVY}` }}>
          <div style={{ color: LIME, fontFamily: FONT, fontSize: 25, fontWeight: 850 }}>经营结果</div>
          <div style={{ marginTop: 22, color: "#ffffff", fontFamily: FONT, fontSize: 29, fontWeight: 800, whiteSpace: "nowrap" }}>同一时期、单位和定义</div>
          <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, display: "flex", gap: 18, opacity: operatingDetail, transform: `translateY(${productReveal * 16}px)` }}>
            {[
              ["收入", "同年营业收入"],
              ["利润率", "扣非净利率"],
              ["毛利率", "综合毛利率"]
            ].map(([label, detail]) => (
              <div key={label} style={{ flex: 1, padding: "18px 20px", border: "1px solid rgba(255,255,255,.24)", background: "rgba(255,255,255,.06)" }}>
                <div style={{ color: LIME, fontFamily: FONT, fontSize: 22, fontWeight: 850 }}>{label}</div>
                <div style={{ marginTop: 9, color: "#d9e1e8", fontFamily: FONT, fontSize: 25, fontWeight: 760 }}>{detail}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", left: productLeft, top: 28, height: 166, width: halfWidth, boxSizing: "border-box", overflow: "hidden", padding: "26px 30px", background: "#ffffff", border: "2px solid #ccd8d3", opacity: productReveal, transform: `translateY(${(1 - productReveal) * 18}px)` }}>
          <div style={{ color: TEAL, fontFamily: FONT, fontSize: 25, fontWeight: 850 }}>产品形态</div>
          <div style={{ marginTop: 22, color: INK, fontFamily: FONT, fontSize: 29, fontWeight: 800, whiteSpace: "nowrap" }}>人形、四足、协作机械臂</div>
        </div>
        <div style={{ position: "absolute", left: 74, right: 74, top: 216, height: 62, boxSizing: "border-box", padding: "15px 20px", color: INK, background: "#e4ece7", borderLeft: `8px solid ${CORAL}`, fontFamily: FONT, fontSize: 25, fontWeight: 800, opacity: taskReveal, transform: `translateY(${(1 - taskReveal) * 16}px)` }}>
          具体任务：还要回到客户结构与重复任务
        </div>
        <div style={{ position: "absolute", left: 74, right: 74, top: 306, height: 334, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {thumbs.map(([name, src], index) => {
            const reveal = showAt(second, 46.8 + index * 0.32, 0.28);
            return <div key={name} style={{ position: "relative", overflow: "hidden", background: NAVY, border: "1px solid #cad5d0", opacity: reveal }}>
              <Img src={file(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", background: "rgba(7,10,15,.88)", fontFamily: FONT, fontSize: 24, fontWeight: 850 }}>{name}</div>
            </div>;
          })}
        </div>
        <div style={{ position: "absolute", left: 74, bottom: 128, color: CORAL, fontFamily: FONT, fontSize: 22, fontWeight: 800 }}>五家公司产品范围不同；经营数据可比，不代表同类产品性能排名。</div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 16, background: CORAL, zIndex: 60 }} />
    </AbsoluteFill>
  );
};

export const UnitreePeerComparisonPilotV1: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  return (
    <AbsoluteFill style={{ background: NAVY }}>
      <Audio src={file("audio/narration-peer-374.2-426.3.wav")} />
      {second < 15.9 ? <RevenueScene /> : null}
      {second >= 15.9 && second < 31.3 ? <ProfitScene /> : null}
      <ProductRelay />
      {second >= 44.7 ? <BoundaryScene /> : null}
      <CaptionLayer />
    </AbsoluteFill>
  );
};
