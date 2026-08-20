# @wangchangfu88 Mechanical Style Baseline

- Provider: `apidance-twitter-posts` (third-party public X retrieval)
- Collected at: `2026-08-05T05:20:08.493Z`
- Recent returned: 19; Top returned: 0; unique: 19; overlap: 0
- Engagement values are a capture-time snapshot and do not verify post claims.

## Mechanical Metrics

| Metric | Value |
| --- | --- |
| Character length, median | 41 |
| Character length, range | 29–173 |
| Multiple lines | 13 / 19 (68%) |
| Contains a number | 17 / 19 (89%) |
| Contains a question mark | 2 / 19 (11%) |
| Contains a hashtag | 0 / 19 (0%) |
| Contains media | 17 / 19 (89%) |
| Contains quoted post | 5 / 19 (26%) |
| Contains source cue | 1 / 19 (5%) |
| Contains colloquial cue | 0 / 19 (0%) |

Media types: photo=14, video=4.

## Recent Seven-Day Cluster

The recent pool contains 19 posts between `2026-08-04T09:30:00+00:00` and `2026-08-05T04:00:01+00:00` (18.5 hours). Older leading items may be pinned; do not use them to calculate posting cadence.

## Highest-View Returned Examples

1. [2084610304290201742](https://x.com/wangchangfu88/status/2084610304290201742), views=75301, likes=1397: 蒸馏的保姆级教程 https://t.co/p9bsCyrLrt
2. [2084632949341737433](https://x.com/wangchangfu88/status/2084632949341737433), views=65828, likes=111: 旅行后，你对哪个城市祛魅了？ https://t.co/6zkYrrfKYD
3. [2084640499168641183](https://x.com/wangchangfu88/status/2084640499168641183), views=51058, likes=715: 地铁偷拍的 这身材我叹为观止 https://t.co/btMnh1E1A3
4. [2084572553717391854](https://x.com/wangchangfu88/status/2084572553717391854), views=14943, likes=112: 人的这一生 其实真的很快 https://t.co/ajy2absoG0
5. [2084602750906831039](https://x.com/wangchangfu88/status/2084602750906831039), views=14664, likes=71: 仙人跳的新变化 各位散帅要小心了 https://t.co/ceS1Ef2NLi
6. [2084625406666449402](https://x.com/wangchangfu88/status/2084625406666449402), views=14651, likes=72: 虽然是 AI 但真的很美 https://t.co/OZF27JBQhC
7. [2084808062096044326](https://x.com/wangchangfu88/status/2084808062096044326), views=12672, likes=77: 又要到饭了，兄弟们！ X 低保到账港卡，两周 20000 港币 每天在 X 吹水装逼就有钱收，太爽了！ 大家都来薅 X 羊毛，让马斯克倾家荡产 https://t.co/yxWpPLSfM2
8. [2084617851642487070](https://x.com/wangchangfu88/status/2084617851642487070), views=10619, likes=85: 人间清醒👍 https://t.co/hlRF1OJHF0
9. [2084845153722982799](https://x.com/wangchangfu88/status/2084845153722982799), views=10080, likes=22: 现在我深谙“纯欲风”的精髓： 就是长相越清纯 就越穿露肤度高的衣服 比如抹胸、吊带
10. [2084588798802063715](https://x.com/wangchangfu88/status/2084588798802063715), views=9722, likes=30: 又搞了个 100 万爆款 X 的核心玩法：短推为王！ https://t.co/sk4TDjB8fg

## Interpretation Guardrails

- Treat repeated mechanics across both pools as stronger than a pattern visible only in recent posts.
- Inspect original posts before quoting them; this report deliberately omits raw media URLs.
- Separate source naming from source verification. A media attachment or `t.co` link is not automatically an external citation.
- Learn structure and discovery behavior, not distinctive phrases or personal identity.

## Evidence Boundary And Editorial Assessment

- Profile status: `sample-limited`. The recent pool returned 19 exact-handle posts from a roughly 18.5-hour window; the Top pool returned zero because the Apidance SearchTimeline route returned 404. Direct TweetDetail checks for selected examples also returned a provider 422 schema error, so this is not a full historical or detail-level audit.
- Confirmed from the returned sample: `@wangchangfu88` is shown as 王长富 and verified by the retrieval payload; 17/19 posts include media, the median text length is 41 characters, and the account posted 19 items in the sampled window.
- Reasonable inference, not proof: the account is effective at short-form packaging. Many posts lead with a compact emotional or curiosity hook, put the image/video immediately after it, and use a question, contrast, or concrete number to invite replies. Capture-time medians were 9,722 views, 65 likes, and 70 replies; these are not causal evidence.
- Not established by this sample: technical expertise, accuracy of income/traffic claims, or the effectiveness of paid training. Several posts make self-reported monetization or traffic claims, but no independent source was attached in the retrieved text.

## Adopt / Do Not Adopt

Adopt for 纯纯AI:

- Put the event or tension in the first one or two lines.
- Pair a short caption with native, relevant media instead of over-explaining before the visual.
- Use a concrete question or comparison when a real discussion is likely.
- Test cadence and hook variants as packaging experiments, while keeping each claim sourced.

Do not adopt:

- Unsourced income, traffic, or “爆款” claims as facts.
- Privacy-invasive, sexualized, sensational, or appearance-led material that does not fit the account scope.
- Sales-funnel copy, Telegram contact prompts, or financial/earnings framing in place of evidence.
- The creator's distinctive wording, identity, or posting persona.

The transferable capability is platform-native attention packaging. It is useful as one cohort role, but it should be combined with primary-source hunters and technical explainers before shaping the @memegoai feed.

## Refresh Date

Refresh after a broader sample is available, or by `2026-09-04` at the latest.
