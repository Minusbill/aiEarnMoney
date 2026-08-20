#!/usr/bin/env node

import { createHash } from "node:crypto";
import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspace = path.resolve(scriptDir, "../..");
const roots = ["."];
const excludedDirectories = new Set([
  ".git",
  "node_modules",
  "tmp",
  "output",
  "data",
  "images",
  "__pycache__",
  "fixtures"
]);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (excludedDirectories.has(entry.name) || /^docx-render-/.test(entry.name)) continue;
      files.push(...await walk(absolute));
    } else if (/\.(published|observed)\.json$/.test(entry.name) || /^(发布记录|发布观察|候选台账)\.md$/.test(entry.name)) {
      files.push(absolute);
    }
  }
  return files;
}

function firstString(...values) {
  return values.find((value) => typeof value === "string" && value.trim()) || null;
}

function statusId(url) {
  return String(url || "").match(/\/status\/(\d+)/)?.[1] || null;
}

function snowflakeTime(id) {
  if (!id) return null;
  try {
    const milliseconds = (BigInt(id) >> 22n) + 1288834974657n;
    return new Date(Number(milliseconds)).toISOString();
  } catch {
    return null;
  }
}

function publishedUrlsInMarkdown(file, markdown) {
  if (path.basename(file) === "发布记录.md") {
    const block = markdown.match(/```json[ \t]*\r?\n([\s\S]*?)\r?\n```/);
    if (block) {
      try {
        const record = JSON.parse(block[1]);
        if (record.status === "draft" || record.status === "withdrawn") return [];
        const publicUrl = firstString(record.publicUrl, record.public_url, record.published_url, record.status_url);
        if (publicUrl) return [publicUrl];
      } catch {
        // 历史记录解析失败时保留旧扫描路径，不能因索引重建丢失已知 URL。
      }
    }
  }
  return [...new Set(markdown.match(/https:\/\/x\.com\/memegoai\/status\/\d+/g) || [])];
}

export async function publicationStateByUrl(files) {
  const states = new Map();
  for (const file of files.filter((value) => path.basename(value) === "发布记录.md")) {
    try {
      const markdown = await readFile(file, "utf8");
      const block = markdown.match(/```json[ \t]*\r?\n([\s\S]*?)\r?\n```/);
      if (!block) continue;
      const record = JSON.parse(block[1]);
      const state = record.status === "withdrawn" ? "withdrawn" : record.status === "draft" ? null : "published";
      if (!state) continue;
      const publicUrl = firstString(record.publicUrl, record.public_url, record.published_url, record.status_url);
      const eventAt = state === "withdrawn" ? record.withdrawnAt : record.publishedAt;
      const eventTime = Date.parse(eventAt);
      if (!publicUrl || !Number.isFinite(eventTime)) continue;
      const previous = states.get(publicUrl);
      if (!previous || eventTime > previous.eventTime || (eventTime === previous.eventTime && state === "withdrawn")) {
        states.set(publicUrl, { state, eventTime, artifactDirectory: path.dirname(file) });
      }
    } catch {
      // Existing read errors are still captured in the main scan below.
    }
  }
  return states;
}

export function normalizeText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function fingerprint(entry) {
  const normalized = normalizeText(entry.bodyText);
  const material = [
    normalized || entry.publicUrl,
    entry.quotedPostUrl || "",
    entry.topicKey || ""
  ].join("\0");
  return createHash("sha256").update(material).digest("hex").slice(0, 16);
}

export async function rebuildPublishIndex(outputPath = path.join(scriptDir, "发布索引.json")) {
  const files = (await Promise.all(roots.map((root) => walk(path.join(workspace, root))))).flat();
  const publicationStates = await publicationStateByUrl(files);
  const withdrawnUrls = new Set([...publicationStates]
    .filter(([, state]) => state.state === "withdrawn")
    .map(([publicUrl]) => publicUrl));
  const byUrl = new Map();
  const orphanStructuredRecords = [];
  const readErrors = [];

  for (const file of files) {
    const relative = path.relative(workspace, file);
    const artifactDirectory = path.dirname(relative);

    if (file.endsWith(".md")) {
      try {
        const markdown = await readFile(file, "utf8");
        const urls = publishedUrlsInMarkdown(file, markdown);
        for (const publicUrl of urls) {
          const state = publicationStates.get(publicUrl);
          if (state?.state === "withdrawn" || (state?.state === "published" && state.artifactDirectory !== path.dirname(file))) continue;
          const id = statusId(publicUrl);
          const existing = byUrl.get(publicUrl) || {
            platform: "x",
            account: "@memegoai",
            statusId: id,
            publicUrl,
            publishedAt: snowflakeTime(id),
            topicKey: path.basename(path.dirname(file)),
            artifactDirectory,
            contentKind: null,
            bodyText: null,
            quotedPostUrl: null,
            imageCount: null,
            sourceFiles: []
          };
          if (!existing.sourceFiles.includes(relative)) existing.sourceFiles.push(relative);
          byUrl.set(publicUrl, existing);
        }
      } catch (error) {
        readErrors.push({ path: relative, error: error.message });
      }
      continue;
    }

    let data;
    try {
      data = JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      readErrors.push({ path: relative, error: error.message });
      continue;
    }

    const publicUrl = firstString(data.public_url, data.published_url, data.status_url);
    const state = publicUrl ? publicationStates.get(publicUrl) : null;
    if (publicUrl && (state?.state === "withdrawn" || (state?.state === "published" && state.artifactDirectory !== path.dirname(file)))) continue;
    if (!publicUrl) {
      const bodyText = firstString(data.body_text, data.text, data.published_text, data.body);
      if (bodyText) orphanStructuredRecords.push({ data, relative, artifactDirectory, bodyText });
      continue;
    }

    const id = statusId(publicUrl);
    const existing = byUrl.get(publicUrl) || {
      platform: "x",
      account: null,
      statusId: id,
      publicUrl,
      publishedAt: null,
      topicKey: path.basename(path.dirname(file)),
      artifactDirectory,
      contentKind: null,
      bodyText: null,
      quotedPostUrl: null,
      imageCount: null,
      sourceFiles: []
    };

    existing.account ||= firstString(data.account);
    existing.publishedAt ||= firstString(data.published_at, data.publishedAt, data.verified_at, snowflakeTime(id));
    existing.contentKind ||= firstString(data.content_kind);
    existing.bodyText ||= firstString(data.body_text, data.text, data.published_text, data.body);
    existing.quotedPostUrl ||= firstString(data.quoted_post_url, data.quotedPostUrl);
    if (Number.isInteger(data.image_count)) {
      existing.imageCount = Math.max(existing.imageCount ?? 0, data.image_count);
    }
    if (!existing.sourceFiles.includes(relative)) existing.sourceFiles.push(relative);
    byUrl.set(publicUrl, existing);
  }

  for (const orphan of orphanStructuredRecords) {
    const matches = [...byUrl.values()].filter((entry) => entry.artifactDirectory === orphan.artifactDirectory);
    if (matches.length !== 1) continue;
    const entry = matches[0];
    entry.account ||= firstString(orphan.data.account);
    entry.contentKind ||= firstString(orphan.data.content_kind);
    entry.bodyText ||= orphan.bodyText;
    entry.quotedPostUrl ||= firstString(orphan.data.quoted_post_url, orphan.data.quotedPostUrl);
    if (Number.isInteger(orphan.data.image_count)) {
      entry.imageCount = Math.max(entry.imageCount ?? 0, orphan.data.image_count);
    }
    if (!entry.sourceFiles.includes(orphan.relative)) entry.sourceFiles.push(orphan.relative);
  }

  const entries = [...byUrl.values()]
    .map((entry) => ({ ...entry, fingerprint: fingerprint(entry) }))
    .sort((left, right) => String(right.publishedAt || "").localeCompare(String(left.publishedAt || "")));

  const duplicateFingerprints = Object.entries(Object.groupBy(entries, (entry) => entry.fingerprint))
    .filter(([, group]) => group.length > 1)
    .map(([value, group]) => ({ fingerprint: value, publicUrls: group.map((entry) => entry.publicUrl) }));
  const unmerged = orphanStructuredRecords.filter((orphan) => {
    return [...byUrl.values()].filter((entry) => entry.artifactDirectory === orphan.artifactDirectory).length !== 1;
  });
  const output = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    workspace,
    roots,
    stats: {
      scannedArtifactFiles: files.length,
      indexedPublicUrls: entries.length,
      recordsWithBodyText: entries.filter((entry) => entry.bodyText).length,
      unmergedStructuredRecords: unmerged.length,
      withdrawnUrls: withdrawnUrls.size,
      duplicateFingerprintGroups: duplicateFingerprints.length,
      readErrors: readErrors.length
    },
    duplicateFingerprints,
    readErrors,
    entries
  };

  const temporaryPath = `${outputPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  await rename(temporaryPath, outputPath);
  return output;
}

function isMain() {
  return process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;
}

if (isMain()) {
  const outputPath = path.resolve(process.argv[2] || path.join(scriptDir, "发布索引.json"));
  try {
    const output = await rebuildPublishIndex(outputPath);
    console.log(`PASS: indexed=${output.entries.length} output=${outputPath}`);
  } catch (error) {
    console.error(`ERROR: ${error.message}`);
    process.exitCode = 1;
  }
}
