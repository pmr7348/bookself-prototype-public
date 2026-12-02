해결됨 — 라운드 62 PASS

# fix-list · 라운드 61 (메모 흐름 디자인 다듬기 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 59 · rv-197 · rv-198 — 라운드 60 PASS 로 해결)는 design/05-review/history/fix-list-r59.md 에 있다.
> 판정 근거 · 측정 경로 전문은 review.json 의 각 지적에 있다. 남은 open 지적(rv-188 · rv-189 · rv-192 · 모두 Minor · 이번 범위 밖)은 review.json 에만 둔다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-200 | books.default.book-manage-sheet-one-liner | Major | 태블릿(768 · 1024) 책 관리 패널 한 줄 평 한도 안내가 「검색에서 한눈에 보이게 50자까지 쓸 수 / 있어요」로 접혀 둘째 줄에 낱말 하나만 남는다 — 규칙 1-13 「마지막 줄 낱말 하나 금지 · 「검색에서 한눈에 보이게 / 50자까지 쓸 수 있어요」 두 줄 기준」과 다르다. `.manage__one-hint` 의 `text-wrap: balance` 가 실제로 걸리는지 확인하고, 안 되면 다른 방법(예: `text-wrap: pretty` · 안내 상자 `max-inline-size`)으로 규칙 결과를 낸다(문구 쪼개기는 쓰지 않는다). 고친 뒤 rv-200 태그로 768 · 1024 measure after + 측정 png 로 줄 나뉨 확인(높이 36 만으로는 판정 불가) · 360 · 375 한 줄 유지 확인 | prototype-builder | ui-detail:G · prd · law:심미적 사용성 효과 |
| 2 | rv-199 | memo-list.draft-line | Minor | 카드 면이 옅은 면이 되면서 카드 안 「쓰던 글」 Badge(weak)의 면이 카드와 같아져(1:1) 표시 모양이 사라지고 글자가 본문 왼쪽 선보다 들어가 보인다. 규칙 1-15 메모 카드 「쓰던 글」 표시를 책 관리 메모 줄과 같은 `Badge` `outline` `neutral` `medium` 으로 정리(옅은 면 위 표시 = outline) → prototype-builder 가 MemoCard 반영 · memo-list.draft-line 375 measure | rules-builder → prototype-builder | ui-detail:H · ui-detail:D · usability:일관성 |
