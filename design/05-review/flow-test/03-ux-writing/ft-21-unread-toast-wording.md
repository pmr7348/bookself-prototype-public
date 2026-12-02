# ft-21 · 「안 읽고 반납해서 기록이 사라져요」 — 이미 사라졌는데 앞날 말투이고, 무엇이 어디서 사라졌는지 없다

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 라이팅 · 심각도: **Minor** · 화면.상태: `books.default.unread-return-toast` (토스트 문구 · 타일 라벨) · 담당: ux-writer
- review.json 지적: `rv-65` · 근거 태그: `writing:원칙8` · `writing:원칙6` · `writing:원칙9`

## 재현 순서
1. 빌린 책 → 안 읽고 반납 → 완료 (비교: 읽고 반납 → 완료)

## 기대
결과를 지난 일로 정확히: 「서재에서 지웠어요」(+ 책 이름) + 되돌리기. 타일 쪽에는 삭제 결과를 미리 알리는 보조 글.

## 실제
「안 읽고 반납해서 기록이 사라져요 · 되돌리기」. 반면 읽고 반납은 「…바뀌었어요」(지난 일). 같은 자리 두 토스트의 시제가 다르다. 칩 라벨 「안 읽고 반납」은 삭제를 말하지 않는다.

## 왜 문제인지 (근거 문서 · 항목)
- writing:원칙8 — 부정확 · 누락 정보 (ux-writing §3 원칙 8)
- writing:원칙6 — 같은 종류 알림의 말투 일관 (ux-writing §3 원칙 6)
- writing:원칙9 — 중요한 정보(삭제)를 강조 (ux-writing §3 원칙 9)

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
토스트 「서재에서 지웠어요」(+ 책 이름) · 되돌리기. 타일 아래 보조 「기록이 사라져요」(ft-09).

## 캡처
- 대표: [ft-21-unread-toast-wording.png](ft-21-unread-toast-wording.png) (원본 `f4-08-unread-toast`)
- 추가 1: [ft-21-unread-toast-wording-2.png](ft-21-unread-toast-wording-2.png) (원본 `f4-04-return-toast`)
