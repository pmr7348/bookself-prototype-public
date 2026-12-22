해결됨 — 라운드 92 PASS
해결됨 — 라운드 91 PASS
해결됨 — 라운드 90 PASS
해결됨 — 라운드 89 PASS

# fix-list · 라운드 88 (2-2b 문장 수집 첫 검수 · 브랜치 quote-r1 · 이 기능의 fix 라운드 1/3)

> 앞 fix-list(라운드 80 · 81~87 PASS 기록)는 design/05-review/history/fix-list-r80.md 에 있다. 판정 전체: design/05-review/review.json (round 88 · FAIL).
> 미해결 Critical 1 · Major 5 · Minor 8. 아래 3개를 먼저 고치고 새 캡처로 재검수한다. 남은 Major rv-242(히스토리 칩 기준선) · rv-243(reading-now-held 상태가 그려지지 않음) · rv-244(「쓰던 메모」 ↔ 「쓰던 글」 · ux-writer)는 review.json 에 open 으로 두고 다음 라운드로 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-238 | quote-pick.selected.quote-pick-leave-dialog | Critical | 떠나기 확인 창(ContentDialog · Portal)이 문장 흐름 층(.qf · z 10) 아래에 그려져 보이지 않는다 — 뒤로 · 닫기 · 「다시 찍기」가 보이지 않는 모달에 막힌다. 창을 문장 흐름 층 위로(이어 붙이기 시트처럼 .qf 안에 두거나 0-10k z 순서에 맞춤). 4개 크기 겹침 캡처에서 창이 보이는지 확인 | prototype-builder | usability:오류회복성 · pyramid-1 · usability:가시성 · law:손실 회피 |
| 2 | rv-237 | quote-pick.selected (default · selected-too-long · long-result · selected-existing* · mobile · mobile-min) | Major | 사진 띠가 자리(높이 128)를 넘어 457.3 까지 자라 안내 상자 · 「전체 고르기」 · 첫 행을 덮는다. .qp-photo 에 overflow hidden 또는 사진 띠 height 100% — 위치 이동 transform 은 그 안에서만. 사진 띠 · 「전체 고르기」 · 첫 행 y 를 before/after 측정으로 남김 | prototype-builder | ui-detail:D · ui-detail:H · usability:이해가능성 · law:작업 기억 |
| 3 | rv-239 | quote-pick.selected-existing-long.quote-merge-sheet-long | Major | 모의 EXISTING_LONG + 고른 줄이 500자를 넘지 않아 「이어 붙이기 비활성 + 이유 줄」이 그려지지 않는다. 모의를 500자 넘게 늘려 4개 크기 다시 캡처 | prototype-builder | usability:사전방지성 · usability:오류감지성 · prd |
