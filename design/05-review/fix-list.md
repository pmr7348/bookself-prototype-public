해결됨 — 라운드 94 PASS (rv-256 · rv-259 · rv-258 해결 · 남은 Minor rv-257 · rv-260 · rv-261 은 review.json 에 open)

# fix-list · 라운드 93 (quote-r4 첫 검수 · 브랜치 quote-r4 · 이 기능의 fix 라운드 1/3)

> 앞 fix-list(라운드 88 · 89~92 PASS 기록)는 design/05-review/history/fix-list-r92.md 에 있다. 판정 전체: design/05-review/review.json (round 93 · FAIL).
> 미해결 Critical 0 · Major 1 · Minor 3. 아래 3개를 고치고 새 캡처로 재검수한다. 남은 Minor rv-257(외부 전송 줄 측정 대상 · 링크 앞 간격 · rules-builder)은 review.json 에 open 으로 두고 다음 라운드로 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-256 | quote-capture.first-use (books 패널 · history 패널 · 빠른 입구 · 모바일 찍기 화면) | Major | design-rules 0-15a 「자세히 왕복 복원」 구현 — 「자세히」를 누를 때 지금 방문 기록 항목에 복원 정보(출발 화면 · 책 · 패널 · 메모 보기 · 찍기 창 · 첫 사용 · 스크롤)를 남기고, 뒤로 오면 출발 화면 → 패널(쓰던 글은 보관 칸에서) → 찍기 창(열림 모션 없이) → 포커스 「자세히」 순으로 되살린다. 패널을 못 되살리면 출발 화면만. 4갈래 이동 시험 결과를 build-log 에 남긴다. 범위를 미루려면 사용자 · rules-builder 가 0-15a 를 고쳐 재승인해야 한다 | prototype-builder | usability:오류회복성 · usability:기억성 · usability:연결성 · law:손실 회피 · prd |
| 2 | rv-259 | books.reading-now.quote-quick-capture-window | Minor | 빠른 입구로 연 찍기 창 뒤에 빠른 담기 입력 창과 그 자체 어둡게 층이 함께 깔려 다른 세 입구보다 배경이 어둡고, 닫으면 입력으로 돌아갈 것처럼 보인다. startPhoto 로 열 때는 「넣기」 전까지 입력 창을 그리지 않거나 보이지 않게 두고 공유 어둡게 층 하나만 보이게 한다. 768 · 1024 캡처 · measure(창 뒤 같은 점의 화면 픽셀이 history 패널 경로와 같음)로 확인 | prototype-builder | usability:예측가능성 · law:멘탈 모델 · usability:일반화 가능성 |
| 3 | rv-258 | legal.privacy-anchor | Minor | 처리방침 5항 제목에 프로그램으로 준 초점의 고리가 보인다(legal.css .legal__heading:focus-visible). 0-15c 대로 항 제목에는 고리를 그리지 않는다. 4크기 캡처에서 고리가 없는지 확인 | prototype-builder | ui-detail:H · usability:예측가능성 |
