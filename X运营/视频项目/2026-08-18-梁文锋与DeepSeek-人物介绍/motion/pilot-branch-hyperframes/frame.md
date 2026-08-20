---
colors:
  background: "#eef1eb"
  foreground: "#17221f"
  muted: "#5f6f68"
  deepseek: "#2f6fdb"
  milestone: "#aa7c22"
  caption: "#15211e"
  paper: "#f7f8f4"
typography:
  display: '"Hiragino Sans GB", system-ui, sans-serif'
  body: '"Hiragino Sans GB", system-ui, sans-serif'
  data: '"IBM Plex Mono", ui-monospace, monospace'
spacing:
  frame_x: 120px
  top: 68px
  caption_height: 180px
components:
  radius: 6px
  border: 2px
  shadow: none
---

## Concept

把 2023 年做成一张持续向右的资源路线图。幻方不是被替换的旧页，而是一条仍在运行的中性灰绿主线；DeepSeek 是从同一节点长出的蓝色研究支线。人物选择通过资源移动和访谈短引被看见，不靠镜头摇晃或科技特效制造情绪。

## The Frame

- 焦点：中央偏下的 2023 金色节点。
- 第一边缘锚点：左上幻方官网资料窗口，短暂建立来源后收回到 2019 节点。
- 第二边缘锚点：右上 DeepSeek 官方蓝鲸与“做研究，做探索”。
- 支撑细节：路线标签、工程师、算力、出资方边界和来源角标。
- 背景：低对比纸白灰绿网格，不使用光斑、渐变球或粒子。

## Composition Rules

- 1920×1080 固定画布；底部 180px 为不透明字幕安全带。
- 每个阶段只有一个主要动作：主线抵达、支线分出、短引落稳。
- 官网截图保持原始宽高比，不裁掉新增文字；截图退出后不与短引同时可读。
- DeepSeek 蓝只用于支线、公司识别和研究目标；金色只用于 2023 节点。
- 所有字距为 0；不使用负字距、超大英雄字或多层卡片。
- 最后 0.8 秒保持静止，终态同时保留主线、分支、节点、短引和官方识别。

## Motion Rules

- `svg-path-draw`：主线和支线按叙事顺序绘制，使用测量后的真实路径长度。
- `path-travel`：工程师和算力用明确的两段位置关键帧沿支线移动，不自动旋转。
- `ambient-glow-bloom`：只在蓝鲸与研究目标落稳时出现一次低强度蓝色光晕，不循环。
- 固定相机；不推拉、不摇移、不做微漂浮。
