# 新环境安装与复现

本文是本仓库的集中式安装入口。它描述仓库内已经确认的依赖、运行命令和边界；它不把原机器上的本地插件、凭证或未提交媒体伪装成可由 Git 自动恢复的内容。

## 1. 获取仓库

```bash
git clone git@github.com:Minusbill/aiEarnMoney.git
cd aiEarnMoney
```

没有 SSH Key 时可以使用 HTTPS：

```bash
git clone https://github.com/Minusbill/aiEarnMoney.git
cd aiEarnMoney
```

默认分支是 `main`。

## 2. 基础环境

### 必需

- Git
- Node.js 和 npm
- `ffmpeg` 与 `ffprobe`：视频合成、解码、抽帧和音频 QA 脚本会调用它们

HyperFrames 官方 CLI 的项目基线要求 Node.js `>=22`；本机验证基线是 Node.js `v22.16.0`、npm `10.9.2`。`motion-runtime` 当前没有在 `package.json` 声明 `engines`，但建议使用 Node.js 22 LTS 或更新的 LTS 版本。

安装后先检查：

```bash
node --version
npm --version
ffmpeg -version
ffprobe -version
```

Node.js、FFmpeg 的安装方式随操作系统不同，建议使用各自的官方安装包或系统包管理器。仓库没有锁定操作系统级包的版本，因此不能保证一条跨平台命令完成全部系统依赖安装。

### 按需安装

- ImageMagick（命令通常是 `magick`）：需要图片转换、拼接或某些封面流程时再安装。
- Chromium：公开网页采集使用 Playwright。安装 `motion-runtime` 的 npm 依赖后执行 `npx playwright install chromium`；Linux 如果缺少系统库，再按 Playwright 提示安装对应依赖。
- Whisper.cpp 和模型文件：只有需要重新做旁白对齐/转写时才需要。模型文件不在仓库中，也没有统一的跨平台安装脚本；现有项目中的对齐 JSON 只是历史产物，不能当作模型安装包。

## 3. 安装 Motion Runtime

这是仓库中依赖锁定最完整的视频运行时。它的 `package-lock.json` 锁定了 React、Remotion `4.0.484`、Three.js `0.185.1`、Playwright `1.62.1` 和 TypeScript `6.0.3` 等依赖。

```bash
cd X运营/视频项目/motion-runtime
npm ci
npx playwright install chromium
```

如果 `package-lock.json` 与 `package.json` 被有意修改导致 `npm ci` 拒绝，再使用 `npm install` 并提交相应锁文件；正常克隆不应需要这一步。

快速验证渲染链：

```bash
# 输出一张代表帧，验证 Remotion 启动和 TypeScript/React 依赖
npm run still -- --frame=120 --output=out/qa/f120.png

# 渲染默认示例
npm run render
```

公开网页采集需要一个项目目录和采集规格：

```bash
npm run capture -- <视频目录> --spec ui-capture/capture-spec.json
```

采集脚本只接受公开、无认证页面，不读取 Cookie、登录态或密钥。

## 4. 使用 HyperFrames 项目

仓库中的 HyperFrames composition 通常位于某个视频目录的 `motion/` 子目录。各项目的 `package.json` 会固定 CLI 版本（当前已有项目脚本常见为 `hyperframes@0.8.3`），应优先使用项目自己的脚本：

```bash
cd X运营/视频项目/<视频目录>/motion/<HyperFrames目录>
npm run check
npm run render
```

需要预览时：

```bash
npm run dev
```

`dev` 会持续占用终端，停止时按 `Ctrl-C`。带有 Three.js 或 esbuild 依赖的 composition 先执行：

```bash
npm install
```

### Codex Skills / 插件

项目文档要求进入 HyperFrames 工作流前先加载对应 Skill。Skill 不随本仓库提交，也没有仓库级插件清单；在已安装 HyperFrames CLI 和 Codex Skills 的环境中，可以刷新核心及已经安装过的 Skill：

```bash
npx hyperframes skills update
```

只刷新单个 Skill：

```bash
npx hyperframes skills update <skill-name>
```

安装或更新 Skill 后需要重启 Codex/Agent 会话，才能让新 Skill 生效。仓库中出现的 `/hyperframes`、`/media-use` 等名称是工作流引用，不代表对应的 Skill 文件已经包含在 GitHub 仓库里。

HyperFrames CLI 版本升级前先查看差异：

```bash
npx hyperframes@latest upgrade --project . --check
npx hyperframes@latest upgrade --project .
```

不要为了“安装全部插件”直接执行未经审计的批量安装。项目文档明确记录了部分外部 Skill 只是方法参考，未安装或未在本机验证。

## 5. 凭证和外部服务

凭证不写入 Git。旁白生成脚本使用私有 TTS 运行时，支持通过 `VIDEO_TTS_SERVICE_ROOT` 指定服务地址；服务凭证仍需在目标环境的私有运行时中配置：

```bash
export VIDEO_TTS_SERVICE_ROOT="https://<your-private-tts-service>"
```

不设置时脚本使用其内置默认服务地址，但这不等于目标环境一定能访问或拥有权限。没有凭证时不要运行会请求外部服务的生成命令，也不要把 Key 写入项目文件、日志、`.env` 或提交记录。

生成式 B-roll、外部图片、语音和其他第三方服务同样需要单独配置。仓库没有可安全公开的统一 `.env.example`，因此这些能力不能从 GitHub 克隆自动恢复。

## 6. 媒体文件和生成结果

为避免把大文件和结果作品推入 Git，`.gitignore` 排除了：

- `mp4`、`mov`、`webm`、`mp3`、`wav` 等视频和音频文件；
- 各视频目录的 `assets/`、`audio/`、`ui-capture/`、`final/`、`review/` 等目录；
- `node_modules/`、渲染输出、抽帧、快照和缓存。

因此，GitHub 克隆包含的是代码、脚本、生产文档和可提交的元数据，不是完整素材归档。要重渲染某支片，必须从受控的本地备份或素材源恢复该项目所需媒体，并放回项目约定路径；不能把“仓库能成功安装”理解成“已有成片能直接重建”。

## 7. 视频项目命令

从仓库根目录执行：

```bash
# 创建新项目骨架
node X运营/视频项目/video-project.mjs init <视频目录>

# 检查项目文档门
node X运营/视频项目/check-project.mjs <视频目录>

# 试片或成片合成
node X运营/视频项目/render-video.mjs pilot <视频目录>
node X运营/视频项目/render-video.mjs compose <视频目录>

# 对成片做解码、时长、响度和抽帧 QA
node X运营/视频项目/verify-video.mjs <视频文件> --output <qa.json>
```

`check-project.mjs`、`verify-video.mjs` 的通过只代表对应的自动检查通过；视频项目合同仍要求人工试听、逐帧复核和素材来源核验。

## 8. 新环境验收清单

先完成最小验收，再开始恢复某支视频的素材：

```bash
git status --short --branch
node --version
npm --version
ffmpeg -version
ffprobe -version

cd X运营/视频项目/motion-runtime
npm ci
npx playwright install chromium
npm run still -- --frame=120 --output=out/qa/f120.png
```

如果这一组命令通过，说明 Git、Node/npm、FFmpeg、Playwright 和 Motion Runtime 的基础链路可用；它不证明外部凭证、Whisper 模型、媒体素材或所有 HyperFrames Skill 已经就绪。

## 已知限制

这份文档解决的是“新环境如何开始配置”，不是完整的可复现发布镜像。当前仓库仍缺少操作系统级依赖锁定、Whisper 模型分发、外部服务凭证管理和完整 Codex Skill/插件包；这些需要后续单独建立受控的安装渠道。
