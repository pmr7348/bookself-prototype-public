# fix-list · 라운드 64 (히스토리 머리 줄 C안 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 61 · 라운드 62 PASS 로 해결)는 design/05-review/history/fix-list-r61.md 에 있다.
> 판정 근거 · 측정 경로 전문은 review.json 의 rv-202 에 있다. 남은 open 지적(rv-188 · rv-189 · rv-192 · rv-201 · 모두 Minor · 이번 범위 밖)은 review.json 에만 둔다.
> 머리 줄 모양 · 수치(스위치 자리 · 크기 · 반경 · 글자 · 대비 · 정렬 · 높이 · 줄이기 · 모션)는 규칙대로라 고칠 것이 없다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-202 | history.memos (「등록 기록」 쪽 default · date-selected · error 와 메모 쪽 상태 모두 · 4크기) | Major | 보기를 바꾸면 기록 / 메모 분기가 달라 스위치(SegmentedControl)가 다시 만들어져 키보드 · 낭독 포커스가 body 로 빠진다(규칙 1-16 A 「방향키 · 포커스 · 낭독 SEED 내장 그대로」와 어긋남). 스위치를 두 분기 밖 한 자리로 올려 같은 인스턴스로 유지하거나, 스위치로 바꾼 경우에만 새 보기가 그려진 뒤 선택 칸 숨은 입력에 focus({ preventScroll: true }) 를 돌려준다(포인터로 바꾼 경우 링 안 보임 · 0-5a). 확인: 360 · 1024 에서 Tab → 스위치 → → / ← 키로 두 칸을 오가도 포커스가 칸에 남는지 · 줄인 움직임에서도 같은지 · 머리 줄 수치 그대로(measure history.memos · history.default) | prototype-builder | usability:예측가능성 · law:제이콥의 법칙 · usability:반응성 |
