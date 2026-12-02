# 프로젝트 고정 점검

> ux-auditor 가 `preview` · `final` 모드에서 **하나도 빼지 않고** 판정하는 항목. 결과는 `보임` · `일부` · `안 보임`.
> 기준 문서: [quality-bar.md](quality-bar.md) · [motion.md](motion.md) · [asset-pipeline.md](asset-pipeline.md)

| id | 모드 | 점검 | 판정 방법 | 근거 태그 |
|---|---|---|---|---|
| qb-01 | preview · final | 2안 · 화면 모두 같은 완성도 — 임시처럼 보이는 요소(맞지 않는 정렬 · 기본 브라우저 스타일 · 빈 자리 박스)가 없다 | 캡처를 한 장씩 열어 안 · 화면마다 확인 | ui-detail:D · law:심미적 사용성 효과 |
| qb-06 | preview | A/B 두 안이 서로 다른 컨셉이다 — 안마다 컨셉 이름 · 한 줄 주장이 있고, quality-bar.md 0-1 의 5개 축 중 3개 이상이 캡처에서 눈에 띄게 다르다 | direction.md 축별 표 + 두 안 캡처 나란히 대조 (축마다 같음/다름 기록) | prd · law:폰 레스토르프 효과 |
| qb-02 | preview · final | 브랜드 초록은 주 행동(화면당 하나 · 등록 원)에만 — 선택 상태는 진한 중립 (2026-11-22), 빨강은 되돌릴 수 없는 동작에만 쓰였다 | 캡처에서 색이 쓰인 요소를 모두 찾아 용도 대조 | prd · ui-detail:F |
| qb-03 | preview · final | 책 표지가 모든 목록에서 같은 비율 · 모서리로 보이고, 흰 표지 · 표지 없음 자리도 바탕과 구분된다 | 캡처에서 표지가 보이는 화면마다 확인 | prd · ui-detail:D |
| qb-04 | final | 데이터 화면마다 로딩(실제 배치 모양 스켈레톤) · 빈 화면(일러스트 + 다음 행동) · 오류(다시 시도)가 있다 | routes.json 의 화면 × 상태 캡처 대조 | ui-detail:E · usability:오류회복성 |
| qb-05 | final | 금액 쉼표 표기 · 숫자 고정폭 · 숫자에 라벨이 붙어 있다 | 히스토리 · 살 책 캡처 · content.json 대조 | prd · ui-detail:I |
| as-01 | preview · final | 그래픽 소스가 asset-registry.json 에 `ready` 로 있고 `public/assets/` 에서 불러온다 — 깨짐 · 늘어짐 · 흐림 · 외부 URL 없음 | 코드 Grep(`/assets/` · `http`) + registry 대조 + 캡처 확인 | ui-detail:M |
| mo-01 | preview · final | motion.md 3장의 그 화면 필수 모션이 코드에 있고, 값은 SEED duration · timing-function 토큰이다 (직접 ms · cubic-bezier 없음) | 코드 Grep(`transition` · `animation` · `motion` · `--seed-duration` · `ms` · `cubic-bezier`) 화면별 대조 | usability:변화제시성 · law:도허티 임계 |
| mo-02 | final | `prefers-reduced-motion` 처리가 있다 (이동 모션 끔 · 영상은 포스터) | 코드 Grep(`prefers-reduced-motion` · `useReducedMotion`) | usability:대체성 |
| mo-03 | final | 조작 요소마다 눌림 · 포커스 · 비활성 상태가 정의돼 있다 | 코드 Grep(`:active` · `:focus-visible` · `disabled` · SEED 컴포넌트 사용 여부) + 캡처 | usability:행동유도성 · ui-detail:L |
