# register--success-book — 3D 오브젝트 (첫 등록 성공 연출)

- 쓰는 곳: register.first-success · search.results-first-register(first-success-stage) — motion.md 「연출」 단계
- 표시 크기: 120×120 (최종 webp/png @1x 120 · @2x 240 · @3x 360) · 원본 1024×1024 · 투명 배경
- 상태 배지(체크)는 이미지에 넣지 않는다 — 2D SVG 배지를 코드에서 겹친다 (asset-pipeline.md 「3D 오브젝트 + 2D 상태 배지 겹치기」)
- v1(2026-11-08)은 스타일 확정용 샘플. 이 v2 프롬프트가 실제 소스용이다.

## 프롬프트 (v2)

A single 3D icon of a closed hardcover book standing upright, turned slightly to a three-quarter view, with a mustard-yellow ribbon bookmark peeking out from the top of the pages.
Style: soft clay-like 3D render, smooth rounded edges and generous bevels, matte surface with a subtle soft gloss, no outlines, no texture noise, no text, no letters, no logo, no badge, no check mark, no extra objects.
Lighting: soft key light from the upper left, gentle ambient occlusion, a very soft and faint contact shadow under the object only.
Camera: three-quarter front view, slightly from above. The object is centered and occupies about 70-75% of the canvas height, leaving even empty padding on all sides.
Colors (exact palette): book cover deep forest green #2E5E4E with a slightly lighter spine edge #3C7563, cream page block #F6F1E6, ribbon mustard yellow #F5B83D.
Background: fully transparent (PNG with alpha channel).
Output: 1024x1024 PNG.
