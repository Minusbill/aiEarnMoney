# 素材清单

状态：代表段与后续全片均只使用下列可追溯素材。官网页面是第一方公开呈现，不等同于独立性能测评；编辑图与纯纯概念层不承担事实证明。

| ID | 文件/URL | 类型 | 题材证据角色 | 来源 | 权利/许可 | 采集时间 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A1 | `assets/cover-video-1920x1080.png` | 确定性封面 | 编辑概念层 + 官网 Go2 事实小窗 | 本项目 `cover.json`；Go2 来源为 <https://www.unitree.com/go2> | 纯纯为编辑角色；官网截图为编辑性公开网页引用 | 2026-08-12 | 首帧 / beat-01 前 1 秒 | 是 | 概念层不能被读为宇树背书；封面审核仍待人工确认 |
| A2 | `assets/chunchun-unitree-product-lines-concept-v5.png` | 生成概念图 | 非证据装饰 | SuperToken `Image2`，以原 chibi 图为续作参考 | 编辑用途；非产品事实 | 2026-08-12 | A1 概念层 | 是 | 无文字；不代表真实机器人、产品 UI、部署或公司背书 |
| A3 | `ui-capture/unitree-go2-2026-08-12/full.png` | 真实官网截图 | 产品全貌 / 开场对象 | <https://www.unitree.com/go2> | 公开网页的编辑性引用；保留来源与采集记录 | 2026-08-12 | beat-01、02 | 是 | SHA-256 `7972303a336bba30e7101394a77bf11562bd878ee8cf82c23f5a137880d00d3e`；仅证明采集时页面呈现 |
| A4 | `ui-capture/unitree-g1-2026-08-12/full.png` / `motion-runtime/public/unitree-pilot-g1.png` | 真实官网截图 / 同字节运行时副本 | 产品全貌 / 形态切换 | <https://www.unitree.com/g1> | 公开网页的编辑性引用；保留来源与采集记录 | 2026-08-12 | pilot beat-02、03、05 | 是 | 两个文件同 SHA-256 `a970862f22ab90db590d6d12a60773c9f72878fa54772c8d4d0dad7d1678913f`；不证明通用任务能力 |
| A5 | `ui-capture/unitree-go2-2026-08-12/operations/go2-product-scroll/operation.mp4` | 无认证公开网页操作录制 | 旧录屏失败证据 | <https://www.unitree.com/go2> | 公开网页的编辑性引用；无 cookie、无登录、无音频 | 2026-08-12 | 只用于解释旧片抖动来源 | 否 | 1920×1080；SHA-256 `54be573f01fb11b55d99e23a4d936cbc1f3c593d4e6fa2890b14d21c4d6f9172`；25fps、加载期和单次 `scrollBy` 使其不适合作为 30fps 候选主镜头 |
| A6 | `ui-capture/unitree-go2-2026-08-12/operations/go2-product-scroll/before.png` | 真实官网状态帧 | 旧操作前状态 | <https://www.unitree.com/go2> | 同 A5 | 2026-08-12 | 失败分析 | 是 | SHA-256 `7972303a336bba30e7101394a77bf11562bd878ee8cf82c23f5a137880d00d3e` |
| A7 | `ui-capture/unitree-go2-2026-08-12/operations/go2-product-scroll/after.png` | 真实官网状态帧 | 操作后状态 | <https://www.unitree.com/go2> | 同 A5 | 2026-08-12 | 代表段终态与抖动检查 | 是 | SHA-256 `ac4728099fe809e24ddee176b3cb719c72e8d220e52e0db99c0b6ec9d39bc1b0` |
| A8 | `ui-capture/unitree-about-2026-08-12/full.png` | 真实官网截图 | 公司公开定位文字 | <https://www.unitree.com/about> | 公开网页的编辑性引用 | 2026-08-12 | beat-06 | 是 | SHA-256 `86d95a80aa1fb8d9ebec525b0135fe05bcf0520cb0a0d02998459467cfe5860b`；仅为公司表述 |
| A10 | `assets/go2-public-scroll-stabilized-v2.mp4` | 旧录屏派生片段 | 旧候选失败证据 | 原始 A5，<https://www.unitree.com/go2> | 公开网页的编辑性引用 | 2026-08-12 | 只用于复盘 | 否 | SHA-256 `d29dea2fe7ed079cd1e331def0fb9858eddc3744fde3413a4f757dc19edde315`；仍继承浏览器采样与错误落点，禁止进入候选 |
| A11 | `assets/official-unitree-product-pair-v3.png` | 确定性编辑合成图 | 早期双产品静态候选 | A3、A4；<https://www.unitree.com/go2>、<https://www.unitree.com/g1> | 两个无认证公开页面的编辑性并列；标签是本项目编辑标注 | 2026-08-12 | 只保留为早期素材证据；当前代表段未使用 | 否 | SHA-256 `ce351640e4025c28478306acbcf0f01f47e937fa88667655c5d3fc82f7c9da82`；当前运行时由 A13 与 A4 组成双栏焦点接力，避免账本误报单张合成图 |
| A12 | `ui-capture/unitree-go2-fullpage-v2-2026-08-12/full.png` | 真实官网全页截图 | Go2 确定性页面运镜母版 | <https://www.unitree.com/go2> | 公开网页的编辑性引用；无 cookie、无登录 | 2026-08-12 | pilot beat-04 | 是 | SHA-256 `98390ba07d8179e82918382cce2eb35f3b0c88ac194d0865f4cd9f4e57e88920`；只证明采集时页面呈现 |
| A13 | `motion-runtime/public/unitree-pilot-go2-strip.png` | 确定性裁切纹理 | 双栏 Go2 证据面板 + 稳定纵向运镜 | A12；<https://www.unitree.com/go2> | A12 的确定性编辑派生，不新增产品事实 | 2026-08-12 | pilot beat-02、03、04 | 是 | 1920×2800；SHA-256 `8e40bea241cc495fc65918f110f8dfa60611c284efd786fe1ca96c52f50ccb1a`；beat-04 仅使用整数 y 坐标 |
| A9 | 程序化产品线关系图（待制作） | 编辑图 | 技术/产品形态关系 | 本项目原创，依据 A3、A4、A8 | 自有编辑图 | 全片时序锁定后 | beat-05、07 | 是 | 需标“编辑分析”；不模拟官网或性能数据 |
| S1 | <https://www.unitree.com/about> | 第一方来源 | 公司公开定位 | Unitree 官网 | 链接引用 | 2026-08-12 观察 | 公司范围与边界 | 是 | 不外推为独立验证 |
| S2 | <https://www.unitree.com/go2> | 第一方来源 | 四足产品公开呈现 | Unitree 官网 | 链接引用 | 2026-08-12 观察 | Go2 产品形态 | 是 | 不外推长期可靠性 |
| S3 | <https://www.unitree.com/g1> | 第一方来源 | 人形产品公开呈现 | Unitree 官网 | 链接引用 | 2026-08-12 观察 | G1 产品形态 | 是 | 不外推通用自主或实际部署 |

禁止：使用动作短视频、IPO 报道、估值、股价、第三方营销片或生成机器人图证明产品能力；将纯纯、概念机器人或编辑关系图伪装成宇树官方素材。
