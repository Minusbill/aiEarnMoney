#!/usr/bin/env node
/** Generate deterministic, source-labelled charts from the project's claim ledger data. */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(process.argv[2] || "");
if (!projectRoot || !projectRoot.endsWith("2026-08-13-宇树科技-深度公司介绍-v2")) {
  throw new Error("用法: node tools/generate-prospectus-charts.mjs <宇树深度片目录>");
}

const chartDir = path.join(projectRoot, "assets", "charts");
const font = "PingFang SC, Noto Sans CJK SC, Arial, sans-serif";
const colors = {
  ink: "#10221f", muted: "#58706a", line: "#dbe5e1", paper: "#f7faf8",
  lime: "#c7f14a", teal: "#1db5a2", coral: "#f05a47", navy: "#183c56", gray: "#98aaa5"
};

function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function text(x, y, value, size = 28, fill = colors.ink, weight = 500, anchor = "start") {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${font}" font-size="${size}" font-weight="${weight}">${esc(value)}</text>`;
}

function shell({ title, subtitle, body, note }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <rect width="1920" height="1080" fill="${colors.paper}"/>
  <rect x="72" y="70" width="10" height="116" rx="5" fill="${colors.lime}"/>
  ${text(112, 117, title, 48, colors.ink, 800)}
  ${text(112, 161, subtitle, 24, colors.muted, 500)}
  ${body}
  <line x1="112" y1="1000" x2="1808" y2="1000" stroke="${colors.line}" stroke-width="2"/>
  ${text(112, 1040, note, 19, colors.muted, 500)}
  ${text(1808, 1040, "纯纯AI｜原创制图", 21, colors.ink, 800, "end")}
</svg>`;
}

function revenueMix() {
  const entries = [
    ["人形机器人", 8.678319, 51.78, colors.teal],
    ["四足机器人", 6.976256, 41.62, colors.navy],
    ["组件及其他", 1.106515, 6.60, colors.coral]
  ];
  const cx = 510, cy = 570, r = 260;
  let angle = -Math.PI / 2;
  const sectors = entries.map(([label, amount, percent, color]) => {
    const next = angle + (percent / 100) * Math.PI * 2;
    const x1 = cx + r * Math.cos(angle), y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(next), y2 = cy + r * Math.sin(next);
    const large = next - angle > Math.PI ? 1 : 0;
    const arc = `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${color}"/>`;
    angle = next;
    return arc;
  }).join("");
  const legend = entries.map(([label, amount, percent, color], index) => {
    const y = 356 + index * 152;
    return `<rect x="982" y="${y - 26}" width="28" height="28" rx="5" fill="${color}"/>
      ${text(1032, y, label, 31, colors.ink, 760)}
      ${text(1032, y + 42, `${amount.toFixed(2)} 亿元`, 26, colors.muted, 520)}
      ${text(1708, y + 21, `${percent.toFixed(2)}%`, 38, colors.ink, 800, "end")}`;
  }).join("");
  return shell({
    title: "人形机器人在 2025 年成为最大收入来源",
    subtitle: "宇树科技主营业务收入按产品分类｜2025 年｜单位：亿元、%",
    body: `${sectors}<circle cx="${cx}" cy="${cy}" r="150" fill="${colors.paper}"/>${text(cx, cy - 10, "16.76", 58, colors.ink, 800, "middle")}${text(cx, cy + 35, "主营业务收入", 24, colors.muted, 560, "middle")}${legend}`,
    note: "数据来源：宇树科技招股意向书，主营业务收入按产品分类表；组件及其他为总额减人形与四足。"
  });
}

function volumePrice() {
  const years = ["2023", "2024", "2025"];
  const quadruped = [3121, 7136, 23037];
  const humanoid = [5, 412, 5215];
  const qPrice = [3.83, 3.23, 3.03];
  const hPrice = [59.34, 26.04, 16.64];
  const plot = (x, label, sales, price, accent) => {
    const w = 720, yBase = 805, h = 400, maxSales = Math.max(...sales) * 1.1, maxPrice = Math.max(...price) * 1.1;
    const columns = sales.map((value, i) => {
      const cx = x + 92 + i * 220;
      const hValue = (value / maxSales) * h;
      const py = yBase - (price[i] / maxPrice) * h;
      return `<rect x="${cx - 46}" y="${(yBase - hValue).toFixed(1)}" width="92" height="${hValue.toFixed(1)}" rx="10" fill="${accent}" opacity="0.90"/>
        ${text(cx, yBase + 44, years[i], 24, colors.muted, 560, "middle")}
        ${text(cx, yBase - hValue - 16, value.toLocaleString("en-US"), 24, colors.ink, 760, "middle")}`;
    }).join("");
    const points = price.map((value, i) => `${x + 92 + i * 220},${(yBase - (value / maxPrice) * h).toFixed(1)}`).join(" ");
    const labels = price.map((value, i) => {
      const cx = x + 92 + i * 220;
      const py = yBase - (value / maxPrice) * h;
      return `<circle cx="${cx}" cy="${py.toFixed(1)}" r="10" fill="${colors.paper}" stroke="${colors.coral}" stroke-width="6"/>${text(cx, py - 20, `${value.toFixed(2)} 万`, 23, colors.coral, 800, "middle")}`;
    }).join("");
    return `${text(x, 317, label, 35, colors.ink, 800)}${text(x, 355, "柱：销量（台）｜线：平均售价（万元/台）", 22, colors.muted, 520)}<line x1="${x}" y1="${yBase}" x2="${x + w}" y2="${yBase}" stroke="${colors.line}" stroke-width="3"/>${columns}<polyline points="${points}" fill="none" stroke="${colors.coral}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${labels}`;
  };
  return shell({
    title: "价格带下移，同时带来销量放大",
    subtitle: "产品组合平均售价不等于同一型号连续降价｜2023–2025 年",
    body: `${plot(132, "四足机器人", quadruped, qPrice, colors.navy)}${plot(1040, "人形机器人", humanoid, hPrice, colors.teal)}${text(1040, 874, "2025 出货量 5,511 台；销量 5,215 台", 23, colors.muted, 560)}`,
    note: "数据来源：宇树科技招股意向书，主要产品产销与销售均价表；人形销量、出货量须分开理解。"
  });
}

function operatingQuality() {
  const stats = [
    ["营业收入", "16.99", "亿元", colors.teal],
    ["综合毛利率", "60.44", "%", colors.lime],
    ["扣非归母净利润", "5.91", "亿元", colors.navy],
    ["经营现金流净额", "6.70", "亿元", colors.coral]
  ];
  const cards = stats.map(([label, number, unit, color], i) => {
    const x = 112 + i * 425;
    return `<rect x="${x}" y="315" width="370" height="310" rx="18" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>
      <rect x="${x}" y="315" width="370" height="14" rx="7" fill="${color}"/>
      ${text(x + 34, 397, label, 25, colors.muted, 650)}
      ${text(x + 34, 510, number, 70, colors.ink, 850)}
      ${text(x + 34, 556, unit, 25, colors.muted, 620)}`;
  }).join("");
  return shell({
    title: "2025 年的利润，要和现金流、股份支付一起看",
    subtitle: "宇树科技｜2025 年｜单位：亿元、%",
    body: `${cards}
      <rect x="112" y="690" width="1696" height="176" rx="18" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>
      ${text(152, 756, "归母净利润 2.78 亿元", 36, colors.ink, 820)}
      ${text(152, 812, "低于扣非利润，主要因为 2025 年确认 3.49 亿元股份支付费用。", 27, colors.muted, 560)}
      ${text(1350, 756, "2026 Q1", 28, colors.muted, 700)}
      ${text(1350, 812, "收入 +68%｜扣非利润 -53%", 30, colors.coral, 800)}`,
    note: "数据来源：宇树科技招股意向书，财务报表、股份支付与审计截止日后主要财务信息；经营现金流不等于自由现金流。"
  });
}

function peers() {
  const data = [
    ["优必选", 20.01, -35.71, "教育、物流、消费等", { x: 1530, y: 635, w: 278, lineX: 1530, lineY: 689 }],
    ["宇树", 16.99, 34.77, "人形、四足、组件", { x: 1105, y: 230, w: 318, lineX: 1264, lineY: 338 }],
    ["越疆", 4.93, -25.05, "协作机器人为主", { x: 620, y: 622, w: 300, lineX: 620, lineY: 676 }],
    ["云深处", 3.37, 4.48, "四足、轮足及组件", { x: 530, y: 440, w: 300, lineX: 530, lineY: 494 }],
    ["乐聚", 2.58, -30.07, "人形与教育/服务", { x: 100, y: 620, w: 255, lineX: 355, lineY: 674 }]
  ];
  const x0 = 214, xW = 1360, y0 = 792, yH = 400;
  const grid = [-40, -20, 0, 20, 40].map((value) => {
    const y = y0 - ((value + 40) / 80) * yH;
    return `<line x1="${x0}" y1="${y}" x2="${x0 + xW}" y2="${y}" stroke="${colors.line}" stroke-width="2"/>${text(184, y + 8, `${value}%`, 20, colors.muted, 560, "end")}`;
  }).join("");
  const points = data.map(([name, revenue, margin, scope, label]) => ({
    name,
    revenue,
    margin,
    scope,
    label,
    x: x0 + (revenue / 22) * xW,
    y: y0 - ((margin + 40) / 80) * yH
  }));
  const leaders = points.map(({ x, y, label }) => (
    `<line x1="${x}" y1="${y}" x2="${label.lineX}" y2="${label.lineY}" stroke="${colors.gray}" stroke-width="3" stroke-linecap="round"/>`
  )).join("");
  const labels = points.map(({ name, revenue, margin, scope, label }) => {
    const marginLabel = `${margin > 0 ? "+" : ""}${margin.toFixed(2)}%`;
    return `<rect x="${label.x}" y="${label.y}" width="${label.w}" height="108" rx="12" fill="#ffffff" stroke="${colors.line}" stroke-width="2"/>
      ${text(label.x + 18, label.y + 31, name, 24, colors.ink, 800)}
      ${text(label.x + 18, label.y + 61, `${revenue.toFixed(2)} 亿元｜${marginLabel}`, 17, colors.ink, 700)}
      ${text(label.x + 18, label.y + 89, scope, 17, colors.muted, 560)}`;
  }).join("");
  const dots = points.map(({ name, x, y }) => {
    const halo = name === "宇树"
      ? `<circle cx="${x}" cy="${y}" r="31" fill="none" stroke="${colors.lime}" stroke-width="7"/>`
      : "";
    return `${halo}<circle cx="${x}" cy="${y}" r="18" fill="${colors.navy}" stroke="#ffffff" stroke-width="5"/>`;
  }).join("");
  const xTicks = [0, 5, 10, 15, 20].map((value) => {
    const x = x0 + (value / 22) * xW;
    return `${text(x, 842, `${value}`, 20, colors.muted, 560, "middle")}`;
  }).join("");
  return shell({
    title: "同一披露表里，宇树营收第二、扣非净利率最高",
    subtitle: "中国同行经营样本｜2025 年｜横轴：营收（亿元），纵轴：扣非净利率",
    body: `${grid}<line x1="${x0}" y1="${y0}" x2="${x0 + xW}" y2="${y0}" stroke="${colors.ink}" stroke-width="3"/><line x1="${x0}" y1="${y0 - yH}" x2="${x0}" y2="${y0}" stroke="${colors.ink}" stroke-width="3"/>${leaders}${labels}${dots}${xTicks}${text(894, 898, "营收（亿元）", 23, colors.muted, 650, "middle")}${text(214, 930, "产品范围不同；此图比较经营结果，不构成技术排名。", 23, colors.coral, 700)}`,
    note: "数据来源：宇树科技招股意向书，同行业可比公司经营情况表；均为 2025 年口径。"
  });
}

function valuation() {
  const boxes = [
    ["2025 年 6 月", "最后一轮融资投后估值", "127 亿元", colors.navy],
    ["2026 年 8 月", "发行后估值", "609.93 亿元", colors.lime]
  ].map(([date, label, value, color], i) => {
    const x = 156 + i * 885;
    return `<rect x="${x}" y="340" width="720" height="266" rx="22" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>
      <rect x="${x}" y="340" width="720" height="16" rx="8" fill="${color}"/>
      ${text(x + 42, 416, date, 24, colors.muted, 700)}${text(x + 42, 466, label, 28, colors.ink, 760)}${text(x + 42, 560, value, 60, colors.ink, 850)}`;
  }).join("");
  const multiples = [["PS", "35.89x", "发行后估值 ÷ 2025 年营收"], ["扣非 PE", "103.25x", "发行后估值 ÷ 扣非归母净利润"], ["归母 PE", "219.23x", "发行后估值 ÷ 归母净利润"]]
    .map(([name, value, definition], i) => {
      const x = 156 + i * 555;
      return `<rect x="${x}" y="706" width="478" height="168" rx="18" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>${text(x + 32, 758, name, 25, colors.muted, 700)}${text(x + 32, 826, value, 46, colors.ink, 850)}${text(x + 220, 824, definition, 17, colors.muted, 520)}`;
    }).join("");
  return shell({
    title: "同一家公司，两种估值发生在不同时间、不同条件下",
    subtitle: "宇树科技｜融资投后估值与发行后估值必须分开理解",
    body: `${boxes}<path d="M 894 472 L 1010 472" stroke="${colors.muted}" stroke-width="5"/><path d="M 990 452 L 1010 472 L 990 492" fill="none" stroke="${colors.muted}" stroke-width="5"/>${multiples}`,
    note: "数据来源：宇树科技招股意向书、上交所发行公告；发行后估值不等于上市后的成交市值，不构成投资建议。"
  });
}

function industryConditions() {
  const marketCards = [
    ["人形机器人｜2030 年预测", "60.57 万台", "市场规模 150 亿美元", colors.teal],
    ["四足机器人｜2030 年预测", "超过 56 万台", "市场规模超过 80 亿元人民币", colors.navy]
  ].map(([label, volume, value, color], index) => {
    const x = 112 + index * 852;
    return `<rect x="${x}" y="260" width="792" height="190" rx="18" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>
      <rect x="${x}" y="260" width="792" height="14" rx="7" fill="${color}"/>
      ${text(x + 34, 330, label, 26, colors.muted, 700)}
      ${text(x + 34, 402, volume, 48, colors.ink, 850)}
      ${text(x + 404, 402, value, 25, colors.muted, 650)}`;
  }).join("");
  const paths = [
    ["谨慎", "科研、教育、展示为主", "工业项目停在试点", "价格竞争压毛利", colors.coral],
    ["中性", "四足行业应用继续增长", "人形出现重复任务", "交付与研发成本同步增加", colors.teal],
    ["积极", "工业客户形成连续复购", "模型或服务开始有收入", "海外准入与交付保持稳定", colors.navy]
  ].map(([title, first, second, third, color], index) => {
    const x = 112 + index * 572;
    return `<rect x="${x}" y="548" width="532" height="304" rx="18" fill="#ffffff" stroke="${colors.line}" stroke-width="3"/>
      <rect x="${x}" y="548" width="532" height="12" rx="6" fill="${color}"/>
      ${text(x + 32, 620, title, 34, colors.ink, 820)}
      ${text(x + 32, 682, first, 23, colors.muted, 600)}
      ${text(x + 32, 736, second, 23, colors.muted, 600)}
      ${text(x + 32, 790, third, 23, colors.muted, 600)}
      ${text(x + 32, 826, "条件路径，不是宇树收入预测", 19, color, 750)}`;
  }).join("");
  return shell({
    title: "行业预测给出天花板，商业化还要跨过条件",
    subtitle: "全球机器人市场｜2030 年机构预测与编辑条件路径｜单位不可相加",
    body: `${marketCards}
      ${text(112, 508, "两组预测来自不同产品和币种口径；它们不是宇树订单、收入目标或公司指引。", 24, colors.coral, 700)}
      ${paths}`,
    note: "数据来源：宇树科技招股意向书引用 GGII 预测；下方三条为纯纯AI编辑条件，不构成收入、估值或交易建议。"
  });
}

await mkdir(chartDir, { recursive: true });
const charts = {
  "chart-revenue-mix-2025.svg": revenueMix(),
  "chart-volume-price-2023-2025.svg": volumePrice(),
  "chart-operating-quality-2025.svg": operatingQuality(),
  "chart-china-peers-2025.svg": peers(),
  "chart-valuation-boundary.svg": valuation(),
  "chart-industry-conditions-2030.svg": industryConditions()
};
for (const [name, svg] of Object.entries(charts)) await writeFile(path.join(chartDir, name), svg);
await writeFile(path.join(chartDir, "README.md"), `# 招股书数据图\n\n这些 SVG 由 \`tools/generate-prospectus-charts.mjs\` 根据 \`production-docs/claim-ledger.md\` 中已确认的招股书及发行公告数字生成。每张图的来源、时期、单位与比较边界都已嵌入画面底部；PNG 由 Playwright/Chromium 渲染，避免命令行 SVG 转换器漏字。\n\n- \`chart-revenue-mix-2025\`：2025 年主营业务收入按产品分类。\n- \`chart-volume-price-2023-2025\`：2023–2025 年四足与人形的销量和产品组合平均售价。\n- \`chart-operating-quality-2025\`：2025 年经营质量与 2026 年第一季度变动。\n- \`chart-china-peers-2025\`：招股书列示的五家公司经营样本，非技术排名。\n- \`chart-valuation-boundary\`：融资投后估值与发行后估值的口径边界，非投资建议。\n- \`chart-industry-conditions-2030\`：招股书引用的 GGII 人形/四足 2030 年预测，以及纯纯AI编辑的谨慎、中性、积极条件路径。不同产品、币种口径不可相加；条件路径不是宇树订单、收入预测、估值或交易建议。\n`);
console.log(JSON.stringify({ output: path.relative(projectRoot, chartDir), files: Object.keys(charts) }, null, 2));
