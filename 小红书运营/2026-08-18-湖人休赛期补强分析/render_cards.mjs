#!/usr/bin/env node
import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const page = pathToFileURL(path.join(root, "render_cards.html")).href;
const outputs = [
  ["01", "01-cover.png"],
  ["02", "02-baseline.png"],
  ["03", "03-moves.png"],
  ["04", "04-depth-chart.png"],
  ["05", "05-kessler.png"],
  ["06", "06-lineups.png"],
  ["07", "07-west-tier.png"],
  ["08", "08-x-factors.png"]
];

mkdirSync(path.join(root, "images"), { recursive: true });

for (const [frame, file] of outputs) {
  const output = path.join(root, "images", file);
  const result = spawnSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    "--run-all-compositor-stages-before-draw",
    "--virtual-time-budget=900",
    "--window-size=1080,1440",
    `--screenshot=${output}`,
    `${page}?frame=${frame}`
  ], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || `render failed: ${file}`);
}

console.log(outputs.map(([, file]) => path.join(root, "images", file)).join("\n"));
