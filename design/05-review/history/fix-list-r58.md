# fix-list · 라운드 58 (로드맵 2-2a 기록 토글 · 최대 3라운드 — 수정 1/3)

> 이전 fix-list(라운드 51 · 해결됨 기록 포함)는 design/05-review/history/fix-list-r51.md 로 옮겼다.
> 판정 근거 · 측정 경로 전문은 review.json 의 각 지적에 있다. 남은 open 지적(rv-196 · rv-188 · rv-189 · rv-192 · 모두 Minor)은 review.json 에만 둔다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-193 | books.filter-record-scrolled | Major | 「기록 ✕」가 떠 있는 동안 칩 줄의 실제 끝 여백을 「표시 폭 + x2」로 늘려 스크롤 여유를 만든다(지금은 scroll-padding 만이라 여유가 없음). 360 · 375 는 끝까지 밀어도 「없지만 읽음」이 17.4 만 보이고, 768 은 줄이 넘치지 않아 스크롤 자체가 안 되며 「없」+「지」 반쪽 조각이 남는다. 고친 뒤 네 크기에서 끝까지 밀면 다섯째 칩이 겹침 면 왼쪽에 온전히 오는지, 처음 화면에서 끊김이 칩 경계로 맞는지 확인 · measure after | prototype-builder | usability:행동유도성 · ui-detail:D · law:심미적 사용성 효과 |
| 2 | rv-194 | books.filter-record-empty | Major | 0권 화면(filter-record-empty · filter-empty)에서 보기 버튼 둘이 숨어도 그 자리를 비워 둬서 토글 x 가 결과 있을 때와 같게 한다(지금은 360 183.8 → 279.8 · 375 198.8 → 294.8 로 96 이동). 빈 자리는 누를 수 없고 낭독되지 않게 한다. 네 크기 measure after 로 토글 rect 가 두 상태에서 같은지 확인 | prototype-builder | law:피츠의 법칙 · usability:예측가능성 · usability:오류회복성 |
| 3 | rv-195 | books.filter-record-with-status | Minor | 360 아이콘만 단계에서 토글 ↔ 보기 버튼 묶음 차이가 보이지 않는다(보이는 간격 16 · 16). 아이콘만 단계에서만 구분 수단 하나를 정한다 — 10절 55번 (g)의 1px 세로 구분선 안, 또는 보기 버튼 둘을 한 트랙 면으로 묶는 안. 규칙을 정한 뒤 prototype-builder 가 반영 | rules-builder | law:근접의 법칙 · ui-detail:H · law:유사의 법칙 |
