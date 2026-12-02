# login--hero — 3D 오브젝트 (로그인 첫 화면 히어로 · 피크 순간)

- 쓰는 곳: login.default · login.error — HeroVisual 슬롯 (src/components/custom/HeroVisual) · motion.md 「연출」 단계
- 표시 크기: 200×140 (최종 webp @1x 200×140 · @2x 400×280 · @3x 600×420) · 원본 1536×1024 · 투명 배경
- 담당: 정지 이미지 · 재질/조명 중심 단일 장면 → 지피티(codex) (asset-pipeline 1장 「애매하면」). 모션이 필요해지면 블렌더로 옮긴다.
- 기준: asset-pipeline.md 「프롬프트 기본 조건」 · 확정 스타일 샘플 register--success-book v2

## 프롬프트 (v1)

A single 3D icon-style scene: a short wooden bookshelf plank holding five upright hardcover books of varied heights and one book leaning diagonally against them, viewed in a gentle three-quarter front view, slightly from above.
Style: soft clay-like 3D render, smooth rounded edges and generous bevels, matte surface with a subtle soft gloss, no outlines, no texture noise, no text, no letters, no logo, no badge, no check mark, no people, no plants, no extra objects.
Lighting: soft key light from the upper left, gentle ambient occlusion, a very soft and faint contact shadow under the shelf only.
Composition: the whole group is centered and occupies about 75% of the canvas width, leaving even empty padding on all sides. Wide landscape framing.
Colors (exact palette): book spines in forest green #2E5E4E, warm red #E0453A, mustard yellow #F5B83D, charcoal #2A3038, soft orange #F08A3C; cream page edges #F6F1E6; shelf plank light oak #D9B88C.
Background: fully transparent (PNG with alpha channel).
Output: 1536x1024 PNG.
