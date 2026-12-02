# ft-28 · 의견을 보낸 뒤 두 버튼이 간격 없이 붙어 있다

- 해당 질문: Q3 (부족한 UX 경험이 없는가)
- 유형: UI/GUI · 심각도: **Minor** · 화면.상태: `feedback.sent` · 담당: prototype-builder
- review.json 지적: `rv-72` · 근거 태그: `ui-detail:B` · `law:근접의 법칙` · `law:피츠의 법칙`
- 발견: 라운드 10 (2026-11-12 · 캡처 + measure)

## 재현 순서
1. /my → 「의견 남기기」 → 내용 입력 → 「작성 완료」
2. 보낸 화면 가운데 버튼 둘

## 기대
주 버튼과 보조 버튼 사이에 간격이 있어 두 버튼이 따로 보이고 따로 눌린다 (첫 등록 성공 · 일괄 등록 완료 · 이미 등록 화면처럼).

## 실제
「마이로 돌아가기」 153.1 × 52 · y 339, 「의견 하나 더 남기기」 176.9 × 52 · y 391 → 사이 0. 폭이 다른 두 버튼이 맞붙어 한 덩어리처럼 보인다.
측정: `design/04-build/evidence/ft-28--feedback--sent@mobile--audit.json`

## 왜 문제인지 (근거 문서 · 항목)
- ui-detail:B — 요소 사이 간격 규칙 (guides/ui-detail.md §3)
- law:근접의 법칙 · law:피츠의 법칙 — 누르는 영역 사이 여백 (design/rules/ux-laws.project.md 「누르기」)

## 심각도
**Minor** — 과업에 영향 없는 다듬기

## 제안
두 버튼 사이 `--seed-dimension-x2`~`x3` 간격 · 같은 폭, 또는 첫 등록 성공처럼 주 = 채움 버튼 · 보조 = 글자 버튼.

## 캡처
- 대표: [ft-28-feedback-sent-buttons-touch.png](ft-28-feedback-sent-buttons-touch.png) (캡처 `feedback--sent@mobile`)
