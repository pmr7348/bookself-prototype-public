# ft-07 · 로그아웃한 뒤 브라우저 뒤로를 누르면 설정 화면이 로그인된 채로 다시 열린다

- 해당 질문: Q1 (Q1 기능이 정상 작동하는가)
- 유형: 기능 · 심각도: **Minor** · 화면.상태: `settings.default` (로그아웃 뒤 브라우저 뒤로) · 담당: prototype-builder
- review.json 지적: `rv-51` · 근거 태그: `usability:정확성` · `llm-inferred`

## 재현 순서
1. /settings?state=default → 「로그아웃」 → 로그인 화면
2. 브라우저 뒤로

## 기대
로그아웃 뒤에는 로그인 화면에 머물거나, 보호된 화면이 로그인으로 돌려보낸다.

## 실제
설정 화면이 「연동 계정 Google · 로그아웃 · 회원탈퇴」 그대로 열리고 조작도 된다. 로그아웃 이동이 replace 가 아니고, 화면에 로그인 확인이 없다.

## 왜 문제인지 (근거 문서 · 항목)
- usability:정확성 — 로그아웃 결과가 화면 상태와 맞지 않는다 (ux-principles §2.2)
- llm-inferred — 프로토타입 범위(인증 없음)라 실제 위험보다 시연 혼동에 가깝다

## 심각도
**Minor** — 과업과 데이터에는 영향이 없는 다듬기

## 제안
로그아웃 · 탈퇴 뒤 replace 이동 · 앱 셸에서 세션이 없으면 로그인으로.

## 캡처
- 대표: [ft-07-logout-back.png](ft-07-logout-back.png) (원본 `f8-13-back-after-logout`)
