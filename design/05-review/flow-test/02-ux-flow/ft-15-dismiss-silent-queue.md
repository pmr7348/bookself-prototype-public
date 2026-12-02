# ft-15 · 소유 상태를 고르지 않고 X 로 닫으면 말없이 「등록 대기」에 쌓인다

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `register.default.book-manage-sheet` (시트 X 닫기 → 등록 화면 「등록 대기 1」) · 담당: prototype-builder · ux-writer
- review.json 지적: `rv-59` · 근거 태그: `usability:변화제시성` · `law:제이콥의 법칙` · `law:멘탈 모델` · `prd`

## 재현 순서
1. /register?state=default → 「ISBN 직접 입력」 → 97911942117814 → 「책 찾기」
2. 시트에서 아무것도 고르지 않고 오른쪽 위 X

## 기대
X 는 「이 책은 그만」(취소)로 읽힌다. 대기 목록에 넣는다면 「등록 대기에 넣었어요」를 알린다.

## 실제
시트가 닫히고 스캐너 아래에 「등록 대기 1」 버튼이 새로 생긴다. 토스트 · 안내 없음. 사용자는 취소했다고 생각하는데 책은 대기 목록에 남는다(새로고침해도 남음 · PRD 8장 RegisterQueue).

## 왜 문제인지 (근거 문서 · 항목)
- usability:변화제시성 — 숨은 상태 변화 (ux-principles §2.3)
- law:제이콥의 법칙 · law:멘탈 모델 — 닫기 = 취소 관례 (ux-principles §3.3)
- prd — PRD 8장 등록 대상 목록 · flows F2

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
닫을 때 토스트 「등록 대기에 넣었어요 · 빼기」. 또는 시트 안에 「나중에 고르기(대기에 넣기)」 보조 버튼을 두고 X 는 그냥 닫기.

## 캡처
- 대표: [ft-15-dismiss-silent-queue.png](ft-15-dismiss-silent-queue.png) (원본 `f3-02-isbn-sheet`)
- 추가 1: [ft-15-dismiss-silent-queue-2.png](ft-15-dismiss-silent-queue-2.png) (원본 `f3-05-dismiss-to-queue`)
