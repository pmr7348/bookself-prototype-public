# fix-list · 라운드 99 (record-names-r1 첫 검수 · 이 기능의 fix 라운드 1/3)

> 앞 fix-list(라운드 93 · 94 PASS 기록)는 design/05-review/history/fix-list-r98.md 에 있다. 판정 전체: design/05-review/review.json (round 99 · FAIL).
> 미해결 Critical 0 · Major 1 · Minor 3. 막는 것은 rv-274 하나다. 남은 Minor rv-273(search 첫 안내 글 바뀜)은 review.json 에 open 으로 두고 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-274 | memo-edit.quote-empty | Major | 저장 이유 줄 save-reason-thought-only 의 [메모]를 구분 이름과 같은 [내 메모]로 바꾼다 — 「내 생각만 남기려면 [내 메모]를 눌러 주세요」 | ux-writer | writing:원칙6 · usability:일관성 · usability:회복 · prd |
| 2 | rv-276 | history.memos-filter-quote | Minor | 빈 패널 제목 · 설명의 「메모」를 묶어 부르는 말 「기록」으로 바꾼다(panel-idle-title · panel-idle-description). 묶음 낭독 · 더 불러오기 문구도 함께 본다 | ux-writer | writing:원칙6 · usability:일관성 |
| 3 | rv-275 | history.memos-one | Minor | 1 · 2 를 고친 뒤 새 캡처에서 history--memos-one@mobile-min.png 가 흰 화면이 아닌지 확인한다 | prototype-builder | llm-inferred |
