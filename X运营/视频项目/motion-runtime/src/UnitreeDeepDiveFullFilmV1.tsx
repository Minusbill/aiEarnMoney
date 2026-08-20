import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame
} from "remotion";
import timelineSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/timeline.json";
import captionsSource from "../../2026-08-13-宇树科技-深度公司介绍-v2/production-docs/captions.json";
import { formatCaptionForDisplay } from "./caption-display";

const FPS = Number(timelineSource.fps);
const FONT = "PingFang SC, Hiragino Sans GB, Microsoft YaHei, sans-serif";
const PAPER = "#f5f2ea";
const INK = "#111713";
const NAVY = "#0b1422";
const MUTED = "#7c837e";
const LIME = "#b8ef31";
const CORAL = "#ef4b31";
const TEAL = "#2c908d";
const GOLD = "#dda92f";
const BASE = "unitree-deep-dive-full";

type Beat = {
  id: string;
  startSec: number;
  endSec: number;
  caption: string;
  visual?: { primaryAsset?: string };
};

type SceneMode = "opening" | "product" | "source" | "chart" | "founder" | "compare" | "conditions" | "valuation" | "closing";

type SceneSpec = {
  mode: SceneMode;
  eyebrow: string;
  title: string;
  detail: string;
  metric?: string;
  metricLabel?: string;
  source: string;
  asset: string;
  secondAsset?: string;
  accent: string;
  dark?: boolean;
};

type Caption = {
  startSec: number;
  endSec: number;
  text: string;
};

const BEATS = timelineSource.beats as Beat[];
const CAPTIONS = (captionsSource.segments || []) as Caption[];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const asset = (relative: string) => staticFile(`${BASE}/${relative}`);
const beatStart = (beat: Beat) => Math.round(beat.startSec * FPS);
const beatEnd = (beat: Beat) => Math.ceil(beat.endSec * FPS);
const inBeat = (frame: number, beat: Beat) => frame >= beatStart(beat) && frame < beatEnd(beat);

function ease(frame: number, from: number, to: number, easing = Easing.inOut(Easing.cubic)) {
  return interpolate(frame, [from, to], [0, 1], { ...clamp, easing });
}

// Chapter cuts must land on a readable state, not an empty canvas.
function establishedAtCut(frame: number, settleFrames = 22, floor = 0.9) {
  return floor + (1 - floor) * ease(frame, 0, settleFrames, Easing.out(Easing.cubic));
}

const SCENES: Record<string, SceneSpec> = {
  "beat-01-spring-gala-question": {
    mode: "opening", eyebrow: "宇树科技｜公司深度介绍", title: "春晚之后，宇树究竟是什么公司？", detail: "先看真实产品、经营数据和需要继续验证的条件。", metric: "17.0 亿元", metricLabel: "2025 年营业收入", source: "H1 官方春晚回顾 · 上交所招股书", asset: "assets/official-h1-spring-gala.jpg", secondAsset: "assets/cover-video-1920x1080.png", accent: LIME, dark: true
  },
  "beat-02-company-scope": {
    mode: "product", eyebrow: "公司范围", title: "人形、四足、组件\n和还未兑现的模型收入", detail: "宇树同时做研发、生产和销售。具身智能模型仍处在研发与产品化阶段。", metric: "2016", metricLabel: "公司前身成立", source: "Unitree 官网 · 招股书披露", asset: "assets/official-g1-hero-original.jpg", secondAsset: "assets/official-go2-product.png", accent: CORAL, dark: true
  },
  "beat-03-product-triad": {
    mode: "product", eyebrow: "产品定位", title: "G1、Go2、B2\n分别卖给谁？", detail: "参数先用来理解产品定位。配置不同，价格与能力口径也会变化。", metric: "3 种形态", metricLabel: "人形、消费科研四足、行业四足", source: "上交所招股书 p101 / p103 / p136", asset: "assets/source-pages/prospectus-p101-g1-product-parameters.png", secondAsset: "assets/source-pages/prospectus-p103-b2-product-parameters.png", accent: CORAL
  },
  "beat-04-components": {
    mode: "product", eyebrow: "组件业务", title: "整机之外，\n组件也在卖", detail: "电机、减速器、关节模组和开发接口，决定迭代、成本与交付的下限。", metric: "两层生意", metricLabel: "机器人本体 + 组件与控制", source: "Unitree IM6014 官网产品页", asset: "assets/official-im6014-joint-motor.png", secondAsset: "assets/official-g1-hero-cutout.png", accent: GOLD
  },
  "beat-05-revenue-mix": {
    mode: "chart", eyebrow: "收入结构", title: "人形成最大收入来源，\n客户仍待验证", detail: "产品收入结构在变化，但客户是否形成长期复购，需要继续看后续披露。", metric: "8.68 亿元", metricLabel: "2025 年人形主营收入", source: "上交所招股书 p107 · 纯纯AI原创制图", asset: "assets/charts/chart-revenue-mix-2025.png", secondAsset: "assets/source-pages/prospectus-p107-product-revenue-mix.png", accent: CORAL
  },
  "beat-06-founder-education": {
    mode: "founder", eyebrow: "创始人起点", title: "从学历和 XDog\n回看起点", detail: "先看有日期的学校原始材料，再回到 2016 年创业这个事实节点。", metric: "2016", metricLabel: "王兴兴硕士毕业与创业年份", source: "浙江理工大学、上海大学校友公开页面", asset: "assets/founder-derived/f02-zstu-full-display-1024w.png", secondAsset: "assets/founder-derived/f01-shu-full-display-1024w.png", accent: TEAL
  },
  "beat-07-technology-path": {
    mode: "founder", eyebrow: "技术路径", title: "电驱四足的能力，\n后来扩到人形", detail: "这是一条基于公开作品与产品演进的编辑关系，不等于把因果写成一手结论。", metric: "XDog", metricLabel: "研究生阶段的四足作品", source: "上海大学校友公开材料 · 编辑关系图", asset: "assets/founder-derived/f01-shu-xdog-region.png", secondAsset: "assets/official-g1-hero-cutout.png", accent: TEAL
  },
  "beat-08-founder-control": {
    mode: "source", eyebrow: "组织与控制权", title: "三项职务，\n与发行前控制权", detail: "董事长、总经理和 CTO 集中在王兴兴身上。经营节奏与技术方向高度集中。", metric: "近七成", metricLabel: "发行前合计表决权", source: "上交所招股书 p65", asset: "assets/source-pages/prospectus-p065-founder-control.png", accent: TEAL
  },
  "beat-09-quadruped-volume-price": {
    mode: "chart", eyebrow: "四足增长", title: "四足销量向上，\n均价向下", detail: "更多销量覆盖了部分价格下降。这里不能把均价变化直接读成同一型号降价。", metric: "23,037 台", metricLabel: "2025 年四足销量", source: "上交所招股书 · 纯纯AI原创制图", asset: "assets/charts/chart-volume-price-2023-2025.png", accent: TEAL
  },
  "beat-10-humanoid-shipments": {
    mode: "source", eyebrow: "人形销量", title: "H1 到 G1：\n销量和出货不能混用", detail: "2025 年末已发货但未完成收入确认的产品，不能和已销售量混成一个数字。", metric: "5,215 台", metricLabel: "2025 年人形销量", source: "上交所招股书 p212", asset: "assets/source-pages/prospectus-p212-product-margin-context.png", accent: CORAL
  },
  "beat-11-product-mix-growth": {
    mode: "chart", eyebrow: "组合变化", title: "产品往低价走，\n销量跟着上去", detail: "更便宜的 G1 加入后，人形收入仍然快速增长；型号和均价要一起看。", metric: "296.71 万 → 8.68 亿", metricLabel: "2023 至 2025 年人形收入", source: "上交所招股书 p212 · 纯纯AI原创制图", asset: "assets/charts/chart-volume-price-2023-2025.png", accent: CORAL
  },
  "beat-12-operating-2025": {
    mode: "chart", eyebrow: "2025 年经营", title: "收入、毛利、现金流和研发\n要分开看", detail: "宇树已经有规模收入、利润和经营现金流；研发投入仍然是长期能力的成本。", metric: "60.44%", metricLabel: "2025 年综合毛利率", source: "上交所招股书 p35 · 纯纯AI原创制图", asset: "assets/charts/chart-operating-quality-2025.png", secondAsset: "assets/source-pages/prospectus-p035-financial-highlights.png", accent: TEAL
  },
  "beat-13-share-payment": {
    mode: "source", eyebrow: "利润口径", title: "归母、扣非和现金流\n不是一回事", detail: "股份支付会压低当期会计利润，但不等于同等金额的现金流出。", metric: "3.49 亿元", metricLabel: "2025 年股份支付费用", source: "上交所招股书 p35", asset: "assets/source-pages/prospectus-p035-financial-highlights.png", accent: GOLD
  },
  "beat-14-q1-pressure": {
    mode: "chart", eyebrow: "最新一季", title: "收入增长，\n利润和现金承压", detail: "高增长以后，利润率和现金回收能否稳住，需要在新的经营数据里继续观察。", metric: "4.23 亿元", metricLabel: "2026 年一季度收入", source: "上交所招股书 p37", asset: "assets/source-pages/prospectus-p037-q1-update.png", accent: GOLD
  },
  "beat-15-peer-revenue": {
    mode: "compare", eyebrow: "国内可比经营", title: "五家公司样本里的\n收入位置", detail: "这组比较锁定同一时期的经营数据，目的不是给技术能力排总榜。", metric: "第 2", metricLabel: "五家样本的 2025 年收入位置", source: "上交所招股书 p140 · 纯纯AI原创制图", asset: "assets/charts/chart-china-peers-2025.png", accent: TEAL
  },
  "beat-16-peer-profit": {
    mode: "compare", eyebrow: "国内可比经营", title: "经营利润率的差异\n更大", detail: "宇树的扣非利润率与毛利率都更高，但业务结构与产品组合并不相同。", metric: "约 35%", metricLabel: "2025 年扣非净利率", source: "上交所招股书 p140", asset: "assets/source-pages/prospectus-p140-peers-operating-table.png", accent: TEAL
  },
  "beat-17-peer-scope": {
    mode: "compare", eyebrow: "比较边界", title: "经营可比，\n不等于技术总排名", detail: "优必选、越疆、云深处、乐聚和宇树的产品场景与业务范围并不一样。", metric: "同口径", metricLabel: "同一时期、单位和经营定义", source: "上交所招股书 p139 / p140", asset: "assets/source-pages/prospectus-p139-peers-scope.png", accent: TEAL
  },
  "beat-18-overseas-tesla-atlas": {
    mode: "compare", eyebrow: "海外路线", title: "先看任务，\n再看披露边界", detail: "特斯拉、波士顿动力和宇树并没有同一套机器人业务经营口径。", metric: "Atlas", metricLabel: "高动态运动与工业任务", source: "Boston Dynamics Atlas 公开页面", asset: "ui-capture/atlas-2026-08-13/full.png", accent: CORAL, dark: true
  },
  "beat-19-overseas-figure-unitree": {
    mode: "compare", eyebrow: "海外路线", title: "Figure 的路线，\n和宇树更充分的硬件披露", detail: "Figure 重点展示企业任务与自主操作；宇树的型号、售价与经营数据公开得更多。", metric: "公开披露", metricLabel: "路线能比，经营数据不强行并表", source: "Figure 公开页面 · Unitree 招股书", asset: "ui-capture/figure-2026-08-13/full.png", secondAsset: "assets/official-g1-hero-original.jpg", accent: CORAL, dark: true
  },
  "beat-20-overseas-no-ranking": {
    mode: "compare", eyebrow: "比较边界", title: "路线能比较，\n机器人业务财务不能排榜", detail: "没有同一套收入、利润、出货和业务范围，排名只会制造误导。", metric: "不排榜", metricLabel: "保留各公司的公开证据边界", source: "Tesla / Atlas / Figure 公开资料", asset: "ui-capture/atlas-2026-08-13/full.png", secondAsset: "ui-capture/figure-2026-08-13/full.png", accent: CORAL, dark: true
  },
  "beat-21-industry-forecast": {
    mode: "conditions", eyebrow: "行业空间", title: "机构预测，\n不是宇树订单", detail: "人形和四足市场使用的币种、统计口径都不同；预测也不能当成公司的销售目标。", metric: "2030", metricLabel: "预测所指的远期时点", source: "上交所招股书 p125", asset: "assets/source-pages/prospectus-p125-humanoid-industry.png", accent: GOLD
  },
  "beat-22-industry-conditions": {
    mode: "conditions", eyebrow: "三种情形", title: "不编精确营收，\n只写兑现条件", detail: "从科研教育、行业试点，到工业复购与服务收入，每一步都需要独立的经营证据。", metric: "3 条路", metricLabel: "保守、中间、乐观情形", source: "纯纯AI原创条件图 · 招股书行业资料", asset: "assets/charts/chart-industry-conditions-2030.png", accent: GOLD
  },
  "beat-23-industry-limit": {
    mode: "conditions", eyebrow: "行业边界", title: "天花板很高，\n公开条件仍不够", detail: "行业预测说明潜在空间，但公司是否兑现，仍要回到客户、交付、现金与复购。", metric: "条件优先", metricLabel: "先验证，再谈持续收入", source: "纯纯AI原创条件图", asset: "assets/charts/chart-industry-conditions-2030.png", accent: GOLD
  },
  "beat-24-valuation-time-basis": {
    mode: "valuation", eyebrow: "估值时间轴", title: "127 亿融资估值，\n约 610 亿发行估值", detail: "两次估值不在同一时间，股份与流通条件也不同，不能直接画成一条涨跌线。", metric: "约 610 亿元", metricLabel: "发行后总股本对应的发行估值", source: "上交所招股书 p39 · 发行公告", asset: "assets/source-pages/prospectus-p039-financing-valuation.png", accent: CORAL
  },
  "beat-25-valuation-multiples": {
    mode: "valuation", eyebrow: "估值口径", title: "三个倍数，\n要连着分母一起看", detail: "市销率、扣非市盈率和归母市盈率对应不同分母，不能只抽一个数字下结论。", metric: "36x / 103x / 219x", metricLabel: "发行口径下的 PS、扣非 PE、归母 PE", source: "发行公告 p2 / p7 · 纯纯AI原创制图", asset: "assets/charts/chart-valuation-boundary.png", secondAsset: "assets/source-pages/issuance-p002-price-and-multiples.png", accent: CORAL
  },
  "beat-26-valuation-boundary": {
    mode: "valuation", eyebrow: "发行边界", title: "发行定价不是\n上市后的成交市值", detail: "收入增长、毛利、现金回收、工业任务和模型收入，都是未来需要继续兑现的条件。", metric: "不是目标价", metricLabel: "只讨论公告口径与经营条件", source: "发行公告 p7", asset: "assets/source-pages/issuance-p007-peer-ps-boundary.png", accent: CORAL
  },
  "beat-27-conclusion": {
    mode: "chart", eyebrow: "结论", title: "产品公司，\n进入更难的证明阶段", detail: "有规模收入、利润和经营现金流已经是事实；下一阶段是把增长做得更可持续。", metric: "收入 · 利润 · 现金", metricLabel: "三项已经披露的经营事实", source: "上交所招股书 p35 · 纯纯AI原创制图", asset: "assets/charts/chart-operating-quality-2025.png", accent: LIME
  },
  "beat-28-observation-question": {
    mode: "source", eyebrow: "下一期要看什么", title: "增长能不能\n继续换回现金？", detail: "工业客户是否开始复购、经营现金是否改善，是比短期热度更重要的跟踪问题。", metric: "复购 + 现金", metricLabel: "后续披露的关键验证点", source: "上交所招股书 p37", asset: "assets/source-pages/prospectus-p037-q1-update.png", accent: LIME
  },
  "beat-29-outro": {
    mode: "closing", eyebrow: "纯纯AI", title: "用能核验的数据，\n把热闹看明白", detail: "本片基于截至 2026 年 8 月的公开资料整理；发行后事实以交易所后续公告为准。", metric: "继续观察", metricLabel: "产品、客户、现金和兑现条件", source: "Unitree 官网产品图 · 公开披露资料", asset: "assets/official-g1-hero-cutout.png", accent: LIME, dark: true
  }
};

const SourceBadge: React.FC<{ value: string; dark: boolean }> = ({ value, dark }) => (
  <div style={{ position: "absolute", top: 42, right: 48, zIndex: 20, color: dark ? "#f7f9fb" : INK, background: dark ? "rgba(7,10,15,.88)" : "rgba(250,249,243,.96)", border: `1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(17,23,19,.16)"}`, padding: "10px 16px 11px", fontFamily: FONT, fontSize: 22, fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(0,0,0,.18)" }}>
    {value}
  </div>
);

const SourceFrame: React.FC<{ src: string; frame: number; duration: number; dark: boolean; tall?: boolean }> = ({ src, frame, duration, dark, tall = false }) => {
  const establish = establishedAtCut(frame);
  const drift = interpolate(frame, [0, Math.max(1, duration)], [1.015, tall ? 1.13 : 1.07], clamp);
  return (
    <div style={{ position: "absolute", right: 74, top: tall ? 120 : 158, width: tall ? 790 : 954, height: tall ? 790 : 680, overflow: "hidden", background: dark ? "#101927" : "#e7e2d6", border: `1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(17,23,19,.18)"}`, boxShadow: "0 30px 82px rgba(0,0,0,.28)", opacity: establish, transform: `translateX(${(1 - establish) * 42}px)` }}>
      <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${drift})`, transformOrigin: "50% 50%" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 9, background: LIME, transform: `scaleX(${establish})`, transformOrigin: "left center" }} />
    </div>
  );
};

const MetricBlock: React.FC<{ spec: SceneSpec; frame: number; dark: boolean }> = ({ spec, frame, dark }) => {
  if (!spec.metric) return null;
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - 42), config: { damping: 21, stiffness: 150, mass: 0.76 } });
  return <div style={{ position: "absolute", left: 88, bottom: 186, zIndex: 8, opacity: enter, transform: `translateY(${(1 - enter) * 18}px)` }}>
    <div style={{ color: dark ? "#f7f9fb" : INK, fontFamily: FONT, fontSize: spec.metric.length > 14 ? 46 : 66, fontWeight: 900, lineHeight: 1.05, whiteSpace: "nowrap" }}>{spec.metric}</div>
    <div style={{ marginTop: 14, color: dark ? "#c4cdd9" : MUTED, fontFamily: FONT, fontSize: 25, fontWeight: 680 }}>{spec.metricLabel}</div>
  </div>;
};

const CaptionLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const second = frame / FPS;
  const segment = CAPTIONS.find((entry) => second >= entry.startSec && second < entry.endSec);
  if (!segment) return null;
  const text = formatCaptionForDisplay(segment.text);
  if (!text) return null;
  const start = Math.round(segment.startSec * FPS);
  const end = Math.round(segment.endSec * FPS);
  const enter = spring({ fps: FPS, frame: Math.max(0, frame - start - 2), config: { damping: 22, stiffness: 170, mass: 0.68 } });
  const leave = ease(frame, Math.max(start, end - 7), end, Easing.in(Easing.quad));
  return <div style={{ position: "absolute", left: 70, right: 70, bottom: 54, zIndex: 50, display: "flex", justifyContent: "center", opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 12}px)`, pointerEvents: "none" }}>
    <div style={{ maxWidth: 1540, color: "#ffffff", background: "rgba(7,10,15,.92)", border: "1px solid rgba(255,255,255,.20)", boxShadow: "0 16px 40px rgba(0,0,0,.30)", padding: "14px 28px 16px", fontFamily: FONT, fontSize: text.length > 26 ? 36 : 44, fontWeight: 780, lineHeight: 1.16, whiteSpace: "nowrap", wordBreak: "keep-all", overflowWrap: "normal", textAlign: "center" }}>{text}</div>
  </div>;
};

const OpeningScene: React.FC<{ beat: Beat; spec: SceneSpec }> = ({ beat, spec }) => {
  const frame = useCurrentFrame();
  if (!inBeat(frame, beat)) return null;
  const local = frame - beatStart(beat);
  const curtain = ease(local, 18, 42, Easing.inOut(Easing.cubic));
  const title = ease(local, 58, 88, Easing.out(Easing.cubic));
  const width = 840 * title;
  return <AbsoluteFill style={{ background: NAVY, overflow: "hidden" }}>
    <Img src={asset(spec.asset)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.93 }} />
    <div style={{ position: "absolute", inset: 0, background: "rgba(8,13,21,.54)" }} />
    <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${curtain * 100}% 0)`, background: PAPER }}><Img src={asset(spec.secondAsset || spec.asset)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
    {curtain > 0 && curtain < 1 ? <div style={{ position: "absolute", left: 0, right: 0, bottom: curtain * 1080 - 5, height: 10, background: LIME, boxShadow: "0 0 24px rgba(184,239,49,.55)" }} /> : null}
    <div style={{ position: "absolute", left: 88, top: 104, opacity: title, transform: `translateY(${(1 - title) * 18}px)` }}>
      <div style={{ color: LIME, fontFamily: FONT, fontSize: 28, fontWeight: 850 }}>{spec.eyebrow}</div>
      <div style={{ marginTop: 24, width, color: "#ffffff", fontFamily: FONT, fontSize: 74, fontWeight: 900, lineHeight: 1.08 }}>{spec.title}</div>
      <div style={{ marginTop: 30, width: 760, color: "#d7dfe8", fontFamily: FONT, fontSize: 30, fontWeight: 620, lineHeight: 1.42 }}>{spec.detail}</div>
    </div>
    <MetricBlock spec={spec} frame={local} dark />
    <SourceBadge value={spec.source} dark />
  </AbsoluteFill>;
};

const EvidenceScene: React.FC<{ beat: Beat; spec: SceneSpec; index: number }> = ({ beat, spec, index }) => {
  const frame = useCurrentFrame();
  if (!inBeat(frame, beat)) return null;
  const local = frame - beatStart(beat);
  const duration = Math.max(1, beatEnd(beat) - beatStart(beat));
  const dark = Boolean(spec.dark);
  const text = establishedAtCut(local);
  const line = ease(local, 34, 66, Easing.inOut(Easing.cubic));
  const background = dark ? NAVY : PAPER;
  const foreground = dark ? "#f7f9fb" : INK;
  const isTall = spec.mode === "founder" || spec.mode === "source" || spec.mode === "valuation";
  const sourceAsset = spec.asset || beat.visual?.primaryAsset || "";

  const productLayout = spec.mode === "product";
  const compareLayout = spec.mode === "compare";
  const conditionLayout = spec.mode === "conditions";
  const chartLayout = spec.mode === "chart";
  const closingLayout = spec.mode === "closing";

  return <AbsoluteFill style={{ background, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: spec.accent }} />
    <div style={{ position: "absolute", left: 88, top: 78, width: 720, opacity: text, transform: `translateY(${(1 - text) * 18}px)` }}>
      <div style={{ color: spec.accent, fontFamily: FONT, fontSize: 27, fontWeight: 850 }}>{String(index + 1).padStart(2, "0")} · {spec.eyebrow}</div>
      <div style={{ marginTop: 24, color: foreground, fontFamily: FONT, fontSize: 64, fontWeight: 900, lineHeight: 1.1, whiteSpace: "pre-line" }}>{spec.title}</div>
      <div style={{ marginTop: 24, width: 694, color: dark ? "#c4cdd9" : "#59615e", fontFamily: FONT, fontSize: 29, fontWeight: 600, lineHeight: 1.43 }}>{spec.detail}</div>
      <div style={{ marginTop: 29, width: 612 * line, height: 9, background: spec.accent }} />
    </div>

    {productLayout ? <ProductVisual spec={spec} frame={local} duration={duration} dark={dark} /> : null}
    {compareLayout ? <CompareVisual spec={spec} frame={local} duration={duration} dark={dark} /> : null}
    {conditionLayout ? <ConditionVisual spec={spec} frame={local} duration={duration} dark={dark} /> : null}
    {closingLayout ? <ClosingVisual spec={spec} frame={local} duration={duration} /> : null}
    {!productLayout && !compareLayout && !conditionLayout && !closingLayout ? <SourceFrame src={sourceAsset} frame={local} duration={duration} dark={dark} tall={isTall} /> : null}
    {chartLayout && spec.secondAsset ? <MiniSource src={spec.secondAsset} frame={local} dark={dark} /> : null}
    {spec.mode === "founder" && spec.secondAsset ? <MiniSource src={spec.secondAsset} frame={local} dark={dark} /> : null}
    {spec.mode === "valuation" && spec.secondAsset ? <MiniSource src={spec.secondAsset} frame={local} dark={dark} /> : null}
    <MetricBlock spec={spec} frame={local} dark={dark} />
    <div style={{ position: "absolute", left: 88, bottom: 122, color: dark ? "#aeb9c8" : "#68716d", fontFamily: FONT, fontSize: 21, fontWeight: 640 }}>事实来源：{spec.source}</div>
    <SourceBadge value={spec.source} dark={dark} />
  </AbsoluteFill>;
};

const MiniSource: React.FC<{ src: string; frame: number; dark: boolean }> = ({ src, frame, dark }) => {
  const appear = ease(frame, 72, 96, Easing.out(Easing.cubic));
  return <div style={{ position: "absolute", right: 76, bottom: 166, width: 330, height: 208, overflow: "hidden", background: dark ? "#111b2b" : "#e8e3d7", border: `1px solid ${dark ? "rgba(255,255,255,.24)" : "rgba(17,23,19,.16)"}`, boxShadow: "0 18px 46px rgba(0,0,0,.22)", opacity: appear, transform: `translateY(${(1 - appear) * 18}px)` }}>
    <Img src={asset(src)} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
  </div>;
};

const ProductVisual: React.FC<{ spec: SceneSpec; frame: number; duration: number; dark: boolean }> = ({ spec, frame, duration, dark }) => {
  const primary = establishedAtCut(frame);
  const secondary = ease(frame, 56, 82, Easing.out(Easing.cubic));
  const angle = interpolate(frame, [0, duration], [-2.2, 2.2], clamp);
  return <div style={{ position: "absolute", right: 72, top: 140, width: 958, height: 734, overflow: "hidden", background: dark ? "#111b2b" : "#e8e3d7", border: `1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(17,23,19,.18)"}`, boxShadow: "0 30px 82px rgba(0,0,0,.28)" }}>
    <Img src={asset(spec.asset)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", opacity: primary, transform: `perspective(1800px) rotateY(${angle}deg) scale(${0.95 + primary * 0.07})` }} />
    {spec.secondAsset ? <div style={{ position: "absolute", right: 44, bottom: 48, width: 318, height: 220, background: dark ? "#0b1422" : "#fbfaf6", border: `2px solid ${spec.accent}`, boxShadow: "0 18px 40px rgba(0,0,0,.24)", opacity: secondary, transform: `translateY(${(1 - secondary) * 24}px)` }}><Img src={asset(spec.secondAsset)} style={{ width: "100%", height: "100%", objectFit: "contain" }} /></div> : null}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: spec.accent, transform: `scaleX(${primary})`, transformOrigin: "left center" }} />
  </div>;
};

const CompareVisual: React.FC<{ spec: SceneSpec; frame: number; duration: number; dark: boolean }> = ({ spec, frame, duration, dark }) => {
  const establish = establishedAtCut(frame);
  const second = ease(frame, 62, 92, Easing.out(Easing.cubic));
  const scale = interpolate(frame, [0, duration], [1.02, 1.08], clamp);
  return <div style={{ position: "absolute", right: 70, top: 160, width: 968, height: 670, opacity: establish, transform: `translateX(${(1 - establish) * 38}px)` }}>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: dark ? "#111b2b" : "#e8e3d7", border: `1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(17,23,19,.18)"}`, boxShadow: "0 30px 82px rgba(0,0,0,.28)" }}><Img src={asset(spec.asset)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${scale})` }} /></div>
    {spec.secondAsset ? <div style={{ position: "absolute", right: 36, bottom: 32, width: 350, height: 222, background: dark ? "#0b1422" : "#fbfaf6", border: `2px solid ${spec.accent}`, boxShadow: "0 18px 40px rgba(0,0,0,.24)", opacity: second, transform: `translateY(${(1 - second) * 26}px)` }}><Img src={asset(spec.secondAsset)} style={{ width: "100%", height: "100%", objectFit: "contain" }} /></div> : null}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 9, background: spec.accent, transform: `scaleX(${establish})`, transformOrigin: "left center" }} />
  </div>;
};

const ConditionVisual: React.FC<{ spec: SceneSpec; frame: number; duration: number; dark: boolean }> = ({ spec, frame, duration, dark }) => {
  const establish = establishedAtCut(frame);
  const labels = ["科研、教育和展示", "行业试点与重复任务", "工业复购与服务收入"];
  return <div style={{ position: "absolute", right: 70, top: 156, width: 968, height: 686, overflow: "hidden", background: dark ? "#111b2b" : "#e8e3d7", border: `1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(17,23,19,.18)"}`, boxShadow: "0 30px 82px rgba(0,0,0,.28)", opacity: establish, transform: `translateX(${(1 - establish) * 38}px)` }}>
    <Img src={asset(spec.asset)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `scale(${interpolate(frame, [0, duration], [1.01, 1.07], clamp)})` }} />
    <div style={{ position: "absolute", left: 34, top: 36, width: 370, display: "grid", gap: 12 }}>
      {labels.map((label, index) => {
        const appear = ease(frame, 44 + index * 22, 62 + index * 22, Easing.out(Easing.cubic));
        return <div key={label} style={{ color: "#ffffff", background: "rgba(7,10,15,.86)", borderLeft: `7px solid ${index === 0 ? TEAL : index === 1 ? GOLD : CORAL}`, padding: "12px 16px 14px", fontFamily: FONT, fontSize: 24, fontWeight: 780, opacity: appear, transform: `translateX(${(1 - appear) * -22}px)` }}>{label}</div>;
      })}
    </div>
  </div>;
};

const ClosingVisual: React.FC<{ spec: SceneSpec; frame: number; duration: number }> = ({ spec, frame, duration }) => {
  const establish = establishedAtCut(frame);
  const angle = interpolate(frame, [0, duration], [-1.5, 1.2], clamp);
  return <div style={{ position: "absolute", right: 80, top: 122, width: 900, height: 780, overflow: "hidden", opacity: establish, transform: `translateX(${(1 - establish) * 42}px)` }}>
    <Img src={asset(spec.asset)} style={{ width: "100%", height: "100%", objectFit: "contain", transform: `perspective(1800px) rotateY(${angle}deg) scale(1.04)` }} />
    <div style={{ position: "absolute", left: 86, bottom: 108, width: 468, height: 10, background: LIME, transform: `scaleX(${establish})`, transformOrigin: "left center" }} />
  </div>;
};

export const UnitreeDeepDiveFullFilmV1: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ background: NAVY }}>
    <Audio src={asset("audio/narration.mp3")} />
    {BEATS.map((beat, index) => {
      const spec = SCENES[beat.id];
      if (!spec) return null;
      return spec.mode === "opening"
        ? <OpeningScene key={beat.id} beat={beat} spec={spec} />
        : <EvidenceScene key={beat.id} beat={beat} spec={spec} index={index} />;
    })}
    <CaptionLayer />
  </AbsoluteFill>;
};
