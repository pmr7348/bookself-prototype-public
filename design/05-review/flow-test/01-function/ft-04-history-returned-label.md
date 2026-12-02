# ft-04 · 읽고 반납한 책이 히스토리에 「빌린 책 · 읽고 반납」이 아니라 「없지만 읽음」으로 남는다

- 해당 질문: Q1 (Q1 기능이 정상 작동하는가)
- 유형: 기능 · 심각도: **Major** · 화면.상태: `history.date-selected` (10.19 날짜 묶음 「작은 습관의 과학」 행 · 마지막 상태) · 담당: prototype-builder
- review.json 지적: `rv-48` · 근거 태그: `pyramid-2` · `usability:정확성` · `prd`

## 재현 순서
1. /books?state=default → 빌린 책 → 「작은 습관의 과학」 → 「읽고 반납」 → 완료
2. 하단 「히스토리」 → 2025년 → 10.19 펼치기

## 기대
PRD 4장 상태 전이 규칙 「빌린 책 → 읽고 반납: … 히스토리에는 「빌린 책 · 읽고 반납」으로 남는다」.

## 실제
10.19 행이 「작은 습관의 과학 · 마지막 상태 없지만 읽음」. 빌렸다가 반납했다는 기록이 사라지고 원래 내 책이었던 것처럼 읽힌다.

## 왜 문제인지 (근거 문서 · 항목)
- pyramid-2 · usability:정확성 — 기록 서비스의 핵심 값(대여 기록)이 틀리게 보인다 (ux-principles §1 · §2.2)
- prd — PRD 4장 상태 전이 규칙 · 1장 「빌린 책 … 「읽었지만 지금은 없는 책」 같은 기록」

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
반납 전 소유 · 상태(borrowed · returned_read)를 이력으로 남기고(PRD 8장 UserBookEvent), 히스토리 행은 「빌린 책 · 읽고 반납」으로 표시한다.

## 캡처
- 대표: [ft-04-history-returned-label.png](ft-04-history-returned-label.png) (원본 `x-01-history-after-return`)
