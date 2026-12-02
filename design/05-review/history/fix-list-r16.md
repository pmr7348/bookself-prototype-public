# fix-list · 라운드 16 (최대 3라운드 — 연도별 책장 변경 수정 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-82 | history.default | Major | 선반 줄 115 → 약 72 (머리 줄을 선반 왼쪽 열로 · 책등 칸 x16 → x12) — mobile 첫 화면에 선반 3줄 + 첫 연도 행 머리가 탭바 위에. 같은 원인인 rv-86(연도 많음: 최근 5년 + 「이전 연도 n개 더 보기」 · 화면 밖 선반 모션은 보일 때)도 이 규칙 수정에서 함께 정한다 | rules-builder → prototype-builder | ui-detail:C · usability:단축성 · prd |
| 2 | rv-85 | history.default | Major | 많은 권수 비교 역전(300권 해 책등 26 < 40권 해 29) — 넘치면 모든 선반 같은 축척 「책등 1개 = k권」 + 범례 한 줄(새 문구 키 · ux-writer) · 「+N」 묶음표 폐기 | rules-builder → ux-writer · prototype-builder | ui-detail:J · usability:정확성 · ui-detail:H |
| 3 | rv-83 | history.default | Major | 최근 해가 아닌 판을 연한 중립으로 내려 「진한 판 = 최근 해 하나」(판 대비 7.43 vs 6.62 로 지금은 무게 같음) | rules-builder → prototype-builder | law:폰 레스토르프 효과 · ui-detail:A |

- 남은 open: rv-84(Major · 빈 선반 끝맺음 북엔드 · 선반 폭 상한) · rv-86(Major · 1번과 함께) · rv-87 · rv-88 · rv-89 · rv-90(Minor) — review.json 에 두고 다음 라운드로.
