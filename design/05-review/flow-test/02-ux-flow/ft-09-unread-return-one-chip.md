# ft-09 · 기록을 지우는 「안 읽고 반납」이 경고 없는 평범한 칩 하나에 묶여 있다 (사용자 보고 3)

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `books.default.unread-return-toast` (시트 독서 상태 「안 읽고 반납」 타일) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-53` · 근거 태그: `law:손실 회피` · `usability:사전방지성` · `usability:일반화 가능성` · `prd`

## 재현 순서
1. /books?state=default → 빌린 책 → 「여름의 끝에서」
2. 「안 읽고 반납」 누르기 → 「완료」

## 기대
결과가 삭제인 선택은 삭제와 같은 무게로 보인다 — 칩만 보고도 「기록이 사라진다」를 알 수 있고, 누르면 확인 또는 즉시 되돌리기가 있다.

## 실제
「대여중 · 읽고 반납」과 똑같은 회색 타일. 누르면 아무 경고 없이 서재에서 지워지고(13 → 12권) 시트는 열린 채(ft-01). 닫으면 토스트로 「기록이 사라져요」. 같은 시트의 「삭제」는 빨간 글자 + 확인 다이얼로그(「목록과 히스토리에서 모두 사라지고 되돌릴 수 없어요」)인데, 결과가 같은 「안 읽고 반납」은 아무 표시가 없다.

## 왜 문제인지 (근거 문서 · 항목)
- law:손실 회피 — 지울 때 무엇을 잃는지 알린다 (ux-principles §3.4)
- usability:사전방지성 — 실수를 미리 막지 않는다 (ux-principles §2.2)
- usability:일반화 가능성 — 같은 결과(삭제)에 다른 무게의 조작 (ux-principles §2.5)
- prd — PRD 4장 「안 읽고 반납: 등록 삭제와 같다」

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
ft-01 의 (a) 또는 (b). 타일 아래 보조 글 「기록이 사라져요」를 늘 보이거나, 누르면 삭제 확인과 같은 틀의 다이얼로그. 확인 없이 가려면 시트를 닫고 되돌리기 토스트(충분히 긴 시간)로.

## 캡처
- 대표: [ft-09-unread-return-one-chip.png](ft-09-unread-return-one-chip.png) (원본 `f4-02-sheet-borrowed`)
- 추가 1: [ft-09-unread-return-one-chip-2.png](ft-09-unread-return-one-chip-2.png) (원본 `f4-06-after-returned-unread`)
- 추가 2: [ft-09-unread-return-one-chip-3.png](ft-09-unread-return-one-chip-3.png) (원본 `f4-08-unread-toast`)
