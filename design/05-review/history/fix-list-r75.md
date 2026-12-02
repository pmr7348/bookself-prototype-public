# fix-list · 라운드 75 (메모 찾기 라운드 첫 검수 · 브랜치 memo-find-r1 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 73 · 74 PASS 표시)는 design/05-review/history/fix-list-r74.md 에 있다. 판정 전체: design/05-review/review.json (round 75). 남은 open 지적 rv-216(prototype-builder · Minor) · rv-221(ux-writer · Minor · 연도 머리 아래 짧은 달 이름 키) · rv-222(ux-writer · Minor · 최근 없음 안내가 자리글자와 같은 말) · rv-223(ux-writer · Minor · 이동 실패 안내에 달 이름 없음)은 review.json 에만 둔다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-218 | search.results-first-register.first-success-stage | Major | 붙는 머리 z-index 1 → 4 의 회귀 — 첫 등록 성공 연출(success-stage · fixed z 1 · aria-modal) 위에 검색 칸 · 탭 줄(.search__sticky z 4)이 칠해진다(4크기). 셸 안 전체 덮는 겹침(success-stage[data-overlay] · 함께 memo-flow window/feed 점검)을 붙는 머리 · 검색 머리(4 · 5)보다 위 층으로 올리거나 연출 동안 본문을 inert 로 → 4크기 재캡처에서 머리가 안 보이는지 · measure 로 확인 | prototype-builder | law:피크엔드 법칙 · ui-detail:D · usability:일관성 · prd |
| 2 | rv-219 | history.memo-search-loading | Minor | 첫 검색 찾는 중에도 칸 안 진행 원(폭 24)이 보인다 — 0-10c 대로 흐린 이전 결과(고쳐 치는 중)일 때만 · 크기 x4 로, animation-delay 300ms → var(--seed-duration-d6) | prototype-builder | usability:일관성 · law:도허티 임계 · ui-detail:L |
| 3 | rv-220 | history.memos-scrolled.search-close-restore | Minor | 구현이 더한 「붙은 월 머리 돋보기」(머리 줄이 안 보일 때만 · 같은 testid)를 채택해 0-10a 에 행으로 넣는다 — 보이는 때 · 자리(오른쪽 끝 · 눌림 면 x2 번짐) · 머리 줄 돋보기와 탭 순서 중복 방지 · 닫을 때 포커스 복귀 대상. 규칙 변경이라 이 라운드 재승인 묶음에 포함 | rules-builder | law:피츠의 법칙 · usability:단축성 · usability:일관성 |
