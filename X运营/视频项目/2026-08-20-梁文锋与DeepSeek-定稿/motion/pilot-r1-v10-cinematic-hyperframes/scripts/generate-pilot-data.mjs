import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const compositionDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const projectDir = resolve(compositionDir, "../..");
const captions = JSON.parse(await readFile(resolve(projectDir, "production-docs/captions.json"), "utf8"));

const sourceStartSec = 58.04;
const sourceEndSec = 90.594;
const tailHoldSec = 0.55;
const cues = captions.segments
  .filter((cue) => cue.endSec > sourceStartSec && cue.startSec < sourceEndSec)
  .map((cue) => [
    Number(Math.max(0, cue.startSec - sourceStartSec).toFixed(3)),
    Number((Math.min(sourceEndSec, cue.endSec) - sourceStartSec).toFixed(3)),
    cue.text
  ]);

const generated = `// Generated from production-docs/captions.json; ASR remains timing-only.\nwindow.__PILOT_CAPTION_CUES = ${JSON.stringify(cues, null, 2)};\nwindow.__PILOT_META = ${JSON.stringify({
  sourceStartSec,
  sourceEndSec,
  tailHoldSec,
  durationSec: Number((sourceEndSec - sourceStartSec + tailHoldSec).toFixed(3))
}, null, 2)};\n`;

await writeFile(resolve(compositionDir, "pilot.generated.js"), generated);
console.log(JSON.stringify({ cueCount: cues.length, firstCue: cues[0], lastCue: cues.at(-1) }, null, 2));
