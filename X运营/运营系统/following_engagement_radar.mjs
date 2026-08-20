#!/usr/bin/env node

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { apidanceService } from "./lib/apidance.mjs";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const registryPath = path.join(scriptDir, "消息源注册表.json");
const defaultOutputPath = path.join(scriptDir, "关注互动候选", "latest.json");
const defaultFollowingServiceRepo = "/Users/bill/mygit/memesearch";
const connectionPageSize = 50;

const primarySourceClasses = new Set([
  "primary_company",
  "primary_research",
  "primary_regulator",
  "primary_actor"
]);

const sourceClassRank = new Map([
  ["primary_regulator", 0],
  ["primary_company", 1],
  ["primary_research", 2],
  ["primary_actor", 3],
  ["reliable_media", 4],
  ["specialist_media", 5],
  ["longform_interview", 6],
  ["community_forum", 7],
  ["creator_radar", 8],
  ["trend_radar", 9],
  ["adoption_signal", 10]
]);

function usage(message = "") {
  if (message) console.error(`ERROR: ${message}`);
  console.error([
    "Usage:",
    "  node X运营/运营系统/following_engagement_radar.mjs discover [options]",
    "",
    "Options:",
    "  --account @memegoai       X account whose public following list is sampled",
    "  --following-limit 100     Maximum followed accounts sampled (1-200)",
    "  --account-limit 100       Maximum followed accounts whose timelines are read",
    "  --posts-per-account 10    Recent original posts read per account (1-20)",
    "  --hours 168               Freshness window in hours (1-720)",
    "  --limit 100               Maximum quote/comment recommendations returned (1-100)",
    "  --output PATH             JSON report path; defaults to 关注互动候选/latest.json",
    "  --no-write                Do not save the report",
    "  --fixture PATH            Isolated fixture; never calls Apidance",
    "  --service-repo PATH       Apidance implementation with public following support",
    "  --now ISO                 Fixed clock for deterministic review",
    "  --json                    Print the full report as JSON"
  ].join("\n"));
  process.exit(2);
}

function parsePositiveInteger(value, flag, min, max) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    usage(`${flag} must be an integer from ${min} to ${max}`);
  }
  return number;
}

function parseArgs(argv) {
  const [command, ...tokens] = argv;
  if (command !== "discover") usage("command must be discover");
  const options = {
    command,
    account: "@memegoai",
    followingLimit: 100,
    accountLimit: 100,
    postsPerAccount: 10,
    hours: 168,
    limit: 100,
    output: defaultOutputPath,
    write: true,
    fixture: null,
    serviceRepo: process.env.FOLLOWING_RADAR_MEMESEARCH_REPO || process.env.MEMESEARCH_REPO || defaultFollowingServiceRepo,
    now: null,
    json: false
  };
  const flags = new Map([
    ["--account", "account"],
    ["--following-limit", "followingLimit"],
    ["--account-limit", "accountLimit"],
    ["--posts-per-account", "postsPerAccount"],
    ["--hours", "hours"],
    ["--limit", "limit"],
    ["--output", "output"],
    ["--fixture", "fixture"],
    ["--service-repo", "serviceRepo"],
    ["--now", "now"]
  ]);
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (token === "--json") {
      options.json = true;
      continue;
    }
    if (token === "--no-write") {
      options.write = false;
      continue;
    }
    const property = flags.get(token);
    if (!property) usage(`unexpected argument ${token}`);
    const value = tokens[index + 1];
    if (!value || value.startsWith("--")) usage(`missing value for ${token}`);
    options[property] = value;
    index += 1;
  }
  options.account = String(options.account).replace(/^@/, "").trim();
  if (!/^[A-Za-z0-9_]{1,15}$/.test(options.account)) usage("--account must be a valid X handle");
  options.followingLimit = parsePositiveInteger(options.followingLimit, "--following-limit", 1, 200);
  options.accountLimit = parsePositiveInteger(options.accountLimit, "--account-limit", 1, options.followingLimit);
  options.postsPerAccount = parsePositiveInteger(options.postsPerAccount, "--posts-per-account", 1, 20);
  options.hours = parsePositiveInteger(options.hours, "--hours", 1, 720);
  options.limit = parsePositiveInteger(options.limit, "--limit", 1, 100);
  if (options.now && !Number.isFinite(Date.parse(options.now))) usage("--now must be a valid ISO timestamp");
  if (!options.write && options.output !== defaultOutputPath) usage("--output cannot be combined with --no-write");
  return options;
}

function compact(value, limit = 800) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, limit);
}

function normaliseHandle(value) {
  return String(value || "").replace(/^@/, "").trim().toLowerCase();
}

function normaliseUser(user) {
  const handle = normaliseHandle(user?.handle || user?.screen_name || user?.username);
  const id = String(user?.id || user?.id_str || "").trim();
  if (!handle && !id) return null;
  return {
    id,
    handle,
    name: compact(user?.name || user?.authorName, 160),
    verified: user?.verified === true,
    followersCount: Number.isFinite(Number(user?.followersCount)) ? Number(user.followersCount) : null
  };
}

function normalisePost(post, fallbackHandle = "") {
  const handle = normaliseHandle(post?.handle || fallbackHandle);
  const id = String(post?.id || post?.id_str || "").trim();
  const createdAt = String(post?.createdAt || post?.publishedAt || post?.created_at || "").trim();
  const media = Array.isArray(post?.media) ? post.media.filter((item) => item && typeof item === "object") : [];
  if (!id || !handle || !createdAt) return null;
  return {
    id,
    url: String(post?.url || `https://x.com/${handle}/status/${id}`),
    handle,
    authorName: compact(post?.authorName || post?.name, 160),
    createdAt: Number.isFinite(Date.parse(createdAt)) ? new Date(createdAt).toISOString() : createdAt,
    text: compact(post?.text, 1200),
    media,
    metrics: {
      replies: numericOrNull(post?.metrics?.replies),
      retweets: numericOrNull(post?.metrics?.retweets ?? post?.metrics?.reposts),
      likes: numericOrNull(post?.metrics?.likes),
      views: numericOrNull(post?.metrics?.views)
    }
  };
}

function numericOrNull(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function errorSummary(error) {
  return {
    code: String(error?.code || "RADAR_RETRIEVAL_ERROR"),
    message: compact(error?.message || error, 240)
  };
}

function buildSourceIndex(registry) {
  const index = new Map();
  for (const source of registry.sources || []) {
    const handles = [source.handle, ...(source.retrieval || []).map((route) => route.handle)]
      .map(normaliseHandle)
      .filter(Boolean);
    for (const handle of handles) {
      const entries = index.get(handle) || [];
      entries.push({
        id: String(source.id || ""),
        displayName: String(source.displayName || ""),
        sourceClass: String(source.sourceClass || ""),
        coverage: Array.isArray(source.coverage) ? source.coverage.map(String) : []
      });
      index.set(handle, entries);
    }
  }
  return index;
}

function sourceFor(handle, sourceIndex) {
  const entries = [...(sourceIndex.get(normaliseHandle(handle)) || [])]
    .sort((left, right) => (sourceClassRank.get(left.sourceClass) ?? 99) - (sourceClassRank.get(right.sourceClass) ?? 99));
  const strongest = entries[0] || null;
  return {
    registered: entries.length > 0,
    sourceClass: strongest?.sourceClass || "unregistered_following",
    sourceIds: entries.map((entry) => entry.id),
    coverage: [...new Set(entries.flatMap((entry) => entry.coverage))],
    primary: primarySourceClasses.has(strongest?.sourceClass)
  };
}

function riskReasons(text) {
  const body = String(text || "");
  const reasons = [];
  if (/^RT\s*@/i.test(body)) reasons.push("转帖放大内容，不作为主动互动对象");
  if (/^@[A-Za-z0-9_]{1,15}\b/.test(body)) reasons.push("回复帖缺少完整上下文");
  if (!/[\p{L}\p{N}]/u.test(body) || Array.from(body).length < 8) reasons.push("正文信息不足");
  if (/(?:airdrop|giveaway|whitelist|presale|mint\b|pump\b|100x|合约地址|空投|抽奖|白名单|预售|喊单)/i.test(body)) {
    reasons.push("疑似抽奖、空投或代币推广");
  }
  if (/(?:buy now|sell now|price target|take profit|stop loss|long \$|short \$|建仓|止损|目标价|买入|卖出)/i.test(body)) {
    reasons.push("包含交易指令或价格喊单");
  }
  if (/(?:election|republican|democrat|trump|biden|immigration|gaza|ukraine|战争|大选|共和党|民主党|移民|特朗普|拜登)/i.test(body)) {
    reasons.push("涉及政治或地缘争议，需单独事实链");
  }
  if (/(?:sponsored|affiliate link|use my code|推广合作|返佣|邀请码)/i.test(body)) reasons.push("可能含推广或返佣关系");
  return reasons;
}

function hasEventSignal(text) {
  return /\b(released?|launch(?:ed|ing)?|announc(?:ed|ement)|shipp(?:ed|ing)|open[- ]?sourc(?:ed|ing)|available|introduc(?:ed|ing)|published|benchmark|earnings|revenue|results|partnership|funding|acqui(?:red|sition)|unveil(?:ed|ing)|deploy(?:ed|ment)|roll(?:ed)? out|update[ds]?|new version|v\d)\b|发布|上线|开源|推出|开放|论文|基准|财报|营收|业绩|融资|合作|收购|量产|发货|实测|更新|版本|现已可用/i.test(String(text || ""));
}

function interactionAngle(text) {
  const body = String(text || "");
  if (/(?:benchmark|论文|基准|测评|eval)/i.test(body)) return "补测试任务、版本、基线和复现条件，避免把单次结果写成通用能力。";
  if (/(?:earnings|revenue|财报|营收|业绩)/i.test(body)) return "补财报期间、原始口径和一次性因素，不讨论买卖或价格方向。";
  if (/(?:release|launch|上线|发布|推出|available|开放)/i.test(body)) return "补可用地区、价格、版本或权限条件，说明中文读者今天能否实际用上。";
  if (/(?:open[- ]?source|开源|paper|论文)/i.test(body)) return "补许可证、权重/代码是否开放，以及读者是否能独立复跑。";
  return "补一个可核验的使用条件、限制或对比角度，不复述原帖。";
}

function freshness(post, nowMs, hours) {
  const publishedAtMs = Date.parse(post.createdAt);
  const ageHours = Number.isFinite(publishedAtMs) ? (nowMs - publishedAtMs) / 3_600_000 : null;
  return {
    publishedAt: Number.isFinite(publishedAtMs) ? new Date(publishedAtMs).toISOString() : null,
    ageHours: Number.isFinite(ageHours) ? Number(ageHours.toFixed(2)) : null,
    withinWindow: Number.isFinite(ageHours) && ageHours >= 0 && ageHours <= hours
  };
}

function nativeMedia(post) {
  return {
    available: post.media.length > 0,
    count: post.media.length,
    types: [...new Set(post.media.map((media) => String(media.type || "unknown")))]
  };
}

function classifyPost(post, source, nowMs, hours) {
  const postFreshness = freshness(post, nowMs, hours);
  const risks = riskReasons(post.text);
  const eventSignal = hasEventSignal(post.text);
  const media = nativeMedia(post);
  let action = "watch";
  let evidenceStatus = "unknown";
  let evidenceBoundary = "这条 X 帖只能证明该账号公开说了什么；事件本身仍需要追到原始文件、产品页或具名报道。";
  const reasons = [];

  if (!postFreshness.withinWindow) {
    action = "exclude";
    risks.push("超出本轮时效窗口或发布时间不可解析");
  } else if (risks.length) {
    action = "exclude";
  } else if (source.primary && eventSignal) {
    action = "quote";
    evidenceStatus = "source-reported";
    evidenceBoundary = "这是已登记的一手账号公开表述；引用前仍要核对原帖所指版本、范围、地区或文件口径。";
    reasons.push(`已登记为 ${source.sourceClass} 一手来源`);
    reasons.push("正文出现发布、披露、研究或工程事件信号");
  } else if (eventSignal) {
    action = "comment";
    reasons.push("正文出现可追溯的事件信号");
    reasons.push("来源尚未满足直接引用的一手确认条件");
  } else {
    reasons.push("未识别到足以支持即时互动的具体新事件");
  }

  if (postFreshness.withinWindow) reasons.push(`发布于 ${postFreshness.ageHours} 小时内`);
  if (media.available) reasons.push(`原帖带 ${media.count} 个原生媒体对象`);
  if (action === "quote") reasons.push(media.available ? "建议引用并保留原生媒体" : "原帖无媒体，不补装饰图");
  if (action === "comment") reasons.push("仅生成评论角度，不自动回复");

  return {
    action,
    freshness: postFreshness,
    sourceClass: source.sourceClass,
    sourceIds: source.sourceIds,
    sourceCoverage: source.coverage,
    sourceRegistered: source.registered,
    nativeMedia: media,
    evidenceStatus,
    evidenceBoundary,
    risk: {
      level: action === "exclude" ? "high" : action === "comment" ? "medium" : "low",
      reasons: [...new Set(risks)]
    },
    reasons: [...new Set(reasons)],
    ...(action === "comment" ? { interactionAngle: interactionAngle(post.text) } : {}),
    ...(action === "quote" ? { mediaPlan: media.available ? "保留引用原帖的原生媒体" : "不添加装饰性图片" } : {})
  };
}

function candidateFrom(post, author, source, classification) {
  return {
    action: classification.action,
    author: {
      handle: `@${post.handle}`,
      name: post.authorName || author.name || "",
      verified: author.verified || false
    },
    post: {
      id: post.id,
      url: post.url,
      text: post.text,
      createdAt: post.createdAt,
      metrics: post.metrics
    },
    freshness: classification.freshness,
    source: {
      registered: classification.sourceRegistered,
      sourceClass: classification.sourceClass,
      sourceIds: classification.sourceIds,
      coverage: classification.sourceCoverage
    },
    nativeMedia: classification.nativeMedia,
    evidenceStatus: classification.evidenceStatus,
    evidenceBoundary: classification.evidenceBoundary,
    risk: classification.risk,
    reasons: classification.reasons,
    ...(classification.interactionAngle ? { interactionAngle: classification.interactionAngle } : {}),
    ...(classification.mediaPlan ? { mediaPlan: classification.mediaPlan } : {})
  };
}

function compareCandidates(left, right) {
  const actionRank = new Map([["quote", 0], ["comment", 1], ["watch", 2], ["exclude", 3]]);
  const actionDelta = (actionRank.get(left.action) ?? 9) - (actionRank.get(right.action) ?? 9);
  if (actionDelta) return actionDelta;
  const sourceDelta = (sourceClassRank.get(left.source.sourceClass) ?? 99) - (sourceClassRank.get(right.source.sourceClass) ?? 99);
  if (sourceDelta) return sourceDelta;
  const mediaDelta = Number(right.nativeMedia.available) - Number(left.nativeMedia.available);
  if (mediaDelta) return mediaDelta;
  return Date.parse(right.post.createdAt) - Date.parse(left.post.createdAt);
}

function createFixtureClient(fixture) {
  const timelines = new Map(Object.entries(fixture.timelines || {}).map(([handle, value]) => [normaliseHandle(handle), value]));
  const pages = Array.isArray(fixture.followingPages) ? fixture.followingPages : [];
  return {
    async getUserFollowing(_account, { cursor = "" } = {}) {
      const page = pages.find((candidate) => String(candidate.requestCursor || "") === String(cursor || ""));
      if (!page) throw Object.assign(new Error(`fixture following page missing for cursor ${cursor || "<first>"}`), { code: "FIXTURE_FOLLOWING_PAGE_MISSING" });
      if (page.error) throw Object.assign(new Error(String(page.error)), { code: "FIXTURE_FOLLOWING_ERROR" });
      return { users: page.users || [], cursor: String(page.cursor || ""), endpoint: "fixture.following" };
    },
    async getUserTweets(handle) {
      const timeline = timelines.get(normaliseHandle(handle));
      if (!timeline) return { posts: [], endpoint: "fixture.timeline" };
      if (timeline.error) throw Object.assign(new Error(String(timeline.error)), { code: "FIXTURE_TIMELINE_ERROR" });
      return { posts: timeline.posts || [], endpoint: "fixture.timeline" };
    }
  };
}

async function loadClient(options) {
  if (!options.fixture) {
    const service = await apidanceService({ repo: options.serviceRepo });
    if (typeof service.getUserFollowing !== "function" || typeof service.getUserTweets !== "function") {
      const error = new Error("Configured Apidance implementation does not expose public following and timeline retrieval; refusing to produce an empty radar report.");
      error.code = "APIDANCE_FOLLOWING_UNAVAILABLE";
      throw error;
    }
    return { service, mode: "live" };
  }
  const fixture = JSON.parse(await readFile(path.resolve(options.fixture), "utf8"));
  return { service: createFixtureClient(fixture), mode: "fixture" };
}

async function collectFollowing(service, account, limit) {
  const users = [];
  const seenUsers = new Set();
  const seenCursors = new Set();
  let cursor = "";
  let pagesFetched = 0;
  let stoppedReason = "unknown";
  let error = null;

  while (users.length < limit) {
    let response;
    try {
      response = await service.getUserFollowing(account, {
        count: Math.min(connectionPageSize, limit - users.length),
        cursor
      });
    } catch (caught) {
      error = errorSummary(caught);
      stoppedReason = "retrieval_error";
      break;
    }
    pagesFetched += 1;
    for (const rawUser of response.users || []) {
      const user = normaliseUser(rawUser);
      const key = user?.id || user?.handle;
      if (!key || seenUsers.has(key)) continue;
      seenUsers.add(key);
      users.push(user);
      if (users.length >= limit) break;
    }
    const nextCursor = String(response.cursor || "");
    if (!nextCursor) {
      stoppedReason = "provider_end";
      break;
    }
    if (users.length >= limit) {
      stoppedReason = "following_limit_reached";
      break;
    }
    if (seenCursors.has(nextCursor)) {
      stoppedReason = "repeated_cursor";
      break;
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
  }

  if (error && users.length === 0) {
    const unavailable = new Error(`Public following retrieval failed before any account was sampled: ${error.message}`);
    unavailable.code = error.code;
    throw unavailable;
  }

  return {
    users,
    snapshot: {
      requestedLimit: limit,
      sampledCount: users.length,
      pagesFetched,
      complete: stoppedReason === "provider_end",
      partial: stoppedReason !== "provider_end",
      stoppedReason,
      error,
      note: stoppedReason === "provider_end"
        ? "Apidance 本次未返回下一页游标；该判断只描述本次公开读取结果。"
        : "未取得完整关注名单；报告只基于本次已采样账号，不能表述为全部关注。"
    }
  };
}

async function discover(options) {
  const nowMs = options.now ? Date.parse(options.now) : Date.now();
  const [registry, client] = await Promise.all([
    readFile(registryPath, "utf8").then(JSON.parse),
    loadClient(options)
  ]);
  const sourceIndex = buildSourceIndex(registry);
  const following = await collectFollowing(client.service, options.account, options.followingLimit);
  const authors = following.users.slice(0, options.accountLimit);
  const allCandidates = [];
  const timelineFailures = [];
  const seenPosts = new Set();
  let postsScanned = 0;

  for (const author of authors) {
    try {
      const response = await client.service.getUserTweets(author.handle || author.id, {
        count: options.postsPerAccount,
        includeReplies: false
      });
      for (const rawPost of response.posts || []) {
        const post = normalisePost(rawPost, author.handle);
        if (!post || seenPosts.has(post.id)) continue;
        seenPosts.add(post.id);
        postsScanned += 1;
        const source = sourceFor(post.handle, sourceIndex);
        const classification = classifyPost(post, source, nowMs, options.hours);
        allCandidates.push(candidateFrom(post, author, source, classification));
      }
    } catch (error) {
      timelineFailures.push({ handle: `@${author.handle || author.id}`, ...errorSummary(error) });
    }
  }

  const actionable = allCandidates.filter((candidate) => ["quote", "comment"].includes(candidate.action)).sort(compareCandidates);
  const watchlist = allCandidates.filter((candidate) => candidate.action === "watch").sort(compareCandidates).slice(0, 20);
  const excluded = allCandidates.filter((candidate) => candidate.action === "exclude");
  const excludedByReason = {};
  for (const candidate of excluded) {
    for (const reason of candidate.risk.reasons) excludedByReason[reason] = (excludedByReason[reason] || 0) + 1;
  }
  const recommendations = actionable.slice(0, options.limit);
  const generatedAt = new Date(nowMs).toISOString();
  const report = {
    schemaVersion: 1,
    generatedAt,
    mode: client.mode,
    account: `@${options.account}`,
    executionBoundary: {
      reads: "只读取公开关注关系与公开帖子；不保存未入选的完整关注名单。",
      writes: "只会原子写入本地候选报告；不会点赞、转帖、评论、关注、取关或发私信。",
      factBoundary: "互动量未参与推荐；X 帖仅证明发帖账号公开说了什么。"
    },
    request: {
      followingLimit: options.followingLimit,
      accountLimit: options.accountLimit,
      postsPerAccount: options.postsPerAccount,
      freshnessHours: options.hours,
      recommendationLimit: options.limit
    },
    followingSnapshot: following.snapshot,
    retrieval: {
      accountsAttempted: authors.length,
      accountsSkippedByBudget: Math.max(0, following.users.length - authors.length),
      accountsWithTimelineFailure: timelineFailures.length,
      timelineFailures,
      postsScanned,
      uniquePostsScanned: seenPosts.size
    },
    selectionPolicy: {
      opaqueViralScore: false,
      ordering: ["推荐动作", "已登记来源类别", "是否保留原生媒体", "发布时间"],
      quote: "近期、已登记的一手来源，且正文出现具体发布、披露、研究或工程事件信号。",
      comment: "近期且有可追溯事件信号，但一手确认不足；只给人工补充角度。",
      watch: "未触发即时互动门槛，保留观察而不强行凑数。",
      exclude: "转帖、回复上下文不足、推广/交易话术、政治风险、信息不足或超时。"
    },
    selection: {
      recommendationCount: recommendations.length,
      quoteCount: recommendations.filter((candidate) => candidate.action === "quote").length,
      commentCount: recommendations.filter((candidate) => candidate.action === "comment").length,
      requestedRecommendationLimit: options.limit,
      watchCount: watchlist.length,
      excludedCount: excluded.length,
      excludedByReason
    },
    recommendations,
    watchlist,
    excludedExamples: excluded.sort(compareCandidates).slice(0, 20)
  };
  return report;
}

async function writeAtomically(outputPath, value) {
  await mkdir(path.dirname(outputPath), { recursive: true });
  const temporaryPath = `${outputPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, outputPath);
}

function emit(report, options, outputPath) {
  if (options.json) {
    console.log(JSON.stringify({ ...report, reportPath: outputPath }, null, 2));
    return;
  }
  console.log(`PASS: recommendations=${report.selection.recommendationCount} quote=${report.selection.quoteCount} comment=${report.selection.commentCount} watch=${report.selection.watchCount}`);
  console.log(`FOLLOWING: sampled=${report.followingSnapshot.sampledCount} complete=${report.followingSnapshot.complete} pages=${report.followingSnapshot.pagesFetched}`);
  console.log(`RETRIEVAL: accounts=${report.retrieval.accountsAttempted} posts=${report.retrieval.postsScanned} failures=${report.retrieval.accountsWithTimelineFailure}`);
  for (const candidate of report.recommendations.slice(0, 12)) {
    console.log(`${candidate.action}\t${candidate.author.handle}\t${candidate.post.url}\t${compact(candidate.post.text, 140)}`);
  }
  if (outputPath) console.log(`REPORT: ${outputPath}`);
}

try {
  const options = parseArgs(process.argv.slice(2));
  const report = await discover(options);
  const outputPath = options.write ? path.resolve(options.output) : null;
  if (outputPath) await writeAtomically(outputPath, report);
  emit(report, options, outputPath);
} catch (error) {
  console.error(`ERROR: ${compact(error?.message || error, 300)}`);
  process.exitCode = 2;
}
