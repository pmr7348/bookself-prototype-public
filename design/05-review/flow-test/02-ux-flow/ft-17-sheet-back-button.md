# ft-17 · 시트가 열린 채 뒤로(안드로이드 뒤로 버튼)를 누르면 시트가 아니라 화면이 떠난다

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Minor** · 화면.상태: `books.default.book-manage-sheet` (시트 열린 채 기기 · 브라우저 뒤로) · 담당: prototype-builder
- review.json 지적: `rv-61` · 근거 태그: `law:제이콥의 법칙` · `usability:친숙성` · `llm-inferred`

## 재현 순서
1. 히스토리 → 하단 「책」 → 첫 책 시트 열기
2. 브라우저 뒤로

## 기대
시트만 닫힌다(모바일 웹 관례).

## 실제
책 화면을 떠나 히스토리로 이동한다.

## 왜 문제인지 (근거 문서 · 항목)
- law:제이콥의 법칙 · usability:친숙성 — 모바일 시트의 뒤로 관례 (ux-principles §2.5 · §3.3)
- llm-inferred — iOS Safari 사용자는 뒤로 버튼이 없어 영향이 작다

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
시트를 열 때 history 항목을 하나 넣고 popstate 로 닫는다.

## 캡처
- 대표: [ft-17-sheet-back-button.png](ft-17-sheet-back-button.png) (원본 `x-02-back-with-sheet`)
