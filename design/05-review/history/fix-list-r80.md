해결됨 — 라운드 87 PASS
해결됨 — 라운드 86 PASS (남은 Minor rv-236 은 review.json)
해결됨 — 라운드 85 PASS
해결됨 — 라운드 84 PASS (남은 Minor rv-233 ~ 235 는 review.json)
해결됨 — 라운드 83 PASS
해결됨 — 라운드 82 PASS (남은 Minor rv-230 ~ 232 는 review.json)
해결됨 — 라운드 81 PASS
# fix-list · 라운드 80 (달 목록 연도 칩 첫 검수 · 브랜치 memo-years-r1 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list 는 design/05-review/history/fix-list-r79.md 에 있다. 판정 전체: design/05-review/review.json (round 80).

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-228 | history.memos-many-years.month-sheet-years | Major | 768 · 1024 가운데 창(320)에서 칩 4개가 37 넘쳐 「더 있음」 화살표가 잘린 칩 글자 위에 겹친다(「2⟩2」 · 「0⟨26」). 화살표를 불투명 끝 면 + 흐림 안에 두고 스크롤 영역 끝에 그 폭만큼 여백을 주거나 끝 흐림만 쓴다(0-10m ①). 4개면 창 안에 다 들어가게 할지는 rules-builder 판단 → 768 · 1024 month-sheet-years · year-chip-tap 을 다시 캡처하고 measure 로 겹침 0 을 확인한다 | prototype-builder | ui-detail:G · ui-detail:D · law:심미적 사용성 효과 |
| 2 | rv-229 | books.default.memo-first-saved-view | Minor | 같은 캡처 흐름의 첫 click 시간 초과가 3라운드째(76 · 78 · 82) 되풀이된다. 실패 순간 book-card-reading-no-memo 의 inert · 덮개 · 애니메이션 상태를 기록해 원인을 확인한다 — 화면 결함이면 고치고 아니면 기다릴 요소를 보강한다 | prototype-builder | usability:반응성 · llm-inferred |
