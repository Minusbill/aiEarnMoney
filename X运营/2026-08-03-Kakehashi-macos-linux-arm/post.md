# Kakehashi：在 Linux ARM 上跑 macOS 命令行工具

## 发布配置（不进入正文）

**平台**：X

**账号**：@memegoai

**形式**：原创短帖，附项目 GitHub 链接卡，不另传图片或视频

**事实来源**：https://github.com/wie-project/kakehashi

**线索来源**：Hacker News，2026-08-03 当前热门项目页：https://news.ycombinator.com/item?id=49145937

**信息截止**：2026-08-03 20:21（Asia/Shanghai）

## X正文

一段 Darwin 版 7 Zip，正在 Linux ARM 的容器里跑。🔧

开源项目 Kakehashi 在 Linux aarch64 用户态加载 macOS ARM64 的 Mach-O、翻译 BSD syscall。README 列出的已验证范围包括 Darwin 版 7-Zip、curl 和多线程；没有虚拟机，也没有 JIT。

作者给的基准也没有藏着：约 8,000 个文件、240MiB 的压缩任务，原生 Linux 7zz 约 22.5 秒，Darwin 版 7zz 经 Kakehashi 约 118 秒，慢约 5.2 倍。

GUI、codesign、完整 curl 功能、git 和 Xcode 工具链都不在支持范围。它的用途不是追性能，而是某些只依赖 Darwin CLI 的 ARM CI，能不能用 Linux runner 的低分钟价换掉一部分 macOS runner 成本。这个账要按自己的任务实测，不能照搬 README 的示意。

项目：https://github.com/wie-project/kakehashi

来源：Kakehashi GitHub README
