# 凭证配置清单

本文只记录系统需要的凭证名称、用途和安全配置方法，不记录 Key、Token、Bearer 或 Secret 的实际值。实际凭证不应进入 Git 或聊天记录，也不要出现在截图、日志和命令行参数中。

## 1. X / Twitter

### 只读数据源：Apidance

- 变量名：`APIDANCE_API_KEY`
- 用途：读取公开 X 帖子、搜索、发布后回读和指标采集。
- 当前机器存储：macOS Keychain，Generic Password 服务名为 `APIDANCE_API_KEY`。
- 代码入口：[X运营/运营系统/lib/apidance.mjs](X运营/运营系统/lib/apidance.mjs)

检查 Keychain 中是否存在配置，不打印值：

```bash
security find-generic-password -s APIDANCE_API_KEY >/dev/null \
  && echo "APIDANCE_API_KEY ready" \
  || echo "APIDANCE_API_KEY missing"
```

临时环境变量方式（只在私有终端会话中使用）：

```bash
export APIDANCE_API_KEY="<从 Apidance 控制台取得的值>"
```

更推荐在目标 macOS 机器使用 **Keychain Access** 写入同名 Generic Password，而不是写入项目 `.env`。不要把明文 Key 作为 `security` 命令参数传入，因为它可能进入 shell 历史；如果必须自动化写入，应由专用 Secret Manager 或交互式安全注入完成。

### X 写入

当前系统没有配置，也不需要以下凭证：

- `X_API_KEY`
- `TWITTER_API_KEY`
- `X_BEARER_TOKEN`
- `X_ACCESS_TOKEN`

发帖由 Codex 浏览器中的 X 登录会话完成；Apidance 只负责读取和回读。不要为了补齐变量而创建未经验证的 X API 写入链。

## 2. TTS / Volcengine Seed

视频旁白脚本不直接读取密钥，而是调用私有 TTS 运行时。代码入口：[X运营/视频项目/generate-narration.mjs](X运营/视频项目/generate-narration.mjs)

频道默认先试听 `volcengine_seed` 的 `xiaohe2`，显示名为“小何 2.0”，音调从 `pitch 0` 开始。voice ID、显示名和音调可以进入模板与审核记录。每支片仍须完成同稿试听，并人工复核开头、中段和结尾。

### 运行时定位

- 变量名：`VIDEO_TTS_SERVICE_ROOT`
- 当前脚本默认路径：`/Users/bill/mygit/memesearch`
- 迁移到其他机器时，应指向包含 `server/services/ttsProviderService.js` 的私有运行时目录。

例如：

```bash
export VIDEO_TTS_SERVICE_ROOT="/private/path/to/memesearch"
```

### 私有运行时变量

当前推荐的 Seed TTS 配置是：

- `TTS_ENABLED=true`
- `TTS_PROVIDER=volcengine_seed`
- `VOLCENGINE_TTS_API_KEY=<由私有运行时或 Secret Manager 注入>`
- `VOLCENGINE_TTS_SEED_ENDPOINT=https://openspeech.bytedance.com/api/v3/tts/create`
- `VOLCENGINE_TTS_SEED_STREAM_ENDPOINT=https://openspeech.bytedance.com/api/v3/tts/unidirectional`
- `VOLCENGINE_TTS_SEED_MODEL=seed-audio-1.0`
- `VOLCENGINE_TTS_SEED_RESOURCE_ID=seed-tts-2.0`

`VOLCENGINE_TTS_API_KEY` 是实际秘密值，原机器只在私有运行时配置。新机器应从火山引擎/豆包语音控制台重新复制，不能从本仓库恢复。

旧版兼容变量只有在目标服务明确要求时才配置：

- `VOLCENGINE_TTS_SEED_APP_ID`
- `VOLCENGINE_TTS_SEED_ACCESS_KEY`
- `VOLCENGINE_TTS_SEED_BEARER`
- `VOLCENGINE_TTS_SEED_APP_KEY`

不要同时填新 API Key 和不必要的旧版凭证，以免无法判断服务实际使用了哪条认证路径。

## 3. 安全迁移步骤

1. 在目标机器创建私有运行时目录，并复制该运行时自己的 `.env.example` 为 `.env`。
2. 只在私有 `.env` 或系统 Secret Manager 中填写 `APIDANCE_API_KEY`、`VOLCENGINE_TTS_API_KEY` 等秘密值；不要放入本仓库。
3. Unix 系统将权限限制为当前用户：

   ```bash
   chmod 600 /private/path/to/memesearch/.env
   ```

4. 通过服务自身的状态检查确认 TTS 已启用，再运行视频项目的旁白命令；不要用真实生产项目反复试错。
5. 迁移完成后轮换曾经出现在聊天、截图、日志或错误粘贴中的旧 Key。

## 4. 当前机器核对结论

- `APIDANCE_API_KEY`：macOS Keychain 中存在；实际值未导出。
- `X_API_KEY`、`TWITTER_API_KEY`、`X_BEARER_TOKEN`、`X_ACCESS_TOKEN`：Keychain 中不存在；当前流程不需要。
- `VOLCENGINE_TTS_API_KEY`：原机器私有 TTS `.env` 中已配置；实际值未导出。
- 2026-08-21 只读探针：`enabled=true`，`configured=true`。
- 同一探针返回 `streaming=true`、`provider=volcengine_seed`、`maxChars=6000`。本次核对没有发起付费合成请求。
- 本文和 GitHub 仓库均不包含任何实际密钥。
