# ft-16 · 「이미 서재에 있는 책」 · 「한 번에 등록」 화면에서 스캔 · 대기 목록으로 돌아갈 버튼이 없다

- 해당 질문: Q2 · Q3 (Q2 유저플로우 중 혼동 요소가 없는가 / Q3 부족한 UX 경험이 없는가)
- 유형: UX 플로우 · 심각도: **Major** · 화면.상태: `register.already-registered` (이미 등록한 책 화면 · 일괄 선택 화면) · 담당: prototype-builder
- review.json 지적: `rv-60` · 근거 태그: `usability:행동유도성` · `usability:학습성` · `law:몰입` · `prd`

## 재현 순서
1. /register?state=default → ISBN 97911942100009(이미 등록) → 「책 찾기」
2. /register?state=queue → 「일괄 등록」

## 기대
이미 등록한 책을 확인한 뒤 「다른 책 스캔」으로 연속 스캔을 잇는다(flows 공통 규칙 「연속 스캔을 끊지 않는다」). 일괄 선택에서 대기 목록으로 돌아갈 뒤로가 있다.

## 실제
이미 등록 화면은 배너 · 카드 · 「상태 확인하기」뿐 — 스캐너가 사라졌고 다시 스캔하는 버튼이 없다. 일괄 선택 화면도 뒤로 버튼이 없다. 둘 다 하단 탭 「등록」을 다시 누르는 숨은 동작으로만 빠져나간다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:행동유도성 · usability:학습성 — 빠져나갈 길이 보이지 않는다 (ux-principles §2.3)
- law:몰입 — 연속 스캔 흐름을 끊는다 (ux-principles §3.3)
- prd — PRD 3장 과업 2 「바코드를 연속으로 스캔」 · flows 공통 규칙

## 심각도
**Major** — 과업은 끝나지만 여러 사용자가 헤매거나 데이터가 혼동된다 (사용자 요청 기준 「과업 실패 · 데이터 혼동은 Major 이상」)

## 제안
이미 등록 화면 하단에 「다른 책 스캔」(보조) 추가 · 일괄 선택 머리에 뒤로(대기 목록으로).

## 캡처
- 대표: [ft-16-register-dead-ends.png](ft-16-register-dead-ends.png) (원본 `f3-06-already`)
- 추가 1: [ft-16-register-dead-ends-2.png](ft-16-register-dead-ends-2.png) (원본 `f2-03-bulk-select`)
