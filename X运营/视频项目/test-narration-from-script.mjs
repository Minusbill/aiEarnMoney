#!/usr/bin/env node
import assert from "node:assert/strict";
import { narrationFromScript } from "./narration-from-script.mjs";

const script = `# 示例

## 00 开场

第一句。

画面：真实产品进入，来源角标保持可读。

## 01 解释

第二句用足够长的自然中文说明，确保测试覆盖旁白派生器的最小长度保护。
`;

assert.equal(
  narrationFromScript(script),
  "第一句。\n\n---\n\n第二句用足够长的自然中文说明，确保测试覆盖旁白派生器的最小长度保护。\n",
  "旁白派生必须排除以画面：开头的制作注释，并保留章节节拍"
);

console.log("PASS: narration-from-script excludes scene directions");
