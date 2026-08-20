import { execFile as execFileCallback } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";

const execFile = promisify(execFileCallback);
const defaultMemeSearchRepo = "/Users/bill/.codex/deployments/memesearch-main-0adfb3cf";

function notConfiguredError() {
  const error = new Error("APIDANCE_API_KEY is not configured");
  error.code = "APIDANCE_NOT_CONFIGURED";
  return error;
}

async function loadKeychainCredential() {
  if (process.platform !== "darwin") return false;
  try {
    const { stdout } = await execFile(
      "security",
      ["find-generic-password", "-s", "APIDANCE_API_KEY", "-w"],
      { maxBuffer: 20_000 }
    );
    const credential = stdout.trim();
    if (!credential) return false;
    process.env.APIDANCE_API_KEY = credential;
    return true;
  } catch {
    return false;
  }
}

export async function assertConfigured() {
  if (String(process.env.APIDANCE_API_KEY || "").trim()) return;
  if (await loadKeychainCredential()) return;
  throw notConfiguredError();
}

export async function apidanceService({ repo: requestedRepo } = {}) {
  await assertConfigured();
  const repo = requestedRepo || process.env.MEMESEARCH_REPO || defaultMemeSearchRepo;
  return import(pathToFileURL(path.join(repo, "server/services/twitterApidanceService.js")).href);
}
