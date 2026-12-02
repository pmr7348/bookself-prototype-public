해결됨 — 라운드 66 PASS

# fix-list · 라운드 65 (히스토리 머리 줄 C안 · 최대 3라운드 — 수정 2/3)

> 앞 fix-list(라운드 64 · 수정 1/3)는 design/05-review/history/fix-list-r64.md 에 있다.
> 판정 근거 · 측정 경로 전문은 review.json 의 rv-202 에 있다. 남은 open 지적(rv-188 · rv-189 · rv-192 · rv-201 · 모두 Minor · 이번 범위 밖)은 review.json 에만 둔다.
> 라운드 73 의 「한 번 바꾸기」 포커스 복원 · 링 · 미끄러짐 한 번 · 줄인 움직임 즉시는 맞다 — 그대로 둔다. 머리 줄 수치도 고칠 것이 없다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-202 | history.memos (「등록 기록」 ↔ 「메모」 · 4크기 · 빠른 왕복) | Major | 바꾼 뒤 약 220ms 안에 다시 바꾸면 changeView 의 보기 교체 예약(setTimeout d4 + 20)이 지워지지 않아, 스위치는 「등록 기록」인데 메모 목록이 약 100ms 보였다가 바뀌고 포커스가 body 로 빠진다(방향키 누르고 있기 · 마우스 두 번 클릭 모두 재현). 예약을 ref 로 들고 다시 바꾸면 clearTimeout 뒤 새로 예약 · 새 값이 지금 그려진 보기(shown)와 같으면 예약만 지우고 swapOut 해제 · refocus 는 예약마다 덮어쓰지 말고 모으거나 교체 직후 포커스가 body/사라진 스위치인지로 판단 · 화면을 떠나면 예약 지우기. 확인: 360 · 1024 에서 → 뒤 80ms 에 ← · 방향키 40ms 간격 6번 · 마우스 100ms 간격 두 번 — 마지막 activeElement = 선택 칸 입력 · 매 표본에서 스위치 선택 = 그려진 보기 · 한 번 바꾸기 결과는 그대로(증거 design/04-build/evidence/r65-switch--history--default--audit.json · r65-switch-rapid--history--default--audit.json) | prototype-builder | usability:예측가능성 · law:제이콥의 법칙 · usability:반응성 |
