# ft-23 · 되돌릴 수 없는 「목록에서 빼기」 X 가 40×36 으로 「상태 고르기」에 4px 붙어 있다

- 해당 질문: Q3 (Q3 부족한 UX 경험이 없는가)
- 유형: UI/GUI · 심각도: **Major** · 화면.상태: `register.queue` (등록 대기 행 오른쪽 「상태 고르기」 · X(목록에서 빼기)) · 담당: rules-builder → prototype-builder
- review.json 지적: `rv-67` · 근거 태그: `law:피츠의 법칙` · `usability:사전방지성` · `ui-detail:H`

## 재현 순서
1. /register?state=queue (375×812)

## 기대
ux-laws.project 2장 「터치 영역 44 이상」 · 지우는 조작은 주 조작과 떨어져 있고 되돌리기가 있다.

## 실제
X 버튼 40×36 (x 319) · 「상태 고르기」 91.7×36 (x 223.3 → 끝 315) — 둘 사이 4 · 높이 36 으로 44 미만 — 측정: design/04-build/evidence/ft-touch--register--queue@mobile--audit.json. 잘못 누르면 대기에서 바로 빠지고 되돌리기 · 안내가 없다(ft-20).

## 왜 문제인지 (근거 문서 · 항목)
- law:피츠의 법칙 — 누르는 영역 사이 여백 · 크기 (ux-principles §3.2 · ux-laws.project 2장 「누르기」)
- usability:사전방지성 (ux-principles §2.2)
- ui-detail:H — 조작 요소끼리의 구분 (ui-detail §3 H)

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
두 버튼 터치 영역 44 이상 · 사이 8 이상, 또는 빼기를 스와이프 · 더보기로 옮기고 되돌리기 토스트.

## 캡처
- 대표: [ft-23-queue-remove-touch.png](ft-23-queue-remove-touch.png) (원본 `f2-01-queue`)
