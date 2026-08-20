# 封面直出候选 V1

状态：`pending_user_review`。这是用户明确要求的单张生成图封面候选，不是事实画面，也尚未替换 `cover.json`、横版首帧或任何平台文件。

- 生成方式：SuperToken 登录工作台人工调用 Image2
- 生成时间：2026-08-17T00:08:26+08:00
- Artifact：`39470c91-0714-4a1a-ae95-b603dc0488de`
- 文件：`assets/cover-concept-direct-workshop-track-image2-v1-20260817.png`
- 原生尺寸：2048x1152
- SHA-256：`49a177a438a29326c0aa2bfee731852186a33aaf09a27aafd79d86af4191fa5c`
- 角色参考：用户授权的 `小红书运营/品牌资产/纯纯角色参考.png`，SHA-256 `4e9fa6456595962957ed98cdab3b294c3243c98c58bb8d9822b40a36173c3b0b`；已在本次工作台实际上传并显示为“已就绪”。

## 画面与事实边界

- 只用一张完整生成插画表达“修车动作通向赛道”，不使用照片、证据卡、分屏或叠加的事实窗口。
- 生成的人物是无具名的年轻修车人，生成的摩托车是无标识的通用跑车；两者均不代表张雪本人、ZXMOTO 820RR、WorldSSP 现场或任何比赛结果。
- 纯纯是频道角色，不代表张雪、张雪机车或赛事官方背书。
- 画面顶部左侧预留的是无框的深色留白，后续只可放最小必要标题字；不得再叠加照片、信息卡或其他素材。用户签收前不进入正式封面合同或正片。

## 多画幅候选（2026-08-17）

这组文件只作本地人工审阅，不因文件已生成而声称任何平台可投放。`production-docs/distribution.json` 仍为空，`cover.json`、正式首帧和正片均未改动。

| 画幅 | 实际候选 | 生成/导出方式 | SHA-256 |
| --- | --- | --- | --- |
| 16:9 | `assets/cover-concept-direct-workshop-track-image2-v1-20260817-16x9-1920x1080.png` | 将原生 2048x1152 单图等比导出为 1920x1080 | `442353bd28faac465daec1d3fcf2a97b52844aefd97475ab6611206ba157650b` |
| 4:3 | `assets/cover-concept-direct-workshop-track-image2-v1-20260817-4x3-1440x1080.png` | 独立 1536x1024 安全源（artifact `2a67d867-8d3c-4549-9d0c-7981017dd4ad`）中央安全区导出，不取自 16:9 | `e878809a15e050877f56791608c4a2c714981cca7cb327129447737c408b671a` |
| 3:4 | `assets/cover-concept-direct-workshop-track-image2-v3-20260817-3x4-1080x1440.png` | 工作台没有原生 3:4；专门生成 1024x1536 安全源（artifact `7cfa6a94-036f-46ac-a7a9-334d3690e664`），仅裁除上下各 85/86 像素的无主体墙面/地面，再缩放 | `4983d7664120497d26329061b77fca1b3d018c6007a57336de0c0e904c2a704b` |
| 9:16 | `assets/cover-concept-direct-workshop-track-image2-v1-20260817-9x16-1080x1920.png` | 原生 1152x2048 单图（artifact `a304c625-6d5d-4a78-9c9e-28c8c084f89b`）等比导出，无裁切 | `2406c1cb2410232883880d69fed45971789a2799f2f2902977288a2808b7f470` |

- 审阅板：`final/cover-review/direct-concept-multiaspect-contact-sheet-20260817.png`，1800x1580，SHA-256 `6a970bfab65a9bfdcb7664bba38c8953a971acc16204798d63575cae42e8faa8`。标签仅用于审阅板，不存在于任一候选封面内。
- 每一张都保持同一叙事动作：成年无具名修车人的扳手、纯纯的检查灯和发动机紧固点落在同一位置，车间通过门洞连续通向赛道。
- 两次淘汰已留痕但不计入候选：方形 3:4 安全源 artifact `976159f7-29af-4a23-8fff-83e1de7d61c5` 的前轮越过裁切线；artifact `351c5f82-d8fd-4cab-8db3-2bf0eb302b49` 虽构图安全，但将修车人误生成为女性孩童。后者经只改修车人身份的续作后得到 3:4 候选源。
- 所有生成的修车人、摩托车、车间和赛道仍是无具名概念对象，不代表张雪、ZXMOTO 820RR 或 WorldSSP 现场。纯纯仅为频道角色。

## 实际提交提示词

```text
Use case: illustration-story
Asset type: direct-use 16:9 Chinese founder-story video cover, one unlettered generated illustration.

Input image role: the uploaded image is the ONLY ChunChun identity and drawing-style reference. Preserve ChunChun exactly: oversized round chibi head, straight dark bangs, black twin ponytails, large brown eyes, pink sleeveless knitted vest with exactly three small coloured buttons, white long sleeves, blue-grey skirt, white socks and red Mary Jane shoes. Keep her warm hand-drawn 2D proportions and clean black contours. Do not turn her into semi-realistic anime, 3D, or a different mascot.

Primary request: Create ONE continuous, self-contained premium 2D anime editorial illustration. It must not be a collage, a split screen, a photo composite, a card layout, an evidence panel, a poster within a poster, or a UI. The story is read through one shared practical action: a fictional young Chinese motorcycle mechanic in a simple dark-blue work jacket kneels at the exposed middle engine of one unbranded sport racing motorcycle. His torque wrench is visibly seated on one real engine-case fastener. ChunChun stands securely on a small low pit stool beside him, holding one compact inspection lamp naturally with both hands. The narrow lamp beam ends on exactly that same fastener. His eyes, hands, wrench and ChunChun's gaze all converge on the shared repair point. The action must be physically believable and readable at thumbnail size.

Scene and composition: wide native 16:9. The motorcycle is complete and fully inside the frame, with both wheels, tail, fairing, handlebars and front wheel visible. It is a generic unbranded race motorcycle with restrained red, cobalt-blue and warm-ivory colour blocks but no copied model details, logo, sponsor or number. The workshop floor transitions continuously into an open sunrise race track and a simple black-and-white finish-line pattern behind the front wheel, so the image reads as a journey from early repair work to a world stage. Keep the upper-left 30 percent a calm, dark graphite workshop wall with only subtle texture and no object, ready for a later minimal title overlay; it must not become a box, card, frame or second composition. Place all people and the motorcycle in the right and lower two-thirds. Keep generous outer margins and the complete body of ChunChun visible.

Style: mature yet warm hand-drawn anime feature illustration, not photorealistic and not 3D. ChunChun must match the uploaded reference, while the mechanic and motorcycle use compatible clean ink contours, restrained cel shading, quiet printed-paper texture, dark graphite, muted workshop green, warm sunrise gold, red, cobalt-blue and one small fresh-lime accent. Sincere and grounded, no heroic pose.

Text: none.
Avoid: Chinese or English text, letters, digits, logos, sponsor marks, watermark, title, subtitle, card, border, photo insert, factual evidence panel, fake UI, second scene, duplicate ChunChun, extra people, rider, helmet, trophy, podium, crowd, smoke, flames, sparks, bokeh, gradient orb, neon purple, cropped head, cropped hand, cropped shoe, cropped wheel, fused limbs, extra fingers, floating hands, impossible wrench angle, fake mechanical contact, malformed motorcycle, photorealism, 3D render.
```
