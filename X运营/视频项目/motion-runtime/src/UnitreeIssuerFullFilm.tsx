import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-12-宇树科技-发行背景公司介绍/production-docs/timeline.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const WIDTH = Number(timelineSource.width);
const HEIGHT = Number(timelineSource.height);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f5f3ec";
const INK = "#111713";
const NAVY = "#101827";
const LIME = "#b8ef31";
const TEAL = "#2c908d";
const CORAL = "#ef4b31";
const GOLD = "#dda92f";
const MUTED = "#666a67";

type Beat = { id: string; startSec: number; endSec: number; caption?: string };
type Caption = { startSec: number; endSec: number; text: string };
const BEATS = timelineSource.beats as Beat[];
const CAPTIONS = timelineSource.captions as Caption[];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const frameAt = (second: number) => Math.round(second * FPS);
const startFrame = (beat: Beat) => frameAt(beat.startSec);
const endFrame = (beat: Beat) => frameAt(beat.endSec);
const inBeat = (frame: number, beat: Beat) => frame >= startFrame(beat) && frame < endFrame(beat);

function p(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
}

function localAt(frame: number, beat: Beat) {
  return frame - startFrame(beat);
}

function absoluteP(frame: number, fromSec: number, toSec: number, easing = Easing.inOut(Easing.cubic)) {
  return p(frame, frameAt(fromSec), frameAt(toSec), easing);
}

const Label: React.FC<{ children: React.ReactNode; dark?: boolean; right?: boolean }> = ({ children, dark = false, right = false }) => (
  <div
    style={{
      position: "absolute",
      ...(right ? { right: 52 } : { left: 52 }),
      top: 42,
      zIndex: 30,
      color: dark ? "#f8fafc" : INK,
      background: dark ? "rgba(8,12,18,.84)" : "rgba(249,248,242,.94)",
      border: dark ? "1px solid rgba(255,255,255,.2)" : "1px solid rgba(17,23,19,.15)",
      borderRadius: 7,
      padding: "10px 15px 11px",
      boxShadow: "0 10px 28px rgba(0,0,0,.16)",
      fontFamily: FONT,
      fontSize: 22,
      fontWeight: 680,
      letterSpacing: 0,
      whiteSpace: "nowrap"
    }}
  >
    {children}
  </div>
);

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const caption = CAPTIONS.find((entry) => second >= entry.startSec && second < entry.endSec);
  if (!caption) return null;
  const cover = second < BEATS[0].endSec;
  const light = second >= BEATS[3].startSec && second < BEATS[8].endSec;
  const activeStart = frameAt(caption.startSec);
  const activeEnd = frameAt(caption.endSec);
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - activeStart - 3), config: { damping: 22, stiffness: 170, mass: 0.68 } });
  const leave = p(frame, activeEnd - 6, activeEnd, Easing.in(Easing.quad));
  const long = caption.text.length > 23;
  return (
    <div
      style={{
        position: "absolute",
        ...(cover ? { left: 92, top: 554 } : { left: 76, right: 76, bottom: 48, display: "flex", justifyContent: "center" }),
        zIndex: 60,
        opacity: enter * (1 - leave),
        transform: `translateY(${(1 - enter) * 12}px)`,
        pointerEvents: "none"
      }}
    >
      <div
        style={{
          color: cover || !light ? "#ffffff" : INK,
          background: cover || !light ? "rgba(7,11,15,.92)" : "rgba(250,249,244,.96)",
          border: cover || !light ? "1px solid rgba(255,255,255,.18)" : "1px solid rgba(17,23,19,.16)",
          boxShadow: "0 14px 36px rgba(0,0,0,.25)",
          borderRadius: 8,
          padding: cover ? "13px 22px 15px" : "14px 26px 16px",
          fontFamily: FONT,
          fontSize: cover ? 39 : long ? 38 : 44,
          fontWeight: 780,
          letterSpacing: 0,
          lineHeight: 1.14,
          whiteSpace: "nowrap",
          wordBreak: "keep-all",
          overflowWrap: "normal",
          textAlign: "center"
        }}
      >
        {formatCaptionForDisplay(caption.text)}
      </div>
    </div>
  );
};

const CoverScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[0];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const focus = p(local, 28, 58, Easing.out(Easing.cubic));
  const issuer = p(local, 96, 170, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Img src={staticFile("unitree-issuer-full/cover.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 96, top: 711, width: 650, height: 280, border: `4px solid rgba(184,239,49,${focus})`, boxShadow: `0 0 0 12px rgba(184,239,49,${focus * .1})`, opacity: focus }} />
      <div data-shared-object="issuer-line" style={{ position: "absolute", left: 100, top: 401, width: 610 * issuer, height: 10, background: LIME, transformOrigin: "left center" }} />
    </AbsoluteFill>
  );
};

const FilingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[1];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const establish = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 150, mass: .78 } });
  const focus = p(local, 32, 72, Easing.out(Easing.cubic));
  const boundary = p(local, 112, 140, Easing.out(Easing.cubic));
  const line = p(local, 0, 24, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 77% 30%, rgba(184,239,49,.11), transparent 31%)" }} />
      <Label dark>上交所公开招股意向书 · 2026.07.31</Label>
      <div style={{ position: "absolute", left: 116, top: 122, width: 760, height: 842, overflow: "hidden", background: "#e9e5d9", border: "1px solid rgba(255,255,255,.26)", boxShadow: "0 26px 64px rgba(0,0,0,.38)", opacity: .12 + establish * .88, transform: `translateY(${(1 - establish) * 28}px) scale(${.975 + establish * .025})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile("unitree-issuer-full/prospectus.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 17%" }} />
      </div>
      <div style={{ position: "absolute", left: 958, top: 228, width: 760, color: "#f7f9fb", fontFamily: FONT, fontWeight: 840, fontSize: 68, lineHeight: 1.14 }}>从公开文件，<br />确认公司身份</div>
      <div style={{ position: "absolute", left: 962, top: 418, width: 660, color: "#b9c4d0", fontFamily: FONT, fontSize: 31, fontWeight: 570, lineHeight: 1.45 }}>发行材料确认公开披露与发行安排。它不是挂牌结果，也不构成交易建议。</div>
      <div data-shared-object="issuer-line" style={{ position: "absolute", left: interpolate(line, [0, 1], [100, 955]), top: interpolate(line, [0, 1], [401, 558]), width: interpolate(line, [0, 1], [610, 496]), height: 10, background: LIME }} />
      <div style={{ position: "absolute", left: 952, top: 532, width: 520, height: 96, border: `3px solid rgba(184,239,49,${focus})`, boxShadow: `0 0 0 10px rgba(184,239,49,${focus * .11})`, opacity: focus }} />
      <div style={{ position: "absolute", left: 962, top: 686, opacity: boundary, transform: `translateY(${(1 - boundary) * 14}px)`, color: "#101827", background: "#f3d2cb", border: "1px solid rgba(239,75,49,.55)", padding: "15px 20px 17px", fontFamily: FONT, fontWeight: 790, fontSize: 32, whiteSpace: "nowrap" }}>公开披露 ≠ 已经上市</div>
    </AbsoluteFill>
  );
};

const ProductColumn: React.FC<{ x: number; label: string; type: string; image?: string; color: string; local: number; delay: number; children?: React.ReactNode }> = ({ x, label, type, image, color, local, delay, children }) => {
  const enter = p(local, delay, delay + 25, Easing.out(Easing.cubic));
  return (
    <div style={{ position: "absolute", left: x, top: 342, width: 430, opacity: enter, transform: `translateY(${(1 - enter) * 28}px)` }}>
      <div style={{ height: 8, width: 430, background: color, transformOrigin: "left center", transform: `scaleX(${enter})` }} />
      <div style={{ marginTop: 18, color: "#f8fafc", fontFamily: FONT, fontSize: 38, fontWeight: 820, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ marginTop: 8, color: "#b9c4d0", fontFamily: FONT, fontSize: 24, fontWeight: 600 }}>{type}</div>
      <div style={{ position: "relative", marginTop: 24, width: 430, height: 350, overflow: "hidden", background: "#0c1422", border: "1px solid rgba(255,255,255,.2)", boxShadow: "0 24px 48px rgba(0,0,0,.22)" }}>
        {image ? <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : children}
      </div>
    </div>
  );
};

const ProductMapScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[2];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const trunk = p(local, 0, 30, Easing.inOut(Easing.cubic));
  const proof = p(local, 410, 480, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, #101827 0%, #142238 100%)" }} />
      <Label dark>宇树官网公开产品页 · 产品线编辑关系图</Label>
      <div style={{ position: "absolute", left: 104, top: 140, color: "#f7f9fb", fontFamily: FONT, fontSize: 66, fontWeight: 850 }}>宇树卖的，不只是一台机器人</div>
      <div style={{ position: "absolute", left: 108, top: 230, color: "#b9c4d0", fontFamily: FONT, fontSize: 31, fontWeight: 570 }}>公开材料将主营产品分为四足、人形和机器人组件。</div>
      <div data-shared-object="issuer-line" style={{ position: "absolute", left: 120, top: 308, width: 408 * trunk, height: 9, background: LIME }} />
      <div data-shared-object="product-line" style={{ position: "absolute", left: 523, top: 301, width: 22, height: 22, borderRadius: 11, background: LIME, opacity: trunk }} />
      <ProductColumn x={104} label="四足机器人" type="B2 / Go 系列" image="unitree-issuer-full/b2.jpg" color={TEAL} local={local} delay={36} />
      <ProductColumn x={745} label="人形机器人" type="G1 等公开产品" image="unitree-issuer-full/g1.png" color={CORAL} local={local} delay={64} />
      <ProductColumn x={1386} label="机器人组件" type="编辑关系图" color={GOLD} local={local} delay={92}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1d2b43, #101827)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 244, height: 126, border: `4px solid ${GOLD}`, position: "relative", boxShadow: `0 0 34px ${GOLD}2d` }}>
            {[30, 82, 134, 186].map((left) => <div key={left} style={{ position: "absolute", left, top: 34, width: 26, height: 50, background: GOLD }} />)}
            <div style={{ position: "absolute", left: 42, right: 42, top: -18, height: 8, background: GOLD }} />
            <div style={{ position: "absolute", left: 42, right: 42, bottom: -18, height: 8, background: GOLD }} />
          </div>
          <div style={{ position: "absolute", right: 18, bottom: 14, color: "#ccd3dc", fontFamily: FONT, fontSize: 20, fontWeight: 650 }}>编辑关系图</div>
        </div>
      </ProductColumn>
      <div style={{ position: "absolute", left: 108, right: 108, bottom: 118, display: "flex", justifyContent: "space-between", color: "#aeb8c8", fontFamily: FONT, fontSize: 22, fontWeight: 580, opacity: proof }}>
        <span>B2 / G1：宇树官网公开产品画面</span><span>组件：招股书产品分类的编辑解释</span>
      </div>
    </AbsoluteFill>
  );
};

const RevenueScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[3];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const reveal = p(local, 0, 24, Easing.out(Easing.cubic));
  const first = p(local, frameAt(39.62 - beat.startSec), frameAt(40.7 - beat.startSec), Easing.out(Easing.cubic));
  const second = p(local, frameAt(42.14 - beat.startSec), frameAt(43.15 - beat.startSec), Easing.out(Easing.cubic));
  const third = p(local, frameAt(44.62 - beat.startSec), frameAt(45.5 - beat.startSec), Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Label>数据来源：宇树科技招股意向书 · 纯纯AI编辑制图</Label>
      <div style={{ position: "absolute", left: 92, top: 150, width: 1640, height: 800, overflow: "hidden", opacity: .2 + reveal * .8, transform: `translateY(${(1 - reveal) * 22}px)` }}>
        <Img src={staticFile("unitree-issuer-full/revenue.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div data-shared-object="data-ink" style={{ position: "absolute", left: 332, top: 515, width: 1130, height: 9, background: `linear-gradient(90deg, ${CORAL} 0 52%, ${TEAL} 52% 94%, ${GOLD} 94%)`, transform: `scaleX(${reveal})`, transformOrigin: "left center", opacity: .8 }} />
      {[
        { x: 512, width: 535, color: CORAL, opacity: first, label: "人形 51.78%" },
        { x: 1056, width: 446, color: TEAL, opacity: second, label: "四足 41.62%" },
        { x: 1510, width: 116, color: GOLD, opacity: third, label: "组件 6.19%" }
      ].map((item) => <div key={item.label} style={{ position: "absolute", left: item.x, top: 720, color: "#fff", background: item.color, padding: "10px 16px 12px", fontFamily: FONT, fontWeight: 820, fontSize: 25, opacity: item.opacity, whiteSpace: "nowrap", boxShadow: "0 12px 26px rgba(0,0,0,.16)" }}>{item.label}</div>)}
    </AbsoluteFill>
  );
};

const DeliveryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[4];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const reveal = p(local, 0, 22, Easing.out(Easing.cubic));
  const fourFoot = p(local, frameAt(54.5 - beat.startSec), frameAt(56 - beat.startSec), Easing.out(Easing.cubic));
  const shipped = p(local, frameAt(58.3 - beat.startSec), frameAt(59.2 - beat.startSec), Easing.out(Easing.cubic));
  const sold = p(local, frameAt(60.74 - beat.startSec), frameAt(61.6 - beat.startSec), Easing.out(Easing.cubic));
  const boundary = p(local, frameAt(64.18 - beat.startSec), frameAt(66 - beat.startSec), Easing.out(Easing.cubic));
  const establish = spring({ fps: FPS, frame: Math.max(0, local - 2), config: { damping: 22, stiffness: 156, mass: .75 } });
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Label>数据来源：宇树科技招股意向书 · 纯纯AI编辑制图</Label>
      <div style={{ position: "absolute", left: 112, top: 146, color: INK, fontFamily: FONT, fontSize: 66, fontWeight: 850, opacity: establish }}>2025 年，三个数字不能混着看</div>
      <div style={{ position: "absolute", left: 116, top: 236, color: MUTED, fontFamily: FONT, fontSize: 30, fontWeight: 570, opacity: establish }}>四足按销量披露；人形同时有出货与销量，口径不应混用。</div>
      <div style={{ position: "absolute", left: 112, top: 350, width: 480, height: 392, background: "#fbfaf6", border: "1px solid rgba(17,23,19,.13)", borderTop: `8px solid ${TEAL}`, opacity: establish, boxShadow: "0 22px 48px rgba(17,23,19,.1)" }}>
        <div style={{ margin: "32px 36px 0", color: TEAL, fontFamily: FONT, fontSize: 34, fontWeight: 840 }}>四足机器人</div>
        <div style={{ margin: "12px 36px", color: MUTED, fontFamily: FONT, fontSize: 24, fontWeight: 650 }}>2025 年销量</div>
        <div style={{ margin: "34px 36px 0", color: "#ffffff", background: TEAL, width: 298, height: 126, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 58, fontWeight: 860, opacity: fourFoot, transform: `scale(${.92 + fourFoot * .08})`, transformOrigin: "left center", boxShadow: "0 16px 32px rgba(44,144,141,.22)" }}>23,037 台</div>
        <div style={{ margin: "24px 36px", color: "#46514c", fontFamily: FONT, fontSize: 23, fontWeight: 650 }}>这是销量口径。</div>
      </div>
      <div style={{ position: "absolute", left: 700, top: 350, width: 1108, height: 392, background: "#fbfaf6", border: "1px solid rgba(17,23,19,.13)", borderTop: `8px solid ${CORAL}`, opacity: establish, boxShadow: "0 22px 48px rgba(17,23,19,.1)" }}>
        <div style={{ margin: "32px 36px 0", color: CORAL, fontFamily: FONT, fontSize: 34, fontWeight: 840 }}>人形机器人</div>
        <div style={{ margin: "12px 36px", color: MUTED, fontFamily: FONT, fontSize: 24, fontWeight: 650 }}>2025 年：出货与销量是两种口径</div>
        <div style={{ position: "absolute", left: 46, top: 152, width: 290, height: 132, background: "#f7ded8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: shipped, transform: `translateY(${(1 - shipped) * 18}px)` }}><span style={{ color: "#9f2b1d", fontFamily: FONT, fontSize: 25, fontWeight: 760 }}>出货</span><span style={{ marginTop: 4, color: CORAL, fontFamily: FONT, fontSize: 50, fontWeight: 860 }}>5,511 台</span></div>
        <div style={{ position: "absolute", left: 378, top: 207, width: 228, height: 6, background: `rgba(239,75,49,${shipped * .82})`, transform: `scaleX(${sold})`, transformOrigin: "left center" }} />
        <div style={{ position: "absolute", left: 386, top: 286, color: "#7c2015", background: "#f3d2cb", padding: "8px 10px 9px", fontFamily: FONT, fontSize: 18, fontWeight: 760, opacity: boundary, whiteSpace: "nowrap" }}>部分产品尚待签收或验收</div>
        <div style={{ position: "absolute", left: 662, top: 152, width: 290, height: 132, background: CORAL, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: sold, transform: `translateY(${(1 - sold) * 18}px)` }}><span style={{ color: "rgba(255,255,255,.86)", fontFamily: FONT, fontSize: 25, fontWeight: 760 }}>销量</span><span style={{ marginTop: 4, color: "#ffffff", fontFamily: FONT, fontSize: 50, fontWeight: 860 }}>5,215 台</span></div>
        <div style={{ position: "absolute", left: 46, bottom: 36, color: "#46514c", fontFamily: FONT, fontSize: 23, fontWeight: 650 }}>出货、销量、复购和稳定部署，不能当成同一个指标。</div>
      </div>
      <div data-shared-object="data-ink" style={{ position: "absolute", left: 112, top: 806, width: 1696 * reveal, height: 9, background: `linear-gradient(90deg, ${TEAL} 0 28%, ${CORAL} 28% 100%)`, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", right: 112, top: 778, opacity: boundary, transform: `translateY(${(1 - boundary) * 14}px)`, color: INK, background: "#f3d2cb", border: "1px solid rgba(239,75,49,.48)", padding: "12px 16px 14px", fontFamily: FONT, fontSize: 25, fontWeight: 800, whiteSpace: "nowrap" }}>出货 ≠ 销量 ≠ 签收验收</div>
    </AbsoluteFill>
  );
};

const RoleNode: React.FC<{ x: number; y: number; title: string; detail: string; color: string; local: number; delay: number }> = ({ x, y, title, detail, color, local, delay }) => {
  const enter = p(local, delay, delay + 22, Easing.out(Easing.cubic));
  return <div style={{ position: "absolute", left: x, top: y, width: 330, opacity: enter, transform: `translateY(${(1 - enter) * 18}px)` }}><div style={{ height: 7, background: color }} /><div style={{ marginTop: 16, color: INK, fontFamily: FONT, fontSize: 38, fontWeight: 840 }}>{title}</div><div style={{ marginTop: 9, color: MUTED, fontFamily: FONT, fontSize: 25, fontWeight: 580, lineHeight: 1.36 }}>{detail}</div></div>;
};

const FounderScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[5];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const name = p(local, 0, 20, Easing.out(Easing.cubic));
  const detail = p(local, frameAt(85.26 - beat.startSec), frameAt(88 - beat.startSec), Easing.out(Easing.cubic));
  const boundary = p(local, frameAt(95.02 - beat.startSec), frameAt(96.4 - beat.startSec), Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Label>招股书职务与控制权披露 · 纯纯AI编辑结构图</Label>
      <div style={{ position: "absolute", left: 112, top: 142, color: INK, fontFamily: FONT, fontSize: 66, fontWeight: 850 }}>王兴兴的公开岗位结构</div>
      <div style={{ position: "absolute", left: 116, top: 232, color: MUTED, fontFamily: FONT, fontSize: 30, fontWeight: 570 }}>不使用人像，不把职务披露写成人物传奇。</div>
      <div data-shared-object="wang-node" style={{ position: "absolute", left: 753, top: 402, width: 414, height: 176, background: "#161d1a", color: "#ffffff", opacity: name, transform: `scale(${.94 + name * .06})`, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", boxShadow: "0 28px 60px rgba(17,23,19,.2)", fontFamily: FONT }}><span style={{ fontSize: 51, fontWeight: 860 }}>王兴兴</span><span style={{ marginTop: 10, color: "#d2d8cf", fontSize: 24, fontWeight: 650 }}>公开披露的核心岗位</span></div>
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
        {[{ x: 319, y: 705, color: CORAL, delay: 32 }, { x: 795, y: 762, color: TEAL, delay: 58 }, { x: 1302, y: 705, color: GOLD, delay: 84 }].map((target) => {
          const draw = p(local, target.delay, target.delay + 26, Easing.inOut(Easing.cubic));
          const cx = 960; const cy = 578;
          return <path key={target.x} d={`M ${cx} ${cy} C ${cx} ${cy + 105}, ${target.x + 160} ${target.y - 80}, ${target.x + 160} ${target.y - 30}`} fill="none" stroke={target.color} strokeWidth="9" strokeLinecap="round" strokeDasharray="500" strokeDashoffset={500 * (1 - draw)} />;
        })}
      </svg>
      <RoleNode x={158} y={716} title="技术" detail="首席技术官 · 核心技术人员" color={CORAL} local={local} delay={32} />
      <RoleNode x={795} y={773} title="经营" detail="董事长 · 总经理" color={TEAL} local={local} delay={58} />
      <RoleNode x={1302} y={716} title="控制权" detail="控股股东 · 实际控制人" color={GOLD} local={local} delay={84} />
      <div style={{ position: "absolute", left: 112, bottom: 92, color: "#6d736d", fontFamily: FONT, fontSize: 24, fontWeight: 600, opacity: detail }}>官网历史页补充提到 XDog；本图只解释招股书可核验的组织结构。</div>
      <div style={{ position: "absolute", right: 112, bottom: 92, color: "#7c2015", background: "#f3d2cb", padding: "11px 14px 13px", fontFamily: FONT, fontSize: 24, fontWeight: 800, opacity: boundary }}>组织结构描述，不是人物传奇</div>
    </AbsoluteFill>
  );
};

type Route = { name: string; route: string; color: string; x: number; source: string };
const DOMESTIC: Route[] = [
  { name: "优必选", route: "人形 · 服务 · 自动化", color: "#6a63d8", x: 208, source: "官网公开定位" },
  { name: "云深处", route: "四足 · 巡检", color: TEAL, x: 613, source: "官网公开定位" },
  { name: "越疆", route: "协作 · Atom 人形", color: GOLD, x: 1018, source: "官网公开定位" },
  { name: "宇树", route: "四足 · 人形 · 组件", color: CORAL, x: 1423, source: "招股书 + 官网" }
];
const GLOBAL: Route[] = [
  { name: "Tesla", route: "Optimus", color: "#d84b3d", x: 208, source: "公开产品叙事" },
  { name: "Boston Dynamics", route: "Atlas · 工业自动化", color: "#2c72a6", x: 682, source: "官方 Atlas 页面" },
  { name: "Figure", route: "通用人形 · 日常环境", color: "#5a8a59", x: 1220, source: "官网公开叙事" }
];

const RouteScene: React.FC<{ global?: boolean }> = ({ global = false }) => {
  const frame = useCurrentFrame();
  const beat = global ? BEATS[7] : BEATS[6];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const routes = global ? GLOBAL : DOMESTIC;
  const scan = p(local, 0, 24, Easing.out(Easing.cubic));
  const boundary = global ? p(local, frameAt(125.74 - beat.startSec), frameAt(127.1 - beat.startSec), Easing.out(Easing.cubic)) : 0;
  const timelineTitle = global ? "海外路线，先把归属分清" : "国内路线，先看产品与场景";
  return (
    <AbsoluteFill style={{ background: global ? "#101827" : PAPER, overflow: "hidden" }}>
      <Label dark={global}>{global ? "Tesla / Boston Dynamics / Figure 官方公开定位 · 编辑路线图" : "优必选 / 云深处 / 越疆 / 宇树官网公开定位 · 编辑路线图"}</Label>
      <div style={{ position: "absolute", left: 112, top: 146, color: global ? "#f7f9fb" : INK, fontFamily: FONT, fontSize: 66, fontWeight: 850 }}>{timelineTitle}</div>
      <div style={{ position: "absolute", left: 116, top: 236, color: global ? "#b9c4d0" : MUTED, fontFamily: FONT, fontSize: 30, fontWeight: 570 }}>同一坐标只说明公开产品或场景路线，不代表能力、收入或投资排名。</div>
      <div data-shared-object="route-axis" style={{ position: "absolute", left: 166, right: 166, top: 461, height: 8, background: global ? "rgba(255,255,255,.36)" : "rgba(17,23,19,.28)", transform: `scaleX(${scan})`, transformOrigin: "left center" }} />
      {routes.map((route, index) => {
        const appear = p(local, 22 + index * 22, 42 + index * 22, Easing.out(Easing.cubic));
        const pulse = spring({ fps: FPS, frame: Math.max(0, local - (32 + index * 22)), config: { damping: 17, stiffness: 160, mass: .72 } });
        return <div key={route.name} style={{ position: "absolute", left: route.x, top: 448, width: global && route.name === "Boston Dynamics" ? 410 : 310, opacity: appear, transform: `translateY(${(1 - appear) * 24}px)` }}>
          <div style={{ width: 26, height: 26, borderRadius: 13, background: route.color, transform: `scale(${.82 + pulse * .18})`, boxShadow: `0 0 0 10px ${route.color}26` }} />
          <div style={{ marginTop: 38, color: global ? "#ffffff" : INK, fontFamily: FONT, fontSize: 38, fontWeight: 850, whiteSpace: "nowrap" }}>{route.name}</div>
          <div style={{ marginTop: 10, color: route.color, fontFamily: FONT, fontSize: 27, fontWeight: 760, whiteSpace: "nowrap" }}>{route.route}</div>
          <div style={{ marginTop: 13, color: global ? "#b9c4d0" : MUTED, fontFamily: FONT, fontSize: 21, fontWeight: 590 }}>{route.source}</div>
        </div>;
      })}
      {global && <div style={{ position: "absolute", left: 750, top: 774, opacity: boundary, transform: `translateY(${(1 - boundary) * 12}px)`, color: "#111713", background: LIME, padding: "14px 20px 16px", fontFamily: FONT, fontSize: 31, fontWeight: 840, whiteSpace: "nowrap" }}>路线可并排，披露口径不足以排名</div>}
      {global && <div style={{ position: "absolute", left: 677, top: 366, opacity: p(local, frameAt(117.14 - beat.startSec), frameAt(118 - beat.startSec), Easing.out(Easing.cubic)), color: "#ffffff", background: "rgba(44,114,166,.88)", padding: "10px 15px 12px", fontFamily: FONT, fontSize: 23, fontWeight: 800, whiteSpace: "nowrap" }}>Atlas 属于 Boston Dynamics</div>}
      {!global && <div style={{ position: "absolute", left: 112, bottom: 126, color: "#6d736d", fontFamily: FONT, fontSize: 24, fontWeight: 610 }}>所有节点均为编辑路线图；每家公司只保留一个可核验的公开定位。</div>}
    </AbsoluteFill>
  );
};

const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[8];
  if (!inBeat(frame, beat)) return null;
  const local = localAt(frame, beat);
  const fold = p(local, 0, 30, Easing.inOut(Easing.cubic));
  const items = [
    { title: "签收验收", detail: "交付是否完成收入确认", color: CORAL, delay: 25 },
    { title: "复购", detail: "客户是否持续购买", color: TEAL, delay: 50 },
    { title: "成本", detail: "单价与成本如何变化", color: GOLD, delay: 75 },
    { title: "稳定任务能力", detail: "可否长期完成目标任务", color: "#5d70b7", delay: 100 }
  ];
  const close = p(local, frameAt(138.82 - beat.startSec), frameAt(140 - beat.startSec), Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
      <Label>基于公开披露口径的编辑观察清单</Label>
      <div style={{ position: "absolute", left: 112, top: 148, color: INK, fontFamily: FONT, fontSize: 66, fontWeight: 850 }}>宇树是什么公司？</div>
      <div style={{ position: "absolute", left: 116, top: 238, color: MUTED, fontFamily: FONT, fontSize: 31, fontWeight: 570 }}>先看四足、人形和组件；再看这些经营问题有没有答案。</div>
      <div data-shared-object="route-axis" style={{ position: "absolute", left: 154, right: 154, top: 410, height: 10, background: "linear-gradient(90deg, #5d70b7, #5d70b7 24%, transparent 24% 100%)", transform: `scaleX(${1 - fold})`, transformOrigin: "left center", opacity: .8 }} />
      <div data-shared-object="issuer-line" style={{ position: "absolute", left: 154, top: 410, width: 1612, height: 10, background: LIME, transform: `scaleX(${fold})`, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", left: 112, right: 112, top: 510, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
        {items.map((item) => {
          const enter = p(local, item.delay, item.delay + 20, Easing.out(Easing.cubic));
          return <div key={item.title} style={{ minHeight: 230, borderTop: `8px solid ${item.color}`, background: "#fbfaf6", borderLeft: "1px solid rgba(17,23,19,.12)", borderRight: "1px solid rgba(17,23,19,.12)", borderBottom: "1px solid rgba(17,23,19,.12)", padding: "26px 28px", opacity: enter, transform: `translateY(${(1 - enter) * 22}px)`, boxShadow: "0 18px 38px rgba(17,23,19,.08)" }}><div style={{ color: INK, fontFamily: FONT, fontSize: 39, fontWeight: 850, whiteSpace: "nowrap" }}>{item.title}</div><div style={{ marginTop: 18, color: MUTED, fontFamily: FONT, fontSize: 25, lineHeight: 1.38, fontWeight: 580 }}>{item.detail}</div></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: 112, bottom: 168, color: "#39403b", fontFamily: FONT, fontSize: 34, fontWeight: 780, opacity: close }}>不要用一段动作或发行热度，替代这些问题。</div>
    </AbsoluteFill>
  );
};

const HandoffLines: React.FC = () => {
  const frame = useCurrentFrame();
  const boundaries = BEATS.slice(1).map((beat) => startFrame(beat));
  const boundary = boundaries.find((point) => frame >= point && frame < point + 12);
  if (boundary == null) return null;
  const local = frame - boundary;
  const reveal = p(local, 0, 10, Easing.inOut(Easing.cubic));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 10, zIndex: 72, background: LIME, transform: `scaleX(${reveal})`, transformOrigin: "left center", boxShadow: "0 4px 22px rgba(184,239,49,.48)" }} />;
};

export const UnitreeIssuerFullFilm: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <CoverScene />
    <FilingScene />
    <ProductMapScene />
    <RevenueScene />
    <DeliveryScene />
    <FounderScene />
    <RouteScene />
    <RouteScene global />
    <CloseScene />
    <HandoffLines />
    <CaptionLayer />
  </AbsoluteFill>
);
