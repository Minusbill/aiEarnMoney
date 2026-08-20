#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.dirname(fileURLToPath(import.meta.url));
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const page = pathToFileURL(path.join(root, "render_x_card.html")).href;
const output = path.join(root, "images", "01-mrna-melanoma-boundary.png");
const result = spawnSync(chrome, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
  "--run-all-compositor-stages-before-draw", "--virtual-time-budget=700",
  "--window-size=1600,900", `--screenshot=${output}`, page
], { encoding: "utf8" });
if (result.status !== 0) throw new Error(result.stderr || "render failed");
console.log(output);
