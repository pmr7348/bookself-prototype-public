# fix-list · 라운드 103 (record-names-r2 · 이 기능의 fix 라운드 2/3)

> 앞 fix-list(라운드 100)는 design/05-review/history/fix-list-r100.md 에 있다. 판정 전체: design/05-review/review.json (round 103 · FAIL).

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-289 | history.memos.book-manage-from-memo-list (360 · 375) | Major | 기록 목록의 책 제목 「›」를 누르면 책 관리 창이 목록 뒤에 열려 보이지 않는다. 창이 목록 위에 뜨게 겹침 순서를 맞춘다. memos · memos-long · 기록 찾기 결과에서 열기 → 닫기 → 같은 자리로 돌아오기를 확인한다 | prototype-builder | pyramid-1 · usability:피드백 · prd |
| 2 | rv-286 | legal.default.privacy-tab · legal.privacy-anchor (360 · 768 · 1024) | Minor | 처리방침 4항 「한 줄 평 · 문장 · 메모」의 가운뎃점 양옆을 U+00A0 로 묶는다. 네 크기에서 줄머리 · 줄 끝 「·」를 확인한다 | ux-writer | ui-detail:G |
| 3 | rv-288 | books.default.moved-out-toast | Minor | 쓰지 않는 키 moved-out-toast-erased 를 지우고, design-rules 1-6 의 재는 대상에서도 뺀다(rules-builder) | ux-writer | ui-detail:G · usability:일관성 |

남은 지적: rv-287(Minor · 360 첫 등록 성공 캡처가 스캔 화면으로 찍힘) — 다음 캡처에서 그 장을 열어 확인한다.
