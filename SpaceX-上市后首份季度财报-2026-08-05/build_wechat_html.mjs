import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const directory = path.dirname(fileURLToPath(import.meta.url));
const markdownPath = path.join(directory, "公众号发布稿.md");
const htmlPath = path.join(directory, "公众号粘贴版.html");
const blocksPath = path.join(directory, "公众号粘贴块.json");
const markdown = await readFile(markdownPath, "utf8");
const marker = "## 公众号正文";
const body = markdown.slice(markdown.indexOf(marker) + marker.length).trim();
const imagePattern = /!\[([^\]]*)\]\(([^)]+)\)/g;

const chunks = [];
const images = [];
let cursor = 0;
for (const match of body.matchAll(imagePattern)) {
  chunks.push(body.slice(cursor, match.index).trim());
  images.push({ alt: match[1], source: match[2] });
  cursor = match.index + match[0].length;
}
chunks.push(body.slice(cursor).trim());

function inlineStyles(fragment) {
  return fragment
    .replace(/<h2\b[^>]*>/g, '<h3 style="margin:2em 0;padding-left:18px;border-left:5px solid rgb(21,65,251);font-size:22px;font-weight:700;line-height:2em;color:rgba(0,0,0,.87);background-image:linear-gradient(to right,rgba(21,65,251,.15) 10%,rgb(248,249,250) 50%,rgb(255,255,255) 100%);border-radius:3px;letter-spacing:0;">')
    .replace(/<\/h2>/g, "</h3>")
    .replace(/<h3\b[^>]*>/g, (tag) => tag.includes("border-left") ? tag : '<h3 style="margin:38px 0 14px;font-size:18px;line-height:1.8;font-weight:700;color:#111318;letter-spacing:0;">')
    .replace(/<p>/g, '<p style="margin:0 0 16px;font-size:16px;line-height:2;color:#202124;letter-spacing:0;">')
    .replace(/<strong>/g, '<strong style="font-weight:700;color:#111318;">')
    .replace(/<em>/g, '<em style="color:#737984;">')
    .replace(/<ol>/g, '<ol style="margin:0 0 22px;padding-left:24px;font-size:14px;line-height:1.9;color:#4f5661;">')
    .replace(/<li>/g, '<li style="margin:0 0 7px;padding-left:2px;">')
    .replace(/<a /g, '<a style="color:#1e63d5;text-decoration:none;word-break:break-all;" ')
    .replace(/<hr\s*\/?>/g, '<hr style="height:1px;border:0;background:#d9dde5;margin:38px 0;">');
}

const blocks = [];
for (const [index, chunk] of chunks.entries()) {
  const stdout = execFileSync("pandoc", ["-f", "gfm+raw_html", "-t", "html", "--wrap=none"], {
    input: chunk,
    maxBuffer: 2_000_000,
    encoding: "utf8",
  });
  const html = inlineStyles(stdout.trim());
  const plain = html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  blocks.push({ index, html, plain });
}

await writeFile(blocksPath, `${JSON.stringify({ blocks, images }, null, 2)}\n`, "utf8");

const articleHtml = blocks.map((block, index) => {
  const image = images[index];
  const media = image
    ? `<img src="${image.source}" alt="${image.alt}" style="display:block;width:100%;height:auto;margin:24px auto 8px;border:0;">`
    : "";
  return `${block.html}${media}`;
}).join("\n");

const page = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SpaceX公众号粘贴版</title></head>
<body style="margin:0;background:#eef1f5;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif;color:#202124;letter-spacing:0;">
<div style="padding:12px 16px;background:#111318;color:#fff;font-size:14px;">SpaceX公众号发布预览 · 6张正文图片</div>
<article id="article" style="box-sizing:border-box;max-width:677px;margin:0 auto;padding:28px 22px 64px;background:#fff;">${articleHtml}</article>
</body></html>`;

await writeFile(htmlPath, page, "utf8");
console.log(`PASS: ${htmlPath}`);
console.log(`blocks=${blocks.length} images=${images.length}`);
