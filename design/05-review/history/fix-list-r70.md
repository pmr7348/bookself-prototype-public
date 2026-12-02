해결됨 — 라운드 70 PASS
해결됨 — 라운드 69 PASS
해결됨 — 라운드 68 PASS

# fix-list · 라운드 67 (2단계 시각 디테일 수정 라운드 1 재검수 · 최대 3라운드 — 수정 1/3)

> 앞 fix-list(라운드 65 · 66 PASS 표시)는 design/05-review/history/fix-list-r66.md 에 있다. 판정 전체: design/05-review/review.json (round 67).

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-203 | register.default (register.loading · 그 위 토스트 겹침 포함) | Major | 모바일 360 · 375 카메라 미리보기가 오른쪽으로 16 밀려 화면 밖으로 잘린다(미리보기 상자 좌표 (16, 0) · 폭 = 화면 폭 · 아래 「ISBN 직접 입력」과 양 끝 어긋남 — 라운드 66 은 전폭). 600 미만은 라운드 66 모습(화면 전폭 · 바 y 0 · 아래 모서리 r4)으로 되돌리고, 열 안 가운데(최대 592)는 상자가 내용 폭 안에 들어가는 폭에서만 쓰이게 `.reg__camera` 식을 고친다(margin auto 가 넘치는 폭에서 0 으로 풀리는 꼴 금지). 600~623 기준이 필요하면 rules-builder 가 0-6d 카메라 줄에 한 줄을 더한 뒤 반영. 360 · 375 measure(미리보기 x 0 · 폭 = 화면 폭) + 600 · 623 · 640 · 767 에서 [왼쪽, 오른쪽] 대칭 · 가로 넘침 0. 측정: design/04-build/evidence/rv-203--register--default@mobile--audit.json · rv-203--register--default@mobile-min--audit.json · rv-203--register--loading@mobile--audit.json | prototype-builder (600~623 기준은 rules-builder 한 줄) | ui-detail:D · ui-detail:M · prd · usability:일관성 · law:심미적 사용성 효과 |
| 2 | rv-204 | books.default | Minor | 책 화면 머리 「내 서재 N권」 숫자(BookListHeader · shelf-count)에 formatNumber — 카운트 모션 중간값 포함. 지금 1,234권 데이터에서 「1234」(같은 화면 아래 줄 · 마이는 쉼표). 360 머리 줄 줄이기 단계가 그대로인지 1,234 · 12,345 데이터로 확인. 참고: design/05-review/history/r67-data/books-head-1234@360.png | prototype-builder | ui-detail:I · prd · usability:일관성 |
| 3 | rv-189 | books.default.book-manage-sheet-memo-row-draft-mark | Minor | 규칙 0-6g 「선택 행의 표지 없는 자리 = --seed-color-bg-layer-default + 표지 공통 안쪽 1px 선」을 BookCard 선택 행(768 · 1024)에도 적용 — 지금은 등록 일괄 선택 행에만 들어가, 책 목록 선택 행은 면 ↔ 행 면 rgb(243, 244, 245) 1:1. 768 · 1024 measure(픽셀 면↔바탕 대비 > 1). 측정: design/04-build/evidence/rv67-rv189--books--default--book-manage-sheet-memo-row-draft-mark@tablet--audit.json | prototype-builder | ui-detail:D · usability:일관성 · prd |

- 남은 open 지적(review.json 에만): rv-205 Minor(마이 요약 칸 글자 150% 라벨 넘침 · rules-builder 기준 먼저) · rv-201 Minor(메모 쓰기 챕터 칩 줄 끝 · 메모 머리 줄 바탕 전폭) · rv-192 Minor(패널 안 메모 입력 겹침 화면 · structure-builder).
