import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The existing provider loads its protected runtime configuration from this service root.
process.chdir("/Users/bill/mygit/memesearch");
const { synthesizeTts } = await import("/Users/bill/mygit/memesearch/server/services/ttsProviderService.js");

const directory = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await readFile(path.join(directory, "narration-video-60s.json"), "utf8"));
const outputDirectory = path.join(directory, "audio", "openrouter-60s-zhixingnv2");

await mkdir(outputDirectory, { recursive: true });

for (const block of manifest.blocks) {
  const output = path.join(outputDirectory, `block-${block.id}.mp3`);
  try {
    const existing = await stat(output);
    if (existing.size > 0) {
      console.log(JSON.stringify({ block: block.id, skipped: true, bytes: existing.size, output }));
      continue;
    }
  } catch {
    // A missing output must be synthesized; other errors surface from writeFile below.
  }

  const result = await synthesizeTts({
    userId: "video-narration",
    text: block.text,
    surface: "video-narration",
    intent: "technical_explainer",
    voice: manifest.audio.voice,
    characterId: "openrouter-video-narration",
    speedRatio: manifest.audio.speedRatio
  });

  await writeFile(output, result.audioBuffer);
  console.log(JSON.stringify({
    block: block.id,
    voice: result.voice?.label || "",
    chars: result.textStats?.ttsChars || 0,
    bytes: result.audioBuffer.length,
    output
  }));
}
