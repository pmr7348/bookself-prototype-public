# ft-19 · 일괄 등록을 되돌리면 말없이 선택 · 상태가 모두 풀린 일괄 선택으로 돌아간다

- 해당 질문: Q3 (Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Minor** · 화면.상태: `register.bulk-done` (되돌리기 뒤 일괄 선택 화면) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-63` · 근거 태그: `usability:오류회복성` · `usability:변화제시성` · `prd`

## 재현 순서
1. /register?state=queue → 일괄 등록 → 전체 선택 → 내 책 · 읽음 → 2권 등록 → 「되돌리기」

## 기대
「등록을 취소했어요」 안내와 함께 방금 선택 · 상태가 남아 있어 상태만 고쳐 다시 등록.

## 실제
「한 번에 등록 · 0권 선택」으로 돌아가고 순서도 바뀐다(생각의 정원이 위로). 되돌렸다는 안내 없음. 같은 일을 처음부터 다시 해야 한다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:오류회복성 · usability:변화제시성 (ux-principles §2.2 · §2.3)
- prd — PRD 6장 「실수하면 되돌리기로 복구」 — 복구는 되나 다시 하기 비용이 크다

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
되돌린 뒤 이전 선택 · 순서를 유지하고 토스트 「등록을 취소했어요」.

## 캡처
- 대표: [ft-19-bulk-undo-reset.png](ft-19-bulk-undo-reset.png) (원본 `f2-06-bulk-done`)
- 추가 1: [ft-19-bulk-undo-reset-2.png](ft-19-bulk-undo-reset-2.png) (원본 `f2-07-after-undo`)
