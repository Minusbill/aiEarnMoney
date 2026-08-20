#!/usr/bin/env node
/**
 * Produces one unaltered official-page crop for the v13 visual review.
 * The crop keeps the High-Flyer page pixels intact; it only selects a
 * readable 16:9 region from a 2x public capture.
 */
import { execFile as execFileCallback } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFile = promisify(execFileCallback);
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(projectRoot, "ui-capture/high-flyer-history-2019-hidpi/full.png");
const outputRoot = path.join(projectRoot, "assets/pilot-v13");
const output = path.join(outputRoot, "high-flyer-history-2019-official.png");

await mkdir(outputRoot, { recursive: true });
await execFile("magick", [
  source,
  "-crop", "2440x1374+0+0",
  "+repage",
  "-resize", "1920x1080!",
  output
]);

console.log(JSON.stringify({
  source: path.relative(projectRoot, source),
  output: path.relative(projectRoot, output),
  crop: "2440x1374+0+0",
  resize: "1920x1080!",
  boundary: "No page text, color, typeface, or layout is redrawn."
}, null, 2));
