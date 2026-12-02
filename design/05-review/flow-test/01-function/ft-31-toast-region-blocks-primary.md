# ft-31 · 토스트가 떠 있는 동안 하단 고정 주 버튼이 눌리지 않는다 (라운드 11 회귀)

- 해당 질문: Q1 (기능들이 정상적으로 작동하는가) · Q3
- 유형: 기능 · 심각도: **Major** · 화면.상태: `register.bulk-done.bulk-undone-toast` (일괄 선택으로 돌아온 화면 · 하단 고정 막대가 있는 모든 화면에 같은 처리) · 담당: prototype-builder
- review.json 지적: `rv-75` · 근거 태그: `pyramid-1` · `usability:반응성` · `usability:행동유도성` · `law:피츠의 법칙`
- 발견: 라운드 11 (2026-11-12 · 실제 조작 + measure) — rv-73(ft-29) 수정(토스트 공통 처리)이 만든 회귀

## 재현 순서
1. /register?state=queue → 「일괄 등록」 → 전체 선택 → 「상태 적용」 → 「내 책 · 읽음」 → 「3권 등록」 → 완료 연출 → 「되돌리기」
2. 일괄 선택으로 돌아온 화면 — 「등록을 취소했어요」 토스트가 막대 위에 뜬다
3. 토스트가 떠 있는 동안(약 4초) 「3권 등록」(또는 「상태 바꾸기」 · 「상태 적용」)을 누른다

## 기대
토스트가 막대 위로 올라갔으니 막대의 주 버튼은 바로 눌린다.

## 실제
누르면 아무 일도 일어나지 않는다(완료 연출 0 · 화면 그대로). 토스트 자체는 `translate` 로 위로 옮겨 그려지지만, 토스트를 담는 SEED Snackbar 영역(`.seed-snackbar-region` · pointer-events auto)은 원래 자리인 막대 위에 그대로 남아 누름을 가로챈다. 토스트가 사라진 뒤(4.3초 실측) 같은 자리를 누르면 그제야 등록된다. 375 · 768 · 1024 세 크기 모두 같다(Playwright: 「seed-snackbar-region intercepts pointer events」).
측정: `design/04-build/evidence/rv-73--register--bulk-done--bulk-undone-toast@mobile--audit.json` — 토스트 359 × 44 · y 607(막대 위로 올라감), 그러나 영역 `.seed-snackbar-region` 375 × 60 · y 676, 「상태 적용」 343 × 52 · y 672 → 버튼 높이 52 중 48 이 보이지 않는 영역 아래.
원인 위치: `src/app/ToastProvider.tsx` `LiftedSnackbar` — `Snackbar.Root` 에만 `translate` 를 주고 `Snackbar.Region` 은 옮기지 않음.

## 왜 문제인지 (근거 문서 · 항목)
- pyramid-1 — 핵심 버튼이 눌리지 않는 시간이 있다 (ux-principles §1 기능)
- usability:반응성 — 누른 행동에 아무 반응이 없다 (§2.1)
- usability:행동유도성 — 눌릴 것처럼 보이는데 눌리지 않는다 (§2.3)
- law:피츠의 법칙 — 크고 가까운 목표도 가려지면 소용없다 (§3.2)

## 심각도
**Major** — 되돌린 직후 다음 행동(다시 등록 · 상태 바꾸기)이 바로 그 버튼이라 대부분 사용자가 겪는다. 4초 뒤에는 눌려 과업은 끝나지만, 「안 눌린다」 혼동과 반복 누름을 부른다. 이전(ft-29)에는 가린 것이 보였는데 이번에는 보이지 않게 막는다.

## 제안
토스트만 옮기지 말고 영역(`Snackbar.Region`)의 아래 여백을 막대 높이만큼 올린다(SEED `--snackbar-region-offset` 같은 영역 오프셋을 막대 높이로 — books 의 탭바 위 처리와 같은 방식). 또는 영역에 `pointer-events: none` · 토스트 Root 에만 `auto`. 고친 뒤 토스트가 떠 있는 동안 막대 버튼 누름을 실조작으로 확인한다.

## 캡처
- 대표: [ft-31-toast-region-blocks-primary.png](ft-31-toast-region-blocks-primary.png) (실조작 · 빨간 점선 = 누름을 가로채는 보이지 않는 영역 — 검수 표시용으로 테두리만 그림)
- 추가 1: [ft-31-toast-region-blocks-primary-2.png](ft-31-toast-region-blocks-primary-2.png) (토스트가 사라진 뒤 같은 자리를 누르면 등록 완료 연출)

## 라운드 12 재판정 (2026-11-12) — 해결
- 실제 흐름(대기 → 일괄 → 전체 선택 → 상태 → 3권 등록 → 되돌리기)에서 토스트 「등록을 취소했어요」가 떠 있는 동안(되돌리기 뒤 약 1.5초) 「3권 등록」을 누르면 바로 완료 연출로 간다 — 375 · 360 · 768 · 1024 네 크기 모두. Playwright 의 가로채기 경고 없음.
- 영역 `.seed-snackbar-region` 은 그대로 375 × 60 · (0, 676) 이지만 누름을 통과시킨다(pointer-events none) · 토스트 본체 359 × 44 · (8, 607) 만 받는다 — 「상태 적용」 343 × 52 · (16, 672) 가운데를 누르면 그 버튼이 받는다. 측정 `design/04-build/evidence/rv-75--register--bulk-done--bulk-undone-toast@mobile--audit.json`.
- 막대의 다른 조작(상태 적용 · 머리 ‹ · 전체 선택)도 토스트가 떠 있는 동안 눌림(실조작).
- 회귀 없음: 다른 화면 토스트 행동 — 상태 바꿈 「전체에서 보기」 · 소유 바꿈 「되돌리기」 · 안 읽고 반납 「되돌리기」(375 · 1024) · 대기 빼기 「되돌리기」 · 등록 「목록에서 보기」 · 검색 등록 「목록에서 보기」 · 설정 「다시 시도」 · 일괄 「되돌리기」 모두 눌림. 토스트가 떠 있는 동안 하단 탭 5개도 눌림.
