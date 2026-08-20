#!/usr/bin/env node

// 对外文案文风检查。只看正文，不看发布配置、来源与说明、图注、标签。
// 用法：node 运营系统/文风检查.mjs <文件…>
//      node 运营系统/文风检查.mjs            # 扫描全部成稿
// 退出码 1 表示有超额项，需改写后再发。

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "..");
const excludedDirectories = new Set([
  ".git",
  "node_modules",
  "tmp",
  "output",
  "data",
  "images",
  "__pycache__"
]);
// 台账、发布记录、方法论属于内部过程文档，不按对外文风要求。
const excludedNames = [/台账/, /发布记录/, /发布建议/, /发布前检查/, /方法论/, /研报/, /图片来源/, /配图说明/];
const bodyTargets = [/post\.md$/, /成稿\.md$/, /正文\.md$/, /公众号文章\.md$/, /发布版\.md$/];

const rules = [
  {
    key: "分裂句",
    limit: 0,
    hint: "改成主谓直述：「这几个问题决定它能不能进内网」",
    pattern: /[^，。！？；\n]{2,20}的，(?:就)?是/g
  },
  {
    key: "否定对举",
    limit: 1,
    hint: "边界改用具体场景或把话说完，别再用同一个句式",
    pattern: /不等于|不能替代|不替代|不足以|并不等于|称不上|不能直接换算|而不是/g
  },
  {
    key: "对…来说",
    limit: 1,
    hint: "删掉，或换成人称主语",
    pattern: /对[^，。；\n]{1,12}(?:来说|而言)/g
  },
  {
    key: "套句",
    limit: 0,
    hint: "运营方法论-v1.md:38 已禁用",
    pattern: /值得注意|这意味着|众所周知|总而言之|综上所述|毫无疑问|不言而喻|总的来说|先说结论|先说重点|归根结底|说白了|从某种程度|不是[^。；！？\n]{1,24}而是/g
  },
  {
    key: "四项以上并列",
    limit: 0,
    hint: "拆成两句，或改写成句子",
    pattern: /(?:[^，。；、！？\n]{1,12}、){3,}[^，。；、！？\n]{1,12}/g,
    // 「Meta、Anthropic、OpenAI、Google」这类专名清单是事实，不是文风问题。
    ignore: (hit) => hit.split("、").filter((item) => /[A-Za-z]/.test(item)).length >= 2
  },
  {
    key: "翻译腔词",
    limit: 0,
    hint: "换成中文里本来的说法",
    pattern: /赋能|打造|无缝|助力|一站式|旨在|极致|深度洞察|显著提升|强大而|才有机会|才有条件|才有望|在[^，。\n]{2,10}方面/g
  },
  {
    key: "免责声明腔",
    limit: 2,
    hint: "事实边界留一两处即可；反复「公司写明/据披露/自己发布」是 AI 给自己加保险",
    pattern: /公司写明|公司自己给|据[^，。；\n]{0,10}披露|自己发布|公开材料|按[^，。；\n]{0,10}口径/g
  },
  {
    key: "约数高频",
    limit: 3,
    hint: "精确数字本就有来源；把「大约/约为」降到最少，或改为数字上屏、口播只说整段",
    pattern: /大约|约为/g
  }
];

// 收尾清单：最后两段出现「看 N 件事 / N 张清单 / N 个问题」。
const closingListPattern = /(?:\d+|一|两|二|三|四|五)\s*(?:件事|张清单|个问题|个信号|点)/;

function extractBody(raw) {
  const lines = raw.split("\n");
  // 标题必须以「正文」结尾，否则「## 发布配置（不进入正文）」会被当成正文起点。
  const start = lines.findIndex((line) => /^#{1,3}\s.*正文\s*$/.test(line));
  const slice = start === -1 ? lines : lines.slice(start + 1);
  const body = [];
  for (const line of slice) {
    if (start !== -1 && /^##\s/.test(line) && !/正文/.test(line)) break;
    if (/^\s*!\[/.test(line)) continue; // 图片
    if (/^\s*图源|^\s*图中|^\s*资料[:：]|^\s*模型卡|^\s*来源[:：]/.test(line)) continue; // 图注与来源
    if (/^\s*#[^\s#]/.test(line)) continue; // 话题标签
    if (/^\s*\*\*[^*]+\*\*[:：]/.test(line)) continue; // 发布配置键值
    if (/^\s*<\/?[a-z]/i.test(line)) continue; // 内联 HTML 排版
    body.push(line.replace(/<[^>]+>/g, ""));
  }
  return body.join("\n");
}

function paragraphs(body) {
  return body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function lineOf(raw, index) {
  return raw.slice(0, index).split("\n").length;
}

function checkFile(raw, file) {
  const body = extractBody(raw);
  const findings = [];

  for (const rule of rules) {
    const hits = [...body.matchAll(rule.pattern)]
      .map((h) => h[0])
      .filter((hit) => !(rule.ignore && rule.ignore(hit)));
    if (hits.length > rule.limit) {
      findings.push({
        rule: rule.key,
        count: hits.length,
        limit: rule.limit,
        hint: rule.hint,
        samples: hits.slice(0, 3)
      });
    }
  }

  const paras = paragraphs(body);
  const tail = paras.slice(-2).join("\n");
  if (closingListPattern.test(tail)) {
    findings.push({
      rule: "清单收尾",
      count: 1,
      limit: 0,
      hint: "轮换收尾：留一个具体动作、留一个待验证的疑问，或写完最后一个事实直接停",
      samples: [tail.match(closingListPattern)[0]]
    });
  }

  // 段落长度全部接近，读起来就是模具。允许并鼓励出现一句话独立成段。
  if (paras.length >= 4) {
    const shortest = Math.min(...paras.map((p) => p.length));
    if (shortest > 60) {
      findings.push({
        rule: "段落长度过齐",
        count: paras.length,
        limit: 0,
        hint: `最短段 ${shortest} 字，全文没有短段落；砸一句话独立成段`,
        samples: []
      });
    }
  }

  // 结构词连用：「首先…其次…最后」在同一段接力是模板腔，内容推进不靠结构词。
  const seqHit = paras.find((p) => (
    (p.includes("首先") && p.includes("其次")) ||
    (p.includes("首先") && p.includes("最后")) ||
    (p.includes("其次") && p.includes("最后"))
  ));
  if (seqHit) {
    findings.push({
      rule: "结构词连用",
      count: 1,
      limit: 0,
      hint: "删掉结构词或只留一处，靠内容本身推进",
      samples: [seqHit.replace(/\s+/g, " ").slice(0, 40)]
    });
  }

  // 长句：单句去标点后仍超过 60 字，多为长定语堆叠或一口气塞进过多信息。
  // 先剥掉 URL、markdown 标记与列表符号，避免它们把句长虚增。
  const stripMarkup = (s) => s
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*`>#]/g, "")
    .replace(/^\s*-\s+/, "");
  const sentences = body.split(/[。！？；\n]+/).map((s) => s.trim()).filter(Boolean);
  const longSentences = sentences.filter((s) => stripMarkup(s).replace(/[，、：:]/g, "").length > 60);
  if (longSentences.length > 5) {
    findings.push({
      rule: "长句",
      count: longSentences.length,
      limit: 5,
      hint: "单句过长是长定语堆叠信号，拆开说；去标点后超 60 字的句子别超过 5 句",
      samples: longSentences.slice(0, 3).map((s) => stripMarkup(s).slice(0, 40))
    });
  }

  return { file, findings, bodyLength: body.replace(/\s/g, "").length };
}

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".") || excludedDirectories.has(entry.name)) continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(full)));
    else if (bodyTargets.some((r) => r.test(entry.name)) && !excludedNames.some((r) => r.test(entry.name))) {
      files.push(full);
    }
  }
  return files;
}

const args = process.argv.slice(2);
const targets = args.length ? args.map((a) => path.resolve(a)) : await walk(workspace);

let failed = 0;
for (const file of targets.sort()) {
  const raw = await readFile(file, "utf8");
  const result = checkFile(raw, file);
  const rel = path.relative(workspace, file);
  if (!result.findings.length) {
    console.log(`✓ ${rel}`);
    continue;
  }
  failed += 1;
  console.log(`✗ ${rel}  (正文 ${result.bodyLength} 字)`);
  for (const f of result.findings) {
    const samples = f.samples.length ? `  例：${f.samples.join(" / ")}` : "";
    console.log(`    ${f.rule}  ${f.count} 处（上限 ${f.limit}）${samples}`);
    console.log(`      → ${f.hint}`);
  }
}

console.log(`\n${targets.length} 篇，${failed} 篇需改写。`);
process.exit(failed ? 1 : 0);
