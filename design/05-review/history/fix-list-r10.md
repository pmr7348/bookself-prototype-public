# fix-list · 라운드 10 (flow test 검수 사이클 2/3 · 최대 3라운드 — 9 · 10 · 11)

> 근거: design/05-review/flow-test/README.md 「라운드 10 결과」 (실제 조작 재검수) · review.json round 10. 앞 라운드 fix-list 는 history/fix-list-r9.md (지난 24건 모두 해결 확인).
> 영향 큰 것 3개만. 남은 open 지적(Minor 4 — rv-44 · rv-71 · rv-72 · rv-74)은 review.json 에 두고 다음 라운드로 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-69 (ft-25) | register.permission-denied.queue-added-toast | Major | 카메라 권한 없음 화면에도 대기가 1권 이상이면 「카메라 다시 쓰기」 아래에 등록 기본 화면과 같은 「등록 대기 N권」 버튼(`queue-entry`)을 둔다 — 토스트가 사라진 뒤에도 담긴 책을 열 수 있게 | prototype-builder | usability:행동유도성 · usability:기억성 · law:자이가르닉 효과 · prd |
| 2 | rv-73 (ft-29) | register.bulk-done.bulk-undone-toast | Minor | 하단 고정 막대가 있는 화면(일괄 선택 · 로그인 버튼 영역)에서 토스트를 막대 위로 올린다 — 주 버튼 52 중 40 을 덮는 겹침 제거 (측정 ft-29--…--audit.json) | prototype-builder | ui-detail:F · law:피츠의 법칙 · usability:반응성 |
| 3 | rv-70 (ft-26) | register.queue | Minor | 등록 대기 머리에 뒤로 ‹(스캐너로) · 대기 열기를 history 항목으로 쌓아 기기 뒤로 = 스캐너 | prototype-builder | usability:행동유도성 · law:제이콥의 법칙 · llm-inferred |
