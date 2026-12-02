# ft-11 · 빌린 책 · 읽는 책 탭으로 가면 칩 줄이 사라지고, 반납한 책이 어디 있는지 알 길이 없다 (사용자 보고 1)

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `books.default` (탭 아래 상태 칩 줄) · 담당: rules-builder → prototype-builder
- review.json 지적: `rv-55` · 근거 태그: `usability:일반화 가능성` · `usability:학습성` · `usability:기억성` · `law:멘탈 모델` · `prd`

## 재현 순서
1. /books?state=default (내 책 탭 · 칩 줄 「전체 · 읽기 전 · 읽는 중 · 읽음 · 없지만 읽음」 보임)
2. 「빌린 책」 탭 → 「읽는 책」 탭

## 기대
탭을 바꿔도 막대 모양이 같거나, 칩이 없는 탭은 반납한 책이 어디로 가는지 알려 준다(PRD 4장 「빌린 책 목록에는 대여중만」).

## 실제
내 책 탭에서만 칩 줄이 있고, 빌린 책 · 읽는 책 · 살 책 탭에서는 줄이 통째로 빠져 목록이 위로 튄다. 빌린 책 탭에는 「빌린 책 2권」만 — 반납(읽고 반납 · 안 읽고 반납)한 책을 볼 칩 · 링크 · 안내가 없다. 읽고 반납한 책은 내 책 탭 「없지만 읽음」 칩에 있지만 그 길은 닫은 뒤 토스트 문구에만 나온다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:일반화 가능성 — 같은 막대가 탭마다 다른 모양 (ux-principles §2.5)
- usability:학습성 · usability:기억성 — 반납한 책의 행방을 배울 곳이 없다 (ux-principles §2.3)
- law:멘탈 모델 — 「빌린 책 탭 = 내가 빌렸던 책」 기대와 「지금 대여중만」 규칙이 다르다 (ux-principles §3.3)
- prd — PRD 4장 표시 규칙 「빌린 책 목록에는 대여중인 책만」

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
규칙은 유지하고 길을 보인다: 빌린 책 탭 목록 제목 줄 아래(또는 목록 끝)에 「반납한 책은 내 책 · 없지만 읽음에 있어요」 글자 버튼. 칩 줄은 탭 사이 높이를 맞추거나(빈 줄 대신 탭 설명 한 줄) 전환 모션으로 줄어들게. design-rules 에 먼저 정한다.

## 캡처
- 대표: [ft-11-borrowed-tab-no-chips.png](ft-11-borrowed-tab-no-chips.png) (원본 `f4-00-books-own`)
- 추가 1: [ft-11-borrowed-tab-no-chips-2.png](ft-11-borrowed-tab-no-chips-2.png) (원본 `f4-01-borrowed-tab`)
- 추가 2: [ft-11-borrowed-tab-no-chips-3.png](ft-11-borrowed-tab-no-chips-3.png) (원본 `f4-01b-reading-tab`)
