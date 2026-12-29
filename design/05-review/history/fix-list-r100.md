# fix-list · 라운드 100 (record-names-r1 재검수 · 이 기능의 fix 라운드 2/3)

> 앞 fix-list(라운드 99)는 design/05-review/history/fix-list-r99.md 에 있다. 판정 전체: design/05-review/review.json (round 100 · FAIL).
> rv-274 · rv-275 · rv-276 은 해결. 미해결 Critical 0 · Major 1 · Minor 3. 막는 것은 rv-277 하나다(전부터 있던 결함 · 이름 변경과 무관). 남은 Minor rv-273 은 review.json 에 open 으로 두고 넘긴다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-277 | memo-edit.quote-quick-from-photo.memo-quote-kept-toast-quick | Major | 토스트에 「{title}」이 그대로 나온다. src/screens/_shared/memo/QuickQuote.tsx 88행 문구 호출에 책 제목 값을 넘긴다 · 긴 제목의 줄 수도 네 크기로 확인 | prototype-builder | usability:정확성 · pyramid-2 · writing:원칙1 · prd |
| 2 | rv-279 | settings.default.withdraw-dialog | Minor | 768 · 1024 설명 둘째 줄에 「없어요」만 남는다. 확인 창 설명에 text-wrap: balance 를 쓸지 정한다(문구는 그대로) | rules-builder | ui-detail:G |
| 3 | rv-278 | quote-pick.header-collapsed | Minor | 1 을 고친 뒤 새 캡처에서 quote-pick--header-collapsed@tablet-landscape.png 가 불러오는 중이 아닌지 확인한다 | prototype-builder | llm-inferred |
