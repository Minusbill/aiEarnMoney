#!/usr/bin/env node
/**
 * Exports review-ready crops from 2x public-page captures. Each output only
 * selects and resamples source pixels; page copy, type, color, and layout are
 * never recreated. The Zhejiang crop stops before later page commentary so its
 * use is limited to the education and machine-vision record.
 */
import { execFile as execFileCallback } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(projectRoot, "assets", "official-pages");

const crops = [
  {
    id: "high-flyer-history-2020-official",
    source: "ui-capture/high-flyer-history-2020-hidpi/full.png",
    crop: "2880x1620+0+0",
    output: "high-flyer-history-2020-official.png",
    boundary: "2020 official page: navigation, year, Firefly I title, and page copy."
  },
  {
    id: "high-flyer-history-2021-official",
    source: "ui-capture/high-flyer-history-2021-hidpi/full.png",
    crop: "2880x1620+0+0",
    output: "high-flyer-history-2021-official.png",
    boundary: "2021 official page: navigation, year, Firefly II title, and page copy."
  },
  {
    id: "deepseek-v2-github-header-official",
    source: "ui-capture/deepseek-v2-github-hidpi/full.png",
    crop: "2560x1440+0+0",
    output: "deepseek-v2-github-header-official.png",
    boundary: "DeepSeek-V2 repository header, brand mark, and actual README title only."
  },
  {
    id: "deepseek-v3-github-header-official",
    source: "ui-capture/deepseek-v3-github-hidpi/full.png",
    crop: "2560x1440+0+0",
    output: "deepseek-v3-github-header-official.png",
    boundary: "DeepSeek-V3 repository header and actual README entry only."
  },
  {
    id: "zju-liangwenfeng-education-record-official",
    source: "ui-capture/zju-liangwenfeng-alumni-hidpi/full.png",
    crop: "2300x400+800+1900",
    output: "zju-liangwenfeng-education-record-official.png",
    boundary: "Zhejiang University page: original education record only; it is intentionally kept at its native wide aspect ratio."
  }
];

await mkdir(outputRoot, { recursive: true });
for (const asset of crops) {
  const source = path.join(projectRoot, asset.source);
  const output = path.join(outputRoot, asset.output);
  const transform = asset.id === "zju-liangwenfeng-education-record-official"
    ? ["-crop", asset.crop, "+repage"]
    : ["-crop", asset.crop, "+repage", "-resize", "1920x1080!"];
  await execFile("magick", [source, ...transform, "-strip", "-define", "png:exclude-chunk=date", output]);
  console.log(JSON.stringify({
    id: asset.id,
    source: asset.source,
    output: path.relative(projectRoot, output),
    crop: asset.crop,
    resize: asset.id === "zju-liangwenfeng-education-record-official" ? "none" : "1920x1080!",
    boundary: asset.boundary
  }));
}
