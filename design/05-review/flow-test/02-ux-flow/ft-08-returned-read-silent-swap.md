# ft-08 · 「읽고 반납」을 누르면 설명 없이 선택지가 통째로 「내 책 · 없지만 읽음」으로 바뀐다 (사용자 보고 2)

- 해당 질문: Q2 · Q3 (Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `books.default.return-toast` (하단 시트 소유 · 독서 상태 타일 (+ 768 오른쪽 패널)) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-52` · 근거 태그: `usability:변화제시성` · `law:멘탈 모델` · `usability:예측가능성` · `prd`

## 재현 순서
1. /books?state=default → 빌린 책 → 「작은 습관의 과학」(대여중)
2. 독서 상태 「읽고 반납」 누르기
3. 「완료」

## 기대
고른 「읽고 반납」이 선택된 모습을 먼저 보이고, 그 자리에서 「반납하면 내 책 · 없지만 읽음으로 남아요」를 알린다(ux-laws.project 1장 과업 4 「자동 전이를 바뀌는 순간 짧게 알려 준다」). 다음 행동(평가 남기기 · 내 책에서 보기)이 보인다.

## 실제
누르는 순간 소유 상태가 「빌린 책」→「내 책」, 독서 상태 줄이 「대여중 · 읽고 반납 · 안 읽고 반납」→「읽기 전 · 읽는 중 · 읽음 · 없지만 읽음」으로 바뀌고 「없지만 읽음」이 선택된다. 방금 누른 「읽고 반납」 칩은 사라졌다. 전환 모션도 없다(ft-24). 안내는 시트를 닫은 뒤에야 토스트 「읽고 반납해서 내 책 · 없지만 읽음으로 바뀌었어요」(행동 버튼 없음)로 나온다. 그 사이 뒤 목록에서 책이 이미 빠져(빌린 책 2 → 1권) 「어디 갔는지」는 토스트 문구에서만 추측해야 한다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:변화제시성 — 내부에서 바뀐 값을 바뀌는 순간 알리지 않는다 (ux-principles §2.3)
- law:멘탈 모델 — 고른 칩이 사라지고 다른 묶음이 선택된다 (ux-principles §3.3 · ux-laws.project 1장 「4. 대여 · 반납」)
- usability:예측가능성 — 누른 결과를 예측할 수 없다 (ux-principles §2.5)
- prd — PRD 3장 과업 4 · 4장 상태 전이 규칙

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
(1) 「읽고 반납」을 누르면 칩은 선택된 채 두고 바로 아래 안내 줄(InlineBanner informative)「반납하면 내 책 · 없지만 읽음으로 남아요」를 보인다 — 실제 전이는 PRD 대로 창을 닫을 때. (2) 닫은 뒤 토스트에 「내 책에서 보기」 행동(내 책 탭 · 없지만 읽음 필터로 이동). 문구는 ux-writer.

## 캡처
- 대표: [ft-08-returned-read-silent-swap.png](ft-08-returned-read-silent-swap.png) (원본 `f4-02-sheet-borrowed`)
- 추가 1: [ft-08-returned-read-silent-swap-2.png](ft-08-returned-read-silent-swap-2.png) (원본 `f4-03-after-returned-read`)
- 추가 2: [ft-08-returned-read-silent-swap-3.png](ft-08-returned-read-silent-swap-3.png) (원본 `f4-04-return-toast`)
