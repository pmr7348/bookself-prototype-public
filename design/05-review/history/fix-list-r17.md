# fix-list · 라운드 17 (최대 3라운드 — 연도별 책장 변경 수정 2/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-91 | history.default | Major | 다른 해 줄이 최근 해 날짜 목록 전부 뒤로 밀린다(기본 데이터도 2024 줄 y957 > 탭바 736 · 30권이면 화면 약 3.4장 · 120권이면 약 10.5장 아래). 처음 펼친 해의 날짜 목록을 앞 몇 묶음(예 5)까지만 + 「이 해 날짜 n개 더 보기」 한 줄(새 문구 키 · ux-writer), 또는 펼친 해 머리를 목록 위에 붙여 어디서든 접기 — 하나로 정하고 둘째 해 줄 위치를 측정으로 남긴다 | rules-builder → ux-writer · prototype-builder | usability:단축성 · ui-detail:C · law:밀러의 법칙 |
| 2 | rv-84 | history.default | Major | 북엔드 색(bg-neutral-weak-pressed · 바탕 대비 1.15:1)이 거의 안 보여 끝맺음이 안 된다 — 바탕 대비 3:1 이상 SEED 중립 톤 · 세로 판을 짧은 책등 가까이로. 북엔드 조건을 규칙대로 「자리 x4 가 있으면」(얇은 폭 · k>1 줄 포함) | rules-builder → prototype-builder | ui-detail:M · law:심미적 사용성 효과 · prd |
| 3 | rv-92 | history.default | Minor | 접힌 해를 처음 펼칠 때 낙하 · 카운트업 대신 페이드(dev StrictMode 가 setAnims 업데이트 함수를 두 번 불러 dropped 기록 부작용이 두 번째 결과를 fade 로 바꿈) — dropped 기록을 업데이트 함수 밖으로 | prototype-builder | law:피크엔드 법칙 · usability:변화제시성 |

- 남은 open: rv-93(Minor · 로딩에 제목 · 해석 카드 자리표시 없음 · prototype-builder) — review.json 에 두고 다음 라운드로.
- 해결: rv-82 · rv-83 · rv-85 · rv-86 · rv-87 · rv-88 · rv-89 · rv-90.
