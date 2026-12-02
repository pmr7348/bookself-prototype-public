해결됨 — 라운드 74 PASS
# fix-list · 라운드 73 (메모 사용성 QA 수정 라운드 첫 검수 · 브랜치 memo-ux-r1 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 71 · 72 PASS 표시)는 design/05-review/history/fix-list-r72.md 에 있다. 판정 전체: design/05-review/review.json (round 73). 남은 open 지적 rv-212(rules-builder · Minor · 지난 메모 Badge 자리) · rv-216(prototype-builder · Minor · register.already-registered 375 캡처가 찾는 중 화면)은 review.json 에만 둔다 — rv-216 은 다음 캡처 때 함께 고치면 좋다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-213 | memo-edit.chapter-next-part | Major | 360 · 375 에서 칩 줄이 처음부터 줄 끝(가로 스크롤 48)으로 밀려 「다음 제4장」 칩이 x −32 · −17 에서 잘려 시작한다(더하기 표시 · 「다」 안 보임). 첫 그림에서 가로 위치 0 · scroll-snap 이 다시 줄 끝으로 맞추지 않게 → 다음 장 칩 x = 16 measure 로 확인 | prototype-builder | ui-detail:D · ui-detail:G · law:폰 레스토르프 효과 · usability:단축성 |
| 2 | rv-214 | history.memos.memo-panel-position-order | Minor | 피드에서 연 패널이 목록 끝 가까이로 스크롤되어 「위치 순」 정렬 글자 · 「메모 n개」 머리 줄이 첫 화면 밖(y −933 · −1145). 머리 줄을 sticky 로 할지, 머리 줄이 남는 데까지만 스크롤할지 규칙(0-9e · 1-15)에 정하고 반영 | rules-builder → prototype-builder | usability:변화제시성 · usability:이해가능성 · prd |
| 3 | rv-215 | memo-edit.chapter-next | Minor | 더하기 → 체크 교체에 나가는 쪽(더하기 투명도 · scale 1 → 0.6 · d2 · exit) 더하기 — 또는 rules-builder 가 0-9f 모션 칸을 「들어오는 쪽만」으로 고쳐 규칙 = 코드 | prototype-builder | usability:변화제시성 · law:도허티 임계 |
