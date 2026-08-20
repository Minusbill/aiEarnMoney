#!/usr/bin/env node
import assert from "node:assert/strict";
import { planLinearGain } from "./normalize-narration-loudness.mjs";

const standard = planLinearGain({ sourceLufs: -21.9, sourcePeakDb: -7.2, targetLufs: -16.2, maxPeakDb: -1 });
assert.deepEqual(standard, {
  requestedGainDb: 5.7,
  peakLimitedGainDb: 6.2,
  gainDb: 5.7,
  targetReachable: true
});

const peakLimited = planLinearGain({ sourceLufs: -24, sourcePeakDb: -2, targetLufs: -16, maxPeakDb: -1 });
assert.deepEqual(peakLimited, {
  requestedGainDb: 8,
  peakLimitedGainDb: 1,
  gainDb: 1,
  targetReachable: false
});

assert.throws(() => planLinearGain({ sourceLufs: NaN, sourcePeakDb: -2, targetLufs: -16, maxPeakDb: -1 }), /有限数值/);
console.log("normalize-narration-loudness tests passed");
