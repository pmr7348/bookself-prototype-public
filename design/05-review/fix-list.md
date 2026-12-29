해결됨 — 라운드 105 PASS

# fix-list · 라운드 104 (record-names-r2 · 이 기능의 fix 라운드 3/3)

> 라운드 초과 — 사용자 판단 필요. 아래를 고치면 넷째 라운드가 된다. 사용자가 「계속」을 고른 뒤에만 `/build` 로 넘긴다.
> 앞 fix-list(라운드 103)는 design/05-review/history/fix-list-r103.md 에 있다. 판정 전체: design/05-review/review.json (round 104 · FAIL).

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-290 | memo-edit.quote-quick-from-photo.quote-quick-saved-view (책 화면의 빠른 담기 → 「보기」 목록) | Major | 책 제목 「›」를 누르면 책 관리가 열리지 않고 목록이 닫힌다. 책 관리를 열고, 닫으면 같은 자리의 목록으로 돌아오게 한다. 셸 안 목록의 뒤 막기가 책 관리 창까지 막지 않는지 함께 본다. 네 크기에서 책 화면의 길로 직접 눌러 확인한다 | prototype-builder | usability:예측가능성 · usability:일관성 · prd |
| 2 | rv-291 | history.memos.memo-list-from-feed · 기록 찾기 결과 | Minor | 기록 목록이 닫힌 뒤 포커스가 문서 맨 위로 간다. 돌아갈 자리를 규칙으로 정한다(0-19f 후보 · 768 · 1024 의 ‹ 포함) | rules-builder | usability:대체성 |
