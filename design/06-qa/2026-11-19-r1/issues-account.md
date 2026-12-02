# QA 1회차 — 계정 · 기타 화면 실패 목록 (2026-11-19)

범위: 온보딩 · 로그인 · 약관 · 마이 · 설정 · 의견 · 소개 · 약관 문서 · 히스토리 · 전체 내비게이션 (책 관리 · 등록 · 검색 제외)
환경: 모의 모드(msw) `npx vite --port 5183` · Playwright 크로미움 · 시나리오는 [scenarios-account.md](scenarios-account.md)
「고칠 곳 추정」은 코드를 읽고 짐작한 것이다 — 고치지 않았고 확인도 하지 않았다.

| id | 심각도 | 한 줄 | 시나리오 |
|---|---|---|---|
| IA-01 | Major | 탈퇴를 마친 뒤 브라우저 뒤로를 누르면 설정 화면이 다시 열린다(탈퇴한 계정의 「카카오로 연동됨」 · 로그아웃 · 회원탈퇴 버튼이 그대로) | QA-12 |
| IA-02 | Major | 하위 화면(설정 · 의견 · 소개 · 약관 · 소개 다시 보기)을 주소로 바로 열면 화면 안 뒤로(‹) 버튼이 앱을 떠나 빈 페이지로 간다 | QA-22 |
| IA-03 | Minor | 약관 화면에서 탭을 바꿔도 주소의 `?tab=` 이 그대로라 새로고침 · 공유 시 다른 문서가 열린다 | QA-15 |
| IA-04 | Minor | (모의 모드) 로그아웃 뒤 앱 안에서 /settings · /feedback 으로 가면 로그인으로 돌려보내지 않고 화면이 그대로 열린다 | QA-11 |
| IA-05 | Minor | 1024 히스토리에서 자동으로 골라 둔 책이, 창을 768 미만으로 줄이면 관리 시트로 저절로 열린다 | QA-24 · QA-23 |

---

## IA-01 · Major · 탈퇴 뒤 뒤로가기가 설정 화면을 되살린다
- **재현** (mobile 375 · 온보딩 본 기기): /my → 설정 → 회원탈퇴 → 확인 팝업 「회원탈퇴」 → 로그인 화면 + 「회원탈퇴를 마쳤어요」 → 브라우저 뒤로
- **기대**: 로그인에 머문다(또는 다시 로그인으로 돌려보낸다). 근거 — flows F8 3단계 「로그아웃하면 … 브라우저 뒤로를 눌러도 설정으로 돌아오지 않고 로그인에 머문다」, 같은 단계의 탈퇴 분기는 같은 결과(로그인)로 끝나고 로그아웃보다 더 강하게 계정이 없어진 상태. 코드 주석 ft-07 「보호된 화면이 남지 않게」.
- **실제**: 주소 /settings, 설정 화면이 「연동 계정 · 카카오로 연동됨 · 로그아웃 · 회원탈퇴」로 그대로 보이고 탈퇴 토스트도 그 위에 남아 있다. 한 번 더 뒤로 → /my → 401 → /login 으로 돌아간다. 로그아웃(팝업 없음)은 같은 조작에서 로그인에 머문다 — 탈퇴만 다르다.
- **증거**: evidence/account/QA-12-2-withdrawn-toast.png · QA-12-3-back-after-withdraw.png
- **고칠 곳 추정**: `src/screens/settings/SettingsScreen.tsx` 탈퇴 성공 처리. 확인 팝업이 `useOverlayBack` 으로 history 항목을 하나 더 쌓은 채로 `navigate("/login", { replace: true })` 를 불러, 바뀌는 것은 팝업 항목뿐이고 그 아래 /settings 항목이 남는다(history: … /my · /settings · /login). 팝업 항목을 먼저 되감은 뒤(router 의 `leaveTo` 처럼 `history.go(-n)` 후 replace) 이동하거나, /settings 도 세션이 없으면 로그인으로 보내야 한다(IA-04 와 같은 뿌리). 실제 모드에서는 App.tsx 가드가 /settings 를 로그인으로 돌릴 것으로 보이나 **확인 안 함**.

## IA-02 · Major · 깊은 주소로 연 하위 화면의 뒤로 버튼이 앱을 떠난다
- **재현** (mobile 375 · 새 탭): 주소창에 /settings (또는 /feedback · /about · /legal?tab=privacy · /onboarding?replay=1 → 닫기 뒤 /about) 를 직접 연다 → 화면 위 ‹ 뒤로
- **기대**: 앱 안의 윗 화면(마이 · 소개)으로 간다. 근거 — flows F8 4 · 9 · 11단계 「뒤로 돌아간다 → my」, 모바일 하위 화면은 탭바를 숨기므로(rv-28) ‹ 가 유일한 나가는 길이다(`usability:사용자 통제와 자유`).
- **실제**: 4개 화면 모두 `about:blank` 로 나간다(브라우저 첫 페이지). 소개 다시 보기를 주소로 연 경우도 닫기 → /about → ‹ 에서 빈 페이지.
- **증거**: evidence/account/QA-22-1-settings-deeplink-back.png (빈 페이지)
- **고칠 곳 추정**: `src/app/AppShell.tsx` `SubBar` 의 `onClick={goBack}` (= `history.back()`). 들어온 앱 안 화면이 없을 때(router 의 `entryFrom === null` · 첫 항목) 부모 화면(/my, 약관은 들어온 곳 · 소개는 /my)으로 replace 이동하는 대체 경로가 필요하다. 단, 가입 중 약관(login → legal) 은 지금처럼 history.back 이어야 체크 상태가 남는다(QA-01 통과 조건).

## IA-03 · Minor · 약관 탭과 주소가 어긋난다
- **재현**: 마이 → 이용약관(/legal?tab=terms) → 「개인정보 처리방침」 탭 → 주소 확인 → 새로고침
- **기대**: 고른 탭이 주소에 남아 새로고침 · 링크 공유 · 뒤로/앞으로에서 같은 문서가 열린다(마이에서 두 메뉴가 서로 다른 주소로 각 문서를 여는 구조와 일관).
- **실제**: 탭을 바꿔도 주소는 `?tab=terms` 그대로. 반대로 /legal?tab=privacy 에서 이용약관 탭으로 바꾼 뒤 새로고침하면 개인정보 처리방침이 다시 열린다.
- **증거**: evidence/account/QA-15-1-legal-privacy.png (개인정보 탭 선택 · 주소는 측정값 `/legal?tab=terms`)
- **고칠 곳 추정**: `src/screens/legal/LegalScreen.tsx` `onValueChange` — `history.replaceState` 로 `?tab=` 갱신.

## IA-04 · Minor · (모의 모드) 로그아웃 뒤 설정 · 의견 화면이 열린다
- **재현**: 로그인 상태 → 설정 → 로그아웃 → 로그인 화면에서 앱 안 이동으로 /settings · /feedback 을 연다(주소 이동 + popstate — 새로고침 없이)
- **기대**: 로그인으로 돌려보낸다. 근거 — `src/lib/api.ts` 주석 「세션이 없으면(로그아웃 · 탈퇴 뒤) 로그인으로 돌려보낸다 — 보호된 화면이 남지 않게 (ft-07)」.
- **실제**: /my · /history 는 401 → /login 으로 돌아가지만 /settings 는 설정 화면 그대로(모의 모드는 설정이 API 를 부르지 않음), /feedback 은 의견 입력 화면 그대로(초안 응답은 세션 확인 없음). IA-01 의 「뒤로 → 설정」도 이 때문에 보인다.
- **증거**: evidence/account/QA-11-4-settings-after-logout.png
- **고칠 곳 추정**: 모의 응답 `src/mocks/handlers.ts` `feedbackDraft`(세션 확인 없음) · 설정 화면(모의 모드에서 `api.me()` 를 부르지 않음) — 또는 App.tsx 가드를 모의 모드에도 적용. 실제 모드는 App.tsx 가드(`useSupabase` 일 때 로그인 · 약관 미완료면 /login)로 막힐 것으로 **추정**(실제 모드 확인 필요).

## IA-05 · Minor · 화면을 줄이면 히스토리 책 관리 시트가 저절로 열린다
- **재현**: 1024×768 에서 /history (첫 진입에 최근 날짜 · 첫 책이 자동으로 골라져 오른쪽 패널에 보임) → 창 폭을 375 로 줄인다
- **기대**: 사용자가 열지 않은 겹침 화면은 열리지 않는다 — 화면 크기 바꿈은 같은 화면 · 같은 선택을 유지하는 정도.
- **실제**: 375 로 줄이자 그 책의 관리 시트(바텀시트 · 뒤 화면 어둡게)가 바로 열려 날짜 목록을 가린다. 시트를 닫고 다시 1024 로 넓히면 선택한 날짜가 풀려 있다(QA-24 `to1024: []`). 768(패널 있음)에서 날짜를 고른 뒤 375 로 줄여도 펼친 날짜가 풀린다(QA-23).
- **증거**: evidence/account/QA-24-1-history-1024-initial.png · QA-24-2-375-after-resize.png
- **고칠 곳 추정**: `src/screens/history/HistoryScreen.tsx` — `panelMode` 가 바뀔 때 `pickId`(패널 선택)를 시트 열기로 넘기지 말고 선택 해제만. 태블릿 회전(1024↔768)은 둘 다 패널 모드라 영향 없음 → 실사용 영향은 작다.
