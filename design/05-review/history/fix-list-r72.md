해결됨 — 라운드 72 PASS
# fix-list · 라운드 71 (히스토리 「메모」 피드 · 메모가 많을 때 첫 검수 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 67 · 68~70 PASS 표시)는 design/05-review/history/fix-list-r70.md 에 있다. 판정 전체: design/05-review/review.json (round 71). 남은 open 지적 rv-210(prototype-builder · Minor · 묶음 면 높이 애니메이션)은 review.json 에만 둔다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-208 | history.memos-one · history.memos | Major | 묶음 머리를 낮춰 메모 1개 묶음이 옛 카드보다 커지지 않게 한다(예: 표지 약 28×40 · 머리 약 56 이하, 또는 메모 1개 묶음만 낮은 머리) — 0-8b 의 「모든 묶음 같은 모양」 · 머리 눌림 44 이상 · 「지난 메모」 배지 자리를 함께 다시 정하고 사용자 확인. 확인 기준: history.memos 375 첫 화면에 다 보이는 메모 5개 이상 · 메모 1개 묶음 면 ≤ 130(지금 158 · 머리 82). 규칙이 바뀌면 prototype-builder 가 구현 | rules-builder | prd · ref:readwise · ui-detail:K · law:청킹 |
| 2 | rv-209 | history.memos-scrolled | Minor | build-log 라운드 72 「규칙과 다르게 한 것」 5가지를 규칙에 반영(모두 구현이 맞음): 스크롤 요소 = .shell__main(scroll-padding-top · 탭 다시 누르기) · 묶음 면 위 자리표시 막대 = bg-neutral-weak-pressed · memos-group-expanded 캡처 조건(「접기」가 화면 아래 끝) · 들어오는 줄은 들어오는 동안 눌림 없음 · StickyHead 붙음 = 감시 요소 교차 + 막대가 화면 안 (0-8a · 0-8c · 0-8d · 0-8e · 0-8g) | rules-builder | usability:일반화 가능성 · usability:정확성 |
| 3 | rv-211 | history.memos (768 · 1024 패널) | Minor | memo-feed.panel-idle-description 「카드를 누르면 …」을 카드가 없어진 지금 구조에 맞게(예: 「메모를 누르면 그 책의 메모 목록이 열려요」) | ux-writer | writing:원칙6 · usability:일관성 |
