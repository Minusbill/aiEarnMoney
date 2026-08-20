#!/usr/bin/env node
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderCover } from "../运营系统/render-cover.mjs";
import { checkCoverRelease } from "./cover-release-check.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const sourceAssets = path.join(moduleDir, "..", "运营系统", "fixtures", "cover-check", "valid", "assets");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-cover-release-test-"));

try {
  await mkdir(path.join(root, "production-docs"), { recursive: true });
  await mkdir(path.join(root, "release-previews"), { recursive: true });
  await cp(sourceAssets, path.join(root, "assets"), { recursive: true });
  const contract = {
    schemaVersion: "1.1",
    channel: "video",
    topicClass: "light_product",
    headline: "一个产品问题",
    subtitle: "一条可核验的解释",
    layout: { kind: "product_explainer", eyebrow: "隔离测试", factLabel: "官方事实画面", headlineLines: ["一个产品", "问题"] },
    visualMetaphor: "概念层与事实层分开。",
    verifiedClaims: [{ claim: "官方产品页公开展示该功能。", source: "https://example.com/product", sourceType: "official" }],
    characterMode: "none",
    officialAssets: [{ file: "assets/official.png", source: "https://example.com/product", role: "官方事实画面" }],
    conceptAssets: [],
    evidenceBoundary: "不证明产品实际效果。",
    output: { file: "assets/cover-video.png", width: 1920, height: 1080 },
    qa: { sha256: "0".repeat(64), status: "pending_human_review" },
    platformVariants: {
      bilibili_home_4_3: {
        placement: "B站首页推荐封面",
        layout: { kind: "product_explainer", eyebrow: "隔离测试", factLabel: "官方事实画面", headlineLines: ["一个产品", "问题"] },
        recomposition: {
          strategy: "recompose",
          titleSafeArea: { x: 0.07, y: 0.14, width: 0.57, height: 0.34 },
          factSafeArea: { x: 0.07, y: 0.66, width: 0.42, height: 0.22 }
        },
        output: { file: "assets/bilibili-home.png", width: 1440, height: 1080 },
        qa: { sha256: "0".repeat(64), status: "pending_human_review" }
      },
      wechat_channels_vertical_preview_9_16: {
        placement: "视频号竖版正片首帧预览候选",
        layout: { kind: "product_explainer", eyebrow: "隔离测试", factLabel: "官方事实画面", headlineLines: ["一个产品", "问题"] },
        recomposition: {
          strategy: "recompose",
          titleSafeArea: { x: 0.07, y: 0.1, width: 0.86, height: 0.27 },
          factSafeArea: { x: 0.07, y: 0.46, width: 0.54, height: 0.45 }
        },
        output: { file: "assets/wechat-channels-vertical.png", width: 1080, height: 1920 },
        qa: { sha256: "0".repeat(64), status: "pending_human_review" }
      }
    }
  };
  const contractPath = path.join(root, "production-docs", "cover.json");
  await writeFile(contractPath, `${JSON.stringify(contract, null, 2)}\n`);
  await renderCover({ root, contractPath, profile: "bilibili_home_4_3" });
  await renderCover({ root, contractPath, profile: "wechat_channels_vertical_preview_9_16" });
  const rendered = JSON.parse(await readFile(contractPath, "utf8"));
  rendered.platformVariants.bilibili_home_4_3.qa = {
    ...rendered.platformVariants.bilibili_home_4_3.qa,
    status: "passed",
    reviewer: "fixture-reviewer",
      reviewedAt: "2026-08-12T12:00:00+08:00"
  };
  rendered.platformVariants.wechat_channels_vertical_preview_9_16.qa = {
    ...rendered.platformVariants.wechat_channels_vertical_preview_9_16.qa,
    status: "passed",
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:00:00+08:00"
  };
  await writeFile(contractPath, `${JSON.stringify(rendered, null, 2)}\n`);
  await cp(path.join(root, "assets", "bilibili-home.png"), path.join(root, "release-previews", "bilibili-home-preview.png"));
  await cp(path.join(root, "assets", "wechat-channels-vertical.png"), path.join(root, "release-previews", "wechat-channels-vertical-preview.png"));
  const distribution = {
    schemaVersion: "1.0",
    targets: [
      {
        platform: "bilibili",
        profile: "bilibili_home_4_3",
        preview: {
          status: "passed",
          reviewer: "fixture-reviewer",
          reviewedAt: "2026-08-12T12:05:00+08:00",
          evidenceFile: "release-previews/bilibili-home-preview.png"
        }
      },
      {
        platform: "wechat_channels",
        profile: "wechat_channels_vertical_preview_9_16",
        preview: {
          status: "passed",
          reviewer: "fixture-reviewer",
          reviewedAt: "2026-08-12T12:05:00+08:00",
          evidenceFile: "release-previews/wechat-channels-vertical-preview.png"
        }
      }
    ]
  };
  await writeFile(path.join(root, "production-docs", "distribution.json"), `${JSON.stringify(distribution, null, 2)}\n`);
  const passing = await checkCoverRelease({ projectRoot: root });
  assert.equal(passing.ok, true, passing.message);

  distribution.targets[0].preview.status = "pending_human_review";
  await writeFile(path.join(root, "production-docs", "distribution.json"), `${JSON.stringify(distribution, null, 2)}\n`);
  const blocked = await checkCoverRelease({ projectRoot: root });
  assert.equal(blocked.ok, false);
  assert.match(blocked.message, /目标平台预览必须写 passed/);
  console.log("PASS: platform cover release gate accepts reviewed evidence and blocks missing preview review");
} finally {
  await rm(root, { recursive: true, force: true });
}
