#!/usr/bin/env node
/** Deterministically derives spoken text from the reviewed Markdown script. */
import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node narration-from-script.mjs <script.md> <narration.txt> [--check]");
  process.exit(2);
}

export function narrationFromScript(raw) {
  const lines = String(raw || "").replace(/\r\n/g, "\n").split("\n");
  const firstSection = lines.findIndex((line) => /^##\s+(?:\d{2}\b|正文\s*$)/.test(line.trim()));
  if (firstSection < 0) throw new Error("script.md 缺少 ## 00… 或 ## 正文 起点");
  const output = [];
  let seenSection = false;
  for (const line of lines.slice(firstSection)) {
    const trimmed = line.trim();
    if (/^##\s+/.test(trimmed)) {
      if (seenSection) output.push("", "---", "");
      seenSection = true;
      continue;
    }
    // Scene directions are reviewed production notes, never TTS wording.
    if (/^画面\s*[：:]/u.test(trimmed)) continue;
    output.push(line.replace(/\s+$/u, ""));
  }
  const normalized = output
    .join("\n")
    .replace(/\n(?:\s*---\s*\n\s*){2,}/g, "\n\n---\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\s*---\s*\n+/, "")
    .replace(/\n+\s*---\s*$/, "")
    .trim();
  if (normalized.length < 20) throw new Error("派生旁白过短，拒绝写入");
  return `${normalized}\n`;
}

export async function syncNarration({ scriptFile, narrationFile, check = false }) {
  const expected = narrationFromScript(await readFile(scriptFile, "utf8"));
  let current = "";
  try {
    current = await readFile(narrationFile, "utf8");
  } catch (error) {
    if (check || error.code !== "ENOENT") throw error;
  }
  if (current === expected) return { changed: false, narrationFile };
  if (check) throw new Error("narration.txt 与 script.md 的确定性派生结果不一致");
  const temporary = `${narrationFile}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, expected);
  await rename(temporary, narrationFile);
  return { changed: true, narrationFile };
}

function parseArgs(argv) {
  const check = argv.includes("--check");
  const positional = argv.filter((arg) => arg !== "--check");
  if (positional.length !== 2 || positional.some((arg) => arg.startsWith("--"))) usage();
  return { scriptFile: path.resolve(positional[0]), narrationFile: path.resolve(positional[1]), check };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncNarration(parseArgs(process.argv.slice(2)))
    .then(({ changed, narrationFile }) => console.log(`${changed ? "UPDATED" : "PASS"}: ${narrationFile}`))
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
