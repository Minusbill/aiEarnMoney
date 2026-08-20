#!/usr/bin/env node

import { createHash } from "node:crypto";
import { cp, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const runtimeDir = dirname(fileURLToPath(import.meta.url));
const projectDir = resolve(runtimeDir, "../2026-08-13-宇树科技-深度公司介绍-v2");
const recipesPath = join(projectDir, "production-docs/shot-recipes.json");
const v10CandidateRecipesPath = join(projectDir, "production-docs/candidates/v10-b-product-order/shot-recipes.json");
const destinationRoot = join(runtimeDir, "public/unitree-deep-dive-v5");
const checkOnly = process.argv.includes("--check");

// These sources are real moving evidence used by the runtime. The formal recipes
// list the static fact anchors; this list records the safe derived motion files.
const extraSources = [
  "audio/narration.mp3",
  "audio/auditions/v10-b-product-order.mp3",
  "assets/cover-wechat-channels-1080x1920.png",
  "assets/official-g1-hero-cutout.png",
  "assets/official-go2-product.png",
  "assets/official-b2-industry.jpg",
  "assets/peer-official/ubtech-walker-s-official.mp4",
  "assets/peer-official/dobot-cra-safe-1.10-4.70.mp4",
  "assets/peer-official/dobot-cra-safe-poster.png",
  "assets/peer-official/deeprobotics-x30-safe-poster.png",
  "assets/peer-official/deeprobotics-x30-safe-0.15-2.60-hold-v2.mp4"
];

const sha256 = async (path) => createHash("sha256").update(await readFile(path)).digest("hex");

const recipePaths = (recipes) => recipes.shots.flatMap((shot) => shot.sourceAssets.map((asset) => asset.file));
const unique = (items) => [...new Set(items)].sort();

const main = async () => {
  const [recipes, v10CandidateRecipes] = await Promise.all([
    readFile(recipesPath, "utf8").then(JSON.parse),
    readFile(v10CandidateRecipesPath, "utf8").then(JSON.parse)
  ]);
  const files = unique([...recipePaths(recipes), ...recipePaths(v10CandidateRecipes), ...extraSources]);
  const manifest = [];

  if (!checkOnly) {
    await rm(destinationRoot, { recursive: true, force: true });
  }

  for (const relative of files) {
    const source = resolve(projectDir, relative);
    const destination = resolve(destinationRoot, relative);
    if (!source.startsWith(`${projectDir}/`) || !destination.startsWith(`${destinationRoot}/`)) {
      throw new Error(`不安全的素材路径：${relative}`);
    }
    await stat(source);
    if (!checkOnly) {
      await mkdir(dirname(destination), { recursive: true });
      await cp(source, destination, { force: true });
    }
    await stat(destination);
    const sourceSha256 = await sha256(source);
    const destinationSha256 = await sha256(destination);
    if (sourceSha256 !== destinationSha256) {
      throw new Error(`素材 SHA 不一致：${relative}`);
    }
    manifest.push({ file: relative, sourceSha256, destinationSha256 });
  }

  const manifestPath = join(destinationRoot, "asset-copy-manifest.json");
  if (!checkOnly) {
    await writeFile(manifestPath, `${JSON.stringify({
      schemaVersion: "1.0",
      sourceProject: "X运营/视频项目/2026-08-13-宇树科技-深度公司介绍-v2",
      recipeSources: [
        "production-docs/shot-recipes.json",
        "production-docs/candidates/v10-b-product-order/shot-recipes.json"
      ],
      copiedFor: ["UnitreeDeepDiveMasterV5", "UnitreeDeepDiveMasterV10Candidate"],
      files: manifest
    }, null, 2)}\n`);
  }
  console.log(`${checkOnly ? "verified" : "synced"} ${manifest.length} assets for UnitreeDeepDiveMasterV5`);
};

await main();
