#!/usr/bin/env node
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { copyFile, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contractPath = path.join(projectRoot, "production-docs", "cover.json");

const sourceByProfile = Object.freeze({
  video: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png",
  youtube_thumbnail_16_9: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png",
  x_video_first_frame_16_9: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png",
  bilibili_home_4_3: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-4x3-1440x1080.png",
  bilibili_profile_16_9: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png",
  douyin_horizontal_4_3: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-4x3-1440x1080.png",
  douyin_vertical_3_4: "assets/cover-concept-zhangxue-chunchun-identity-lock-3x4-20260817.png",
  wechat_channels_vertical_preview_9_16: "assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-9x16-corrected-1080x1920.png",
  xiaohongshu_feed_preview_3_4: "assets/cover-concept-zhangxue-chunchun-identity-lock-3x4-20260817.png"
});

function insideProject(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath)) throw new Error(`非法项目路径: ${relativePath}`);
  const resolved = path.resolve(projectRoot, relativePath);
  if (!resolved.startsWith(`${projectRoot}${path.sep}`)) throw new Error(`路径越出项目目录: ${relativePath}`);
  return resolved;
}

async function sha256(file) {
  return createHash("sha256").update(await readFile(file)).digest("hex");
}

async function writeContract(contract) {
  const temporary = `${contractPath}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(contract, null, 2)}\n`);
  await rename(temporary, contractPath);
}

function exportSource(source, output, { width, height }) {
  if (path.extname(source).toLowerCase() !== ".png") throw new Error(`不是 PNG 概念源: ${source}`);
  if (source.includes(`-${width}x${height}.png`)) return copyFile(source, output);

  const result = spawnSync("magick", [
    source,
    "-resize", `${width}x${height}!`,
    "-strip",
    output
  ], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || `导出 ${path.basename(output)} 失败`);
}

const requestedProfile = process.argv[2] || null;
const contract = JSON.parse(await readFile(contractPath, "utf8"));
const targets = [
  { profile: "video", output: contract.output, qaOwner: contract },
  ...Object.entries(contract.platformVariants || {}).map(([profile, variant]) => ({
    profile,
    output: variant.output,
    qaOwner: variant
  }))
].filter((target) => !requestedProfile || target.profile === requestedProfile);

if (!targets.length) throw new Error(`未知 profile: ${requestedProfile}`);

for (const target of targets) {
  const sourceRelative = sourceByProfile[target.profile];
  if (!sourceRelative) throw new Error(`没有锁定原生概念源: ${target.profile}`);
  const source = insideProject(sourceRelative);
  const output = insideProject(target.output.file);
  const staged = `${output}.${process.pid}.tmp.png`;
  try {
    await exportSource(source, staged, target.output);
    await rename(staged, output);
  } finally {
    await rm(staged, { force: true });
  }
  target.qaOwner.qa = {
    sha256: await sha256(output),
    status: "pending_human_review"
  };
  console.log(`${target.profile}: ${target.output.width}x${target.output.height} ${target.qaOwner.qa.sha256}`);
}

await writeContract(contract);
