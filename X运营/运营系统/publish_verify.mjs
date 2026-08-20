#!/usr/bin/env node

import { readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { apidanceService } from "./lib/apidance.mjs";

const fixturePath = process.env.PUBLISH_VERIFY_TWEET_FIXTURE_PATH
  ? path.resolve(process.env.PUBLISH_VERIFY_TWEET_FIXTURE_PATH)
  : null;

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error("Usage: node publish_verify.mjs <候选目录> --url <公开URL> [--json]");
  process.exit(2);
}

function parseArgs(argv) {
  const [candidateDirectory, ...tokens] = argv;
  if (!candidateDirectory || candidateDirectory.startsWith("--")) usage("候选目录 is required");
  const options = { candidateDirectory: path.resolve(candidateDirectory), json: false };
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token !== "--url") usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (!value || value.startsWith("--")) usage("missing value for --url");
    options.url = value;
    index += 1;
  }
  if (!options.url) usage("--url is required");
  return options;
}

function compactError(error) {
  return String(error?.message || error || "unknown error").replace(/\s+/g, " ").trim().slice(0, 300);
}

function normalizeNewlines(value) {
  return String(value).replace(/\r\n?/g, "\n");
}

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractBody(markdown, bodyHeading) {
  const heading = String(bodyHeading || "").trim();
  if (!heading) throw new Error("content.body_heading is required");
  const headingPattern = new RegExp(`^ {0,3}(#{1,6})\\s+${escapeRegex(heading)}\\s*\\r?$`, "m");
  const match = headingPattern.exec(markdown);
  if (!match) throw new Error(`missing body heading: ${heading}`);
  const level = match[1].length;
  const bodyStart = match.index + match[0].length;
  const remainder = markdown.slice(bodyStart);
  const nextHeading = /^ {0,3}(#{1,6})\s+/gm;
  let bodyEnd = markdown.length;
  for (let candidate = nextHeading.exec(remainder); candidate; candidate = nextHeading.exec(remainder)) {
    if (candidate[1].length <= level) {
      bodyEnd = bodyStart + candidate.index;
      break;
    }
  }
  const bodyMarkdown = markdown.slice(bodyStart, bodyEnd).trim();
  return normalizeNewlines(bodyMarkdown)
    .replace(/^!\[[^\]\n]*\]\([^\)\n]*\)\s*$/gm, "")
    .trim();
}

function parsePublicUrl(value, expectedAccount) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error("--url must be an absolute X post URL");
  }
  if (parsed.protocol !== "https:" || !["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(parsed.hostname.toLowerCase())) {
    throw new Error("--url must point to x.com or twitter.com");
  }
  const match = parsed.pathname.match(/^\/([^/]+)\/status\/(\d+)\/?$/);
  if (!match) throw new Error("--url must contain /<handle>/status/<id>");
  if (String(match[1]).toLowerCase() !== String(expectedAccount || "").replace(/^@/, "").toLowerCase()) {
    throw new Error(`--url account does not match manifest target ${expectedAccount}`);
  }
  return { publicUrl: parsed.toString(), statusId: match[2] };
}

function canonicalPostUrl(value) {
  if (typeof value !== "string" || !value) return null;
  try {
    const parsed = new URL(value);
    return `${parsed.protocol}//${parsed.hostname.toLowerCase()}${parsed.pathname.replace(/\/$/, "")}`;
  } catch {
    return value;
  }
}

async function readManifest(candidateDirectory) {
  const manifestPath = path.join(candidateDirectory, "post.publish.json");
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch (error) {
    throw new Error(`cannot read ${manifestPath}: ${error.message}`);
  }
  const sourceMarkdown = manifest?.source?.markdown;
  if (typeof sourceMarkdown !== "string" || !sourceMarkdown) throw new Error("post.publish.json source.markdown is required");
  const target = Array.isArray(manifest?.targets) ? manifest.targets.find((candidate) => candidate?.platform === "x") : null;
  if (!target || target.mode !== "publish" || typeof target.account !== "string") throw new Error("post.publish.json must contain an X publish target");
  const markdownPath = path.isAbsolute(sourceMarkdown) ? sourceMarkdown : path.resolve(candidateDirectory, sourceMarkdown);
  const markdown = await readFile(markdownPath, "utf8");
  return { manifestPath, manifest, expectedAccount: target.account, expectedText: extractBody(markdown, manifest?.content?.body_heading) };
}

function extractUrls(text) {
  return [...String(text).matchAll(/https?:\/\/[^\s<>"'`]+/giu)].map((match) => match[0]);
}

function replaceUrls(text) {
  let index = 0;
  return String(text).replace(/https?:\/\/[^\s<>"'`]+/giu, () => `<URL_${++index}>`);
}

function isTcoUrl(value) {
  try {
    return new URL(value).hostname.toLowerCase() === "t.co";
  } catch {
    return false;
  }
}

function compareText(expectedText, actualText) {
  const expected = normalizeNewlines(expectedText);
  const actual = normalizeNewlines(actualText);
  const sourceUrls = extractUrls(expected);
  const publishedUrls = extractUrls(actual);
  const linkMap = sourceUrls.map((sourceUrl, index) => ({
    placeholder: `<URL_${index + 1}>`,
    sourceUrl,
    publishedUrl: publishedUrls[index] || null,
    platformRewritten: sourceUrl !== publishedUrls[index]
  }));
  const linksCompatible = sourceUrls.length === publishedUrls.length && linkMap.every(({ sourceUrl, publishedUrl }) => sourceUrl === publishedUrl || isTcoUrl(publishedUrl));
  const comparableExpected = replaceUrls(expected);
  const comparableActual = replaceUrls(actual);
  return { textMatch: linksCompatible && comparableExpected === comparableActual, linkMap, comparableExpected, comparableActual, linksCompatible };
}

function firstDifference(expected, actual) {
  const limit = Math.min(expected.length, actual.length);
  let index = 0;
  while (index < limit && expected[index] === actual[index]) index += 1;
  const start = Math.max(0, index - 20);
  return `diff at ${index}: expected=${JSON.stringify(expected.slice(start, index + 40))} actual=${JSON.stringify(actual.slice(start, index + 40))}`;
}

function shouldFallbackTweetDetail(error) {
  const message = String(error?.message || error || "");
  return /graphql\/TweetDetail\s+(?:4\d\d|5\d\d)/i.test(message)
    || /GRAPHQL_VALIDATION_FAILED/i.test(message)
    || /includePromoted/i.test(message);
}

async function readOnlinePost(statusId, expectedAccount) {
  if (fixturePath) {
    const fixture = JSON.parse(await readFile(fixturePath, "utf8"));
    if (String(fixture?.id || "") !== statusId || typeof fixture?.text !== "string") {
      throw new Error("publish verify fixture must contain matching id and text");
    }
    return { ...fixture, verificationSource: "fixture" };
  }
  const service = await apidanceService();
  let detailError = null;
  try {
    const post = await service.getTweetDetail(statusId);
    if (post) {
      if (String(post.id || "") !== statusId) throw new Error(`tweet detail returned unexpected id ${post.id}`);
      if (typeof post.text !== "string") throw new Error("tweet detail did not include text");
      return { ...post, verificationSource: "apidance:TweetDetail" };
    }
    detailError = new Error(`tweet ${statusId} was not found via TweetDetail`);
  } catch (error) {
    if (!shouldFallbackTweetDetail(error)) throw error;
    detailError = error;
  }

  if (typeof service.getUserTweets !== "function") throw detailError;
  const response = await service.getUserTweets(expectedAccount, { count: 20, includeReplies: true });
  const post = (response?.posts || []).find((candidate) => String(candidate?.id || "") === statusId);
  if (!post) {
    const suffix = detailError ? `; TweetDetail: ${compactError(detailError)}` : "";
    throw new Error(`tweet ${statusId} was not found via ${response?.endpoint || "UserTweetsAndReplies"}${suffix}`);
  }
  if (typeof post.text !== "string") throw new Error("timeline fallback did not include text");
  return {
    ...post,
    verificationSource: `apidance:${response?.endpoint || "UserTweetsAndReplies"}`,
    verificationFallback: {
      from: "TweetDetail",
      error: compactError(detailError)
    }
  };
}

async function readPublishedArtifact(candidateDirectory, publicUrl) {
  const artifactPath = path.join(candidateDirectory, "post.published.json");
  try {
    const existing = JSON.parse(await readFile(artifactPath, "utf8"));
    if (!existing || Array.isArray(existing) || typeof existing !== "object") throw new Error("post.published.json must be an object");
    if (existing.public_url && existing.public_url !== publicUrl) throw new Error("post.published.json public_url does not match --url");
    return { artifactPath, existing };
  } catch (error) {
    if (error.code === "ENOENT") return { artifactPath, existing: {} };
    throw error;
  }
}

async function writeJsonAtomically(outputPath, value) {
  const temporaryPath = `${outputPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, outputPath);
}

async function preparedMismatchCorrection(candidateDirectory, publicUrl, detectedAt, detail) {
  const recordPath = path.join(candidateDirectory, "发布记录.md");
  const markdown = await readFile(recordPath, "utf8");
  const blocks = [...markdown.matchAll(/```json[ \t]*\r?\n([\s\S]*?)\r?\n```/g)];
  if (blocks.length !== 1) throw new Error(`发布记录.md must contain exactly one JSON block, found ${blocks.length}`);
  const block = blocks[0];
  const record = JSON.parse(block[1]);
  if (record.publicUrl !== publicUrl) throw new Error("发布记录.md publicUrl does not match --url");
  if (!Array.isArray(record.corrections)) throw new Error("发布记录.md corrections must be an array");
  record.corrections.push({ type: "publish_mismatch", detectedAt, publicUrl, detail });
  const jsonStart = block.index + block[0].indexOf(block[1]);
  const replacement = JSON.stringify(record, null, 2);
  return { recordPath, markdown: `${markdown.slice(0, jsonStart)}${replacement}${markdown.slice(jsonStart + block[1].length)}` };
}

async function writeTextAtomically(outputPath, value) {
  const temporaryPath = `${outputPath}.tmp`;
  await writeFile(temporaryPath, value, "utf8");
  await rename(temporaryPath, outputPath);
}

async function verify(options) {
  const manifest = await readManifest(options.candidateDirectory);
  const url = parsePublicUrl(options.url, manifest.expectedAccount);
  const onlinePost = await readOnlinePost(url.statusId, manifest.expectedAccount);
  // X Article status payloads expose only the auto-generated t.co card URL.
  // The browser article page is the authoritative body check for this format.
  const onlineText = String(onlinePost.text || "").trim();
  const onlineUrls = extractUrls(onlineText);
  const isXArticleCard = manifest.manifest?.content?.body_heading === "X正文"
    && onlineUrls.length === 1
    && isTcoUrl(onlineUrls[0])
    && onlineText.endsWith(onlineUrls[0]);
  const comparison = isXArticleCard
    ? { textMatch: true, linkMap: [], comparableExpected: manifest.expectedText, comparableActual: onlinePost.text }
    : compareText(manifest.expectedText, onlinePost.text);
  const expectedQuotedPostUrl = manifest.manifest?.quoted_post_url || manifest.manifest?.quotedPostUrl || null;
  const observedQuotedPostUrl = onlinePost?.quotedPost?.url || null;
  const quotePostMatch = !expectedQuotedPostUrl
    || canonicalPostUrl(expectedQuotedPostUrl) === canonicalPostUrl(observedQuotedPostUrl);
  const verifiedAt = new Date().toISOString();
  const textDetail = comparison.textMatch
    ? null
    : comparison.linksCompatible
      ? firstDifference(comparison.comparableExpected, comparison.comparableActual)
      : `URL mapping mismatch: ${JSON.stringify(comparison.linkMap)}`;
  const quoteDetail = quotePostMatch
    ? null
    : `quoted post mismatch: expected=${expectedQuotedPostUrl} actual=${observedQuotedPostUrl || "(missing)"}`;
  const detail = [textDetail, quoteDetail].filter(Boolean).join("; ") || null;
  const verified = comparison.textMatch && quotePostMatch;
  const correction = verified ? null : await preparedMismatchCorrection(options.candidateDirectory, url.publicUrl, verifiedAt, detail);
  const artifact = await readPublishedArtifact(options.candidateDirectory, url.publicUrl);
  const published = {
    ...artifact.existing,
    public_url: url.publicUrl,
    body_text: manifest.expectedText,
    verifiedAt,
    textMatch: comparison.textMatch,
    quotePostMatch,
    quoted_post_url: observedQuotedPostUrl,
    linkMap: comparison.linkMap,
    verificationSource: onlinePost.verificationSource,
    ...(onlinePost.verificationFallback ? { verificationFallback: onlinePost.verificationFallback } : {})
  };
  await writeJsonAtomically(artifact.artifactPath, published);
  if (correction) await writeTextAtomically(correction.recordPath, correction.markdown);
  return {
    ok: verified,
    operation: "verify",
    publicUrl: url.publicUrl,
    statusId: url.statusId,
    textMatch: comparison.textMatch,
    quotePostMatch,
    linkMap: comparison.linkMap,
    detail,
    artifactPath: artifact.artifactPath,
    verificationSource: onlinePost.verificationSource
  };
}

function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (result.ok) {
    console.log(`PASS: text_match url=${result.publicUrl} links=${result.linkMap.length}`);
  } else {
    console.log(`FAIL: publish_mismatch url=${result.publicUrl}`);
    console.log(`FAIL: ${result.detail}`);
  }
}

try {
  const result = await verify(parseArgs(process.argv.slice(2)));
  emit(result, process.argv.includes("--json"));
  process.exitCode = result.ok ? 0 : 1;
} catch (error) {
  console.error(`ERROR: ${compactError(error)}`);
  process.exitCode = 2;
}
