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
  ["02", "02-five-turns.png"],
  ["03", "03-tv-to-film.png"],
  ["04", "04-all-for-the-winner.png"],
  ["05", "05-box-office-run.png"],
  ["06", "06-key-people.png"],
  ["07", "07-style-deepens.png"],
  ["08", "08-creative-control.png"],
  ["09", "09-a-chinese-odyssey.png"],
  ["10", "10-food-god-king-of-comedy.png"],
  ["11", "11-shaolin-soccer.png"],
  ["12", "12-kung-fu-hustle.png"],
  ["13", "13-cj7-transition.png"],
  ["14", "14-director-era.png"],
  ["15", "15-public-relationships.png"],
  ["16", "16-classics-map.png"],
  ["17", "17-popularity.png"],
  ["18", "18-own-view.png"]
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
    "--virtual-time-budget=1100",
    "--window-size=1080,1440",
    `--screenshot=${output}`,
    `${page}?frame=${frame}`
  ], { encoding: "utf8" });
  if (result.status !== 0) throw new Error(result.stderr || `render failed: ${file}`);
}

console.log(outputs.map(([, file]) => path.join(root, "images", file)).join("\n"));
