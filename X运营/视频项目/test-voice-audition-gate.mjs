#!/usr/bin/env node
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkProject } from "./video-gate.mjs";
import { buildPerformanceRequest, normalizeNarrationText, performanceRequestFingerprint, planNarrationSegments, splitNarrationText } from "./generate-narration.mjs";
import { assertAuditionGenerationGate, assertDistinctAuditionAudio, makeAuditionPerformance } from "./generate-voice-auditions.mjs";

const moduleDir = path.dirname(fileURLToPath(import.meta.url));
const sourceAudio = path.join(moduleDir, "2026-08-11-OpenRouter-任务决策-v5", "audio", "narration.mp3");
const root = await mkdtemp(path.join(os.tmpdir(), "chunchun-voice-audition-gate-"));
const performance = {
  delivery: "自然、专业的成年女性科技讲解者，句群有自然换气。",
  emphasisPhrases: ["关键对象"],
  pausePolicy: "结论后保留自然停留。",
  sectionId: "fixture-voice-review"
};
const requestPerformance = buildPerformanceRequest(performance);
const requestPolicy = {
  providerTextCache: false,
  performanceRequestFingerprint: performanceRequestFingerprint({ ...performance, ...requestPerformance })
};
const auditionRequest = {
  providerTextCache: false,
  sectionId: performance.sectionId,
  performanceFingerprint: requestPolicy.performanceRequestFingerprint
};
const sourceText = "夹具旁白。\n\n第二段旁白。";
const sourceTextSha = createHash("sha256").update(sourceText).digest("hex");
const segmentation = {
  schemaVersion: "1.0",
  sourceTextSha256: sourceTextSha,
  reconstructedTextSha256: sourceTextSha,
  reconstructedMatchesSource: true,
  maxChars: 1200
};
const segments = [
  {
    index: 1,
    requestText: "夹具旁白。",
    requestChars: 5,
    requestTextSha256: createHash("sha256").update("夹具旁白。").digest("hex"),
    ttsChars: 5,
    boundaryAfter: {
      sourceWhitespace: "\n\n",
      sourceWhitespaceChars: 2,
      sourceWhitespaceSha256: createHash("sha256").update("\n\n").digest("hex"),
      insertedSilenceSec: 0.42
    }
  },
  {
    index: 2,
    requestText: "第二段旁白。",
    requestChars: 6,
    requestTextSha256: createHash("sha256").update("第二段旁白。").digest("hex"),
    ttsChars: 6
  }
];

async function writeJson(relative, value) {
  const file = path.join(root, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`);
}

async function hash(relative) {
  return createHash("sha256").update(await readFile(path.join(root, relative))).digest("hex");
}

try {
  await mkdir(path.join(root, "audio", "auditions", "listener-package"), { recursive: true });
  await mkdir(path.join(root, "production-docs"), { recursive: true });
  await mkdir(path.join(root, "production-docs", "pilot"), { recursive: true });
  await writeJson("production-docs/pilot/pilot-review.json", {
    verdict: "pending",
    humanReviewed: false,
    reviewer: "",
    reviewedAt: ""
  });
  await assert.rejects(
    () => assertAuditionGenerationGate(root, {
      generationGate: {
        pilotReviewFile: "production-docs/pilot/pilot-review.json",
        coverContractFile: "production-docs/cover.json"
      }
    }),
    /代表段必须完成人工签收/
  );
  await writeJson("production-docs/pilot/pilot-review.json", {
    verdict: "passed",
    humanReviewed: true,
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:00:00+08:00"
  });
  await writeJson("production-docs/cover.json", {
    qa: {
      status: "passed",
      reviewer: "fixture-reviewer",
      reviewedAt: "2026-08-12T12:00:00+08:00"
    }
  });
  await assert.doesNotReject(() => assertAuditionGenerationGate(root, {
    generationGate: {
      pilotReviewFile: "production-docs/pilot/pilot-review.json",
      coverContractFile: "production-docs/cover.json"
    }
  }));
  const scopedApprovalGate = {
    generationGate: {
      pilotReviewFile: "production-docs/pilot/pilot-review.json",
      auditionApprovalFile: "production-docs/pilot/audition-generation-approval.json",
      coverContractFile: "production-docs/cover.json"
    }
  };
  await assert.rejects(
    () => assertAuditionGenerationGate(root, scopedApprovalGate),
    /无法读取试听授权/
  );
  await writeJson("production-docs/pilot/audition-generation-approval.json", {
    verdict: "passed",
    humanReviewed: true,
    scope: "full_video_render",
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:00:00+08:00"
  });
  await assert.rejects(
    () => assertAuditionGenerationGate(root, scopedApprovalGate),
    /voice_audition_generation_only/
  );
  await writeJson("production-docs/pilot/audition-generation-approval.json", {
    verdict: "passed",
    humanReviewed: true,
    scope: "voice_audition_generation_only",
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:00:00+08:00"
  });
  await assert.doesNotReject(() => assertAuditionGenerationGate(root, scopedApprovalGate));
  await cp(sourceAudio, path.join(root, "audio", "narration.mp3"));
  await cp(sourceAudio, path.join(root, "audio", "auditions", "listener-package", "A.mp3"));
  const audioSha = await hash("audio/narration.mp3");
  await writeFile(path.join(root, "production-docs", "narration.txt"), `${sourceText}\n`);
  const audition = {
    schemaVersion: "1.1",
    status: "selected_for_final",
    reviewer: "fixture-listener",
    reviewedAt: "2026-08-12T12:00:00+08:00",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    selection: { selectedLabel: "A" },
    candidates: [
      {
        label: "A",
        sourceTake: {
          voice: "female-fixture",
          speedRatio: -5,
          performance: { ...performance, ...requestPerformance },
          request: auditionRequest,
          rawAudioSha256: "1".repeat(64)
        },
        listenerReview: { decision: "selected" }
      },
      {
        label: "B",
        sourceTake: {
          voice: "female-fixture",
          speedRatio: -4,
          performance: {
            ...performance,
            ...buildPerformanceRequest({ ...performance, sectionId: "fixture-voice-review-b" }),
            sectionId: "fixture-voice-review-b"
          },
          request: {
            providerTextCache: false,
            sectionId: "fixture-voice-review-b",
            performanceFingerprint: performanceRequestFingerprint({
              ...performance,
              ...buildPerformanceRequest({ ...performance, sectionId: "fixture-voice-review-b" }),
              sectionId: "fixture-voice-review-b"
            })
          },
          rawAudioSha256: "2".repeat(64)
        },
        listenerReview: { decision: "not_selected" }
      }
    ]
  };
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  const auditionSha = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("production-docs/narration.json", {
    trackCount: 1,
    audioFile: "audio/narration.mp3",
    sourceText: "production-docs/narration.txt",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    voice: { id: "female-fixture" },
    speedRatio: -5,
    performance: { ...performance, ...requestPerformance },
    requestPolicy,
    measured: { durationSec: 101.112, sha256: audioSha }
  });
  const review = {
    verdict: "passed",
    humanReviewed: true,
    reviewer: "fixture-reviewer",
    reviewedAt: "2026-08-12T12:10:00+08:00",
    audioFile: "audio/narration.mp3",
    audioSha256: audioSha,
    selection: {
      auditionReviewFile: "audio/auditions/listener-package/listener-review.json",
      auditionReviewSha256: auditionSha,
      selectedLabel: "A",
      selectedVoice: { id: "female-fixture", label: "Fixture female", adultConfirmed: false },
      sameTextSha256: sourceTextSha
    },
    performance,
    samples: {
      opening: { status: "pass", timecode: "00:01", note: "fixture" },
      middle: { status: "pass", timecode: "00:40", note: "fixture" },
      ending: { status: "pass", timecode: "01:20", note: "fixture" }
    }
  };
  await writeJson("audio/tts-review.json", review);
  const runbookPath = path.join(root, "voice-runbook.json");
  await writeJson("voice-runbook.json", {
    id: "voice-fixture", version: "1.0", requiredFourSignatures: [],
    steps: [{ id: 7, name: "voice", machineGate: { all: ["production-docs/narration.json", "audio/narration.mp3", "audio/tts-review.json"], validators: ["narration-proof"] } }]
  });
  const rejected = await checkProject(root, { runbookPath });
  assert.match(rejected.state.steps[0].missing.join("；"), /成人确认/);
  assert.doesNotMatch(rejected.state.steps[0].missing.join("；"), /；缺少可还原原稿的长旁白分段/);

  review.selection.selectedVoice.adultConfirmed = true;
  await writeJson("audio/tts-review.json", review);
  const wrongPerformance = { ...performance, delivery: "刻意播音的语气。" };
  await writeJson("production-docs/narration.json", {
    trackCount: 1,
    audioFile: "audio/narration.mp3",
    sourceText: "production-docs/narration.txt",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    voice: { id: "female-fixture" },
    speedRatio: -5,
    performance: { ...wrongPerformance, ...buildPerformanceRequest(wrongPerformance) },
    requestPolicy,
    measured: { durationSec: 101.112, sha256: audioSha }
  });
  const mismatchedPerformance = await checkProject(root, { runbookPath });
  assert.match(mismatchedPerformance.state.steps[0].missing.join("；"), /最终 TTS 表演意图/);

  await writeJson("production-docs/narration.json", {
    trackCount: 1,
    audioFile: "audio/narration.mp3",
    sourceText: "production-docs/narration.txt",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    voice: { id: "female-fixture" },
    speedRatio: -5,
    performance: { ...performance, ...requestPerformance },
    requestPolicy,
    measured: { durationSec: 101.112, sha256: audioSha }
  });
  audition.candidates[0].sourceTake.performance = {
    ...wrongPerformance,
    ...buildPerformanceRequest(wrongPerformance)
  };
  // Keep the fixture request internally valid so this assertion reaches the
  // selected-take performance comparison instead of failing an earlier
  // request-fingerprint check.
  audition.candidates[0].sourceTake.request = {
    providerTextCache: false,
    sectionId: audition.candidates[0].sourceTake.performance.sectionId,
    performanceFingerprint: performanceRequestFingerprint(audition.candidates[0].sourceTake.performance)
  };
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  review.selection.auditionReviewSha256 = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("audio/tts-review.json", review);
  const selectedTakeMismatch = await checkProject(root, { runbookPath });
  assert.match(selectedTakeMismatch.state.steps[0].missing.join("；"), /被选中盲听候选/);

  audition.candidates[0].sourceTake.performance = { ...performance, ...requestPerformance };
  audition.candidates[0].sourceTake.request = {
    providerTextCache: false,
    sectionId: performance.sectionId,
    performanceFingerprint: performanceRequestFingerprint(audition.candidates[0].sourceTake.performance)
  };
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  review.selection.auditionReviewSha256 = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("audio/tts-review.json", review);
  const accepted = await checkProject(root, { runbookPath });
  assert.equal(accepted.state.steps[0].status, "passed", accepted.state.steps[0].missing.join("；"));
  const speedMismatchedManifest = {
    trackCount: 1,
    audioFile: "audio/narration.mp3",
    sourceText: "production-docs/narration.txt",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    voice: { id: "female-fixture" },
    speedRatio: -4,
    performance: { ...performance, ...requestPerformance },
    requestPolicy,
    measured: { durationSec: 101.112, sha256: audioSha }
  };
  await writeJson("production-docs/narration.json", speedMismatchedManifest);
  const speedMismatch = await checkProject(root, { runbookPath });
  assert.match(speedMismatch.state.steps[0].missing.join("；"), /最终 TTS 语速/);
  speedMismatchedManifest.speedRatio = -5;
  await writeJson("production-docs/narration.json", speedMismatchedManifest);
  audition.candidates[1].sourceTake.rawAudioSha256 = "1".repeat(64);
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  review.selection.auditionReviewSha256 = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("audio/tts-review.json", review);
  const duplicateRawAudio = await checkProject(root, { runbookPath });
  assert.match(duplicateRawAudio.state.steps[0].missing.join("；"), /原始音频 SHA 互异/);
  audition.candidates[1].sourceTake.rawAudioSha256 = "2".repeat(64);
  audition.candidates[0].sourceTake.request.providerTextCache = true;
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  review.selection.auditionReviewSha256 = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("audio/tts-review.json", review);
  const cachedAudition = await checkProject(root, { runbookPath });
  assert.match(cachedAudition.state.steps[0].missing.join("；"), /关闭文本缓存/);
  audition.candidates[0].sourceTake.request.providerTextCache = false;
  await writeJson("audio/auditions/listener-package/listener-review.json", audition);
  review.selection.auditionReviewSha256 = await hash("audio/auditions/listener-package/listener-review.json");
  await writeJson("audio/tts-review.json", review);
  segments[0].boundaryAfter.sourceWhitespace = "\n";
  await writeJson("production-docs/narration.json", {
    trackCount: 1,
    audioFile: "audio/narration.mp3",
    sourceText: "production-docs/narration.txt",
    sourceTextSha256: sourceTextSha,
    segmentation,
    segments,
    voice: { id: "female-fixture" },
    speedRatio: -5,
    performance: { ...performance, ...requestPerformance },
    requestPolicy,
    measured: { durationSec: 101.112, sha256: audioSha }
  });
  const missingBreath = await checkProject(root, { runbookPath });
  assert.match(missingBreath.state.steps[0].missing.join("；"), /分段气口/);
  segments[0].boundaryAfter.sourceWhitespace = "\n\n";
  assert.deepEqual(requestPerformance.contextTexts, [
    performance.delivery,
    "需要自然强调的词语：关键对象。",
    `停顿策略：${performance.pausePolicy}`
  ]);
  assert.deepEqual(buildPerformanceRequest({
    ...performance,
    contextTexts: ["legacy one", "legacy two", "legacy three"]
  }).contextTexts, requestPerformance.contextTexts);
  const auditionA = makeAuditionPerformance({ id: "A", performance });
  const auditionB = makeAuditionPerformance({
    id: "B",
    performance: { ...performance, delivery: "更有好奇心的成年女性科技讲解者。" }
  });
  assert.equal(auditionA.request.providerTextCache, false);
  assert.notEqual(auditionA.request.sectionId, auditionB.request.sectionId, "different performance takes need distinct provider request identities");
  assert.notEqual(auditionA.request.performanceFingerprint, auditionB.request.performanceFingerprint);
  assert.throws(
    () => assertDistinctAuditionAudio([
      { id: "a", label: "A", sha256: "1".repeat(64) },
      { id: "b", label: "B", sha256: "1".repeat(64) }
    ]),
    /原始音频 SHA 相同/
  );
  assert.doesNotThrow(() => assertDistinctAuditionAudio([
    { id: "a", label: "A", sha256: "1".repeat(64) },
    { id: "b", label: "B", sha256: "2".repeat(64) }
  ]));
  const splitSource = `${"甲".repeat(38)}。${"乙".repeat(38)}。${"丙".repeat(38)}。${"丁".repeat(38)}。`;
  const split = splitNarrationText(splitSource, 80);
  assert.deepEqual(split.map((part) => part.length), [78, 78]);
  assert.equal(split.join(""), splitSource);
  assert.ok(split.every((part) => part.length <= 80));
  assert.ok(split.slice(0, -1).every((part) => part.endsWith("。")));
  assert.throws(() => splitNarrationText(splitSource, 79), /至少为 80/);
  const boundarySource = `${"甲".repeat(60)}。\n\n${"乙".repeat(40)}。`;
  const plan = planNarrationSegments(boundarySource, 80);
  assert.equal(plan.segments.length, 2);
  assert.equal(plan.segments[0].requestText.endsWith("。"), true);
  assert.equal(plan.segments[0].boundaryAfter.sourceWhitespace, "\n\n");
  assert.equal(plan.segments[0].boundaryAfter.insertedSilenceSec, 0.42);
  assert.equal(plan.segments.map((segment, index) => `${segment.requestText}${index < plan.segments.length - 1 ? segment.boundaryAfter.sourceWhitespace : ""}`).join(""), boundarySource);
  assert.equal(normalizeNarrationText(`\n${boundarySource}\n\n\n`), boundarySource);
  console.log("PASS: audition generation requires scoped human approval; narration gate requires matching same-text audition, selected adult voice, selected-take TTS performance, three human samples, and lossless cross-request breath preservation");
} finally {
  await rm(root, { recursive: true, force: true });
}
