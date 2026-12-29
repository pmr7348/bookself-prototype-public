# 회고 기록

## 에이전트 실행 기록
| 에이전트 | 명령 · 모드 | 배정 | 끝 | 걸린 시간(분) | 결과 |
|---|---|---|---|---|---|
| reference-collector | /collect (인자 없음 · 출처 capture) | 직접 호출 — 세션 기록으로 채움 | 직접 호출 — 세션 기록으로 채움 | - | 입력(links.md · inbox) 없음으로 멈춤 · 파일 변경 없음 |
| reference-collector | /collect (인자 없음 · 출처 uibowl+capture) | 직접 호출 — 세션 기록으로 채움 | 직접 호출 — 세션 기록으로 채움 | - | 앱 후보 보고로 멈춤 |
| reference-collector | /collect 앱 확정: riida, milli, aladin, sseum, coway-iocare, teumteumit, domino | 2026-11-08T23:36:48+09:00 | 2026-11-08T23:38:14+09:00 | 1 | 19장 수집 · check-research WAIT 3/6 (분석 대기) |
| reference-collector | /collect 앱 확정: riida (메인/책장 추가) | 2026-11-08T23:38:50+09:00 | 2026-11-08T23:39:21+09:00 | 1 | 3장 추가 (총 22장) · check-research WAIT 3/6 (분석 대기) |

| research-analyst | /analyze | 직접 호출 — 세션 기록으로 채움 | 직접 호출 — 세션 기록으로 채움 | - | competitors.md 저장 · analysis.md 는 Write 차단("Subagents should return findings as text") → 코디네이터가 에이전트 보고 본문을 그대로 옮겨 저장(사용자 승인) · check-research 6/6 PASS |
| structure-builder | /structure | 2026-11-08T23:49:48+09:00 | 2026-11-08T23:51:46+09:00 | 2 | screens.json(화면 10 · 필수 상태 38 · 제외 15) · flows.md · check-contract WAIT 7/9 (ux-precheck 대기) · 보고 속 겹침 화면 수(17·14)는 실제 13(sheet 9 · dialog 2 · toast 2)과 다름 |
| ux-auditor | /audit precheck | 2026-11-08T23:51:56+09:00 | 2026-11-08T23:54:33+09:00 | 3 | check-audit-output PASS 4/4 · 검수 판정 PASS (미해결 Critical 0 · Major 7 · Minor 4) · check-contract 9/9 PASS |
| structure-builder | /structure (precheck 회차 1 지적 11건 반영) | 2026-11-08T23:55:51+09:00 | 2026-11-08T23:57:24+09:00 | 2 | 상태 3 · 겹침 화면 6 추가(실제 합계 19: sheet 9 · toast 7 · dialog 2 · popover 1) · check-contract 9/9 PASS |
| ux-auditor | /audit precheck (회차 2) | 2026-11-08T23:57:35+09:00 | 2026-11-08T23:59:02+09:00 | 1 | check-audit-output PASS 4/4 · 검수 판정 PASS (회차 1 지적 11건 resolved · 새 Minor 3 open) · check-contract 9/9 PASS |
| structure-builder | /structure (precheck 회차 2 Minor 3건 반영) | 2026-11-09T00:00:21+09:00 | 2026-11-09T00:01:24+09:00 | 1 | screens.json version 2 · 겹침 화면 2 추가 · check-contract 9/9 PASS |
| ux-auditor | /audit precheck (회차 3) | 2026-11-09T00:01:24+09:00 | 2026-11-09T00:02:48+09:00 | 1 | check-audit-output PASS 4/4 · 검수 판정 PASS (회차 2 지적 3건 resolved · 새 Minor 2 open: pc-15 캡처 열기 단계 중복 · pc-16 flows 표 칸) · check-contract 9/9 PASS |
| structure-builder | /structure (precheck 회차 3 Minor 2건 반영) | 2026-11-09T00:03:37+09:00 | 2026-11-09T00:04:09+09:00 | 1 | search.results-first-register 상태 추가 · flows F5 2a 탭별 분리 · version 3 · check-contract 9/9 PASS |
| ux-auditor | /audit precheck (회차 4) | 2026-11-09T00:04:09+09:00 | 2026-11-09T00:05:19+09:00 | 1 | check-audit-output PASS 4/4 · 검수 판정 PASS (pc-15 · pc-16 resolved · 새 Minor 2 open: pc-17 주 행동이 겹침 화면 안에만 · pc-18 flows F1 3단계 분리) · check-contract 9/9 PASS |
| rules-builder | /rules (1차) | 직접 호출 — 세션 기록으로 채움 | 직접 호출 — 세션 기록으로 채움 | - | check-rules --draft PASS 12/12 · 시안 8장 · **사용자 검토에서 퀄리티 미달 반려** (자리 표지 · Pretendard 미적용 자간 · A 표지 과대 · 태블릿 빈 공간 · B 원색 막대 그림 · 캡처 탭바 위치) |
| rules-builder | /rules (수정 — 피그마 시안 입력 · 가짜 목 데이터 · 문제 6건) | 2026-11-09T00:30:49+09:00 | 2026-11-09T00:40:10+09:00 | 9 | 시안 8장 재작성 · 6건 해결 보고 · 코디네이터 캡처 확인: 대폭 개선 · 남은 의심점(A 하단 아이콘 라벨 없음 · B 「5권」 중복 · A 1024 카드 빈 공간) |
| ux-auditor | /audit preview (회차 1) | 2026-11-09T00:40:34+09:00 | 2026-11-09T00:45:05+09:00 | 5 | check-audit-output PASS 5/5 · 검수 판정 FAIL (Critical 0 · Major 9 · Minor 10) · 고정 점검 qb-06 · qb-02 보임 / qb-01 · qb-03 · as-01 · mo-01 일부 |
| rules-builder | /rules (수정 라운드 2 — preview 회차 1 지적 + 사용자 결정 3건) | 2026-11-09T00:47:08+09:00 | 2026-11-09T00:57:07+09:00 | 10 | 시안 8장 재캡처(해시 sha256:1e6b069d…) · 목록 평가 표시 · 내비 라벨 · 상태 필터 · 스크롤 숨김 · check-rules --draft 12/12 PASS · 에이전트가 node 프로세스 일괄 종료 시도 → 권한 분류기 차단 |
| ux-auditor | /audit preview (회차 2) | 2026-11-09T00:57:22+09:00 | 2026-11-09T01:01:01+09:00 | 4 | check-audit-output PASS 5/5 · 검수 판정 PASS (회차 1 지적 17/19 해결 · 미해결 Minor 7 · Critical/Major 0) · 고정 점검 qb-06 · qb-02 · qb-03 · mo-01 보임 / qb-01(A) · as-01 일부 |
| reference-collector | /collect (추가 — atflee · rounz · posty · malhaeboca · aladin 리뷰) | 2026-11-09T01:10:54+09:00 | 2026-11-09T01:12:04+09:00 | 1 | 13장 추가(총 35장 · 11개 앱) · check-research 6/6 PASS |
| research-analyst | /analyze (추가분 023~035) | 2026-11-09T01:12:04+09:00 | 직접 기록 없음 — 2D 아이콘 제작 전 종료 | - | 관찰 35/35 · 패턴 +11(총 37) · check-research 6/6 PASS · 칩 묶음 "위쪽" 제안은 사용자 결정(하단)과 달라 /rules 에서 바로잡음 |
| rules-builder | /rules (A안 선택 + 보강 — 사용자 요구 4가지 · 새 아이콘) | 2026-11-09T01:17:46+09:00 | 2026-11-09T01:28:06+09:00 | 10 | A 시안 재캡처 · design-rules.md 등 A 기준 갱신(draft) · check-rules 14/15 (시안 검수 대기) |
| ux-auditor | /audit preview (회차 3 — A안 보강) | 2026-11-09T01:28:24+09:00 | 2026-11-09T01:33:16+09:00 | 5 | check-audit-output PASS 5/5 · 검수 판정 PASS (Critical/Major 0 · 미해결 Minor 7) · 사용자 요구 ①②③ 보임 · ④ 일부(pv-25 · pv-26) |
| rules-builder | /rules (마무리 손질 pv-25 ~ 27 · 열린 질문 6 · 7 닫기) | 2026-11-09T07:01:35+09:00 | 2026-11-09T07:03:38+09:00 | 2 | A 재캡처(해시 sha256:a7236a7f…) |
| ux-auditor | /audit preview (회차 4) | 2026-11-09T07:03:38+09:00 | 2026-11-09T07:07:47+09:00 | 4 | check-audit-output PASS 5/5 · 검수 판정 PASS (미해결 Minor 3: pv-16 · pv-28 · pv-29) · check-rules 15/15 PASS |
| ux-writer | /write-copy | 2026-11-09T07:03:38+09:00 (preview 검수와 병행) | 직접 기록 없음 | - | content.json 42/42칸 · 문구 262 · lint-copy 6/6 PASS · 검색 섹션 이름 「서재에 있는 책 / 서재에 없는 책」 — 사용자 확인 대기 |
| prototype-builder | /build | 2026-11-09T07:20:49+09:00 | 2026-11-09T09:39:35+09:00 (사용자 일시 중지 요청 시점에 기록 — 실제 종료는 더 이를 수 있음) | - | 화면 10 · 상태 42 · 캡처 252장 PASS · tsc · build 0 · lint-code-copy PASS · check-coverage PASS · **lint-tokens FAIL 6/7**(brand.css hex 10줄 — design/stack.json brandFile 등록 필요) |
| prototype-builder | /build (수정 라운드 2 · brand.css → --op- 변수) | 2026-11-09T22:10:33+09:00 | 2026-11-09T22:19:26+09:00 | 9 | check-phase G4 PASS — tsc · lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · 캡처 최신 sha256:1772b0e5… (배정 전 코디네이터가 사용자 결정으로 design/stack.json brandFile · projectVars 7개 등록) |
| ux-auditor | /audit final (라운드 1) | 2026-11-09T22:19:43+09:00 | 2026-11-09T22:31:42+09:00 | 12 | check-audit-output PASS 5/5 · 검수 판정 FAIL (review.json verdict FAIL · fix-list 라운드 1) |
| reference-collector | /collect 2차 (시각 품질 · 후보만) | 2026-11-09T22:32:59+09:00 | 2026-11-09T22:33:49+09:00 | 1 | 앱 후보 표 제시 · raw 변경 없음 · 사용자 확정 대기 (사용자 요청: 디자인 퀄리티 낮음 · 추가 수집 허용) |
| reference-collector | /collect 2차 (앱 확정 plang · semo · tossinvest · chaegeul + links.md 4사이트) | 2026-11-09T22:35:46+09:00 | 2026-11-09T22:38:22+09:00 | 3 | raw 036~052 17장 · 링크 캡처 성공 3 · 실패 5 · check-research 6/6 PASS |
| research-analyst | /analyze 2차 (시각 품질 패턴) | 2026-11-09T22:38:22+09:00 | 2026-11-09T22:44:44+09:00 | 6 | 관찰 52/52 · ux-15~19 · vis-09~13 · cmp-16~24 추가 · check-research 6/6 PASS |
| rules-builder | /rules 수정 라운드 (히스토리 재설계 1순위 · 전체 시각 품질 · rv-01 · 03 · 04 · 10 · 18) | 2026-11-09T22:44:57+09:00 | 2026-11-09T23:04:38+09:00 | 20 | design-rules draft · A안 결정 변경 6건(G3 재승인 대상) · 시안 16/16 재캡처 · check-rules --draft 12/12 PASS |
| ux-writer | /write-copy (수정 라운드 새 키) | 2026-11-09T23:04:52+09:00 | 2026-11-09T23:05:47+09:00 | 1 | 키 추가 22 · 기존 값 변경 0 · lint-copy 6/6 PASS |
| ux-auditor | /audit preview (회차 5 · G3 뒤 수정 라운드 1/3) | 2026-11-09T23:04:52+09:00 | 2026-11-09T23:10:50+09:00 | 6 | check-audit-output PASS 5/5 · 검수 판정 FAIL (미해결 Major 3 — pv-30 · 31 · 32 history) |
| rules-builder | /rules 시안 수정 (pv-29 · 30~37 · 3D 연도 요약 교체 · 모션 보강) | 2026-11-09T23:10:58+09:00 | 2026-11-09T23:24:34+09:00 | 14 | 시안 16장 재캡처 · check-rules --draft 12/12 PASS · 카탈로그 밖 결정 6건 사용자 확인 대상 |
| structure-builder | /structure 수정 (books 표지 격자 보기 grid 추가 · 사용자 요청) | 2026-11-09T23:33:18+09:00 | 2026-11-09T23:34:12+09:00 | 1 | check-contract 9/9 PASS · flows F5a 추가 · G2 재승인 대상 |
| ux-auditor | /audit precheck (회차 5 · 격자 보기 구조 변경) | 2026-11-09T23:34:12+09:00 | 2026-11-09T23:36:37+09:00 | 2 | check-audit-output PASS 4/4 · 검수 판정 PASS (미해결 Major 1 pc-20 · Minor 5) |
| structure-builder | /structure 수정 (pc-20 사용자 결정 · pc-18 · 19 · 21 · 22) | 2026-11-09T23:50:36+09:00 | 2026-11-09T23:51:57+09:00 | 1 | check-contract 9/9 PASS · books wish-tab-grid 추가 · pc-17 열어 둠 |
| ux-auditor | /audit precheck (회차 6) | 2026-11-09T23:51:57+09:00 | 2026-11-09T23:54:35+09:00 | 3 | check-audit-output PASS 4/4 · 검수 판정 PASS (미해결 Major 0 · Minor 1 pc-17) |
| rules-builder | /rules 격자 보기 반영 (grid · wish-tab-grid · Custom 4 · 전환 모션) | 2026-11-09T23:54:42+09:00 | 2026-11-10T00:13:53+09:00 | 19 | 시안 32/32 재캡처 · check-rules --draft FAIL (G2 승인 뒤 구조 변경 — 사용자 재승인 대기) |
| ux-writer | /write-copy (격자 보기 새 키) | 2026-11-10T00:14:04+09:00 | 2026-11-10T00:16:00+09:00 | 2 | 키 추가 14 · 기존 값 변경 0 · lint-copy FAIL (G2 승인 뒤 구조 변경 항목만 — 문구 항목 통과) |
| ux-auditor | /audit preview (회차 6 · 수정 라운드 2/3) | 2026-11-10T00:14:04+09:00 | 2026-11-10T00:19:46+09:00 | 6 | check-audit-output PASS 5/5 · 검수 판정 FAIL (미해결 Major 1 pv-38 격자 배지 · Minor 2) |
| rules-builder | /rules 시안 수정 (pv-38 사용자 결정 배지 합침·아래 왼쪽 · pv-39 · pv-40 기록) | 2026-11-10T06:54:45+09:00 | 2026-11-10T06:57:57+09:00 | 3 | 시안 32장 재캡처 PASS · check-rules --draft 11/12 (G2 재승인 항목만 FAIL) |
| ux-auditor | /audit preview (회차 7 · 수정 라운드 3/3) | 2026-11-10T06:58:02+09:00 | 2026-11-10T07:00:36+09:00 | 3 | check-audit-output PASS 5/5 · 검수 판정 PASS (미해결 Major 0 · Minor 1 pv-41) |
| rules-builder | /rules 형식 수정 (direction.md 「선택:」 줄 — /approve G3 때 check-rules FAIL) | 2026-11-10T21:27:56+09:00 | 2026-11-10T21:28:22+09:00 | 0 | check-rules 15/15 PASS (확인 불가 30) |
| prototype-builder | /build (P5 fix 라운드 2 · 빌드 라운드 3 — 새 시각 규칙 · 격자 · 모션 · 3D 연결 · Major 10) | 2026-11-10T21:29:26+09:00 | 2026-11-10T22:12:30+09:00 | 43 | tsc 0 · lint-tokens 8/8 · lint-code-copy PASS · check-coverage 8/8 · 캡처 268/268 PASS · 반송 3(ux-writer 2 · structure 1) |
| rules-builder | /rules 2D 전용 반영 (사용자 결정 — 3D 표기 → 2D 피크 일러스트 · 모션 8절) | 2026-11-10T22:15:15+09:00 | 2026-11-10T22:18:31+09:00 | 3 | check-rules --draft PASS · design-rules draft 로 되돌림 (G3 재승인 대상) |
| ux-writer | /write-copy (빌드 반송 — 패널 안내 키 3 · rv-16) | 2026-11-10T22:15:15+09:00 (병렬) | 2026-11-10T22:18:31+09:00 | 3 | 키 추가 3 · 기존 값 변경 1(rv-16) · lint-copy 6/6 PASS |
| structure-builder | /structure (태블릿 패널 sheet-close 정의) | 2026-11-10T22:15:15+09:00 (병렬) | 2026-11-10T22:18:31+09:00 | 3 | check-contract 9/9 PASS · books purpose 한 문장 (G2 재승인 대상) |
| prototype-builder | /build (fix 라운드 · 빌드 라운드 4 — 2D 전용 전환 · 피크 2D 모션 · 패널 안내) | 2026-11-10T22:19:54+09:00 | 2026-11-10T22:30:42+09:00 | 11 | check-phase G4 PASS — tsc · lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · 캡처 최신 sha256:d48e9088… |
| ux-auditor | /audit final (라운드 2) | 2026-11-10T22:31:00+09:00 | 2026-11-10T22:44:00+09:00 | 13 | check-audit-output PASS 5/5 · 검수 판정 FAIL (Major 1 rv-23 · 밀도 3 · Minor 11) · 라운드 1 rv-01~22 해결 |
| rules-builder | /rules (P5 r2 대응 — rv-23 · 24~30 배치 규칙 · direction 3D 표기 정리) | 2026-11-10T22:44:11+09:00 | 끝 시각 측정 누락 (다음 측정 2026-11-10T22:48:36+09:00 이전) | - | check-rules --draft PASS · design-rules draft (G3 재승인 대상) |
| structure-builder | /structure (rv-34 undo-toast 겹침 제거 · 병렬) | 2026-11-10T22:44:11+09:00 | 끝 시각 측정 누락 (위와 같음) | - | check-contract 9/9 PASS (G2 재승인 대상) |
| ux-writer | /write-copy (패널 안내 · 검색 시작 키 5 추가) | 측정 누락 | 2026-11-10T22:48:36+09:00 | - | 키 추가 5 · lint-copy 문구 항목 통과 (G2 항목만 FAIL — 재승인 대기) |
| rules-builder | /rules (rv-28 사용자 결정 — 하위 화면 탭바 숨김 · 1024 사이드바 유지) | 2026-11-10T22:49:37+09:00 | 2026-11-10T22:50:14+09:00 | 1 | design-rules 6절 · 10절 26번 닫음 · check-rules --draft FAIL (G2 재승인 항목만) |
| prototype-builder | /build (fix 라운드 · 빌드 라운드 5 — rv-23 · 24~34 · 하위 화면 탭바 숨김) | 2026-11-10T22:51:29+09:00 | 2026-11-10T23:04:54+09:00 | 14 | tsc 0 · lint-tokens 8/8 · lint-code-copy PASS · check-coverage 8/8 · 캡처 264/264 PASS |
| ux-auditor | /audit final (라운드 3) | 2026-11-10T23:05:15+09:00 | 2026-11-10T23:14:30+09:00 | 9 | check-audit-output PASS · check-review 11/11 PASS · 검수 판정 PASS (Minor 2 rv-27 · rv-35) |
| prototype-builder | /build (손질 라운드 6 — rv-27 · rv-35 · 검색 안내 페이드) | 2026-11-10T23:19:08+09:00 | 2026-11-10T23:36:08+09:00 | 17 | tsc 0 · lint PASS · check-coverage PASS · 캡처 264 PASS · 코드 해시 sha256:2aabab2d… (G5 승인 무효 — 재검수 대기) |
| structure-builder | /structure (개선 라운드 — books 탭 상단 고정 · search 결과 탭 results-not-owned · 병렬) | 2026-11-10T23:52:12+09:00 | 끝 시각 측정 누락 (다음 측정 2026-11-10T23:59:31+09:00 이전) | - | check-contract 9/9 PASS (G2 재승인 대상) |
| rules-builder | /rules (개선 라운드 — StickyHead · 검색 탭 1-1d · 제목 t9→t8 · 요약 기준선 · 병렬) | 2026-11-10T23:52:12+09:00 | 끝 시각 측정 누락 (위와 같음) | - | check-rules --draft 11/12 (G2 항목만 FAIL) |
| rules-builder | /rules (0권 탭 — 권수만 흐리게 · 접근성) + ux-writer /write-copy (탭 · 요약 키 26) 병렬 | 측정 누락 | 2026-11-10T23:59:31+09:00 | - | lint-copy 문구 항목 통과 (G2 항목만 FAIL) |
| prototype-builder | /build (개선 라운드 7 — StickyHead · 검색 탭 · 제목 t8 · 요약 기준선) | 2026-11-11T00:01:21+09:00 | 2026-11-11T00:13:53+09:00 | 12 | tsc 0 · lint-tokens 8/8 · lint-code-copy PASS · check-coverage 8/8 · 캡처 272/272 PASS |
| ux-auditor | /audit final (개선 라운드 · round 4) | 2026-11-11T00:13:58+09:00 | 2026-11-11T00:23:02+09:00 | 9 | check-audit-output 확인 · 검수 판정 FAIL (Major 1 rv-36 · 사용성 3 · Minor 4) · 라운드 상한 초과 — 사용자 판단 |
| prototype-builder | /build (fix 라운드 · 빌드 라운드 8 — rv-36~39 · 사용자 결정 「한 라운드 더 · 코드만」) | 2026-11-11T00:31:04+09:00 | 2026-11-11T00:40:58+09:00 | 10 | tsc · lint · check-coverage PASS · 캡처 272 PASS · sha256:5f04b408… |
| ux-auditor | /audit final (round 5) | 2026-11-11T00:40:58+09:00 | 2026-11-11T00:43:50+09:00 | 3 | check-audit-output 확인 · check-review 11/11 PASS · 검수 판정 PASS (5·5·5·4·5·5 · Minor 1 rv-40) |
| rules-builder | /rules (그래픽 라운드 — 상태 일러스트 6종 배치 1-1e · StateIllustration · 모션 8-2) | 2026-11-11T00:44:56+09:00 | 2026-11-11T00:48:52+09:00 | 4 | check-rules --draft 12/12 PASS · G3 재승인 대상 |
| prototype-builder | /build (그래픽 라운드 · 빌드 라운드 9 — StateIllustration · 2D 상태 일러스트 6종) | 2026-11-11T00:49:23+09:00 | 2026-11-11T01:00:02+09:00 | 11 | tsc · lint · check-coverage PASS · 캡처 272 PASS · sha256:67b503b3… |
| ux-auditor | /audit final (round 6 · 그래픽 라운드) | 2026-11-11T01:00:08+09:00 | 2026-11-11T01:06:29+09:00 | 6 | 검수 판정 FAIL (Major 1 rv-42 reduced-motion 미적용 · 사용성 3) · 라운드 초과 — 사용자 판단 |
| prototype-builder | /build (fix · 빌드 라운드 10 — rv-42 reduced-motion · rv-43 · 사용자 결정 「코드만」) | 2026-11-11T06:55:51+09:00 | 2026-11-11T07:06:44+09:00 | 11 | tsc · lint · check-coverage PASS · 캡처 272 PASS · sha256:1c149e18… |
| ux-auditor | /audit final (round 7) | 2026-11-11T07:06:58+09:00 | 2026-11-11T07:09:07+09:00 | 2 | check-audit-output PASS · check-review 11/11 PASS · 검수 판정 PASS (5·4·5·4·5·5 · Minor 3 rv-40 · 41 · 43) |

## 재작업 (P3)
| 원인 | 조치 |
|---|---|
| 1차 시안을 시안 검수 전 사용자에게 그대로 보임(사용자가 /rules 직접 실행) · 실제 표지 · 글꼴 · 시안 입력 없음 | 코디네이터 준비(가짜 목 데이터 13권 + 표지 12종 · Pretendard 설치 · layout 1024 · 피그마 캡처 7장 · B 머리 그림) 후 재배정 |
| 코디네이터가 만든 SVG 주석의 `--` 로 XML 오류 | 원본 · 앱용 모두 주석 수정 |

## 하네스 개선 메모
- precheck 가 회차마다 앞 회차 수정에서 파생된 Minor 를 새로 낸다(11 → 3 → 2 → 2). 회차 4 에서 "Minor 만 남으면 승인" 기준으로 끊음 (사용자 합의).
- research-analyst 의 `analysis.md` 쓰기가 하네스 밖 필터(보고서형 파일 이름 차단 추정)에 막힘 — competitors.md 는 저장됨. 파일 이름 · 쓰기 방식 점검 필요.

## 재작업
| 단계 | 횟수 | 이유 |
|---|---|---|
| P1 수집 | 1 | 리다 「메인 / 책장」 누락 — 코디네이터가 raw 확인 중 발견해 추가 수집 |
| P0 | 0 | G0 첫 실행 FAIL(prd-check.md 없음 · 루트 PRD.md 가 빈 틀) → PRD 채택 · 점검 파일 작성 후 PASS |
| P4 | 1 | G4 lint-tokens FAIL 4회(brand.css hex) — stack.json brandFile · projectVars 미등록. 코디네이터가 사용자 결정으로 등록 후 /build r2 에서 PASS |
| P5 | 2 | 최종 검수 r1 FAIL(Major 10 · 사용자 "퀄리티 매우 낮음") → 2차 수집 · 히스토리 재설계 · 격자 보기 · G2/G3 재승인 / r2 FAIL(rv-23 태블릿 빈 패널 · 밀도 3) → r3 PASS |
| P3 수정 라운드 | 3 | 시안 검수 회차 5 · 6 FAIL(히스토리 막대 · 정렬 · 격자 배지) → 회차 7 PASS |

## 게이트 첫 통과 여부 (P4 이후)
| 게이트 | 첫 통과 | 비고 |
|---|---|---|
| G4 | ✗ | lint-tokens 브랜드 색 직접값 — 하네스 기능(brandFile)을 몰라 4회 반복 |
| G5 (검수) | ✗ → r3 PASS | r1 점수 3·2·2·4·2·4 → r2 4·5·3·4·4·4 → r3 5·5·4·4·5·5 |
| G5 (승인) | 2026-11-10T23:17:00+09:00 | /approve G5 첫 시도는 r3 판정 전이라 check-review FAIL(옛 review.json) — 기록 안 함 |

## 회고 (2026-11-10 · 완료)
**잘 된 것**
- 검수 점수가 세 라운드 만에 모든 차원 4점 이상으로 올랐다. 히스토리(사용자 지목 최약점)는 "피그마 시안보다 분명하다"는 판정.
- 사용자 결정이 필요한 갈림길(살 책 격자 · 배지 위치 · 탭바 숨김 · 2D 전환)마다 장단점 + 추천 하나로 물어 빠르게 결정됐다.
- 서로 독립인 설계 수정(규칙 · 문구 · 구조)을 병렬로 돌려 수정 준비가 3~4분으로 줄었고, 빌드도 43분 → 11~14분.

**아쉬운 것**
- 첫 구현(빌드 r1)이 기능은 맞지만 시각 완성도가 낮았다. 원인: 1차 레퍼런스가 기능 · 흐름 위주라 시각 품질 패턴이 없었다 → P1 에서 시각 품질 레퍼런스를 처음부터 함께 모아야 한다.
- 3D 소스를 만들고 연결한 뒤 사용자가 2D 로 방향을 바꿨다. 그래픽 매체(2D/3D) 결정을 P3 시안 단계에서 실물로 보여 주고 확정받았어야 했다.
- 끝 시각 측정 누락 3건(병렬 배정 때). 병렬 배정은 돌아온 직후 각자 date 를 찍어야 한다.

**하네스 개선 메모 (추가)**
- check-rules 의 「선택:」 줄 파싱이 괄호 설명을 허용하지 않는다(G3 재승인 1회 지연). 형식을 스킬 안내에 적거나 파서를 너그럽게.
- 승인 뒤 구조/규칙의 작은 변경도 G2/G3 재승인이 필요해, 한 수정 라운드에 재승인이 여러 번 생겼다. 라운드 단위로 설계 수정을 모아 한 번에 승인하는 흐름이 효과적이었다.
- 계약에서 겹침 화면을 빼면 이전 review.json 의 지적 `at` 이 계약 밖이 되어 check-review 형식 FAIL — 검수 에이전트가 옮겨 적어야 했다.

**남은 Minor (다음 손질 때)**: rv-27 login.terms 태블릿 정렬선 24px · rv-35 1024 스낵바 본문 열 가운데 정렬 96px.

## 개선 라운드 기록 (G5 뒤 · 2026-11-10 ~ 11)
| 라운드 | 내용 | 검수 | G5 |
|---|---|---|---|
| 개선 1 | 탭 상단 고정 · 검색 결과 탭 · 제목 t8 · 요약 기준선 · rv-27/35 | round 4 FAIL(rv-36 탭 튐) → round 5 PASS | 2026-11-11T00:44:46+09:00 |
| 그래픽 | 2D 상태 일러스트 6종(코디네이터 제작) · StateIllustration | round 6 FAIL(rv-42 reduced-motion 우선순위) → round 7 PASS | 2026-11-11T20:15:49+09:00 |
- 배운 점: reduced-motion 끄는 규칙은 화면별 모션 규칙과 선택자 우선순위가 같아야 한다 — round 5 까지 검수도 놓쳤다(코드 읽기로만 잡힘). 모션 Custom 을 만들 때 Playwright reducedMotion 에뮬레이션 증거를 기본으로 남기면 좋겠다.
- 남은 Minor: rv-40(검색 카드 배지 규칙 문구) · rv-41(오류 화면 틀 규칙 문구) · rv-43(배너 끝 낱말 줄바꿈 — text-wrap 을 .seed-inline-banner__content 에).


## 에이전트 실행 기록 (마무리 라운드)
| 에이전트 | 명령 · 모드 | 배정 | 끝 | 걸린 시간(분) | 결과 |
|---|---|---|---|---|---|
| rules-builder | /rules (마무리 라운드 — rv-40 · rv-41 · pv-41 eBook 아이콘 · 시안 3D 참조 정리) | 2026-11-11T20:24:39+09:00 | 2026-11-11T20:27:43+09:00 | 3 | check-rules --draft PASS · capture --preview 32/32 PASS · G3 재승인 대상 |
| ux-auditor | /audit preview (회차 8 · 마무리 라운드) | 2026-11-11T20:27:59+09:00 | 2026-11-11T20:31:18+09:00 | 3 | check-audit-output PASS · 검수 판정 PASS (pv-41 해결 · Minor pv-42) |
| prototype-builder | /build (마무리 라운드 11 — rv-41 간격 · rv-43 확인 · rv-40 · pv-41 확인) | 2026-11-11T20:40:57+09:00 | 2026-11-11T21:00:38+09:00 | 20 | tsc · lint · check-coverage PASS · 캡처 272 PASS · sha256:634a536c… |
| ux-auditor | /audit final (round 8 · 마무리 라운드) | 2026-11-11T21:00:48+09:00 | 2026-11-11T21:04:59+09:00 | 4 | check-audit-output PASS · check-review 11/11 PASS · 검수 판정 PASS (5·5·5·5·4·5 · Minor 1 rv-44) |

## 마무리 라운드 (2026-11-11)
- 내용: Minor 정리 rv-40(검색 배지 배치) · rv-41(오류 틀 · 간격 64) · rv-43(배너 줄바꿈) · pv-41(격자 eBook 아이콘) + 시안 코드 3D 참조 정리(0건).
- 검수: 시안 회차 8 PASS · 최종 round 8 PASS (5·5·5·5·4·5) · 고정 점검 9/9 보임. G5 2026-11-11T21:22:59+09:00.
- 남은 Minor: rv-44 — 12px eBook 아이콘이 「전자책」으로 바로 읽히지 않을 수 있음(llm-inferred). 다른 화면의 「eBook」 글자 배지 · 형식 칩 · 스크린리더 이름으로 보완.
- 배운 점: rv-43 은 앞 라운드에 이미 고쳐져 있었는데 검수가 이전 캡처 기억으로 다시 지적했다 — 바뀐 상태는 반드시 새 캡처로만 판정하도록 검수 지시에 명시하면 좋다.
| ux-auditor | /audit final (round 9 · 고객 관점 flow test · 사용자 요청) | 2026-11-11T21:30:34+09:00 | 2026-11-11T21:50:15+09:00 | 20 | check-audit-output 확인 · 검수 판정 FAIL (Critical 1 · Major 15 · Minor 9 · 4·5·3·3·2·4) · 이슈 24건 flow-test/ |
| structure-builder | /structure (flow test 대응 — 반납 흐름 · 안내 줄 · 미등록 즉시 등록 · ft-02/03/07/12/13/16/17/18 · 병렬) | 2026-11-11T22:18:32+09:00 | 끝 시각 측정 누락 (다음 측정 2026-11-11T22:34:39+09:00 이전) | - | check-contract 9/9 PASS |
| rules-builder | /rules (flow test 대응 — 1-2 · 1-3a~d · 1-6 · 1-7 · 8절 · TabGuideRow · DangerChoiceButton · 병렬) | 2026-11-11T22:18:32+09:00 | 끝 시각 측정 누락 (위와 같음) | - | check-rules --draft (G2 항목만 FAIL) |
| structure-builder + ux-writer | /structure (토스트 5종 overlays) + /write-copy (새 문구 36 · 기존 값 변경 2) 병렬 | 2026-11-11T22:34:39+09:00 | 2026-11-11T22:38:28+09:00 | 4 | check-contract 9/9 PASS · lint-copy 문구 항목 통과 (G2 항목만 FAIL) |
| prototype-builder | /build (flow test 대응 · 빌드 라운드 12 — 이슈 24건) | 2026-11-11T22:39:03+09:00 | 2026-11-11T23:28:22+09:00 | 49 | tsc · lint · check-coverage PASS · capture FAIL 6/8 (withdrawn-toast 계약 위치 — structure 반송) · flow F4/F7/F1 실조작 통과 |
| structure-builder | /structure (withdrawn-toast 겹침 settings.default 로 이동) | 2026-11-11T23:28:22+09:00 | 2026-11-11T23:28:40+09:00 | 0 | check-contract 9/9 PASS · G2 재승인 대상 |
| prototype-builder | /build (라운드 12 마무리 — routes 동기화 · 캡처 재실행) | 2026-11-12T06:58:15+09:00 | 2026-11-12T07:07:47+09:00 | 10 | G4 PASS — check-coverage · capture 8/8 · lint-tokens · lint-code-copy PASS · 캡처 해시 최신 |
| ux-auditor | /audit final (라운드 10 · flow-test 재검수) | 2026-11-12T07:08:15+09:00 | 2026-11-12T07:20:17+09:00 | - | 사용자 요청으로 중단 — 판정 미완료 · 다시 /audit final 필요 |
| ux-auditor | /audit final (라운드 10 · flow-test 재검수 — 24건 재판정 · 겹침 32/32) | 2026-11-12T21:44:22+09:00 | 2026-11-12T22:00:06+09:00 | 16 | 판정 파일 갱신(check-audit-output PASS) · 검수 FAIL — Critical 0 · Major 1 · Minor 6 · check-review 9/11 FAIL |
| ux-writer | /write-copy (rv-71 · ft-27 빌린 책 안내 줄 — 기존 값 변경 2) | 2026-11-12T22:02:43+09:00 | 2026-11-12T22:03:20+09:00 | 1 | lint-copy 6/6 PASS · content.json 기존 값 변경 (G3 재승인 대상) |
| rules-builder | /rules (rv-74 · ft-30 「안 읽었어요」 중립 · ft-27 안내 줄 링크 목적지) | 2026-11-12T22:02:43+09:00 | 2026-11-12T22:04:17+09:00 | 2 | check-rules 15/15 PASS · design-rules · seed-map · custom-registry · visual-spec 변경 (G3 재승인 대상) · structure 수정 필요 2곳 |
| structure-builder | /structure (ft-27 안내 줄 링크 목적지 → 내 책 없지만 읽음) | 2026-11-12T22:04:17+09:00 | 2026-11-12T22:04:47+09:00 | 1 | check-contract 9/9 PASS · screens.json · flows.md 변경 (G2 재승인 대상) |
| ux-writer | /write-copy (rv-74 · 안 읽었어요 근거 주석 정리 — notes 1줄) | 2026-11-12T22:04:17+09:00 | 2026-11-12T22:04:51+09:00 | 1 | 문구 항목 통과 · lint-copy FAIL (G2 승인 뒤 계약 변경 — 재승인 대상) |
| prototype-builder | /build (fix-list r10 · 빌드 라운드 13 — rv-69 · 70 · 72 · 73) | 2026-11-12T22:00:12+09:00 | 2026-11-12T22:07:06+09:00 | 7 | tsc · lint-code-copy PASS · lint-tokens FAIL (DangerChoiceButton 미등록 — 결정 반영 대기) · check-coverage FAIL (G3 재승인 전 실행) · capture 미실행 |
| prototype-builder | /build (라운드 13 후반 — rv-74 중립 버튼 · rv-71 안내 줄 목적지 · 캡처) | 2026-11-12T22:07:19+09:00 | 2026-11-12T22:18:40+09:00 | 11 | G4 PASS — lint-tokens · lint-code-copy · check-coverage · capture 8/8 PASS |
| ux-auditor | /audit final (라운드 11 · 사이클 3/3) | 2026-11-12T22:18:52+09:00 | 2026-11-12T22:38:23+09:00 | 20 | 판정 파일 갱신(check-audit-output 확인) · 검수 FAIL 라운드 초과 — Critical 0 · Major 1(rv-75 회귀) · Minor 4 · check-review 9/11 FAIL |
| prototype-builder | /build (빌드 라운드 14 · 코드만 — rv-75 · 73 · 76 · 77) | 2026-11-12T22:39:07+09:00 | 2026-11-12T22:54:36+09:00 | 15 | G4 PASS — lint-tokens · lint-code-copy · check-coverage · capture PASS |
| ux-auditor | /audit final (라운드 12 · 사이클 초과 후 추가 1회) | 2026-11-12T22:55:13+09:00 | 2026-11-12T23:11:10+09:00 | 16 | 판정 파일 갱신(check-audit-output 확인) · 검수 PASS — Critical 0 · Major 0 · Minor 2 · check-review 11/11 PASS |

## 회고 — flow test 사이클 (2026-11-11 ~ 11-12)
- 계기: 사용자가 직접 써 보고 「기능이 안 되거나 혼동되는 UX」를 지적 → 정적 캡처 검수로는 기능 버그를 못 잡음. Playwright 실조작 과업 테스트(Q1 기능 · Q2 흐름 혼동 · Q3 부족한 경험)로 검수 방식을 바꿈.
- 경과: 라운드 9 FAIL(Critical 1 · Major 15 · Minor 9 · 이슈 24건) → 라운드 10 FAIL(24건 해결 · 새 Major 1) → 라운드 11 FAIL(사이클 3/3 · 토스트 위치 수정이 만든 회귀 Major 1) → 사용자 「한 라운드 더 — 코드만」 → 라운드 12 PASS(check-review 11/11) · G5 승인 2026-11-12T23:15:45.
- 게이트 첫 통과 여부: G4 capture 첫 실행 FAIL(겹침 화면 계약 위치 — withdrawn-toast) · G5 3회 FAIL 후 추가 1회 PASS.
- 재승인: G2 3회 · G3 2회 (수정 라운드마다 모아서 한 번).
- 배운 것 (하네스 개선 근거):
  1. 최종 검수에 실조작 과업 테스트를 기본으로 넣는다 — 정적 캡처만으로는 Critical(무반응 조작)을 놓친다.
  2. 공통 컴포넌트 수정(토스트 위치)은 다른 화면 회귀 확인을 빌드 지시에 넣는다 — 라운드 11 회귀의 원인.
  3. 겹침 화면 계약은 「열기 조작이 있는 화면」에 둔다 — withdrawn-toast 캡처 FAIL 의 원인.
- 남은 것: Minor 2(rv-44 격자 eBook 아이콘 · rv-78 1024 로그인 토스트 치우침) · 카메라 바코드 실기기 확인 · PRD 4장 표 갱신(사용자 몫).
| prototype-builder | /build (빌드 라운드 15 — rv-78 · rv-44) | 2026-11-12T23:17:36+09:00 | 2026-11-12T23:35:16+09:00 | 18 | G4 PASS (capture 8/8) · rv-78 수정 · rv-44 반송(설계·소스 결정) |
| prototype-builder | /build (라운드 15 보충 — rv-44 새 아이콘 반영 캡처) | 2026-11-12T23:36:12+09:00 | 2026-11-12T23:45:45+09:00 | 10 | G4 PASS (capture PASS) |
| ux-auditor | /audit final (라운드 13 · Minor 2건 재검수) | 2026-11-12T23:46:00+09:00 | 2026-11-13T00:01:20+09:00 | 15 | 판정 파일 갱신(check-audit-output 확인) · 검수 PASS — 미해결 0 · 전 차원 5점 · check-review 11/11 PASS |
| prototype-builder | 배포 설정 (vercel.json · .env.deploy — src 무변경) | 2026-11-13T00:04:24+09:00 | 2026-11-13T00:07:09+09:00 | 3 | 코드 해시 유지 · deploy 빌드 미리보기 4경로 정상 · 콘솔 오류 0 |
| (코디네이터) | 배포 — GitHub bookself-prototype(비공개) push · Vercel 프로덕션 배포 | 2026-11-13T00:04:24+09:00 | 2026-11-13T00:12:07+09:00 | - | 배포 사이트 4경로 데이터 정상 · 새로고침 404 없음 · 콘솔 오류 0 |
| structure-builder | /structure (카카오 로그인 전환 — login · settings · F7 · F8) | 2026-11-13T00:16:39+09:00 | 2026-11-13T00:17:25+09:00 | 1 | check-contract 9/9 PASS · G2 재승인 대상 |
| ux-writer | /write-copy (카카오 로그인 전환 — 변경 2 · 추가 3 · 삭제 7) | 2026-11-13T00:17:25+09:00 | 2026-11-13T00:18:39+09:00 | 1 | 문구 항목 통과 · lint-copy FAIL(G2 승인 해시만 — 재승인 대상) |
| rules-builder | /rules (카카오 로그인 전환 — 1-8절 · KakaoLoginButton · 구글 준비 중 · 연동 표시) | 2026-11-13T00:17:25+09:00 | 2026-11-13T00:21:59+09:00 | 5 | check-rules 14/15 (G2 승인 해시만 FAIL) · G3 재승인 대상 |
| prototype-builder | /build (빌드 라운드 16 — 카카오 로그인 전환) | 2026-11-13T00:23:37+09:00 | 2026-11-13T00:35:29+09:00 | 12 | G4 PASS — lint-tokens · lint-code-copy · check-coverage · capture 8/8 |
| ux-auditor | /audit final (라운드 14 · 카카오 · 좁힌 범위) | 2026-11-13T00:35:43+09:00 | 2026-11-13T00:39:27+09:00 | - | 중단 — 사용자가 시트 제목 가운데 어긋남 발견 · 코드 수정 후 재검수 |
| prototype-builder | /build (라운드 16 보충 — 시트 제목 가운데 어긋남) | 2026-11-13T00:39:27+09:00 | 2026-11-13T00:50:38+09:00 | 11 | G4 PASS — capture 8/8 |
| ux-auditor | /audit final (라운드 14 · 카카오 + 시트 제목 · 좁힌 범위) | 2026-11-13T00:50:50+09:00 | 2026-11-13T01:01:48+09:00 | 11 | 판정 파일 갱신 · 검수 PASS — Minor 3 (rv-79 · 80 · 81) · check-review 11/11 |
| ux-writer | /write-copy (rv-79 · rv-80 — 추가 1 · 삭제 1) | 2026-11-13T01:11:46+09:00 | 2026-11-13T01:12:27+09:00 | 1 | lint-copy PASS · G3 재승인 대상 |
| rules-builder | /rules (rv-80 · rv-81 — 로그인 버튼 레이블 · 구글 접근성) | 2026-11-13T01:11:46+09:00 | 2026-11-13T01:12:53+09:00 | 1 | check-rules PASS · G3 재승인 대상 |
| prototype-builder | /build (빌드 라운드 17 — rv-79 · 80 · 81) | 2026-11-13T01:19:09+09:00 | 2026-11-13T01:30:57+09:00 | 12 | G4 PASS — capture 8/8 |
| ux-auditor | /audit final (라운드 15 · rv-79 · 80 · 81 재검수) | 2026-11-13T01:31:11+09:00 | 2026-11-13T01:35:26+09:00 | 4 | 판정 파일 갱신 · 검수 PASS — 미해결 0 · 전 차원 5점 · check-review 11/11 |
| (코디네이터) | /approve G5 (카카오 로그인 사이클) | - | 2026-11-13T01:36:40+09:00 | - | check-review PASS · G5 기록 |
| rules-builder | /rules (히스토리 연도 차트 디테일 — YearInsightCard · 최근 해 강조 · 브랜드 색 정정 포함) | 2026-11-15T23:32:49+09:00 | 2026-11-15T23:37:00+09:00 | 4 | check-rules 15/15 PASS · G3 재승인 대상 |
| ux-writer | /write-copy (히스토리 연도 해석 · 키 추가 9 · 삭제 1) | 2026-11-15T23:3x (규칙 보고 직후) | 2026-11-15T23:37:05+09:00 | - | lint-copy 6/6 PASS · G3 재승인 대상 |
| prototype-builder | /build (빌드 라운드 18 — 히스토리 연도 차트) | 2026-11-15T23:42:47+09:00 | 2026-11-15T23:55:08+09:00 | 12 | G4 PASS — capture 296장 |
| ux-auditor | /audit final (라운드 16 · 히스토리 차트) | 2026-11-15T23:55:19+09:00 | 2026-11-15T23:58:53+09:00 | - | 중단 — 사용자 결정으로 차트 컨셉 변경(연도별 책장) |
| rules-builder | /rules (연도별 책장 — YearShelf · BookSpine · coverColor · 피크 모션) | 2026-11-15T23:58:53+09:00 | 2026-11-16T00:05:05+09:00 | 6 | check-rules --draft PASS · G3 재승인 대상 |
| ux-writer | /write-copy (연도별 책장 — 제목 변경 · +{n} 추가 · hint 삭제) | 2026-11-16T00:05:05+09:00 | 2026-11-16T00:05:38+09:00 | 1 | lint-copy 6/6 PASS · G3 재승인 대상 |
| prototype-builder | /build (빌드 라운드 19 — 연도별 책장) | 2026-11-16T00:07:58+09:00 | 2026-11-16T00:22:54+09:00 | 15 | G4 PASS — capture 296장 |
| structure-builder | /structure (히스토리 선반 아코디언 — F6 · year-shelf-toggle) | 2026-11-16T00:28:15+09:00 | 2026-11-16T00:28:54+09:00 | 1 | check-contract 9/9 PASS · G2 재승인 대상 |
| ux-auditor | /audit final (라운드 16 · 연도별 책장 + 사용자 고려 2건) | 2026-11-16T00:23:01+09:00 | 2026-11-16T00:35:15+09:00 | 12 | 판정 파일 갱신 · 검수 FAIL — Major 5 · Minor 4 · check-review 9/11 |
| rules-builder | /rules (선반 아코디언 + 검수 r16 rv-82~90) | 2026-11-16T00:35:15+09:00 | 2026-11-16T00:44:06+09:00 | 9 | check-rules --draft 항목 통과 (G2 승인 해시만 FAIL) · G3 재승인 대상 |
| ux-writer | /write-copy (선반 아코디언 — scale 추가 · 키 4 삭제) | 2026-11-16T00:44:06+09:00 | 2026-11-16T00:44:39+09:00 | 1 | 문구 항목 통과 · lint-copy FAIL(G2 승인 해시만) |
| prototype-builder | /build (빌드 라운드 20 — 선반 아코디언) | 2026-11-16T21:41:49+09:00 | 2026-11-16T22:00:50+09:00 | 19 | G4 PASS — capture 296장 |
| ux-auditor | /audit final (라운드 17 · 선반 아코디언) | 2026-11-16T22:01:09+09:00 | 2026-11-16T22:11:41+09:00 | 11 | 판정 파일 갱신 · 검수 FAIL — Major 2 (rv-84 · rv-91) · Minor 2 · 8건 해결 |
| rules-builder | /rules (r17 fix — 앞 3묶음 + 더 보기 · 북엔드 · 로딩 자리표시) | 2026-11-16T22:12:46+09:00 | 2026-11-16T22:18:02+09:00 | 5 | check-rules 15/15 PASS · G3 재승인 대상 |
| ux-writer | /write-copy (모두 보기 · 접기 — 키 추가 2) | 2026-11-16T22:18:02+09:00 | 2026-11-16T22:18:40+09:00 | 1 | lint-copy 6/6 PASS (재작업 1 — 금지 표기 충돌) |
| prototype-builder | /build (빌드 라운드 21 — r17 fix-list) | 2026-11-16T22:21:01+09:00 | 2026-11-16T22:39:36+09:00 | 19 | G4 PASS — capture 8/8 · 반송 1 (버튼 높이 규칙 48 vs SEED 52) |
| prototype-builder | /build (라운드 21 재작업 — tsc 오류 2건) | 2026-11-16T22:39:40+09:00 | 2026-11-16T22:48:12+09:00 | 9 | G4 PASS (재확인) |
| ux-auditor | /audit final (라운드 18 · 책장 마지막) | 2026-11-16T22:48:21+09:00 | 2026-11-16T22:54:05+09:00 | 6 | 판정 파일 갱신 · 검수 PASS — 미해결 0 · 전 차원 5점 · check-review 11/11 |
| (코디네이터) | /approve G5 (연도별 책장 사이클) | - | 2026-11-16T22:54:56+09:00 | - | check-review PASS · G5 기록 |
| rules-builder | /rules (규칙 수치 실제값 정렬 — 버튼 52 · 스켈레톤 r2) | 2026-11-16T23:02:51+09:00 | 2026-11-16T23:03:55+09:00 | 1 | check-rules PASS · G3 재승인 대상 |
| (코디네이터) | /approve G3 (규칙 수치 실제값 정렬) | - | 2026-11-17T00:09:17+09:00 | - | check-rules 15/15 · lint-copy 6/6 PASS · G3 기록 |
| (코디네이터 · 하네스 밖) | PRD 2차 목표 반영 — 카카오 로그인 · 카카오 책 검색 · Supabase · PC 카메라 우선 · 이메일 받지 않음 (사용자 결정 2026-11-17) | - | 2026-11-17T00:12:06+09:00 | - | check-prd 8/8 PASS |
| (코디네이터 · 하네스 밖) | Supabase 초기 스키마 `supabase/migrations/20261117000000_init.sql` — 테이블 7 · RLS · 이력 트리거 | - | 2026-11-17T00:12:06+09:00 | - | 메모리 Postgres(PGlite) 검증 — 마이그레이션 · 제약 3 · RLS 3 · 탈퇴 연쇄 삭제 통과 · 사용자 실행 후 REST 로 테이블 7개 확인 |
| prototype-builder | /build (빌드 라운드 22 — 카카오 로그인 · Supabase Auth · 데이터 출처 스위치) | 2026-11-17T00:13:58+09:00 | 2026-11-17T00:32:02+09:00 | 18 | G4 PASS — lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · capture 8/8 |
| ux-auditor | /audit final (라운드 19 · 카카오 로그인 연결 · 좁힌 범위) | 2026-11-17T00:44:05+09:00 | 2026-11-17T00:47:41+09:00 | 4 | 판정 파일 갱신(check-audit-output 5/5) · 검수 PASS — Minor 2 (rv-94 · rv-95) · check-review 11/11 |
| (사용자 · 하네스 밖) | 실제 카카오 로그인 왕복 시험 — KOE205(Supabase 가 account_email 을 기본 요청) → 개인 개발자 비즈 앱 전환 · 이메일 선택 동의로 해결(PRD 5장 갱신) | - | 2026-11-17T00:43:00+09:00 | - | 로그인 → 약관 → 서재 · 마이 닉네임 표시 성공 |
| (코디네이터 · 하네스 밖) | 서버 함수 4개 `supabase/functions/` — book-lookup · book-search · delete-account · kakao-unlink-webhook | - | 2026-11-17T00:52:00+09:00 | - | 공통 계산(ISBN · 표지 · 응답 변환) 단위 확인 9/9 · 사용자 배포(CLI) 후 4개 응답 확인 — 비로그인 · 공개 키 요청 모두 401 거절 |
| prototype-builder | /build (빌드 라운드 23 — 등록 · 검색 · 서재 · 탈퇴 실제 연결 + rv-94 · rv-95) | 2026-11-17T01:05:04+09:00 | 2026-11-17T01:18:23+09:00 | 13 | G4 PASS — lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · capture 8/8 · 반송 1 (ux-writer: withdraw-error 키) |
| ux-writer | /write-copy (탈퇴 실패 안내 — 키 추가 1) | 2026-11-17T01:21:40+09:00 | 2026-11-17T01:22:12+09:00 | 1 | lint-copy 6/6 PASS · G3 재승인 대상(키 추가만) |
| prototype-builder | /build (라운드 23 보충 — 탈퇴 실패 토스트) | 2026-11-17T01:22:19+09:00 | 2026-11-17T01:31:33+09:00 | 9 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 8/8 PASS · check-coverage 7/8 FAIL(G3 승인 해시만 — content.json 키 추가 · 재승인 대상) |
| prototype-builder | /build (빌드 라운드 24 — 바코드 스캔 수리(zxing-wasm 폰필 · 카메라 3단계 · 웹캠 반전) · 히스토리 · 의견 실제 연결 · 배포 준비) | 2026-11-17T01:58:56+09:00 | 2026-11-17T02:12:03+09:00 | 13 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 8/8 PASS · check-coverage 7/8 FAIL(G3 승인 해시만) |
| prototype-builder | /build (빌드 라운드 25 — 카메라 미리보기 투명 버그 수리: `[srcobject]` 속성 선택자 → data-live · 사용자 실기 검은 화면 신고) | 2026-11-17T05:24:16+09:00 | 2026-11-17T05:33:48+09:00 | 10 | G4 — lint-tokens · lint-code-copy · capture PASS · check-coverage FAIL(G3 승인 해시만) |
| (코디네이터) | /approve G3 (재승인 — content.json 키 추가만 2개) | 2026-11-17T05:35:06+09:00 | 2026-11-17T05:35:06+09:00 | 0 | check-rules 15/15 · lint-copy 6/6 PASS · check-coverage 8/8 PASS 회복 |
| ux-auditor | /audit final (검수 라운드 20 — 빌드 23~25) | 2026-11-17T05:36:29+09:00 | 2026-11-17T05:40:09+09:00 | 4 | check-audit-output 5/5 PASS · check-review PASS · Minor 4(rv-96~99) |
| (코디네이터 · 하네스 밖) | Vercel 실제 모드 배포 준비 — 환경 변수 3개(해시 대조 일치) · vercel.json --mode supabase · .gitignore supabase/.temp | 2026-11-17T05:37:00+09:00 | 2026-11-17T05:40:30+09:00 | 4 | 로컬 build:supabase 성공 · 번들에 서버 비밀값 없음 |
| (코디네이터 · 하네스 밖) | 커밋 49faa16 · GitHub push · Vercel 자동 배포(실제 모드 · 사용자 요청 "작업 다되면 깃허브에 올리고 버셀에 배포까지") | 2026-11-17T05:41:00+09:00 | 2026-11-17T05:43:00+09:00 | 2 | Ready · 배포 번들 = 로컬 실제 모드 빌드 · /register 200 · wasm 200 |
| (코디네이터) | /approve G5 (재승인 — 검수 라운드 20) | 2026-11-17T05:44:25+09:00 | 2026-11-17T05:44:25+09:00 | 0 | check-review 11/11 PASS · artifactsHash sha256:118fab3c063f… |
| prototype-builder | /build (빌드 라운드 26 — 바코드 인식 강화 · 웹캠 우선: 1080p · 초점/줌 · 프레임마다 · 틀 영역 crop/확대/자동 레벨 · 978/979 거르기) | 2026-11-17T20:19:22+09:00 | 2026-11-17T20:46:03+09:00 | 27 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · capture 9/9 PASS · 합성 웹캠 시험 130px 0/3→3/3 · 150px 어둡고 흐림 0/3→3/3 · 사고: worktree 정리 중 node_modules 일부 삭제 → npm install 로 복구(lock 변경 없음) |
| (코디네이터 · 하네스 밖) | 커밋 dd7b45e · GitHub push · Vercel 자동 배포 | 2026-11-17T20:46:30+09:00 | 2026-11-17T20:47:00+09:00 | 1 | Ready · 배포 번들에 새 인식 코드 확인 |
| ux-auditor | /audit final (검수 라운드 21 — 빌드 26) | 2026-11-17T20:47:03+09:00 | 2026-11-17T20:49:52+09:00 | 3 | check-audit-output 5/5 PASS · check-review PASS · Minor 5(rv-96~100) |
| (코디네이터) | /approve G5 (재승인 — 검수 라운드 21) | 2026-11-17T20:56:24+09:00 | 2026-11-17T20:56:24+09:00 | 0 | check-review 11/11 PASS · artifactsHash sha256:0f2c664b2f2a… |
| structure-builder | /structure (rv-98 — settings.default.overlays 에 withdraw-error-toast · flows 3a 실패 분기) | 2026-11-17T21:02:32+09:00 | 2026-11-17T21:03:20+09:00 | 1 | check-contract 9/9 PASS · G2 재승인 필요 · 같은 클릭 순서로 성공/실패 토스트 구분 불가(계약 형식에 시나리오 없음) 지적 |
| ux-writer | /write-copy (rv-97 — camera-unavailable-popover-body 키 추가만) | 2026-11-17T21:02:32+09:00 | 2026-11-17T21:03:13+09:00 | 1 | lint-copy 5/6 FAIL(G2 해시 — 동시 진행한 구조 수정 때문) · 문구 검사 전부 통과 |
| prototype-builder | /build (빌드 라운드 27 — rv-96 탈퇴 loading · rv-97 원인별 도움말 · rv-98 실패 msw variant · rv-99 반전 조건 · rv-100 줌 1.5배 · tuneTrack await · 폰필 100ms 쉼) | 2026-11-17T21:03:44+09:00 | 2026-11-17T21:16:50+09:00 | 13 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 9/9 PASS · check-coverage 6/8 FAIL(G3 해시 · 겹침 29/30 — rv-98 캡처 형식 한계로 반송) |

| structure-builder | /structure (rv-98 후속 — withdraw-error-toast 를 overlays 에서 제외 · flows 3a 에 variant 확인 방법) | 2026-11-17T21:17:10+09:00 | 2026-11-17T21:17:31+09:00 | 0 | check-contract 9/9 PASS · check-coverage 7/8(G3 해시만 — 키 추가만 2개) |
| ux-auditor | /audit final (검수 라운드 22 — 빌드 27) | 2026-11-17T21:17:43+09:00 | 2026-11-17T21:22:16+09:00 | 5 | check-audit-output 5/5 PASS · 검수 FAIL — rv-101 Major(라운드 27 회귀: loading 만으로 버튼 안 막혀 탈퇴 중복 요청) · rv-96 유지 · rv-97~100 해결 · G5 첫 통과 실패 |
| prototype-builder | /build (빌드 라운드 28 — fix-list: rv-101 disabled 복구 + leavingRef 이중 방어 · rv-96 LoadingIndicator + ProgressCircle) | 2026-11-17T21:22:27+09:00 | 2026-11-17T21:33:43+09:00 | 11 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 9/9 PASS · check-coverage 7/8(G3 해시만) · 두 번 눌러도 DELETE 1회 |
| ux-auditor | /audit final (검수 라운드 23 — 빌드 28 재검수) | 2026-11-17T21:33:56+09:00 | 2026-11-17T21:38:45+09:00 | 5 | check-audit-output 5/5 PASS · 검수 FAIL — rv-101 · rv-96 해결, rv-102 Critical 회귀(LoadingIndicator 무조건 감쌈 → 요청 전에도 버튼 글자 숨김) · 수정 라운드 2/3 |
| prototype-builder | /build (빌드 라운드 29 — rv-102: LoadingIndicator 를 요청 중에만 감쌈) | 2026-11-17T21:38:55+09:00 | 2026-11-17T21:50:44+09:00 | 12 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 9/9 PASS · check-coverage 7/8(G3 해시만) · 요청 전 글자 opacity 1 측정 |
| ux-auditor | /audit final (검수 라운드 24 — 빌드 29 재검수 · 수정 라운드 3/3) | 2026-11-17T21:50:52+09:00 | 2026-11-17T21:53:16+09:00 | 2 | check-audit-output PASS · 검수 PASS(전 항목 5점 · 지적 0) · check-review 10/11(G3 해시만) |
| (코디네이터 · 하네스 밖) | 커밋 f0b0ee4 · GitHub push · Vercel 자동 배포 | 2026-11-17T21:54:00+09:00 | 2026-11-17T21:55:00+09:00 | 1 | Ready · 배포 번들에 새 문구 키 확인 |
| (코디네이터) | /approve G2 · G3 · G5 (재승인 — 라운드 27~29 설계 수정을 모아 한 번에) | 2026-11-17T21:56:20+09:00 | 2026-11-17T21:56:49+09:00 | 1 | check-contract 9/9 · check-rules 15/15 · lint-copy 6/6 · check-review 11/11 · check-coverage 8/8 PASS |
| (코디네이터 · 하네스 밖) | 소개 영상 제작 promo-video/ (60초 · 기획 · 2D 소스 · 합성 사운드 · 렌더) · 랜딩 기획서 landing-page/PRD.md | 2026-11-17T22:00:00+09:00 | 2026-11-17T23:40:00+09:00 | — | 산출물 별도 폴더 · 앱 코드 변경 없음 |
| (코디네이터) | PRD 수정 — 온보딩 추가(소개 3장 + 첫 스캔 안내 · 사용자 결정 2026-11-17) | 2026-11-17T23:50:00+09:00 | 2026-11-17T23:55:39+09:00 | 6 | check-prd 8/8 PASS |
| structure-builder | /structure (온보딩 — onboarding 화면 3상태 · books.first-scan · about 다시 보기 · F7/F7a) | 2026-11-17T23:55:39+09:00 | 2026-11-17T23:57:20+09:00 | 2 | check-contract 9/9 PASS |
| ux-auditor | /audit precheck (회차 7) | 2026-11-17T23:57:28+09:00 | 2026-11-18T00:00:53+09:00 | 3 | check-audit-output PASS · 판정 PASS · Minor 4(pc-23~26) |
| structure-builder | /structure (pc-23~26 — 첫 등록 기준 · 진입 규칙 · 다시 보기 모드 replay-slide-3 · 마지막 장 건너뛰기 제거) | 2026-11-18T00:00:53+09:00 | 2026-11-18T00:02:20+09:00 | 1 | check-contract 9/9 PASS |
| ux-auditor | /audit precheck (회차 8) | 2026-11-18T00:02:22+09:00 | 2026-11-18T00:03:56+09:00 | 2 | check-audit-output PASS · 판정 PASS · pc-23~26 해결 · 미해결 Minor 2(pc-17 · pc-27) |
| (코디네이터) | /approve G2 (온보딩 구조) | 2026-11-18T00:09:28+09:00 | 2026-11-18T00:09:28+09:00 | 0 | check-contract 9/9 PASS |
| rules-builder | /rules (온보딩 · first-scan — seed-map · visual-spec · custom-registry OnboardingPager/ProgressDots · design-rules 1-9절) | 2026-11-18T00:09:52+09:00 | 2026-11-18T00:16:25+09:00 | 7 | check-rules 15/15 PASS |
| ux-writer | /write-copy (온보딩 · first-scan · about 다시 보기 · books.empty 기존 값 2개 변경) | 2026-11-18T00:09:52+09:00 | 2026-11-18T00:10:55+09:00 | 1 | lint-copy 6/6 PASS |
| (코디네이터) | 2D 일러스트 4점 제작(onboarding--slide-1~3 · books--first-scan) → ready | 2026-11-18T00:16:25+09:00 | 2026-11-18T00:18:43+09:00 | 2 | 렌더 확인 · 1회 재작업(주석 속 -- 로 SVG 깨짐 · 겹침 · 쏠림 수정) |
| (코디네이터) | /approve G3 (온보딩 규칙 · 문구) | 2026-11-18T00:20:34+09:00 | 2026-11-18T00:20:34+09:00 | 0 | check-rules 15/15 · lint-copy 6/6 PASS |
| prototype-builder | /build (빌드 라운드 30 — 온보딩 4상태 · 진입 규칙 · 다시 보기 · books.first-scan · 이력 기준 첫 등록 · about 다시 보기) | 2026-11-18T00:20:34+09:00 | 2026-11-18T00:39:31+09:00 | 19 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · check-coverage 8/8 · capture 9/9 PASS(316장) · rules-builder 반송 2건(about 매핑 없음 · 진행 점 구별 약함) |
| rules-builder | /rules (반송 — about replay-onboarding 매핑 확정 · 진행 점 나머지 fg-neutral-subtle) | 2026-11-18T00:39:31+09:00 | 2026-11-18T00:41:00+09:00 | 2 | check-rules 15/15 PASS |
| prototype-builder | /build (빌드 라운드 31 — 진행 점 색) | 2026-11-18T00:41:00+09:00 | 2026-11-18T00:50:45+09:00 | 10 | G4 — lint-tokens · lint-code-copy · capture PASS · check-coverage FAIL(G3 해시만) · 점 대비 3.42:1 측정 |
| ux-auditor | /audit final (검수 라운드 25 — 온보딩) | 2026-11-18T00:50:45+09:00 | 2026-11-18T00:57:15+09:00 | 7 | check-audit-output PASS · 검수 FAIL — rv-103 Major(다시 보기 닫기가 history 를 쌓아 about↔onboarding 고리) · rv-104 Minor(3장 본문 줄바꿈) |
| prototype-builder | /build (빌드 라운드 32 — rv-103 router leaveTo 되감기 · rv-104 text-wrap balance) | 2026-11-18T00:57:15+09:00 | 2026-11-18T01:08:16+09:00 | 11 | G4 — lint-tokens 8/8 · lint-code-copy 1/1 · capture 9/9 PASS · check-coverage 7/8(G3 해시만) · 뒤로가기 5경로 OK |
| ux-auditor | /audit final (검수 라운드 26 — 빌드 32 재검수 · 온보딩 수정 2/3) | 2026-11-18T01:08:16+09:00 | 2026-11-18T01:10:40+09:00 | 2 | check-audit-output PASS · 검수 PASS(전 항목 5점 · 지적 0) · check-review 10/11(G3 해시만) |
| (코디네이터 · 하네스 밖) | 커밋 857f708 · GitHub push · Vercel 자동 배포 (온보딩 + promo-video + landing-page) | 2026-11-18T01:11:00+09:00 | 2026-11-18T01:11:59+09:00 | 3 | Ready · 실제 배포 주소 첫 방문 → /onboarding · 시작하기 → /login · 재방문 → /login · 페이지 오류 0 |
| structure-builder | /structure (마이 보강 — 내 서재 요약 3칸 · 올해 읽은 책 줄 · 메뉴 두 묶음 · shelf-empty) | 2026-11-18T22:00:21+09:00 | 2026-11-18T22:01:46+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 9 · 마이 보강) | 2026-11-18T22:01:46+09:00 | 2026-11-18T22:03:56+09:00 | 2 | check-audit-output PASS · 판정 PASS (Major pc-28 · pc-29 · Minor 3) |
| structure-builder | /structure (pc-28~32 — 사용자 결정: 지금 읽는 중 → 읽는 책 탭 · summary-error · ?tab= 진입 표지) | 2026-11-18T22:08:16+09:00 | 2026-11-18T22:09:58+09:00 | 2 | check-contract PASS |
| ux-auditor | /audit precheck (회차 10) | 2026-11-18T22:09:58+09:00 | 2026-11-18T22:11:41+09:00 | 2 | check-audit-output PASS · 판정 PASS (pc-28~32 해결 · Major pc-33) |
| structure-builder | /structure (pc-33 — 읽는 중 권수 기준 PRD 정의로 · 코디네이터 배정 문구 오류 정정) | 2026-11-18T22:11:41+09:00 | 2026-11-18T22:12:13+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 11) | 2026-11-18T22:12:13+09:00 | 2026-11-18T22:13:12+09:00 | 1 | check-audit-output PASS · 판정 PASS (미해결 Major 0) |
| rules-builder | /rules (마이 보강 — ProfileShelfCard · ShelfSummary · 메뉴 두 묶음 · 1024 두 칸 · 카운트업 모션) | 2026-11-18T22:16:13+09:00 | 2026-11-18T22:22:43+09:00 | 6 | check-rules PASS · G3 재승인 대상 |
| ux-writer | /write-copy (마이 보강 — 내 서재 · 읽는 책 n권 · 묶음 제목 · shelf-empty · summary-error) | 2026-11-18T22:16:13+09:00 | 2026-11-18T22:17:45+09:00 | 2 | lint-copy PASS |
| prototype-builder | /build (빌드 라운드 33 — 마이 보강) | 2026-11-18T22:31:00+09:00 | 2026-11-18T22:49:47+09:00 | 19 | G4 — lint-tokens · lint-code-copy · check-coverage · capture PASS |
| ux-auditor | /audit final (검수 라운드 27 — 마이 보강) | 2026-11-18T22:49:56+09:00 | 2026-11-18T22:55:48+09:00 | 6 | check-audit-output PASS · 검수 FAIL (Major rv-105 · Minor rv-106~108) |
| rules-builder | /rules (반송 r27 — 프로필 면 컨테이너 쿼리 · summary-error 면 · 빈 책장 그림 · 주황 점 #d46b12) | 2026-11-18T22:56:09+09:00 | 2026-11-18T22:58:20+09:00 | 2 | check-rules PASS |
| prototype-builder | /build (빌드 라운드 34 — rv-105~108) | 2026-11-18T22:58:20+09:00 | 2026-11-18T23:19:29+09:00 | 21 | lint-tokens FAIL(stack.json 미등록 → 코디네이터 등록 뒤 PASS) · capture PASS |
| rules-builder | /rules (그림 폭 표기 x16+x6 정정) | 2026-11-18T23:19:34+09:00 | 2026-11-18T23:20:11+09:00 | 1 | check-rules PASS |
| ux-auditor | /audit final (검수 라운드 28 — 1차 배정) | 2026-11-18T23:20:11+09:00 | 2026-11-18T23:20:54+09:00 | 1 | 판정 안 함 — 캡처 해시 다름(코디네이터가 캡처 뒤 stack.json 수정) |
| prototype-builder | /build (재캡처만) | 2026-11-18T23:20:54+09:00 | 2026-11-18T23:30:38+09:00 | 10 | lint-tokens PASS · capture PASS |
| ux-auditor | /audit final (검수 라운드 28) | 2026-11-18T23:30:38+09:00 | 2026-11-18T23:36:33+09:00 | 6 | check-audit-output PASS · 검수 PASS (Minor rv-109 · rv-110) |
| rules-builder | /rules (rv-109 압축형 · rv-110 스켈레톤 높이 — custom-registry 오삭제 후 HEAD 기준 복원 · 코디네이터 대조 확인) | 2026-11-18T23:36:33+09:00 | 2026-11-18T23:41:56+09:00 | 5 | check-rules PASS |
| prototype-builder | /build (빌드 라운드 35 — rv-109 · rv-110) | 2026-11-18T23:41:56+09:00 | 2026-11-18T23:53:18+09:00 | 11 | lint-tokens · lint-code-copy · capture PASS · check-coverage G3 해시 FAIL(재승인 대상) |
| ux-auditor | /audit final (검수 라운드 29) | 2026-11-18T23:53:18+09:00 | 2026-11-18T23:57:59+09:00 | 5 | check-audit-output PASS · 검수 PASS (Minor rv-111 문서 정합) |
| rules-builder | /rules (rv-111 문서 정합 — 압축형 여백 · 칸 수치) | 2026-11-18T23:57:59+09:00 | 2026-11-18T23:58:51+09:00 | 2 | check-rules PASS · 코드 변경 없음 |
| general-purpose (QA 정책 · 코드 대조) | QA r1 — 정책표 · CC 대조 (하네스 밖 작업) | 2026-11-19T22:07:21+09:00 | 2026-11-19T22:20:17+09:00 | 13 | policy-matrix 84행 · CC 16건 · PQ 14건 |
| general-purpose (QA 책 관리) | QA r1 — 브라우저 시험 (모의) | 2026-11-19T22:07:21+09:00 | 2026-11-19T22:24:07+09:00 | 17 | 32 시나리오 · 실패 8 · IB 6건 |
| general-purpose (QA 계정 · 기타) | QA r1 — 브라우저 시험 (모의) | 2026-11-19T22:07:21+09:00 | 2026-11-19T22:26:18+09:00 | 19 | 28 시나리오 · 실패 5 · IA 5건 |
| general-purpose (QA 등록 · 검색) | QA r1 — 브라우저 시험 (모의) | 2026-11-19T22:07:21+09:00 | 2026-11-19T22:35:34+09:00 | 28 | 26 시나리오 · 실패 7 · IR 10건 |
| structure-builder | /structure (예스24 연동 · 출처 표기 · 서재 직접 검색) | 배정 시각 미측정 — 세션 기록으로 채움 | 2026-11-19T22:46:28+09:00 | — | check-contract PASS 9/9 || ux-auditor | /audit precheck (회차 12 · 예스24) | 2026-11-19T22:46:28+09:00 | 2026-11-19T22:50:17+09:00 | 4 | check-audit-output PASS · 검수 PASS (미해결 Major pc-34 · pc-35) |
| ux-auditor | /audit precheck (회차 12 · 예스24) | 2026-11-19T22:46:28+09:00 | 2026-11-19T22:50:17+09:00 | 4 | check-audit-output PASS · 검수 PASS (미해결 Major pc-34 · pc-35) |
| structure-builder | /structure (pc-34 ~ pc-40 · 출처 줄 범위 결정 반영) | 2026-11-19T22:50:17+09:00 | 2026-11-19T22:58:00+09:00 | 8 | check-contract PASS 9/9 || ux-auditor | /audit precheck (회차 13) | 2026-11-19T22:58:00+09:00 | 2026-11-19T23:00:19+09:00 | 2 | check-audit-output PASS · 검수 PASS (새 Minor pc-41) || structure-builder | /structure (pc-41 등록 목록 출처 줄) | 2026-11-19T23:00:19+09:00 | 2026-11-19T23:00:57+09:00 | 1 | check-contract PASS 9/9 || ux-auditor | /audit precheck (회차 14) | 2026-11-19T23:00:57+09:00 | 2026-11-19T23:02:45+09:00 | 2 | check-audit-output PASS · 검수 PASS (새 Minor pc-42) || structure-builder | /structure (pc-42 flows 정합) | 2026-11-19T23:02:45+09:00 | 2026-11-19T23:03:09+09:00 | 0 | check-contract PASS 9/9 || ux-auditor | /audit precheck (회차 15) | 2026-11-19T23:03:09+09:00 | 2026-11-19T23:05:25+09:00 | 3 | check-audit-output PASS · 검수 PASS (미해결 Minor pc-17 · pc-27 · pc-43) |
| ux-auditor | /audit precheck (회차 13) | 2026-11-19T22:58:00+09:00 | 2026-11-19T23:00:19+09:00 | 2 | check-audit-output PASS · 검수 PASS (새 Minor pc-41) |
| structure-builder | /structure (pc-41 등록 목록 출처 줄) | 2026-11-19T23:00:19+09:00 | 2026-11-19T23:00:57+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 14) | 2026-11-19T23:00:57+09:00 | 2026-11-19T23:02:45+09:00 | 2 | check-audit-output PASS · 검수 PASS (새 Minor pc-42) |
| structure-builder | /structure (pc-42 flows 정합) | 2026-11-19T23:02:45+09:00 | 2026-11-19T23:03:09+09:00 | 0 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 15) | 2026-11-19T23:03:09+09:00 | 2026-11-19T23:05:25+09:00 | 2 | check-audit-output PASS · 검수 PASS (미해결 Minor pc-17 · pc-27 · pc-43) |
| ux-writer | /write-copy (예스24 출처 · 일부 실패 · 구매 행선지) | 2026-11-19T23:09:28+09:00 | 2026-11-19T23:21:33+09:00 | 12 | lint-copy PASS 6/6 · 기존 값 변경 4 (병렬 배정) || rules-builder | /rules (예스24 출처 · partial-error · 구매 행선지) | 2026-11-19T23:09:28+09:00 | 2026-11-19T23:21:33+09:00 | 12 | check-rules PASS 15/15 · Custom 3 추가 (병렬 배정) |
| rules-builder | /rules (예스24 출처 · partial-error · 구매 행선지) | 2026-11-19T23:09:28+09:00 | 2026-11-19T23:21:33+09:00 | 12 | check-rules PASS 15/15 · Custom 3 추가 (ux-writer 와 병렬 배정) |
| rules-builder | /rules (38번 결정 반영 — 격자 서점 이름 · 고정 안내 · PageBanner) | 2026-11-19T23:22:44+09:00 | 2026-11-19T23:24:41+09:00 | 2 | check-rules --draft PASS 12/12 |
| prototype-builder | /build 라운드 36 (예스24 연동 · 서재 직접 검색) | 2026-11-19T23:25:16+09:00 | 2026-11-19T23:50:30+09:00 | 25 | capture PASS 9/9 (348장) · lint-tokens · lint-code-copy · check-coverage PASS |
| ux-auditor | /audit final (검수 라운드 30 · 예스24) | 2026-11-19T23:50:39+09:00 | 2026-11-19T23:58:05+09:00 | 7 | check-audit-output PASS · 검수 PASS (Minor rv-112 · rv-115) |
| structure-builder | /structure (QA 정책 결정 21건 반영 + PQ-02 대칭) | 배정 시각 미측정 — 세션 기록으로 채움 | 2026-11-20T00:15:58+09:00 | — | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 16 · QA 정책) | 2026-11-20T00:15:58+09:00 | 2026-11-20T00:21:05+09:00 | 5 | check-audit-output PASS · 검수 PASS (Major pc-44 · Minor 5) |
| structure-builder | /structure (pc-44 ~ pc-49) | 2026-11-20T00:21:05+09:00 | 2026-11-20T00:22:37+09:00 | 2 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 17) | 2026-11-20T00:22:37+09:00 | 2026-11-20T00:24:54+09:00 | 2 | check-audit-output PASS · 검수 PASS (Minor pc-50 · pc-51) |
| structure-builder | /structure (pc-50 · pc-51) | 2026-11-20T00:24:54+09:00 | 2026-11-20T00:25:22+09:00 | 0 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 18) | 2026-11-20T00:25:22+09:00 | 2026-11-20T00:26:40+09:00 | 2 | check-audit-output PASS · 검수 PASS (미해결 0) |
| ux-writer | /write-copy (QA 정책 문구 · 처리방침) | 2026-11-20T00:27:18+09:00 | 2026-11-20T00:40:51+09:00 | 14 | lint-copy PASS 6/6 · 기존 값 변경 3 (병렬 배정) |
| rules-builder | /rules (QA 정책 규칙 · rv-112 · rv-115) | 2026-11-20T00:27:18+09:00 | 2026-11-20T00:40:51+09:00 | 14 | check-rules --draft PASS 12/12 (병렬 배정) |
| ux-writer | /write-copy (처리방침 외부 제공 · 시행일 · 폐기 키 · 0권 문구) | 2026-11-20T00:40:55+09:00 | 2026-11-20T00:42:37+09:00 | 2 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (39번 a~e 결정 반영) | 2026-11-20T00:40:55+09:00 | 2026-11-20T00:42:37+09:00 | 2 | check-rules PASS 15/15 (병렬 배정) |
| prototype-builder | /build 라운드 37 (QA 정책 · 버그 · rv-112 · rv-115) | 2026-11-20T00:58:24+09:00 | 2026-11-20T01:27:24+09:00 | 29 | capture PASS 9/9 (388장) · check-coverage PASS 8/8 |
| ux-auditor | /audit final (검수 라운드 31) | 2026-11-20T01:27:28+09:00 | 2026-11-20T01:39:04+09:00 | 12 | check-audit-output PASS · 검수 FAIL (Major rv-116 · Minor 3) |
| structure-builder | /structure (rv-112 캡처 단계 manage-scroll-end) | 2026-11-20T01:39:08+09:00 | 2026-11-20T01:40:24+09:00 | 1 | check-contract PASS 9/9 (병렬 배정) |
| rules-builder | /rules (rv-116 날짜 묶음 금액 기준) | 2026-11-20T01:39:08+09:00 | 2026-11-20T01:40:24+09:00 | 1 | check-rules --draft FAIL (G2 해시만 — 재승인 대기) (병렬 배정) |
| prototype-builder | /build fix r1 (라운드 38 · rv-116 · 112 · 117 · 118) | 2026-11-20T08:42:42+09:00 | 2026-11-20T08:52:26+09:00 | 10 | capture PASS (388장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 32 · 수정 1/3) | 2026-11-20T08:52:36+09:00 | 2026-11-20T08:58:39+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 1 · rv-119) |
| structure-builder | /structure (QA 남은 항목 Q-18 대기 중복 토스트 · Q-19 조회 오류 보조 출구) | 2026-11-20T09:09:18+09:00 | 2026-11-20T09:10:16+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (19회차 · Q-18 · Q-19) | 2026-11-20T09:10:20+09:00 | 2026-11-20T09:12:17+09:00 | 2 | check-audit-output PASS · check-contract PASS · 미해결 Minor 2 (pc-52 · 53) (병렬 배정) |
| rules-builder | /rules (rv-119 연도 머리 0원 · 새 토스트 · scan-next 매핑) | 2026-11-20T09:10:20+09:00 | 2026-11-20T09:11:59+09:00 | 2 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| ux-writer | /write-copy (already-in-queue 토스트 · error scan-next 키 추가) | 2026-11-20T09:10:20+09:00 | 2026-11-20T09:10:55+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| structure-builder | /structure (사전 점검 pc-52 · pc-53) | 2026-11-20T09:12:23+09:00 | 2026-11-20T09:13:00+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (20회차) | 2026-11-20T09:13:03+09:00 | 2026-11-20T09:14:20+09:00 | 1 | check-audit-output PASS · check-contract PASS · 미해결 0 (병렬 배정) |
| rules-builder | /rules (토스트 한 번에 하나 · 교체 모션) | 2026-11-20T09:13:03+09:00 | 2026-11-20T09:13:36+09:00 | 1 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| prototype-builder | /build (라운드 39 · Q-18 · Q-19 · Q-25 · rv-119 · 토스트 교체) | 2026-11-20T09:18:13+09:00 | 2026-11-20T09:28:39+09:00 | 10 | capture PASS (392장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 33) | 2026-11-20T09:28:39+09:00 | 2026-11-20T09:32:01+09:00 | 3 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (미해결 0) |
| prototype-builder | /build (라운드 40 · index.html 머리 · 파비콘 · 링크 미리보기) | 2026-11-20T10:12:06+09:00 | 2026-11-20T10:16:00+09:00 | 4 | capture PASS (392장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 34) | 2026-11-20T10:16:04+09:00 | 2026-11-20T10:17:54+09:00 | 2 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (미해결 0) |
| structure-builder | /structure (PQ-05 개정 · 지난 평가 표시) | 2026-11-20T22:31:47+09:00 | 2026-11-20T22:33:14+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (21회차 · PQ-05) | 2026-11-20T22:33:17+09:00 | 2026-11-20T22:36:16+09:00 | 3 | check-audit-output PASS · 미해결 Minor 2 (pc-54 · 55) (병렬 배정) |
| rules-builder | /rules (PQ-05 지난 평가 줄 · 태그 · 전환 모션 + 문구 키 맞추기) | 2026-11-20T22:33:17+09:00 | 2026-11-20T22:37:35+09:00 | 4 | check-rules --draft FAIL (G2 해시만) (병렬 배정 · 문구 키 맞추기 후속 1회는 시각 미측정) |
| ux-writer | /write-copy (common.rating.past-label · past-tag · past-aria) | 2026-11-20T22:33:17+09:00 | 2026-11-20T22:34:15+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| structure-builder | /structure (pc-54 · pc-55) | 2026-11-20T22:36:16+09:00 | 2026-11-20T22:36:59+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (22회차) | 2026-11-20T22:36:59+09:00 | 2026-11-20T22:38:25+09:00 | 1 | check-audit-output PASS · 미해결 0 |
| prototype-builder | /build (라운드 41 · PQ-05 지난 평가 줄 · 태그 · 전환) | 2026-11-20T22:44:16+09:00 | 2026-11-20T22:56:33+09:00 | 12 | capture PASS (396장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 35 · PQ-05) | 2026-11-20T22:56:34+09:00 | 2026-11-20T23:03:47+09:00 | 7 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 2 · rv-125 · 126 규칙 문서) |
| structure-builder | /structure (모바일 책 관리 창 전체 화면) | 2026-11-22T11:02:58+09:00 | 2026-11-22T11:03:53+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (23회차) | 2026-11-22T11:03:57+09:00 | 2026-11-22T11:07:31+09:00 | 4 | check-audit-output PASS · 미해결 Major 2 · Minor 2 (pc-56~59) (병렬 배정) |
| ux-writer | /write-copy (위쪽 제목 줄 — 기존 키 확인) | 2026-11-22T11:03:57+09:00 | 2026-11-22T11:04:40+09:00 | 1 | 새 키 없음 · lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| rules-builder | /rules (모바일 전체 화면 창 · rv-125 · rv-126) | 2026-11-22T11:03:57+09:00 | 2026-11-22T11:11:40+09:00 | 8 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| structure-builder | /structure (pc-56 · 57 · 58) | 2026-11-22T11:07:39+09:00 | 2026-11-22T11:08:33+09:00 | 1 | check-contract PASS (병렬 배정) |
| ux-writer | /write-copy (ux-writing.project.md 31행 · pc-59) | 2026-11-22T11:07:39+09:00 | 2026-11-22T11:08:02+09:00 | 0 | 규칙 한 줄 수정 (병렬 배정) |
| ux-auditor | /audit precheck (24회차) | 2026-11-22T11:08:33+09:00 | 2026-11-22T11:11:20+09:00 | 3 | check-audit-output PASS · 미해결 Minor 2 (pc-60 · 61) |
| structure-builder | /structure (pc-60 · 61) | 2026-11-22T11:11:20+09:00 | 2026-11-22T11:11:57+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (25회차) | 2026-11-22T11:11:57+09:00 | 2026-11-22T11:14:09+09:00 | 2 | check-audit-output PASS · 미해결 0 |
| structure-builder | /structure (구매 링크 예스24 통일) | 2026-11-22T11:15:43+09:00 | 2026-11-22T11:16:35+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (26회차) | 2026-11-22T11:16:35+09:00 | 2026-11-22T11:20:02+09:00 | 3 | check-audit-output PASS · 미해결 Minor 4 (pc-62~65) (병렬 배정) |
| ux-writer | /write-copy (예스24 검색 키 3개 · 알라딘 키 폐기 표시) | 2026-11-22T11:16:35+09:00 | 2026-11-22T11:17:25+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만 · 결과 파일 쓰기 오류 1회) (병렬 배정) |
| rules-builder | /rules (구매 링크 예스24 · 채움 교차 페이드) | 2026-11-22T11:16:35+09:00 | 2026-11-22T11:18:04+09:00 | 1 | check-rules --draft FAIL (G2 해시만) (병렬 배정 · 키 맞추기 후속 1회 끝 11:18:16) |
| structure-builder | /structure (pc-62 · 63 · 64) | 2026-11-22T11:20:10+09:00 | 2026-11-22T11:20:56+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (27회차) | 2026-11-22T11:20:56+09:00 | 2026-11-22T11:22:46+09:00 | 2 | check-audit-output PASS · 미해결 0 |
| prototype-builder | /build (라운드 42 · 모바일 전체 화면 창 · 구매 링크 예스24 · 링크 채우기) | 2026-11-22T11:26:37+09:00 | 2026-11-22T11:48:27+09:00 | 22 | capture PASS (396장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 36) | 2026-11-22T11:48:29+09:00 | 2026-11-22T11:58:26+09:00 | 10 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 4 · rv-125 · 128 · 129 · 130) |
| structure-builder | /structure (정리 라운드 rv-128 + flows 30행 후속) | 2026-11-22T12:45:57+09:00 | 2026-11-22T12:47:01+09:00 | 1 | check-contract PASS (병렬 배정 · 후속 끝 시각은 보고 수신 기준) |
| rules-builder | /rules (정리 라운드 rv-125 · rv-129 + 38번 정정 후속) | 2026-11-22T12:45:57+09:00 | 2026-11-22T12:47:13+09:00 | 1 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| ux-auditor | /audit precheck (28회차) | 2026-11-22T12:47:01+09:00 | 2026-11-22T12:49:06+09:00 | 2 | check-audit-output PASS · 미해결 Minor 1 (pc-66) |
| structure-builder | /structure (pc-66) | 2026-11-22T12:49:06+09:00 | 2026-11-22T12:49:42+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (29회차) | 2026-11-22T12:49:42+09:00 | 2026-11-22T12:50:56+09:00 | 1 | check-audit-output PASS · 미해결 0 |
| prototype-builder | /build (라운드 43 · 정리 rv-130 · 살 책 첫 카드) | 2026-11-22T12:55:53+09:00 | 2026-11-22T13:06:01+09:00 | 10 | capture PASS (396장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 37 · 정리) | 2026-11-22T13:06:03+09:00 | 2026-11-22T13:10:44+09:00 | 5 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 1 · rv-131 문서) |
| structure-builder | /structure (외부 리뷰 1R to-be · 내 서재 구조 개편) | 2026-11-22T21:49:27+09:00 | 2026-11-22T21:52:44+09:00 | 3 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (30회차) | 2026-11-22T21:52:44+09:00 | 2026-11-22T21:59:44+09:00 | 7 | check-audit-output PASS · 미해결 Major 2 · Minor 4 (병렬 배정) |
| ux-writer | /write-copy (사고 싶은 책 · 지금 읽는 중) | 2026-11-22T21:52:44+09:00 | 2026-11-22T21:55:35+09:00 | 3 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| rules-builder | /rules (0-1절 · 밀도 5권 · 마이 줄 구분) | 2026-11-22T21:52:44+09:00 | 2026-11-22T22:01:37+09:00 | 9 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| structure-builder | /structure (pc-67 ~ 72) | 2026-11-22T21:59:51+09:00 | 2026-11-22T22:02:19+09:00 | 2 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (31회차) | 2026-11-22T22:02:19+09:00 | 2026-11-22T22:05:59+09:00 | 4 | check-audit-output PASS · 미해결 Minor 1 (pc-73 PRD — 코디네이터가 바로 고침) (병렬 배정) |
| prototype-builder | /build (라운드 44 · 외부 리뷰 1R to-be · 머리 56 반영) | 2026-11-22T22:13:14+09:00 | 2026-11-22T22:35:07+09:00 | 22 | capture PASS (412장) · check-coverage 대기 (G3 재승인 필요 — 머리 56 규칙 변경) |
| ux-auditor | /audit final (라운드 38 · to-be) | 2026-11-22T22:36:29+09:00 | 2026-11-22T22:46:13+09:00 | 10 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 7 · rv-133 ~ 140) |
| structure-builder | /structure (to-be 다듬기 · 반납 토스트 목적지) | 2026-11-22T22:47:10+09:00 | 2026-11-22T22:47:49+09:00 | 1 | check-contract PASS (병렬 배정) |
| ux-writer | /write-copy (반납 창 · 토스트 · rv-139 · rv-140 + 후속) | 2026-11-22T22:47:10+09:00 | 2026-11-22T22:48:27+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| rules-builder | /rules (rv-133 · 134 · 136 · 137 · 0-2절) | 2026-11-22T22:47:10+09:00 | 2026-11-22T22:50:39+09:00 | 3 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| ux-auditor | /audit precheck (32회차) | 2026-11-22T22:47:49+09:00 | 2026-11-22T22:51:33+09:00 | 4 | check-audit-output PASS · 미해결 Major 1 · Minor 2 |
| ux-writer | /write-copy (U+00A0 · 설정 묶음 제목) | 2026-11-22T22:50:39+09:00 | 2026-11-22T22:51:46+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) |
| structure-builder | /structure (pc-74 · 75 · 76) | 2026-11-22T22:51:33+09:00 | 2026-11-22T22:52:40+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (33회차) | 2026-11-22T22:52:40+09:00 | 2026-11-22T22:55:21+09:00 | 3 | check-audit-output PASS · 미해결 Minor 2 (병렬 배정) |
| rules-builder | /rules (반납 보기 강조 · 토스트 예외 + pc-77 맞춤 후속) | 2026-11-22T22:52:40+09:00 | 2026-11-22T22:57:15+09:00 | 5 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| structure-builder | /structure (pc-77 · 78) | 2026-11-22T22:55:21+09:00 | 2026-11-22T22:56:10+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (34회차) | 2026-11-22T22:56:10+09:00 | 2026-11-22T22:57:53+09:00 | 2 | check-audit-output PASS · 미해결 0 |
| prototype-builder | /build (라운드 45 · to-be 다듬기 · 반납 보기 강조) | 2026-11-22T23:11:03+09:00 | 2026-11-22T23:25:35+09:00 | 15 | capture PASS (416장) · check-coverage PASS |
| prototype-builder | /build (라운드 46 · to-be 브랜딩 · 마이 제외) | 2026-11-22T23:30:17+09:00 | 2026-11-22T23:43:16+09:00 | 13 | capture PASS (417) · lint-tokens FAIL · check-coverage FAIL (마이 되돌림 설계 변경 중 · G3 재승인 대기) |
| rules-builder | /rules (브랜딩 보강 0-3 + 마이 칸 후속) | 2026-11-22T23:25:06+09:00 | 2026-11-22T23:28:43+09:00 | 4 | check-rules --draft PASS |
| structure-builder | /structure (마이 as-is 되돌리기) | 2026-11-22T23:31:06+09:00 | 2026-11-22T23:32:12+09:00 | 1 | check-contract PASS (병렬 배정) |
| rules-builder | /rules (마이 as-is 되돌리기) | 2026-11-22T23:31:06+09:00 | 2026-11-22T23:35:17+09:00 | 4 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |
| ux-auditor | /audit precheck (35회차) | 2026-11-22T23:32:12+09:00 | 2026-11-22T23:35:07+09:00 | 3 | check-audit-output PASS · 미해결 Minor 2 |
| rules-builder | /rules (평가 선 아이콘 · 토큰 정정) | 2026-11-22T23:48:17+09:00 | 2026-11-22T23:49:29+09:00 | 1 | check-rules --draft FAIL (G2 해시만) |
| rules-builder | /rules (초록 줄이기 + 히스토리 중립 후속) | 2026-11-22T23:49:57+09:00 | 2026-11-22T23:57:47+09:00 | 8 | check-rules --draft FAIL (G2 해시만) |
| prototype-builder | /build (라운드 47 · 마이 as-is · 평가 선 아이콘 · 초록 줄이기) | 2026-11-23T00:00:44+09:00 | 2026-11-23T00:09:22+09:00 | 9 | capture PASS (416장) · check-coverage PASS · lint-tokens PASS |
| rules-builder | /rules (면 둘레 · 면 안 여백 2-1 + 캡처 메모 반영) | 2026-11-23T00:06:10+09:00 | 2026-11-23T00:11:54+09:00 | 6 | check-rules --draft PASS |
| prototype-builder | /build (라운드 48 · 시각 디테일 · 간격 · 로고 표식 · 표지 없는 자리) | 2026-11-23T00:13:41+09:00 | 2026-11-23T00:27:05+09:00 | 13 | capture PASS (416장) · check-coverage PASS · lint-tokens PASS |
| ux-auditor | /audit final (라운드 39 · to-be 시각 디테일) | 2026-11-23T00:27:16+09:00 | 2026-11-23T00:38:44+09:00 | 11 | check-audit-output PASS · 검수 PASS (Minor 6) · check-review FAIL (G3 재승인 대기) |
| rules-builder | /rules (books 머리 한 줄 광학 정렬 · 위계) | 2026-11-23T00:34:25+09:00 | 2026-11-23T00:35:56+09:00 | 2 | check-rules --draft PASS (병렬) |
| rules-builder | /rules (다듬기 2 · rv-141 · 142 · 144 · 145 · 143 규칙) | 2026-11-23T00:38:45+09:00 | 2026-11-23T00:40:14+09:00 | 1 | check-rules --draft PASS (병렬) |
| ux-writer | /write-copy (rv-146 설정 묶음 제목) | 2026-11-23T00:38:45+09:00 | 2026-11-23T00:39:18+09:00 | 1 | lint-copy PASS 6/6 (병렬) |
| prototype-builder | /build (라운드 49 · 다듬기 2 · 머리 한 줄 · 격자 표지 · 평가 칸 · 칩 스크롤) | 2026-11-23T00:42:19+09:00 | 2026-11-23T00:58:50+09:00 | 17 | capture PASS (416장 · 재실행 1) · check-coverage PASS |
| ux-auditor | /audit final (라운드 40 · to-be 다듬기 2) | 2026-11-23T00:58:56+09:00 | 2026-11-23T01:06:52+09:00 | 8 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor 2 · rv-147 · 148) |
| structure-builder | /structure (메인 상단 바 일관성) | 2026-11-23T21:52:10+09:00 | 2026-11-23T21:53:20+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (36회차) | 2026-11-23T21:53:20+09:00 | 2026-11-23T21:56:14+09:00 | 3 | check-audit-output PASS · 미해결 Minor 3 (병렬) |
| rules-builder | /rules (메인 상단 바 0-4 · 보고 지연 — 입력 대기 셸 2개) | 2026-11-23T21:53:20+09:00 | 2026-11-23T23:43:37+09:00 | 110 | check-rules --draft FAIL (G2 해시만) · 규칙 파일 22:06 저장 뒤 보고 없이 멈춤 → 재촉 후 보고 (병렬) |
| structure-builder | /structure (0-4 맞춤 · pc-79 · 81 · 82 · 참고 4) | 2026-11-23T23:43:37+09:00 | 2026-11-23T23:45:33+09:00 | 2 | check-contract PASS (병렬) |
| ux-writer | /write-copy (검색 · 등록 제목 키) | 2026-11-23T23:43:37+09:00 | 2026-11-23T23:44:34+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) (병렬) |
| ux-auditor | /audit precheck (37회차) | 2026-11-23T23:45:33+09:00 | 2026-11-23T23:47:35+09:00 | 2 | check-audit-output PASS · 미해결 0 (병렬) |
| rules-builder | /rules (진입점 FLIP 정리 + 태그 후속) | 2026-11-23T23:45:33+09:00 | 2026-11-23T23:47:54+09:00 | 2 | check-rules --draft FAIL (G2 해시만) (병렬) |
| prototype-builder | /build (라운드 50 · 메인 상단 바 일관성) | 2026-11-23T23:48:57+09:00 | 2026-11-24T00:34:25+09:00 | 45 | capture PASS (416장) · check-coverage PASS · lint-tokens PASS |
| ux-auditor | /audit final (라운드 41 · 상단 바) | 2026-11-24T00:34:29+09:00 | 2026-11-24T00:47:15+09:00 | 13 | check-audit-output PASS · 검수 FAIL (Major 1 rv-149 · Minor 2) |
| rules-builder | /rules (라운드 41 fix · rv-149 · 148 · 150) | 2026-11-24T00:47:16+09:00 | 2026-11-24T00:49:34+09:00 | 2 | check-rules PASS |
| prototype-builder | /build (라운드 51 · rv-149 등록 576 열) | 2026-11-24T08:56:02+09:00 | 2026-11-24T09:04:53+09:00 | 9 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 42 · 상단 바) | 2026-11-24T09:05:00+09:00 | 미측정 (세션 종료로 중단) | — | check-audit-output FAIL — 판정 파일 미갱신 · 재배정 |
| ux-auditor | /audit final (라운드 42 재배정 · 상단 바) | 2026-11-24T19:53:46+09:00 | 2026-11-24T19:57:32+09:00 | 4 | check-audit-output PASS · check-review PASS · 검수 PASS |
| structure-builder | /structure (리뷰 2라운드 · 소개 CTA · 로그인 · 읽는 중 구성) | 2026-11-24T20:13:13+09:00 | 2026-11-24T20:15:16+09:00 | 2 | check-contract PASS |
| ux-auditor | /audit precheck (회차 38 · 리뷰 2라운드) | 2026-11-24T20:15:17+09:00 | 2026-11-24T20:21:54+09:00 | 7 | check-audit-output PASS · 점검 PASS (Minor 6) |
| structure-builder | /structure (precheck 38 Minor 5건) | 2026-11-24T20:22:02+09:00 | 2026-11-24T20:23:27+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 39 · 재점검) | 2026-11-24T20:23:28+09:00 | 2026-11-24T20:25:18+09:00 | 2 | check-audit-output PASS · 점검 PASS (미해결 0) |
| ux-writer | /write-copy (리뷰 2라운드) | 2026-11-24T20:27:52+09:00 | 2026-11-24T20:29:03+09:00 | 1 | lint-copy PASS |
| rules-builder | /rules (리뷰 2라운드) | 2026-11-24T20:27:52+09:00 | 2026-11-24T20:35:11+09:00 | 7 | check-rules --draft PASS |
| prototype-builder | /build (라운드 52 · 리뷰 2라운드) | 2026-11-24T20:36:55+09:00 | 2026-11-24T20:53:28+09:00 | 17 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 43 · 리뷰 2라운드) | 2026-11-24T20:53:38+09:00 | 2026-11-24T20:58:51+09:00 | 5 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 3) |
| structure-builder | /structure (2-1 한 줄 평) | 2026-11-24T21:17:40+09:00 | 2026-11-24T21:22:56+09:00 | 5 | check-contract PASS |
| ux-auditor | /audit precheck (회차 40 · 한 줄 평) | 2026-11-24T21:22:56+09:00 | 2026-11-24T21:29:03+09:00 | 6 | check-audit-output PASS · 점검 PASS (Major 3 · Minor 5) |
| structure-builder | /structure (precheck 40 수정) | 2026-11-24T21:29:03+09:00 | 2026-11-24T21:34:52+09:00 | 6 | check-contract PASS |
| ux-auditor | /audit precheck (회차 41 · 한 줄 평 재점검) | 2026-11-24T21:34:58+09:00 | 2026-11-24T21:39:17+09:00 | 4 | check-audit-output PASS · 점검 PASS (미해결 Minor 3) |
| structure-builder | /structure (pc-97 · 98) | 2026-11-24T21:39:17+09:00 | 2026-11-24T21:40:17+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 42 · 한 줄 평) | 2026-11-24T21:40:18+09:00 | 2026-11-24T21:41:57+09:00 | 2 | check-audit-output PASS · 점검 PASS (미해결 Minor 1 · 코디네이터 정책표) |
| ux-writer | /write-copy (2-1 한 줄 평) | 2026-11-24T21:42:44+09:00 | 2026-11-24T21:45:42+09:00 | 3 | lint-copy PASS |
| rules-builder | /rules (2-1 한 줄 평) | 2026-11-24T21:42:44+09:00 | 2026-11-24T21:59:25+09:00 | 17 | check-rules --draft PASS · 사용자 결정 1건(50자 표시) |
| ux-writer | /write-copy (처리방침 보관 · 50자 두 줄 확인) | 2026-11-24T22:01:03+09:00 | 2026-11-24T22:01:55+09:00 | 1 | lint-copy FAIL — G2 승인 뒤 계약 변경(재승인 대기 · 문구 검사 5/5 통과) |
| structure-builder | /structure (50자 두 줄 표현) | 2026-11-24T22:01:03+09:00 | 2026-11-24T22:02:01+09:00 | 1 | check-contract PASS |
| rules-builder | /rules (50자 두 줄 · 키 정렬) | 2026-11-24T22:01:03+09:00 | 2026-11-24T22:10:26+09:00 | 9 | check-rules --draft FAIL — G2 승인 뒤 계약 변경(재승인 대기) · 나머지 11/11 |
| rules-builder | /rules (c-2 태블릿 패널 세 줄 · 이어서) | 2026-11-24T22:10:26+09:00 | 2026-11-24T22:11:06+09:00 | 1 | check-rules --draft FAIL — G2 재승인 대기만 |
| prototype-builder | /build (라운드 53 · 한 줄 평) | 2026-11-24T22:14:29+09:00 | 2026-11-24T22:49:00+09:00 | 35 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 44 · 한 줄 평) | 2026-11-24T22:49:15+09:00 | 2026-11-24T22:56:28+09:00 | 7 | check-audit-output PASS · 검수 FAIL (Major 1 rv-156 · Minor 6) |
| rules-builder | /rules (라운드 44 fix · rv-156 · rv-155) | 2026-11-24T22:56:29+09:00 | 2026-11-24T23:01:54+09:00 | 5 | check-rules PASS |
| prototype-builder | /build (라운드 54 · 한 줄 평 fix) | 2026-11-24T23:04:04+09:00 | 2026-11-24T23:18:00+09:00 | 14 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 45 · 한 줄 평 재검수) | 2026-11-24T23:18:01+09:00 | 2026-11-24T23:23:14+09:00 | 5 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 4) |
| rules-builder | /rules (정리 라운드 r46 · rv-151 · 152 · 153 · 159) | 2026-11-24T23:40:17+09:00 | 2026-11-24T23:42:36+09:00 | 미측정(배정 시각을 따로 재지 않음 — 목록 조회 시각으로 대신) | check-rules FAIL — G2 해시 불일치(줄바꿈 변환) · 나머지 14/15 |
| rules-builder | /rules (r46 서재 머리 로고 표식) | 2026-11-24T23:49:37+09:00 | 2026-11-24T23:51:02+09:00 | 1 | check-rules PASS |
| prototype-builder | /build (라운드 55 · 정리 r46 + 표식) | 2026-11-24T23:46:22+09:00 | 2026-11-25T00:01:33+09:00 | 15 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 46 · 정리 r46) | 2026-11-25T00:01:49+09:00 | 2026-11-25T00:07:58+09:00 | 6 | check-audit-output PASS · check-review PASS · 검수 PASS (미해결 0) |
| structure-builder | /structure (의견 남기기 이벤트 안내) | 2026-11-25T14:58:20+09:00 | 2026-11-25T14:59:21+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 43 · 이벤트 안내) | 2026-11-25T14:59:22+09:00 | 2026-11-25T15:02:38+09:00 | 3 | check-audit-output PASS · 점검 PASS (Major 2 · Minor 2) |
| structure-builder | /structure (precheck 43 수정) | 2026-11-25T15:02:51+09:00 | 2026-11-25T15:03:46+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 44 · 재점검) | 2026-11-25T15:03:46+09:00 | 2026-11-25T15:05:22+09:00 | 2 | check-audit-output PASS · 점검 PASS (미해결 Minor 1) |
| ux-writer | /write-copy (이벤트 안내 · 처리방침 7항) | 2026-11-25T15:07:17+09:00 | 2026-11-25T15:08:46+09:00 | 1 | lint-copy PASS · 안내 본문 약 105자(3줄 초과 우려) |
| rules-builder | /rules (이벤트 안내 1-14절) | 2026-11-25T15:07:17+09:00 | 2026-11-25T15:16:22+09:00 | 9 | check-rules PASS · 360 에서 4줄 실측(사용자 결정 51번) |
| ux-writer | /write-copy (안내 82자 · 시행일 2026.11.26.) | 2026-11-25T15:16:22+09:00 | 2026-11-25T15:17:38+09:00 | 1 | lint-copy PASS |
| prototype-builder | /build (라운드 56 · 이벤트 안내) | 2026-11-25T15:20:42+09:00 | 2026-11-25T15:31:15+09:00 | 11 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 47 · 이벤트 안내) | 2026-11-25T15:31:27+09:00 | 2026-11-25T15:36:14+09:00 | 5 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 4) |
| ux-writer | /write-copy (rv-160 · 161) | 2026-11-25T15:44:44+09:00 | 2026-11-25T15:45:06+09:00 | 0 | lint-copy PASS |
| rules-builder | /rules (rv-162 · 키보드 기준 368) | 2026-11-25T15:44:44+09:00 | 2026-11-25T15:46:26+09:00 | 2 | check-rules PASS |
| prototype-builder | /build (라운드 57 · 이벤트 안내 수정) | 2026-11-25T16:10:02+09:00 | 2026-11-25T16:18:32+09:00 | 8 | capture PASS · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 48 · 이벤트 안내 재검수) | 2026-11-25T16:18:33+09:00 | 2026-11-25T16:23:23+09:00 | 5 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 3) |
| structure-builder | /structure (정리 r49 · rv-163 · pc-105) | 2026-11-25T16:30:59+09:00 | 2026-11-25T16:31:37+09:00 | 1 | check-contract PASS |
| rules-builder | /rules (정리 r49 · rv-164 · rv-165) | 2026-11-25T16:30:59+09:00 | 2026-11-25T16:31:46+09:00 | 1 | check-rules --draft FAIL — G2 재승인 대기(구조 변경) · 나머지 통과 |
| ux-auditor | /audit precheck (회차 45 · 정리 r49) | 2026-11-25T16:31:38+09:00 | 2026-11-25T16:34:18+09:00 | 3 | check-audit-output PASS · 점검 PASS (Minor 2) |
| structure-builder | /structure (pc-106 · 107) | 2026-11-25T16:34:19+09:00 | 2026-11-25T16:34:54+09:00 | 1 | check-contract PASS |
| ux-auditor | /audit precheck (회차 46 · 재점검) | 2026-11-25T16:34:55+09:00 | 2026-11-25T16:36:40+09:00 | 2 | check-audit-output PASS · 점검 PASS (미해결 0) |
| prototype-builder | /build (라운드 58 · 정리 r49) | 2026-11-25T16:39:00+09:00 | 2026-11-25T16:46:49+09:00 | 8 | capture PASS 9/9 · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (라운드 49 · 정리 r49) | 2026-11-25T16:47:00+09:00 | 2026-11-25T16:50:18+09:00 | 3 | check-audit-output PASS · check-review PASS · 검수 PASS (미해결 0 · 전 항목 5점) |
| prototype-builder | /build (스킬 · r50 Codex 리뷰 — 지적 목록 입력 없음) | 미측정 | 미측정 | — | 입력 없어 멈춤 · 수정 없음 (지적을 design/06-qa/2026-11-25-codex-review/issues.md 로 만든 뒤 재배정) |
| prototype-builder | /build (r50 · Codex 리뷰 6건 CR-01 · 02 · 03 · 06 · 08 · 09) | 2026-11-25T22:41:06+09:00 | 2026-11-25T22:55:18+09:00 | 14 | capture PASS (476장) · lint-tokens PASS · check-coverage FAIL(G3 해시 — design-rules.md CRLF 변환만, 내용 같음) → LF 복원 뒤 PASS |
| ux-auditor | /audit final (라운드 50 · 정리 r50 Codex 리뷰) | 2026-11-25T22:55:45+09:00 | 2026-11-25T22:59:29+09:00 | 4 | check-audit-output PASS · check-review PASS · check-coverage PASS · 검수 PASS (미해결 0 · 전 항목 5점) |
| reference-collector | /collect (2-2a 메모 · 유아이볼 S1~S5) | 2026-11-26T22:02:13+09:00 | 2026-11-26T22:05:02+09:00 | 3 | check-research PASS · raw 053~066 (14장) |
| research-analyst | /analyze (2-2a 메모 · memo-references.md) | 2026-11-26T22:05:05+09:00 | 2026-11-26T22:09:20+09:00 | 4 | check-research PASS (memo-references.md 는 게이트 검사 대상 아님) · 패턴 MEMO-P01~P19 · 검토 제안 1 |
| reference-collector | /collect (2-2a 메모 2차 · G1~G9 범위 확대) | 2026-11-26T22:09:39+09:00 | 2026-11-26T22:12:18+09:00 | 3 | check-research PASS · raw 067~076 (10장) |
| reference-collector | /collect (2-2a 메모 3차 · notion · evernote 사이트 캡처) | 2026-11-26T22:14:52+09:00 | 2026-11-26T22:17:30+09:00 | 3 | capture-refs FAIL(앞 수집 5장 403·캡차 — 범위 밖) · 새 4장 성공 · check-research PASS |
| research-analyst | /analyze (2-2a 메모 보강 · 2차 + 3차 반영) | 2026-11-26T22:12:20+09:00 | 2026-11-26T22:20:44+09:00 | 8 | memo-references.md 갱신 (게이트 검사 대상 아님) · 패턴 P01~P31 · 검토 제안 1 유지 |
| structure-builder | /structure (2-2a 메모 · memo-list · memo-edit · 겹침 12 · F5d~F5h) | 2026-11-26T22:27:56+09:00 | 2026-11-26T22:35:02+09:00 | 7 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 47 · 2-2a 메모) | 2026-11-26T22:35:19+09:00 | 2026-11-26T22:43:36+09:00 | 8 | check-audit-output PASS · check-contract FAIL (미해결 Critical 1 pc-108) · 검수 FAIL (C1 · M6 · m10) |
| structure-builder | /structure (2-2a 메모 수정 · 사전 점검 47 pc-108~124) | 2026-11-26T22:48:43+09:00 | 2026-11-26T22:54:24+09:00 | 6 | check-contract FAIL 8/9 (재점검 전 pc-108 open · 형식 항목 모두 통과) |
| ux-auditor | /audit precheck (회차 48 · 2-2a 메모 재점검) | 2026-11-26T22:54:25+09:00 | 2026-11-26T22:59:36+09:00 | 5 | check-audit-output PASS · check-contract PASS · 검수 PASS (pc-108~124 해결 · 새 Minor 4) |
| structure-builder | /structure (2-2a 메모 Minor · pc-126~128) | 2026-11-26T22:59:50+09:00 | 2026-11-26T23:02:35+09:00 | 3 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 49 · 2-2a 메모 Minor 확인) | 2026-11-26T23:02:39+09:00 | 2026-11-26T23:05:27+09:00 | 3 | check-audit-output PASS · check-contract PASS · 검수 PASS (pc-125~128 해결 · 새 Minor 2) |
| structure-builder | /structure (2-2a 메모 Minor · pc-129 · pc-130 · G2 뒤 수정 라운드) | 2026-11-26T23:36:29+09:00 | 2026-11-26T23:37:41+09:00 | 1 | check-contract PASS (9/9) · G2 재승인 대상 |
| ux-writer | /write-copy (2-2a 메모 · 76칸 · 193키) | 2026-11-26T23:36:29+09:00 | 2026-11-26T23:41:00+09:00 | 5 | lint-copy FAIL 5/6 (G2 해시만 · 재승인 대기) (병렬 배정) |
| rules-builder | /rules (2-2a 메모 · design-rules 1-15 · Custom 2 · 소스 5 배치) | 2026-11-26T23:36:29+09:00 | 2026-11-26T23:52:35+09:00 | 16 | check-rules --draft FAIL 11/12 (G2 해시만) (병렬 배정) |
| structure-builder | /structure (2-2a 메모 · 저장 아래 고정 · 두 줄 제목 반영) | 2026-11-27T00:26:10+09:00 | 2026-11-27T00:27:20+09:00 | 1 | check-contract PASS (9/9) (병렬 배정) |
| ux-writer | /write-copy (2-2a 메모 후속 · 모드 제목 · 남은 날 · 키 대조) | 2026-11-27T00:26:10+09:00 | 2026-11-27T00:28:49+09:00 | 3 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| ux-auditor | /audit precheck (회차 50 · G2 뒤 수정 확인) | 2026-11-27T00:29:31+09:00 | 2026-11-27T00:33:00+09:00 | 4 | check-audit-output PASS · check-contract PASS · 검수 PASS (pc-129 · 130 해결 · 새 Minor 2 pc-131 · 132) (병렬 배정) |
| structure-builder | /structure (2-2a 메모 · pc-131 · pc-132) | 2026-11-27T00:33:06+09:00 | 2026-11-27T00:33:43+09:00 | 1 | check-contract PASS (9/9) |
| rules-builder | /rules (2-2a 메모 후속 · 문구 키 약 270건 맞춤 · 결정 반영) | 2026-11-27T00:29:13+09:00 | 2026-11-27T00:36:27+09:00 | 7 | check-rules --draft FAIL (G2 해시만) |
| ux-writer | /write-copy (2-2a 메모 · 규칙 불일치 정리) | 2026-11-27T00:36:31+09:00 | 2026-11-27T00:38:02+09:00 | 2 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| ux-auditor | /audit precheck (회차 51 · pc-131 · 132 확인) | 2026-11-27T00:36:31+09:00 | 2026-11-27T00:38:54+09:00 | 2 | check-audit-output PASS · check-contract PASS · 검수 PASS (새 Minor 1 pc-133) (병렬 배정) |
| rules-builder | /rules (2-2a 메모 · 새 토스트 키 · pc-133 seed-map 요소) | 2026-11-27T00:38:05+09:00 | 2026-11-27T00:39:49+09:00 | 2 | check-rules --draft FAIL (G2 해시만) |
| structure-builder | /structure (2-2a 메모 · pc-133 · 키 이름 정리) | 2026-11-27T00:39:07+09:00 | 2026-11-27T00:39:54+09:00 | 1 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 52 · pc-133 확인) | 2026-11-27T00:39:55+09:00 | 2026-11-27T00:41:12+09:00 | 1 | check-audit-output PASS · check-contract PASS · 검수 PASS (새 Minor 1 pc-134 — 규칙 쪽) |
| rules-builder | /rules (2-2a 메모 · pc-134) | 2026-11-27T00:41:20+09:00 | 2026-11-27T00:41:56+09:00 | 1 | check-rules --draft FAIL (G2 해시만) |
| prototype-builder | /build (2-2a 메모 구현 · memo-list · memo-edit · 마이그레이션 파일) | 2026-11-27T00:45:32+09:00 | 2026-11-27T01:38:00+09:00 | 52 | capture PASS (616장) · check-coverage PASS · lint-tokens PASS · lint-code-copy PASS |
| ux-auditor | /audit final (라운드 51 · 2-2a 메모 첫 검수) | 2026-11-27T01:38:05+09:00 | 2026-11-27T01:51:38+09:00 | 14 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL (Major 2 · Minor 11 · 일관성 3 · 사용성 3) |
| ux-writer | /write-copy (검수 51 · rv-177 · rv-178) | 2026-11-27T01:51:55+09:00 | 2026-11-27T01:52:39+09:00 | 1 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (검수 51 · rv-171 · 174 · 175 · 176 · 179) | 2026-11-27T01:51:55+09:00 | 2026-11-27T04:17:26+09:00 (실패 확인) | — | 에이전트 멈춤(600초 진행 없음 · 감시 종료) · 파일 변경 없음 → 재배정 |
| rules-builder | /rules (검수 51 재배정 · rv-166~176 · 179) | 2026-11-27T08:47:13+09:00 | 2026-11-27T08:50:21+09:00 | 3 | check-rules --draft PASS |
| prototype-builder | /build (수정 1/3 · 검수 51 fix · SQL unhold_notes) | 2026-11-27T08:51:02+09:00 | 2026-11-27T09:04:24+09:00 | 13 | capture PASS (616장) · lint-tokens PASS · check-coverage FAIL (G3 재승인 대기) |
| rules-builder | /rules (요소명 memo-kind-quote 맞춤) | 2026-11-27T09:04:33+09:00 | 2026-11-27T09:05:06+09:00 | 1 | check-rules --draft PASS |
| ux-auditor | /audit final (라운드 52 · 메모 수정 1/3 재검수) | 2026-11-27T09:06:06+09:00 | 2026-11-27T09:12:10+09:00 | 6 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 4 · 미해결 Critical/Major 0) |
| structure-builder | /structure (메모 모아 보기 · 기록 있음 필터 · history 8 · books 2) | 2026-11-27T09:14:32+09:00 | 2026-11-27T09:18:17+09:00 | 4 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 53 · 메모 모아 보기) | 2026-11-27T09:18:26+09:00 | 2026-11-27T09:25:18+09:00 | 7 | check-audit-output PASS · check-contract PASS · 검수 PASS (Major 2 · Minor 4) |
| structure-builder | /structure (모아 보기 수정 · pc-135~140) | 2026-11-27T09:25:33+09:00 | 2026-11-27T09:27:10+09:00 | 2 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 54 · 모아 보기 재점검) | 2026-11-27T09:27:17+09:00 | 2026-11-27T09:28:49+09:00 | 2 | check-audit-output PASS · check-contract PASS · 검수 PASS (새 Minor 1 pc-141) |
| ux-writer | /write-copy (모아 보기 · rv-181 토스트 16키) | 2026-11-27T09:29:34+09:00 | 2026-11-27T09:32:27+09:00 | 3 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (모아 보기 1-16 · rv-180~183 · Custom MemoFeedCard) | 2026-11-27T09:29:34+09:00 | 2026-11-27T09:42:39+09:00 | 13 | check-rules --draft PASS 12/12 (병렬 배정) |
| prototype-builder | /build (수정 2/3 · 모아 보기 · 기록 있음 필터 · rv-180~183 · pc-141) | 2026-11-27T09:43:22+09:00 | 2026-11-27T10:19:49+09:00 | 36 | capture PASS (700장) · check-coverage PASS · lint-tokens PASS · lint-code-copy PASS (재작업 1) |
| ux-auditor | /audit final (라운드 53 · 수정 2/3 재검수) | 2026-11-27T10:20:01+09:00 | 2026-11-27T10:27:35+09:00 | 8 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 4 rv-184~187) |
| rules-builder | /rules (수정 3/3 · rv-184~187) | 2026-11-27T10:31:13+09:00 | 2026-11-27T10:33:36+09:00 | 2 | check-rules --draft PASS |
| ux-writer | /write-copy (book-manage-back-aria 1키) | 2026-11-27T10:33:42+09:00 | 2026-11-27T10:34:02+09:00 | 0 | lint-copy PASS 6/6 |
| prototype-builder | /build (수정 3/3 · rv-184~187) | 2026-11-27T10:48:39+09:00 | 2026-11-27T11:04:50+09:00 | 16 | capture PASS (700장) · check-coverage PASS · lint-tokens PASS |
| ux-auditor | /audit final (라운드 54 · 수정 3/3 재검수) | 2026-11-27T11:04:55+09:00 | 2026-11-27T11:11:45+09:00 | 7 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 3 rv-188~190 → 다음 라운드) |
| (코디네이터) | 운영 DB 적용 20261127000000_book_notes.sql (db push · dry-run 확인 뒤 · 사용자 동의 A안) | 2026-11-27T11:14:27+09:00 | 2026-11-27T11:14:50+09:00 | 0 | 적용 1건 · 읽기 전용 확인(표 2 · RLS · 정책 5 · 함수 8 · 트리거 4 · anon 빈 결과) |
| ux-writer | /write-copy (처리방침 시행일 2026.11.27.) | 2026-11-27T11:15:15+09:00 | 2026-11-27T11:15:41+09:00 | 0 | lint-copy PASS 6/6 |
| prototype-builder | /build (배포 직전 재캡처 · 코드 변경 없음) | 2026-11-27T11:17:26+09:00 | 2026-11-27T11:24:51+09:00 | 7 | capture PASS (700장) · check-coverage PASS |
| ux-auditor | /audit final (라운드 55 · 배포 직전 확인 · legal 시행일) | 2026-11-27T11:25:00+09:00 | 2026-11-27T11:25:49+09:00 | 1 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 3 이어받음) |
| structure-builder | /structure (메모 챕터 · 입력 다듬기 · 새 상태 3 · sort-position) | 2026-11-27T11:41:55+09:00 | 2026-11-27T11:44:10+09:00 | 2 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 55 · 챕터 · 입력 다듬기) | 2026-11-27T11:44:19+09:00 | 2026-11-27T11:51:15+09:00 | 7 | check-audit-output PASS · check-contract PASS · 검수 PASS (Major 3 · Minor 4) |
| structure-builder | /structure (챕터 칩 · 점검 55 pc-142~148) | 2026-11-27T11:53:01+09:00 | 2026-11-27T11:56:39+09:00 | 4 | check-contract PASS (9/9) |
| structure-builder | /structure (위치 순 보정 · 숫자 뼈대) | 2026-11-27T11:56:45+09:00 | 2026-11-27T11:57:17+09:00 | 1 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 56 · 챕터 칩 재점검) | 2026-11-27T11:57:26+09:00 | 2026-11-27T12:03:07+09:00 | 6 | check-audit-output PASS · check-contract PASS · 검수 PASS (pc-142~148 해결 · 새 Minor 4) |
| structure-builder | /structure (챕터 Minor pc-149~152) | 2026-11-27T12:03:20+09:00 | 2026-11-27T12:05:59+09:00 | 3 | check-contract PASS (9/9) |
| ux-writer | /write-copy (챕터 · 칩 · 위치 순 · 약 100키) | 2026-11-27T12:43:13+09:00 | 2026-11-27T12:47:55+09:00 | 5 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (챕터 · 칩 · 입력 다듬기 1-15 E2) | 2026-11-27T12:43:13+09:00 | 2026-11-27T12:56:13+09:00 | 13 | check-rules --draft PASS 12/12 (병렬 배정) |
| ux-writer | /write-copy (챕터 자리글자 「3장 (선택)」) | 2026-11-27T12:57:23+09:00 | 2026-11-27T12:57:41+09:00 | 0 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (포커스 선 앱 전체 0-5 · 54 결정 표시) | 2026-11-27T12:57:23+09:00 | 2026-11-27T12:58:57+09:00 | 2 | check-rules --draft PASS 12/12 (병렬 배정) |
| prototype-builder | /build (챕터 · 칩 · 입력 다듬기 · 포커스 선 · chapter 마이그레이션 파일) | 2026-11-27T13:16:16+09:00 | 2026-11-27T14:04:50+09:00 | 49 | capture PASS (720장 · 3회째) · check-coverage PASS · lint-tokens PASS · unit 16/16 |
| ux-auditor | /audit final (라운드 56 · 챕터 · 입력 다듬기) | 2026-11-27T14:05:02+09:00 | 2026-11-27T14:16:26+09:00 | 11 | check-audit-output PASS · check-review PASS · 검수 PASS (새 Minor 2 rv-191 · 192) |
| prototype-builder | /build (rv-191 미리 채움 기준) | 2026-11-27T14:24:35+09:00 | 2026-11-27T14:35:20+09:00 | 11 | capture PASS (720장) · check-coverage PASS · unit 18/18 |
| ux-auditor | /audit final (라운드 57 · rv-191 확인) | 2026-11-27T14:35:29+09:00 | 2026-11-27T14:37:02+09:00 | 2 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 4) |
| (코디네이터) | 운영 DB 적용 20261127010000_book_notes_chapter.sql (dry-run 뒤 · 사용자 동의) | 2026-11-27T14:42:14+09:00 | 2026-11-27T14:42:40+09:00 | 0 | 적용 1건 · 읽기 전용 확인(열 · 체크 · 인덱스 · 함수 2 · 기존 26건 그대로) |
| structure-builder | /structure (기록 토글 · 칩 줄 상태만 · filter-record-with-status) | 2026-11-27T14:53:56+09:00 | 2026-11-27T14:56:24+09:00 | 2 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (회차 57 · 기록 토글) | 2026-11-27T14:56:35+09:00 | 2026-11-27T15:01:28+09:00 | 5 | check-audit-output PASS · check-contract PASS · 검수 PASS (Minor 4 pc-153~156) |
| structure-builder | /structure (기록 토글 Minor pc-153~156 · filter-record-scrolled) | 2026-11-27T15:01:41+09:00 | 2026-11-27T15:02:57+09:00 | 1 | check-contract PASS (9/9) |
| ux-writer | /write-copy (기록 토글 · 추가 17 · 삭제 1) | 2026-11-27T15:08:34+09:00 | 2026-11-27T15:10:13+09:00 | 2 | lint-copy PASS 6/6 (병렬 배정) |
| rules-builder | /rules (기록 토글 · 1-16 I 재작성 · 0-5a focus-visible · RecordFilterToggle) | 2026-11-27T15:08:34+09:00 | 2026-11-27T15:17:43+09:00 (알림 직후 측정 · 조금 늦음) | — | check-rules --draft PASS (병렬 배정) |
| rules-builder | /rules (기록 토글 켜짐 B 진한 중립) | 2026-11-27T15:19:49+09:00 | 2026-11-27T15:21:37+09:00 | 2 | check-rules --draft PASS |
| prototype-builder | /build (기록 토글 · RecordFilterToggle · 포커스 링 focus-visible) | 2026-11-27T15:23:18+09:00 | 2026-11-27T15:45:06+09:00 | 22 | capture PASS (732장 · 1회) · check-coverage PASS · lint-tokens PASS |
| ux-auditor | /audit final (라운드 58 · 기록 토글) | 2026-11-27T15:45:18+09:00 | 2026-11-27T15:53:18+09:00 | 8 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL (Major 2 rv-193 · 194 · 사용성 2) |
| rules-builder | /rules (기록 토글 수정 1/3 · rv-193~196) | 2026-11-27T15:53:31+09:00 | 2026-11-27T15:58:56+09:00 | 5 | check-rules --draft PASS 12/12 |
| prototype-builder | /build (기록 토글 수정 1/3 · rv-193~196) | 2026-11-27T15:59:09+09:00 | 2026-11-27T16:19:30+09:00 | 20 | capture PASS (732장) · lint-tokens PASS(재작업 1) · check-coverage FAIL(G3 재승인 대기) |
| ux-auditor | /audit final (라운드 59 · 기록 토글 수정 1 재검수) | 2026-11-27T16:22:10+09:00 | 2026-11-27T16:29:46+09:00 | 8 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL (Major 1 rv-197 · Minor rv-198) |
| prototype-builder | /build (기록 토글 수정 2/3 · rv-197 · 198) | 2026-11-27T16:29:57+09:00 | 2026-11-27T16:39:03+09:00 | 9 | capture PASS · check-coverage PASS · lint-tokens PASS |
| ux-auditor | /audit final (라운드 60 · 기록 토글 수정 2 재검수) | 2026-11-27T16:39:11+09:00 | 2026-11-27T16:40:51+09:00 | 2 | check-audit-output PASS · check-review PASS · 검수 PASS (Minor 3 이어받음) |
| reference-collector | /collect (메모 디자인 레퍼런스 V1~V7 · raw 081~092) | 2026-11-27T22:58:51+09:00 | 2026-11-27T23:01:17+09:00 | 2 | check-research PASS · 12장 (병렬 배정) |
| research-analyst | /analyze (메모 디자인 레퍼런스 · MD-P01~P22) | 2026-11-27T23:01:29+09:00 | 2026-11-27T23:06:08+09:00 | 5 | memo-design-references.md (게이트 검사 대상 아님) · check-research PASS |
| ux-auditor | /audit (메모 흐름 디자인 퀄리티 검수 회차 1 · 248장) | 2026-11-27T22:58:51+09:00 | 2026-11-27T23:14:06+09:00 | 15 | review.md · crops 43 · 지적 36(Major 21 · Minor 15) · 게이트 판정 아님 (병렬 배정) |
| rules-builder | /rules (메모 흐름 A/B 시안 memo-a · memo-b) | 2026-11-27T23:14:27+09:00 | 2026-11-27T23:39:27+09:00 | 25 | check-rules --draft PASS · capture --preview 48/48 + 보조 46장 |
| rules-builder | /rules (메모 A/B 시안 2D 그림 3개 연결 · 재캡처) | 2026-11-27T23:40:21+09:00 | 2026-11-27T23:45:20+09:00 | 5 | capture --preview 48/48 PASS · 시안 해시 sha256:638b50a3… · 보조 8장 |
| rules-builder | /rules (A/B 시안 정리 · 메모 지적 반영 규칙 — 5건 + 작은 결함 묶음 + 정렬 드롭다운) | 2026-11-27T23:50:27+09:00 | 2026-11-28T00:02:19+09:00 | 12 | check-rules --draft FAIL 11/12 (G2 승인 해시 — 구조 변경 대기) · capture --preview 10/10 PASS · 시안 해시 sha256:a7b1376a… |
| structure-builder | /structure (메모 정렬 시트 → 드롭다운 · overlay kind popover) | 2026-11-27T23:58:17+09:00 | 2026-11-27T23:59:20+09:00 | 1 | check-contract PASS (9/9) |
| ux-auditor | /audit precheck (메모 정렬 드롭다운) | 2026-11-27T23:59:23+09:00 | 2026-11-28T00:03:10+09:00 | 4 | check-audit-output PASS · 검수 판정 PASS (회차 58 · Minor 3 pc-157~159) |
| ux-writer | /write-copy (md-17 챕터 · 쪽수 라벨 · 자리표시 · 정렬 메뉴 이름) | 2026-11-28T00:02:24+09:00 | 2026-11-28T00:03:19+09:00 | 1 | lint-copy FAIL 5/6 (G2 승인 해시 — 구조 변경 대기) · content.json 기존 값 변경 4키 × 11상태 |
| prototype-builder | /build (메모 다듬기 — 지적 5건 + 작은 결함 묶음 + 정렬 드롭다운) | 2026-11-28T00:21:07+09:00 | 2026-11-28T01:11:27+09:00 | 50 | tsc · eslint 0 · lint-tokens · lint-code-copy · check-coverage PASS · capture 9/9 PASS 732장 · sha256:14c7bfa9… · 규칙과 다른 값 2(칩 안 여백 16 · overflowPadding 8) |
| rules-builder | /rules (구현 실측 2건 규칙 맞춤 — 칩 라벨 여백 · overflowPadding) | 2026-11-28T01:11:31+09:00 | 2026-11-28T01:12:38+09:00 | 1 | check-rules PASS 15/15 · G3 재승인 대상 |
| ux-auditor | /audit final (round 61 · 메모 다듬기) | 2026-11-28T01:12:41+09:00 | 2026-11-28T01:21:12+09:00 | 8 | check-audit-output PASS · check-review FAIL 8/11 · 검수 판정 FAIL (5·3·5·4·5·5 · Major rv-200 · Minor rv-199) |
| rules-builder | /rules (fix r61 rv-199 쓰던 글 표시 outline) | 2026-11-28T01:21:16+09:00 | 2026-11-28T01:22:04+09:00 | 1 | check-rules PASS · G3 재승인 대상 |
| prototype-builder | /build (fix r61 — rv-200 한 줄 평 안내 줄바꿈 · rv-199 쓰던 글 표시) | 2026-11-28T01:22:05+09:00 | 2026-11-28T01:33:45+09:00 | 12 | tsc · eslint · lint-tokens · lint-code-copy PASS · check-coverage FAIL 7/8 (G3 승인 해시) · capture 9/9 PASS · sha256:feecb629… · rv-200 원인 = 개발 서버가 옛 CSS 를 내줌(touch 로 해결) |
| ux-auditor | /audit final (round 62 · fix r61 재검수) | 2026-11-28T01:33:56+09:00 | 2026-11-28T01:37:05+09:00 | 3 | check-audit-output PASS · check-review FAIL 10/11 (G3 승인 해시만) · 검수 판정 PASS (5·4·5·4·5·5 · Minor 3 범위 밖) |
| ux-auditor | 디자인 검수 회차 2 (전면 · 범위 좁히지 않음 · 11폭 · 실제 경로 · 긴 데이터 · 보류 재평가) | 2026-11-28T02:09:31+09:00 | 2026-11-28T02:36:20+09:00 | 27 | review-2.md · 1단계 6(md2-01~06) · 2단계 7 + 보류 재평가 · 원인 재현(히스토리 등록 기록 패널 이중 여백 · keep-all 넘침) |
| ux-auditor | 앱 전체 일관성 검수 (consistency-review · 전 화면 · 11폭 · 높이 820 위아래 · 긴 글 · 화면 사이 비교) | 2026-11-28T02:14:30+09:00 | 2026-11-28T02:18:09+09:00 | | 중단 — 사용자 결정: 2단계(전체 시각 디테일 검수)는 1단계 배포 뒤 그 코드 기준으로 처음부터 |
| rules-builder | /rules (1단계 — md2-01~06 · 여백 불변식 · 긴 제목 · 빈 화면 전환 버튼 · 600~767 폭 · 저장 토스트) | 2026-11-28T10:41:16+09:00 | 2026-11-28T10:50:22+09:00 | 9 | check-rules --draft PASS 12/12 · G3 재승인 대상 |
| prototype-builder | /build (1단계 — md2-01~06) | 2026-11-28T10:57:56+09:00 | 2026-11-28T11:27:03+09:00 | 29 | tsc · eslint · lint-code-copy · check-coverage PASS · lint-tokens FAIL 7/8 (--container-inset-x 미등록 · 열 공식 max()/% ) · capture 안 돌림 |
| rules-builder | /rules (lint-tokens 보정 — --op-container-inset-x · 열 래퍼) | 2026-11-28T11:27:07+09:00 | 2026-11-28T11:28:47+09:00 | 2 | check-rules --draft PASS · G3 재승인 대상 |
| prototype-builder | /build (1단계 마무리 — --op- 이름 · 열 래퍼 · 재측정 · capture) | 2026-11-28T11:29:18+09:00 | 2026-11-28T11:53:30+09:00 | 24 | 게이트 전부 PASS · lint-tokens 8/8 · capture 9/9 732장 · sha256:770e6702… · 재측정 6 통과 · 칩 줄 번짐이 열 끝까지만(규칙은 창 끝) |
| ux-auditor | /audit final (round 63 · 1단계 md2-01~06 · 증거 재사용 + 표본 재측정) | 2026-11-28T11:53:31+09:00 | 2026-11-28T12:01:10+09:00 | 8 | check-audit-output PASS · check-review PASS 11/11 · 검수 판정 PASS (5·4·5·4·5·5 · Minor 4 · rv-201 칩 줄 규칙 문구) |
| rules-builder | /rules (히스토리 머리 줄 시안 A · 2단계 사전 탐색) | 2026-11-28T12:01:52+09:00 | 2026-11-28T12:10:50+09:00 | 9 | 시안 A(hist-a) · 보조 캡처 24장 · 측정표 · capture --preview 미사용(2안 표 전용 · 기존 캡처 삭제 위험) |
| rules-builder | /rules (히스토리 머리 줄 시안 C — 사용자 안: 제목 줄 오른쪽 끝 작은 두 칸 스위치 · A 윗선 보정) | 2026-11-28T12:14:59+09:00 | 2026-11-28T12:21:56+09:00 | 7 | 시안 C(hist-c) · A 보정 · 캡처 14+ · 정렬 0 차이 · 눌림 44 · 360/150% 넘침 0 |
| structure-builder | /structure (사전 점검 58 Minor pc-157~159 반영) | 2026-11-28T00:03:19+09:00 | 2026-11-28T00:03:54+09:00 | 2 | check-contract PASS (9/9) |

- (2026-11-27 · 하네스 개선 거리) 합치기 뒤 줄바꿈(CRLF) 변환으로 승인 해시 · 코드 해시가 어긋나는 일이 세 번 났다 — `.gitattributes` 로 줄바꿈 고정, 또는 해시 계산이 줄바꿈을 무시하게 하는 쪽을 검토.
| rules-builder | /rules (머리 48 → 56 · 사용자 요청) | 시각 미측정 (빌드 중 병렬 배정 · date 를 돌리지 않음) | 미측정 | — | check-rules --draft PASS |
| ux-writer | /write-copy (reading-now-empty 키) | 2026-11-22T22:02:19+09:00 | 2026-11-22T22:03:25+09:00 | 1 | lint-copy FAIL 5/6 (G2 해시만) (병렬 배정) |
| rules-builder | /rules (reading-now-empty · 전환 · 진입점 접힘 + 키 맞추기 후속) | 2026-11-22T22:02:19+09:00 | 2026-11-22T22:05:09+09:00 | 3 | check-rules --draft FAIL (G2 해시만) (병렬 배정) |

**하네스 개선 메모 (2026-11-17 · rv-98):** 겹침 화면 open.steps 가 click · fill 만이고 routes.json 이 화면×상태당 한 줄 · scenario 고정이라, 같은 조작으로 열리는 성공/실패 토스트를 구분해 캡처할 수 없다. overlay 단위 variant(예: open.query) 지원이 필요. 이번엔 실패 토스트를 캡처 대상에서 빼고 `?variant=withdraw-error` 로 수동 확인하는 것으로 처리(코디네이터 결정).

## 하네스 밖 작업 (2차 · 실제 서비스 연결 · 사용자 결정 2026-11-17)
- 하네스(v1)는 실제 백엔드 연결을 다루지 않는다(플러그인 DECISIONS.md 5). 사용자 선택: **나눠서 진행** — `src/` 화면 연결은 `/build`(prototype-builder · 게이트), `supabase/`(SQL · 서버 함수)는 코디네이터가 하네스 밖에서 만든다.
- 하네스 개선 근거: `supabase/` 같은 백엔드 폴더가 어느 에이전트의 편집 범위에도 없다 — 연동 단계(P6)와 담당 · 게이트 설계가 필요하다.

## 하네스 개선 근거 (2026-11-22 · 코디네이터)
- rules-builder 가 design-rules.md 본문 안내 문단에 「status 는 draft」 같은 **현재 상태 문장**을 적는다. 승인(G3)으로 머리 status 가 confirmed 가 되면 본문 문장이 바로 틀린 말이 된다(rv-131 · 라운드 36 참고에도 같은 일). rules-builder 지침에 「본문에 status 를 적지 않는다 — 상태는 머리 한 줄만」을 넣을 근거.
- 사전 점검(precheck)이 Minor 문장 어긋남을 회차마다 1~4건씩 찾아 구조 수정 → 재점검이 3~5바퀴 돈다(23~27회차). structure-builder 가 고칠 때 「같은 뜻의 다른 문장」을 grep 으로 함께 찾는 단계가 있으면 회차가 줄어든다.
- (2026-11-23) rules-builder 가 입력을 기다리는 셸(heredoc · `cat > /dev/null`)을 백그라운드로 넘긴 채 「백그라운드 작업 대기」로 멈춰 1시간 50분 동안 보고하지 않았다. 에이전트 지침에 「백그라운드 셸 금지 · stdin 막기」를 넣을 근거.


- 하네스 개선 메모 (2026-11-24 정리 라운드): git 커밋 · 브랜치 전환(core.autocrlf=true)이 design/02-structure 파일의 줄바꿈(LF ↔ CRLF)을 바꿔 G2 승인 해시가 내용 변경 없이 무효가 됐다(screens.json · flows.md 는 줄바꿈만 다름 확인). approvals.mjs 해시가 줄바꿈을 정규화하거나, 프로젝트에 .gitattributes(design/** eol 고정)를 두면 재승인 없이 지나간다.

- 하네스 개선 메모 (2026-11-25 정리 r49): 겹침 화면 kind 가 sheet · dialog · toast · popover 뿐이라 「탭 전환」을 popover 로 적어야 했고, steps 가 click · fill 만이라 「스크롤해서 아래 조항 찍기」를 표현할 수 없다(앱 안 스크롤 영역은 fullPage 캡처가 첫 화면만 찍음 · waitFor 는 화면 밖 요소도 통과). kind 에 tab · scroll 조작 종류와 scrollTo 단계를 더하는 것을 후보로.


- 하네스 개선 메모 (2026-11-28 메모 다듬기 r61): 개발 서버(vite)가 바뀐 CSS 파일 하나(BookManagePanel.css)의 변경을 놓쳐 옛 판을 내줬고, capture 가 그 서버로 찍어 검수가 「규칙대로 구현했는데 화면엔 안 보임」(rv-200)을 지적했다. 구현 담당의 measure 증거는 높이만 봐서 놓쳤다. capture 전에 「서버가 내주는 CSS = 디스크 파일」 대조(바뀐 파일만)를 넣거나 capture 가 자체 빌드로 찍는 방식이 후보.
## 메모 흐름 디자인 다듬기 라운드 (2026-11-27 ~ 11-28)
- 내용: 디자인 검수 36건(memo-design-review/review.md) → A/B 시안 2안 제작 → 사용자 「둘 다 별로」 미채택 · 시안 삭제 → 지금 디자인 유지 + 사용자 지적 5건 + 작은 결함 묶음 10+1건 + 정렬 시트 → 드롭다운(SEED Menu). 보류 20건은 README 「지적별 처리」 표.
- 게이트: G2 재승인 1회(정렬 드롭다운) · G3 재승인 2회(첫 확정 + 수정 라운드 모음) · 최종 검수 r61 FAIL(rv-200 Major · rv-199 Minor) → r62 PASS · G5 2026-11-28T01:43:29.
- 재작업 원인: ① A/B 시안이 사용자 기준에 못 미쳐 통째로 버림(시안 2회 배정 · 약 30분) ② 구현이 규칙과 다른 값 2개(SEED 칩 실제 여백을 규칙이 잘못 셈 · Menu 위치 계산) ③ 개발 서버가 옛 CSS 를 내줘 고친 코드가 캡처에 안 나옴(rv-200).
- 교훈: 다듬기 라운드는 「새 방향 시안」보다 사용자 지적 목록부터 반영하는 편이 빨랐다 — 사용자가 시안을 보고 「지적만 반영」을 골랐다.


## 1단계 — 지금 이슈 마무리 (2026-11-28)
- 범위: review-2.md md2-01~06 (히스토리 등록 기록 패널 이중 여백 · 긴 제목 넘침 · 빈 화면 전환 버튼 · 600~767 열 · 저장 토스트). G3 2회(첫 규칙 + lint-tokens 보정) · 최종 검수 r63 첫 통과 PASS · G5 2026-11-28T12:01.
- 재작업 원인: 규칙이 정한 앱 변수가 lint-tokens 허용 틀(--op- 이름 · stack.json 등록 · SEED+calc 만)과 안 맞아 구현 뒤 멈춤 → rules-builder 가 규칙을 열 래퍼 방식으로 고침. 규칙 작성 때 lint 틀을 먼저 보면 한 바퀴 줄었다(하네스 개선 후보: rules-builder 가 새 앱 변수를 만들 때 stack.json projectVars 형식 점검).
- 사용자 요청으로 이번만 속도 지침: 최종 검수가 구현 측정 증거를 재사용하고 표본만 다시 잼 → 검수 7분.

## 2단계 — 히스토리 머리 줄 C안 (2026-11-28)
| 에이전트 | 명령 · 모드 | 배정 | 끝 | 걸린 시간(분) | 결과 |
|---|---|---|---|---|---|
| structure-builder | /structure (히스토리 머리 줄 — 제목 줄 오른쪽 끝 두 칸 스위치) | 2026-11-28T23:58:49+09:00 | 2026-11-29T00:00:23+09:00 | 2 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (히스토리 머리 줄 C안) | 2026-11-29T00:00:27+09:00 | 2026-11-29T00:04:44+09:00 | 4 | check-audit-output PASS · 검수 판정 PASS (회차 59 · Minor 5 pc-160~164 · pc-163 사용자 선택) |
| structure-builder | /structure (사전 점검 59 Minor pc-160~164 반영) | 2026-11-29T00:05:30+09:00 | 2026-11-29T00:21:35+09:00 | 16 | check-contract PASS 9/9 |
| rules-builder | /rules (히스토리 머리 줄 C안 규칙 · 시안 정리) | 2026-11-29T00:30:12+09:00 | 2026-11-29T00:37:40+09:00 | 7 | check-rules --draft PASS 12/12 · 시안 해시 G3 값 복귀 · G3 재승인 대상 |
| prototype-builder | /build (히스토리 머리 줄 C안) | 2026-11-29T00:56:05+09:00 | 2026-11-29T01:10:03+09:00 | 14 | 게이트 전부 PASS · capture 9/9 732장 · sha256:426751a7… · 측정 전부 목표값 · ③ 머리 96 확정 · 포커스 링 보정 |
| ux-auditor | /audit final (round 64 · 히스토리 머리 줄 C안) | 2026-11-29T01:10:03+09:00 | 2026-11-29T01:15:41+09:00 | 6 | check-audit-output PASS · check-review FAIL 9/11 · 검수 판정 FAIL (사용성 3 · Major rv-202 보기 전환 뒤 포커스 사라짐) |
| prototype-builder | /build (fix r64 rv-202 포커스 유지) | 2026-11-29T01:15:41+09:00 | 2026-11-29T01:31:16+09:00 | 16 | 포커스 복원 방식 · 게이트 PASS · capture 9/9 · sha256:33bb94a9… |
| ux-auditor | /audit final (round 65 · fix r64 재검수) | 2026-11-29T01:31:16+09:00 | 2026-11-29T01:37:52+09:00 | 7 | check-audit-output PASS · check-review FAIL 9/11 · 검수 판정 FAIL (rv-202 빠른 연속 전환 시 타이머 미취소 → 내용 깜빡임 · 포커스 body) |
| prototype-builder | /build (fix r65 rv-202 빠른 연속 전환 · 수정 3/3) | 2026-11-29T01:37:52+09:00 | 2026-11-29T01:48:39+09:00 | 11 | 타이머 하나 · 마지막 값만 · 시나리오 7×3 allOk · 게이트 PASS · capture 9/9 · sha256:2f4dc6ce… |
| ux-auditor | /audit final (round 66 · fix r65 재검수 · 수정 3/3) | 2026-11-29T01:48:39+09:00 | 2026-11-29T01:55:05+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 판정 PASS (5·4·5·4·5·5 · rv-202 해결) |
| ux-auditor | 2단계 전체 시각 디테일 검수 (참고 검수 · 게이트 아님 · 전 화면 · 18크기 · 긴 데이터 · 일관성 비교) | 2026-11-29T09:36:09+09:00 | 2026-11-29T10:09:56+09:00 | 34 | visual-detail-review/review.md 갱신(10:09) · review.json/fix-list 미변경 · Critical 0 · Major 3 · Minor 12 |
| rules-builder | /rules (2단계 수정 라운드 1 · 규칙 정리 B·C·D) | 2026-11-29T10:29:46+09:00 | 2026-11-29T10:47:19+09:00 | 18 | 중단 — 에이전트 멈춤(600초 응답 없음) · 산출물 변경 없음 · 이어서 재개 |
| rules-builder | /rules (2단계 수정 라운드 1 · 재개) | 2026-11-29T10:47:29+09:00 | 2026-11-29T10:50:45+09:00 | 3 | design-rules 0-6a~i 추가 · seed-map 로그아웃 순서 · status: draft · check-rules --draft PASS · lint-tokens PASS · lint-copy PASS |
| prototype-builder | /build (2단계 수정 라운드 1 · 0-6a~i) | 2026-11-29T10:51:38+09:00 | 2026-11-29T11:57:58+09:00 | 66 | 코드 해시 sha256:9914844e… · check-rules · lint-tokens · lint-code-copy · check-coverage · capture PASS · 남은 것 vd-14 큰 글자 넘침 · 카메라 360~599 전폭 |
| ux-auditor | /audit final (라운드 67 · 2단계 수정 1/3) | 2026-11-29T11:58:13+09:00 | 2026-11-29T12:31:06+09:00 | 33 | check-audit-output PASS · 검수 FAIL · Major 1(rv-203 카메라 미리보기 회귀) · Minor 5 · 밀도 3 |
| prototype-builder | /build (fix-list r67 · 수정 2/3) | 2026-11-29T12:31:12+09:00 | 2026-11-29T17:27:18+09:00 | | 중단 — 에이전트 멈춤(캡처 대기 중 600초 응답 없음) · 코드 수정 · after 증거는 남음 · captures/index.json 없음 · capture FAIL(12:41) · 이어서 재개 |
| prototype-builder | /build (fix-list r67 · 재개) | 2026-11-29T17:27:25+09:00 | 2026-11-29T17:41:53+09:00 | 14 | rv-203 · rv-204 · rv-189 수정 · capture PASS(732 · 4회째) · 코드 해시 sha256:bbff6577… · check-rules · lint-tokens · lint-code-copy · check-coverage PASS |
| ux-auditor | /audit final (라운드 68 · 2단계 수정 2/3) | 2026-11-29T17:42:08+09:00 | 2026-11-29T18:02:44+09:00 | 21 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · Minor 4(rv-192 · 201 · 205 · 206 신규) |
| structure-builder | /structure (2단계 라운드 2 · rv-192 패널 안 메모 입력) | 2026-11-29T18:45:16+09:00 | 2026-11-29T18:46:55+09:00 | 2 | 겹침 panel-memo-edit(768·1024) · panel-memo-edit-keyboard(1024) 추가 · check-contract PASS |
| ux-auditor | /audit precheck (회차 60 · rv-192 구조) | 2026-11-29T18:46:55+09:00 | 2026-11-29T18:52:59+09:00 | 6 | check-audit-output PASS · 판정 PASS · 새 Major 1(pc-165 키보드 겹침 열 수 없음) · Minor 2(pc-166 · 167) |
| structure-builder | /structure (회차 60 지적 반영 · pc-165~167) | 2026-11-29T18:53:03+09:00 | 2026-11-29T18:53:48+09:00 | 1 | 키보드 겹침 캡처 전용 신호 · empty-chapter · saved-toast 겹침 추가 · check-contract PASS |
| ux-auditor | /audit precheck (회차 61 재점검) | 2026-11-29T18:53:51+09:00 | 2026-11-29T18:55:28+09:00 | 2 | check-audit-output PASS · 판정 PASS · pc-165~167 닫힘 · 새 Minor pc-168(키보드 토글 포커스 · 눌림 조건) |
| structure-builder | /structure (pc-168) | 2026-11-29T18:55:31+09:00 | 2026-11-29T18:55:48+09:00 | 1 | purpose ① 토글 포커스 · 눌림 조건 · 신호 방식 · check-contract PASS |
| ux-auditor | /audit precheck (회차 62 확인) | 2026-11-29T18:55:48+09:00 | 2026-11-29T18:56:25+09:00 | 1 | check-audit-output PASS · 판정 PASS · pc-165~168 모두 닫힘 · 미해결 Critical/Major 0 |
| rules-builder | /rules (2단계 라운드 2 · 0-7a~f) | 2026-11-29T19:05:51+09:00 | 2026-11-29T19:10:27+09:00 | 5 | rv-205 라벨 2줄 · 숫자 4단계 · rv-201 칩 줄 창 끝 · 키보드 대역 캡처 신호 · 패널 접힘 · status draft · check-rules --draft · lint-tokens PASS |
| prototype-builder | /build (2단계 라운드 2 · 0-7) | 2026-11-29T19:49:38+09:00 | 2026-11-29T20:07:54+09:00 | 18 | rv-205 · 201 · 206 · pc-165 · 겹침 4개 · 캡처 739 · 코드 해시 584af5e5… · 게이트 PASS · 반송: 1024 패널 키보드 본문 13 가림(높이 예산) · 패널 안 폭 표기 · 자리글자 표기 |
| rules-builder | /rules (라운드 2 반송 · E2 ⑨ 높이 예산 · 표기) | 2026-11-29T20:08:10+09:00 | 2026-11-29T20:11:10+09:00 | 3 | 접힘 3단계(칩 → 보조 줄 → 글 종류) · 패널 안 폭 278/286 · 자리글자 「예: 3장」 · 마이 단계 서술 실측화 · check-rules --draft · lint-tokens PASS |
| prototype-builder | /build (라운드 2 반송 · 접힘 3단계) | 2026-11-29T20:13:13+09:00 | 2026-11-29T20:22:02+09:00 | 9 | 패널 키보드 상자 아랫변 308+4 ≤ 저장 바 312 · 모바일/768 회귀 없음 · 마이 1 넘침은 테두리 안(기록) · 캡처 739 · 코드 해시 8a934c2b… · 게이트 PASS |
| ux-auditor | /audit final (라운드 69 · 2단계 라운드 2) | 2026-11-29T20:22:14+09:00 | 2026-11-29T20:33:47+09:00 | 12 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · rv-192 · 201 · 205 · 206 해결 · 새 Minor rv-207(1024 화면 키보드 상자 3 겹침 · 라운드 70 회귀) |
| prototype-builder | /build (rv-207 · 1024 화면 키보드) | 2026-11-29T20:33:51+09:00 | 2026-11-29T20:42:00+09:00 | 8 | 접힘 판정에 상자 아랫변+여백 추가 · 4크기+패널 기준 ① 통과 · 죽은 선택자 제거 · 캡처 739 · 코드 해시 c2fd64bc… · 게이트 PASS |
| ux-auditor | /audit final (라운드 70 · rv-207 확인) | 2026-11-29T20:42:11+09:00 | 2026-11-29T20:44:40+09:00 | 2 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 열린 지적 0 · 6차원 모두 5 |
| reference-collector | /collect 앱 확정 (메모 많을 때 · riida · milli · sseum · evernote · notion · dayone · readwise) | 2026-11-29T21:14:35+09:00 | 2026-11-29T21:18:29+09:00 | 4 | 12장 추가(093~104) · check-research PASS · riida 새 장 없음 · dayone/readwise 위쪽만 캡처 |
| research-analyst | /analyze (4차 · 메모 많을 때) | 2026-11-29T21:18:29+09:00 | 2026-11-29T21:25:11+09:00 | 9 | 16장 관찰 · 패턴 13개(ux-20~26 · vis-14~16 · cmp-25~27) · check-research PASS |
| structure-builder | /structure (메모 피드 ① 월 머리 · ② 책 묶기) | 2026-11-29T21:26:07+09:00 | 2026-11-29T21:26:46+09:00 | | 중단 — 사용자: 레퍼런스가 작업에 맞지 않음 · 분야 넓혀 재수집 뒤 다시 |
| reference-collector | /collect 5차 (ssukssuk · toss · kbstar · coupangeats · routine + tossinvest 보충) | 2026-11-29T21:28:36+09:00 | 2026-11-29T21:32:07+09:00 | 4 | 14장(105~118) · toss 0장(토스증권에 있음 → 보충 3장) · 이어 불러오기 화면 못 찾음 · check-research PASS · 코디네이터: by-feature/ 기능별 보기 폴더 9개 생성 |
| research-analyst | /analyze 5차 (메모 많을 때) | 2026-11-29T21:33:39+09:00 | 2026-11-29T21:42:09+09:00 | 9 | 14장 관찰 · 패턴 10개(ux-27~31 · vis-17~19 · cmp-28~29) · cmp-25 범위 안 재판정 · check-research PASS · 사용자 확인 2건(날짜 한 번 · 고정 머리 일관성) |
| structure-builder | /structure (메모 피드 ① 월 머리 · ② 책 묶기 · 재시작) | 2026-11-29T21:44:18+09:00 | 2026-11-29T21:46:40+09:00 | 2 | purpose (1)~(8) · 상태 memos-scrolled · memos-group-expanded · 겹침 memo-list-from-feed-head · check-contract PASS |
| ux-auditor | /audit precheck (회차 63 · 메모 피드) | 2026-11-29T21:46:43+09:00 | 2026-11-29T21:55:04+09:00 | 8 | check-audit-output PASS · 판정 PASS · 새 Minor 10(pc-169~178) |
| structure-builder | /structure (회차 63 지적 pc-169~178) | 2026-11-29T21:55:38+09:00 | 2026-11-29T21:58:09+09:00 | 3 | (6a) · (6b) · (7a) 신설 · 더 보기 5개 이상 · 지난 메모 머리 한 번 · 겹침 3개 정리 · check-contract PASS |
| structure-builder | /structure (정렬 기준 통일 · 등록 기록 그대로) | 2026-11-29T22:02:19+09:00 | 2026-11-29T22:03:20+09:00 | 1 | memo-list 처음 쓴 시각 · 고친 메모 제자리 강조 · check-contract PASS (에이전트가 파이프로 실행 → 코디네이터가 재실행 확인) |
| ux-auditor | /audit precheck (회차 64 재점검) | 2026-11-29T22:03:23+09:00 | 2026-11-29T22:06:19+09:00 | 3 | check-audit-output PASS · 판정 PASS · pc-169~178 닫힘 · 새 Minor 4(pc-179~182) |
| structure-builder | /structure (회차 64 지적 pc-179~182) | 2026-11-29T22:07:26+09:00 | 2026-11-29T22:08:57+09:00 | 2 | 탭 다시 누르기 공통 규칙 · 돌아오기 겹침 2개 · 챕터 미리 채움 · 칩 순서 처음 쓴 시각 · check-contract PASS |
| ux-auditor | /audit precheck (회차 65 확인) | 2026-11-29T22:09:01+09:00 | 2026-11-29T22:12:25+09:00 | 3 | check-audit-output PASS · 판정 PASS · pc-179~182 닫힘 · 새 Minor pc-183(등록 탭 다시 누르기 = 스캔 대기 복귀와 충돌) |
| structure-builder | /structure (pc-183 등록 예외 · viewport) | 2026-11-29T22:12:36+09:00 | 2026-11-29T22:13:15+09:00 | 1 | 등록 탭 다시 누르기 = 스캔 대기(배포 동작 유지 · 명시적 예외) · 돌아오기 겹침 모바일 한정 · check-contract PASS |
| ux-auditor | /audit precheck (회차 66 확인) | 2026-11-29T22:13:16+09:00 | 2026-11-29T22:14:03+09:00 | 1 | check-audit-output PASS · 판정 PASS · pc-169~183 모두 닫힘 · 새 지적 0 |
| ux-writer | /write-copy (메모 피드 · 메모 많을 때) | 2026-11-29T22:15:30+09:00 | 2026-11-29T22:17:21+09:00 | 2 | 키 20개 추가 · 상태 칸 2개 · 기존 값 변경 없음 · lint-copy PASS |
| rules-builder | /rules (메모 피드 · 0-8a~g) | 2026-11-29T22:15:30+09:00 | 2026-11-29T22:25:29+09:00 | 10 | 0-8 절 · MemoFeedGroup 등록 · StickyHead 재사용 · seed-map · visual-spec 갱신 · status draft · check-rules --draft · lint-tokens PASS · 사용자 확인 후보 5 |
| prototype-builder | /build (메모 피드 · 0-8 · 라운드 72) | 2026-11-29T22:47:12+09:00 | 2026-11-29T23:20:38+09:00 | 33 | MemoFeedGroup · created_at 정렬 · 탭 다시 누르기 · 캡처 767 · 코드 해시 82d50bd1… · 게이트 PASS · 규칙과 다르게 한 것 5 · 서버 인덱스 확인 필요 |
| ux-auditor | /audit final (라운드 71 · 메모 피드) | 2026-11-29T23:21:11+09:00 | 2026-11-29T23:34:00+09:00 | 13 | check-audit-output PASS · 검수 FAIL · Major 1(rv-208 묶음 머리 높아 밀도 개선 없음) · Minor 3 · 밀도 3 |
| ux-writer | /write-copy (rv-211 패널 안내) | 2026-11-29T23:41:11+09:00 | 2026-11-29T23:41:27+09:00 | 0 | panel-idle-description 기존 값 변경 1건 · lint-copy PASS |
| rules-builder | /rules (r71 fix · rv-208 한 줄 머리 · rv-209 · rv-210) | 2026-11-29T23:41:11+09:00 | 2026-11-29T23:44:48+09:00 | 4 | 머리 52 · 1개 묶음 128 · 지운 줄 transform만 · status draft · check-rules --draft · lint-tokens PASS |
| prototype-builder | /build (r71 fix · 한 줄 머리 · 라운드 73) | 2026-11-29T23:49:05+09:00 | 2026-11-30T00:00:09+09:00 | 11 | 머리 52 · 1개 묶음 128 · 375/360 첫 화면 메모 5 · 지운 줄 transform만 · 캡처 767 · 코드 해시 a24f802f… · 게이트 PASS |
| ux-auditor | /audit final (라운드 72 · 메모 피드) | 2026-11-30T00:00:21+09:00 | 2026-11-30T00:06:15+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 밀도 5 · Minor 1(rv-212 Badge 자리) |
| structure-builder | /structure (메모 QA 수정 memo-ux-r1) | 2026-11-30T11:01:08+09:00 | 2026-11-30T11:06:36+09:00 | 5 | check-contract PASS 9/9 · 상태 3 · 겹침 3 추가 |
| ux-auditor | /audit precheck (회차 67 · memo-ux-r1) | 2026-11-30T11:06:45+09:00 | 2026-11-30T11:13:15+09:00 | 6 | check-audit-output PASS · check-contract PASS · 검수 PASS · Major 1(pc-185) · Minor 8 |
| structure-builder | /structure (pc-184~192 수정 · memo-ux-r1) | 2026-11-30T11:13:32+09:00 | 2026-11-30T11:15:34+09:00 | 2 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 68 재점검 · memo-ux-r1) | 2026-11-30T11:15:38+09:00 | 2026-11-30T11:18:08+09:00 | 3 | check-audit-output PASS · check-contract PASS · 검수 PASS · 67 지적 9건 resolved · 새 Minor 2(pc-193 · pc-194) |
| structure-builder | /structure (pc-193 · pc-194 · memo-ux-r1) | 2026-11-30T11:18:12+09:00 | 2026-11-30T11:18:35+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 69 · memo-ux-r1) | 2026-11-30T11:18:35+09:00 | 2026-11-30T11:19:26+09:00 | 1 | check-audit-output PASS · check-contract PASS · 검수 PASS · 이번 라운드 지적 모두 resolved |
| ux-writer | /write-copy (memo-ux-r1) | 2026-11-30T12:01:01+09:00 | 2026-11-30T12:05:48+09:00 | 5 | lint-copy PASS 6/6 · 새 키 35 · 98/98 칸 |
| rules-builder | /rules (memo-ux-r1 · 0-9a~j) | 2026-11-30T12:01:01+09:00 | 2026-11-30T12:10:18+09:00 | 9 | check-rules --draft PASS · lint-tokens PASS 8/8 · status draft |
| prototype-builder | /build (memo-ux-r1 · 라운드 74) | 2026-11-30T12:16:27+09:00 | 2026-11-30T12:41:02+09:00 | 25 | check-coverage PASS 98/98 · lint-code-copy PASS · lint-tokens PASS · capture PASS 789장 · 단위 검사 23 통과 |
| ux-auditor | /audit final (라운드 73 · memo-ux-r1) | 2026-11-30T12:41:03+09:00 | 2026-11-30T12:53:35+09:00 | 13 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL · Major 1(rv-213) · Minor 4 |
| rules-builder | /rules (r73 fix · 0-9k rv-214 · 215 · 212) | 2026-11-30T12:53:36+09:00 | 2026-11-30T12:55:43+09:00 | 2 | check-rules --draft PASS · lint-tokens PASS · status draft |
| prototype-builder | /build (r73 fix · 라운드 75) | 2026-11-30T13:17:18+09:00 | 2026-11-30T13:33:29+09:00 | 16 | check-coverage PASS · lint-code-copy PASS · lint-tokens PASS · capture PASS · 코드 해시 162b36d2… |
| ux-auditor | /audit final (라운드 74 · memo-ux-r1) | 2026-11-30T13:33:29+09:00 | 2026-11-30T13:36:33+09:00 | 3 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · Minor 1(rv-217 규칙 글) |
| structure-builder | /structure (메모 찾기 memo-find-r1) | 2026-11-30T13:52:05+09:00 | 2026-11-30T13:56:36+09:00 | 5 | check-contract PASS 9/9 · history 상태 16 · 겹침 12 |
| ux-auditor | /audit precheck (회차 70 · memo-find-r1) | 2026-11-30T13:56:36+09:00 | 2026-11-30T14:04:13+09:00 | 8 | check-audit-output PASS · check-contract PASS · 검수 PASS · Minor 13(pc-195~207) |
| structure-builder | /structure (pc-195~207 · memo-find-r1) | 2026-11-30T14:04:20+09:00 | 2026-11-30T14:05:59+09:00 | 2 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 71 재점검 · memo-find-r1) | 2026-11-30T14:05:59+09:00 | 2026-11-30T14:08:44+09:00 | 3 | check-audit-output PASS · check-contract PASS · 검수 PASS · 70 지적 13 resolved · 새 Minor 3(pc-208~210) |
| structure-builder | /structure (pc-208~210 · memo-find-r1) | 2026-11-30T14:08:44+09:00 | 2026-11-30T14:09:18+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 72 · memo-find-r1) | 2026-11-30T14:09:18+09:00 | 2026-11-30T14:10:12+09:00 | 1 | check-audit-output PASS · check-contract PASS · 검수 PASS · 이번 라운드 지적 모두 resolved |
| ux-writer | /write-copy (memo-find-r1) | 2026-11-30T14:10:49+09:00 | 2026-11-30T14:12:44+09:00 | 2 | lint-copy PASS 6/6 · 112/112 칸 · 새 키 66 |
| rules-builder | /rules (memo-find-r1 · 0-10a~j · rv-217) | 2026-11-30T14:10:49+09:00 | 2026-11-30T14:27:06+09:00 | 16 | check-rules --draft PASS · lint-tokens PASS 8/8 · status draft · Custom 3 추가 |
| rules-builder | /rules (memo-find-r1 · 사용자 결정 밑줄 · 스위치) | 2026-11-30T14:27:06+09:00 | 2026-11-30T14:29:11+09:00 | 2 | check-rules --draft PASS · lint-tokens PASS |
| prototype-builder | /build (memo-find-r1 · 라운드 76 + books sticky 겹침) | 2026-11-30T14:32:42+09:00 | 2026-11-30T15:58:45+09:00 | 86 | check-coverage PASS 112/112 · lint-code-copy PASS · lint-tokens PASS · capture PASS 913장 · 코드 해시 173d22e2… · 반송 3 |
| ux-auditor | /audit final (라운드 75 · memo-find-r1) | 2026-11-30T15:58:49+09:00 | 2026-11-30T16:12:40+09:00 | 14 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL · Major 1(rv-218 sticky z 회귀) · Minor 6 |
| ux-writer | /write-copy (r75 fix · rv-221~223) | 2026-11-30T16:12:40+09:00 | 2026-11-30T16:13:16+09:00 | 1 | lint-copy PASS 6/6 |
| rules-builder | /rules (r75 fix · 0-10k rv-218 z 표 · rv-219 · rv-220) | 2026-11-30T16:12:40+09:00 | 2026-11-30T16:14:56+09:00 | 2 | check-rules --draft PASS · lint-tokens PASS · status draft |
| prototype-builder | /build (r75 fix · 라운드 77) | 2026-11-30T16:20:04+09:00 | 2026-11-30T16:31:21+09:00 | 11 | lint-tokens FAIL 7/8(--op-z-* 숫자 정의 · 규칙 충돌) · check-coverage PASS · lint-code-copy PASS · capture PASS · 코드 해시 36be14f9… |
| rules-builder | /rules (0-10k ② z 숫자 + 주석 · lint 충돌 해소) | 2026-11-30T16:31:22+09:00 | 2026-11-30T16:34:46+09:00 | 3 | check-rules --draft PASS · status draft |
| prototype-builder | /build (라운드 78 · z 변수 폐기) | 2026-11-30T16:36:24+09:00 | 2026-11-30T16:54:38+09:00 | 18 | lint-tokens PASS · check-coverage PASS · lint-code-copy PASS · capture PASS 913 · 코드 해시 07b41a1d… |
| ux-auditor | /audit final (라운드 76 · memo-find-r1) | 2026-11-30T16:54:40+09:00 | 2026-11-30T17:03:34+09:00 | 9 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL · Major 1(rv-224 닫은 뒤 포커스) · Minor 2 |
| prototype-builder | /build (라운드 79 · rv-224 · rv-225) | 2026-11-30T17:03:34+09:00 | 2026-11-30T17:19:39+09:00 | 16 | check-coverage PASS · lint-code-copy PASS · lint-tokens PASS · capture PASS 913 · 코드 해시 da6976c5… |
| ux-auditor | /audit final (라운드 77 · memo-find-r1) | 2026-11-30T17:19:42+09:00 | 2026-11-30T17:27:16+09:00 | 8 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · Minor 2(rv-226 · rv-227) |
| rules-builder | /rules (memo-find-r2 · rv-226 · rv-227 · 부품 안 장식 z 행) | 2026-11-30T17:53:50+09:00 | 2026-11-30T17:55:13+09:00 | 1 | check-rules --draft PASS · lint-tokens PASS · status draft (에이전트 보고 미수신 — 파일로 확인) |
| prototype-builder | /build (memo-find-r2 · 라운드 80 · rv-227 · 부품 주석) | 2026-11-30T17:56:35+09:00 | 2026-11-30T18:29:03+09:00 | 32 | check-coverage PASS · lint-code-copy PASS · lint-tokens PASS · capture PASS 913 · 코드 해시 9ccaf967… |
| ux-auditor | /audit final (라운드 78 · memo-find-r2) | 2026-11-30T18:29:06+09:00 | 2026-11-30T18:36:09+09:00 | 7 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 미해결 0 |
| structure-builder | /structure (memo-find-r3 · 「메모 찾기」 칸) | 2026-11-30T18:55:28+09:00 | 2026-11-30T18:56:35+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 73 · memo-find-r3) | 2026-11-30T18:56:36+09:00 | 2026-11-30T18:58:22+09:00 | 2 | check-audit-output PASS · check-contract PASS · 검수 PASS · Minor 5(P4 처리) |
| ux-writer | /write-copy (memo-find-r3) | 2026-11-30T18:59:04+09:00 | 2026-11-30T18:59:35+09:00 | 1 | lint-copy PASS 6/6 · 키 추가 3 |
| rules-builder | /rules (memo-find-r3 · 0-10l) | 2026-11-30T18:59:04+09:00 | 2026-11-30T19:02:08+09:00 | 3 | check-rules --draft PASS · lint-tokens PASS · status draft (보고 미수신 — 파일로 확인) |
| prototype-builder | /build (memo-find-r3 · 라운드 81 · 칸 + 달 개수 rpc · 1,000줄 한도) | 2026-11-30T19:03:49+09:00 | 2026-11-30T19:30:12+09:00 | 26 | check-coverage PASS · lint-code-copy PASS · lint-tokens PASS · capture PASS 913 · 코드 해시 bb4b0d7c… |
| ux-auditor | /audit final (라운드 79 · memo-find-r3) | 2026-11-30T19:30:24+09:00 | 2026-11-30T19:36:00+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 미해결 0 |
| structure-builder | /structure (memo-years-r1 · 연도 칩 · memos-many-years) | 2026-11-30T19:41:32+09:00 | 2026-11-30T19:42:28+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 74 · memo-years-r1) | 2026-11-30T19:42:29+09:00 | 2026-11-30T19:44:44+09:00 | 2 | check-audit-output PASS · check-contract PASS · 검수 PASS · Major 1(pc-216 먼 해 이동 상한) · Minor 3 |
| structure-builder | /structure (pc-216 · pc-217 · memo-years-r1) | 2026-11-30T19:44:45+09:00 | 2026-11-30T19:45:30+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 75 · memo-years-r1) | 2026-11-30T19:45:31+09:00 | 2026-11-30T19:46:49+09:00 | 2 | check-audit-output PASS · check-contract PASS · 검수 PASS · pc-216 · 217 resolved · Minor 2(pc-220 · 221) |
| ux-writer | /write-copy (memo-years-r1) | 2026-11-30T19:48:44+09:00 | 2026-11-30T19:49:17+09:00 | 1 | lint-copy PASS 6/6 · 키 8 · 상태 1 |
| rules-builder | /rules (memo-years-r1 · 0-10m) | 2026-11-30T19:48:44+09:00 | 2026-11-30T19:51:52+09:00 | 3 | check-rules --draft PASS · lint-tokens PASS · status draft (보고 미수신 — 파일로 확인) |
| prototype-builder | /build (memo-years-r1 · 라운드 82) | 2026-11-30T19:53:16+09:00 | 2026-11-30T20:34:48+09:00 | 42 | check-coverage PASS 113 · lint-code-copy PASS · lint-tokens PASS · capture PASS 933 · 코드 해시 961793f4… |
| ux-auditor | /audit final (라운드 80 · memo-years-r1) | 2026-11-30T20:35:04+09:00 | 2026-11-30T20:42:15+09:00 | 7 | check-audit-output PASS · check-review FAIL 9/11 · 검수 FAIL · Major 1(rv-228 태블릿 칩 겹침) · Minor 1(rv-229 캡처 반복 실패) |
| prototype-builder | /build (라운드 83 · rv-228 · rv-229) | 2026-11-30T20:42:15+09:00 | 2026-11-30T20:57:46+09:00 | 16 | 게이트 4 PASS · capture 933 첫 시도 통과 · 코드 해시 bb37d5c8… |
| ux-auditor | /audit final (라운드 81 · memo-years-r1) | 2026-11-30T20:57:48+09:00 | 2026-11-30T21:00:46+09:00 | 3 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 미해결 0 |
| structure-builder | /structure (onboarding-r1 · 4장 · 메모 첫 안내) | 2026-12-03T16:20:50+09:00 | 2026-12-03T16:24:01+09:00 | 3 | check-contract PASS 9/9 · 상태 slide-3 · slide-4 · replay-slide-4 · memo-first-hint |
| ux-auditor | /audit precheck (회차 76 · onboarding-r1) | 2026-12-03T16:24:01+09:00 | 2026-12-03T16:28:34+09:00 | 5 | check-audit-output PASS · check-contract PASS · 검수 PASS · Minor 5 |
| structure-builder | /structure (pc-222~224 · prdRef 정리 · onboarding-r1) | 2026-12-03T16:28:39+09:00 | 2026-12-03T16:29:47+09:00 | 1 | check-contract PASS 9/9 |
| ux-writer | /write-copy (onboarding-r1 · 4장 · 메모 첫 안내) | 2026-12-03T16:50:30+09:00 | 2026-12-03T16:52:05+09:00 | 2 | lint-copy PASS 6/6 (1차 FAIL — 코디네이터 지시 잘못 · 옛 상태 키 삭제 뒤) |
| rules-builder | /rules (onboarding-r1 · 0-11) | 2026-12-03T16:50:30+09:00 | 2026-12-03T16:53:31+09:00 | 3 | check-rules --draft PASS · lint-tokens PASS · status draft |
| prototype-builder | /build (onboarding-r1 · 라운드 84) | 2026-12-03T16:54:49+09:00 | 2026-12-03T17:31:07+09:00 | 36 | check-coverage PASS 115 · lint-code-copy PASS · lint-tokens PASS · capture PASS 949 · 코드 해시 b409e000… |
| ux-auditor | /audit final (라운드 82 · onboarding-r1) | 2026-12-03T17:31:27+09:00 | 2026-12-03T17:35:41+09:00 | 4 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · Minor 3(rv-230~232) |
| rules-builder | /rules (r82 다듬기 · rv-230 · 카드 그룹 모션) | 2026-12-03T17:36:08+09:00 | 2026-12-03T17:38:07+09:00 | 2 | check-rules --draft PASS · lint-tokens PASS · status draft |
| prototype-builder | /build (라운드 85 · rv-230~232) | 2026-12-03T17:38:51+09:00 | 2026-12-03T17:51:11+09:00 | 12 | 게이트 4 PASS · capture 949 · 코드 해시 dc1498a8… |
| ux-auditor | /audit final (라운드 83 · onboarding-r1) | 2026-12-03T17:51:13+09:00 | 2026-12-03T17:53:36+09:00 | 2 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS · 미해결 0 |
| ux-writer | /write-copy (설문 입구 · 입구 이름 · 설명 · 처리방침 문장) | 2026-12-05T02:26:43+09:00 | 2026-12-05T02:28:37+09:00 | 2 | lint-copy PASS 6/6 · check-phase G3 승인 뒤 content.json 키 추가만 14개 — /approve G3 대기 |
| structure-builder | /structure (설문 입구 · 마이 · 의견 남기기 · 처리방침 · 흐름) | 2026-12-05T02:31:39+09:00 | 2026-12-05T02:33:33+09:00 | 2 | check-contract PASS 9/9 · check-phase G2 승인 뒤 screens.json · flows.md 내용 변경 — /approve G2 대기 |
| structure-builder | 근거 표시 수정 (설문 입구 · 측정 실패 문장 prd 근거) | 2026-12-05T02:35:03+09:00 | 2026-12-05T02:35:28+09:00 | 0 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (회차 77 · 설문 입구) | 2026-12-05T02:35:30+09:00 | 2026-12-05T02:38:15+09:00 | 3 | check-audit-output PASS 4/4 · 판정 파일 갱신 · 새 지적 Minor 3 · 미해결 Critical/Major 0 |
| rules-builder | /rules (설문 입구 · 수정 라운드 · 2안 없음) | 2026-12-05T02:39:09+09:00 | 2026-12-05T02:44:33+09:00 | 5 | check-rules PASS 15/15 · lint-copy PASS 6/6 · check-phase G3 승인 뒤 design-rules · seed-map · visual-spec 내용 변경 · content.json 키 추가만 14개 — /approve G3 대기 · llm-inferred 규칙 3건 |
| prototype-builder | /build (설문 입구 · 라운드 86) | 2026-12-05T02:46:21+09:00 | 2026-12-05T03:14:06+09:00 | 28 | lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9(3회째) · 실측: 마이 입구 설명 360·375·1024 두 줄 → ux-writer |
| ux-writer | /write-copy (설문 입구 설명 줄이기 · 실측 반영) | 2026-12-05T03:14:20+09:00 | 2026-12-05T03:14:51+09:00 | 0 | lint-copy PASS 6/6 · common.survey.entry-description 기존 값 변경 1 |
| prototype-builder | /build (설문 입구 · 다시 캡처와 실측) | 2026-12-05T03:14:56+09:00 | 2026-12-05T03:15:32+09:00 | 1 | check-coverage FAIL 7/8 — G3 승인 뒤 content.json 기존 값 변경 2개 · capture 안 돌림 · /approve G3 대기 |
| prototype-builder | /build (설문 입구 · 다시 캡처와 실측 · G3 재승인 뒤) | 2026-12-05T10:35:25+09:00 | 2026-12-05T10:45:26+09:00 | 10 | lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 · 마이 입구 설명 네 크기 한 줄 |
| ux-auditor | /audit final (라운드 84 · 설문 입구) | 2026-12-05T10:45:39+09:00 | 2026-12-05T10:49:23+09:00 | 4 | check-audit-output PASS 5/5 · check-review PASS 11/11 · 판정 파일 갱신 · 새 지적 Minor 3 · 미해결 Critical/Major 0 |
| ux-writer | /write-copy (설문 입구 A안 · 서브 문구 빼기 · 시행일) | 2026-12-05T10:55:09+09:00 | 2026-12-05T10:55:43+09:00 | 1 | lint-copy PASS 6/6 · entry-time 추가 · entry-description 삭제 · privacy-7-body 값 변경 |
| rules-builder | /rules (설문 입구 A안 · 오른쪽 값 · rv-233~235) | 2026-12-05T10:55:48+09:00 | 2026-12-05T11:00:57+09:00 | 5 | check-rules PASS 15/15 · check-phase G3 승인 뒤 design-rules · seed-map · visual-spec · content.json 변경 — /approve G3 대기 · llm-inferred 1건(rv-235 자리 유지) |
| prototype-builder | /build (설문 입구 A안 · 사용자 중단) | 2026-12-05T11:02:02+09:00 | 2026-12-05T11:35:02+09:00 | 33 | 사용자가 중간에 멈춤 — 코드 4개 파일 일부 수정 · 게이트 안 돌림 |
| prototype-builder | /build (설문 입구 A안 이어서 · 라운드 87) | 2026-12-05T14:44:14+09:00 | 2026-12-05T15:42:35+09:00 | 58 | tsc 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture FAIL(6회 · 948/949 · 설문 입구와 무관한 겹침 화면 시간 초과) · 도움말 줄 18→19 rules 반송 |
| rules-builder | /rules (도움말 줄 자리 18→19 · build 87 반송) | 2026-12-05T15:54:15+09:00 | 2026-12-05T15:54:53+09:00 | 1 | check-rules FAIL 14/15 — config.json(capture.concurrency 2) 로 시안 해시 바뀜 · lint-copy PASS |
| (코디네이터) | capture 게이트 (동시 2장 · 사용자 결정) | 2026-12-05T15:54:10+09:00 | 2026-12-05T16:09:11+09:00 | 15 | capture PASS 9/9 · 949/949 · 첫 시도 통과 |
| rules-builder | capture --preview (시안 해시 갱신만) | 2026-12-05T16:09:17+09:00 | 2026-12-05T16:10:26+09:00 | 1 | capture--preview PASS 10/10 · 32장 |
| ux-auditor | /audit preview (회차 9 · 시안 해시 갱신) | 2026-12-05T16:10:28+09:00 | 2026-12-05T16:14:05+09:00 | 4 | check-audit-output PASS 5/5 · check-rules PASS 15/15 · 미해결 0 · check-phase G3 재승인 대기 |
| ux-auditor | /audit final (라운드 85 · 설문 입구 A안) | 2026-12-05T16:16:38+09:00 | 2026-12-05T16:19:55+09:00 | 3 | check-audit-output PASS · check-review PASS 11/11 · 미해결 0 · rv-233~235 해결 |
| structure-builder | /structure (스크롤 내비게이션 · 하단 바 숨김 · 안내 줄 고정 해제) | 2026-12-05T16:35:08+09:00 | 2026-12-05T16:37:44+09:00 | 3 | check-contract PASS 9/9 · 사용자 정정(gnb = 상단 머리)으로 다시 배정 |
| structure-builder | /structure (스크롤 내비게이션 정정 · gnb = 상단 머리) | 2026-12-05T16:37:49+09:00 | 2026-12-05T16:39:38+09:00 | 2 | check-contract PASS 9/9 · llm-inferred 5 |
| structure-builder | /structure (스크롤 내비게이션 가안 확정 · 화면별 일관성) | 2026-12-05T16:44:15+09:00 | 2026-12-05T16:48:15+09:00 | 4 | check-contract PASS 9/9 · llm-inferred 6 |
| ux-auditor | /audit precheck (스크롤 내비게이션 · 코디네이터 중단) | 2026-12-05T16:48:15+09:00 | 2026-12-05T16:48:32+09:00 | 0 | 사용자 정정(히스토리 머리 고정)으로 중단 · 판정 파일 안 씀 |
| structure-builder | /structure (스크롤 내비게이션 정정 · 히스토리만 머리 고정) | 2026-12-05T16:48:38+09:00 | 2026-12-05T16:50:35+09:00 | 2 | check-contract PASS 9/9 · 새 상태 history.scrolled · llm-inferred 3 |
| ux-auditor | /audit precheck (회차 78 · 스크롤 내비게이션) | 2026-12-05T16:50:35+09:00 | 2026-12-05T16:59:27+09:00 | 9 | check-audit-output PASS · 새 지적 Major 1(pc-230) · Minor 8 · G2 전 수정 대상 1 |
| structure-builder | /structure (precheck 78 반영 · pc-230 Major · 231 · 232 · 237 · 238) | 2026-12-05T16:59:27+09:00 | 2026-12-05T17:02:24+09:00 | 3 | check-contract PASS 9/9 · llm-inferred 4 |
| ux-auditor | /audit precheck (회차 79 · 78 반영 재점검) | 2026-12-05T17:02:24+09:00 | 2026-12-05T17:06:42+09:00 | 4 | check-audit-output PASS · pc-230~232 · 237 · 238 해결 · 새 Minor 1(pc-239) · 미해결 Critical/Major 0 |
| structure-builder | pc-239 한 줄 정리 (자리 복원 · 하단 바) | 2026-12-05T17:06:42+09:00 | 2026-12-05T17:07:20+09:00 | 1 | check-contract PASS 9/9 |
| rules-builder | /rules (스크롤 내비게이션 · 0-13 신설) | 2026-12-05T17:52:49+09:00 | 2026-12-05T18:07:29+09:00 | 15 | check-rules PASS 15/15 · lint-copy FAIL 5/6(새 상태 5칸 문구 없음 → /write-copy) · llm-inferred 12 |
| ux-writer | /write-copy (스크롤 내비게이션 새 상태 5칸) | 2026-12-05T18:07:33+09:00 | 2026-12-05T18:08:20+09:00 | 1 | lint-copy PASS 6/6 · 120/120칸 · 키 추가 5 |
| prototype-builder | /build 라운드 88 (스크롤 내비게이션) | 2026-12-05T20:20:47+09:00 | 2026-12-05T21:18:10+09:00 | 57 | capture PASS 969장 · 겹침 489/489 · check-coverage PASS 120/120 · lint-tokens PASS · lint-code-copy PASS · 편집 범위 밖 design/stack.json projectVars 3개 등록(0-13k 지시) |
| ux-auditor | /audit final 라운드 86 (스크롤 내비게이션) | 2026-12-05T21:22:05+09:00 | 2026-12-05T21:28:23+09:00 | 6 | check-audit-output-final PASS · check-review PASS 11/11 · review.json PASS · Minor 1(rv-236 스크롤 확인용 가짜 데이터) |
| prototype-builder | /build fix rv-236 (모의 데이터 · mock-data-r1) | 2026-12-05T22:24:59+09:00 | 2026-12-05T23:07:58+09:00 | 43 | capture PASS 969장 · check-coverage PASS · lint-tokens PASS · lint-code-copy PASS · 표지 다양화는 새 2D 소스 필요로 반송(표지 없음 자리로 둠) |
| ux-auditor | /audit final 라운드 87 (fix 재검수 rv-236) | 2026-12-05T23:08:02+09:00 | 2026-12-05T23:10:10+09:00 | 2 | check-audit-output-final PASS · check-review PASS 11/11 · review.json PASS · 5·5·5·5·5·5 · 미해결 0 |
| reference-collector | /collect (2-2b 문장 수집 · 앱 후보만 · quote-r1) | 2026-12-17T22:31:45+09:00 | 2026-12-17T22:32:52+09:00 | 1 | 앱 후보 6개 제시 · raw 변경 없음 · check-research 미실행(수집 전) |
| reference-collector | /collect 앱 확정 (riida · aladin · atflee · routine · semo · line) | 2026-12-17T22:34:14+09:00 | 2026-12-17T22:36:25+09:00 | 2 | 10장 추가(119~128 · raw 128장) · check-research PASS 6/6 |
| research-analyst | /analyze (2-2b 문장 수집 · raw 119~128) | 2026-12-17T22:37:47+09:00 | 2026-12-17T22:43:02+09:00 | 5 | check-research PASS 6/6 · 패턴 14개 추가(ux-32~39 · vis-20~22 · cmp-30~32) · 126 재캡처 필요 표시 |
| structure-builder | /structure (2-2b 문장 수집 · quote-capture · quote-pick 추가) | 2026-12-17T22:43:09+09:00 | 2026-12-17T22:52:04+09:00 | 9 | check-contract PASS 9/9 · 화면 15 · 시나리오 F9a~F9f |
| ux-auditor | /audit precheck (회차 80 · 2-2b 문장 수집) | 2026-12-17T22:52:07+09:00 | 2026-12-17T22:57:36+09:00 | 5 | check-audit-output-precheck PASS 4/4 · 검수 판정 PASS · 새 지적 Major 3 · Minor 7 (pc-240~249) |
| structure-builder | /structure fix (사전 점검 80 · pc-240~244 · 246~248) | 2026-12-17T22:57:40+09:00 | 2026-12-17T23:02:39+09:00 | 5 | check-contract PASS 9/9 · 새 필수 상태 6 · 토스트 3 |
| ux-auditor | /audit precheck (회차 81 · 재점검) | 2026-12-17T23:02:42+09:00 | 2026-12-17T23:08:06+09:00 | 5 | check-audit-output-precheck PASS 4/4 · 검수 판정 PASS · 해결 8 · 새 지적 Major 1(pc-250) · Minor 5 |
| structure-builder | /structure fix (사전 점검 81 · pc-250~255) | 2026-12-17T23:08:10+09:00 | 2026-12-17T23:11:50+09:00 | 4 | check-contract PASS 9/9 · 새 상태 1 · 겹침 2 |
| ux-auditor | /audit precheck (회차 82 · 재점검) | 2026-12-17T23:11:54+09:00 | 2026-12-17T23:14:56+09:00 | 3 | check-audit-output-precheck PASS 4/4 · 검수 판정 PASS · 미해결 Critical 0 · Major 0 · 새 Minor 2(pc-256 · 257) |
| structure-builder | /structure fix (사전 점검 82 Minor · pc-253 · 256 · 257 문장 손질) | 2026-12-17T23:15:02+09:00 | 2026-12-17T23:15:53+09:00 | 1 | check-contract PASS 9/9 · 상태 · 겹침 변경 없음 |
| ux-writer | /write-copy (문장 수집 quote-r1 · 키 추가만 · 라이팅 규칙 6줄 보강) | 스킬 분기 실행 — 세션 기록으로 채움 | 2026-12-18T01:58:37+09:00 | – | lint-copy PASS 6/6 · 164/164칸 · 프로젝트 규칙 +17줄 |
| ux-writer | /write-copy (문장 수집 · 이름 정리 메모 → 문장 · 메모 / 기록 · 기존 값 변경) | 2026-12-18T02:05:25+09:00 | 2026-12-18T02:07:29+09:00 | 2 | lint-copy PASS 6/6 · 값 변경 30 · 키 추가 4 |
| rules-builder | /rules (문장 수집 quote-r1 · 대표 2안 quote-pick · memo-edit 문장 모드) | 2026-12-18T02:07:32+09:00 | 2026-12-18T02:29:00+09:00 | 21 | check-rules --draft PASS 12/12 · 보류 3 · 시안 16/16장 · Custom +5 |
| ux-auditor | /audit preview (문장 수집 회차 1) | 2026-12-18T02:29:12+09:00 | 2026-12-18T02:35:01+09:00 | 6 | check-audit-output-preview PASS 5/5 · 검수 판정 FAIL · Major 1(pv-44 B 태블릿 알약) · Minor 11 |
| rules-builder | /rules fix (문장 수집 시안 회차 1 · pv-44~55) | 2026-12-18T02:35:05+09:00 | 2026-12-18T02:38:55+09:00 | 4 | check-rules --draft PASS 12/12 · 보류 3 · 시안 재캡처 16/16 |
| ux-auditor | /audit preview (문장 수집 회차 2) | 2026-12-18T02:38:58+09:00 | 2026-12-18T02:41:20+09:00 | 2 | check-audit-output-preview PASS · 검수 판정 PASS · 미해결 Critical 0 · Major 0 · 새 Minor 1(pv-56) |
| rules-builder | /rules A안 선택 (문장 수집) | 직접 호출 — 세션 기록으로 채움 | 2026-12-18T13:19:14+09:00 | – | check-rules PASS · lint-copy PASS · direction.md 선택: A · design-rules.md status: draft · 수정 3파일(direction · design-rules · visual-spec) · 시안 해시 변경 없음 |
| prototype-builder | /build (문장 수집 quote-r1 · A안) | 2026-12-18T13:23:39+09:00 | 2026-12-18T16:03:48+09:00 | 160 | capture PASS 1265/1265 · 겹침 609/609 · check-coverage PASS 164/164 · lint-code-copy PASS · lint-tokens PASS · 재작업 4(capture FAIL 3 — 개발 서버 느려짐 · 포트) · 서버 함수 supabase/functions/quote-ocr 추가(실행·배포 안 함) |
| ux-auditor | /audit final (문장 수집 라운드 88) | 2026-12-18T16:04:08+09:00 | 2026-12-18T16:15:43+09:00 | 12 | check-audit-output-final PASS 5/5 · 검수 판정 FAIL · Critical 1(rv-238 떠나기 창 안 보임) · Major 5 · Minor 8 · fix-list 3 |
| ux-writer | /write-copy (rv-244 쓰던 글) | 2026-12-18T16:15:50+09:00 | 2026-12-18T16:16:35+09:00 | 1 | lint-copy PASS 6/6 · 164/164 · 기존 값 변경 7키 · ux-writing.project.md 용어 1줄 |
| prototype-builder | /build fix r1 (라운드 88 · rv-237~248) | 2026-12-18T16:16:38+09:00 | 2026-12-18T16:52:44+09:00 | 36 | capture PASS 1265장 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 content.json 변경 — 재승인 대기) · 고친 지적 Critical 1 · Major 4 · Minor 6 |
| ux-auditor | /audit final (문장 수집 라운드 89 · fix r1 재검수) | 2026-12-18T16:58:36+09:00 | 2026-12-18T17:02:53+09:00 | 4 | check-audit-output-final PASS · 검수 판정 PASS · 5·4·5·4·4·4 · 미해결 Critical 0 · Major 0 · Minor 4(rv-240 · rv-249 · rv-250 · rv-251) · check-review PASS 11/11 |
| structure-builder | /structure (quote-r2 · rv-249 태블릿 겹침 단계 quote-take) | 2026-12-18T17:33:37+09:00 | 2026-12-18T17:35:26+09:00 | 2 | check-contract PASS 9/9 · screens.json · flows.md 변경(G2 재승인 필요) |
| ux-writer | /write-copy (quote-r2 · rv-251 쓰던 글) | 2026-12-18T17:35:29+09:00 | 2026-12-18T17:36:04+09:00 | 1 | lint-copy FAIL 5/6 (G2 승인 뒤 구조 변경 — 재승인 대기 · 문구 검사 모두 PASS 164/164) · 기존 값 변경 7키 + notes 1 |
| rules-builder | /rules (quote-r2 · rv-250 stagger · 검색 강조 규칙을 코드에 맞춤) | 2026-12-18T17:35:29+09:00 | 2026-12-18T17:36:28+09:00 | 1 | check-rules FAIL 14/15 (G2 승인 뒤 구조 변경 — 재승인 대기) · design-rules.md 2곳 · 구현 수정 없음 |
| prototype-builder | /build (quote-r2 · rv-249 quote-take · rv-240 · 실제 저장 연결) | 2026-12-18T17:40:48+09:00 | 2026-12-18T19:22:17+09:00 | 101 | capture PASS 1265장(플러그인 복사본 — filechooser 패치) · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · 새 마이그레이션 20261218020000(운영 미적용) |
| ux-auditor | /audit final (quote-r2 · 라운드 90) | 2026-12-18T19:22:40+09:00 | 2026-12-18T19:25:15+09:00 (review.json 수정 시각 — 결과 도착이 늦어 파일 시각으로 채움) | 3 | check-audit-output-final PASS · 검수 판정 PASS · 5·5·5·5·5·5 · 미해결 0 · check-review PASS 11/11 |
| ux-writer | /write-copy (quote-r3 · 처리방침 문장 수집 3키) | 2026-12-21T00:31:40+09:00 | 2026-12-21T00:32:50+09:00 | 1 | lint-copy PASS 6/6 · 164/164 · 키 추가만 3개 · ux-writing.project.md 1줄 |
| prototype-builder | /build (quote-r3 · 처리방침 문장 수집 3키 조건부 표시) | 2026-12-21T00:40:21+09:00 | 2026-12-21T02:09:10+09:00 | 89 | capture PASS 1265장(플러그인 본체 · 4회차 — 앞 3회 간헐 클릭 시간 초과 · 포트 선점) · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS |
| ux-auditor | /audit final (quote-r3 · 라운드 91) | 2026-12-21T02:09:27+09:00 | 2026-12-21T02:12:52+09:00 | 3 | check-audit-output-final PASS · 검수 판정 PASS · 5·5·4·5·4·4 · 미해결 Critical 0 · Major 0 · Minor 3(rv-252 · rv-253 · rv-254) · check-review PASS 11/11 |
| ux-writer | /write-copy (quote-r3 fix · rv-254 5항 저장 범위) | 2026-12-21T11:56:45+09:00 | 2026-12-21T11:57:15+09:00 | 1 | lint-copy PASS 6/6 · 164/164 · 새 키 값 변경 1 |
| prototype-builder | /build fix (quote-r3 · rv-252 5항 문단 · rv-253 자세히→5항) | 2026-12-21T12:03:08+09:00 | 2026-12-21T12:53:18+09:00 | 50 | capture PASS 1265장(2회차 — 1회차 content.json CRLF 변환으로 해시 다름) · lint-tokens · lint-code-copy · check-coverage PASS · 반송 1(5항 도착 상태가 계약에 없음) |
| ux-auditor | /audit final (quote-r3 fix · 라운드 92) | 2026-12-21T12:53:35+09:00 | 2026-12-21T12:57:27+09:00 | 4 | check-audit-output-final PASS · 검수 판정 PASS · 5·5·5·5·4·5 · 미해결 Critical 0 · Major 0 · Minor 2(rv-253 · rv-255) · check-review PASS 11/11 |
| structure-builder | /structure (quote-r4 · 패널 경로 · 흐린 조각 · privacy-anchor) | 2026-12-21T15:41:34+09:00 | 2026-12-21T15:47:34+09:00 | 6 | check-contract PASS 9/9 · 필수 상태 +3 · 겹침 +5 · [가정] 4건 |
| ux-auditor | /audit precheck (quote-r4 · 회차 83) | 2026-12-21T15:47:36+09:00 | 2026-12-21T15:51:39+09:00 | 4 | check-audit-output-precheck PASS · 검수 판정 PASS · 새 Minor 7(pc-258~264) · 미해결 Critical 0 · Major 0 |
| structure-builder | /structure (quote-r4 · pc-258~264 반영) | 2026-12-21T15:51:42+09:00 | 2026-12-21T15:53:59+09:00 | 2 | check-contract PASS 9/9 · 필수 상태 +1(faint-only) · 겹침 +1 |
| ux-auditor | /audit precheck (quote-r4 · 회차 84 재점검) | 2026-12-21T15:54:02+09:00 | 2026-12-21T15:57:13+09:00 | 3 | check-audit-output-precheck PASS · 검수 판정 PASS · pc-258~264 해결 · 새 Minor 3(pc-265~267) |
| structure-builder | /structure (quote-r4 · pc-265~267 반영) | 2026-12-21T15:57:14+09:00 | 2026-12-21T15:57:46+09:00 | 1 | check-contract PASS · 상태 · 겹침 수 변화 없음 |
| ux-auditor | /audit precheck (quote-r4 · 회차 85 재점검) | 2026-12-21T15:57:49+09:00 | 2026-12-21T15:58:37+09:00 | 1 | check-audit-output-precheck PASS · 검수 판정 PASS · pc-265~267 해결 · 새 지적 0 |
| ux-writer | /write-copy (quote-r4 · 촬영 안내 · 읽은 줄 전체 · 흐린 조각) | 2026-12-21T15:59:32+09:00 | 2026-12-21T16:01:59+09:00 | 2 | lint-copy PASS 6/6 · 기존 값 변경 6키 · 새 상태 4칸 |
| rules-builder | /rules (quote-r4 · 0-15 창 포털 · 흐린 조각 기준 · 5항 도착 · 안내 두 줄) | 2026-12-21T15:59:32+09:00 | 2026-12-21T16:06:08+09:00 | 7 | check-rules --draft PASS 12/12 · Custom +2 · status draft |
| prototype-builder | /build (quote-r4 · 창 포털 · 흐린 조각 · 5항 도착 · 캡처) | 직접 호출 — 세션 기록으로 채움 (G3 기록 2026-12-22T02:16:05+09:00 직후) | 2026-12-22T04:31:32+09:00 | — | tsc 0 · check-coverage PASS 168/168 · capture PASS 1297장 (재실행 4회) · 0-15a 왕복 복원 미구현 |
| ux-auditor | /audit final (quote-r4 · 라운드 93) | 2026-12-22T04:31:40+09:00 | 2026-12-22T04:39:19+09:00 | 8 | check-audit-output PASS · 검수 FAIL (Major rv-256 · Minor 3) · fix 라운드 1/3 |
| prototype-builder | /build (quote-r4 fix r1 · rv-256 · 258 · 259) | 2026-12-22T04:39:23+09:00 | 2026-12-22T05:22:51+09:00 | 43 | check-coverage PASS 168/168 · capture PASS 1297장 첫 회 통과 |
| ux-auditor | /audit final (quote-r4 · 라운드 94 · fix r1 재검수) | 2026-12-22T05:22:51+09:00 | 2026-12-22T05:28:49+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS (Minor rv-257 · 260 · 261) |
| structure-builder | /structure (quote-r5 · 문장 단위 고르기 · 쪽 머리말 묶음 · rv-257 · 261) | 2026-12-22T12:54:00+09:00 | 2026-12-22T12:57:38+09:00 | 4 | check-contract PASS 9/9 · 새 상태 4칸 · 겹침 +1 |
| ux-auditor | /audit precheck (quote-r5 · 회차 86) | 2026-12-22T12:57:38+09:00 | 2026-12-22T13:00:33+09:00 | 3 | check-audit-output PASS · 사전 점검 PASS · Minor pc-268~272 |
| structure-builder | /structure (quote-r5 · pc-268~272) | 2026-12-22T13:00:35+09:00 | 2026-12-22T13:01:48+09:00 | 1 | check-contract PASS 9/9 (첫 실행 FAIL 1 · 입구별 행 분리로 고침) |
| ux-auditor | /audit precheck (quote-r5 · 회차 87) | 2026-12-22T13:01:48+09:00 | 2026-12-22T13:04:04+09:00 | 2 | check-audit-output PASS · 사전 점검 PASS · pc-268~272 해결 · 새 Minor pc-273 · 274 |
| structure-builder | /structure (quote-r5 · pc-273 · 274) | 2026-12-22T13:04:06+09:00 | 2026-12-22T13:05:02+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (quote-r5 · 회차 88) | 2026-12-22T13:05:02+09:00 | 2026-12-22T13:06:28+09:00 | 1 | check-audit-output PASS · 사전 점검 PASS · 새 지적 0 |
| ux-writer | /write-copy (quote-r5 · 문장 단위 · 머리말 묶음 · n개) | 2026-12-22T13:37:11+09:00 | 2026-12-22T13:51:08+09:00 | 14 | lint-copy PASS 6/6 · 172/172 · 기존 값 변경 다수 |
| rules-builder | /rules (quote-r5 · 0-16 문장 나누기 · 머리말 · 이어지는 글) | 2026-12-22T13:37:11+09:00 | 2026-12-22T13:51:08+09:00 | 14 | check-rules --draft PASS · Custom +2 · status draft |
| rules-builder | /rules (quote-r5 · 0-16e 머리말 위치 조건 실측 반송 + 낡은 문구 정리 · 2회) | 2026-12-22T13:51:17+09:00 | 2026-12-22T13:52:33+09:00 | 1 | check-rules --draft PASS · 머리말 실측 4/4 · 오검출 0 |
| prototype-builder | /build (quote-r5 · 0-16 전체 · 0-15a · d 추가분 · rv-260 확인) | 2026-12-22T14:08:06+09:00 | 2026-12-22T16:25:44+09:00 | 137 | check-coverage PASS 172/172 · capture PASS 1317장 (재실행 2회 · 클릭 시간 초과 재현 안 됨) |
| ux-auditor | /audit final (quote-r5 · 라운드 95) | 2026-12-22T16:25:44+09:00 | 2026-12-22T16:35:33+09:00 | 10 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS 첫 통과 (Minor rv-262~266) |
| ux-writer | /write-copy (quote-r6 · 처리방침 시행일 privacy-7-body-with-quote) | 2026-12-22T20:47:12+09:00 | 2026-12-22T20:52:28+09:00 | 5 | lint-copy PASS 6/6 · 키 추가만 2곳 |
| rules-builder | /rules (quote-r6 · rv-262 · 264 · 265 · 266 · 0-15a ② · 0-15d · 1-14 C-1) | 2026-12-22T20:47:12+09:00 | 2026-12-22T20:52:28+09:00 | 5 | check-rules --draft PASS 12/12 · status draft |
| prototype-builder | /build (quote-r6 · rv-262 · 264 · 265 · 266 · 0-15a/d · 1-14 C-1) | 2026-12-22T20:55:37+09:00 | 2026-12-22T21:36:52+09:00 | 41 | tsc 0 · check-coverage PASS 172/172 · capture PASS 1317장 · 반송 1(0-15a ② 규칙 문구) |
| ux-auditor | /audit final (quote-r6 · 라운드 96) | 2026-12-22T21:36:52+09:00 | 2026-12-22T21:42:26+09:00 | 6 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS 첫 통과 (Minor rv-267~269) |
| ux-writer | /write-copy (quote-r7 · rv-268 · 269) | 2026-12-22T22:51:48+09:00 | 2026-12-22T22:53:20+09:00 | 2 | lint-copy PASS 6/6 · 기존 값 변경 2곳 · 키 삭제 1 |
| rules-builder | /rules (quote-r7 · rv-267 · 0-15a ② 토스트 이름) | 2026-12-22T22:51:48+09:00 | 2026-12-22T22:53:20+09:00 | 2 | check-rules --draft PASS · status draft |
| prototype-builder | /build (quote-r7 · rv-267 토스트 이름 · rv-268 · 269 확인) | 2026-12-22T22:58:20+09:00 | 2026-12-23T00:55:14+09:00 | 117 | tsc 0 · check-coverage PASS 172/172 · capture FAIL 3회(1314~1315/1317 · 겹침 click 시간 초과 · 매번 다른 장) — 멈춤 |
| prototype-builder | /build (quote-r7 재캡처 · 개발 서버 정리 뒤) | 2026-12-23T00:56:13+09:00 | 2026-12-23T01:21:11+09:00 | 25 | capture PASS 1317장 첫 회 통과 |
| ux-auditor | /audit final (quote-r7 · 라운드 97) | 2026-12-23T01:21:11+09:00 | 2026-12-23T01:23:18+09:00 | 2 | check-audit-output PASS · check-review PASS 11/11 · 검수 PASS 첫 통과 · 지적 0 |
| structure-builder | /structure (first-book-r1) | 기록 못 함 — 배정 직전 시각을 재지 않음 | 2026-12-23T14:55:16+09:00 | — | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (first-book-r1) | 2026-12-23T14:56:37+09:00 | 2026-12-23T14:58:58+09:00 | 2 | 중단 — 사용자가 가입 경로(?from=)를 보류해 범위가 바뀜 · 판정 없음 |
| structure-builder | /structure (first-book-r1 · 가입 경로 빼기) | 2026-12-23T14:59:13+09:00 | 2026-12-23T14:59:41+09:00 | 0 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (first-book-r1 · 회차 89) | 2026-12-23T14:59:43+09:00 | 2026-12-23T15:03:54+09:00 | 4 | check-audit-output PASS 4/4 · 검수 판정 PASS · 새 Minor 5 (pc-275~279) |
| ux-writer | /write-copy (first-book-r1) | 기록 못 함 — 배정 직전 시각을 재지 못함 | 2026-12-23T15:14:17+09:00 | — | lint-copy PASS 6/6 · 키 5개 추가 · 기존 값 변경 없음 |
| structure-builder | /structure (first-book-r1 · pc-275~279 반영) | 2026-12-23T15:17:38+09:00 | 2026-12-23T15:18:40+09:00 | 1 | check-contract PASS 9/9 |
| ux-auditor | /audit precheck (first-book-r1 · 회차 90) | 2026-12-23T15:18:41+09:00 | 2026-12-23T15:20:54+09:00 | 2 | check-audit-output PASS · 검수 판정 PASS · pc-275~278 닫힘 · 열림 pc-279~281 |
| structure-builder | /structure (first-book-r1 · pc-280·281) | 2026-12-23T15:23:49+09:00 | 2026-12-23T15:24:34+09:00 | 1 | check-contract PASS 9/9 · search 에 default-first 상태 추가 |
| ux-auditor | /audit precheck (first-book-r1 · 회차 91) | 2026-12-23T15:24:34+09:00 | 2026-12-23T15:26:11+09:00 | 2 | check-audit-output PASS · 검수 판정 PASS · pc-279~281 닫힘 · 새 지적 0 |
| ux-writer | /write-copy (first-book-r1 · search default-first) | 2026-12-23T15:29:43+09:00 | 2026-12-23T15:30:28+09:00 | 1 | lint-copy PASS 6/6 · 173/173칸 · 키 추가만 |
| rules-builder | /rules (first-book-r1 · 2안 곁길 한 줄 / 두 갈래 길) | 2026-12-23T15:30:31+09:00 | 2026-12-23T15:39:10+09:00 | 9 | check-rules --draft PASS 12/12 (보류 3) · lint-copy PASS · 시안 캡처 16장 |
| ux-auditor | /audit preview (first-book-r1 · 회차 1) | 2026-12-23T15:39:13+09:00 | 2026-12-23T15:42:03+09:00 | 3 | check-audit-output PASS · 검수 판정 PASS · Minor 4 (pv-57~60) |
| rules-builder | /rules A안 선택 반영 (first-book-r1) | 2026-12-23T15:45:14+09:00 | 2026-12-23T15:46:11+09:00 | 1 | check-rules PASS 15/15 (첫 실행 FAIL — 선택 줄 형식) · lint-copy PASS |
| prototype-builder | /build (first-book-r1) | 2026-12-23T16:08:45+09:00 | 2026-12-23T16:39:36+09:00 | 31 | lint-tokens PASS (첫 실행 FAIL — 포커스 링 2px) · lint-code-copy PASS · check-coverage PASS 173칸 · capture PASS 1321장 · 측정 실제 저장은 DB 변경 대기(기본 꺼짐) |
| ux-auditor | /audit final (first-book-r1 · 라운드 98) | 2026-12-23T16:39:37+09:00 | 2026-12-23T16:43:23+09:00 | 4 | check-audit-output PASS · 검수 판정 PASS · check-review PASS 11/11 · Minor 1 (rv-273) |
| ux-writer | /write-copy (record-names-r1) | 2026-12-27T14:52:59+09:00 | 2026-12-27T14:53:58+09:00 | 1 | lint-copy PASS 6/6 · 173/173칸 · 기존 값 변경(종류 이름) |
| rules-builder | /rules (record-names-r1 · 이름만 · 시안 없음) | 2026-12-27T14:52:59+09:00 | 2026-12-27T14:54:34+09:00 | 2 | check-rules PASS 15/15 · 병렬 뒤 재실행도 PASS |
| prototype-builder | /build (record-names-r1) | 2026-12-27T14:57:57+09:00 | 2026-12-27T15:32:55+09:00 | 35 | lint-tokens · lint-code-copy · check-coverage · capture 모두 PASS 첫 통과(1321장) · 폭 넘침 없음 |
| ux-auditor | /audit final (record-names-r1 · 라운드 99) | 2026-12-27T15:33:00+09:00 | 2026-12-27T15:41:40+09:00 | 9 | check-audit-output PASS · 검수 판정 FAIL · Major 1 (rv-274 옛 이름 「[메모]」) · Minor 3 |
| ux-writer | /write-copy (record-names-r1 · 수정 1 · rv-274 · rv-276) | 2026-12-27T15:41:49+09:00 | 2026-12-27T15:43:48+09:00 | 2 | lint-copy PASS 6/6 |
| rules-builder | /rules (record-names-r1 · 수정 1 · 인용 문구) | 2026-12-27T15:43:49+09:00 | 2026-12-27T15:45:02+09:00 | 1 | check-rules PASS 15/15 |
| ux-writer | /write-copy (record-names-r1 · 수정 1 · 탈퇴 확인 창) | 2026-12-27T15:51:28+09:00 | 2026-12-27T15:51:56+09:00 | 0 | lint-copy PASS 6/6 |
| prototype-builder | /build (record-names-r1 · 수정 1) | 2026-12-27T15:54:21+09:00 | 2026-12-27T16:25:52+09:00 | 32 | lint-tokens · lint-code-copy · check-coverage · capture 모두 PASS 첫 통과(1321장) · 흰 화면 0장 |
| ux-auditor | /audit final (record-names-r1 · 라운드 100) | 2026-12-27T16:25:53+09:00 | 2026-12-27T16:32:16+09:00 | 6 | check-audit-output PASS · 검수 판정 FAIL · Major 1 (rv-277 토스트 {title} · 전부터 있던 결함) · Minor 3 |
| prototype-builder | /build (record-names-r1 · 수정 2 · rv-277) | 2026-12-27T16:32:17+09:00 | 2026-12-27T17:21:03+09:00 | 49 | lint-tokens · lint-code-copy · check-coverage · capture 모두 PASS 첫 통과(1321장) · 화면에 남은 자리표시 0 |
| ux-auditor | /audit final (record-names-r1 · 라운드 101) | 2026-12-27T17:21:04+09:00 | 2026-12-27T18:07:07+09:00 | 46 | check-audit-output PASS · 검수 판정 PASS · check-review PASS · Minor 4 (rv-273 · 279 · 280 · 281) |
| rules-builder | /rules (record-names-r2 · 0-18 줄바꿈 · 검색 첫 안내) | 2026-12-27T18:19:53+09:00 | 2026-12-27T18:22:11+09:00 | 2 | check-rules PASS 15/15 |
| ux-writer | /write-copy (record-names-r2 · 묶음 말) | 2026-12-27T18:19:53+09:00 | 2026-12-27T18:22:28+09:00 | 3 | lint-copy PASS 6/6 · 기존 값 변경 18개 |
| rules-builder | /rules (record-names-r2 · 인용 문구 · 토스트 두 줄) | 2026-12-27T18:22:28+09:00 | 2026-12-27T18:24:14+09:00 | 2 | check-rules PASS 15/15 |
| prototype-builder | /build (record-names-r2) | 2026-12-27T18:27:15+09:00 | 2026-12-27T19:08:45+09:00 | 42 | lint-tokens · lint-code-copy · check-coverage PASS · capture 3회째 PASS(앞 2회 개발 서버 첫 응답 지연) · 1321장 전수 점검 흰 화면 0 |
| ux-auditor | /audit final (record-names-r2 · 라운드 102) | 2026-12-27T19:08:46+09:00 | 2026-12-27T19:15:08+09:00 | 6 | check-audit-output PASS · 검수 판정 PASS · Minor 4 (rv-282~285 · 이어서 수정) |
| rules-builder | /rules (record-names-r2 · 수정 1 · rv-282~285) | 2026-12-27T19:15:09+09:00 | 기록 못 함 — 끝 시각을 재지 못함 | — | check-rules PASS 15/15 |
| ux-writer | /write-copy (record-names-r2 · 수정 1 · rv-282~285 · 처리방침 4항 · 시행일) | 2026-12-27T19:15:09+09:00 | 2026-12-27T19:18:50+09:00 | 4 | lint-copy PASS 6/6 |
| rules-builder | /rules (record-names-r2 · 수정 1 · 처리방침 4항) | 2026-12-27T19:18:50+09:00 | 2026-12-27T19:19:44+09:00 | 1 | check-rules PASS 15/15 |
| prototype-builder | /build (record-names-r2 · 수정 1) | 2026-12-27T19:22:52+09:00 | 2026-12-27T21:03:56+09:00 | 101 | lint-tokens · lint-code-copy · check-coverage PASS · capture PASS (1321장 · 앞서 2회 FAIL — 서버 응답 지연 · 겹침 화면 3장 시간 초과) |
| ux-auditor | /audit final (record-names-r2 · 라운드 103) | 2026-12-27T21:04:04+09:00 | 2026-12-27T21:16:45+09:00 | 13 | check-audit-output PASS · check-review FAIL · Major 1 (rv-289 — 전부터 있던 결함) · Minor 3 (rv-286~288) |
| ux-writer | /write-copy (record-names-r2 · 수정 2 · rv-286 · 288 · 시행일) | 2026-12-27T21:17:16+09:00 | 2026-12-27T21:20:01+09:00 | 3 | lint-copy PASS 6/6 |
| rules-builder | /rules (record-names-r2 · 수정 2 · rv-288 · 289 · 겹침 순서 0-19) | 2026-12-27T21:17:16+09:00 | 2026-12-27T21:23:39+09:00 | 6 | check-rules PASS 15/15 |
| ux-writer | /write-copy (record-names-r2 · 수정 2 · 처리방침 1항 줄바꿈) | 2026-12-27T21:20:10+09:00 | 2026-12-27T21:25:03+09:00 | 5 | lint-copy PASS 6/6 |
| prototype-builder | /build (record-names-r2 · 수정 2 · 창 겹침) | 2026-12-27T21:27:49+09:00 | 2026-12-27T23:27:39+09:00 | 120 | lint-tokens · lint-code-copy · check-coverage PASS · capture FAIL 3회 (겹침 화면 1~2장씩 누름 10초 초과 · 매번 다른 장) → 중단 |
| rules-builder | /rules (record-names-r2 · 수정 2 · 막기 문장 0-19b) | 기록 못 함 — 캡처 시작(23:30 무렵)과 함께 배정 | 2026-12-27T23:31:33+09:00 | — | check-rules PASS 15/15 |
| (코디네이터) | capture 4회차 (record-names-r2 · 수정 2 · 에뮬레이터 꺼진 뒤 · 데운 서버 재사용) | 2026-12-27T23:30:38+09:00 | 2026-12-27T23:53:59+09:00 | 23 | capture PASS 9/9 · 1321장 · 전수 점검 흰 화면 0 · 불러오는 중 0 · 다른 화면 0 |
| ux-auditor | /audit final (record-names-r2 · 라운드 104) | 2026-12-27T23:55:07+09:00 | 2026-12-28T00:06:07+09:00 | 11 | check-audit-output PASS · check-review FAIL · Major 1 (rv-290 — 전부터 있던 결함) · Minor 1 (rv-291) · fix 라운드 3/3 → 사용자 결정 대기 |
| prototype-builder | /build (record-names-r2 · 수정 3 · rv-290 · 겹침 창 전체 점검) | 2026-12-28T00:10:01+09:00 | 2026-12-28T00:58:46+09:00 | 49 | lint-tokens(1회 FAIL 뒤) · lint-code-copy · check-coverage PASS · 캡처는 코디네이터가 따로 돌림 |
| (코디네이터) | capture (record-names-r2 · 수정 3) | 2026-12-28T00:59:02+09:00 | 2026-12-28T01:21:05+09:00 | 22 | capture PASS 첫 통과 · 1321장 |
| ux-auditor | /audit final (record-names-r2 · 라운드 105) | 2026-12-28T01:21:48+09:00 | 2026-12-28T01:41:34+09:00 | 20 | check-audit-output PASS · check-review PASS 11/11 · 검수 판정 PASS · Minor 5 (rv-291~295) |
| rules-builder | /rules (record-names-r3 · rv-291~295 · 토스트 자리 · 포커스 0-20) | 기록 못 함 — 01:53 무렵 배정 | 2026-12-28T01:57:12+09:00 | — | check-rules PASS 15/15 |
| prototype-builder | /build (record-names-r3 · 토스트 자리 · 포커스 · 개수) | 2026-12-28T01:58:11+09:00 | 2026-12-28T02:39:45+09:00 | 42 | lint-tokens · lint-code-copy · check-coverage PASS · 캡처는 코디네이터가 따로 돌림 |
| (코디네이터) | capture (record-names-r3) | 2026-12-28T02:42:09+09:00 | 2026-12-28T03:04:53+09:00 | 23 | capture PASS |
| ux-auditor | /audit final (record-names-r3 · 라운드 106) | 2026-12-28T03:05:45+09:00 | 2026-12-28T03:34:24+09:00 | 29 | check-audit-output PASS · check-review PASS 11/11 · 검수 판정 PASS 첫 통과 · Minor 3 (rv-296~298 · 모두 전부터 있던 것) |
> 하네스 개선 메모 (2026-11-29): 병합 전 바이트 백업을 tar 로 바꿨다가 Windows 경로(C:)를 원격 주소로 읽어 실패 — 백업 실패를 확인하지 않고 병합했다. 다음부터 백업 파일 수 · 크기를 확인한 뒤 병합한다(cp 방식 유지). 복원은 approvals.json 파일별 해시 · 캡처 코드 해시로 줄바꿈 변형을 맞춰 해냈다.
- 히스토리 머리 줄 C안: 최종 검수 3라운드(r64 FAIL → r65 FAIL → r66 PASS). 원인은 시각이 아니라 보기 전환 구조(갈래마다 스위치를 새로 그림) — 포커스 유실 → 복원 방식 → 빠른 연속 전환 타이머. 하네스 개선 후보: 구현 담당 자체 확인에 「빠른 연속 입력 · 키 누르고 있기」 시나리오를 기본으로 넣기.
- 메모 사용성 QA 수정 라운드(memo-ux-r1 · 2026-11-30): 코디네이터 사용성 QA(design/06-qa/2026-11-30-memo-ux) → PRD 결정 기록 → 구조(사전 점검 회차 67 PASS · Major 1 → 68 · 69 재점검 뒤 G2) → 규칙 · 문구 병렬(G3 첫 통과) → 구현(라운드 74) → 최종 검수 r73 FAIL(rv-213 Major · 칩 줄 scroll-snap 이 첫 그림 뒤 줄 끝으로 다시 맞춤 · 캡처로만 드러남) → 규칙 0-9k(G3 재승인 1회) → 구현 라운드 75 → r74 PASS → G5. 게이트 첫 통과: G2 ✗(사전 점검 지적을 G2 전에 모두 닫음) · G3 ✓ · 최종 검수 ✗(수정 1/3). 남은 것: rv-217(규칙 글을 구현값에 맞춤 · 다음 /rules). 하네스 개선 근거: capture 가 routes.json 화면×상태 줄의 waitFor 를 읽지 않아 rv-216(찾는 중 화면 캡처) 같은 시점 문제가 생길 수 있음.
- 메모 찾기 라운드(memo-find-r1 · 2026-11-30): PRD 결정(검색 = 본문 · 책 제목 · 챕터 + 달 바로 가기) → 구조(사전 점검 70 PASS Minor 13 → 71 → 72 · G2 전에 모두 닫음) → 규칙 · 문구 병렬(사용자 결정 2건: 강조 밑줄 · 스위치 글자만) → G3 → 구현 라운드 76(86분 · 사용자 발견 books sticky 겹침 함께) → 최종 검수 r75 FAIL(rv-218 · sticky z 1→4 가 첫 등록 성공 연출 위로 — 한 곳 고치다 다른 화면 회귀) → 쌓임 순서 표 0-10k(G3 재승인 · lint-tokens 가 숫자 변수 정의를 막아 「숫자 + 주석」으로 G3 한 번 더) → r76 FAIL(rv-224 닫힘 포커스 BODY) → r77 PASS → G5. 게이트 첫 통과: G2 ✗(지적을 G2 전에 닫음) · G3 ✓ · 최종 검수 ✗(수정 2/3). 남은 것: rv-226(진행 원 크기 규칙 글) · rv-227(닫힘 포커스 경유 프레임). 하네스 개선 근거: ① 캡처가 스크롤 0 상태뿐이라 sticky 겹침 · z 회귀를 못 잡음(검수가 브라우저 스크립트로 보완) ② lint-tokens 가 z-index 같은 무단위 층 숫자를 프로젝트 변수로 못 두게 해 규칙을 우회 형태로 바꿈 ③ measure 가 포커스 · 스크롤 조작을 못 재 증거가 참고 스크립트에 머묾.
- 메모 찾기 마무리(memo-find-r2 · 2026-11-30): 규칙(rv-226 · rv-227 · 부품 안 장식 z 행) → G3 → 구현 라운드 80 → 최종 검수 r78 PASS 첫 통과 · 미해결 0 · 전 항목 5점 → G5. 관찰: 캡처 click 시간 초과가 5853 을 영상 촬영과 같이 쓸 때 두 번 남(재실행 통과) — 캡처와 영상 촬영 시간을 겹치지 않게.
- 「메모 찾기」 칸(memo-find-r3 · 2026-11-30): 사용자 UX 제안(FAB · 「문장 탐색」) 검토 → 목록 위 검색 칸 + 「메모 찾기」 이름으로 → 사용자 「빠르게」 요청에 맞춰 사전 점검 1회(Minor 는 P4 로) · 규칙 · 문구 병렬 → 구현 라운드 81(+ 실제 모드 1,000줄 한도 · 달 개수 서버 함수 — 사용자 질문 「오래 많이 쓴 경우」에서 발견) → r79 PASS 첫 통과 · 미해결 0 → G5. 걸린 시간 약 40분(구조 1 · 점검 2 · 문구 1 · 규칙 3 · 구현 26 · 검수 6). 하네스 개선 근거: 모의 데이터가 작아 API 1,000줄 한도 같은 규모 문제는 검수로 못 잡음 — 대량 · 장기 모의 상태가 필요.
- 달 목록 연도 칩(memo-years-r1 · 2026-11-30): 사용자 질문 「오래 많이 쓴 경우」 → 운영 DB 달 개수 함수 · 1,000줄 한도(직전 라운드) → 연도 칩 + 4년치 · 1,500개 모의 상태. 사전 점검 74 Major(pc-216 먼 해 이동이 상한에 걸림 — 대량 모의를 만들자 바로 드러남) → 「그 달부터 받기」 확정 → G2 · G3 → 구현 82(42분) → r80 FAIL(rv-228 태블릿 칩 위 화살표 겹침 · rv-229 캡처 반복 실패) → 83 → r81 PASS · 미해결 0 → G5. 교훈: 대량 모의 상태 하나가 설계 단계에서 규모 문제(상한 · 연속 이어 받기)를 잡았다 — 규모가 커질 수 있는 목록은 처음부터 대량 모의를 둔다.
- 온보딩 개편(onboarding-r1 · 2026-12-03): 사용자 질문 「온보딩도 최신에 맞게」 → 3장 → 4장(메모 남기기 · 메모 다시 찾기 · 사용자 결정 「서비스를 명확히 인지」) + 첫 메모 안내 → PRD 온보딩 두 줄 합침(prdRef 게이트 충돌 해소) → 구조 · 사전 점검 → G2 → 규칙 · 문구(문구 lint-copy FAIL 1회 — 계약에서 빠진 상태 키 삭제 허용으로 해결) → G3 → 구현 → r82(사용자 결정 「다듬고 승인」 · 안내 구별 · 밀림 모션 · 3 · 4장 그림 결 맞춤) → G3 재승인 → 구현 85 → r83 PASS · 미해결 0 · 전 항목 5점 → G5 2026-12-03T19:57:30. 관찰: 태블릿 「읽는 중」 칩이 옅게 찍힌 것은 캡처 때 마우스가 칩 위에 남아 마우스 올림 색으로 찍힌 것 — 캡처 전에 마우스를 화면 밖으로 옮기면 거짓 지적이 줄어든다.
- 설문 입구(survey-entry-prd · 2026-12-05): PRD(사용자 결정 · 문구 위임 · 일반 이벤트 표 · 처리방침) → app_events 운영 적용(하네스 밖) → 문구(키 추가 14) → 구조 · 사전 점검 r77(첫 통과 · 「측정 실패해도 열림」 추정 → 사용자 결정으로 PRD 반영) → G2 → 규칙 0-12(첫 통과 · 추정 규칙 3건 사용자 확정) → G3 → 구현 86(capture 시간 초과 2회 — 무관한 겹침 화면 · 3회째 PASS) → 360 실측에서 마이 입구 설명 두 줄 → 문구 줄임 → check-coverage FAIL 1회(G3 뒤 값 변경 · 재작업 아님 · 재승인 대기) → G3 재승인 → 다시 캡처 PASS(네 크기 한 줄) → r84 PASS · 미해결 Critical/Major 0 · Minor 3(rv-233~235) → G5 2026-12-05. 교훈: 실측 대상 문구는 /write-copy 때 가장 좁은 열(1024 오른쪽 열)의 가용 폭을 함께 넘기면 G3 재승인 한 번을 줄일 수 있다. 남은 것: 처리방침 시행일(배포 날짜 결정 뒤 /write-copy) · Minor 3건 다음 다듬기 라운드.
- 설문 입구 A안(2026-12-05 · 같은 브랜치 이어서): 로컬 확인 중 사용자 의견 「서브 문구까지 있어야 하나」 → A안(한 줄 · 오른쪽 흐린 값 「약 8분」) + 시행일 2026.12.05. → 문구 · 규칙(추정 1건 rv-235 자리 유지 확정) → G3 → 구현 87(사용자 중단 1회 · capture 시간 초과 6회 — 다른 프로그램 부하) → 사용자 결정으로 capture.concurrency 2 → capture 첫 시도 PASS(15분) · config.json 이 시안 해시에도 들어가 시안 재캡처 · /audit preview 회차 9 → 도움말 줄 18→19 실측 반송 → G3 → r85 PASS · 6항목 5점 · 미해결 0 → G5. 교훈: ① config.json 은 코드 해시 · 시안 해시 모두에 들어가므로 설정 변경은 시안 재검수까지 부른다 — 하네스에서 캡처 실행 설정을 해시 밖으로 빼는 것을 검토. ② 동시 4장은 다른 프로그램이 떠 있으면 시간 초과가 잦다 — 2장이 재시도 없이 더 빨랐다(58분 → 15분).
- 스크롤 내비게이션(scroll-nav-r1 · 2026-12-05): 사용자 요청(하단 바 아래로 숨김 · 위로 다시 보임 · 안내 줄 고정 해제) → 「gnb」 뜻 정정 2회(하단 바 ↔ 상단 머리 · 사전 점검 1회 중단) → 최종 정리(히스토리만 상단 고정) → 구조 · 사전 점검 r78(Major 1 pc-230 등록 일괄 선택 바 겹침 · G2 전 수정) → 수정 → r79 PASS → G2 → 규칙 0-13(추정 규칙 12건 · 세부값 위임) · lint-copy FAIL 1회(새 상태 5칸 문구 없음 → /write-copy 키 추가 5) → G3 → 구현 88(capture 첫 시도 PASS · 969장 · concurrency 2 · 범위 밖 stack.json 변수 3개 등록 — 규칙 지시) → 사용자 로컬 확인 → r86 PASS · 5·5·5·4·5·5 · Minor 1(rv-236 스크롤 확인용 모의 데이터 표지 · 제목 불일치) → G5 2026-12-05. 교훈: ① 사용자의 「gnb」 같은 용어는 구조 배정 전에 화면 캡처 위 위치로 한 번 확인하면 사전 점검 중단을 줄인다. ② 동작 규칙(스크롤 문턱 · 얼림 조건)은 measure 정지 화면으로 증거가 남지 않는다(sn-05 · 07 · 10 · 11) — 하네스에 조작 시나리오 증거 형식이 필요. ③ 스크롤 확인용 모의 데이터도 실제 책처럼 만들도록 /build 지시에 넣는다. 남은 것: rv-236 · 빠진 measure 증거 · 글자 크게 150% 측정 — 다음 다듬기 라운드.
- 모의 데이터(mock-data-r1 · 2026-12-05): rv-236 → 구현 fix(재작업 1 — 기존 표지 그림에 제목이 박혀 있어 다른 제목에 붙이면 어긋남 → 「표지 없음」 자리로) → r87 PASS · 6항목 5점 · 미해결 0 → G5 2026-12-05. 교훈: 모의 데이터 표지는 제목이 박힌 그림이라 재사용이 안 된다 — 표지 다양화는 제목 없는 2D 표지 소스가 필요.
- 문장 수집(quote-r1 · 2-2b · 2026-12-17~18): 구조 · 사전 점검 r80~82 → G2 → UX 라이팅 문서(vkc) 비교 뒤 프로젝트 규칙 6개 추가 · 문구 2회(이름 바꾸기 「문장 · 메모」 · 「기록 찾기」) → /rules 2안 → 시안 검수 회차 1 FAIL(Major pv-44) · 회차 2 PASS → A안 「조용한 줄 목록」 선택 → G3 → 구현 160분(capture FAIL 3 — 개발 서버 느려짐 · 포트) → r88 FAIL(Critical rv-238 떠나기 창이 흐름 층 아래 · Major 5) → 문구 rv-244 · fix r1 → G3 재승인 → r89 PASS · 5·4·5·4·4·4 · Minor 4 남음 → G5 2026-12-18. 교훈: ① 측정 증거가 요소 묶음만 재면 안쪽 어긋남(rv-242) · 넘침(rv-237)을 놓친다 — 측정 대상에 묶음 안 첫 요소와 이웃 영역을 함께 넣는다. ② Portal 로 뜨는 확인 창은 앱 안 고정 층(z-index)과 순서를 캡처로 확인해야 한다 — 열린 것처럼 동작해도 안 보일 수 있다. ③ 코디네이터가 사전 점검 지적 id 를 잘못 옮기면(pc→pv) 구현이 찾지 못한다 — id 는 판정 파일에서 복사한다. ④ 문구 이름 바꾸기는 한 번에 전부 — 일부만 바꾸면(쓰던 메모→쓰던 글) 다음 라운드 지적(rv-251)과 재승인이 또 생긴다. 남은 것: rv-240 · 249 · 250 · 251 · 사용자 아이디어 「찍고 바로 저장」(사용자 실사용 테스트 뒤 결정) · 실제 저장소 문장 종류 연결 · 서버 함수 배포 전 Cloud Vision 약관 확인과 예산 알림.
- **quote-r6 (2026-12-22)** — 운영 공개(12-22 · 사용자 결정 「그냥 배포하고 써 보며 피드백」) 직후 Minor rv-262~266 + 처리방침 시행일(문장 수집 켜짐 때 2026.12.22.). 구조 변경 없어 G2 생략 · 문구 · 규칙 병렬(각 5분) → G3 → /build(41분 · 캡처 첫 회 통과 · 반송 1: 0-15a ② 규칙 문구가 실제 보관 칸과 다름) → r96 PASS 첫 통과(5·5·5·5·4·4) → G5. 재작업 0. 교훈: 규칙 작은 수정 라운드도 구현이 규칙 문구 사실 오류를 찾아낸다 — 반송은 다음 라운드 Minor(rv-267)로. 남은 것: rv-267(0-15a ② 토스트 이름) · rv-268(처리방침 5항 「줄」→「문장」 · 운영 노출 중) · rv-269(안 쓰는 too-long-single-note 키).
- **quote-r7 (2026-12-22 ~ 12-23)** — 남은 Minor rv-267(입구 ② 보관 토스트 이름 → memo-draft-kept-toast · 이름 하나에 모양 하나) · rv-268(운영 노출 중인 처리방침 5항 「줄」→「문장」) · rv-269(안 쓰는 키 삭제). 문구 · 규칙 병렬(2분) → G3 → /build(117분 · 코드는 바로 끝났으나 capture 3회 FAIL — 겹침 click 시간 초과 2~3장씩 매번 다른 장) → 멈추고 보고 → 코디네이터가 띄워 둔 채 남긴 개발 서버 3개(12-18 · 12-21) 정리 → 재캡처 첫 회 통과(25분) → r97 PASS(전 항목 5점 · 지적 0) → G5. 교훈: 캡처 흔들림의 원인이 또 코디네이터의 남은 개발 서버였다(quote-r4 와 같은 원인) — /build 배정 전 5173~ 대기 서버를 확인 · 정리하는 것을 코디네이터 점검 항목으로 둔다.
- **quote-r2 (2026-12-18 ~ 12-21)** — 라운드 89 Minor 4건 정리 + 실제 저장 연결(운영 미적용). 설계 수정 3건(구조 · 문구 · 규칙)을 한 라운드에 모아 G2 · G3 재승인 한 번씩 → /build 1회 → 검수 라운드 90 첫 통과(6항목 5점 · 미해결 0) → G5 12-21. 재작업 0. 배운 점: 계약이 「실제와 같은 단추」를 요구하면 캡처 도구가 파일 선택 창 같은 브라우저 동작을 넘겨야 한다 — 이번엔 구현 에이전트가 플러그인 복사본으로 우회했고, 사용자 결정으로 플러그인 본체 lib/browser.mjs openOverlay 에 filechooser 처리를 넣었다(하네스 개선 근거).
- **quote-r4 (2026-12-21 ~ 12-22)** — 실사용 테스트에서 나온 태블릿 창 갇힘 · 흐린 조각 · 촬영 안내 + rv-253 · 255. 구조 사전 점검 3회(r83~85) → G2 → 문구 · 규칙 병렬 → G3 → /build(135분 · 캡처 재실행 4회) → r93 FAIL(Major rv-256 — 규칙에 있던 「자세히」 왕복 복원을 구현이 범위 밖으로 판단해 뺌) → fix r1(43분 · 캡처 첫 회 통과) → r94 PASS(5·4·5·5·4·5) → G5 12-22. 재작업 1. 교훈: ① 구현 에이전트가 확정 규칙 일부를 「이번 범위 밖」으로 스스로 빼면 반송 질문으로만 남고 검수에서 Major 가 된다 — 배정 프롬프트에 범위를 적을 때 규칙 절 전체(예: 0-15a~e)를 함께 적는다. ② 코디네이터가 띄운 실제 모드 개발 서버를 캡처 전에 끄지 않으면 캡처 겹침 클릭이 시간 초과로 흔들린다(끈 뒤 fix 라운드는 첫 회 통과). 남은 것: rv-257 · 260 · 261 · 흐린 줄 임계값 실사진 보정(quote-ocr confidence 운영 배포 12-22 v3).
- **흐린 줄 기준값 실사진 확인 (2026-12-22)** — 사용자 휴대폰 사진 5장(밝음 · 기울어짐 · 아래 흐림 · 흔들림 포함)을 운영 함수와 같은 요청 · 같은 문단 추출로 Vision 에 직접 보내 34줄을 쟀다(사진 · 글은 저장소 밖 · 운영 사용량 안 셈). 제대로 읽힌 줄 30개는 확신도 0.94~1.00, 쓰레기 조각 3개는 0.42~0.72 · 글자 없음 — 지금 기준(QUOTE_FAINT)으로 34줄 모두 맞게 갈림(잘못 내림 0 · 못 내림 0). 사이가 넓어 값은 그대로 둔다(G3 재승인 없음). 각주 숫자 「2」(확신도 0.98)는 규칙 ③대로 보통 줄로 남음 — 장 번호 보호와 맞바꾼 것. 새로 본 것: Vision 「줄」은 문단 단위라 긴 문단은 351자 한 항목으로 온다 · 쪽 머리말 · 쪽수 줄도 보통 줄로 온다 → 다음 기능 라운드 후보.
- **quote-r5 (2026-12-22)** — 실사진에서 본 「줄 = 문단(최대 351자)」 · 「쪽 머리말 · 쪽수가 보통 줄로 옴」을 풀고 Minor rv-257 · 260 · 261 을 함께 닫은 라운드. 구조 사전 점검 3회(r86~88) → G2 → 문구 · 규칙 병렬 → 규칙의 머리말 기준(사진 가장자리 10%)을 실사진 값에 대어 보니 4개 중 1개만 잡혀 반송 → 「위에서 읽은 순서로 처음 · 마지막 · 24자 이하 · 숫자 포함 · 끝 문장부호 없음」으로 바꿔 4/4 · 잘못 잡음 0 → G3 → /build(137분 · 캡처 3회째 통과) → r95 PASS 첫 통과(4·4·5·5·4·5) → G5 12-22. 재작업 1(규칙 반송). 교훈: ① 규칙이 실데이터 판정 기준을 새로 정하면 G3 전에 코디네이터가 실측값에 대어 본다 — 그럴듯한 기준(가장자리 %)이 근접 촬영에서 틀렸다. ② 구현 배정에 규칙 절 전체(0-16a~i)를 범위로 적은 뒤 확정 규칙 누락 Major 가 없어졌다. 서버 변경 없음(운영 배포 없음). 남은 것: Minor rv-262~266 · 0-15a ② · 0-15d 표현 정리.
- **record-names-r1 (2026-12-27)** — 사용자 질문 「문장 · 메모 무슨 차이일까」 → 종류를 고르는 자리의 이름만 「책 속 문장 · 내 메모」로. 문구 · 규칙 병렬 → G3 → /build → r99 FAIL(Major rv-274 — 저장 이유 줄에 남은 옛 이름 [메모]) → 묶음 이름 「기록」 · 탈퇴 확인 창 「문장」 추가 → G3 재승인 1회 → r100 FAIL(Major rv-277 — 이번 변경과 무관한 전부터 있던 결함: 저장 토스트에 {title} 그대로) → r101 PASS → G5. 재작업 2. 남은 Minor rv-273 · 279 · 280 · 281. 교훈: ① 이름을 바꿀 때는 그 이름을 가리키는 안내 문장([메모] 꼴)까지 첫 문구 배정에서 훑는다 ② 계약에 없는 상태(저장 이유 줄)는 캡처가 없어 놓치기 쉽다 ③ 하네스 개선 후보: 자리표시({영문})가 화면에 남는지 보는 검사 · 캡처가 흰 화면 · 불러오는 중을 걸러 내는 검사(rv-260 · 275 · 278 · 280 반복).
- **record-names-r2 (2026-12-27~28)** — r1 의 남은 지적(빈 화면 문구 · 줄바꿈 · 검색 첫 안내 · 캡처 흰 화면) + 처리방침 4항 「문장」 · 시행일 12.28. r102 PASS 뒤 Minor 4건을 이어 고침 → r103 FAIL(Major rv-289 — 전부터 있던 결함: 폰 기록 목록 뒤에 책 관리 창이 열림) → r104 FAIL(Major rv-290 — 전부터 있던 결함: 「보기」 목록의 책 제목이 책 관리를 안 엶 · 사용자가 한 라운드 더 선택) → r105 PASS → G5. G3 승인 4회 · 캡처 FAIL 7회(서버 첫 응답 지연 · 누름 10초 초과). 남은 Minor rv-291~295 · 규칙 글 보완 2건(1-16 G 가운데 창 · 0-10k 딤 층 1). 교훈: ① 같은 종류의 결함은 한 건씩 고치지 말고 「덮는 화면 × 위에 뜨는 창」을 한 번에 점검한다(수정 3 에서 8건을 한꺼번에 찾음) ② 층(z-index)과 막기(inert)는 늘 함께 본다 ③ 캡처는 부하가 원인으로 보였다 — 에뮬레이터가 꺼지고 데운 서버를 재사용한 뒤 두 번 연속 첫 시도에 통과(22~23분) ④ 시행일이 있는 라운드는 배포 날짜 여유를 먼저 잡는다.
- **record-names-r3 (2026-12-28)** — r2 의 남은 Minor rv-291~295(토스트 자리 · 목록 닫힌 뒤 포커스 · 되돌리기 뒤 기록 수). 규칙 0-20 → G3 → /build → 캡처 첫 통과 → r106 PASS 첫 통과 → G5. 재작업 0. 남은 Minor rv-296~298(모두 전부터 있던 것). 교훈: ① 화면마다 맞추던 토스트 자리를 계산 한 곳으로 모으니 세 지적이 함께 풀렸다 ② 캡처 전에 부하가 낮아질 때까지 기다리게 하니 첫 시도에 통과했다 ③ Minor 는 매번 라운드를 열지 말고 써 본 불편과 모아서 고친다.
