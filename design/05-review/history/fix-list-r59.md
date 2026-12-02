# fix-list · 라운드 59 (로드맵 2-2a 기록 토글 · 최대 3라운드 — 수정 2/3)

> 앞 fix-list(라운드 58 · rv-193 ~ rv-196 — 모두 resolved)는 design/05-review/history/fix-list-r58.md 로 옮겼다.
> 판정 근거 · 측정 경로 전문은 review.json 의 각 지적에 있다. 남은 open 지적(rv-188 · rv-189 · rv-192 · 모두 Minor · 이번 수정 범위 밖)은 review.json 에만 둔다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-197 | books.filter-record-scrolled | Major | 「기록 ✕」가 떠 있을 때 칩 줄 끝 여백(padding-inline-end · scroll-padding-inline-end)을 **감싼 면(.filter-bar__off) 실측 폭 하나**로 둔다. 지금은 감싼 면 폭(90.5 · 74.5)을 「표시 폭」 자리에 넣고 x4 + x2 를 다시 더해 규칙보다 24 크다 → 마지막 칩 ↔ 표시 31.8(규칙 8), 768 열 왼쪽에 「기 전」 조각, 1024 는 넘치지 않아야 할 줄이 넘침. 고친 뒤 rv-197 선택자로 네 크기 measure after(360 칩 끝 269.5 · 375 284.5 · 768 325.5 · 1024 밀리지 않음) · 768 캡처에서 왼쪽 「읽기 전」이 거의 온전한지 확인 | prototype-builder | ui-detail:D · law:심미적 사용성 효과 · usability:일반화 가능성 |
| 2 | rv-198 | books.filter-record-scrolled | Minor | 「기록 ✕」 등장 때 줄 밀기 곡선을 SEED 토큰(--seed-timing-function-enter)에서 읽거나 규칙 ⑤ 대로 브라우저 부드러운 스크롤(그동안만 snap 끔)로 바꾼다. 지금은 손으로 쓴 감속식 1 − (1 − p)^3. build-log 에 곡선 출처를 적는다 | prototype-builder | usability:일반화 가능성 · usability:변화제시성 |
