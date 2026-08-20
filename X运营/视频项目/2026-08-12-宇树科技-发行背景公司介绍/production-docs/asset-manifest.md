# 素材清单

状态：已归档首批事实素材；全片编辑图和代表段渲染件尚未生成。官方素材均按编辑性引用记录，不主张转授权或公司背书。

| ID | 文件/URL | 类型 | 题材证据角色 | 来源 | 权利/许可 | 采集时间 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | `assets/prospectus-first-page.png` | 招股书页截图 | 热点发生/时间戳/公司主体 | https://static.sse.com.cn/disclosure/listedinfo/announcement/c/new/2026-07-31/688836_20260731_EDQK.pdf | 上交所公开披露的编辑性引用；不改写为上市证明 | 2026-08-12 | beat-01、封面事实层 | 是 | PNG SHA `e69cf0fe1edc32ed3d8ba7a57791b4d4868f82ff0c3a0c20e31db7f7525bc875` |
| A02 | `assets/official-go2-product.png` | 官方产品截图 | 四足产品全貌 | https://www.unitree.com/go2 | 公司官网公开素材，编辑性引用 | 2026-08-12 | beat-03 产品分支 | 是 | PNG SHA `b5a478369275be8293c1cbfe286a2671c9da6800a578a31a35b35d90374bc34b` |
| A03 | `assets/official-g1-product.png` | 官方产品截图 | 人形产品全貌 | https://www.unitree.com/g1 | 公司官网公开素材，编辑性引用 | 2026-08-12 | beat-03 产品分支、封面事实层 | 是 | PNG SHA `48168c607d2e613f124513915896de2bb71b9ef9c8226e04e5dff89ad5a542fe` |
| A04 | `assets/official-b2-industry.jpg` | 官方产品图 | 行业四足产品全貌 | https://www.unitree.com/b2 | 公司官网公开素材，编辑性引用 | 2026-08-12 | beat-02、beat-03 | 是 | JPEG SHA `541cabe7590e736e93fa2e6018117d3ab1806adf17ea3e6c797b0a30f2393c36` |
| A05 | `assets/editorial-2025-revenue-mix.png` | 编辑数据图 | 2025 主营收入产品结构 | 招股书第八节主营业务收入按产品类别构成表；原始 PDF 同 A01 | 纯纯AI编辑制图；数据以招股书为准 | 2026-08-12 | beat-04 | 是 | 必须保留“数据来源：招股书；编辑制图”说明；SHA `4156b81c8e352e7dcd8f0742ea35af148e18e8351139f4daafe9fd207814c1c6` |
| A06 | `assets/editorial-2025-delivery.png` | 历史编辑数据图 | 旧版销量与均价变化图 | 招股书产销量表；原始 PDF 同 A01 | 纯纯AI编辑制图 | 2026-08-12 | 不进入本次正片 | 是 | 保留为来源归档；它没有完整表达 2025 年人形出货 `5,511` 与销量 `5,215` 的差异，不能替代本片交付口径图。 |
| A07 | `assets/editorial-fundraising-plan.png` | 编辑数据图 | 发行背景辅助信息 | 招股书募投信息；原始 PDF 同 A01 | 纯纯AI编辑制图；本片不作为交易建议 | 2026-08-12 | 备用，不进入代表段 | 是 | SHA `914621415fd63cfecfe9d78d11ffcc212322870f44a3835d67a25c735fb14a7f` |
| A08 | `assets/chunchun-unitree-product-lines-concept-v5.png` | 纯纯AI无字概念层 | 右侧品牌讲解者与产品线隐喻 | 已审阅的宇树产品介绍项目内 Image2 素材；角色原图见 `小红书运营/品牌资产/纯纯角色参考.png` | 纯纯AI自有概念层；不得伪装产品、产品功能或公司背书 | 2026-08-13 | 封面与 beat-01 品牌短停 | 是 | 复用时保留完整人物、双手、双马尾和鞋；不压事实层 |
| A09 | `production-docs/claim-ledger.md` | 事实账本 | 创始人、比较与财务主张的来源追溯 | 本文件记录的各 URL | 文本引用与编辑分析分层 | 2026-08-13 | 全片事实审校 | 是 | 画面中不直接显示 |

全片代码原生编辑图（已进入最终渲染）：

| ID | 文件/URL | 类型 | 题材证据角色 | 来源 | 权利/许可 | 采集时间 | 用途 | 可公开 | 备注 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P01 | `motion-runtime/src/UnitreeIssuerFullFilm.tsx` | 代码原生编辑关系图 | 王兴兴三重职务与控制权的结构解释 | 招股书 A01；官网历史页仅补 XDog | 纯纯AI编辑制图，画面标“公开岗位结构”；不使用人像 | 2026-08-13 | beat-06 | 是 | 不写未证实履历；仍待人工事实与观感审看。 |
| P02 | `motion-runtime/src/UnitreeIssuerFullFilm.tsx` | 代码原生编辑路线图 | 国内外公司产品/场景路线与比较边界 | https://www.ubtrobot.com/en/；https://www.deeprobotics.cn/en/；https://www.dobot-robots.com/；https://bostondynamics.com/products/atlas/；https://www.figure.ai/；A01 | 纯纯AI编辑制图；官网产品定位的编辑性引用 | 2026-08-13 | beat-07–08 | 是 | 不做强弱排行；Atlas 归属画面单独标明。 |
| P03 | `motion-runtime/src/UnitreeIssuerFullFilm.tsx` | 代码原生编辑关系图 | 2025 年四足销量、人形出货/销量、签收验收口径 | 招股书 A01 | 纯纯AI编辑制图；明确三种口径不可混同 | 2026-08-13 | beat-05 | 是 | 用 `23,037`、`5,511`、`5,215` 直接对应口播。 |
| P04 | `motion-runtime/src/UnitreeIssuerFullFilm.tsx` | 代码原生编辑观察图 | 签收验收、复购、成本和稳定任务能力 | A01、C04–C05；编辑分析 | 纯纯AI编辑制图；不构成预测或交易建议 | 2026-08-13 | beat-09 | 是 | 终片观察清单。 |

类型说明：真实截图 = 事实素材；编辑图 = 只解释关系；生成图 = 必须标明且不得伪装证据。本片 `topicClass: serious_tech_explainer`；纯纯只作为讲解者概念层出现，不承担封面事实层。
