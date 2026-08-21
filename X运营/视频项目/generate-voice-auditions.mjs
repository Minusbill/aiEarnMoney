#!/usr/bin/env node
/**
 * Generates labelled Volcengine TTS audition takes without replacing a project's
 * approved narration manifest or main audio track. Secrets remain in the private runtime.
 */
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildPerformanceRequest, performanceRequestFingerprint } from "./generate-narration.mjs";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node generate-voice-auditions.mjs <视频目录> [--spec 项目内相对路径]");
  process.exit(2);
}

function parseArgs(argv) {
  const positional = [];
  let spec = "production-docs/voice-audition.json";
  let reuseExisting = false;
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--spec") {
      spec = argv[++index];
      if (!spec) usage("--spec 缺少路径");
    } else if (arg.startsWith("--spec=")) {
      spec = arg.slice(7);
    } else if (arg === "--reuse-existing") {
      reuseExisting = true;
    } else if (arg.startsWith("--")) {
      usage(`未知参数: ${arg}`);
    } else {
      positional.push(arg);
    }
  }
  if (positional.length !== 1) usage();
  return { project: path.resolve(positional[0]), spec, reuseExisting };
}

function inside(project, relative) {
  if (typeof relative !== "string" || !relative || path.isAbsolute(relative)) throw new Error("试听规格中的路径必须是项目内相对路径");
  const resolved = path.resolve(project, relative);
  if (resolved !== project && !resolved.startsWith(`${project}${path.sep}`)) throw new Error(`路径越出视频目录: ${relative}`);
  return resolved;
}

function safeId(value) {
  const id = String(value || "");
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id)) throw new Error("试听 take id 只能使用字母、数字、_ 或 -");
  return id;
}

async function writeJson(file, value) {
  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

export async function assertAuditionGenerationGate(project, spec = {}) {
  const gate = spec.generationGate;
  if (gate == null) return;
  if (!gate || typeof gate !== "object") {
    throw new Error("voice-audition.generationGate 必须是对象");
  }

  const pilotReviewFile = String(gate.pilotReviewFile || "").trim();
  if (pilotReviewFile) {
    let review;
    try {
      review = JSON.parse(await readFile(inside(project, pilotReviewFile), "utf8"));
    } catch (error) {
      throw new Error(`盲听生成前无法读取代表段签收：${pilotReviewFile}（${error.message}）`);
    }
    const approved = review.verdict === "passed" && review.humanReviewed === true
      && typeof review.reviewer === "string" && review.reviewer.trim()
      && typeof review.reviewedAt === "string" && review.reviewedAt.trim();
    if (!approved) {
      throw new Error("盲听生成前代表段必须完成人工签收；当前不得请求 TTS");
    }
  }

  const auditionApprovalFile = String(gate.auditionApprovalFile || "").trim();
  if (auditionApprovalFile) {
    let approval;
    try {
      approval = JSON.parse(await readFile(inside(project, auditionApprovalFile), "utf8"));
    } catch (error) {
      throw new Error(`盲听生成前无法读取试听授权：${auditionApprovalFile}（${error.message}）`);
    }
    const approved = approval.verdict === "passed" && approval.humanReviewed === true
      && approval.scope === "voice_audition_generation_only"
      && typeof approval.reviewer === "string" && approval.reviewer.trim()
      && typeof approval.reviewedAt === "string" && approval.reviewedAt.trim();
    if (!approved) {
      throw new Error("盲听生成前试听授权必须是已签收的 voice_audition_generation_only；当前不得请求 TTS");
    }
  }

  const coverContractFile = String(gate.coverContractFile || "").trim();
  if (coverContractFile) {
    let cover;
    try {
      cover = JSON.parse(await readFile(inside(project, coverContractFile), "utf8"));
    } catch (error) {
      throw new Error(`盲听生成前无法读取封面签收：${coverContractFile}（${error.message}）`);
    }
    const qa = cover.qa || {};
    const approved = qa.status === "passed"
      && typeof qa.reviewer === "string" && qa.reviewer.trim()
      && typeof qa.reviewedAt === "string" && qa.reviewedAt.trim();
    if (!approved) {
      throw new Error("盲听生成前封面必须完成人工视觉签收；当前不得请求 TTS");
    }
  }
}

export function makeAuditionPerformance({ id, performance = {} } = {}) {
  const normalizedId = safeId(id);
  const source = performance && typeof performance === "object" ? performance : {};
  // The provider's text cache is disabled for auditions, but a per-take section
  // identity makes the requested performance visible in the upstream request too.
  const baseFingerprint = performanceRequestFingerprint({ ...source, sectionId: "" });
  const sectionId = `voice-audition-${normalizedId}-${baseFingerprint.slice(0, 16)}`;
  const next = { ...source, sectionId };
  return {
    performance: next,
    request: {
      providerTextCache: false,
      sectionId,
      performanceFingerprint: performanceRequestFingerprint(next)
    }
  };
}

export function assertDistinctAuditionAudio(takes = []) {
  const seen = new Map();
  for (const take of takes) {
    const sha = String(take?.sha256 || "").trim();
    if (!/^[a-f0-9]{64}$/i.test(sha)) throw new Error(`试听 ${take?.label || take?.id || "候选"} 缺少有效音频 SHA`);
    const previous = seen.get(sha);
    if (previous) {
      throw new Error(`试听候选 ${previous.label} 与 ${take?.label || take?.id || "候选"} 的原始音频 SHA 相同；它们不能构成真实盲听比较`);
    }
    seen.set(sha, { id: String(take?.id || ""), label: String(take?.label || take?.id || "候选") });
  }
}

function runNode(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => { stdout += chunk; });
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `火山 TTS 进程异常退出: ${code}`));
    });
  });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const specPath = inside(options.project, options.spec);
  const spec = JSON.parse(await readFile(specPath, "utf8"));
  await assertAuditionGenerationGate(options.project, spec);
  if (!Array.isArray(spec.takes) || spec.takes.length < 2 || spec.takes.length > 5) {
    throw new Error("voice-audition.takes 必须包含 2–5 个候选音色");
  }
  const input = spec.input || "production-docs/narration.txt";
  const baseManifestPath = inside(options.project, spec.baseManifest || "production-docs/narration.json");
  await readFile(inside(options.project, input), "utf8");
  const baseManifest = JSON.parse(await readFile(baseManifestPath, "utf8"));
  const defaultSpeed = Number(spec.speedRatio);
  if (!Number.isFinite(defaultSpeed)) throw new Error("voice-audition.speedRatio 必须是数值");
  const index = {
    schemaVersion: "1.2",
    status: "generating",
    generatedAt: new Date().toISOString(),
    input,
    sourceTextSha256: "",
    sourceTextHashScope: "normalized_text",
    sourceFileSha256: "",
    speedRatio: defaultSpeed,
    takes: []
  };
  const generator = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "generate-narration.mjs");
  const output = inside(options.project, spec.output || "audio/auditions/index.json");

  for (const take of spec.takes) {
    const id = safeId(take.id);
    const voice = String(take.voice || "").trim();
    if (!voice) throw new Error(`试听 ${id} 缺少 voice`);
    const speed = take.speedRatio == null ? defaultSpeed : Number(take.speedRatio);
    if (!Number.isFinite(speed)) throw new Error(`试听 ${id} 的 speedRatio 必须是数值`);
    const manifestRelative = `audio/auditions/${id}.json`;
    const audioRelative = `audio/auditions/${id}.mp3`;
    const audition = makeAuditionPerformance({
      id,
      performance: take.performance && typeof take.performance === "object" ? take.performance : baseManifest.performance || {}
    });
    const manifest = {
      ...baseManifest,
      voice: { id: voice, label: String(take.label || voice) },
      speedRatio: speed,
      performance: audition.performance,
      ...(Array.isArray(take.performanceSections) ? { performanceSections: take.performanceSections } : {}),
      audition: {
        id,
        label: String(take.label || voice),
        purpose: "blind-listening-comparison",
        request: audition.request
      }
    };
    if (!options.reuseExisting) {
      await writeJson(inside(options.project, manifestRelative), manifest);
      await runNode([
        generator,
        options.project,
        "--input", input,
        "--output", audioRelative,
        "--manifest", manifestRelative,
        "--voice", voice,
        "--speed", String(speed),
        "--force"
      ]);
    }
    const result = JSON.parse(await readFile(inside(options.project, manifestRelative), "utf8"));
    if (options.reuseExisting) {
      if (result.status !== "generated_unreviewed" || !result.measured?.sha256 || !result.sourceTextSha256
        || result.requestPolicy?.providerTextCache !== false || !Array.isArray(result.segments) || !result.segments.length) {
        throw new Error(`试听 ${id} 不能复用：缺少可审计的既有生成记录`);
      }
      const actualSections = Array.isArray(result.performanceSections) ? result.performanceSections : [];
      const expectedSections = Array.isArray(take.performanceSections) ? take.performanceSections : [];
      if (JSON.stringify(actualSections) !== JSON.stringify(expectedSections)) {
        throw new Error(`试听 ${id} 不能复用：章节表演计划与当前规格不一致`);
      }
    }
    if (!index.sourceTextSha256) index.sourceTextSha256 = result.sourceTextSha256 || "";
    if (!index.sourceTextSha256 || index.sourceTextSha256 !== result.sourceTextSha256) {
      throw new Error(`试听 ${id} 的同稿指纹不一致，拒绝混入同一盲听包`);
    }
    if (!index.sourceFileSha256) index.sourceFileSha256 = result.sourceFileSha256 || "";
    if (index.sourceFileSha256 && index.sourceFileSha256 !== result.sourceFileSha256) {
      throw new Error(`试听 ${id} 的原始稿件文件指纹不一致，拒绝混入同一盲听包`);
    }
    index.takes.push({
      id,
      label: String(take.label || voice),
      voice,
      speedRatio: result.speedRatio,
      // Persist the same compiled request intent that produced this take, not the pre-compile spec.
      performance: result.performance || manifest.performance,
      performanceSections: Array.isArray(result.performanceSections) ? result.performanceSections : [],
      request: {
        providerTextCache: result.requestPolicy?.providerTextCache === true,
        sectionId: result.performance?.sectionId || audition.request.sectionId,
        performanceFingerprint: result.requestPolicy?.performanceRequestFingerprint || audition.request.performanceFingerprint
      },
      audioFile: audioRelative,
      sha256: await sha256(inside(options.project, audioRelative)),
      durationSec: result.measured?.durationSec ?? null
    });
  }

  try {
    assertDistinctAuditionAudio(index.takes);
  } catch (error) {
    index.status = "invalid_duplicate_audio_sha";
    index.invalidReason = String(error.message || "试听原始音频重复");
    await writeJson(output, index);
    throw error;
  }
  index.status = "generated";
  await writeJson(output, index);
  console.log(JSON.stringify({ output: path.relative(options.project, output), takes: index.takes.map(({ id, durationSec }) => ({ id, durationSec })) }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
