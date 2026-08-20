#!/usr/bin/env node
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile as execFileCallback } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { checkCoverContract } from "./cover-check.mjs";

const execFile = promisify(execFileCallback);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "运营系统", "fixtures", "cover-check");
const hash = async (file) => createHash("sha256").update(await readFile(path.join(root, file))).digest("hex");
const cases = [
  { file: "cover-valid.json", ok: true },
  { file: "cover-missing-claim.json", ok: false, message: "verifiedClaims" },
  { file: "cover-passed-without-review.json", ok: false, message: "reviewer" },
  { file: "cover-missing-source.json", ok: false, message: "source" },
  { file: "cover-serious-chunchun.json", ok: false, message: "纯纯" },
  { file: "cover-wrong-sha.json", ok: false, message: "sha256" }
];

for (const testCase of cases) {
  const result = await checkCoverContract({
    root,
    contractPath: path.join(root, testCase.file),
    profile: "video"
  });
  assert.equal(result.ok, testCase.ok, `${testCase.file}: ${result.message}`);
  if (testCase.message) assert.match(result.message, new RegExp(testCase.message));
}

const temporaryRoot = await mkdtemp(path.join(root, ".cover-check-break-"));
try {
  const splitContract = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  splitContract.headline = "OpenRouter 接口";
  splitContract.layout.headlineLines = ["OpenRou", "ter 接口"];
  splitContract.officialAssets[0].file = "valid/assets/official.png";
  splitContract.output.file = "valid/assets/cover.png";
  const splitPath = path.join(temporaryRoot, "cover-bad-english-break.json");
  await writeFile(splitPath, `${JSON.stringify(splitContract, null, 2)}\n`);
  const splitResult = await checkCoverContract({ root, contractPath: splitPath, profile: "video" });
  assert.equal(splitResult.ok, false);
  assert.match(splitResult.message, /英文或数字词内部断行/);

  const noVariant = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  noVariant.schemaVersion = "1.1";
  noVariant.platformVariants = {};
  const noVariantPath = path.join(temporaryRoot, "cover-no-platform-variant.json");
  await writeFile(noVariantPath, `${JSON.stringify(noVariant, null, 2)}\n`);
  const noVariantResult = await checkCoverContract({ root, contractPath: noVariantPath, profile: "bilibili_home_4_3" });
  assert.equal(noVariantResult.ok, false);
  assert.match(noVariantResult.message, /不得把 bilibili_home_4_3 回退为主 16:9 封面/);

  const invalidVariant = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  invalidVariant.schemaVersion = "1.1";
  invalidVariant.platformVariants = {
    bilibili_home_4_3: {
      placement: "B站首页推荐封面",
      layout: { kind: "product_explainer", headlineLines: ["一个产品", "问题"] },
      recomposition: {
        strategy: "crop",
        titleSafeArea: { x: 0.07, y: 0.12, width: 0.62, height: 0.32 },
        factSafeArea: { x: 0.45, y: 0.3, width: 0.42, height: 0.22 }
      },
      output: { file: "valid/assets/bilibili-home.png", width: 1440, height: 1080 },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    }
  };
  const invalidVariantPath = path.join(temporaryRoot, "cover-invalid-platform-variant.json");
  await writeFile(invalidVariantPath, `${JSON.stringify(invalidVariant, null, 2)}\n`);
  const invalidVariantResult = await checkCoverContract({ root, contractPath: invalidVariantPath, profile: "bilibili_home_4_3" });
  assert.equal(invalidVariantResult.ok, false);
  assert.match(invalidVariantResult.message, /strategy 必须为 recompose/);
  assert.match(invalidVariantResult.message, /安全区不得重叠/);

  const portraitCharacter = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  portraitCharacter.schemaVersion = "1.2";
  portraitCharacter.topicClass = "ai_tool";
  portraitCharacter.characterMode = "chunchun";
  portraitCharacter.conceptAssets = [{ file: "valid/assets/cover.png", role: "无字概念层，不是事实证据" }];
  portraitCharacter.platformVariants = {
    douyin_vertical_3_4: {
      placement: "抖音竖封面",
      layout: { kind: "product_explainer", headlineLines: ["一个产品", "问题"] },
      recomposition: {
        strategy: "recompose",
        titleSafeArea: { x: 0.07, y: 0.12, width: 0.86, height: 0.27 },
        factSafeArea: { x: 0.07, y: 0.43, width: 0.86, height: 0.18 },
        subjectSafeArea: { x: 0.07, y: 0.66, width: 0.86, height: 0.28 }
      },
      output: { file: "valid/assets/douyin-portrait.png", width: 1080, height: 1440 },
      qa: { sha256: "0".repeat(64), status: "pending_human_review" }
    }
  };
  const portraitPath = path.join(temporaryRoot, "cover-portrait-character.json");
  await writeFile(portraitPath, `${JSON.stringify(portraitCharacter, null, 2)}\n`);
  const portraitResult = await checkCoverContract({ root, contractPath: portraitPath, profile: "douyin_vertical_3_4", phase: "render" });
  assert.equal(portraitResult.ok, true, portraitResult.message);

  portraitCharacter.platformVariants.douyin_vertical_3_4.recomposition.factSafeArea.y = 0.68;
  await writeFile(portraitPath, `${JSON.stringify(portraitCharacter, null, 2)}\n`);
  const coveredSubjectResult = await checkCoverContract({ root, contractPath: portraitPath, profile: "douyin_vertical_3_4", phase: "render" });
  assert.equal(coveredSubjectResult.ok, false);
  assert.match(coveredSubjectResult.message, /事实画面安全区不得遮挡主体安全区/);

  const seriousExplainer = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  seriousExplainer.topicClass = "serious_tech_explainer";
  seriousExplainer.characterMode = "chunchun";
  seriousExplainer.conceptAssets = [{ file: "valid/assets/cover.png", role: "纯纯主持人概念层，不是事实证据。" }];
  seriousExplainer.officialAssets[0].fit = "contain";
  const seriousExplainerPath = path.join(temporaryRoot, "cover-serious-tech-explainer.json");
  await writeFile(seriousExplainerPath, `${JSON.stringify(seriousExplainer, null, 2)}\n`);
  const seriousExplainerResult = await checkCoverContract({ root, contractPath: seriousExplainerPath, profile: "video" });
  assert.equal(seriousExplainerResult.ok, true, seriousExplainerResult.message);

  const seriousFactPresenter = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  seriousFactPresenter.schemaVersion = "1.3";
  seriousFactPresenter.topicClass = "serious_fact";
  seriousFactPresenter.characterMode = "chunchun";
  seriousFactPresenter.layout.kind = "product_explainer";
  seriousFactPresenter.officialAssets[0] = {
    ...seriousFactPresenter.officialAssets[0],
    evidenceRole: "factual_subject",
    subjectId: "official-product",
    subject: "官方公开产品对象",
    sourceAuthenticity: "official_public",
    depictsClaimedObject: true,
    placeholder: false,
    fileSha256: await hash("valid/assets/official.png")
  };
  seriousFactPresenter.conceptAssets = [{
    file: "valid/assets/cover.png",
    role: "纯纯主持人概念层，不是事实证据。",
    evidenceRole: "nonfactual_concept",
    subject: "纯纯品牌主持人",
    sourceAuthenticity: "editorial",
    depictsClaimedObject: false,
    containsNamedFactualSubject: false,
    placeholder: false,
    fileSha256: await hash("valid/assets/cover.png")
  }];
  seriousFactPresenter.characterException = {
    authorizedByUser: true,
    presenterOnly: true,
    factAndConceptSeparated: true,
    noFinancialOrTradingCopy: true
  };
  const seriousFactPresenterPath = path.join(temporaryRoot, "cover-serious-fact-presenter.json");
  await writeFile(seriousFactPresenterPath, `${JSON.stringify(seriousFactPresenter, null, 2)}\n`);
  const seriousFactPresenterResult = await checkCoverContract({ root, contractPath: seriousFactPresenterPath, profile: "video" });
  assert.equal(seriousFactPresenterResult.ok, true, seriousFactPresenterResult.message);

  seriousFactPresenter.conceptAssets[0].containsNamedFactualSubject = true;
  await writeFile(seriousFactPresenterPath, `${JSON.stringify(seriousFactPresenter, null, 2)}\n`);
  const factualSubstituteResult = await checkCoverContract({ root, contractPath: seriousFactPresenterPath, profile: "video" });
  assert.equal(factualSubstituteResult.ok, false);
  assert.match(factualSubstituteResult.message, /不得包含具名事实对象/);
  seriousFactPresenter.conceptAssets[0].containsNamedFactualSubject = false;

  seriousFactPresenter.headline = "这家公司估值多少";
  seriousFactPresenter.layout.headlineLines = ["这家公司", "估值多少"];
  await writeFile(seriousFactPresenterPath, `${JSON.stringify(seriousFactPresenter, null, 2)}\n`);
  const financialCopyResult = await checkCoverContract({ root, contractPath: seriousFactPresenterPath, profile: "video" });
  assert.equal(financialCopyResult.ok, false);
  assert.match(financialCopyResult.message, /单项目例外/);

  seriousExplainer.officialAssets[0].fit = "stretch";
  await writeFile(seriousExplainerPath, `${JSON.stringify(seriousExplainer, null, 2)}\n`);
  const invalidFitResult = await checkCoverContract({ root, contractPath: seriousExplainerPath, profile: "video" });
  assert.equal(invalidFitResult.ok, false);
  assert.match(invalidFitResult.message, /fit 只能为 cover 或 contain/);

  const cutoutGroup = JSON.parse(await readFile(path.join(root, "cover-valid.json"), "utf8"));
  cutoutGroup.schemaVersion = "1.3";
  cutoutGroup.layout.presentation = "cutout_group";
  cutoutGroup.officialAssets = [0, 1].map((index) => ({
    ...cutoutGroup.officialAssets[0],
    file: "valid/assets/official-alpha.png",
    fit: "contain",
    evidenceRole: "factual_subject",
    subjectId: `official-product-${index}`,
    subject: `官方公开产品对象 ${index + 1}`,
    sourceAuthenticity: "official_public",
    depictsClaimedObject: true,
    placeholder: false,
    fileSha256: null
  }));
  cutoutGroup.conceptAssets = [{
    file: "valid/assets/concept-alpha.png",
    role: "纯纯主持人透明概念层，不是事实证据。",
    evidenceRole: "nonfactual_concept",
    subject: "纯纯品牌主持人",
    sourceAuthenticity: "editorial",
    depictsClaimedObject: false,
    containsNamedFactualSubject: false,
    placeholder: false,
    fileSha256: null
  }];
  const cutoutGroupPath = path.join(temporaryRoot, "cover-cutout-group.json");
  const temporaryRelative = path.relative(root, temporaryRoot);
  cutoutGroup.officialAssets.forEach((asset) => { asset.file = `${temporaryRelative}/official-alpha.png`; });
  cutoutGroup.conceptAssets[0].file = `${temporaryRelative}/concept-alpha.png`;
  await execFile("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=c=white@0.0:s=64x64,format=rgba", "-frames:v", "1", "-y", path.join(temporaryRoot, "official-alpha.png")]);
  await execFile("ffmpeg", ["-loglevel", "error", "-f", "lavfi", "-i", "color=c=white@0.0:s=64x64,format=rgba", "-frames:v", "1", "-y", path.join(temporaryRoot, "concept-alpha.png")]);
  const alphaHash = await hash(`${temporaryRelative}/official-alpha.png`);
  cutoutGroup.officialAssets.forEach((asset) => { asset.fileSha256 = alphaHash; });
  cutoutGroup.conceptAssets[0].fileSha256 = await hash(`${temporaryRelative}/concept-alpha.png`);
  await writeFile(cutoutGroupPath, `${JSON.stringify(cutoutGroup, null, 2)}\n`);
  const cutoutGroupResult = await checkCoverContract({ root, contractPath: cutoutGroupPath, profile: "video", phase: "render" });
  assert.equal(cutoutGroupResult.ok, true, cutoutGroupResult.message);

  const backgroundPresenter = JSON.parse(JSON.stringify(cutoutGroup));
  backgroundPresenter.layout.presenterMode = "background";
  backgroundPresenter.layout.backgroundConceptId = "opaque-background-presenter";
  backgroundPresenter.conceptAssets = [{
    id: "opaque-background-presenter",
    file: "valid/assets/cover.png",
    role: "无字纯纯主持人概念底图，不是事实证据。",
    evidenceRole: "nonfactual_concept",
    subject: "纯纯品牌主持人无字背景",
    sourceAuthenticity: "editorial",
    depictsClaimedObject: false,
    containsNamedFactualSubject: false,
    placeholder: false,
    fileSha256: await hash("valid/assets/cover.png")
  }];
  const backgroundPresenterPath = path.join(temporaryRoot, "cover-background-presenter.json");
  await writeFile(backgroundPresenterPath, `${JSON.stringify(backgroundPresenter, null, 2)}\n`);
  const backgroundPresenterResult = await checkCoverContract({ root, contractPath: backgroundPresenterPath, profile: "video", phase: "render" });
  assert.equal(backgroundPresenterResult.ok, true, backgroundPresenterResult.message);

  backgroundPresenter.layout.backgroundConceptId = "missing-background";
  await writeFile(backgroundPresenterPath, `${JSON.stringify(backgroundPresenter, null, 2)}\n`);
  const missingBackgroundResult = await checkCoverContract({ root, contractPath: backgroundPresenterPath, profile: "video", phase: "render" });
  assert.equal(missingBackgroundResult.ok, false);
  assert.match(missingBackgroundResult.message, /backgroundConceptId/);

  cutoutGroup.officialAssets[0].file = "valid/assets/official.png";
  cutoutGroup.officialAssets[0].fileSha256 = await hash("valid/assets/official.png");
  await writeFile(cutoutGroupPath, `${JSON.stringify(cutoutGroup, null, 2)}\n`);
  const noAlphaResult = await checkCoverContract({ root, contractPath: cutoutGroupPath, profile: "video", phase: "render" });
  assert.equal(noAlphaResult.ok, false);
  assert.match(noAlphaResult.message, /透明像素/);
} finally {
  await rm(temporaryRoot, { recursive: true, force: true });
}

console.log(`PASS: ${cases.length + 13} cover contract cases`);
