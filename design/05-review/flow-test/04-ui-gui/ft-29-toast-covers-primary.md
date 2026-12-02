# ft-29 · 토스트가 하단 고정 주 버튼 · 안내를 가린다

- 해당 질문: Q3 (부족한 UX 경험이 없는가)
- 유형: UI/GUI · 심각도: **Minor** · 화면.상태: `register.bulk-done.bulk-undone-toast` (+ `settings.default.withdrawn-toast`) · 담당: prototype-builder
- review.json 지적: `rv-73` · 근거 태그: `ui-detail:F` · `law:피츠의 법칙` · `usability:반응성`
- 발견: 라운드 10 (2026-11-12 · 캡처 네 크기 + measure)

## 재현 순서
1. /register?state=queue → 「일괄 등록」 → 전체 선택 → 상태 고르기 → 「3권 등록」 → 완료 연출 → 「되돌리기」
2. 일괄 선택으로 돌아온 화면 아래 「등록을 취소했어요」 토스트

## 기대
토스트는 하단 고정 막대(주 버튼) 위에 떠서 주 버튼을 가리지 않는다 (books 에서 탭바 위에 뜨는 것처럼).

## 실제
토스트 359 × 44 · y 684, 주 버튼(상태 적용) 343 × 52 · y 672 → 버튼 높이 52 중 아래 40 이 가려지고 위 12 만 초록 띠로 비친다(버튼 자리 픽셀 = 토스트 색). 네 크기 캡처 모두 같다. 토스트가 있는 동안 다음 행동을 누를 수 없다. 회원탈퇴 토스트도 로그인 화면 맨 아래 약관 안내 한 줄을 덮는다.
측정: `design/04-build/evidence/ft-29--register--bulk-done--bulk-undone-toast@mobile--audit.json`

## 왜 문제인지 (근거 문서 · 항목)
- ui-detail:F — 주 행동이 화면에서 가장 우세해야 한다 (guides/ui-detail.md §3)
- law:피츠의 법칙 — 크게 만들어도 고정 바 아래에 깔리면 소용없다 (ux-principles §3.2 주의점)
- usability:반응성 — 피드백이 다음 조작을 막지 않아야 한다

## 심각도
**Minor** — 토스트가 사라지면 다시 누를 수 있어 과업은 막지 않는다

## 제안
하단 고정 막대가 있는 화면에서는 토스트를 막대 위로 올린다 — ToastProvider 오프셋을 화면의 고정 막대 높이로.

## 캡처
- 대표: [ft-29-toast-covers-primary.png](ft-29-toast-covers-primary.png) (캡처 `register--bulk-done--bulk-undone-toast@mobile`)
- 추가 1: [ft-29-toast-covers-primary-2.png](ft-29-toast-covers-primary-2.png) (캡처 `settings--default--withdrawn-toast@mobile` — 약관 안내 줄 가림)

## 라운드 11 재판정 (2026-11-12)
- 일괄 되돌리기 토스트: **보이는 겹침은 해결** — 토스트 y 607~651 · 막대 윗선 y 659 (네 크기 같은 방식 · 360 y 595 / 막대 647 · 768 y 819 / 막대 871 · 1024 y 639 / 막대 691). 단 토스트를 담는 영역이 막대 위에 남아 누름을 가로채는 회귀가 생겨 **ft-31(Major)** 로 따로 올렸다.
- 회원탈퇴 토스트: **그대로** — 로그인 화면은 고정 막대가 없어 올림 대상이 아니라서 토스트 359 × 44 · y 760 이 약관 안내 줄(343 × 18 · y 762)을 통째로 덮는다(360 · 768 · 1024 도 같음). 측정 `design/04-build/evidence/rv-73--settings--default--withdrawn-toast@mobile--audit.json`. → rv-73 은 이 부분만 남겨 open (Minor).
- 추가 2: [ft-29-toast-covers-primary-3.png](ft-29-toast-covers-primary-3.png) (라운드 11 캡처 `settings--default--withdrawn-toast@mobile`)

## 라운드 12 재판정 (2026-11-12) — 해결
- 회원탈퇴 토스트: 로그인 버튼 묶음(`data-toast-avoid`) 위로 올라감 — 375 토스트 359 × 44 · (8, 578) / 버튼 묶음 (16, 630) · 사이 8 (측정 `design/04-build/evidence/rv-73--settings--default--withdrawn-toast@mobile--audit.json`). 360 y 566 / 618 · 768 y 790 / 842 · 1024 y 534 / 586 (실조작). 토스트와 겹치는 화면 요소 0개(네 크기 · 실조작 겹침 검사) · 약관 안내 줄 보임(캡처 네 크기). 4.5초 뒤 사라짐.
- 1024 에서만 토스트 가운데 줄이 버튼 묶음과 96 어긋나는 것은 새 **ft-34(Minor)** 로 따로 올렸다.
