해결됨 — 라운드 8 PASS
해결됨 — 라운드 7 PASS
해결됨 — 라운드 5 PASS
해결됨 — 라운드 3 PASS

# fix-list · 라운드 2 (최대 3라운드)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-23 | books.empty (+ books.loading · books.error · books.tab-empty · books.filter-empty @tablet · tablet-landscape) | Major | 768 이상 책 목록의 빈 · 오류 · 로딩 상태에서 오른쪽 패널 자리가 통째로 비지 않게 — 패널 열을 빼고 안내를 화면 가운데로, 또는 패널 자리에 idle 안내 · 패널 모양 자리표시. design-rules 1-1 · 1-5 에 배치를 먼저 정한다 | rules-builder (규칙) → prototype-builder (적용) | ui-detail:M · ui-detail:E · law:심미적 사용성 효과 |
| 2 | rv-31 | search.results.book-manage-sheet (+ register.default · register.permission-denied · register.queue 의 book-manage-sheet) | Minor | 소유 상태를 고르기 전에는 「완료」 비활성, 또는 기본값(내 책)을 선택된 채 연다 | prototype-builder | usability:사전방지성 · ui-detail:L |
| 3 | rv-24 | history.loading (+ search.loading rv-25 @tablet · tablet-landscape) | Minor | 768 이상 로딩 자리표시를 실제 배치(목록 열 + 오른쪽 패널 · 검색은 제목 가로 전체 + 2열)와 같은 모양으로 | prototype-builder | ui-detail:E |
