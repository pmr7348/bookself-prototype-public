# ft-34 · 가로 태블릿(1024) 로그인 화면에서 회원탈퇴 토스트가 버튼 묶음보다 오른쪽으로 치우친다

- 해당 질문: Q3 (부족한 UX 경험이 없는가)
- 유형: UI/GUI · 심각도: **Minor** · 화면.상태: `settings.default.withdrawn-toast` (회원탈퇴 뒤 로그인 화면 · tablet-landscape 1024×768) · 담당: prototype-builder
- review.json 지적: `rv-78` · 근거 태그: `ui-detail:D` · `usability:일반화 가능성` · `law:공통 영역의 법칙`
- 발견: 라운드 12 (2026-11-12 · 실제 조작 + 캡처) — rv-73 수정(토스트를 로그인 버튼 묶음 바로 위로 올림)으로 새로 눈에 띈 것

## 재현 순서
1. 1024×768 에서 /settings?state=default → 「회원탈퇴」 → 확인창 「회원탈퇴」
2. 로그인 화면으로 넘어가며 「회원탈퇴를 마쳤어요」 토스트가 뜬다

## 기대
토스트가 바로 아래 「Apple로 계속하기」 · 「Google로 계속하기」 버튼 묶음과 같은 가운데 줄에 선다 (모바일 · 세로 태블릿처럼).

## 실제
토스트 464 × 44 · 좌표 (376, 534) → 가운데 x 608, 버튼 묶음 384 × 150 · 좌표 (320, 586) → 가운데 x 512 — 토스트가 96 오른쪽으로 치우쳐 버튼 위에 계단처럼 걸린다. 측정 `design/04-build/evidence/rv-78--settings--default--withdrawn-toast@tablet-landscape--audit.json`. 토스트 영역은 왼쪽 탐색 막대(192)가 있는 화면 기준으로 왼쪽을 비워 두는데(src/styles/brand.css 31줄), 로그인 화면에는 탐색 막대가 없다. 375(토스트 (8, 578) · 버튼 묶음 (16, 630) — 측정 `design/04-build/evidence/rv-73--settings--default--withdrawn-toast@mobile--audit.json`) · 768(토스트 가운데 384 = 버튼 가운데 384 · 실조작)은 가운데가 맞다.

라운드 11 까지는 토스트가 화면 맨 아래(약관 안내 줄 자리)에 있어 버튼과 떨어져 있었고, 이번에 버튼 묶음 8 위로 붙으면서 어긋남이 한눈에 보인다.

## 왜 문제인지 (근거 문서 · 항목)
- ui-detail:D 정렬 기준선 — 위아래로 붙은 두 덩어리의 가운데 줄이 다르다
- usability:일반화 가능성 — 같은 토스트가 모바일 · 세로 태블릿에서는 버튼과 가운데가 맞는데 가로 태블릿에서만 어긋난다 (§2.5)
- law:공통 영역의 법칙 — 버튼 바로 위에 붙은 어두운 띠가 버튼 묶음의 일부처럼 보이는데 줄이 맞지 않아 어수선하다

## 심각도
**Minor** — 4초 뒤 사라지고 로그인 버튼 누름 · 읽기를 막지 않는다 (1024 에서 토스트 아랫면 578 < 버튼 묶음 윗면 586 으로 겹치지 않음 — 측정 같은 파일 · 375 실조작에서 토스트가 떠 있는 동안 「Google로 계속하기」 가운데가 그 버튼으로 눌림)

## 제안
탐색 막대가 없는 화면(로그인)에서는 토스트 영역의 왼쪽 비움을 없앤다 — 예: 로그인 화면일 때 영역 `left` 를 0 으로(또는 `data-toast-avoid` 요소의 가운데 줄에 맞춤). 프로토타입 코드만 바꾸면 된다(설계 변경 없음).

## 캡처
- 대표: [ft-34-login-toast-off-center.png](ft-34-login-toast-off-center.png) (1024 실조작 · 빨간 점선 = 토스트 가운데 · 초록 점선 = 버튼 묶음 가운데)
- 추가 1: [ft-34-login-toast-off-center-2.png](ft-34-login-toast-off-center-2.png) (캡처 `settings--default--withdrawn-toast@tablet-landscape`)

## 라운드 13 재판정 (2026-11-12 · 실제 조작 + 새 캡처 sha256:80c18b376310…)

**해결.** brand.css 31줄이 `:root:has(.app-nav) .seed-snackbar-region` 으로 바뀌어 왼쪽 비움이 사이드바 있는 화면에만 걸린다.

- 1024 로그인: 토스트 464 × 44 · 좌표 (280, 534) → 가운데 x 512 = 버튼 묶음 384 × 150 · 좌표 (320, 586) 가운데 x 512 (어긋남 96 → 0) — 측정 `design/04-build/evidence/rv-78--settings--default--withdrawn-toast@tablet-landscape--audit.json`
- 약관 단계로 넘어가도 토스트 (280, 639) 가 막대 (0, 691) 위 8 · 가운데 512 = 512 (실조작) · 768 은 가운데 384 = 384 그대로 (실조작)
- 사이드바 있는 1024 화면은 그대로 본문 열 가운데 608: 설정 오류 토스트 (376, 712) · 내 책 삭제 토스트 (376, 716) — 측정 `design/04-build/evidence/rv-78-sidebar--settings--default--action-error-toast@tablet-landscape--audit.json` · `design/04-build/evidence/rv-78-sidebar--books--default--delete-done-toast@tablet-landscape--audit.json`
- 토스트가 떠 있는 동안 「Apple로 계속하기」 가운데 누름 대상 = 그 버튼 (1024 · 768 실조작)
- 그림: [ft-34-login-toast-off-center-r13.png](ft-34-login-toast-off-center-r13.png) (빨간 점선 = 토스트 가운데 · 초록 점선 = 버튼 묶음 가운데 — 두 선이 겹쳐 초록만 보임)
