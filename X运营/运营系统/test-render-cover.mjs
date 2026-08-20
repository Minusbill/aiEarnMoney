#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { checkCoverContract } from "./cover-check.mjs";
import { renderCover } from "./render-cover.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const execFile = promisify(execFileCallback);
const sha256 = async (file) => createHash("sha256").update(await readFile(file)).digest("hex");
const sourceAssets = path.join(moduleDir, "fixtures", "cover-check", "valid", "assets");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-render-cover-test-"));

try {
  await cp(sourceAssets, path.join(root, "assets"), { recursive: true });
  const cases = [
    { kind: "product_explainer", channel: "video", output: "assets/product.png", width: 1920, height: 1080, lines: ["OpenRouter API", "怎么少接一层？"] },
    { kind: "evidence", channel: "article", output: "assets/evidence.png", width: 2400, height: 960, lines: ["一张官方图", "说明什么？"] },
    { kind: "founder_story", channel: "video", output: "assets/story.png", width: 1920, height: 1080, lines: ["产品背后", "有哪条线索？"] }
  ];
  for (const testCase of cases) {
    const contract = {
      schemaVersion: "1.0",
      channel: testCase.channel,
      topicClass: testCase.kind === "evidence" ? "serious_fact" : "light_product",
      headline: testCase.lines.join(""),
      subtitle: "一条可追溯的封面解释。",
      visualMetaphor: "概念层与事实层明确分开。",
      verifiedClaims: [{ claim: "官方产品页公开展示该功能。", source: "https://example.com/product", sourceType: "official" }],
      characterMode: "none",
      layout: { kind: testCase.kind, eyebrow: "隔离渲染测试", factLabel: "官方事实画面", headlineLines: testCase.lines },
      officialAssets: [{ file: "assets/official.png", source: "https://example.com/product", role: "官方事实画面" }],
      conceptAssets: [],
      evidenceBoundary: "这张封面不证明产品实际效果。",
      output: { file: testCase.output, width: testCase.width, height: testCase.height },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    };
    const contractPath = path.join(root, `${testCase.kind}.json`);
    await writeFile(contractPath, `${JSON.stringify(contract, null, 2)}\n`);
    await renderCover({ root, contractPath, profile: testCase.channel });
    const result = await checkCoverContract({ root, contractPath, profile: testCase.channel });
    assert.equal(result.ok, true, `${testCase.kind}: ${result.message}`);
    const rendered = JSON.parse(await readFile(contractPath, "utf8"));
    assert.equal(rendered.qa.status, "pending_human_review");
    assert.match(rendered.qa.sha256, /^[a-f0-9]{64}$/);
  }
  const rootContractPath = path.join(root, "product_explainer.json");
  const platformContract = JSON.parse(await readFile(rootContractPath, "utf8"));
  platformContract.schemaVersion = "1.1";
  platformContract.platformVariants = {
    bilibili_home_4_3: {
      placement: "B站首页推荐封面",
      layout: {
        kind: "product_explainer",
        eyebrow: "隔离渲染测试",
        factLabel: "官方事实画面",
        headlineLines: ["OpenRouter API", "怎么少接一层？"]
      },
      recomposition: {
        strategy: "recompose",
        titleSafeArea: { x: 0.07, y: 0.14, width: 0.57, height: 0.34 },
        factSafeArea: { x: 0.07, y: 0.66, width: 0.42, height: 0.22 }
      },
      output: { file: "assets/product-bilibili-home.png", width: 1440, height: 1080 },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    },
    douyin_vertical_3_4: {
      placement: "抖音竖封面",
      layout: {
        kind: "product_explainer",
        eyebrow: "隔离渲染测试",
        factLabel: "官方事实画面",
        headlineLines: ["OpenRouter API", "怎么少接一层？"]
      },
      recomposition: {
        strategy: "recompose",
        titleSafeArea: { x: 0.07, y: 0.12, width: 0.86, height: 0.27 },
        factSafeArea: { x: 0.07, y: 0.43, width: 0.86, height: 0.18 }
      },
      output: { file: "assets/product-douyin-vertical.png", width: 1080, height: 1440 },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    },
    wechat_channels_vertical_preview_9_16: {
      placement: "视频号竖版正片首帧预览候选",
      layout: {
        kind: "product_explainer",
        eyebrow: "隔离渲染测试",
        factLabel: "官方事实画面",
        headlineLines: ["OpenRouter API", "怎么少接一层？"]
      },
      recomposition: {
        strategy: "recompose",
        titleSafeArea: { x: 0.07, y: 0.1, width: 0.86, height: 0.27 },
        factSafeArea: { x: 0.06, y: 0.46, width: 0.54, height: 0.45 },
        subjectSafeArea: { x: 0.62, y: 0.46, width: 0.36, height: 0.45 }
      },
      output: { file: "assets/product-wechat-channels-vertical.png", width: 1080, height: 1920 },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    }
  };
  await writeFile(rootContractPath, `${JSON.stringify(platformContract, null, 2)}\n`);
  for (const profile of ["bilibili_home_4_3", "douyin_vertical_3_4", "wechat_channels_vertical_preview_9_16"]) {
    await renderCover({ root, contractPath: rootContractPath, profile });
    const result = await checkCoverContract({ root, contractPath: rootContractPath, profile });
    assert.equal(result.ok, true, `${profile}: ${result.message}`);
    assert.equal(result.target.qa.status, "pending_human_review");
    assert.match(result.target.qa.sha256, /^[a-f0-9]{64}$/);
  }
  const rejected = JSON.parse(await readFile(path.join(root, "evidence.json"), "utf8"));
  rejected.characterMode = "chunchun";
  await writeFile(path.join(root, "rejected.json"), `${JSON.stringify(rejected, null, 2)}\n`);
  await assert.rejects(
    () => renderCover({ root, contractPath: path.join(root, "rejected.json"), profile: "article" }),
    /纯纯|evidence/
  );
  const contained = JSON.parse(await readFile(rootContractPath, "utf8"));
  contained.topicClass = "serious_tech_explainer";
  contained.characterMode = "chunchun";
  contained.conceptAssets = [{ file: "assets/official.png", role: "纯纯主持人概念层，不是事实证据。" }];
  contained.officialAssets[0].fit = "contain";
  contained.output = { file: "assets/product-contained.png", width: 1920, height: 1080 };
  contained.qa = { sha256: "0".repeat(64), status: "pending_human_review" };
  delete contained.platformVariants;
  const containedPath = path.join(root, "contained.json");
  await writeFile(containedPath, `${JSON.stringify(contained, null, 2)}\n`);
  await renderCover({ root, contractPath: containedPath, profile: "video" });
  const containedResult = await checkCoverContract({ root, contractPath: containedPath, profile: "video" });
  assert.equal(containedResult.ok, true, containedResult.message);

  await execFile("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=c=white@0.0:s=320x640,format=rgba", "-frames:v", "1", "-y", path.join(root, "assets", "official-alpha.png")]);
  await execFile("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=c=white@0.0:s=320x640,format=rgba", "-frames:v", "1", "-y", path.join(root, "assets", "concept-alpha.png")]);
  const cutoutGroup = JSON.parse(await readFile(rootContractPath, "utf8"));
  cutoutGroup.schemaVersion = "1.3";
  cutoutGroup.topicClass = "serious_tech_explainer";
  cutoutGroup.characterMode = "chunchun";
  cutoutGroup.layout.presentation = "cutout_group";
  const officialAlphaSha = await sha256(path.join(root, "assets", "official-alpha.png"));
  const conceptAlphaSha = await sha256(path.join(root, "assets", "concept-alpha.png"));
  cutoutGroup.officialAssets = [0, 1].map((index) => ({
    ...cutoutGroup.officialAssets[0],
    file: "assets/official-alpha.png",
    fit: "contain",
    evidenceRole: "factual_subject",
    subjectId: `official-product-${index}`,
    subject: `官方公开产品对象 ${index + 1}`,
    sourceAuthenticity: "official_public",
    depictsClaimedObject: true,
    placeholder: false,
    fileSha256: officialAlphaSha
  }));
  cutoutGroup.conceptAssets = [{
    file: "assets/concept-alpha.png",
    role: "纯纯主持人透明概念层，不是事实证据。",
    evidenceRole: "nonfactual_concept",
    subject: "纯纯品牌主持人",
    sourceAuthenticity: "editorial",
    depictsClaimedObject: false,
    containsNamedFactualSubject: false,
    placeholder: false,
    fileSha256: conceptAlphaSha
  }];
  cutoutGroup.output = { file: "assets/product-cutout-group.png", width: 1920, height: 1080 };
  cutoutGroup.qa = { sha256: "0".repeat(64), status: "pending_human_review" };
  delete cutoutGroup.platformVariants;
  const cutoutGroupPath = path.join(root, "cutout-group.json");
  await writeFile(cutoutGroupPath, `${JSON.stringify(cutoutGroup, null, 2)}\n`);
  await renderCover({ root, contractPath: cutoutGroupPath, profile: "video" });
  const cutoutGroupResult = await checkCoverContract({ root, contractPath: cutoutGroupPath, profile: "video" });
  assert.equal(cutoutGroupResult.ok, true, cutoutGroupResult.message);
  console.log(`PASS: ${cases.length + 4} deterministic cover layouts plus renderer gate`);
} finally {
  await rm(root, { recursive: true, force: true });
}
