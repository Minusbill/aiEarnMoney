# Coldcard 官方警告：部分旧种子可能不够随机

## 发布配置（不进入正文）
**账号**：@memegoai  
**模式**：publish  
**内容类型**：x-post  
**选题线**：Crypto 安全事件  
**来源**：Coinkite / Coldcard Security Advisory；Decrypt 转述 Galaxy Research（2026 年 8 月 2 日）

## X正文
Coldcard 官方目前置顶着一条安全公告：部分固件生成的 Bitcoin 种子，可能存在熵不足风险。

官方列出的受影响范围包括：Mk2/Mk3 的 4.0.1（2021 年 3 月）至 4.1.9；Mk4/Mk5 的标准固件 5.6.0、Edge 6.6.0X 之前；Q 的标准固件 1.5.0Q、Edge 6.6.0QX 之前。

最容易被忽略的一句是：更新固件不能修复已经生成的旧种子。符合条件的钱包要按官方指引迁移到新种子；“冷钱包离线”也不等于种子生成过程一定安全。

官方公告还列出独立、私密的骰子熵和强唯一 BIP-39 passphrase 等风险例外，但不建议把“我应该没事”当安全策略。先核固件版本，再按官方迁移流程处理，别把助记词输入任何网站。

官方公告：https://blog.coinkite.com/coldcard-mk3-seed-generation-warning/

来源：Coinkite / Coldcard Security Advisory；盗币规模与攻击仍在进行的说法来自 Decrypt 对 Galaxy Research 的转述
