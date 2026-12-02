해결됨 — 라운드 57 PASS (rv-191 resolved · 화면 변경 없음 · 미해결 Minor rv-188 ~ rv-190 · rv-192 는 review.json 에만)
해결됨 — 라운드 56 PASS (메모 챕터 · 입력 화면 다듬기 · 새 Minor 2건 rv-191 · rv-192 와 이어받은 Minor rv-188 ~ rv-190 은 review.json 에만)
해결됨 — 라운드 55 PASS (배포 직전 확인 · 새 지적 없음 · 미해결 Minor rv-188 ~ rv-190 은 review.json 에만)
해결됨 — 라운드 54 PASS (rv-184 ~ rv-187 모두 resolved · 수정 라운드 3/3 끝 · 새 Minor 3건 rv-188 ~ rv-190 은 review.json 에만)
해결됨 — 라운드 53 PASS (rv-180 ~ rv-183 모두 resolved · 새 Minor 4건 rv-184 ~ rv-187 은 review.json 에만)
해결됨 — 라운드 52 PASS (rv-166 ~ rv-179 모두 resolved · 새 Minor 4건 rv-180 ~ rv-183 은 review.json 에만)

# fix-list · 라운드 51 (메모 · 로드맵 2-2a · 최대 3라운드 — 수정 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-167 | memo-list.default.memo-sort-sheet | Major | 정렬 시트를 열면 위쪽 바(뒤로 · 책 제목)만 어둡게 덮이지 않는다(바 픽셀 rgb(255, 255, 255) · 목록 rgb(139, 139, 139) — evidence/rv-167--memo-list--default--memo-sort-sheet@mobile--audit.json). 시트 바탕이 바까지 덮이게 쌓임 순서를 고친다(MemoScreenBar z-index 확인). 같이: 시트 끝 항목이 화면 아래 끝에 붙은 여백 0 · 끝 구분선(rv-168). 네 크기 캡처 + measure after 증거 | prototype-builder | ui-detail:L · usability:일반화 가능성 · prd |
| 2 | rv-171 | memo-edit.default | Major | 「문장 준비 중」 항목이 접근성 트리에서 선택 안 된 라디오(radio "문장, 준비 중")로 읽혀 계약(pc-122 · 역할 버튼 · 「메모」만 선택)과 다르다. design-rules 10절 52번 (b) 대체안(Chip 둘 + 안내 창, 또는 「문장」만 role=button 요소)을 정해 1-15 E 를 고친 뒤 prototype-builder 가 /build · 스크린리더 1회 확인 | rules-builder | prd · usability:예측가능성 · law:멘탈 모델 |
| 3 | rv-166 | memo-edit.draft-loaded | Minor | 「쓰던 메모를 불러왔어요」 줄에서 글(14px · 가운데 84)과 「지우기」(16px · 상자 48 · 가운데 98)가 한 줄에 서지 않는다(evidence/rv-166--memo-edit--draft-loaded@mobile-min--audit.json). 눌림 영역 48 은 ::after 로 두고 보이는 링크를 글과 세로 가운데 · 같은 글자 크기로. 줄 모서리 반경은 규칙 확인(충돌 · 저장 실패 줄 같은 틀) | prototype-builder | ui-detail:D · ui-detail:A |

- 남은 open 지적(review.json 에만 · 다음 라운드로): rv-168(Minor · 시트 아래 여백 — 1번과 같이 고치면 좋다) · rv-170(Minor · 삭제 확인 메모 줄 가운데 정렬 · prototype-builder) · rv-172(Minor · 메모 줄 위 「쓰던 글」 Badge 면 대비 1:1 · prototype-builder) · rv-173(Minor · 모의 메모 시각 탓에 저장한 카드가 둘째 · prototype-builder) · rv-174(Minor · 결정 거리 ① 「지울 값 없음」 토스트 ↔ 창의 형식 표시 · rules-builder) · rv-175(Minor · 연필 표시가 고치기로 읽힘 · rules-builder) · rv-176(Minor · 결정 거리 ② 메모 줄 button 수용 · 규칙 문장 맞추기 · rules-builder) · rv-177 · rv-178(Minor · 문구 · ux-writer) · rv-179(Minor · 저장 실패 줄 빨강 ↔ quality-bar 1장 · rules-builder).
- rules-builder 몫(rv-171 · rv-174 · rv-176 · rv-179 · rv-175)은 한 번에 모아 규칙을 고치면 재승인(G3)도 한 번이면 된다.
- 키보드가 올라온 입력 화면 · 한글 IME · 모바일에서 Ctrl + Enter 힌트 숨김은 캡처로 판정하지 못했다 — 실기기 확인 필요(지적 아님 · review.json notes).

---

해결됨 — 라운드 50 PASS
해결됨 — 라운드 49 PASS
해결됨 — 라운드 48 PASS
해결됨 — 라운드 47 PASS
해결됨 — 라운드 45 PASS

# fix-list · 라운드 44 (한 줄 평 · 로드맵 2-1 · 최대 3라운드 — 수정 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-156 | register.already-registered.book-manage-sheet-one-liner | Major | 스캔 · ISBN 「이미 서재에 있어요」 경로에서 내 한 줄 평 글이 첫 화면에 보이게 규칙을 정한다 — 지금은 네 크기 모두 창의 한 줄 평 블록(y 790.8 · 802.4 · 776.8)이 「완료」 아래로 숨고 등록 카드에는 표시 아이콘만 있다. 가장 작은 변경: 등록 카드에 검색 카드와 같은 한 줄 평 줄(1-13 D · 두 줄까지). 규칙을 정한 뒤 prototype-builder 가 /build | rules-builder | prd · law:도허티 임계 · usability:가시성 |
| 2 | rv-157 | search.results-one-liner | Minor | 50자 모의 글 「…두고두고 보고 싶」이 낱말 중간에서 끝나 375 · 768 · 1024 에서 말줄임이 빠진 잘림처럼 보인다 — 자연스럽게 끝나는 50자 문장으로 바꾼다(src/mocks/data/db.ts ONE_LINERS · design/04-build/routes.json one-liner-full 입력값 같이) | prototype-builder | ui-detail:G · law:심미적 사용성 효과 |
| 3 | rv-158 | search.results-one-liner | Minor | 창에서 한 줄 평을 고쳐 닫아 행 높이가 바뀔 때 뒤 카드 FLIP(--seed-duration-d5 · --seed-timing-function-easing · transform 만 · 움직임 줄이기에서 끔)을 붙인다(1-13 D 모션) | prototype-builder | usability:변화제시성 · law:도허티 임계 |

- 남은 open 지적(review.json 에만): rv-155(Minor · 768 · 1024 2열 격자 같은 줄 표지 윗선 어긋남 · rules-builder — rv-156 규칙을 정할 때 함께 보면 좋다) · rv-151 · rv-152 · rv-153(라운드 43 이월 Minor · rules-builder 문서 정리).
- 실제 키보드(visualViewport · iOS offsetTop) · 한글 IME 동작은 캡처로 판정하지 못했다 — G5 전에 실기 확인 한 번을 권한다(지적 아님 · review.json notes).
