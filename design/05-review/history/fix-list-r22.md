# fix-list · 라운드 22 (최대 3라운드 — 탈퇴 · 스캐너 Minor 반영 수정 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-101 | settings.default.withdraw-dialog | Major | 회원탈퇴 확인 버튼이 요청 중에도 눌린다 — SEED ActionButton 의 `loading` 은 비활성이 아니다(data-loading 만 붙음). `disabled={leaving}` 을 되살려 `loading` 과 함께 두거나 onClick 첫 줄에서 leaving 이면 돌아간다. 실제 모드에서 두 번째 delete-account 가 실패하면 계정이 지워졌는데 「서재 기록은 그대로 있으니」 오류 토스트가 뜬다 | prototype-builder | pyramid-2 · usability:사전방지성 · usability:정확성 |
| 2 | rv-96 | settings.default.withdraw-dialog | Minor | 같은 버튼의 진행 표시 — `loading` 만으로는 스피너가 안 나온다. 버튼 글자를 SEED `LoadingIndicator`(indicator 에 ProgressCircle)로 감싸 버튼 안 진행 표시 · 같은 크기 유지 | prototype-builder | usability:반응성 · law:도허티 임계 |

- 해결: rv-97 · rv-98(오버레이 캡처 제외 + flows.md 3a 수동 확인 — 처리 적절) · rv-99 · rv-100.
- 별개: check-coverage 가 G3 승인 뒤 content.json 키 추가 2개로 FAIL — 다시 /approve G3 (코디네이터).
