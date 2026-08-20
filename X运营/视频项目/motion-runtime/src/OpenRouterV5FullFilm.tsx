import React from "react";
import { AbsoluteFill, Audio, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import timelineSource from "../../2026-08-11-OpenRouter-任务决策-v5/production-docs/timeline.json";

const FPS = Number(timelineSource.fps);
const WIDTH = Number(timelineSource.width);
const HEIGHT = Number(timelineSource.height);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f7f5ef";
const INK = "#171816";
const MUTED = "#66655e";
const PURPLE = "#742bff";
const LIME = "#c7f32d";
const ABOUT_SCREENSHOT = { width: 3840, height: 2160 };
const ABOUT_VIEWPORT = { width: 1120, height: 630 };

function aboutRect(source: { x: number; y: number; w: number; h: number }, padding = { x: 26, y: 24 }) {
  const scaleX = ABOUT_VIEWPORT.width / ABOUT_SCREENSHOT.width;
  const scaleY = ABOUT_VIEWPORT.height / ABOUT_SCREENSHOT.height;
  return {
    x: source.x * scaleX - padding.x,
    y: source.y * scaleY - padding.y,
    w: source.w * scaleX + padding.x * 2,
    h: source.h * scaleY + padding.y * 2
  };
}

type Beat = { id: string; startSec: number; endSec: number; caption: string; sourceStatus: string };
type Caption = { startSec: number; endSec: number; text: string };

const BEATS = timelineSource.beats as Beat[];
const CAPTIONS = timelineSource.captions as Caption[];
const at = (seconds: number) => Math.round(seconds * FPS);
const start = (beat: Beat) => at(beat.startSec);
const end = (beat: Beat) => Math.ceil(beat.endSec * FPS);
const active = (frame: number, beat: Beat) => frame >= start(beat) && frame < end(beat);

function p(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
}

function range(frame: number, fromSec: number, toSec: number, easing = Easing.inOut(Easing.cubic)) {
  return p(frame, at(fromSec), at(toSec), easing);
}

function after(frame: number, second: number, durationFrames = 14) {
  return p(frame, at(second), at(second) + durationFrames, Easing.out(Easing.cubic));
}

const Header: React.FC<{ section: string; label: string; dark?: boolean }> = ({ section, label, dark = false }) => (
  <>
    <div style={{ position: "absolute", left: 88, right: 88, top: 70, height: 2, background: dark ? "rgba(255,255,255,.32)" : "#20201e" }} />
    <div style={{ position: "absolute", left: 88, top: 96, display: "flex", alignItems: "center", gap: 18 }}>
      <span style={{ width: 30, height: 30, borderRadius: "50%", background: PURPLE }} />
      <span style={{ color: dark ? "#f7f6f0" : INK, fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>OPENROUTER</span>
    </div>
    <div style={{ position: "absolute", right: 92, top: 108, color: dark ? "#c5c8c1" : "#77766f", fontFamily: FONT, fontWeight: 600, fontSize: 28 }}>{section} · {label}</div>
  </>
);

const SourcePill: React.FC<{ text: string; dark?: boolean }> = ({ text, dark = false }) => (
  <div style={{ position: "absolute", left: 92, top: 158, color: dark ? "#e8e7e2" : "#4f4e48", background: dark ? "rgba(255,255,255,.1)" : "rgba(255,255,255,.92)", border: dark ? "1px solid rgba(255,255,255,.17)" : "1px solid rgba(23,24,22,.14)", borderRadius: 999, padding: "10px 18px", fontFamily: FONT, fontWeight: 640, fontSize: 24, whiteSpace: "nowrap" }}>{text}</div>
);

const CoverScene: React.FC = () => {
  const frame = useCurrentFrame();
  if (!active(frame, BEATS[0])) return null;
  return <AbsoluteFill><Img src={staticFile("openrouter-v5/cover-video-1920x1080.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
};

const ModelsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[1];
  if (!active(frame, beat)) return null;
  const local = frame - start(beat);
  const show = p(local, 2, 13, Easing.out(Easing.cubic));
  const scan = p(local, 20, 56, Easing.inOut(Easing.cubic));
  const x = interpolate(scan, [0, 1], [730, 1160]);
  return <AbsoluteFill style={{ overflow: "hidden", background: "#fbfbfc" }}>
    <Img src={staticFile("openrouter-v5/openrouter-models-2026-08-11.png")} style={{ width: "100%", height: "100%", objectFit: "cover", opacity: show }} />
    <div style={{ position: "absolute", left: x - 160, top: 220, width: 320, height: 510, border: `4px solid ${PURPLE}`, borderRadius: 18, boxShadow: "0 0 0 14px rgba(116,43,255,.13), 0 24px 54px rgba(44,16,102,.18)", opacity: show }} />
    <div style={{ position: "absolute", left: x - 44, top: 165, color: "#fff", background: PURPLE, borderRadius: 999, padding: "10px 17px", fontFamily: FONT, fontWeight: 760, fontSize: 27, whiteSpace: "nowrap", opacity: show }}>选择开始变多</div>
    <div style={{ position: "absolute", left: 48, top: 978, color: "#55555b", background: "rgba(255,255,255,.97)", border: "1px solid rgba(23,24,22,.16)", borderRadius: 8, padding: "8px 12px", fontFamily: FONT, fontSize: 22, fontWeight: 600 }}>OpenRouter Models 公开页面 · 采集于 2026.08.11</div>
  </AbsoluteFill>;
};

const routes = [
  { label: "模型选择", color: "#ee7b31", y: 458, controlY: 438 },
  { label: "接口适配", color: "#3d8bff", y: 570, controlY: 590 },
  { label: "账单管理", color: "#b46de9", y: 682, controlY: 662 },
  { label: "备用路线", color: "#1caa78", y: 794, controlY: 770 }
];

function relationPath(y: number, controlY: number, finishX: number, finishY: number) {
  return `M 438 ${y} C 760 ${y}, 910 ${controlY}, ${finishX} ${finishY}`;
}

const EntryScene: React.FC = () => {
  const frame = useCurrentFrame();
  const relation = BEATS[2];
  const entry = BEATS[3];
  if (!active(frame, relation) && !active(frame, entry)) return null;
  const local = frame - start(relation);
  const inEntry = active(frame, entry);
  const entryFrame = Math.max(0, frame - start(entry));
  const converge = inEntry ? p(entryFrame, 8, 42, Easing.inOut(Easing.cubic)) : 0;
  const hubX = interpolate(converge, [0, 1], [1534, 1086]);
  const hubY = 622;
  const outLine = p(entryFrame, 34, 68, Easing.out(Easing.cubic));
  const nodePop = spring({ fps: FPS, frame: Math.max(0, entryFrame - 22), config: { damping: 17, stiffness: 164, mass: 0.72 } });
  return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <Header section="编辑分析" label="调用关系" />
    <div style={{ position: "absolute", left: 118, top: 214, color: INK, fontFamily: FONT, fontWeight: 820, fontSize: 72, lineHeight: 1.16 }}>{inEntry ? "先把关系收进一层" : "复杂的是关系"}</div>
    <div style={{ position: "absolute", left: 122, top: 310, color: MUTED, fontFamily: FONT, fontWeight: 560, fontSize: 34 }}>{inEntry ? "一个入口，接住选择、适配、计费与备用。" : "模型变多时，周边的工作也会增加。"}</div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 394, height: 1, background: "rgba(23,24,22,.16)" }} />
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
      {routes.map((route, i) => {
        const draw = p(local, 18 + i * 26, 64 + i * 26, Easing.inOut(Easing.cubic));
        const finishX = interpolate(converge, [0, 1], [1514, hubX - 124]);
        const finishY = hubY + (i - 1.5) * (1 - converge) * 22;
        const d = relationPath(route.y, route.controlY, finishX, finishY);
        const dotX = interpolate(draw, [0, 1], [438, finishX]);
        const dotY = interpolate(draw, [0, 1], [route.y, finishY]);
        return <React.Fragment key={route.label}>
          <path d={d} fill="none" stroke={route.color} strokeWidth="10" strokeLinecap="round" strokeDasharray="1250" strokeDashoffset={1250 * (1 - draw)} />
          {draw > .05 && <circle cx={dotX} cy={dotY} r="12" fill={route.color} />}
        </React.Fragment>;
      })}
      {inEntry && <path d={`M ${hubX + 128} ${hubY} L ${interpolate(outLine, [0, 1], [hubX + 128, 1574])} ${hubY}`} fill="none" stroke={PURPLE} strokeWidth="12" strokeLinecap="round" />}
    </svg>
    {routes.map((route, i) => {
      const item = p(local, 18 + i * 26, 36 + i * 26, Easing.out(Easing.cubic));
      return <div key={route.label} style={{ position: "absolute", left: 122, top: route.y - 35, display: "flex", alignItems: "center", gap: 18, opacity: item, transform: `translateX(${(1 - item) * -18}px)` }}><span style={{ width: 34, height: 34, borderRadius: "50%", background: route.color }} /><span style={{ color: INK, fontFamily: FONT, fontWeight: 760, fontSize: 38 }}>{route.label}</span></div>;
    })}
    {!inEntry && <div style={{ position: "absolute", left: 1440, top: 514, width: 300, height: 218, borderRadius: 28, background: "#191918", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}><span style={{ color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 44 }}>你的产品</span><span style={{ marginTop: 16, color: "#c9c8c1", fontFamily: FONT, fontWeight: 560, fontSize: 26 }}>调用模型的地方</span></div>}
    {inEntry && <>
      <div style={{ position: "absolute", left: hubX - 128, top: hubY - 128, width: 256, height: 256, borderRadius: "50%", background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", transform: `scale(${.88 + nodePop * .12})`, boxShadow: "0 26px 65px rgba(116,43,255,.28)" }}><span style={{ color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 39, whiteSpace: "nowrap" }}>OpenRouter</span><span style={{ marginTop: 12, color: "rgba(255,255,255,.84)", fontFamily: FONT, fontWeight: 640, fontSize: 28 }}>统一入口</span></div>
      <div style={{ position: "absolute", left: 1554, top: 532, width: 250, height: 180, borderRadius: 26, background: "#191918", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: outLine }}><span style={{ color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 38 }}>你的产品</span><span style={{ marginTop: 13, color: "#c9c8c1", fontFamily: FONT, fontWeight: 560, fontSize: 24 }}>调用模型的地方</span></div>
      <div style={{ position: "absolute", left: hubX - 144, top: 446, color: PURPLE, background: "#eae1ff", borderRadius: 999, padding: "12px 24px", fontFamily: FONT, fontWeight: 760, fontSize: 28, opacity: nodePop, whiteSpace: "nowrap" }}>一个入口</div>
    </>}
    <div style={{ position: "absolute", left: 120, bottom: 188, color: "#85847d", fontFamily: FONT, fontWeight: 560, fontSize: 24 }}>图示仅解释关系，不代表官方系统架构</div>
  </AbsoluteFill>;
};

const UiScene: React.FC<{ beat: Beat; image: string; title: string; lead: string; source: string; items: Array<{ text: string; label?: string; x: number; y: number; w: number; h: number }> }> = ({ beat, image, title, lead, source, items }) => {
  const frame = useCurrentFrame();
  if (!active(frame, beat)) return null;
  const local = frame - start(beat);
  const enter = p(local, 0, 16, Easing.out(Easing.cubic));
  return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <Header section="官方公开页" label={beat.id.includes("about") ? "规模口径" : "公开计划"} />
    <SourcePill text={source} />
    <div style={{ position: "absolute", left: 110, top: 228, width: 540, color: INK, fontFamily: FONT, fontWeight: 820, fontSize: 66, lineHeight: 1.14 }}>{title}</div>
    <div style={{ position: "absolute", left: 114, top: 392, width: 475, color: MUTED, fontFamily: FONT, fontWeight: 560, fontSize: 31, lineHeight: 1.42 }}>{lead}</div>
    <div style={{ position: "absolute", left: 682, top: 228, width: 1120, height: 630, overflow: "hidden", borderRadius: 22, background: "#fff", border: "1px solid rgba(23,24,22,.13)", boxShadow: "0 30px 72px rgba(23,24,22,.16)", opacity: enter, transform: `translateX(${(1 - enter) * 32}px)` }}>
      <Img src={staticFile(image)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {items.map((item, i) => {
        const pricingCalloutStarts = [35.15, 36.35, 37.62];
        const aboutStart = item.text.includes("400+") ? 22.58 : 24.06;
        const reveal = after(frame, beat.id.includes("about") ? aboutStart : pricingCalloutStarts[i]);
        return <div key={item.text} style={{ position: "absolute", left: item.x, top: item.y, width: item.w, height: item.h, border: `4px solid ${PURPLE}`, borderRadius: 14, boxShadow: "0 0 0 12px rgba(116,43,255,.11)", opacity: reveal }}><div style={{ position: "absolute", left: 8, top: -41, color: "#fff", background: PURPLE, borderRadius: 999, padding: "6px 10px", fontFamily: FONT, fontSize: 19, fontWeight: 760, lineHeight: 1, whiteSpace: "nowrap" }}>{item.label || item.text}</div></div>;
      })}
    </div>
  </AbsoluteFill>;
};

const DecisionBoard: React.FC = () => {
  const frame = useCurrentFrame();
  const worth = BEATS[6];
  const limit = BEATS[7];
  if (!active(frame, worth) && !active(frame, limit)) return null;
  const onLimit = active(frame, limit);
  const local = frame - start(worth);
  const stage = onLimit ? 1 : 0;
  const worthItems = ["多个模型要切换", "不想分别维护费用", "故障时留备用规则"];
  const limitItems = ["只稳定使用一个厂商", "必须自己控路由", "数据政策要自建"];
  return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <Header section="编辑判断" label="何时用 / 何时不够" />
    <div style={{ position: "absolute", left: 118, top: 214, color: INK, fontFamily: FONT, fontWeight: 820, fontSize: 72 }}>{onLimit ? "入口不是必选项" : "什么时候值得评估"}</div>
    <div style={{ position: "absolute", left: 122, top: 310, color: MUTED, fontFamily: FONT, fontWeight: 560, fontSize: 34 }}>{onLimit ? "直接接入或自建，也可能更短。" : "当组织成本开始被多模型工作放大。"}</div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 394, height: 1, background: "rgba(23,24,22,.16)" }} />
    <div style={{ position: "absolute", left: 170, top: 475, width: 700, height: 280, borderRadius: 24, background: stage ? "#f4f2ec" : "#f0e7ff", border: stage ? "1px solid rgba(23,24,22,.12)" : "2px solid rgba(116,43,255,.5)", padding: "36px 42px", opacity: stage ? .65 : 1, transition: "none" }}>
      <div style={{ color: stage ? "#67665f" : PURPLE, fontFamily: FONT, fontWeight: 800, fontSize: 38 }}>统一入口值得评估</div>
      {worthItems.map((text, i) => { const reveal = after(frame, [49.62, 52.5, 54.1][i]); return <div key={text} style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", opacity: reveal }}><span style={{ width: 18, height: 18, borderRadius: "50%", background: PURPLE }} /><span style={{ color: INK, fontFamily: FONT, fontWeight: 650, fontSize: 30 }}>{text}</span></div>; })}
    </div>
    <div style={{ position: "absolute", left: 1050, top: 475, width: 700, height: 280, borderRadius: 24, background: stage ? "#fff2df" : "#f4f2ec", border: stage ? "2px solid rgba(238,123,49,.55)" : "1px solid rgba(23,24,22,.12)", padding: "36px 42px", opacity: stage ? 1 : .58 }}>
      <div style={{ color: stage ? "#d95c10" : "#67665f", fontFamily: FONT, fontWeight: 800, fontSize: 38 }}>直连或自建也可能更短</div>
      {limitItems.map((text, i) => { const reveal = after(frame, [61.1, 63.64, 65.06][i]); return <div key={text} style={{ marginTop: 20, display: "flex", gap: 16, alignItems: "center", opacity: reveal }}><span style={{ width: 18, height: 18, borderRadius: "50%", background: "#ee7b31" }} /><span style={{ color: INK, fontFamily: FONT, fontWeight: 650, fontSize: 30 }}>{text}</span></div>; })}
    </div>
    <div style={{ position: "absolute", left: 122, bottom: 214, color: "#77766f", fontFamily: FONT, fontSize: 26, fontWeight: 560 }}>这是对实际需求的编辑判断，不是 OpenRouter 的产品承诺。</div>
  </AbsoluteFill>;
};

const FundingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[8];
  if (!active(frame, beat)) return null;
  const local = frame - start(beat);
  const reveal = p(local, 2, 18, Easing.out(Easing.cubic));
  const boundary = after(frame, 84.7);
  return <AbsoluteFill style={{ background: "#0a0f0e", overflow: "hidden" }}>
    <Header section="公司公开信息" label="融资与报道边界" dark />
    <SourcePill text="OpenRouter Series B 公告 · 2026.05.28" dark />
    <div style={{ position: "absolute", left: 112, top: 230, color: "#fff", fontFamily: FONT, fontWeight: 820, fontSize: 68, lineHeight: 1.16 }}>公开信息，
      <br />不等于结论</div>
    <div style={{ position: "absolute", left: 116, top: 420, width: 470, color: "#b7b9b2", fontFamily: FONT, fontWeight: 560, fontSize: 31, lineHeight: 1.44 }}>公司公告写明 1.13 亿美元 B 轮。融资本身不能证明哪种接入方案一定胜出。</div>
    <div style={{ position: "absolute", left: 650, top: 208, width: 1150, height: 644, overflow: "hidden", borderRadius: 24, border: "1px solid rgba(255,255,255,.16)", boxShadow: "0 32px 80px rgba(0,0,0,.45)", opacity: reveal, transform: `translateY(${(1 - reveal) * 24}px)` }}><Img src={staticFile("openrouter-full/openrouter-series-b-2026-08-12.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    <div style={{ position: "absolute", left: 758, top: 774, color: "#f3f2ec", background: "rgba(10,15,14,.88)", border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, padding: "13px 18px", fontFamily: FONT, fontWeight: 680, fontSize: 25, opacity: boundary, transform: `translateY(${(1 - boundary) * 14}px)` }}>WSJ 2026.07.23 · 收购洽谈报道，未宣布完成</div>
  </AbsoluteFill>;
};

const CloseScene: React.FC = () => {
  const frame = useCurrentFrame();
  const beat = BEATS[9];
  if (!active(frame, beat)) return null;
  const local = frame - start(beat);
  const first = after(frame, 88.64);
  const second = after(frame, 91.16);
  const direct = after(frame, 97.24);
  return <AbsoluteFill style={{ background: PAPER, overflow: "hidden" }}>
    <Header section="最后核对" label="从需求开始" />
    <div style={{ position: "absolute", left: 118, top: 214, color: INK, fontFamily: FONT, fontWeight: 820, fontSize: 72 }}>先看你的需求</div>
    <div style={{ position: "absolute", left: 122, top: 310, color: MUTED, fontFamily: FONT, fontWeight: 560, fontSize: 34 }}>入口解决组织成本，不替你替代所有技术决策。</div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 394, height: 1, background: "rgba(23,24,22,.16)" }} />
    <div style={{ position: "absolute", left: 220, top: 492, width: 650, minHeight: 128, borderRadius: 20, background: "#e9e0ff", border: "2px solid rgba(116,43,255,.5)", display: "flex", alignItems: "center", padding: "0 36px", opacity: first, transform: `translateX(${(1 - first) * -32}px)` }}><span style={{ width: 32, height: 32, borderRadius: "50%", background: PURPLE, marginRight: 24 }} /><span style={{ color: INK, fontFamily: FONT, fontWeight: 760, fontSize: 40 }}>是否真的需要多模型切换？</span></div>
    <div style={{ position: "absolute", left: 220, top: 672, width: 650, minHeight: 128, borderRadius: 20, background: "#e8f8ee", border: "2px solid rgba(28,170,120,.48)", display: "flex", alignItems: "center", padding: "0 36px", opacity: second, transform: `translateX(${(1 - second) * -32}px)` }}><span style={{ width: 32, height: 32, borderRadius: "50%", background: "#1caa78", marginRight: 24 }} /><span style={{ color: INK, fontFamily: FONT, fontWeight: 760, fontSize: 40 }}>故障时是否需要备用路线？</span></div>
    <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}><path d="M 882 556 C 1010 556, 1036 627, 1170 627" fill="none" stroke={PURPLE} strokeWidth="11" strokeLinecap="round" strokeDasharray="360" strokeDashoffset={360 * (1 - first)} /><path d="M 882 736 C 1010 736, 1036 627, 1170 627" fill="none" stroke="#1caa78" strokeWidth="11" strokeLinecap="round" strokeDasharray="360" strokeDashoffset={360 * (1 - second)} /></svg>
    <div style={{ position: "absolute", left: 1052, top: 497, width: 280, height: 260, borderRadius: "50%", background: PURPLE, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", boxShadow: "0 28px 66px rgba(116,43,255,.28)", opacity: Math.min(first, second), transform: `scale(${.86 + Math.min(first, second) * .14})` }}><span style={{ color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>再评估</span><span style={{ marginTop: 12, color: "rgba(255,255,255,.84)", fontFamily: FONT, fontWeight: 650, fontSize: 28 }}>统一入口</span></div>
    <div style={{ position: "absolute", left: 1434, top: 524, width: 300, height: 202, borderRadius: 24, background: "#191918", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: direct, transform: `translateX(${(1 - direct) * 26}px)` }}><span style={{ color: "#fff", fontFamily: FONT, fontWeight: 780, fontSize: 35 }}>不需要？</span><span style={{ marginTop: 14, color: "#c9c8c1", fontFamily: FONT, fontWeight: 580, fontSize: 27 }}>直接接入也可以</span></div>
  </AbsoluteFill>;
};

const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  const boundaries = [BEATS[1].endSec, BEATS[3].endSec, BEATS[4].endSec, BEATS[5].endSec, BEATS[7].endSec, BEATS[8].endSec];
  return <>{boundaries.map((second) => {
    const local = frame - at(second);
    if (local < 0 || local > 12) return null;
    const toward = p(local, 0, 5, Easing.in(Easing.cubic));
    const away = p(local, 5, 12, Easing.out(Easing.cubic));
    const x = local <= 5 ? interpolate(toward, [0, 1], [-100, 0]) : interpolate(away, [0, 1], [0, 100]);
    return <div key={second} style={{ position: "absolute", inset: 0, zIndex: 70, background: PURPLE, transform: `translateX(${x}%)` }} />;
  })}</>;
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const current = CAPTIONS.find((caption) => frame >= at(caption.startSec) && frame < at(caption.endSec));
  if (!current) return null;
  const local = frame - at(current.startSec);
  const enter = p(local, 0, 4, Easing.out(Easing.cubic));
  const leave = p(frame, at(current.endSec) - 4, at(current.endSec), Easing.in(Easing.quad));
  const dark = frame >= at(BEATS[8].startSec) && frame < at(BEATS[8].endSec);
  return <div style={{ position: "absolute", left: 88, right: 88, bottom: 64, zIndex: 90, display: "flex", justifyContent: "center", opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 16}px)`, pointerEvents: "none" }}><div style={{ color: dark ? "#fff" : "#11120f", background: dark ? "#151614" : "#fbfaf5", border: dark ? "1px solid rgba(255,255,255,.2)" : "1px solid rgba(17,18,15,.16)", boxShadow: "0 16px 34px rgba(10,10,8,.18)", borderRadius: 12, padding: "17px 28px 18px", fontFamily: FONT, fontSize: 56, fontWeight: 760, lineHeight: 1.16, whiteSpace: "nowrap", wordBreak: "keep-all", overflowWrap: "normal", textAlign: "center" }}>{current.text}</div></div>;
};

export const OpenRouterV5FullFilm: React.FC = () => <AbsoluteFill style={{ background: PAPER }}>
  <CoverScene />
  <ModelsScene />
  <EntryScene />
  <UiScene beat={BEATS[4]} image="openrouter-full/openrouter-about-2026-08-12.png" title="多的是选择和连接" lead="官方 About 页面列出公开规模口径。数字只证明采集时页面展示的状态。" source="openrouter.ai/about · 公开采集 2026.08.12" items={[
    { text: "70+ 供应商", label: "供应商", ...aboutRect({ x: 2036, y: 713, w: 125, h: 113 }) },
    { text: "400+ 模型", label: "模型", ...aboutRect({ x: 2373, y: 713, w: 170, h: 113 }) }
  ]} />
  <UiScene beat={BEATS[5]} image="openrouter-full/openrouter-pricing-2026-08-12.png" title="公开页列出哪些工作" lead="这里展示的是当前计划表上的选项，不是对任何实际成本或效果的承诺。" source="openrouter.ai/pricing · 公开采集 2026.08.12" items={[{ text: "自动路由", x: 110, y: 393, w: 350, h: 56 }, { text: "偏好供应商", x: 110, y: 457, w: 350, h: 56 }, { text: "预算控制", x: 110, y: 520, w: 350, h: 56 }]} />
  <DecisionBoard />
  <FundingScene />
  <CloseScene />
  <Wipes />
  <CaptionLayer />
  <Audio src={staticFile("openrouter-full/narration.mp3")} volume={2.05} />
</AbsoluteFill>;
