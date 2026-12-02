# ft-22 · 「등록 대기 1」 — 단위 · 할 일 없이 숫자만 붙은 버튼

- 해당 질문: Q2 (Q2 유저플로우 중 혼동 요소가 없는가)
- 유형: UX 라이팅 · 심각도: **Minor** · 화면.상태: `register.default` (스캐너 아래 「등록 대기 1」 버튼) · 담당: ux-writer → prototype-builder
- review.json 지적: `rv-66` · 근거 태그: `writing:원칙6` · `writing:원칙8` · `ui-detail:I`

## 재현 순서
1. 등록에서 시트를 X 로 닫기(ft-15)

## 기대
「등록 대기 1권」처럼 단위와 할 일.

## 실제
「등록 대기 1」. RegisterScreen 이 키 「queue-title」 뒤에 숫자를 이어 붙여 만든다(이 버튼 문구 키가 content.json 에 없음). 같은 대기 화면은 「3권 남음」처럼 단위를 붙인다.

## 왜 문제인지 (근거 문서 · 항목)
- writing:원칙6 — 같은 숫자는 같은 단위 (ux-writing §3 원칙 6 · §4.5)
- writing:원칙8 — 누락 정보 (ux-writing §3 원칙 8)
- ui-detail:I — 숫자와 라벨 (ui-detail §3 I)

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
content.json 에 「등록 대기 {count}권」 키를 두고 코드는 그 키로. 처음 생길 때 ft-15 의 토스트와 짝.

## 캡처
- 대표: [ft-22-queue-entry-label.png](ft-22-queue-entry-label.png) (원본 `f3-05-dismiss-to-queue`)
