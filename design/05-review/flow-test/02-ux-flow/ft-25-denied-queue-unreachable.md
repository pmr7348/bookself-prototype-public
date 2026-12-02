# ft-25 · 카메라 권한 없음 화면에서 대기에 담은 책을 다시 열 길이 없다

- 해당 질문: Q1 · Q2 · Q3 (Q1 기능이 정상 작동하는가 / Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `register.permission-denied.queue-added-toast` (카메라 권한 없음 · 대기 담김 토스트) · 담당: prototype-builder
- review.json 지적: `rv-69` · 근거 태그: `usability:행동유도성` · `usability:기억성` · `law:자이가르닉 효과` · `prd`
- 발견: 라운드 10 (2026-11-12 · 실제 조작)

## 재현 순서
1. /register?state=permission-denied (카메라를 허용하지 않은 사용자)
2. ISBN 9788912345678 입력 → 「책 찾기」 → 미등록 책 창
3. 소유 상태를 고르지 않고 X 로 닫기 → 「등록 대기에 담았어요 · 대기 확인하기」 토스트
4. 토스트가 사라질 때까지 기다린다 (9.5초 뒤 확인)

## 기대
등록 기본 화면처럼 「등록 대기 N권」 입구가 남아, 담긴 책을 나중에 열어 상태를 고르거나 일괄 등록할 수 있다.

## 실제
토스트가 사라지면 화면에는 배너 · ISBN 입력 · 「책 찾기」 · 「카메라 다시 쓰기」만 남는다 — 대기 입구 0개(`queue-entry` 없음 · 실측). `RegisterScreen.tsx` 는 「등록 대기 N권」 버튼을 카메라 허용 분기(500줄 근처)에만 두고 권한 없음 분기(452~480줄)에는 두지 않는다. 권한이 없으면 등록 탭은 늘 이 화면이라, 토스트를 놓친 사용자는 담긴 책을 다시 볼 수 없다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:행동유도성 · usability:기억성 — 「담았어요」라고 알린 곳으로 돌아갈 길이 화면에 없다 (ux-principles §2.3)
- law:자이가르닉 효과 — 남은 일(대기)을 분명히 보여야 하는데 숨는다 (design/rules/ux-laws.project.md 과업 2 「대기 목록은 미완료 표시로 재방문 유도」)
- prd — PRD 3장 과업 2 · 3 (등록 대기 · 한 권 등록)

## 심각도
**Major** — 데이터가 사라지지는 않지만 사용자가 찾을 수 없어 데이터 혼동이 생긴다 (사용자 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
권한 없음 화면에도 대기가 1권 이상이면 「카메라 다시 쓰기」 아래에 같은 「등록 대기 N권」 버튼(`queue-entry`)을 둔다 — 등록 기본 화면과 같은 자리 · 같은 모양.

## 캡처
- 대표: [ft-25-denied-queue-unreachable.png](ft-25-denied-queue-unreachable.png) (실조작 · 토스트가 사라진 뒤 — 대기 입구 없음)
- 추가 1: [ft-25-denied-queue-unreachable-2.png](ft-25-denied-queue-unreachable-2.png) (캡처 `register--permission-denied--queue-added-toast@mobile` — 토스트만 입구)
