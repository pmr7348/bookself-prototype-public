# ft-24 · 소유 상태가 바뀌면 고를 수 있는 값이 전환 없이 한순간에 바뀐다 (motion.md 책 관리 창)

- 해당 질문: Q2 · Q3 (Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UI/GUI · 심각도: **Minor** · 화면.상태: `books.default.return-toast` (시트 · 패널 독서 상태 타일 묶음) · 담당: prototype-builder
- review.json 지적: `rv-68` · 근거 태그: `usability:변화제시성` · `prd`

## 재현 순서
1. 빌린 책 시트 → 「읽고 반납」 (또는 소유 상태 바꾸기)

## 기대
motion.md 3장 책 관리 창 「소유 상태를 바꾸면 고를 수 있는 값이 바뀌는 전환」 — 어떤 묶음이 바뀌었는지 눈이 따라갈 수 있게.

## 실제
BookManagePanel.css 의 전환은 평가 묶음(.manage__rate drop-in) · 패널 페이드뿐. 독서 상태 · 형식 타일은 즉시 바뀐다 — 3칸 묶음이 4칸 묶음으로 바뀌고 평가 묶음이 새로 붙어 시트 내용이 한 번에 튄다(캡처 두 장 비교).

## 왜 문제인지 (근거 문서 · 항목)
- usability:변화제시성 (ux-principles §2.3)
- prd — design/rules/motion.md 3장 「책 관리 창」 · audit-checks mo-01

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
상태 타일 묶음에 key 를 소유 상태로 두고 d4~d5 교체 전환(fade + 높이) · reduced-motion 이면 페이드만.

## 캡처
- 대표: [ft-24-manage-tiles-no-transition.png](ft-24-manage-tiles-no-transition.png) (원본 `f4-02-sheet-borrowed`)
- 추가 1: [ft-24-manage-tiles-no-transition-2.png](ft-24-manage-tiles-no-transition-2.png) (원본 `f4-03-after-returned-read`)
