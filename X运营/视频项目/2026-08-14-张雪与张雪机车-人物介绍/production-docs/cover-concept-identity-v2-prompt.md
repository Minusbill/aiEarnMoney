# 封面身份优先 V2 生成包

状态：`selected_as_direct_cover_concept`。2026-08-17 已在 SuperToken Image2 登录工作台生成四个画幅候选；项目用户于 2026-08-17T10:49:07+08:00 接受该轮视觉方向，并随后指定以最新版作为正式无字封面。`cover.json` 已按四个原生画幅直接导出；不改变正片事实素材或任何发布状态。

## 共同输入与边界

需要锁定两人互动关系的版本上传以下三张参考图，顺序固定。首轮 16:9 只实际上传了图 1 与图 2，已在下方输出表如实标记。

1. `assets/reference-zhangxue-adult-face-set-20260817.jpg`，SHA-256 `2ad852d388997c8d352764e88403d38ff05d4901d59db8fd148c00a80883b390`。三格均为同一名成年张雪，只参考脸型、短发、年龄感和自然神态；忽略帽子、服饰、字样、标识、字幕和背景。
2. `小红书运营/品牌资产/纯纯角色参考.png`，SHA-256 `4e9fa6456595962957ed98cdab3b294c3243c98c58bb8d9822b40a36173c3b0b`。这是唯一的纯纯身份和画风参考。
3. `assets/cover-concept-zhangxue-chunchun-identity-lock-16x9-20260817.png`，SHA-256 `6d94d5e20e007898a9a570452cee2473fd7b58b3169a4c1fc3657acafb9c20d0`。只锁定两人共同维修同一发动机紧固点的关系、车间通向赛道的连续空间和手绘画风；重新绘制成年男性以匹配图 1。

生成物只是一张无字概念插画。它不证明张雪本人、ZXMOTO 820RR、WorldSSP 现场或任何赛事结果；作为用户选择的无字封面时，也不在画面上写入这些具名事实。正片事实段落继续使用各自真实来源素材。

## 本批实际输出

| 画幅 | 工作台 artifact | 实际参考输入 | 原生概念源 | 本地交付候选 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 16:9 | `a334cf91-41d6-4231-81b8-0b338f0caeda` | 成年张雪参考板、纯纯主参考 | `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-native-2048x1152.png`，2048x1152，SHA `b890a1d9a27989074db0b6b4ff5061d5fc9ca27dc6c0dc0de1817ddb929ea176` | `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-16x9-1920x1080.png`，SHA `c14f0b51bcc03b9985403f38b1e9b090a829595aa598fa870d2a12c59a70ee0e` | `user_accepted_for_current_iteration` |
| 4:3 | `3dda04cb-a151-40c6-87b3-d2d4cd02749a` | 成年张雪参考板、纯纯主参考、共同维修关系图 | `assets/cover-concept-zhangxue-chunchun-identity-lock-4x3-20260817.png`，1536x1024，SHA `d8563524d9afcc9c7146fd791a88717b4f6d257856c8000a0af09367f69a9f44` | `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-4x3-1440x1080.png`，仅裁左 85、右 86 像素纹理后缩放，SHA `33173b10cbb9527ab7761d916074f68f30bf306ecbe0ad21d06482c61a1aac12` | `user_accepted_for_current_iteration` |
| 3:4 | `c94b9989-a24f-4f03-8c5d-bd0d42de9162` | 成年张雪参考板、纯纯主参考、共同维修关系图 | `assets/cover-concept-zhangxue-chunchun-identity-lock-3x4-safe-source-20260817.png`，1024x1536，SHA `9e044289ac86ceb25c16a12925618e93387272f27839137506c89f9d6044121b` | `assets/cover-concept-zhangxue-chunchun-identity-lock-3x4-20260817.png`，仅裁上 85、下 86 像素安全区后缩放，SHA `b16082287ded4289221a062d2d159f737cb43d3ccb5379fdc8e97724d82f8df5` | `user_accepted_for_current_iteration` |
| 9:16 | `417dc0e2-8fcb-4b7c-9ca6-76040a498a1a` | 成年张雪参考板、纯纯主参考、第一版竖图仅作构图纠正参考 | `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-9x16-corrected-native-1152x2048.png`，SHA `379845ecca6fce1384b4224876f9ad98a0df4becb5b593849afcf36f74da6c09` | `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-9x16-corrected-1080x1920.png`，等比缩放，SHA `82de43b9d2209e064af82166431f362854f95a826bc1625d55f666332b47e854` | `user_accepted_for_current_iteration`；仅内部全屏候选 |

首个声称为 9:16 的输出实际为 1024x1536，已保存为 `assets/cover-concept-zhangxue-chunchun-identity-v2-20260817-rejected-claimed-9x16-actual-1024x1536.png`，不作为任何展示位候选。

## 共同提示词

```text
Use case: illustration-story.
Asset type: one unlettered direct-use candidate for a Chinese founder-story video cover.

Input image rules: Image 1 contains three photographs of the SAME adult Chinese man, Zhang Xue, in different light and angles. Reproduce only his recognizable adult facial identity: short black hair, rounded mature face, natural male build, calm focused expression, and ordinary human proportions. Do NOT reproduce the cap, jackets, logos, subtitles, watermarks, motorcycle, background or any text from Image 1. Image 2 is the ONLY ChunChun identity and style reference. Preserve ChunChun exactly: oversized rounded chibi head, straight dark bangs, black twin ponytails, big brown eyes, pink knitted vest with exactly three small coloured buttons, white sleeves, blue-grey skirt, white socks, red Mary Jane shoes, clean black contours and warm 2D proportions. Image 3 is composition-only: keep its readable shared repair action and continuous workshop-to-racetrack space, but redraw the adult man to match Image 1.

Primary request: Create one continuous premium hand-drawn 2D anime editorial illustration. Never make a collage, split screen, photo composite, card, poster, picture-within-picture, UI, evidence panel or title page. Show Zhang, clearly an adult man, kneeling at the left side of the exposed middle engine of one complete generic sport motorcycle. His torque wrench is visibly seated on one engine-case fastener. ChunChun stands securely on a low pit stool at the right of the motorcycle, holds a compact inspection lamp with both hands, and her narrow beam lands on that exact same fastener. Zhang's face, eyes, hand and wrench; ChunChun's eyes, hands and lamp beam all converge on one real mechanical contact point. This shared action is the whole story.

Scene: one believable workshop physically opens through a doorway to a calm sunrise racetrack. The full motorcycle uses simple red, cobalt-blue and warm-ivory colour blocks, but carries no logo, sponsor, number, copied production-model detail or brand mark. Give Zhang a plain dark mechanic jacket without logos. Keep visual weight on the two characters and their shared task, never on an aggressive hero pose. Match ChunChun's warm hand-drawn chibi style while rendering Zhang as a natural adult in compatible clean ink contours and restrained cel shading. Use graphite workshop grey, muted green, warm sunrise gold, restrained red and cobalt blue, plus quiet printed-paper texture.

Text: none.
Avoid: Chinese or English text, labels, logos, numbers, watermark, photo insert, fake news visual, evidence panel, extra person, rider, helmet, trophy, podium, crowd, fire, smoke, sparks, bokeh, gradient, neon purple, crop, clipped head, clipped hand, clipped shoe, clipped wheel, duplicate ChunChun, female or child Zhang, extra fingers, fused limbs, floating hands, impossible wrench angle, false mechanical contact, malformed motorcycle, photorealism, 3D render.
```

## 画幅附加指令

将以下对应段落附在共同提示词末尾。每个画幅都单独生成，不从其他画幅裁切。

### 16:9

```text
Native output: 2048x1152, 16:9.
Keep Zhang, ChunChun, both wheels, fairing, tail, handlebars, stool and shared repair point entirely inside the frame with at least 6 percent edge margin. Let the character-bike triangle use the center and lower two-thirds. The upper area remains quiet workshop and open doorway, never a text box or a second composition.
```

### 4:3

```text
Native safe source: 1536x1024. The central 1365x1024 region will become the 4:3 output, so every required subject must be completely inside that central region with at least 6 percent margin. Only expendable wall texture may occupy the leftmost and rightmost 85 pixels. Recompose naturally for the narrower frame; never imitate a 16:9 crop.
```

### 3:4

```text
Native safe source: 1024x1536. The final 3:4 output keeps the central 1024x1365 area, removing 85 pixels from the top and 86 pixels from the bottom. Keep the full adult Zhang, full ChunChun, stool, full motorcycle, both wheels, handlebars, tail and shared repair point in that central safe area with margin. Use the upper quarter for quiet workshop and the doorway; use only a shallow floor at the bottom. Recompose for portrait viewing, never a crop of a landscape scene.
```

### 9:16

```text
Native output: 1152x2048, 9:16.
Keep the complete character-bike group inside x=6%..94% and y=24%..83%. The upper quarter contains workshop ceiling, tool wall and tall open doorway to the sunrise track. The lower part is a short grounded floor, never a large empty foreground. Both wheels, Zhang's knee and shoes, ChunChun's full head, twin ponytails, hands, shoes and stool must remain fully visible.
```

## 生成后验收

- 每张先在原始像素尺寸检查人物脸部、手部、车轮、道具和边缘安全余量。
- 3:4 只允许从该专用安全源裁上 85、下 86 像素无主体区域后导出 1080x1440；4:3 只允许从该专用安全源裁左 85、右 86 像素无主体区域后导出 1440x1080。
- 记录工作台 artifact、模型、参考图 SHA、原生尺寸、最终文件 SHA 和人工审阅结论到 `asset-manifest.md`。
- 所有导出文件保持 `pending_human_review`，已修改 `cover.json` 与正式首帧；不修改代表段或正片事实素材。
