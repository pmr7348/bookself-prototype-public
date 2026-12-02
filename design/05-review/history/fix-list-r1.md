# fix-list · 라운드 1 (최대 3라운드)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-01 | books.default.unread-return-toast (+ register.bulk-select.undo-toast · search.results.register-toast · settings.default.action-error-toast) | Major | 스낵바 행동 글자(되돌리기 · 목록에서 보기 · 다시 시도) 대비 1.79:1 → 4.5:1 이상 토큰으로 매핑 · 행동 버튼 터치 영역 44 이상 | rules-builder (매핑) → prototype-builder (적용) | usability:오류회복성 · ui-detail:L · prd |
| 2 | rv-08 | books.default.return-toast (+ books.default.unread-return-toast) | Major | 반납 직후 빌린 책 탭에서 카드가 빠지고 목록 제목 권수가 갱신되게 (토스트 · 머리 권수 · 목록이 서로 맞게) · 되돌리기 시 복원 | prototype-builder | ui-detail:I · usability:정확성 · usability:변화제시성 · prd |
| 3 | rv-02 | books.default.delete-confirm (+ search.results.book-manage-sheet · register.bulk-select.bulk-status-sheet@tablet) | Major | 겹침 화면 딤이 아래 모든 층(시트 · 고정 검색창 · 하단 고정 막대)을 덮도록 쌓임 순서 정리 | prototype-builder | usability:오류회복성 · law:공통 영역의 법칙 · ui-detail:H |
