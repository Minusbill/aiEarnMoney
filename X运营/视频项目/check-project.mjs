#!/usr/bin/env node
/**
 * Backward-compatible document gate entrypoint.
 * Canonical implementation: video-gate.mjs, whose steps are read from runbook.json.
 */
import { checkProject, formatGateReport } from "./video-gate.mjs";

function usage(message) {
  if (message) console.error(message);
  console.error("用法: node check-project.mjs <视频目录> [--expect-step N] [--json] [--write-state]");
  process.exit(2);
}

function parseArgs(argv) {
  const result = { projectDirectory: null, expectStep: null, json: false, writeState: false };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--json") result.json = true;
    else if (arg === "--write-state") result.writeState = true;
    else if (arg === "--expect-step") {
      if (argv[index + 1] == null) usage("--expect-step 缺少数值");
      result.expectStep = Number(argv[index + 1]);
      index += 1;
    } else if (arg.startsWith("--expect-step=")) result.expectStep = Number(arg.slice("--expect-step=".length));
    else if (arg.startsWith("--")) usage(`未知参数: ${arg}`);
    else positional.push(arg);
  }
  if (positional.length !== 1) usage();
  if (result.expectStep != null && (!Number.isInteger(result.expectStep) || result.expectStep < 0 || result.expectStep > 10)) {
    usage("--expect-step 必须是 0–10 的整数");
  }
  result.projectDirectory = positional[0];
  return result;
}

const options = parseArgs(process.argv.slice(2));
try {
  const result = await checkProject(options.projectDirectory, { writeState: options.writeState });
  if (options.json) console.log(JSON.stringify(result.state, null, 2));
  else console.log(formatGateReport(result));
  if (options.expectStep != null) {
    const passed = result.state.currentContiguousStep >= options.expectStep;
    console.log(`--expect-step ${options.expectStep}: ${passed ? "OK" : `未达到（当前 ${result.state.currentContiguousStep}）`}`);
    if (!passed) process.exitCode = 1;
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
