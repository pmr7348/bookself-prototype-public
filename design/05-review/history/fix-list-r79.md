해결됨 — 라운드 79 PASS
해결됨 — 라운드 78 PASS
해결됨 — 라운드 77 PASS
# fix-list · 라운드 76 (메모 찾기 라운드 재검수 · 브랜치 memo-find-r1 · 최대 3라운드 — 수정 2/3)

> 앞 fix-list(라운드 75)는 design/05-review/history/fix-list-r75.md 에 있다. 판정 전체: design/05-review/review.json (round 76). 라운드 75 지적 rv-218 ~ rv-223 은 모두 해결됐다. 이번 표가 남은 open 지적의 전부다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-224 | history.memos-scrolled.search-close-restore | Major | 머리 줄이 사라진 자리에서 붙은 돋보기로 검색을 열고 닫기 · Esc 로 닫으면 포커스가 BODY 로 간다(360 · 375 · 768 · 1024 · 누름 · 키보드 모두). 닫힘 useLayoutEffect 가 headVisible 갱신 전에 inert 인 단추에 focus() 를 거는 것으로 보인다. 복원 뒤 「inert 가 아닌 · 보이는」 돋보기에 포커스를 준다. 확인: memos-scrolled 에서 activeElement = 붙은 돋보기 · memos 맨 위에서는 머리 줄 돋보기 | prototype-builder | usability:기억성 · usability:예측가능성 · prd |
| 2 | rv-225 | history.memo-search-results | Minor | z-index 주석 29줄이 모두 「z: 부품 안 장식」이다. 0-10k ② 표의 층 이름(list-head · sticky · sticky-top · screen-overlay · keyboard-pad · menu-catcher · toast)으로 고친다. 갇히지 않은 표 밖 값(MainTopBar camera 2 · MemoScreenBar 2 등)은 isolation 으로 가두거나 표에 행을 더한다(rules-builder 판단) | prototype-builder | usability:일관성 · ui-detail:D |
| 3 | rv-226 | history.memo-search-typing | Minor | 0-10c · 0-10k ③ 의 칸 안 진행 원 크기 「--seed-dimension-x4」를 「SEED ProgressCircle size 24(가장 작은 크기)」로 고친다. 규칙 글만 바뀌고 코드는 그대로다 | rules-builder | usability:일관성 · ui-detail:L |
