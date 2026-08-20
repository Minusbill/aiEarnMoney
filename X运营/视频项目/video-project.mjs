#!/usr/bin/env node
/** Project lifecycle helpers. They never publish or invoke network services. */
import { cp, mkdir, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkProject, formatGateReport } from "./video-gate.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const templates = path.join(moduleDir, "templates");

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node video-project.mjs <init|status|handoff> <视频目录>");
  process.exit(2);
}

function parseArgs(argv) {
  const [command, project, ...rest] = argv;
  if (!['init', 'status', 'handoff'].includes(command) || !project || rest.length) usage();
  return { command, project: path.resolve(project) };
}

async function atomicText(file, text) {
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, text);
  await rename(temp, file);
}

async function initialize(project) {
  try {
    const entries = await readdir(project);
    if (entries.length) throw new Error("目标目录已存在且非空；init 不会覆盖现有视频项目");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  await mkdir(project, { recursive: true });
  await mkdir(path.join(project, "production-docs"), { recursive: true });
  await mkdir(path.join(project, "audio"), { recursive: true });
  await mkdir(path.join(project, "final", "pilot"), { recursive: true });
  const copies = [
    ["status.md", "status.md"],
    ["failure-log.md", "failure-log.md"],
    ["framework.json", "production-docs/framework.json"],
    ["type-study.md", "production-docs/type-study.md"],
    ["motion-thesis.md", "production-docs/motion-thesis.md"],
    ["script.md", "production-docs/script.md"],
    ["script-review.md", "production-docs/script-review.md"],
    ["cover.json", "production-docs/cover.json"],
    ["distribution.json", "production-docs/distribution.json"],
    ["beat-map.md", "production-docs/beat-map.md"],
    ["scene-plan.md", "production-docs/scene-plan.md"],
    ["asset-manifest.md", "production-docs/asset-manifest.md"],
    ["shot-recipes.json", "production-docs/shot-recipes.json"],
    ["reference-study.json", "production-docs/reference-study.json"],
    ["voice-audition.json", "production-docs/voice-audition.json"],
    ["narration.json", "production-docs/narration.json"],
    ["narration.txt", "production-docs/narration.txt"],
    ["timeline.json", "production-docs/timeline.json"],
    ["captions.json", "production-docs/captions.json"],
    ["sfx-map.json", "production-docs/sfx-map.json"],
    ["frame-review.md", "production-docs/frame-review.md"],
    ["final-review.json", "production-docs/final-review.json"],
    ["repair-register.json", "production-docs/repair-register.json"],
    ["failure-entry.md", "production-docs/failure-entry.md"],
    ["pilot", "production-docs/pilot"],
    ["pilot-shot-recipes.json", "production-docs/pilot/shot-recipes.json"],
    ["tts-review.json", "audio/tts-review.json"]
  ];
  for (const [from, to] of copies) await cp(path.join(templates, from), path.join(project, to), { recursive: true, errorOnExist: true });
  const result = await checkProject(project, { writeState: true });
  console.log(`${formatGateReport(result)}\n\n已创建模板。先填写 framework.json，然后从步骤 0 开始。`);
}

async function status(project) {
  const result = await checkProject(project, { writeState: true });
  console.log(formatGateReport(result));
}

async function handoff(project) {
  const result = await checkProject(project, { writeState: true });
  const current = result.state.currentContiguousStep;
  const next = result.runbook.steps.find((step) => step.id === current + 1);
  const failed = result.state.steps.find((step) => step.status === "failed");
  const document = [
    "# Workflow Handoff (generated)",
    "",
    `生成时间：${result.state.checkedAt}`,
    `runbook：${result.state.runbook.id}@${result.state.runbook.version}`,
    `连续完成：步骤 ${current}`,
    `下一步：${next ? `${next.id} ${next.name}` : "无（已到终点或需人工复盘）"}`,
    "",
    "## 当前机器证据",
    "",
    ...result.state.steps.map((step) => `- ${String(step.id).padStart(2, "0")} ${step.status}: ${step.name}${step.missing?.length ? ` (${step.missing.join("；")})` : ""}`),
    "",
    "## 人工边界",
    "",
    "- 机器通过不等于事实、试听或版式通过。对应结构化 review 必须写时间码、姓名和结论。",
    "- 本文件由脚本生成，不覆盖人工维护的 HANDOFF.md。",
    ""
  ].join("\n");
  const output = path.join(project, "HANDOFF.generated.md");
  await atomicText(output, document);
  console.log(`已生成 ${output}`);
}

const options = parseArgs(process.argv.slice(2));
try {
  if (options.command === "init") await initialize(options.project);
  else if (options.command === "status") await status(options.project);
  else await handoff(options.project);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
