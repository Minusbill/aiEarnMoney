import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Freeze,
  Img,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/pilot-product/timeline-v30.json";
import { formatCaptionForDisplay } from "./caption-display";

export const FPS = Number(timelineSource.fps);
export const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
export const NAVY = "#07111f";
export const INK = "#111713";
export const LIME = "#b8ef31";
export const CORAL = "#ef4b31";
export const VIOLET = "#a791ff";
export const CYAN = "#31c2dd";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption?: string;
  captionTheme?: "light" | "dark";
  captionBottom?: number;
};

export const BEATS = timelineSource.beats as Beat[];
export const at = (second: number) => Math.round(second * FPS);
export const startFrame = (beat: Beat) => at(beat.startSec);
const endFrame = (beat: Beat) => at(beat.endSec);
export const inBeat = (frame: number, beat: Beat) => frame >= startFrame(beat) && frame < endFrame(beat);
export const progress = (frame: number, from: number, to: number, easing = Easing.out(Easing.cubic)) => (
  interpolate(frame, [from, to], [0, 1], { ...clamp, easing })
);

export const SourcePill: React.FC<{ children: React.ReactNode; dark?: boolean; side?: "left" | "right" }> = ({ children, dark = true, side = "right" }) => (
  <div
    style={{
      position: "absolute",
      left: side === "left" ? 54 : undefined,
      right: side === "right" ? 54 : undefined,
      top: 42,
      zIndex: 30,
      padding: "10px 15px 11px",
      color: dark ? "#f6f9fb" : INK,
      background: dark ? "rgba(4,10,18,.88)" : "rgba(250,249,244,.96)",
      border: dark ? "1px solid rgba(255,255,255,.22)" : "1px solid rgba(17,23,19,.18)",
      boxShadow: "0 13px 30px rgba(0,0,0,.24)",
      borderRadius: 7,
      fontFamily: FONT,
      fontSize: 21,
      fontWeight: 720,
      letterSpacing: 0,
      whiteSpace: "nowrap"
    }}
  >
    {children}
  </div>
);

export const AxisLabel: React.FC<{ index: string; title: string; color: string; visible: number; text?: string }> = ({ index, title, color, visible, text }) => (
  <div
    style={{
      position: "absolute",
      left: 58,
      top: 48,
      zIndex: 25,
      display: "flex",
      alignItems: "baseline",
      gap: 18,
      padding: "13px 58px 15px 18px",
      color: "#f8fbfd",
      background: "linear-gradient(90deg, rgba(3,9,16,.91), rgba(3,9,16,.66) 72%, rgba(3,9,16,0))",
      fontFamily: FONT,
      opacity: visible,
      transform: `translateY(${(1 - visible) * -16}px)`,
      letterSpacing: 0
    }}
  >
    <span style={{ color, fontSize: 22, fontWeight: 900 }}>产品 {index}</span>
    <span style={{ fontSize: 51, fontWeight: 900, lineHeight: 1 }}>{title}</span>
    {text ? <span style={{ color: "#d9e3ec", fontSize: 23, fontWeight: 720 }}>{text}</span> : null}
  </div>
);

export const FrozenVideo: React.FC<{
  source: string;
  from: number;
  sourceStart: number;
  activeFrames: number;
  style?: React.CSSProperties;
}> = ({ source, from, sourceStart, activeFrames, style }) => (
  <AbsoluteFill style={{ overflow: "hidden", ...style }}>
    <Sequence from={from} durationInFrames={activeFrames}>
      <Video startFrom={sourceStart} src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Sequence>
    <Sequence from={from + activeFrames}>
      <Freeze frame={sourceStart + activeFrames - 1}>
        <Video src={staticFile(source)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Freeze>
    </Sequence>
  </AbsoluteFill>
);

const StablePageVideo: React.FC<{
  source: string;
  revealAt: number;
  activeFrames: number;
  settleFrames?: number;
  style?: React.CSSProperties;
}> = ({ source, revealAt, activeFrames, settleFrames = 8, style }) => {
  const frame = useCurrentFrame();
  const local = Math.max(0, frame - revealAt);
  const visible = progress(local, 0, settleFrames, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity: visible, ...style }}>
      <FrozenVideo source={source} from={revealAt} sourceStart={0} activeFrames={activeFrames} />
    </AbsoluteFill>
  );
};

const PublicPageScene: React.FC<{
  beat: Beat;
  index: string;
  title: string;
  accent: string;
  still: string;
  video: string;
  videoDelay: number;
  sourceStart: number;
  activeFrames: number;
  sourceLabel: string;
  interstitial?: boolean;
  entrySettleFrames?: number;
  videoSettleFrames?: number;
  factLabel?: React.ReactNode;
}> = ({ beat, index, title, accent, still, video, videoDelay, sourceStart, activeFrames, sourceLabel, interstitial = false, entrySettleFrames = 0, videoSettleFrames = 8, factLabel }) => {
  const frame = useCurrentFrame();
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  // The named product is visible on the first frame; only the explanatory chrome enters.
  const pageIn = 1;
  const chrome = progress(local, 12, 24, Easing.out(Easing.cubic));
  const sourceAt = startFrame(beat) + videoDelay;
  const entryReveal = entrySettleFrames > 0 ? progress(local, entrySettleFrames, entrySettleFrames + 12, Easing.out(Easing.cubic)) : 1;
  const bridge = interstitial ? progress(local, videoDelay - 10, videoDelay, Easing.inOut(Easing.cubic)) : 0;
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Img
        src={staticFile(still)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: pageIn * entryReveal }}
      />
      {entrySettleFrames > 0 ? <div style={{ position: "absolute", inset: 0, zIndex: 1, background: NAVY, opacity: 1 - entryReveal }} /> : null}
      {interstitial ? (
        <div style={{ position: "absolute", inset: 0, background: NAVY, opacity: bridge, zIndex: 6 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 10, background: accent, boxShadow: `0 0 34px ${accent}`, transform: `scaleX(${bridge})`, transformOrigin: "left center" }} />
        </div>
      ) : null}
      <StablePageVideo source={video} revealAt={sourceAt} activeFrames={activeFrames} settleFrames={videoSettleFrames} style={{ zIndex: interstitial ? 7 : 2 }} />
      <div style={{ position: "absolute", inset: 0, zIndex: 10, background: "linear-gradient(180deg, rgba(3,8,14,.42) 0%, rgba(3,8,14,0) 31%, rgba(3,8,14,.48) 100%)" }} />
      <AxisLabel index={index} title={title} color={accent} visible={chrome} text="官网公开页面" />
      <div style={{ position: "absolute", left: 58, right: 58, bottom: 150, height: 5, background: accent, zIndex: 18, opacity: chrome, transform: `scaleX(${chrome})`, transformOrigin: "left center" }} />
      <div style={{ position: "absolute", right: 58, top: 138, zIndex: 22, color: "#eaf0f5", fontFamily: FONT, fontSize: 20, fontWeight: 700, opacity: chrome, letterSpacing: 0, textShadow: "0 2px 12px rgba(0,0,0,.88)" }}>{sourceLabel}</div>
      {factLabel ? <div style={{ position: "absolute", right: 66, bottom: 174, zIndex: 23 }}>{factLabel}</div> : null}
    </AbsoluteFill>
  );
};

const DocumentSlice: React.FC<{ source: string; scale: number; top: number; left?: number; width: number; height: number }> = ({ source, scale, top, left = 0, width, height }) => (
  <div style={{ position: "absolute", left, top: 0, width, height, overflow: "hidden", background: "#fbfaf6" }}>
    <Img src={staticFile(source)} style={{ position: "absolute", left: 0, top, width: 1323 * scale, height: 1872 * scale, maxWidth: "none" }} />
  </div>
);

const EvidenceTag: React.FC<{ title: string; detail: string; color: string; visible: number }> = ({ title, detail, color, visible }) => (
  <div style={{ padding: "14px 18px 16px", minWidth: 330, color: "#f8fbfd", background: "rgba(5,10,17,.92)", border: `1px solid ${color}`, boxShadow: "0 14px 34px rgba(0,0,0,.30)", opacity: visible, transform: `translateY(${(1 - visible) * 18}px)`, fontFamily: FONT, letterSpacing: 0 }}>
    <div style={{ color, fontSize: 20, fontWeight: 860 }}>{title}</div>
    <div style={{ marginTop: 5, fontSize: 30, fontWeight: 860, whiteSpace: "nowrap" }}>{detail}</div>
  </div>
);

const MetricCard: React.FC<{ kicker: string; value: string; source: string; accent: string; visible: number; document: React.ReactNode }> = ({ kicker, value, source, accent, visible, document }) => (
  <div style={{ position: "relative", height: 196, padding: "20px 24px", overflow: "hidden", color: INK, background: "#fbfaf6", border: `2px solid ${accent}`, boxShadow: "0 18px 40px rgba(0,0,0,.15)", opacity: visible, transform: `translateY(${(1 - visible) * 18}px)` }}>
    <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 290, opacity: 0.37 }}>{document}</div>
    <div style={{ position: "relative", zIndex: 2, color: "#59645f", fontFamily: FONT, fontSize: 20, fontWeight: 760 }}>{kicker}</div>
    <div style={{ position: "relative", zIndex: 2, marginTop: 5, color: INK, fontFamily: FONT, fontSize: 54, fontWeight: 900, lineHeight: 1, whiteSpace: "nowrap", letterSpacing: 0 }}>{value}</div>
    <div style={{ position: "relative", zIndex: 2, marginTop: 13, color: "#59645f", fontFamily: FONT, fontSize: 19, fontWeight: 680, whiteSpace: "nowrap" }}>{source}</div>
  </div>
);

const G1EvidenceBoard: React.FC = () => {
  const frame = useCurrentFrame();
  // G1 pricing and dimensions are separate narration beats on one evidence board.
  const beat = { ...BEATS[1], endSec: BEATS[3].endSec };
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const rail = progress(local, 0, 10, Easing.inOut(Easing.cubic));
  const board = progress(local, 9, 24, Easing.out(Easing.cubic));
  const price = progress(frame, at(BEATS[2].startSec) + 4, at(BEATS[2].startSec) + 18, Easing.out(Easing.cubic));
  const dimensions = progress(frame, at(BEATS[3].startSec) + 4, at(BEATS[3].startSec) + 18, Easing.out(Easing.cubic));
  const firstDocument = frame < at(BEATS[3].startSec);
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(110deg, #07111f 0%, #12263a 100%)" }} />
      <Img src={staticFile("unitree-product-v30/g1-page.png")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.72 }} />
      <div style={{ position: "absolute", inset: 0, background: "rgba(7,17,31,.48)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 11, background: LIME, transform: `scaleX(${rail})`, transformOrigin: "left center", boxShadow: "0 0 36px rgba(184,239,49,.55)" }} />
      <div style={{ position: "absolute", left: 58, top: 48, opacity: board, color: "#eff4f7", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: LIME, fontSize: 22, fontWeight: 900 }}>产品 01 / 来源拆分</div>
        <div style={{ marginTop: 9, fontSize: 58, fontWeight: 900, lineHeight: 1 }}>G1：中型人形</div>
        <div style={{ marginTop: 10, color: "#b5c3cf", fontSize: 23, fontWeight: 700 }}>官网展示产品；人民币价格与参数回到招股书原文。</div>
      </div>
      <div style={{ position: "absolute", left: 58, top: 236, width: 688, height: 638, overflow: "hidden", border: "1px solid rgba(255,255,255,.22)", background: "#101c2c", boxShadow: "0 24px 52px rgba(0,0,0,.28)", opacity: board }}>
        <Img src={staticFile("unitree-product-v30/g1-page.png")} style={{ width: 1135, height: 638, maxWidth: "none", objectFit: "cover", objectPosition: "left center" }} />
        <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, padding: "10px 12px", color: "#eef4fa", background: "rgba(4,9,15,.82)", fontFamily: FONT, fontSize: 20, fontWeight: 720 }}>事实对象：Unitree G1 官网公开产品页</div>
      </div>
      <div style={{ position: "absolute", left: 790, right: 58, top: 238, display: "grid", gap: 20, opacity: board }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", color: "#f3f6f8", fontFamily: FONT }}>
          <span style={{ fontSize: 31, fontWeight: 850 }}>网页美元价不换算</span>
          <span style={{ color: "#aebfcb", fontSize: 20, fontWeight: 720 }}>人民币口径：招股书</span>
        </div>
        <MetricCard
          kicker="G1 基础版起售价"
          value="8.5 万元"
          source="招股书第 136 页 · 公司披露"
          accent={VIOLET}
          visible={price}
          document={<DocumentSlice source="unitree-product-v30/g1-go2-price-context.png" scale={0.78} top={-850} width={290} height={196} />}
        />
        <MetricCard
          kicker="G1 产品参数"
          value="约 1.32 米 · 约 35 公斤"
          source="招股书第 101 页 · 参数随配置而异"
          accent={LIME}
          visible={dimensions}
          document={<DocumentSlice source="unitree-product-v30/g1-parameters.png" scale={0.56} top={-230} width={290} height={196} />}
        />
      </div>
      <SourcePill side="right">真实产品：unitree.com/g1 · 参数：招股书 p101 / p136</SourcePill>
    </AbsoluteFill>
  );
};

export const G1Scene: React.FC = () => (
  <>
    <PublicPageScene
      beat={BEATS[0]}
      index="01"
      title="G1"
      accent={LIME}
      still="unitree-product-v30/g1-page.png"
      video="unitree-product-v30/g1-page-scroll-safe-v32.mp4"
      videoDelay={36}
      sourceStart={0}
      activeFrames={54}
      sourceLabel="官网公开页面录制 · unitree.com/g1"
    />
    <G1EvidenceBoard />
  </>
);

export const Go2Scene: React.FC = () => {
  const factVisibleFrame = at(BEATS[5].startSec);
  return (
    <PublicPageScene
      beat={{ ...BEATS[4], endSec: BEATS[5].endSec }}
      index="02"
      title="Go2"
      accent={CORAL}
      still="unitree-product-v30/go2-page.png"
      video="unitree-product-v30/go2-page-scroll-safe-v32.mp4"
      videoDelay={42}
      sourceStart={0}
      activeFrames={16}
      sourceLabel="官网公开页面录制 · unitree.com/go2"
      entrySettleFrames={6}
      factLabel={<Go2PriceLabel from={factVisibleFrame} />}
    />
  );
};

const Go2PriceLabel: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const visible = progress(frame, from + 4, from + 17, Easing.out(Easing.cubic));
  return <EvidenceTag title="人民币价格来源" detail="Go2 Air：万元以内" color={CORAL} visible={visible} />;
};

const B2PayloadLabel: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame();
  const visible = progress(frame, from + 4, from + 17, Easing.out(Easing.cubic));
  return <EvidenceTag title="招股书 B2 行" detail="持续行走负载 ＞40kg" color={CYAN} visible={visible} />;
};

const B2Scene: React.FC = () => (
  <PublicPageScene
    beat={{ ...BEATS[6], endSec: BEATS[7].endSec }}
    index="03"
    title="B2"
    accent={CYAN}
    still="unitree-product-v30/b2-page.png"
    video="unitree-product-v30/b2-page-scroll-safe-v32.mp4"
    videoDelay={50}
    sourceStart={0}
    activeFrames={36}
    sourceLabel="官网公开页面录制 · 进入 B2 视频区"
    interstitial
    entrySettleFrames={10}
    factLabel={<B2PayloadLabel from={at(BEATS[7].startSec)} />}
  />
);

export const B2PrimaryRecordScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[8];
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  // A dark evidence desk is retained through the entire handoff. The primary
  // record opens inside it, so neither a blank paper background nor a white
  // full-page state can flash before the evidence is readable.
  const exitCover = progress(local, 0, 12, Easing.inOut(Easing.cubic));
  const recordReveal = progress(local, 14, 28, Easing.out(Easing.cubic));
  const deskSettle = progress(local, 20, 32, Easing.out(Easing.cubic));
  const full = recordReveal;
  const focus = progress(local, 22, 42, Easing.inOut(Easing.cubic));
  // One physical PDF image moves from full context to the B2 row. Keeping a
  // single source surface avoids a crossfade between two readable document states.
  const sourceWidth = interpolate(focus, [0, 1], [526, 1600]);
  const sourceLeft = interpolate(focus, [0, 1], [16, -60]);
  const sourceTop = interpolate(focus, [0, 1], [-2, -1490]);
  const reticle = spring({ fps: FPS, frame: Math.max(0, local - 46), config: { damping: 18, stiffness: 140, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <Freeze frame={35}>
        <Video src={staticFile("unitree-product-v30/b2-page-scroll-safe-v32.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </Freeze>
      <div style={{ position: "absolute", inset: 0, background: "rgba(3,8,14,.56)" }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(112deg, #07111f 0%, #102c3e 100%)",
          clipPath: `inset(0 ${(1 - exitCover) * 100}% 0 0)`
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${exitCover * 100}%`,
          width: 12,
          marginLeft: -6,
          background: CYAN,
          opacity: 1 - exitCover,
          boxShadow: "0 0 34px rgba(49,194,221,.74)"
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(118deg, rgba(10,25,39,.98) 0%, rgba(16,48,61,.98) 100%)",
          opacity: deskSettle,
          clipPath: `inset(0 ${(1 - exitCover) * 100}% 0 0)`
        }}
      />
      <div style={{ position: "absolute", left: 86, top: 95, color: "#f5f8fa", fontFamily: FONT, opacity: deskSettle, letterSpacing: 0 }}>
        <div style={{ color: CYAN, fontSize: 22, fontWeight: 900 }}>原始披露页 / 先看完整上下文</div>
        <div style={{ marginTop: 10, fontSize: 58, fontWeight: 900, lineHeight: 1 }}>B2 的参数在这一行</div>
      </div>
      <div style={{ position: "absolute", left: 222, right: 222, top: 250, height: 620, overflow: "hidden", background: "#fbfaf6", boxShadow: "0 28px 70px rgba(0,0,0,.42)", border: "1px solid rgba(255,255,255,.28)", opacity: full, clipPath: `inset(0 ${(1 - recordReveal) * 100}% 0 0)` }}>
        <Img src={staticFile("unitree-product-v30/b2-parameters.png")} style={{ position: "absolute", width: sourceWidth, height: "auto", maxWidth: "none", top: sourceTop, left: sourceLeft }} />
        <div style={{ position: "absolute", left: 158, top: 90, width: 1148, height: 338, border: `7px solid rgba(49,194,221,${reticle})`, boxShadow: `0 0 0 14px rgba(49,194,221,${0.11 * reticle}), 0 0 56px rgba(49,194,221,${0.34 * reticle})`, pointerEvents: "none" }} />
      </div>
      <div style={{ position: "absolute", right: 110, top: 270, zIndex: 12, padding: "18px 21px 20px", color: INK, background: "rgba(251,250,246,.96)", border: "2px solid #31c2dd", boxShadow: "0 16px 36px rgba(0,0,0,.15)", opacity: focus, fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: "#247a88", fontSize: 21, fontWeight: 900 }}>只框 B2 行</div>
        <div style={{ marginTop: 7, fontSize: 44, fontWeight: 900, lineHeight: 1 }}>＞40kg · IP68</div>
        <div style={{ marginTop: 10, color: "#59645f", fontSize: 19, fontWeight: 700 }}>B2-W 的 IP67 不进入本镜</div>
      </div>
      <div style={{ opacity: deskSettle }}>
        <SourcePill>宇树招股意向书 p103 · B2 参数表</SourcePill>
      </div>
    </AbsoluteFill>
  );
};

const PageCard: React.FC<{ model: string; detail: string; image: string; color: string; visible: number }> = ({ model, detail, image, color, visible }) => (
  <div style={{ width: 310, height: 180, overflow: "hidden", background: "#0a1420", border: `2px solid ${color}`, boxShadow: "0 18px 38px rgba(0,0,0,.25)", opacity: visible, transform: `translateY(${(1 - visible) * 24}px)` }}>
    <div style={{ height: 112, overflow: "hidden", background: "#0b1420" }}>
      <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: model === "Go2" ? "right center" : "center center" }} />
    </div>
    <div style={{ padding: "10px 13px", color: "#f4f7f9", fontFamily: FONT, letterSpacing: 0 }}>
      <span style={{ color, fontSize: 27, fontWeight: 900 }}>{model}</span>
      <span style={{ marginLeft: 10, color: "#c4d0da", fontSize: 18, fontWeight: 700 }}>{detail}</span>
    </div>
  </div>
);

export const BoundaryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = { ...BEATS[9], endSec: BEATS[11].endSec };
  if (!inBeat(frame, beat)) return null;
  const local = frame - startFrame(beat);
  const carry = progress(local, 0, 11, Easing.inOut(Easing.cubic));
  const sourceLine = progress(local, 12, 29, Easing.inOut(Easing.cubic));
  const positioning = progress(frame, at(BEATS[10].startSec) + 3, at(BEATS[10].startSec) + 16, Easing.out(Easing.cubic));
  const validation = progress(frame, at(BEATS[11].startSec) + 3, at(BEATS[11].startSec) + 18, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(118deg, #07111f 0%, #10283d 100%)" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${carry * 100}%`, width: 10, marginLeft: -5, background: CYAN, opacity: 1 - carry, boxShadow: "0 0 32px rgba(49,194,221,.72)" }} />
      <div style={{ position: "absolute", left: 72, top: 92, color: "#f6f9fb", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ color: CYAN, fontSize: 22, fontWeight: 900 }}>参数能告诉我们什么</div>
        <div style={{ marginTop: 9, fontSize: 58, fontWeight: 900, lineHeight: 1 }}>先用来判断产品定位</div>
      </div>
      <div style={{ position: "absolute", left: 72, top: 278, width: 806, height: 276, overflow: "hidden", border: "1px solid rgba(255,255,255,.23)", boxShadow: "0 23px 54px rgba(0,0,0,.32)" }}>
        <Img src={staticFile("unitree-product-v30/b2-industry.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,8,13,.08), rgba(3,8,13,.60))" }} />
        <div style={{ position: "absolute", left: 20, bottom: 18, color: "#f5f8fb", fontFamily: FONT, fontSize: 20, fontWeight: 720 }}>真实产品：Unitree B2 官网公开图</div>
      </div>
      <div style={{ position: "absolute", left: 936, right: 74, top: 247, color: "#eff4f7", fontFamily: FONT, letterSpacing: 0 }}>
        <div style={{ fontSize: 38, fontWeight: 900 }}>公司披露的参数</div>
        <div style={{ marginTop: 17, color: "#c6d2da", fontSize: 26, fontWeight: 700, lineHeight: 1.45 }}>同一型号也会因配置和场景不同而变化。</div>
        <div style={{ marginTop: 40, width: 760, height: 8, background: CYAN, transform: `scaleX(${sourceLine})`, transformOrigin: "left center", boxShadow: "0 0 30px rgba(49,194,221,.45)" }} />
        <div style={{ marginTop: 34, padding: "18px 20px 20px", color: INK, background: "#f8f6ef", borderLeft: `7px solid ${CYAN}`, opacity: positioning, transform: `translateX(${(1 - positioning) * 26}px)` }}>
          <div style={{ fontSize: 22, fontWeight: 900 }}>可以先回答</div>
          <div style={{ marginTop: 6, fontSize: 37, fontWeight: 900, lineHeight: 1.12 }}>它更像面向哪类任务的产品。</div>
        </div>
        <div style={{ marginTop: 17, padding: "18px 20px 20px", color: "#f3f7f9", background: "rgba(5,11,18,.88)", borderLeft: `7px solid ${CORAL}`, opacity: validation, transform: `translateX(${(1 - validation) * 26}px)` }}>
          <div style={{ color: "#ff927e", fontSize: 22, fontWeight: 900 }}>还不能替代</div>
          <div style={{ marginTop: 6, fontSize: 33, fontWeight: 900, lineHeight: 1.14 }}>第三方测试和客户运行记录。</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 72, right: 72, bottom: 200, zIndex: 12, display: "flex", gap: 24, justifyContent: "center", opacity: validation }}>
        <PageCard model="G1" detail="人形" image="unitree-product-v30/g1-page.png" color={LIME} visible={validation} />
        <PageCard model="Go2" detail="消费 / 科研" image="unitree-product-v30/go2-page.png" color={CORAL} visible={validation} />
        <PageCard model="B2" detail="行业级" image="unitree-product-v30/b2-page.png" color={CYAN} visible={validation} />
      </div>
      <SourcePill>参数：招股书 p101 / p103 / p136 · 产品：Unitree 官网公开页</SourcePill>
    </AbsoluteFill>
  );
};

export const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS.find((item) => inBeat(frame, item) && item.caption);
  if (!beat?.caption) return null;
  const enter = progress(frame, startFrame(beat) + 3, startFrame(beat) + 13, Easing.out(Easing.cubic));
  const leave = progress(frame, endFrame(beat) - 5, endFrame(beat), Easing.in(Easing.quad));
  const light = beat.captionTheme === "light";
  const long = beat.caption.length > 21;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: beat.captionBottom ?? 52, zIndex: 80, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 13}px)` }}>
      <div style={{ maxWidth: 1660, padding: "13px 25px 15px", color: light ? INK : "#ffffff", background: light ? "rgba(249,248,242,.98)" : "rgba(4,8,13,.92)", border: light ? "1px solid rgba(17,23,19,.18)" : "1px solid rgba(255,255,255,.22)", boxShadow: "0 14px 38px rgba(0,0,0,.30)", borderRadius: 8, fontFamily: FONT, fontSize: long ? 42 : 49, fontWeight: 790, lineHeight: 1.16, letterSpacing: 0, whiteSpace: "nowrap", wordBreak: "keep-all", overflowWrap: "normal", textAlign: "center" }}>
        {formatCaptionForDisplay(beat.caption)}
      </div>
    </div>
  );
};

export const UnitreeProductEvidencePilotV32: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Audio src={staticFile("unitree-product-v30/narration-v30.wav")} />
    <G1Scene />
    <Go2Scene />
    <B2Scene />
    <B2PrimaryRecordScene />
    <BoundaryScene />
    <CaptionLayer />
  </AbsoluteFill>
);
