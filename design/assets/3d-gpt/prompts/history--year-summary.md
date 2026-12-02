# history--year-summary — 3D 오브젝트 (히스토리 연도 요약 · 피크 순간)

- 쓰는 곳: history.default · history.date-selected — 요약 면 오른쪽 아래 3D 피크 슬롯 (design-rules 1-4절 · 지금 2D 선반 자리)
- 표시 크기: 120×120 (최종 webp @1x 120 · @2x 240 · @3x 360) · 원본 1024×1024 · 투명 배경
- 담당: 정지 단일 오브젝트 · 재질/조명 중심 → 지피티(codex) (asset-pipeline 1장 「애매하면」). design-rules 는 블렌더를 적었지만 모션이 없는 정지 이미지라 지피티로 만든다 — 모션이 필요해지면 블렌더로 옮긴다.
- 기준: asset-pipeline.md 「프롬프트 기본 조건」 · 확정 스타일 샘플 register--success-book v2 와 세트 (같은 조명 · 각도 · 재질)

## 프롬프트 (v1)

A single 3D icon: a neat stack of four closed hardcover books lying flat, slightly offset from each other, with a mustard-yellow ribbon bookmark hanging from the top book, viewed in a three-quarter front view, slightly from above.
Style: soft clay-like 3D render, smooth rounded edges and generous bevels, matte surface with a subtle soft gloss, no outlines, no texture noise, no text, no letters, no numbers, no logo, no badge, no check mark, no extra objects.
Lighting: soft key light from the upper left, gentle ambient occlusion, a very soft and faint contact shadow under the stack only.
Composition: the stack is centered and occupies about 70-75% of the canvas, leaving even empty padding on all sides.
Colors (exact palette): book covers from bottom to top forest green #2E5E4E, warm red #E0453A, charcoal #2A3038, mustard yellow #F5B83D; cream page blocks #F6F1E6; ribbon mustard yellow #F5B83D.
Background: fully transparent (PNG with alpha channel).
Output: 1024x1024 PNG.
