# fix-list · 라운드 9 (flow test 새 검수 사이클 1/3 · 최대 3라운드 — 9 · 10 · 11)

> 근거: design/05-review/flow-test/ (실제 조작 흐름 시험) · review.json round 9. 앞 사이클 fix-list 는 history/fix-list-r8.md.
> 영향 큰 것 3개만. 남은 open 지적(Major 13 · Minor 8 + 앞 라운드 rv-44 Minor)은 review.json 에 두고 다음 라운드로 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-45 (ft-01) | books.default.book-manage-sheet | Critical | 「안 읽고 반납」을 누르면 지워진 책을 편집하는 시트를 남기지 않는다 — 확인 다이얼로그(삭제와 같은 틀) 또는 즉시 시트 닫기 + 되돌리기 토스트. patch 실패(404)는 잡아서 오류 토스트. 같은 김에 rv-53(ft-09 · 칩 하나에 삭제가 묶임)도 이 결정으로 함께 풀린다 | prototype-builder (문구는 ux-writer) | pyramid-1 · usability:정확성 · usability:오류감지성 · usability:오류회복성 · prd |
| 2 | rv-52 (ft-08) | books.default.return-toast | Major | 「읽고 반납」을 누르면 칩을 선택된 채 두고 그 자리에 「반납하면 내 책 · 없지만 읽음으로 남아요」 안내 — 전이는 창을 닫을 때(PRD 4장). 닫은 뒤 토스트에 「내 책에서 보기」 행동. 타일 교체 전환(rv-68 · ft-24)도 함께 | prototype-builder · ux-writer | usability:변화제시성 · law:멘탈 모델 · usability:예측가능성 · prd |
| 3 | rv-55 (ft-11) | books.default | Major | 빌린 책 · 읽는 책 탭에서 칩 줄이 사라지는 문제 — 규칙(빌린 책 = 대여중만)은 두고 빌린 책 탭에 「반납한 책은 내 책 · 없지만 읽음에 있어요」 길을 둔다. 탭 사이 막대 높이 · 전환을 design-rules 에 먼저 정한다 | rules-builder (규칙) → prototype-builder (적용) | usability:일반화 가능성 · usability:학습성 · usability:기억성 · law:멘탈 모델 · prd |
