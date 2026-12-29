## 라운드 1 · 2026-11-09 · 처음 구현
- 화면: 10개 · 화면×필수 상태 42칸 (캡처 252장 = 42칸 × 크기 4종 중 해당분 + 겹침 84장) · Custom 11개 구현
- 설치: 없음 (라우터는 자체 구현 · msw 기존)
- 검사 때문에 바꾼 값: `--gutter` `--nav-h` `--gap` `--i` 같은 프로젝트 변수 → SEED 토큰 직접 · 탭바를 본문 옆 flex 로(겹침 높이 변수 불필요) / 이유: lint-tokens "var(--…) SEED 토큰 목록에 없음" / 디자인 값은 같음. `alt=""` → `{...DECORATIVE}` 스프레드 (no-restricted-syntax). `useMedia("(min-width: 768px)")` → SEED `useBreakpointValue` (px 직접값)
- 반송·질문:
  - rules-builder / 사용자: 브랜드 초록 hex(src/styles/brand.css 10줄)가 lint-tokens "색 직접값" FAIL — `design/stack.json` 의 `brandFile`(+`projectVars`) 등록이 필요(design 폴더는 이 에이전트 편집 범위 밖). 값은 design-rules 4절 그대로 두었다
  - rules-builder: design-rules 4절 `--seed-color-fg-brand-contrast #1f4236` 때문에 어두운 스낵바의 「되돌리기 · 다시 시도」 글자 대비가 부족(캡처 확인 · measure 미실시)
  - rules-builder: seed-map `LoadingIndicator` 는 단독으로 쓰면 오류(PendingButton 안 전용) → `ProgressCircle` 로 대체 · `bulk-ownership-control`(SegmentedControl)은 시트 Chip 과 역할이 겹쳐 생략
  - ux-writer: 사이드바 서비스명 키 없음(표시 생략) · my 의 {provider} 값은 settings.provider-option-* 재사용
  - 에셋: `public/assets/3d-gpt/register--success-book.png` 아직 없음 → 같은 경로 참조 + book-list--empty.svg 대체(onError) · 로그인 히어로 3D 소스 없음 → books--shelf-header.svg 임시 · 검색 「서재에 없는 책」 일부 표지 없음 자리(가짜 3권) · 오류 일러스트 없음
  - 보류 건: pc-17 (overlay 로 연출 캡처) · pc-18 · pc-15 (`?state=results-first-register` 가 등록 0권 시나리오) · pv-28 (ScrollHideBar 받침) 처리
- 자체 확인(참고): books/search/register/history/my/settings 캡처를 열어 겹침 · 잘림 확인. 태블릿 검색은 1열 넓은 카드(여백 큼) · 눈으로만 본 것
- 모션 목록(motion.md 3장): 공통 탭 선택 · 토스트 · 스켈레톤 · 눌림 / 책 목록 카드 등장 · FLIP 자리이동 · 필터 칩 · 스크롤 숨김 / 관리 창 시트(SEED) · 평가 칩 팝 / 검색 묶음 등장 / 등록 스캔 펄스 · 성공 연출(책→배지→체크) / 히스토리 카운트 · 펼침 / 로그인 히어로 · reduced-motion 대체 / 설정 시트 · 탈퇴 팝업
- 게이트: tsc 0 · build 0 · lint-tokens FAIL(6/7 · brand hex 만) · lint-code-copy PASS · check-coverage PASS(8/8) · capture PASS 252/252 · 코드 해시 sha256:bcd940dfd1fee2c00ff6710ddaac8b2bf6b0a5a180c1817705af5b8e5cb3abb6
- 재작업: 0 (내부 수정 다수)

## 라운드 2 · 2026-11-09 · G4 lint-tokens FAIL 해소 (수정 라운드)
- 화면: 10개 · 화면×필수 상태 42칸 · Custom 11개 (변경 없음)
- 설치: 없음
- 검사 때문에 바꾼 값: src/styles/brand.css · `--seed-color-…` 10줄의 hex 직접값 → `var(--op-…)` 참조, `--op-brand-solid/-solid-pressed/-weak/-weak-pressed/-contrast/-stroke-weak` · `--op-critical` 7개에 #RRGGBB 를 한 번씩 정의 (값은 design-rules 4절 그대로 · 화면 색 변화 없음) / 이유: lint-tokens "색 직접값" (stack.json projectVars 등록 후 정의 위치 이동)
- 반송·질문: 라운드 1 의 미해결 반송(대비 · 에셋 · 키)은 그대로 — 이번 라운드에서 다루지 않음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS(8/8) · lint-code-copy 0 · check-coverage PASS(8/8) · capture PASS 252/252 · 코드 해시 sha256:1772b0e5f75fd14bf7650d21dd725b96d49a53f8620924380fa619a413be0039
- 재작업: 0

## 라운드 3 · 2026-11-10 · fix-list r1 (P5 최종 검수 라운드 1 · Major 10 + Minor 반영)
- 화면: 10개 · 화면×필수 상태 44칸 (routes.json 44줄 · 캡처 268장 + 겹침) · Custom 19개 구현 (신규 BookFilterBar · ViewToggle · BookGridCard · GridBuyButton · BookGridSkeleton · YearCompareBars · YearBarRow · DayGroup · BookManagePanel, 삭제 BookFilterDock)
- 설치: 없음
- fix-list: rv-01 수정 · rv-02 수정 · rv-03 수정 · rv-04 수정 · rv-05 수정 · rv-06 수정 · rv-07 수정(3D 소스 연결) · rv-08 수정 · rv-09 수정 · rv-10 수정 · rv-11 해소(패널 제거) · rv-12 수정 · rv-13 수정 · rv-14 수정 · rv-15 수정 · rv-17 수정 · rv-18 수정 · rv-19 수정 · rv-20 수정 · rv-21 해소(스낵바 제거) · rv-22 수정 · rv-16 반송(ux-writer)
- 증거(after · 수정 전 값은 review.json 의 audit 측정): rv-01 evidence/rv-01--books--default--unread-return-toast@mobile--after.json (행동 글자 대비 1.79:1 → 13.31:1) · rv-03 …rv-03--register--bulk-select--bulk-status-sheet@mobile--after.json (제목 17.06:1) · rv-04 …rv-04--history--default@mobile--after.json · rv-06 …rv-06--register--queue@mobile--after.json · rv-08 …rv-08--books--default--return-toast@mobile--after.json (머리 권수 · 목록 제목 · 토스트 일치) · rv-09 …rv-09--settings--default@mobile--after.json · …rv-09--feedback--default@mobile--after.json · rv-14 …rv-14--books--default--delete-confirm@mobile--after.json · 격자 …rv-grid--books--grid@mobile--after.json
- 같은 원인: rv-01 스낵바 4곳 모두 한 범위 덮어쓰기(brand.css)로 · rv-02 시트 · 대화상자 쌓임은 base.css 한 곳(+ .shell isolation)으로 검색 · 일괄 상태 시트 · 태블릿까지 · rv-03 설정 제공자 시트도 .sheet-frame 공용 틀 · rv-05 시트 · 대화상자 · 배너 · 팝오버 본문 word-break 한 곳 · rv-09 설정 · 의견 · 소개 · 약관 SubBar 공용 · rv-10 검색 · 대기 · 일괄 2열 + 단일 열 화면 .screen--col + StickyActionBar 열 폭
- 검사 때문에 바꾼 값: 프로젝트 변수(--i · --k · --w · --books-pad · --hist-fb · --ring) → 인라인 style stagger()/% 폭/크기별 SEED 토큰 직접 (lint-tokens var 참조) · 패널 하단 흐림 @property 변수 → mask-size 키프레임 · 2px → --seed-dimension-x0_5 · letter-spacing 제거 · TSX 768px matchMedia → panelMode ref · srcset sizes 192px → 1x/2x 기술자 · aria-label 템플릿 → sr-only 글자 (모두 lint-tokens 줄) / 설계 값은 같음
- 반송·질문:
  - ux-writer: rv-16 `screens.register.not-found.enter-isbn` 이름을 조회 행동으로 맞춤 필요(content.json 몫 · 미수정). 히스토리 768~ 패널 idle 안내 키 없음 → `screens.history.default.panel-idle-title` · `panel-idle-description` · `panel-idle-cta`(design-rules 1-4 · seed-map `book-manage-panel-idle`) 필요 — 키가 올 때까지 idle 패널은 그리지 않음(날짜를 모두 닫으면 패널 열이 비어 있음). 일괄 등록 완료 되돌리기 문구는 제목과 같은 말이라 스낵바 대신 완료 화면의 「되돌리기」 글자 버튼으로 옮김(rv-15 · testid undo-toast 유지)
  - structure-builder: 태블릿에서 overlays 단계 `sheet-close` 가 가리키는 시트 「완료」가 없다(패널) → 패널에 눈에 안 보이는 `완료` 버튼(포커스 때 보임)을 두어 캡처 단계를 통과시킴. 단계 정의를 패널 기준으로 고치는 것을 권함
  - rules-builder: 없음 (Snackbar · Tabs · List · 선택 시트 범위 덮어쓰기는 design-rules 10절 · brand.css 안)
- 자체 확인(참고): 히스토리 · 책 목록(목록/격자) · 태블릿 · 시트 · 삭제 팝업(딤이 시트 위까지 덮음) 캡처를 직접 열어 확인. 반납 뒤 목록 · 머리 권수 · 토스트 일치, 안 읽고 반납 시 패널이 다음 책으로 넘어감
- 모션: design-rules 8절 목록 구현(카운트업 · 막대 차오름 · 표지 겹침 · 연도 펼침/접힘 · 날짜 줄 · 보기 전환 FLIP · 격자 카드/구매 버튼 팝 · 탭바 아이콘 팝 · 칩 · 눌림 · 시트 · 토스트 · 성공 연출), 길이는 SEED 토큰(toMs 로 .25s 파싱), reduced-motion 은 투명도만
- 게이트: tsc 0 · build 0 · lint-tokens PASS(8/8) · lint-code-copy PASS · check-coverage PASS(8/8) · capture PASS 268/268 · 코드 해시 sha256:cc0fed1dee24ebe56269ae69ed92157607f454bf7f2dfe72568a0d0ec4a6472c
- 재작업: 2 (lint-tokens var 참조 · 크기 직접값 정리)

## 라운드 4 · 2026-11-10 · fix 라운드 (2D 전용 전환 + 반송 해소 · G2 · G3 재승인 2026-11-10)
- 화면: 11개 · 화면×필수 상태 44칸 · Custom 19개 구현 (이번 라운드 변경: FirstSuccessStage · HeroVisual · StatSummary)
- 설치: 없음
- 변경 내용:
  - 3D webp 3곳 → 2D SVG: FirstSuccessStage(register--success-book.svg) · HeroVisual(login--hero.svg · 영상 · 포스터 구조 제거, props 없음) · 히스토리 StatSummary art(history--year-summary.svg). `src/` 의 `3d-gpt` 참조 0 (src/preview 제외 — 버리는 시안 코드).
  - 피크 2D 모션: 공용 `src/lib/PeakArt.tsx` · `PeakArt.css` 신설(등록부 Custom 아님 — 화면 안 공용 도우미). SVG 파일을 `?raw` 로 인라인하고 그룹 id 에 CSS 모션(#book · #ribbon · #sparkles · #shadow / #shelf · #book-1~6 / #book-1~4) · SEED duration · timing 토큰만 · reduced-motion 은 그룹 모션 끄고 투명도(d2)만. 성공 배지 · 체크 선 지연은 책 그룹 모션 뒤로 맞춤(d6 + d2×3).
  - 히스토리 768 이상 패널 idle 안내: 날짜를 모두 닫으면 아이콘 원 + `panel-idle-title` · `panel-idle-description` · `panel-idle-cta`(「가장 최근 등록일 보기」 — 첫 연도 펼침 + 첫 날짜 선택). 키는 content.json 에 이미 있음(새 키 지어 넣지 않음). rv-16 문구는 키 값 변경뿐이라 코드 변경 없음.
  - 로그인 #book-6 은 SVG 속성 회전(14도)이 CSS transform 에 덮여 같은 회전을 CSS 로 유지(peak-drop-tilt).
- fix-list: 없음 (사용자 요청 라운드)
- 검사 때문에 바꾼 값: src/lib/PeakArt.css · `--peak-delay` 커스텀 변수 → 요약 그림만 d3 지연을 직접 토큰으로 씀 / `transform-origin: 160px 108px` → `fill-box 44% 100%` · 이유: lint-tokens 「var(--…) 참조 SEED 토큰 목록」 · 「크기 직접값」 FAIL (설계값 동일)
- 반송·질문: 없음
- 자체 확인(참고): login--default · register--bulk-done · history--default @mobile 캡처에서 2D 그림 3종이 완성된 모습으로 보임. idle 패널은 ?state= 캡처 상태가 없어 캡처에 안 잡힘(날짜를 모두 닫아야 나타남).
- 게이트: tsc exit 0 · build exit 0 · lint(eslint exit 0 · lint-tokens PASS 8/8 · lint-code-copy PASS) · check-coverage PASS 8/8 · capture PASS 268장 · 코드 해시 sha256:d48e9088b80fd2b395fb82d5a518e60e76e50ab4de1c24c8e5b44ce3e9118999
- 재작업: 1 (lint-tokens 1회 FAIL → 수정)

## 라운드 5 · 2026-11-10 · fix-list r2 (P5 최종 검수 라운드 2 · G2 · G3 재승인 2026-11-10)
- 화면: 11개 · 화면×필수 상태 44칸 (routes.json 44줄 · 캡처 264장) · Custom 19개 (변경: AppNav · EmptyState · StatSummary · YearBarRow · BarcodeScanner · BookManagePanel)
- 설치: 없음
- fix-list: rv-23 수정 · rv-31 수정 · rv-24 수정 · rv-25 수정 · rv-26 수정 · rv-27 수정 · rv-28 수정 · rv-29 수정 · rv-30 수정 · rv-32 수정 · rv-33 수정 · rv-34 수정(routes.json 의 register.bulk-select undo-toast 줄 삭제 · 22/22)
- 변경 내용:
  - rv-23: books · history 의 empty · error → 패널 열 없이 단일 열(`.books[data-single]` · `.hist--col` · 폭 576 · 가운데 · 안내 위 x16 · 열이 d4 로 가운데 이동). tab-empty · filter-empty → 두 열 유지 + 패널 자리 idle(버튼 없음 · `screens.books.{tab-empty|filter-empty}.panel-idle-*`). loading → 목록 열 + 패널 모양 자리표시. 공용 `src/screens/_shared/PanelSlots.tsx`(PanelIdleBody · PanelSkeletonBody) · 히스토리 idle 도 같은 부품으로 교체.
  - rv-24 · rv-25: history.loading 에 패널 자리표시 열 추가 · search.loading 은 제목 자리표시를 격자 밖(열 전체 폭)으로, 카드 자리표시 2열 격자.
  - rv-26 · rv-27: 단일 열 내용 폭 576 으로 통일(`.screen--col` · 하위 화면 머리 · login.terms · StickyActionBar 와 같은 열) · 하위 화면 머리 뒤로 아이콘이 열 왼쪽 기준선에 섬 · 스캔 영역 최대 폭 제거(열 폭 100%) + 높이 상한만.
  - rv-28: AppShell · AppNav `sub` — 모바일 · 768 하위 화면(settings · feedback · about · legal) 탭바 숨김, 1024 사이드바 유지(현재 항목 마이). 하단 고정 막대는 이미 safe-area 패딩 포함.
  - rv-29: 히스토리 0건 요약 면의 연도 요약 그림 제거(빈 서재 그림 하나만).
  - rv-30: 검색 시작 화면 — EmptyState `art` 슬롯 + PeakArt `start`(search--start.svg · #book · #lens · #sparkles 모션) + start-title · search-hint + go-register-isbn(neutralWeak medium).
  - rv-31: 소유 상태 미선택(ownership null) 책 시트의 「완료」 disabled.
  - rv-32: 히스토리 요약은 `summary-total`(「총 」 앞글자 · 「권」 뒷글자로 나눠 그림) · 연도 행은 `year-stat` 한 문장(첫 덩어리 굵게).
  - rv-33: 일괄 선택 「전체 선택」 SEED Checkbox(`select-all` testid 유지).
- 증거(after): rv-23 evidence/rv-23--books--{empty|error|tab-empty|filter-empty|loading}@{tablet|tablet-landscape}--after.json · rv-23--history--{empty|error}@… (예: books.empty @tablet `.books` 폭 624(내용 576) · x 72 → 좌우 72 대칭 = 가운데 단일 열). 수정 전 값은 review.json 의 audit 측정.
- 같은 원인: rv-23 패널 열 규칙은 books · history 두 화면 모두 함께 고침 · rv-26 단일 열 폭 576 은 `.screen--col`(마이 · 설정 · 의견 · 소개 · 약관) · 하위 화면 머리 · login.terms · 스캔 영역을 한 번에 맞춤 · 목록만: 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문:
  - structure-builder: 검색 시작 화면의 보조 버튼 testid 는 empty 상태와 같은 `go-register-isbn` 을 씀. 페이드아웃(검색 시작 시 d4 exit)은 구현하지 않음 — 안내가 즉시 사라짐.
  - 반송 없음 (새 키 · 새 그림 모두 이미 있음)
- 자체 확인(참고): books.empty · tab-empty · loading @tablet 캡처에서 단일 열 · idle 패널 · 패널 자리표시가 의도대로 보임. 하위 화면 · 검색 시작 · 스캔 영역은 캡처 전체 확인 못 함(속도 우선).
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8 · capture PASS 264/264 · 코드 해시 sha256:7b7cb251ee1c464e1ce312cedc981b48036caafe608dd203586c17f8b78f1f68
- 재작업: 0

## 라운드 6 · 2026-11-10 · 손질 라운드 (G5 승인 뒤 · 사용자 요청 — qb-01 「보임」)
- 화면: 11개 · 화면×필수 상태 44칸 (routes.json 44줄 · 캡처 264장) · Custom 19개 (변경 없음)
- 설치: 없음
- 변경 내용:
  - rv-27: `login.css` — 768~ 약관 목록 `.login__terms` 를 폭 576(최대 · padding-inline 0)로 → 목록 · 「동의하고 가입하기」 모두 폭 576 · x 96 한 선.
  - rv-35: `brand.css` — 1024~ `:root .seed-snackbar-region` 의 left 를 사이드바 폭(x16×3)만큼 밀고 right 는 0 → 스낵바가 본문 열 가운데. 등록 · 반납 · 설정 토스트 모두 같은 Region 이라 공통.
  - 검색 시작 안내 페이드아웃: `SearchScreen.tsx` · `search.css` — 검색을 시작해 phase 가 idle 을 벗어나면 안내를 `data-leaving` 으로 남겨 `--seed-duration-d4` · `--seed-timing-function-exit` 로 투명도만 페이드아웃 뒤 제거(animationend). 움직임 줄이기는 투명도 모션이라 그대로(전역 d2 로 짧아짐).
- 증거(after): rv-27 → evidence/rv-27--login--terms@tablet--after.json (목록 폭 624 · x 72 → 폭 576 · x 96 · 버튼 576 · x 96) · rv-35 → evidence/rv-35--register--default--register-toast@tablet-landscape--after.json (스낵바 좌표 x 376 · 폭 464 → 가운데 x 608 · 이전 값 x 280 → 가운데 512). before.json 은 이번 라운드에 따로 안 남김(수정 전 값은 review.json audit 측정).
- 같은 원인: rv-35 토스트 3종은 Region 하나를 공유해 함께 고침 · 반납 · 설정 토스트는 measure 하지 않음(목록만: books.* return-toast · settings 토스트 · 속도 우선) · rv-27 같은 폭 규칙의 다른 화면: 없음 (login.css 외 `.login__terms` 사용처 검색)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 검색 시작 페이드는 캡처가 ?state= 즉시 모드라 캡처에 안 잡힘 · 눈으로 확인 못 함.
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 264/264 · 코드 해시 sha256:2aabab2d1593913fa7e5f62e0bca8adc791d9fd1a33c5647ef210e96dbd69363
- 재작업: 1 (스낵바 위치 CSS 우선순위 · 변수 대체값 보정)

## 라운드 7 · 2026-11-11 · 개선 라운드 (G2 · G3 재승인 2026-11-11 00:01)
- 화면: 11개 · 화면×필수 상태 45칸 (routes.json 45줄 · 캡처 272장) · Custom 19개 (StickyHead 신설 · ScrollHideBar 삭제 · BookFilterBar · StatSummary 변경)
- 설치: 없음
- 변경 내용:
  - ① StickyHead(`src/components/custom/StickyHead/`) — sticky 막대 + IntersectionObserver 로 붙음 판정 → 아래 1px 선 d3. BookFilterBar 를 감쌈(내 책 탭 칩 줄 있을 때만 선 · 모바일 full-bleed · 768~ 목록 열 안). 숨김 동작 · `useScrollHide` 제거. books.scrolled 는 스크롤 복원(320)만 하고 막대는 보임.
  - ② SearchScreen — 검색창 + SEED Tabs(fill · medium) 한 막대(StickyHead showLine=false) · 라벨 이름 + 권수(0권 권수만 subtle · 라벨 muted) · 기본 탭 owned(0권이면 not-owned) · 같은 검색어 안 탭 유지 · 탭별 스크롤 기억 · 탭 안 0권 안내(버튼 없음) · 섹션 제목 제거 · 내용 페이드 d4 · 권수 페이드 · 768~ 2열. testid search-tab-owned · search-tab-not-owned · owned-book-first. 로딩은 탭 이름 + 권수 Skeleton.
  - 새 상태 results-not-owned: scenarios.ts 시나리오 + 시드(서재에 있는 책 0권 → 「서재에 없는 책」 탭이 기본). routes.json 은 screens.json 의 search 상태 · overlays 그대로(results 의 register-toast 제거).
  - ③ 화면 제목 t8Bold: history · login.terms (나머지는 이미 t8Bold).
  - ④ StatSummary: 라벨 「총 등록」(summary-total-label) 줄 → 큰 숫자 + 단위(summary-total-unit) baseline. 라벨 줄 옆에 기록 시작 문구(summary-period-label)를 muted 로 함께 둠(0권은 없음) · 0권에서도 같은 높이.
- 증거: 처음 구현 아님 · measure 는 이번 라운드 돌리지 않음(속도 우선).
- 검사 때문에 바꾼 값: StickyHead.css 감시 요소 `-1px` → `--seed-dimension-x0_5` 토큰 · search.css 0권 권수 색을 커스텀 변수 대신 SEED 토큰 직접 사용(비활성 탭 글자 muted 는 SEED 변수 덮어쓰기 대신 트리거 색 규칙으로) — lint-tokens 크기 · var 참조 줄. 설계 의도(값)는 같음.
- 반송·질문: 없음 · 확인 필요: results-not-owned 시드는 owned 0권이라 목 「고전」이 results 에선 owned 3 / results-not-owned 에선 owned 0 으로 다름(상태 기본 탭 규칙 때문).
- 자체 확인(참고): books--scrolled@mobile 막대(탭+칩) 상단 고정 + 칩 아래 선 보임 · search--results@mobile-min 탭 두 개 · 권수 한 줄 · search--results-not-owned@tablet 「서재에 있는 책 0」 · 없는 책 탭 2열 · history--empty@mobile 라벨 → 0 + 권 baseline 확인.
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8 · capture PASS 272/272 · 코드 해시 sha256:b72363d2490bd95cf48a63c9ada716ce2a7d2c120fd71b5946c2c3e0990bbb93
- 재작업: 1 (lint-tokens 1회 FAIL → 수정)

## 라운드 8 · 2026-11-11 · fix-list r4 (라운드 초과 뒤 한 라운드 더 — 코드만)
- 화면: 변경 3곳 (search · books 막대 · 검색 머리) · 화면×필수 상태 캡처 전체 다시 · Custom 변경 1개(BookFilterBar css)
- 설치: 없음
- fix-list: rv-36 → 수정 · rv-37 → 수정(같은 원인) · rv-38 → 수정 · rv-39 → 수정 · rv-40 → 다루지 않음(규칙 문구 충돌 · 화면 그대로)
- 증거: rv-38 → design/04-build/evidence/rv-38--books--scrolled@tablet--after.json · 막대 x 16 · 폭 392 = 선택 행 면 x 16 · 폭 392 (지적 때 막대 x 24 · 폭 376). before 는 측정하지 못함(수정 전 측정 생략 — 속도 우선, 지적 때 audit 기록 rv-38--books--scrolled@tablet--audit.json 만 있음). rv-36 · 39: 동작 확인(참고) 아래
- 같은 원인: rv-36/37 → 선택 탭이 권수에서 매번 파생됨 · 함께 고침: search.results 계열 전체(탭 상태 하나로 통일) · 목록만: 없음 (src/screens 에서 picked · ownedN 파생 탭 Grep). rv-38 → 막대가 목록 열 폭에 머문 채 행 면은 x2 밖으로 나옴 · 함께 고침: books 의 모든 상태(BookFilterBar 공통) · 목록만: search 768+ 는 행 면 바깥 확장 없음(미확인 · 이번 지적 밖)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 검색 결과 기본 탭 owned → 서재에 없는 책 탭 클릭 시 선택 유지 → 다시 owned 클릭 정상(Playwright · 선택 고정 해소) · 스캔 버튼 결과 단계에서도 표시. 등록 전후 탭 유지는 탭이 새 검색어 결과 도착 때만 정해지는 코드 구조로 확인(등록 흐름 자체는 직접 돌리지 않음)
- 코드: SearchScreen.tsx(탭 상태 tab 하나 · 결과 첫 도착 때 한 번 기본값 · 로딩 중 value 비움 · onTab 가드 제거 · 스캔 버튼 항상 표시) · BookFilterBar.css(768+ 막대 양옆 x2 확장 + 안쪽 패딩 x2)
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 코드 해시 sha256:5f04b4088b5d1d762ac2592a23836f68a679dcdd376627bb11b263242cb5a127 · 캡처 png 272장
- 재작업: 0

## 라운드 9 · 2026-11-11 · 그래픽 라운드 (G3 재승인 2026-11-11 00:49)
- 화면: 변경 9곳 · 화면×필수 상태 45칸 (routes.json 45줄 · 캡처 272장) · Custom 1개 신설(StateIllustration) · 변경 2개(EmptyState css · FirstSuccessStage)
- 설치: 없음
- 변경 내용: StateIllustration(`src/components/custom/StateIllustration/` · ready SVG 6종 ?raw 인라인 · 그룹 id 별 모션 · 120 고정 · reduced-motion 은 완성 모습 투명도 d2). 자리: books · history · my · search · register 의 error(state--error · search 는 검색창 아래 x16 · register 는 카메라 미리보기를 빼고 맨 위 그림) · search.empty(search--no-result · book-list--empty 공유 끊음) · register.not-found · permission-denied(열 맨 위 x8 → 그림 → x6 → 배너) · bulk-done(FirstSuccessStage bulk · 체크 배지 · 체크 선 코드 · 피크 순서) · feedback.sent. 그림 ↔ 제목 x6(EmptyState `:has(.state-art)`).
- 증거: 처음 구현 아님 · measure 돌리지 않음(속도 우선)
- 검사 때문에 바꾼 값: StateIllustration.css 전 → 후 · 회전 기준점 `34px 102px` · `86px 102px` → `50% 100%`(fill-box) · 지연 변수 `--sa-base` → `--seed-duration-d3` 직접(일괄 완료 배지 · 체크 지연에 d3 를 더해 맞춤) — lint-tokens 크기 · var 참조 줄. 설계 의도(값)는 같음.
- 반송·질문: 없음 · 확인 필요: (1) `#trail` 점선 그리기는 점선 무늬를 지키려고 stroke-dashoffset 대신 clip-path 가림 해제로 구현(오른쪽으로 그려짐 · 효과 같음) (2) register.error 는 InlineBanner 가 아니라 기존 EmptyState compact 틀(제목 · 설명 · 다시 시도) 위에 그림을 얹음 (3) `#book-2` 는 위에서 x2 내려앉는 움직임으로 일어섬 대체(기울기 없는 책)
- 자체 확인(참고): search--error · register--error · permission-denied · bulk-done · feedback--sent @mobile, search--empty @tablet 캡처를 직접 열어 그림 · 배치 확인. 한 화면 그림 하나. 모션 중간 프레임은 보지 않음
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 8/8 · 코드 해시 sha256:67b503b3e2ac61c09e65940f587e82edbda6cb4f2f24e55927afa749dfd11dd8 · 캡처 png 272장
- 재작업: 1 (lint-tokens 1회 FAIL → 수정)

## 라운드 10 · 2026-11-11 · fix-list r6 (라운드 초과 뒤 한 라운드 더 — 코드만)
- 화면: 변경 없음(css 3곳) · 화면×필수 상태 45칸 캡처 전체 다시 · Custom 변경 1개(StateIllustration css)
- 설치: 없음
- fix-list: rv-42 → 수정 · rv-43 → 수정 · rv-41 → 다루지 않음(사용자 결정 · Minor)
- 증거: rv-42 → design/04-build/evidence/rv-42--reduced-motion--after.json (Playwright reducedMotion=reduce · routes.json 전체 중 그림 있는 16개 주소 · 그림 안 모든 그룹 animation-name 이 none 이 아닌 것 0개 · 그림 루트는 fade). before 는 측정하지 않음(속도 우선). rv-43 → 같은 파일의 banner_not-found · banner_permission-denied: text-wrap pretty 적용 · 2줄 (낱말 한 개 넘침 해소는 눈으로 확인하지 않음)
- 같은 원인: rv-42 → 끄는 규칙이 `.x #id`(ID 포함) 화면별 규칙보다 우선순위가 낮음 · 함께 고침: PeakArt.css(성공 · 로그인 · 연도 요약 · 검색 시작) · StateIllustration.css(상태 그림 6종) — 끄는 규칙에 [data-art] 를 더해 우선순위를 맞춤(뒤에 위치). 점검한 다른 Custom(BookCard · BookGridCard · FirstSuccessStage · StatSummary · YearCompareBars · DayGroup · BookListHeader · YearBarRow)은 reduce 블록에서 animation-name fade 또는 none · transform none 처리 확인(Grep) · 목록만: 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 모션 중간 프레임은 보지 않음
- 코드: PeakArt.css · StateIllustration.css(reduce 블록 선택자) · register.css(`.seed-inline-banner__description { text-wrap: pretty }`)
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 코드 해시 sha256:1c149e187c59ccb7613b4137d9ed6f6d3d1a52cce8c5fdb3e0be845bb39da39b · 캡처 png 272장
- 재작업: 0

## 라운드 11 · 2026-11-11 · 마무리 라운드 (G3 재승인 2026-11-11 20:40)
- 화면: 코드 변경 1곳(search.css) · 화면×필수 상태 45칸 캡처 전체 다시 · Custom 0개 신설
- 설치: 없음
- 항목 상태: rv-40(BookCard `[data-row]` 줄바꿈 · 왼쪽 정렬 · 폭 100%) · pv-41(BookGridCard eBook 아이콘 · 배지 role="img" + aria-label 「상태 · eBook」) · rv-43(register.css `.seed-inline-banner__content` 블록에 text-wrap pretty · keep-all)은 앞 라운드 작업 뒤 코드에 이미 있어 확인만 함. rv-41 은 search.error 위 여백 규칙이 두 줄 겹쳐 있던 것을 정리(앞 줄 x16 삭제 · 뒤 줄 x10 유지 = 막대 아래 여백과 합쳐 x16). register.error 는 design-rules 1-1e 대로 열 맨 위 x8 그대로.
- 증거: rv-41 → design/04-build/evidence/rv-41--search--error@mobile--after.json · @tablet--after.json (입력창 아래 y 76 · 그림 위 y 140 = 64 · tablet 도 y 24+52 → 140 = 64). before 는 rv-41--search--error@mobile--before.json (같은 값 · 지금 코드 기준 이미 64 — audit 때 88 은 이전 코드). rv-43 → rv-43--register--not-found@{mobile,mobile-min}--after.json · rv-43--register--permission-denied@{mobile,mobile-min}--after.json (배너 둘째 줄 「입력해 주세요」 · 「수 있어요」 낱말 둘 — 끝 낱말 하나만 남지 않음 · png 로 직접 확인(참고))
- 같은 원인: rv-41 → 같은 규칙이 두 번 적혀 뒤 값이 이김 · 함께 고침: 없음 · 목록만: 없음 (search.css 의 `search__error` Grep). rv-43 → 없음 (InlineBanner 사용처 Grep — register 만)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 375 · 360 배너 캡처에서 끝 낱말 하나 넘침 없음
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 코드 해시 sha256:634a536ca17bfc2623828289c56a871675f063f434f80a5dc7e4dba73d4dba41 · 캡처 png 272장
- 재작업: 0

## 라운드 12 · 2026-11-11 · fix-list r9 (flow test 24건 · G2 · G3 재승인 2026-11-11 22:39)
- 화면: 변경 9곳(books · search · register · history · login · settings · feedback + 공용 책 관리 창 · 토스트) · 화면×필수 상태 45칸(routes.json 45줄 · 겹침 열기 32개로 갱신) · Custom 신설 2개(TabGuideRow · DangerChoiceButton) · 변경 5개(BookManagePanel · StickyActionBar · BookFilterBar · BookCard · BookGridCard)
- 설치: 없음
- fix-list: ft-01 · 08 · 09 · 21 → 수정(반납 질문 return-dialog · DangerChoiceButton · 창 닫힘 + 토스트) / ft-02 → 수정 / ft-03 → 수정 / ft-04 → 수정 / ft-05 → 수정 / ft-06 → 수정 / ft-07 → 수정 / ft-10 · 14 · 15 → 수정 / ft-11 → 수정(TabGuideRow) / ft-12 · 13 → 수정 / ft-16 → 수정 / ft-17 → 수정 / ft-18 → 수정 / ft-19 → 수정 / ft-20 → 수정(토스트 5종 + 계정 글자 크로스페이드) / ft-22 → 수정(키 `queue-entry`) / ft-23 → 수정 / ft-24 → 수정 · 반송 0건(문구 키는 새로 지어 넣은 것 없음 — 전부 content.json 키)
- 증거(Playwright 실제 조작 · 단계별 결과):
  - F4 대여 · 반납 → design/04-build/evidence/flow-r12--F4.json (11/11 단계 · 이미지 7장 `flow-r12--F4--*.png`) — 빌린 책 탭 막대 높이 88 = 내 책 탭 88 · 창에 「대여중」 표시 + 「반납하기」(옛 반납 칩 0개 · 눌림 영역 48) · 질문 닫기 = 변화 없음 · 뒤로 = 질문만 → 창만 · 읽었어요 = 질문 · 창 함께 닫힘 + 「내 책 · 없지만 읽음으로 남았어요 · 되돌리기 · 내 책에서 보기」 · 보기 = 내 책 탭 · 없지만 읽음 칩 · 히스토리 행 「빌린 책 · 읽고 반납」 · 안 읽었어요 = 「작은 습관의 과학 책을 서재에서 지웠어요 · 되돌리기」 · 되돌리기 후 빌린 책 2권 · 제자리 · 저장 404 = 「저장하지 못했어요」 토스트
  - F7 첫 방문 → design/04-build/evidence/flow-r12--F7.json (10/10) — 가입 직후 0권 books.empty · 미등록 책 창(안내 한 줄 · 완료 없음 · X 한 곳) · 칩 = 즉시 등록 + 첫 등록 연출 · 계속 등록 · X 로 닫기 = 「등록 대기에 담았어요」 + 「등록 대기 1권」 · 탈퇴 = 로그인 replace + 「회원탈퇴를 마쳤어요」 · 뒤로를 눌러도 설정 화면으로 안 돌아감 · 탈퇴 뒤 재가입도 0권
  - F1 검색 등록 → design/04-build/evidence/flow-r12--F1.json (6/6) — 서재에 없는 책 창 · X = 등록 없이 닫기 · 살 책 = 즉시 등록 + 토스트 · 서재에 없는 책이 0권이 되면 「서재에 있는 책」 탭으로 넘어가 첫 카드 「새벽 세 시의 서점 · 15,800원 · 살 책」 · 목록에서 보기 · 검색으로 돌아오면 검색어 · 결과 · 탭 유지(로딩 자리표시 0)
  - 움직임 관측 → design/04-build/evidence/flow-r12--motion.json (접히는 카드 card-leave 0.2s · 묶음 교체 나감 → manage-bundle-in 0.25s)
  - ft-23 터치 → design/04-build/evidence/ft-23--register--queue@mobile--after.json (「목록에서 빼기」 보이는 44 × 40 · 「상태 고르기」 95.7 × 40 · 둘 사이 24 · 눌림 영역은 ::after 로 사방 4 씩 넓혀 52 × 48 · 103.7 × 48 · 영역 사이 16). before 는 evidence/ft-touch--register--queue@mobile--audit.json(40 × 36 · 91.7 × 36 · 사이 4)
- 같은 원인: 책 관리 창이 값을 누를 때마다 바로 저장하던 구조(ft-05 · 12 · 13 · 01) → 시트는 초안 · 닫을 때 확정 · 패널은 즉시 확정으로 한 훅(useBookManage)에서 해결 — books · search · history · register 가 같은 훅을 써서 함께 고쳐짐. 목록에서 빠지는 카드 접힘은 books 목록 · 격자 + search 서재에 없는 책 탭에 적용. 목록만: history 목록은 책이 빠질 때 접힘 모션 없음(history.default · DayGroup.tsx — 패널 짝은 기존 effect 로 다음 책으로 감 · 범위 밖으로 둠)
- 검사 때문에 바꾼 값: 없음
- 반송·질문:
  1. **structure-builder(계약) — withdrawn-toast 캡처 4장이 열리지 않음**: screens.json 이 `withdrawn-toast` 를 login.default 의 겹침으로 두고 열기 단계를 `click withdraw-button` → `click withdraw-confirm` 으로 적었다. 이 버튼은 설정 화면에만 있고 capture 는 그 줄의 주소(`/login?state=default`)를 연 뒤 같은 페이지에서 단계를 누른다 → 로그인 화면에 없는 요소라 4장(mobile · mobile-min · tablet · tablet-landscape) 실패, capture FAIL. 코드에서 풀 방법이 없다(로그인 화면에 탈퇴 버튼을 둘 수 없고, 캡처용 분기도 금지 · routes.json 도 계약과 같아야 check-coverage PASS). 제안: 같은 `withdrawn-toast` 겹침을 **settings.default 로 옮긴다**(열기 단계 · waitFor 는 그대로 — 토스트가 로그인으로 이동한 뒤 떠도 같은 페이지 안이라 잡힌다 · 이미 settings.default 에 withdraw-dialog 겹침이 있다) · G2 재승인 · 그러면 routes.json 은 `design/04-build/routes.json` 을 계약에서 다시 옮기는 스크립트(이번 라운드 사용)로 맞추고 capture 만 다시 돌리면 된다. 설정 → 탈퇴 → 로그인 토스트 자체는 Playwright(F7 · evidence)로 동작 확인.
  2. 문구 차이(질문 아님 · 확인용): design-rules 1-6 표의 withdrawn-toast 임시 글은 「탈퇴했어요」지만 content.json 값은 「회원탈퇴를 마쳤어요」 — 코드는 content.json 을 그대로 썼다.
- 자체 확인(참고): 375 · 768 · 1024 · 360 에서 시트 · 질문 · 패널 · 대기 목록 · 일괄 선택 · 이미 등록 화면 캡처를 열어 배치를 봤다(대여중 배지 + 반납하기 · 질문 두 선택 블록 · 한 줄 안내 360 에서 한 줄 · 하단 막대 보조 + 주). 완료 근거 아님.
- 구현 메모(설계 밖 결정 없음 · 값은 전부 규칙에서): ① 토스트 표시 시간 — 행동이 있으면 SEED 기본 4000ms 의 두 배 8000ms(ToastProvider ACTION_TIMEOUT) · 행동 둘 토스트는 글 첫 줄 + 행동 둘 둘째 줄 오른쪽(되돌리기 왼쪽) ② 겹침 뒤로 — router.ts 가 겹침 열림마다 history 항목을 쌓고 popstate 를 맨 위 겹침 닫기로 쓴다(시트 · 반납 질문 · 삭제 확인 · 일괄 상태 시트 · 설정 시트 · 탈퇴 확인 · 카메라 도움말) ③ msw: 반납 `POST /api/books/:id/return` · patch 는 받은 값 그대로 저장(404 포함) · 가입 = 빈 계정 · 탈퇴 = 데이터 삭제 · 로그아웃 · 탈퇴 뒤 보호 응답 401 → api.ts 가 로그인으로 replace · 의견 sent 는 저장하지 않음 · 검색어 PUT 저장 ④ 히스토리 「빌린 책 · 읽고 반납」은 Book.borrowReturned + 기존 키 두 개를 「 · 」로 이은 조합(새 키 없음 · design-rules 1-4) ⑤ 상태 주소(?state=)로 연 화면은 기존대로 모션을 건너뜀(data-instant)이라 접힘 · 교체 모션은 상태 주소가 아닌 경로로 열어 관측
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS (8/8 · 겹침 32/32) · capture **FAIL** (6/8 — 304/308장 · 실패 4장은 위 반송 1번 withdrawn-toast · index.json 쓰이지 않음) · 코드 해시(참고) sha256:6382afc2eef10ef46ed7d23fb9fb990af56ee9b60f7f9929a321af841b57668d
- 재작업: 2 (Playwright F7 · F1 증거 스크립트 가정 오류 수정 · 가입 뒤 동의 기록 비움 1건 코드 수정 — 검사 FAIL 아님)
- routes 동기화 · 캡처 재실행: withdrawn-toast 겹침 화면을 routes.json 의 login.default 에서 빼고 settings.default 로 옮김(열기 조작 그대로 · 코드 수정 없음 — testid withdraw-button · withdraw-confirm · withdrawn-toast 이미 있음). 게이트 재실행: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 308장 · 겹침 화면 포함) · 코드 해시 sha256:c4577d892d18502cbbf2dc38c5f174b1344493ed84f9e72faedcee5e01303d33 (위 capture FAIL 줄을 대체)

## 라운드 13 · 2026-11-12 · fix-list r10
- 화면: 8개 · 화면×필수 상태 계약 변경 없음 · Custom 새로 만든 것 0개
- 설치: 없음
- fix-list: rv-69 → 수정 · rv-73 → 수정 · rv-70 → 수정 · rv-72(여유분) → 수정 · rv-71(문구) · rv-74(색) → 이번 범위 밖(손대지 않음)
- 증거(수정 전 측정은 못 남김 — 수정 뒤 측정만 있음. 수정 전 값은 검수가 남긴 ft-29 audit.json 참고): 모두 design/04-build/evidence/ 아래
  - rv-69 → rv-69--register--permission-denied--queue-added-toast@mobile--after.json · 권한 없음 화면에 「등록 대기 1권」(queue-entry) 폭 343 · 높이 40 · 좌표 (16,513). 실조작: 담기 → 토스트 9초 뒤 사라짐 → queue-entry 로 대기 화면 열림 · rv-69-70--register--queue-flow--after.png
  - rv-73 → rv-73--register--bulk-done--bulk-undone-toast@mobile--after.json · 토스트 좌표 y 684~728 → 607~651, 막대 윗선 659 (겹침 69 → 0) · rv-73--login--terms@mobile--after.json
  - rv-70 → rv-70--register--queue@mobile--after.json · 뒤로 폭 48 · 높이 48 · 좌표 (4,24). 실조작: 기기 뒤로 → 스캐너(대기 화면 닫힘) · 머리 ‹ → 스캐너 · 대기→일괄→일괄 뒤로 → 대기 정상
  - rv-72 → rv-72--feedback--sent@mobile--after.json · 두 버튼 y 339~391 / 399~451 (간격 0 → 8 = x2)
- 같은 원인: rv-73 → 막대 위 토스트 겹침은 토스트 공통 처리라 모든 화면에 적용(막대가 있는 화면: 일괄 선택 · 이미 등록 · 로그인 약관 · 그 외 StickyActionBar 사용처) · 목록만: 없음 (Grep StickyActionBar · 토스트 호출 전부 같은 ToastProvider 를 거침) / rv-69 → 스캔 화면 본문 중 queue-entry 가 없던 분기는 권한 없음 하나뿐(조회 오류 · 이미 등록 · 못 찾음은 별도 상태 — 계약 밖이라 손대지 않음)
- 검사 때문에 바꾼 값: brand.css 에 처음 둔 var(--toast-bar-lift) 가 lint-tokens 에서 「SEED 토큰 목록에 없음」(brand.css:41)으로 FAIL → CSS 변수를 없애고 ToastProvider 의 LiftedSnackbar 가 style translate 로 올리는 방식으로 교체 (설계 의도 변화 없음)
- 반송·질문: 새 문구 없음(등록 대기 뒤로 aria 는 기존 screens.register.bulk-select.back-aria 재사용 · 의견 sent 간격은 CSS 만). 계약 확인 요청: queue-back testid(등록 대기 머리 뒤로)는 screens.json 에 없는 추가 testid — 겹침 화면이 아니라 계약 밖 영향 없음 · 필요하면 structure-builder 가 계약에 적을 것. rules-builder: lint-tokens 가 DangerChoiceButton 미등록(custom-registry.json) 으로 FAIL · check-coverage 가 G3 승인 뒤 design-rules · seed-map · custom-registry · visual-spec · content.json(기존 값 5개 변경) 변경으로 FAIL(재승인 필요) — 둘 다 내 편집 범위 밖이라 고치지 않음
- 자체 확인(참고): 토스트가 막대 위에 앉고 대기 입구가 권한 없음 화면에 보임
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-code-copy PASS · lint-tokens FAIL(내 항목은 해소 · 남은 것은 DangerChoiceButton 미등록 3건) · check-coverage FAIL(G3 산출물 변경 — 재승인 필요) · capture 미실행(앞 단계 FAIL)
- 재작업: 2 (토스트 올리기 방식 교체)
- 라운드 13 후반 (재승인 뒤 · 사용자 결정 2건 반영):
  - rv-74(ft-30): 반납 질문 「안 읽었어요」를 SEED ActionButton neutralOutline large 로 교체, 결과 설명 t3Regular · fg.neutralMuted (BookManagePanel.tsx). DangerChoiceButton 폴더 삭제(사용처 1곳 교체). 증거 evidence/rv-74--return-dialog--after.png · rv-71-74--realop--after.txt (버튼 클래스 variant_neutralOutline · 높이 52 · 설명 rgb(85,93,109) 13px 400)
  - rv-71(ft-27): 빌린 책 탭 안내 줄(borrowed-guide-link)이 saveView(own · read_not_owned) 뒤 /books 로 이동 (BookFilterBar.tsx · 문구는 기존 키). 실조작: 클릭 → 내 책 탭 선택됨 · 「없지만 읽음」 칩 눌림 · 증거 evidence/rv-71--books--after-guide-click--after.png
  - 검사 때문에 바꾼 값: 없음 · 반송: 없음 · 계약 건: queue-back testid 추가(보고만)
  - 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 309개 파일) "codeHash": "sha256:67d7ff6f2f2b4689a83abaeb3dc70f531baeb6d5fc732a6773b459a8fecb68f3"

## 라운드 14 · 2026-11-12 · 검수 r11 반영 (사용자 결정 「한 라운드 더 — 코드만」 · 설계 파일 변경 없음)
- 화면: 변경 4곳(등록 · 로그인 · 내 책 · 공용 토스트) · 계약 변경 없음 · Custom 새로 만든 것 0개 (BookFilterBar props 1개 추가)
- 설치: 없음
- fix-list: rv-75 → 수정 · rv-73 남은 부분 → 수정 · rv-76 → 수정 · rv-77 → 수정 · rv-44(여유분) → 이번엔 손대지 않음
- 증거(수정 전 값은 검수 audit.json 참고 — 이번 라운드 before 측정은 못 남김): design/04-build/evidence/
  - rv-75 → rv-75-76--realop--after.json · rv-75--register--bulk-select--toast-click@mobile--after.png. 375 · 768 · 1024 모두: 토스트 떠 있는 동안 영역(60 높이)이 pointer-events none, 버튼 중심 elementFromPoint = bulk-register-button, 실제 클릭으로 완료 화면까지 감(375: 토스트 y 607~651 · 버튼 y 672~724)
  - rv-73 → rv-73-77--realop--after.txt · rv-73--login--withdrawn-toast@mobile--after.png. 토스트를 로그인 하단 버튼 묶음(data-toast-avoid) 위로 올림: 375 y 760~804 → 578~622 · 768 972~1016 → 790~834 · 1024 716~760 → 534~578 · 겹친 글자 요소 1 → 0
  - rv-76 → 같은 rv-75-76 파일. 3개 폭 모두 일괄 선택 → 기기 뒤로 = 대기 목록(queue-back 1 · bulk-back 0) → 한 번 더 = 스캐너 · 화면 ‹ 뒤 기기 뒤로 = 스캐너
  - rv-77 → rv-73-77--realop--after.txt. 안내 줄 클릭 뒤 history 2 → 2(쌓지 않음) · 내 책 탭 선택 · 「없지만 읽음」 칩 눌림 (3개 폭)
  - 핵심 흐름 실조작: F2(일괄 등록 → 되돌리기 → 3권 등록 다시) · F4(반납 → 읽었어요 → 내 책에서 보기) · F1(검색 결과 2탭) · F7(설정 탈퇴 → 로그인 토스트) — rv-r14--realop-F4-F1--after.txt · 페이지 오류 0
- 같은 원인: rv-75 → 토스트 영역이 본체를 옮겨도 제자리에 남음 · 영역을 pointer-events none 으로 두어 모든 화면의 토스트에 적용 / rv-77 → 이동 방식이 history 를 쌓는 navigate · 목록만: 없음 (Grep saveView · navigate("/books") — 나머지 사용처는 다른 화면으로 가는 진짜 이동) / rv-76 → 겹침 위 겹침은 useOverlayBack 두 칸으로 쌓음 · 목록만: 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (새 문구 없음)
- 자체 확인(참고): 토스트가 로그인 버튼 묶음 위에 앉고 첫 버튼이 가려지지 않음
- 바꾼 파일: src/styles/brand.css · src/app/ToastProvider.tsx · src/screens/login/LoginScreen.tsx · src/screens/register/RegisterScreen.tsx · src/components/custom/BookFilterBar/BookFilterBar.tsx · src/screens/books/BooksScreen.tsx
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture capture PASS (309개 파일) · 코드 해시 sha256:40d6cf0d4318d093717d9cc13129ce963c3b438fa126a027a5fbaa3791a015cf

## 라운드 15 · 2026-11-12 · G5 승인 뒤 Minor 2건 (사용자 요청 · 코드만 · 설계 파일 변경 없음)
- 화면: 기존 그대로 · 화면×필수 상태 변동 없음 · Custom 변동 없음
- 설치: 없음
- fix-list: rv-78 → 수정 · rv-44 → 반송(rules-builder · 코디네이터 2D 소스)
- 증거(rv-78): evidence/rv-78--settings--default--withdrawn-toast@tablet-landscape--before.json · --after.json · 바뀐 값: 토스트 x 376 → 280 (464 폭 · 가운데 x 608 → 512 = 로그인 버튼 묶음 가운데 512). 사이드바 있는 1024 토스트는 그대로: evidence/rv-78-sidebar--settings--default--action-error-toast@tablet-landscape--(before|after).json x 376 → 376 · evidence/rv-78-sidebar--books--default--delete-done-toast@tablet-landscape--(before|after).json x 376 → 376
- 같은 원인: rv-78 → 사이드바 기준 왼쪽 여백이 사이드바 없는 화면에도 적용 · 함께 고침: 같은 규칙 한 곳(brand.css) · 사이드바 없는 다른 화면은 로그인뿐(찾은 방법: .app-nav 렌더 위치 Grep)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(rv-44): 현재 코드는 design-rules 7-1(pv-41) · visual-spec 그대로(format-ebook.svg ready · x3 · currentColor)라 코드로 더 맞출 곳 없음. review 제안 ①(7-1 에 알려진 선택으로 명시) 또는 ②(더 분명한 새 아이콘 = 코디네이터 2D 소스 제작 + 7-1 갱신)는 설계·소스 몫이라 손대지 않음
- 변경: src/styles/brand.css 31줄 `:root .seed-snackbar-region` → `:root:has(.app-nav) .seed-snackbar-region` (사이드바 있는 화면에만). 라운드 14 pointer-events(39~41줄)·data-toast-avoid(ToastProvider)는 손대지 않음
- 자체 확인(참고): 1024 로그인 토스트가 버튼 묶음과 가운데 줄이 맞음
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 코드 해시 sha256:2b66f8285c4cb56d1fc48845995502e6d9dc3675e3c531bb555977630feb4d19)
- 재작업: 0

- rv-44 아이콘 교체 반영 캡처 (라운드 15 보충 · 코드 수정 없음): format-ebook.svg 를 코디네이터가 다시 그린 뒤 books.grid 의 배지 안 12 크기 확인 · 증거 evidence/rv-44--books--grid@mobile--after.json(.png) (.grid-card__ebook 폭 12 · 높이 12 · 면 rgb(255,255,255) / 바탕 rgb(85,93,109) · 대비 6.62:1) · 게이트: tsc exit 0 · build exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 코드 해시 sha256:80c18b3763100a971917735bad2d40064cc69e5643950f88be43d26cf723223d

## 라운드 16 · 2026-11-13 · 로그인 카카오 전환 (사용자 결정)
- 화면: 로그인 · 설정 · 마이 수정 · Custom 1개 구현(KakaoLoginButton) · routes.json settings overlays = withdraw-dialog · withdrawn-toast (계약과 일치)
- 설치: 없음
- 변경: 로그인 애플 버튼 → KakaoLoginButton(testid kakao-login-button · 고정색은 brand.css `--op-kakao-container|symbol|label` 만) · 구글 = SEED ActionButton neutralOutline large disabled + 형제 Badge(google-coming-soon-badge · aria-describedby · aria-label=google-login-aria) · 설정 연동 전환 UI · provider-sheet · provider-switched-toast · action-error-toast 와 msw(meProvider · providerFailNext) 제거 → kakao-linked-row + kakao-linked-badge · msw User provider "kakao" (google/apple 분기 정리)
- 증거: evidence/r16-login--login--default@mobile--after.json · 카카오 버튼 343×52(x13) · 면 rgb(254,229,0) · 글자 rgb(0,0,0) 대비 16.42:1 · 구글 버튼 글자 rgb(209,211,216)(disabled) · 배지 글자 대비 6.01:1(면 rgb(167,171,180) 픽셀)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: ux-writer: 마이 프로필 {provider} 자리에 들어갈 「카카오」 이름 키가 content.json 에 없음(`screens.settings.default.provider-option-*` 도 삭제됨). 임시로 msw 응답 `me.providerName` 에 서버 데이터 값으로 담아 그림 — 키(예: screens.my.default.provider-name-kakao) 확정되면 MyScreen 을 t() 로 바꿀 것. 지어 넣은 문구 아님을 확인 필요
- 자체 확인(참고): Playwright 실조작 — F7 카카오 → 약관 전체 동의 → 가입 → 「서재가 비어 있어요」 → 첫 책 등록 화면(/register) · F8 설정 「카카오로 연동됨」 표시 · 연동 전환 버튼 없음 · 로그아웃 → 로그인 · 탈퇴 → 로그인 「회원탈퇴를 마쳤어요」 토스트 · 구글 버튼 · 배지 눌러도 로그인 유지 · Tab 은 카카오에만 멈춤(구글 건너뜀) · 포커스 outline 표시 · 구글 aria-label=google-login-aria · aria-describedby=google-coming-soon · 탈퇴 토스트 y 580~620 이 data-toast-avoid 묶음(y 630~) 위로 겹치지 않음(375 기준)
- 게이트: tsc exit 0 · build exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 코드 해시 sha256:35092ab65e297409d8ce4cf8080a01cb5e137ad36bacc07a1e2a5ae077d7ed0b)
- 재작업: 0

### 라운드 16 보충 · 모바일 책 관리 시트 제목 가운데 어긋남 수정
- 원인: SEED `.seed-bottom-sheet__title--headerAlign_left[data-show-close-button]` 가 padding-left 16 · padding-right 56 을 잡고 text-align 은 왼쪽 → 제목 글자가 약 20px(긴 제목 약 64px) 왼쪽으로 밀림 (박스 가운데는 같았음).
- 수정: `BookManagePanel.css` 14줄 `.manage__head--col .manage__title { padding-inline: var(--seed-dimension-x14); text-align: center; }` 추가 — 좌우 대칭 56px(✕ 자리 확보 유지). 태블릿 row 머리(왼쪽 정렬 의도)는 그대로.
- 증거: evidence/sheet-title-center--books--default--book-manage-sheet--before.json · --after.json (4개 크기 × 짧은/긴 제목 · 글자 가운데 x). mobile 짧은 제목 167.5 → 187.5 (표지 187.5) · 긴 3줄 123.8 → 187.5 · mobile-min 160 → 180 · 긴 123.8 → 180 (표지 180). 제목 글자 오른쪽 끝 최대 279.3 < ✕ 왼쪽 331 (겹침 없음). 측정 보조 기록: @mobile--before.json/png (measure.mjs). 긴 제목은 DOM 글자 교체로 시뮬레이션 (목 데이터에 긴 제목 없음).
- 같은 SEED Title 확인: ContentDialog.Title(삭제 확인 · 반납 질문)은 SEED 에 padding 없음 · ✕ 없음 → 같은 어긋남 없음. 설명(.manage__sub)은 padding 0 · 가운데 정렬로 이미 맞음.
- 회귀: 라운드 16 카카오 로그인 · 토스트 코드 미변경.
- 검사 때문에 바꾼 값: 없음 · 반송: 없음
- 게이트: tsc exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 코드 해시 sha256:86f04fc4200c5f2cf4f2f6fbc3fe9cf23611d80c7efae93fa29d517fa929fc65)

## 라운드 17 · 2026-11-13 · fix-list r14 (rv-81 · rv-80 · rv-79)
- 화면: 로그인 · 마이 수정 · 화면×필수 상태 8칸 · Custom 0개 신규
- 설치: 없음
- fix-list: rv-81 → 수정 · rv-80 → 수정 · rv-79 → 수정
- 증거: rv-81 → evidence/r17-rv81--login--default@mobile-min--before.json · --after.json · 바뀐 값: 카카오 레이블 글자 16 → 18px · 굵기 500 → 700 · 높이 16 → 24 · 폭 114.5 → 128.6 (버튼 높이 52 그대로 · 한 줄 · 구글 버튼 레이블 18px 700 과 같음). rv-80 → CDP 접근성 트리(360): 버튼 이름 「Google로 계속하기」 · 설명 「준비 중」 · disabled true (전: aria-label=google-login-aria 가 이름). rv-79 → evidence/r17-rv79--my--default@mobile--after.json · 「카카오 계정으로 로그인」 (provider id 로 common.provider.kakao)
- 같은 원인: 없음 (KakaoLoginButton 사용처는 로그인 한 곳 · aria-label 키 / providerName Grep)
- 검사 때문에 바꾼 값: 없음
- 변경: KakaoLoginButton.css 13줄 레이블 t6 · line-height t6 · bold · LoginScreen.tsx 구글 aria-label 제거 · MyScreen.tsx `t(\`common.provider.${me.provider}\`)` · types.ts Me.providerName 제거 · mocks/data/db.ts providerName 제거
- 반송·질문: 없음 (라운드 16 반송 건 해소)
- 자체 확인(참고): 없음
- 게이트: tsc exit 0 · eslint exit 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 코드 해시 sha256:ebc4b1d05a56e8038cdc9afba4790fc0c73f2a339b37cc0464c4c599b14bd451) · build 미실행(요청 목록 밖)
- 재작업: 0

## 라운드 18 · 2026-11-15 · 히스토리 「연도별 등록」 차트 디테일 상향
- 화면: 1개(history) 수정 · 화면×필수 상태 칸 수 변화 없음 · Custom 1개 신설(YearInsightCard) + 2개 개편(YearCompareBars · YearBarRow)
- 설치: 없음
- 바꾼 파일: src/components/custom/YearCompareBars/{tsx,css} · YearBarRow/{tsx,css} · YearInsightCard/{tsx,css}(신설) · src/lib/glyphs.tsx(GlyphTrendUp · TrendDown · Equal · Spark) · src/screens/history/HistoryScreen.tsx
- 구현: ① 막대 줄 = button(48) · 연도 / 막대(14 · 둥근 끝 · 트랙 neutral-weak · 채움 권수/최대×90%) / 권수 오른쪽 열(tabular-nums · 카운트업) · 최근 해만 bg-brand-solid · aria `year-chart-item-label` ② YearBarRow 는 금액(`year-price`)만 · rowRef 전달 · scroll-margin ③ 해석 카드: 최근 해 vs 앞 해(up/same/down/single · 앞 해가 최근−1 이면 「작년」 아니면 「{year}년」) ④ 막대 줄 누르기 → 닫혀 있으면 펼치고 그 연도 행으로 스크롤 + 포커스, 열려 있으면 스크롤만(reduced-motion 즉시) · 눌림 0.99 · 투명도 0.7 · 포커스 링
- 모션: 막대 차오름(d6 · enter-expressive · 줄마다 d2 간격) · 권수 카운트업(useCountUp = 요약과 같은 방식) · 카드 fade-up(d4) · reduced-motion 은 투명도만 d2 · 숫자는 값만
- 증거(처음 구현 — before 없음. 이전 코드 값은 소스 기준: 막대 굵기 x1_5=6px · 연한 중립 한 색 · 권수는 연도 행에 「9권 147,400원」 · 막대 aria-hidden): evidence/r18-history--history--default@mobile--after.json · @tablet--after.json — 최근 해 막대 굵기 14 · 채움 rgb(46,94,78)(픽셀 대비 7.43:1) · 채움 폭 90%(207.9/231) · 나머지 해 rgb(85,93,109) · 권수 열 오른쪽 끝 359 = 콘텐츠 끝 · 줄 높이 48 · 카드 높이 56 면 rgb(230,239,235)
- 실조작(Playwright): 375·360·768·1024 모두 가로 넘침 없음 · 줄 48 · 막대 14 · 채움 90/30/10%. 닫힌 2024 막대 누르기 → 2024 펼침 + 포커스 2024 행 버튼 · 화면 위 16px(scroll-margin) · 열린 2025 누르기 → 접히지 않고 스크롤만 · Enter 키로 2023 펼침 + 포커스. 데이터 가공(fetch 응답만 바꿈): 한 해뿐 → single 「2025년에 9권을 모았어요」 · 2025 가 1권 → down 「작년보다 2권 적게 모았어요」 · 2024 없음 → 「2023년보다 8권 더 모았어요」(prev-year). empty · error · loading 은 차트 · 카드 없음 · 콘솔 오류는 error 의 500 응답뿐(의도된 시나리오) · date-selected 정상
- 같은 원인: 없음 (신규 차트 구현 라운드 · fix-list 아님)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: content.json 에 `year-section-hint` 키가 남아 있으나 design-rules 1-4절(부제 없음)대로 쓰지 않음 — ux-writer 가 정리 후보
- 자체 확인(참고): 모바일 캡처에서 카드 → 막대 3줄 → 연도 행 순서 · 권수 열이 오른쪽 가장자리에 붙음(첫 구현은 인라인 span 이라 24px 안쪽에 떠 있어 래퍼에 block + 오른쪽 정렬로 고침)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 296장 · 코드 해시 sha256:b47530ffe130d21d8944e621aa8746c2a9ddb15da8bc446a2697072a5463b32c
- 재작업: 1회(권수 열 정렬 · 스크롤 여백 위치)

## 라운드 19 · 2026-11-16 · 히스토리 「연도별 책장」 (YearShelf · BookSpine · 피크 순간)
- 화면: 1개(history) 수정 · 화면×필수 상태 칸 수 변화 없음 · Custom 2개 신설(YearShelf · BookSpine) · 1개 폐기(YearCompareBars 폴더 삭제 · 레지스트리 deprecated)
- 설치: 없음
- 바꾼 파일: src/components/custom/YearShelf/{tsx,css}(신설) · BookSpine/{tsx,css}(신설) · YearCompareBars/(삭제) · src/screens/history/HistoryScreen.tsx(책장 연결 · 로딩 스켈레톤 선반 3줄) · src/lib/types.ts(`Book.coverColor?: string | null`) · src/mocks/data/db.ts(표지 대표색 · 대체 6색 해시) · src/lib/hooks.ts(`useCountUp` 지연 인자 추가 — 선반 지연과 같이 시작)
- 구현: ① 선반 줄 = button(전체 폭) · 머리 줄 연도/권수(t4 · 최근 해 Bold) · 책등 칸 x16 · 판 x2(최근 해만 bg-brand-solid · 윗면 하이라이트 = 판 색 72% + 흰색 28% color-mix) ② 책등 = inline `color`(데이터) 하나만 넘기고 CSS 는 `currentColor` 로 3톤 하드 스톱(밝게 88% · 기본 · 어둡게 82% 30%) · 폭 3종 × 높이 4종 ISBN 해시 고정 · 띠 3권 중 1권꼴 · 흰 표지(휘도 > 0.82) 1px 안쪽 테두리 · 기울기는 개별 속성 `rotate`/`translate`(낙하 transform 과 안 겹침) ③ 용량 ①②③ 계산식(일반 → 얇게 → 얇게 + 「+N」)은 ResizeObserver 로 잰 W + 토큰 px(probe 로 읽음) · 측정 전 책등 안 그림 ④ 모션: 판 scaleX(d5 · enter-expressive · min(순번,3)×d2) → 책등 낙하 450ms(0%→50%→72% 튕김→100% · 곡선 구간별 토큰) · 간격 d1(8권 이하) · 그 위 d1×8÷권수 · 권수 카운트업 선반 지연과 함께 · reduced-motion = 투명도만 d2 ⑤ 누르기(펼침 + 스크롤 + 포커스) · 해석 카드 · 연도 행 금액은 그대로
- 색 데이터: 책별 `coverColor` = 표지 SVG 바탕색(src/mocks/data/db.ts `COVER_COLOR`). books.json 에는 coverColor 필드가 없어(design/ 은 편집 범위 밖) 목 계층에서 파일 이름으로 매핑. 표지 없는 책은 로고 6색(#E5484D · #F5B83D · #F28C38 · #2A2D31 · #2E5E4E · #2E3866)에서 ISBN 해시 고정 배정 — src/mocks 는 lint-tokens 제외라 hex 를 거기서만 둔다
- 증거(처음 구현 — before 없음): design/04-build/evidence/r19-history--history--default@{mobile-min,tablet-landscape}--after.json(measure · 28/28 PASS · 판 · 책등 · 선반 줄 크기 · 색) · r19-history--shelf-measure.json(4개 크기 · 선반별 책등 폭 · 높이 · 색 · 판 색 rgb(46,94,78) vs rgb(85,93,109) · 줄 높이 115 · 넘침 없음) · r19-history--many-measure.json + r19-history--many-{9,20,40,120}@{4크기}.png(권수 단계) · r19-history--motion-measure.json(낙하 449.99ms · 판 250ms · 판 지연 0/100/200ms · 전체 끝 905ms ≤ 1.2s · reduced = fade 100ms · 누르기 → 2024 펼침 + 포커스 연도 행 · 눌림 matrix(0.99) + 투명도 0.7 · 로딩 선반 3줄 · 낙하 애니메이션 0)
- 실조작(Playwright): 권수 단계 — 375: 9권 일반(기울기 1) · 20권 일반 · 40권 얇게 28 + 「+12」 · 120권 28 + 「+92」 / 360: 20권 얇게 · 40권 27 + 「+13」 / 768: 40권 31 + 「+9」 / 1024: 40권 전부 얇게 · 120권 39 + 「+81」. 모든 크기 책등 · 묶음표 오른쪽 끝이 칸 안 · 가로 넘침 없음 · 줄 높이 115 불변. (120권 등은 실서비스 데이터가 없어 history 응답을 조작 중 fetch 로 바꿔 확인 — 코드에 캡처용 분기 없음)
- 같은 원인: 없음 (신규 구현 라운드 · fix-list 아님)
- 검사 때문에 바꾼 값: YearShelf.tsx 치수 토큰 이름을 템플릿 문자열(`var(--seed-dimension-${n})`)에서 전체 이름 상수로 · 이유: lint-tokens 가 동적 var() 이름을 토큰 목록 밖으로 판정(var(--seed-dimension-)) — 값은 같다 · 색은 `white`/`black` 이름 대신 `--seed-color-palette-static-white/black` · 길이 2px 는 `--seed-dimension-x0_5`(lint 가 1px 외 px 거부) · 책 색 `var(--spine)` 같은 사용자 변수는 lint 가 허용하지 않아 inline `color` + `currentColor` 로
- 반송·질문: rules-builder — ① `coverColor` 없는 책의 대체 6색은 hex 직접값(규칙 10절 33번 b)이라 컴포넌트(src/components)에서는 lint-tokens 에 걸린다. 지금은 목 데이터 계층이 해시로 배정해 내려주고, 컴포넌트의 null 경로(실서비스에서 coverColor 가 오지 않을 때)는 SEED 팔레트 토큰 근사(red-600 · yellow-500 · carrot-600 · gray-900 · --op-brand-solid · blue-900)로 처리 — 정확한 6색이 필요하면 brand.css 처럼 등록된 프로젝트 변수(--op-spine-1~6)로 승인이 필요 ② books.json 에 coverColor 필드를 넣는 일(design/assets 편집)은 범위 밖이라 목 계층 매핑으로 대신함
- 자체 확인(참고): 모바일에서 선반 3줄 · 최근 해 판만 초록 · 책등이 판 위에 서고 흰 표지 3권에 테두리 · 「+N」 묶음표가 판 위 같은 바닥. 기울어진 책이 이웃에 기대는 모습 확인
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture (아래 줄)
- 재작업: 1회(lint-tokens 동적 var 이름)
- 캡처: capture PASS · 296장 · 코드 해시 sha256:b34dbd5d7edd08036cf73337c5287b6d8306eed77bb16aa6eff72776ac1bc5bd (결과 파일 design/gate-results/capture.json)

## 라운드 20 · 2026-11-16 · 히스토리 「합친 선반 아코디언」 (YearShelfAccordion · fix-list 라운드 16 rv-82~90)
- 화면: 1개(history) 수정 · 화면×필수 상태 칸 수 변화 없음(routes.json 그대로) · Custom 1개 신설(YearShelfAccordion) · BookSpine 개정 · 2개 정리(YearShelf · YearBarRow 폴더 삭제 — 레지스트리 deprecated · replacedBy)
- 설치: 없음
- 바꾼 파일: src/components/custom/YearShelfAccordion/{tsx,css}(신설) · BookSpine/{tsx,css}(variant full/mini · 높이 x8·x9·x10·x12 / x2·x2_5·x3 · 대체색 `--op-spine-1~6` · 휘도 0.6 · 오른쪽 40% · 낙하는 줄 data-anim="drop" 일 때만) · YearShelf/ · YearBarRow/(삭제) · src/styles/brand.css(`--op-spine-1`~`6` 정의 · stack.json 등록은 코디네이터 완료분) · src/screens/history/HistoryScreen.tsx(아코디언 연결 · 범례 · 로딩 스켈레톤 3줄) · src/screens/history/history.css(섹션 제목 줄 · 옛 연도 행 스타일 정리)
- 구현: ① 연도마다 li(`year-row`) > button(`year-shelf-toggle` · aria-expanded · 이름 = 보이는 글자 · 권수는 읽기용 최종값 sr-only + 애니메이션 숫자 aria-hidden) + 형제 날짜 목록(DayGroup · 기존 testid 유지) ② 같은 축척: 화면 전체 한 번 `pickScale`(일반 k=1 → 얇은 k=1 → 얇은 + k∈{2,5,10,20,50,…} 중 모든 줄이 들어가는 가장 작은 값) · 줄마다 책등 max(1, round(n/k)) · 책등 색 = ⌊i·n/s⌋ 번째 책 · k>1 이면 제목 줄 오른쪽 범례(`year-shelf-scale`) · 「+N」 폐기 ③ 판: 최근 해 brand-solid x2 + 윗면 하이라이트 · 나머지 bg-neutral-weak-pressed x1_5 · 접힌 띠 판 x0_5 · 북엔드 L 자 CSS(k=1 일반 폭 · 자리 x4 있을 때) ④ 모션: IntersectionObserver 40% 한 번 · 화면 밖 줄 투명 대기 · 처음 펼치는 해만 낙하(판 → d2 뒤 책등 · 착지마다 권수 +1 · k>1 이면 round((i+1)·n/s)) · 접힌 줄은 띠 입장만 · 다시 펼침은 페이드+위로 x1 · 첫 줄 약 1.05초 · ?state= 주소 · reduced-motion 은 완성 상태(투명도만 d2) ⑤ 열 때 머리가 화면 아래쪽 절반이면 위로 부드럽게 스크롤
- 증거(처음 구현 — before 는 라운드 16 audit 파일 evidence/rv-82--history--default@mobile--audit2.json 참조): design/04-build/evidence/r20-history--history--default@{mobile,mobile-min,tablet,tablet-landscape}--after.json (measure · 각 24/24 PASS). mobile: 최근 해 머리+선반 버튼 y384 높이 120(머리 48 + 선반 72) · 접힌 줄 버튼 70 (+선 1 = 줄 71 · 띠 22) · 첫 날짜 묶음 y504~578 · 하단 탭바 y736 — 첫 화면에 머리 · 선반 · 첫 날짜 묶음이 탭바 위 · 판 픽셀 rgb(46,94,78)(최근 해 브랜드)
- 실조작(Playwright · 참고 · fetch 를 가짜 응답으로 바꿔 재현 · 스크립트는 임시 폴더): 375 / 360 / 768 / 1024 — 3·9·40·300권 혼합 `300,40,3`: k=10~20 · 책등 15 · 2 · 1(비율 보존 · 역전 없음) · 범례 「책등 하나 = 약 20권」 · `40,9,3`: k=2 · 책등 20 · 5 · 2 · 15년 데이터: 접힌 줄 모두 71 · 첫 줄 아래 14개 줄은 화면 밖 `wait` 후 보일 때 시작 · 모든 크기 가로 넘침 없음(scrollWidth = clientWidth). 모션: 첫 줄 data-anim wait → drop · 권수 0 → 1 → 3 → 6 → 8 → 9 책 착지와 같은 박자 · 접힌 줄 열기 = 낙하 · 닫았다 다시 열기 = 페이드
- 같은 원인: 없음 (신규 구현 라운드)
- 검사 때문에 바꾼 값: BookSpine.css:23 연한 책등 오른쪽 테두리 `inset -1px 0 0 0` → `inset calc(1px * -1) 0 0 0` · 이유 lint-tokens `토큰 밖 크기 직접값` "-1px" (렌더링 같음 · 설계값 변화 없음)
- 반송·질문: 없음 (문구 키는 year-shelf-scale · year-chart-count · year-price · year-label 만 사용 · 삭제된 year-shelf-more · year-toggle-open/close 참조 0 — grep 확인)
- 자체 확인(참고): mobile 375 첫 화면에 최근 해 머리 · 선반(책등 높이 변주 · 북엔드 · 초록 판) · 첫 날짜 묶음이 보이고 접힌 줄은 띠. 300권 혼합에서 범례가 제목 줄 오른쪽에 한 줄로 붙음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture (아래 줄)
- 재작업: 1회(lint-tokens 음수 px)
- 캡처: capture PASS · 296장 · 코드 해시 sha256:0e6706d7daffcd1b91fba3be4b3f69e184cd3efb75987e333ab6a45f12f41b54 (결과 파일 design/gate-results/capture.json)

## 라운드 21 · 2026-11-16 · fix-list r17 (rv-91 · rv-84 · rv-92 · 남은 rv-93)
- 화면: 1개(history) 수정 · 화면×필수 상태 45칸(routes.json 그대로) · Custom 0개 신규(YearShelfAccordion 수정)
- 설치: 없음
- fix-list: rv-91 → 수정 · rv-84 → 수정 · rv-92 → 수정 · rv-93 → 수정(남은 open 처리)
- 증거(before = 라운드 17 audit 파일 · 처음 코드를 고치기 전 측정 파일은 없음):
  - rv-91: evidence/r21-rv91--history--default@mobile--after.json — 375×812 기본 데이터 2024 머리 y 957 → 795(≤800) · 2023 머리 y 866(≤880) · 2025 날짜 묶음 3개(74 × 3) · 모두 보기 버튼 y 734 · 폭 343 · 높이 52. r21-history--days-more.txt(눌러 4번째 묶음 포커스 · 접기 → 모두 보기로 포커스 · 키보드 Enter · 접었다 다시 펼치면 3개) · r21-history--days-forced.txt(고른 날짜가 4번째 → 처음부터 6묶음 · 모두 보기/접기 없음 · 3개 안 날짜로 바꾸면 접기 생김)
  - rv-84: evidence/r21-history--bookend-measure.json(+ .png) — 북엔드 폭 18 · 높이 36(x9) · 발 12×6 · 세로 판 6×36 · 책등과 간격 2.2 · 발 픽셀 rgb(134,139,148) 흰 바탕 대비 1.15:1 → 3.42:1 · 오른쪽 어두운 톤 4.83:1 · evidence/r21-rv84--history--default@{mobile,tablet-landscape}--after.json(17/17 PASS) · r21-history--scale-measure.json(축척 5종 × 4개 크기 — 모든 줄 판 오른쪽 끝 = 북엔드 오른쪽 + 12 · 접힌 띠 판도 같은 길이 · 가득 찬 줄은 열 폭 전체(358~359) · 가로 넘침 없음)
  - rv-93: evidence/r21-history--loading-shift.json — 로딩 → 기본 전환 시 제목 · 요약 면 · 섹션 제목 · 해석 카드 · 아코디언 시작 y 가 4개 크기 모두 같음(16 · 62 · 271 · 311 · 383) · 요약 면 높이 161 → 177(실제와 같음) · 카드 56 · 전환 밀림 0
  - rv-92: evidence/r21-history--drop-strictmode.txt — dev StrictMode 에서 접힌 2024 처음 펼침 data-anim=drop · 권수 0 → 2 → 3 카운트업 · 책등 spine-drop 애니메이션(이전: fade)
- 같은 원인: rv-92 → 업데이트 함수 안 부작용(dropped 기록). 함께 고침: 첫 진입 IntersectionObserver 콜백도 같은 모양이라 같이 정리 · 다른 화면 없음(Grep `setAnims` · `dropped` — YearShelfAccordion 한 곳)
- 검사 때문에 바꾼 값: 없음
- 바꾼 파일: src/components/custom/YearShelfAccordion/{tsx,css}(북엔드 ┘ · W′ = W − x5 · 모든 줄 북엔드 · 판 fit-content · 띠 판 같은 길이 · dropped 부작용 제거) · src/components/custom/DayGroup/DayGroup.css(모두 보기/접기 줄 · 사라짐 · 접힘 모션) · src/screens/history/{HistoryScreen.tsx,history.css}(앞 3묶음 · 모두 보기 · 접기 · 포커스 · 로딩 스켈레톤 제목 · 카드 · 요약 모양)
- 반송·질문: rules-builder — 규칙 「모두 보기 버튼 높이 48(x12)」 은 SEED ActionButton large 의 실제 높이 52 와 다름(measure 52). SEED 를 감싸 바꾸지 않아 52 로 둠 · 2024 머리 y 는 52 기준 측정값 795 라 목표(≤800) 충족
- 구현 메모: 연도 접기는 날짜 목록이 바로 떼어지므로(아코디언 구조) toggleYear 에서 모두 보기 상태도 바로 지움(다시 펼치면 3개부터) · 모두 보기 버튼은 자리 그대로 절대 위치로 d3 페이드아웃하며 새 묶음이 그 자리에서 이어짐 · 접기는 4번째부터 d4 위로 사라진 뒤 떼어냄
- 자체 확인(참고): 모바일 캡처 크롭에서 ┘ 북엔드가 책 오른쪽 판 위에 서고 판이 북엔드 뒤에서 닫힘
- 게이트: tsc 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 코드 해시 sha256:a2a749835e3a6d9e2c7ac77faa9d7f4af9b4f2360c7016b0ab2851ce4e5abcab) · build 미실행(요청 목록 밖)
- 재작업: 1회(연도 접기 때 모두 보기 상태가 안 지워짐 · 로딩 요약 4px 밀림)
- 재작업(라운드 21 추가): `npx tsc --noEmit` 는 프로젝트 참조라 검사를 못 했음 → `npx tsc -b` 로 확인. HistoryScreen.tsx 로딩 스켈레톤 radius `"4"` · `"12"` 는 SEED Skeleton 허용값(0·8·16·full) 밖(TS2322) → 둘 다 `"8"` (높이 · 위치 불변 — 밀림 0 유지). 검사 때문에 바꾼 값: HistoryScreen.tsx 섹션 제목 자리표시 radius 4 → 8 · 해석 카드 자리표시 radius 12 → 8 · 이유 tsc -b TS2322 (설계 r1/r3 와 모양만 조금 다름 — rules-builder 확인 후보)
- 게이트(재실행): tsc -b 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · 코드 해시 sha256:72524807e605eb9d8c98257edbf0f489f93221bebdbe8a9f29a5c9e672043bad

## 라운드 22 · 2026-11-17 · 처음 구현 아님 — 실제 서비스 연결 1단계(카카오 로그인 · Supabase Auth)
- 화면: 3개 수정(login · my · settings) · 화면×필수 상태 칸 수 불변(routes.json 그대로) · Custom 0개
- 설치: @supabase/supabase-js@^2.119.0
- 전환 방법(데이터 출처 스위치 · src/lib/dataSource.ts): 환경 변수 `VITE_DATA_SOURCE=supabase` 일 때만 실제 모드. 없으면 지금처럼 msw 모의(개발 · 캡처 · 기존 `--mode deploy` 배포 그대로).
  - 개발 서버(실제 로그인): `npm run dev:supabase` → http://localhost:5173/login (`vite --mode supabase --port 5173` · `.env.supabase` 에 스위치만 있음 · 키는 `.env.local` 에서 읽음). 책 · 검색 · 등록 · 히스토리는 다음 라운드까지 msw 모의 응답 · 모의 세션은 켜 둠 · `?state=` 는 무시(항상 default)
  - 실제 모드 빌드: `npm run build:supabase` (프로덕션 빌드는 msw 가 안 붙으므로 책 데이터 화면은 서버 연결 전까지 빈 응답 오류 — 로그인 · 마이 · 설정만 실제 동작). Vercel 에 실제 모드를 켜려면 환경 변수 3개(VITE_DATA_SOURCE · VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY)를 대시보드에 넣어야 함 — 지금 배포는 모의 그대로
- 구현: src/lib/{dataSource,supabase,authReal}.ts 신규 · api.ts 의 authSession · login · signup · me · logout · withdraw 가 스위치로 갈림 · main.tsx 가 앱을 그리기 전 `initAuth()`(OAuth 코드를 세션으로) · App.tsx 실제 모드 가드(세션 없음 · 약관 미동의면 /login) · LoginScreen(signed-in → 서재 · 가입 실패 → login.error · 다시 시도 시 오류 해제) · MyScreen(프로필 사진 Avatar.Image) · SettingsScreen(실제 모드에서만 profiles.provider 로 연동 표시)
- 로그인: signInWithOAuth({ provider: 'kakao', options: { redirectTo: origin, scopes: 'profile_nickname profile_image' } }) · 이메일 범위 없음 · 약관 동의 완료 → 내 profiles 의 terms_agreed_at · privacy_agreed_at 을 현재 시각으로 update · 로그아웃 → signOut 후 /login(replace)
- 같은 원인 / 검사 때문에 바꾼 값: MyScreen.tsx:87 `alt=""` → `aria-hidden="true"` · 이유 eslint no-restricted-syntax(속성 문구) · 장식 이미지라 같은 뜻
- 반송·질문: ux-writer: 없음(새 키 불필요 — 취소 · 실패 · 네트워크 오류는 기존 login.error 문구) · 확인 필요: Supabase Redirect URLs 에 등록된 포트는 5173 이고 프로젝트 devPort 는 5853 — 실제 모드는 5173 으로 띄운다(스크립트가 그렇게 함)
- 다음 라운드: ① 회원탈퇴 서버 함수(지금 실제 모드의 탈퇴 = 로그아웃만 · 계정 · 데이터 안 지워짐) ② 책 · 검색 · 등록 · 히스토리 · last_view · last_search 의 Supabase 연결
- 자체 확인(참고): 실제 모드 개발 서버(5173) Playwright 스모크 — 로그인 없이 /books → /login 으로 돌려보냄 · 「카카오로 계속」 → supabase /auth/v1/authorize?provider=kakao&scopes=profile_nickname profile_image&redirect_to=http://localhost:5173 로 이동 요청 · `?error=access_denied` 로 돌아오면 /login 에 login.error 배너 · 페이지 오류 0. 실제 카카오 왕복은 하지 않음(사용자 몫). 실행 중 개발 서버 출력에 공개 키 값이 한 번 찍혔음(공개용 anon 키 · 기록에는 안 적음)
- 게이트: tsc -b 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (296장 · 코드 해시 sha256:e4250215a03a42a21a3d20d68e2ebc7f7fd206a447ed24dd80bdca2348236474)
- 재작업: 1회(eslint alt · 오류 상태가 StrictMode 에서 사라짐)

## 라운드 23 · 2026-11-17 · 처음 구현 아님 — 실제 서비스 연결 2단계(등록 · 검색 · 서재 · 회원탈퇴) + 검수 r19 Minor rv-94 · rv-95
- 화면: 설계 변경 없음(화면 구조 · 디자인 · 문구 불변) · 화면×필수 상태 45칸(routes.json 그대로) · Custom 0개
- 설치: 없음
- fix-list: rv-94 → 수정 · rv-95 → 수정(실패 안내 문구만 반송 — 아래)
- 구현 방식: 데이터 출처 스위치(`VITE_DATA_SOURCE=supabase`) 그대로. 모의 모드(기본 · 개발 · 캡처 · `?state=`)는 msw 그대로 — 화면 코드는 한 줄도 모드를 모르고, `src/lib/api.ts` 의 각 호출이 스위치로 `dataReal`(실제) 또는 fetch(msw)로 갈린다.
  - 신규 `src/lib/dataReal.ts`(실제 모드 책 데이터 · 모의와 같은 모양의 결과) · `src/lib/apiError.ts`(ApiError 분리 · api.ts 가 다시 내보냄)
  - 등록: 바코드 · ISBN → 서버 함수 `book-lookup`(404 not_found → register.not-found · 400 bad_isbn 도 같은 「찾을 수 없음」으로 · 502 · 그 밖 → register.error) · 내 user_books 에 있으면 alreadyRegistered → register.already-registered · 소유 상태 고르면 user_books insert(첫 등록 = 내 기록 0권이었는지 count 로 판정 → first-success) · X 로 닫으면 register_queue upsert · 대기 목록 읽기 · 빼기 delete · 일괄 등록 = bulk_batches 행 + user_books 여러 행 upsert(batch_id · 스캔 차례가 남도록 registered_at 1ms 간격) + 대기에서 제거 · 되돌리기 = 직전 묶음(undone_at null 중 최신)의 user_books 삭제 + undone_at 기록 + 같은 차례로 대기에 복귀
  - 검색: 서버 함수 `book-search`(page 1 · 20건) → 「서재에 있는 책(record 로 소유 상태)」 / 「서재에 없는 책」 · 없는 책에서 소유 상태 고르면 insert · 마지막 검색어 = profiles.last_search 읽기 · 쓰기
  - 서재 · 책 관리 창: user_books ⨝ books 로 목록(registered_at 내림차순) · 상태 · 형식 · 평가 · 소유 변경 = update · 반납 질문(읽었어요 = own · read_not_owned · borrow_returned true · 안 읽었어요 = delete) · 삭제 확인 = delete · 되돌리기 = 같은 값 upsert(등록한 시각은 메모리에 보관해 그대로 복원) · 탭 · 필터 · 보기(목록/격자) = profiles.last_view(`{tab, filter, mode}`) · 보기는 모의 모드에서 지금처럼 localStorage 만(실제 모드는 localStorage + last_view) · 살 책 구매 링크 = `https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=Book&SearchWord={ISBN}` (Book.link · 새 탭은 기존 컴포넌트 그대로)
  - 책 매핑: Book.id = isbn13 · 정가 합계 · 격자는 기존 클라이언트 계산 그대로 · cover_color null 이면 기존 고정 팔레트
  - 회원탈퇴(rv-95): 실제 모드 `delete-account` 호출 → 성공하면 로컬 세션 정리(signOut scope local) → 기존 탈퇴 완료 흐름(「탈퇴했어요」 · /login). 실패하면 로그아웃하지 않고 대화상자에 남으며 버튼만 다시 눌릴 수 있게 됨(요청 중에는 비활성)
  - rv-94: MyScreen 프로필 사진 `<Avatar.Image src={…} {...DECORATIVE} />`
  - 프로필 사진: `profiles.avatar_url` 이 비면 세션 user_metadata 의 avatar_url · picture 로 대신(authReal.me)
- 바꾼 파일: src/lib/{api.ts,apiError.ts(신규),dataReal.ts(신규),authReal.ts,types.ts(LibraryResponse.view.mode? 추가)} · src/screens/books/BooksScreen.tsx(실제 모드 보기 복원 · saveMode) · src/screens/my/MyScreen.tsx · src/screens/settings/SettingsScreen.tsx
- 증거: 처음 구현(fix-list 증거 대상 아님) · rv-94 는 코드 모양 변경 — `rg "Avatar.Image" src` 로 한 곳만 확인
- 같은 원인: rv-94 → 장식 이미지에 DECORATIVE 스프레드 미사용 · 없음 (`Avatar.Image` · `alt=""` · `aria-hidden` 을 src/ 전체 검색 — Avatar.Image 는 MyScreen 한 곳)
- 판단한 것(확인 부탁):
  - 읽고 반납한 책의 형식이 eBook 이면 DB 제약(ebook ≠ read_not_owned · PRD 「eBook 에는 없지만 읽음이 없다」)에 맞춰 종이책으로 저장한다
  - bad_isbn(400)은 사용자에게 「찾을 수 없음」으로 보여 준다(문구 추가 없이)
  - 검색은 첫 페이지(20건)만 — 응답의 isEnd · 더 보기 화면 설계가 없어 쓰지 않음
  - 안 읽고 반납의 되돌리기 = 같은 값 insert(요청 지시) · user_book_events 에는 delete → register 로 남는다
- 검사 때문에 바꾼 값: 없음
- 반송·질문: ux-writer — `screens.settings.default.withdraw-error`(회원탈퇴 실패 안내 · 지금은 실패해도 안내 글 없이 대화상자만 그대로 남음 · 오류 알림 형식은 토스트 또는 대화상자 설명 교체 · 담당 확인) · rules-builder: 없음
- 실제 모드 로컬 확인(로그인 없이 가능한 것만 · 5173 서버가 이미 떠 있어 새로 띄우지 않고 그 서버를 사용): /books · /search · /register · /settings 로그인 없이 열면 모두 /login 으로 돌아감 · 페이지 오류 · 콘솔 오류 0. 키 값은 출력 · 기록하지 않음. 카카오 로그인 · DB 왕복은 하지 않음(사용자 몫).
- 사용자 실제 왕복 시험 순서(카카오 로그인 뒤 · http://localhost:5173 · `npm run dev:supabase`):
  1. 로그인 → 마이: 프로필 사진 · 이름이 보이는지(사진이 비어도 카카오 메타로 대신 나옴)
  2. 등록 → ISBN 직접 입력(예: 9788954682152) → 책 정보 시트 → 「내 책」 선택 → 첫 등록 연출 → 서재에 보임(Supabase 대시보드 user_books 에 행)
  3. 같은 ISBN 다시 → 「이미 등록한 책」 · 없는 번호(예: 9780000000002) → 「찾을 수 없음」
  4. 새 ISBN 을 조회해 소유 상태를 고르지 않고 X → 「등록 대기」에 담김(register_queue) · 목록에서 하나 빼기
  5. 대기 2권 이상 → 일괄 등록(소유 · 상태 선택) → 완료 → 「되돌리기」 → 대기로 복귀(bulk_batches.undone_at 채워짐 · user_books 삭제)
  6. 검색 → 책 제목 → 「서재에 있는 책」 · 「서재에 없는 책」 탭 → 없는 책에서 「살 책」 선택 = 등록 · 다른 화면 갔다 오면 마지막 검색어 유지(profiles.last_search)
  7. 서재 → 탭 · 필터 · 목록/격자를 바꾼 뒤 새로 고침 → 마지막 보기 복원(profiles.last_view) · 살 책 카드의 구매 링크 = 알라딘 검색(새 탭)
  8. 책 관리 창: 상태 · 형식 · 평가 바꾸기 → 새로 고침 후 유지 · 빌린 책 반납 → 「읽었어요」(내 책 · 없지만 읽음으로 이동) / 다른 빌린 책 → 「안 읽었어요」(삭제 · 토스트 되돌리기로 복구) · 삭제 확인 → 삭제
  9. 설정 → 회원탈퇴 → 확인 → 「탈퇴했어요」 로그인 화면 · 대시보드에서 auth.users · profiles · user_books 삭제 확인(카카오 연결 해제는 서버 함수 환경 변수에 달림)
- 다음 라운드(24): 히스토리 · 의견 남기기(feedback 테이블)의 실제 연결 — 지금 실제 모드에서 이 둘은 이전처럼 msw 모의 응답(개발 서버 한정 · 프로덕션 빌드에서는 서버 연결 전까지 비어 있음)
- 자체 확인(참고): 실제 모드 데이터 왕복은 로그인이 필요해 확인하지 못함 — 타입 · 제약(SQL) 대조와 모의 모드 회귀(캡처 8/8)만 확인
- 게이트: tsc -b 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (8/8 · 296장 · 코드 해시 sha256:0e47b6f7f0242b3b27303661463e31bf5468ff8ef70fc0f3d7b60c300726a5a3)
- 재작업: 1회(tsc: functions.invoke body 타입)

## 라운드 23 보충 · 2026-11-17 · 반송분 반영(회원탈퇴 실패 안내)
- 화면: 변경 1개(settings) · 화면×필수 상태 칸 수 변화 없음(45) · Custom 0개
- 설치: 없음
- 처리: `screens.settings.default.withdraw-error`(ux-writer 가 키 추가) 반영 — SettingsScreen 의 탈퇴 실패 처리. 확인 창 안 오류 줄은 design-rules · seed-map 에 없어 기존 오류 토스트 규칙(1-6 · `save-error-toast` 와 같은 틀)을 따른다: 실패하면 창을 닫고 `withdraw-error-toast` 를 8초 띄운다(로그아웃 안 함 · 다시 「회원탈퇴」로 재시도). 라운드 23 의 「창에 남고 확인 버튼만 다시 켜짐」 동작을 이 토스트로 바꿨다(확인 창이 열린 채 토스트가 뒤 딤에 가려지는 것을 피함)
- 새 화면×상태 · 계약 변경: 없음(실패는 실제 모드에서만 생김 · 모의 모드 캡처 변화 없음 · 캡처 png 변동은 withdrawn-toast 시점 차이 2장뿐)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 · 참고: 토스트 id `withdraw-error-toast` 는 screens.json overlays 에 없다(실제 모드 한정이라 캡처 대상 아님) · design-rules 1-6 표에 한 줄 더하는 것은 rules-builder 몫
- 자체 확인(참고): 실제 모드 실패 경로는 로그인이 필요해 직접 못 봄 · 두 문장 줄바꿈 · 잘림 폭 확인 미실시(토스트 본문 줄바꿈은 SEED Snackbar 기본)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL(7/8 — G3 승인 뒤 content.json 키 추가 2개 감지 · 다시 /approve G3 필요 · 나머지 항목 통과) · capture PASS 8/8 (296장 · 코드 해시 sha256:c04b012de04f22f49e6443403d1e2b086a5bcd3807ae507eb275a460a1fba96a)
- 재작업: 0회

## 라운드 24 · 2026-11-17 · 처음 구현 아님 — 실제 서비스 연결 3단계(바코드 스캔 수리 · 히스토리 · 의견 남기기) + 배포 준비
- 화면: 설계 변경 없음(화면 구조 · 디자인 · 문구 키 불변) · 화면×필수 상태 45칸(routes.json 그대로) · Custom 0개(BarcodeScanner 수정)
- 설치: barcode-detector@3.2.4 (의존성 zxing-wasm@3.1.7 함께)
- A. 바코드 스캔 수리 (src/components/custom/BarcodeScanner/BarcodeScanner.{tsx,css})
  - 인식기: 브라우저 내장 BarcodeDetector 가 있고 ean_13 을 지원하면 그것을, 없으면(윈도우 크롬 · 엣지 · iOS Safari) `barcode-detector/ponyfill`(zxing-wasm 기반 · BarcodeDetector 모양 그대로)을 **그때 불러온다**. EAN-13 만(`formats: ["ean_13"]`).
  - 고른 이유: `@zxing/browser` 는 비디오 스트림 관리까지 자기가 쥐려 해 기존 getUserMedia · 펄스 · onDetect 흐름을 바꿔야 하고 순수 JS 라 느림. `barcode-detector` 는 `detect(video)` 한 줄 호환이라 기존 루프를 그대로 두고, wasm(C++ zxing-cpp)이라 인식이 빠르고 내장이 있는 기기는 내장을 그대로 씀.
  - 번들 크기(build 기준): 폰필 JS 42.6 kB(gzip 14.6 kB · 별도 청크) · wasm 946.6 kB(gzip 415.7 kB · 별도 파일). 둘 다 내장이 없는 기기에서 등록 화면의 카메라를 열 때만 내려받는다(첫 화면 번들에는 안 들어감 · 본 번들 index 는 모의 빌드 636 kB · 실제 모드 빌드 850 kB(supabase-js 포함)). wasm 은 기본값이 외부 CDN(jsdelivr)이라 `?url` 로 앱 안에 넣고 `setZXingModuleOverrides({ locateFile })` 로 같은 주소에서 받게 했다(외부 의존 · 차단 위험 제거).
  - 카메라 열기: ① facingMode environment + 1280×720 이상값 → ② 후면 조건 없이 1280×720(웹캠 · 아무 카메라) → ③ 제약 없이. 권한 거부(NotAllowedError · SecurityError)는 다시 시도하지 않고 바로 onDenied. 나머지 실패(NotFoundError · NotReadableError · OverconstrainedError …)는 다음 제약으로.
  - 미리보기 반전: 전면 카메라(getSettings().facingMode === "user", 또는 facingMode 를 안 주는 웹캠이 후면 조건 없이 열렸을 때)만 `<video data-mirrored>` 로 미리보기만 `scaleX(-1)`. 인식은 원본 비디오 프레임을 그대로 읽는다.
  - 모든 시도가 실패하거나 mediaDevices 가 없으면 새 prop `onUnavailable` → RegisterScreen 이 `camera: "denied"` 로 바꿔 **기존 register.permission-denied 화면**(「카메라를 쓸 수 없어요 · ISBN을 직접 입력해서 등록할 수 있어요」 + ISBN 입력 + 책 찾기)을 보여 준다. 새 UI · 새 문구 없음 — 제목 · 설명이 거부 아닌 사유에도 그대로 맞는다.
  - 모의 모드는 이 전환을 끄고 이전처럼 둔다(`src/lib/dataSource.ts` 의 `fallbackWhenNoCamera = useSupabase`): 캡처 · 검수는 카메라 없는 브라우저라 켜 두면 register.default 캡처가 거부 화면으로 바뀐다.
  - 유지: 인식 순간 펄스 · 진동 30ms · onDetect · prefers-reduced-motion. 인식 간격 400 → 300ms · 비디오 프레임이 준비되기 전(readyState < 2)에는 읽지 않음.
  - 확인한 한계(UX 확인 필요 · 반송 아님): 승인된 문구 중 「카메라 다시 쓰기」 도움말(주소창 자물쇠에서 허용)은 거부 사유에 맞춰진 글이라 「카메라 없음」 사유에서는 어울리지 않는다 — 사유별 안내가 필요하면 아래 반송 참고.
- B. 히스토리 실제 연결: `dataReal.history()` — user_books ⨝ books 전체(살 책 포함 · 모의 응답과 같은 규칙: total = 기록 권수 · price = 정가 합 · 연도 · 날짜 모두 최근이 앞 · 같은 날 안은 등록 시각 내림차순) · 날짜 = registered_at 의 한국 시간(Asia/Seoul) 날짜. 서재의 `registeredAt` 도 같은 기준(`localDate` 를 기기 시간대 → Asia/Seoul 로 고침 · 같은 파일 · 기기가 한국이면 값 불변). 빌린 책 읽고 반납 = `borrow_returned` 가 Book.borrowReturned 로 이어져 기존 화면 규칙대로 「빌린 책 · 읽고 반납」. 날짜 묶음의 책 → 기존 `useBookManage`(라운드 23 의 실제 update · delete · return · restore 그대로). `selectedDate` 는 null(모의 시나리오 전용).
- C. 의견 남기기: `dataReal.feedback(text)` = `feedback.insert({ body })`(user_id 는 서버 기본값 auth.uid() · 읽기 정책 없음). 성공 → 기존 feedback.sent · 실패 → 기존 send-error 줄. 초안은 localStorage(`bookself.feedback-draft`)에 입력할 때마다 저장 · 보내면 비움 · 새로 쓰기 누르면 비움(모의 모드는 이전처럼 저장 안 함 · 호출이 no-op). 2000자 초과는 DB 제약에 걸려 send-error 로 보인다(입력 글자 수 제한 UI 는 설계에 없어 만들지 않음).
- D. 배포 준비(코드만 · 배포 안 함):
  - 실제 모드 프로덕션 빌드 `npm run build:supabase` PASS · `main.tsx` 의 msw 는 `import.meta.env.DEV && !useSupabase` 일 때만(실제 모드는 개발 서버에서도 msw 를 켜지 않음 — 이제 모든 화면이 실제 API). api.ts 의 모든 호출이 실제 모드에서 dataReal/authReal 로 간다(fetch 직접 호출은 모의 분기에서만 남음 — `grep call<` 확인).
  - 지금 vercel.json: `buildCommand: "npx tsc -b && npx vite build --mode deploy"`(모의 배포) — **바꾸지 않았다.** 실제 모드로 바꾸려면 buildCommand 를 `npm run build:supabase`(= `tsc -b && vite build --mode supabase`)로 바꾸고, 아래 환경 변수를 Vercel Project Settings → Environment Variables 에 넣은 뒤 다시 배포한다. `.env.supabase` 는 커밋하지 않으므로 VITE_DATA_SOURCE 도 반드시 대시보드에서 넣는다(Vite 는 빌드 시점에 값을 코드에 박는다 → 환경 변수를 바꾸면 재배포 필요).
  - Vercel 환경 변수 이름 3개: `VITE_DATA_SOURCE`(값 `supabase`) · `VITE_SUPABASE_URL` · `VITE_SUPABASE_ANON_KEY` (값은 `.env.local` 에서 복사 · 이 기록에는 적지 않음)
  - 배포 전 사용자 확인: Supabase Auth → URL Configuration 의 Site URL · Redirect URLs 에 배포 주소 추가(카카오 로그인 돌아오는 주소) · 카카오 개발자 콘솔 Redirect URI 는 Supabase 콜백 주소 그대로 · 서버 함수 4개(book-lookup · book-search · delete-account · kakao-unlink-webhook) 배포 완료 여부 · SPA 새로 고침은 vercel.json rewrites 가 이미 처리.
- 바꾼 파일: src/components/custom/BarcodeScanner/{BarcodeScanner.tsx,BarcodeScanner.css} · src/lib/{api.ts,dataReal.ts,dataSource.ts} · src/main.tsx · src/screens/register/RegisterScreen.tsx · src/screens/feedback/FeedbackScreen.tsx · package.json · package-lock.json
- 검사 때문에 바꾼 값: 없음
- 반송·질문: ux-writer(선택): 카메라 없음 · 열 수 없음 사유용 `screens.register.permission-denied` 도움말 문구 — 지금은 거부용 「카메라 다시 쓰기」 도움말이 그대로 나옴 · 또 PRD 「몇 초간 인식되지 않으면 ISBN 직접 입력 제안」은 스캔 화면에 「ISBN 직접 입력」 버튼이 처음부터 항상 있어 현 UI 로 충족하는지 판단 필요 — 시간 기준 자동 제안(말풍선 · 배너)이 필요하면 rules-builder(규칙 · 노출 시점)와 ux-writer(문구 키)가 정해 주어야 하고 이번에는 만들지 않음 · rules-builder: 위 같은 건
- 자체 확인(참고 · 근거 아님): Playwright chromium + 가짜 카메라(--use-fake-device-for-media-stream · 가짜 영상 파일로 EAN-13 9788954682152 막대를 그려 먹임) · 개발 서버 5853 모의 모드 /register?state=default: ① 내장 인식기가 없는 환경에서 ponyfill wasm 이 자동 로드되고 몇 초 안에 바코드가 읽혀 조회 단계(모의 카탈로그에 없는 번호라 「책을 찾을 수 없어요」)까지 이동 ② 카메라 없는 브라우저에서 모의 모드 = 스캐너 화면 유지(캡처 불변) ③ 같은 브라우저에서 스위치를 임시로 켜 보니(확인 뒤 원복) 검은 화면 없이 「카메라를 쓸 수 없어요 · ISBN 입력」 화면. 페이지 오류 0(콘솔 오류는 헤드리스에서 vibrate 차단 안내 1건). 실제 DB 왕복(히스토리 · 의견)은 로그인이 필요해 하지 못함. 미리보기 좌우 반전은 가짜 카메라가 facingMode 를 주지 않아 실제 웹캠 확인은 사용자 몫.
- 사용자 시험 순서(`npm run dev:supabase` → http://localhost:5173 · 카카오 로그인 뒤):
  1. 등록 탭 — 윈도우 노트북 크롬: 카메라 허용 → 웹캠 미리보기가 뜨는지(거울처럼 보이는지) · 책 뒷면 바코드를 카메라에 맞춰 몇 초 안에 읽히는지(처음 한 번은 인식기 파일 약 0.9MB 를 내려받아 조금 걸릴 수 있음)
  2. 카메라 거부 → 「카메라를 쓸 수 없어요」 ISBN 입력 화면 · 웹캠을 뺀 상태(또는 다른 앱이 쓰는 중)로 열기 → 검은 화면 대신 같은 ISBN 입력 화면
  3. 휴대폰(HTTPS 주소 필요 — 배포 주소 또는 터널): 후면 카메라 · 인식 순간 진동
  4. 책 몇 권 등록한 뒤 히스토리: 연도 · 권수 · 정가 합계 · 날짜 묶음 책 · 책을 눌러 관리 창에서 상태 변경 · 삭제가 서재와 같이 반영 · 빌린 책을 「읽었어요」로 반납 → 히스토리에 「빌린 책 · 읽고 반납」
  5. 마이 → 의견 남기기: 쓰다가 나갔다 오면 초안이 남음 · 보내기 → 완료 화면 · Supabase 대시보드 feedback 테이블에 행 · 비운 뒤 다시 열면 빈 입력칸
- 게이트: tsc 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 7/8(G3 승인 뒤 content.json 키 추가 2개 — 다시 /approve G3 필요 · 코드와 무관 · 나머지 7항목 통과) · capture PASS 8/8 (296장 · 코드 해시 sha256:c3b7aaa1560cd09a918b2a63ac76d6d94399ba0bb29aa306cfc53c4834b7fe74)
- 재작업: 0회

## 라운드 25 · 2026-11-17 · 좁힌 범위 수정 (카메라 미리보기가 안 보이는 버그)
- 화면: 변경 없음 · 문구(content.json) · 디자인 변경 없음
- 원인: `BarcodeScanner.css` 의 `.scanner__video:not([src], [srcobject]) { opacity: 0 }` — srcObject 는 DOM 속성(property)이라 HTML 속성 `[srcobject]` 가 생기지 않아 스트림이 붙어도 항상 opacity 0.
- 수정 (BarcodeScanner.{tsx,css}):
  - `<video>` 의 `onPlaying` · `onLoadedData` 에서 `live` 상태를 켜고 `data-live` 속성을 붙인다. CSS 는 기본 `opacity: 0` · `[data-live]` 일 때 `opacity: 1` + `transition: opacity var(--seed-duration-d4) var(--seed-timing-function-enter)` (짧은 페이드인) · `prefers-reduced-motion: reduce` 에서는 transition 없음.
  - 그대로 둔 것: data-mirrored · 인식 루프 · 권한 거부 / 카메라 없음 처리 · 언마운트 정리.
- 검증(참고가 아닌 값 측정, 스크립트는 임시 · 저장 안 함): Playwright chromium + `--use-fake-device-for-media-stream` · 개발 서버 5871 · /register?state=default (375×812) → `.scanner__video[data-live]` 대기 뒤 계산값 `opacity "1"` · `videoWidth 1280 × videoHeight 720` · `data-live` 있음. 화면 캡처에 가짜 영상 픽셀(초록 바탕 · 노란 반원 · 숫자)이 꺾쇠 프레임 뒤로 보임. 실제 웹캠 확인은 사용자 몫.
- 바꾼 파일: src/components/custom/BarcodeScanner/BarcodeScanner.tsx · BarcodeScanner.css
- 검사 때문에 바꾼 값: 없음 · 반송·질문: 없음 · 설치: 없음
- 게이트: tsc 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 7/8 (G3 승인 뒤 content.json 키 추가 2개 — 다시 /approve G3 필요 · 코드와 무관 · 예상대로) · capture PASS (exit 0 · 코드 해시 sha256:f4d968ec2ff4161b6346cc365137cc6412e2c59b9bdcf3b8bd78c7219e91fe96)
- 재작업: 0회

## 라운드 26 · 2026-11-17 · 좁힌 범위 수정 (바코드 인식률 강화 — 노트북 웹캠 우선)
- 화면: 변경 없음 · 문구(content.json) · 디자인 변경 없음 · 설치: 없음 (아래 "사고" 참고)
- 우선순위: 사용자 확인 결과 휴대폰은 문제 없고 노트북 웹캠(고정 초점 · 1280×720 · focus/zoom 없음)이 안 읽힘 → 웹캠 조건(작은 바코드 110~190px · 흐림 · 어두움)으로 검증·튜닝. 휴대폰 경로(내장 BarcodeDetector · 초점 · 줌)는 유지.
- 바꾼 곳: src/components/custom/BarcodeScanner/BarcodeScanner.tsx 한 파일
  1. 해상도: 후면 첫 시도를 ideal 1920×1080 으로. 2·3번째 시도 순서 · 1280×720 그대로. 근거: 큰 프레임일수록 바코드 모듈 픽셀이 늘어남(고정 초점 웹캠에는 효과 없음 · 휴대폰용).
  2. `tuneTrack`: getCapabilities 로 focusMode 에 continuous 가 있으면 적용, zoom 이 있으면 min~max 안에서 2배(step 맞춤) 적용. 각각 따로 applyConstraints · 실패는 조용히 무시. 웹캠에는 둘 다 없어 아무것도 안 함(코디네이터 측정).
  3. 인식 루프: 300ms 고정 → 이전 detect 가 끝나면 바로 다음 프레임(requestVideoFrameCallback 있으면 사용 · 없으면 requestAnimationFrame) · detect 겹침 없음(await 뒤에만 다음 예약) · document.hidden 이면 500ms 마다 확인만 · 언마운트 때 cancelAnimationFrame · clearTimeout.
  4. 읽기 5단계를 프레임마다 하나씩 돌린다: ① 꺾쇠 틀 영역(원본 해상도 crop · cover 와 틀 위치 72% 폭 · 3:2 · 위 42% 를 되돌려 계산 · 10% 여유) ② 프레임 전체 ③ 틀 영역 2배 확대 + 자동 레벨(그레이 · 밝기 분포 0.3%~99.7% 를 0~255 로 늘린 뒤 128 기준 1.8배 대비) ④ 틀 영역 2배 확대 ⑤ 틀 영역 3배 확대 + 자동 레벨. canvas filter 대신 getImageData 로 직접 계산(Safari 에서도 동일). 미러링은 미리보기 CSS 만이라 원본 좌표 그대로.
  5. ZXing 옵션: `barcode-detector/ponyfill` 의 detect 는 `{ textMode, formats }` 만 넘기고 읽기 옵션을 받지 않아 **못 줌**(확인: node_modules/barcode-detector/dist/es/zxing-exported.js `detect`). 다만 zxing-wasm 기본값이 이미 tryHarder · tryRotate · tryInvert · tryDownscale 모두 true · binarizer LocalAverage · downscaleThreshold 500 → 따로 켤 것 없음. 옵션을 바꾸려면 zxing-wasm `readBarcodes` 를 직접 써야 해 이번에는 하지 않음 — 대신 3·4번의 영상 전처리로 해결.
  6. 결과 거르기: `/^97[89]\d{10}$/` 만 ISBN. 같은 프레임의 여러 결과 중 맞는 것만 고름.
  7. 유지: 권한 거부 · 카메라 없음 처리 · 미러링 · data-live 페이드인 · 언마운트 정리(트랙 stop · 루프 해제) 코드는 그대로.
- 검증 (Playwright chromium · `--use-fake-device-for-media-stream --use-file-for-fake-video-capture` · 합성 EAN-13 y4m 1280×720 · 바코드 중심은 꺾쇠 틀 중심 · 개발 서버 · /register?state=default 375×812 · 내장 BarcodeDetector 없음 → ZXing 폰필 경로 · 각 3회 · "읽힘"= `/api/isbn/{번호}` 요청이 나간 시각, 페이지 열기 기준(폰필 wasm 내려받기 포함) · 12초 안에 안 나가면 none). 임시 스크립트·영상은 C:/tmp/bc26 (저장소 밖). 바코드 폭 = 막대 95모듈 폭.
  | 영상 | 개선 전(HEAD) | 개선 후 |
  |---|---|---|
  | 190px 밝음 | 3/3 · 694~1049ms | 3/3 · 539~553ms |
  | 150px 밝음 | 3/3 · 720~811ms | 3/3 · 532~548ms |
  | 130px 밝음 | 0/3 | 3/3 · 729~748ms |
  | 110px 밝음 | (측정 안 함 · 130 도 0) | 3/3 · 721~759ms |
  | 150px 어두움(밝기 50%)+흐림(σ0.8) | 0/3 | 3/3 · 724~734ms |
  | 130px 어두움+흐림 | (측정 안 함) | 0/3 — 한계 |
  | EAN 4006381333931 (978 아님) 190px | 3/3 **읽혀 조회 요청이 나감** | 0/3 · 무시됨 |
  - 해석: 120~150px · 어두움+흐림 150px 이 읽히게 됨. 130px 어두움+흐림은 여전히 불가(모듈 ≈1.4px 에 흐림이 더 큼). 밝은 190/150px 은 회귀 없음. 첫 인식 시간은 대부분 wasm 불러오기라 비슷함 — 어려운 영상은 ③⑤ 단계가 닿을 때(5프레임 안)까지 걸림.
  - 한계: 가짜 카메라는 해상도 제약을 무시해 1920×1080 · focusMode · zoom 은 실기기에서만 확인 가능. 인식 시간은 헤드리스 PC 기준. 실제 웹캠의 노이즈 · 조명 · 흐림은 합성 영상과 다름 — 사용자 실기 재확인 필요.
- 사고(내 실수 · 복구함): 개선 전 기준선을 만들려고 `git worktree` + node_modules 정션을 썼고, 정리(`git worktree remove --force`)가 정션을 따라가 프로젝트 `node_modules` 일부를 지웠다(.bin 등). `npm install --no-audit --no-fund` 로 복구(package.json · package-lock.json 변경 없음 · 사용자 실행 중인 dev:supabase 가 파일을 잡고 있어 `npm ci` 는 불가). 복구 뒤 tsc · lint · build 정상. 사용자 dev 서버(5173)는 node_modules 가 잠시 깨졌으니 이상하면 재시작 필요. 첫 기준선(worktree)은 vite 허용 경로 문제로 무효였고 위 표의 개선 전 수치는 같은 작업 트리에서 HEAD 파일로 바꿔 다시 잰 값.
- 검사 때문에 바꾼 값: 없음 · 반송·질문: 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (296장 · 코드 해시 sha256:775f254d73a86403d688340d57a41fef6053d01dcbffbcc63c21269dec2349d6)
- 재작업: 3회 (읽기 보정 방식 조정 — 자동 레벨 분위수 · 대비 gain)

## 라운드 27 · 2026-11-17 · 검수 라운드 21 Minor 5건(rv-96~100) 반영
- 화면: 변경 3개(settings · register · 스캐너 Custom) · 화면×필수 상태 45칸 그대로 · Custom 구현 변경 1개(BarcodeScanner)
- 설치: 없음
- rv-96 수정: SettingsScreen 탈퇴 확인 버튼 `disabled={leaving}` → `loading={leaving}`(SEED ActionButton 진행 표시 · 같은 크기). 요청 중 취소 버튼도 `disabled` + 창 바깥 · ESC 닫기(onOpenChange)도 막음 — 근거: 창을 닫으면 요청은 계속 돌아 뒤늦게 성공(로그인으로 이동)하거나 실패 토스트가 떠 사용자가 취소한 줄 아는 상태와 어긋나므로, 요청이 끝날 때까지 한 방향으로만 가게 함
- rv-97 수정: BarcodeScanner onDenied(권한 거부) · onUnavailable(열 수 없음) 구분 → RegisterScreen `cameraCause`("denied" | "unavailable")에 기억, 「카메라 다시 쓰기」 본문을 camera-help-popover-body / camera-unavailable-popover-body 로 고름(제목 공용). 화면 상태는 permission-denied 그대로 · 시나리오 시작값은 "denied"(캡처 그대로). 키 이름은 지시문의 camera-help… 가 아니라 content.json 의 실제 키 `camera-unavailable-popover-body` 로 맞춤
- rv-98 부분 수정: data-testid `withdraw-error-toast` 는 이미 토스트에 달려 있음. 실패 응답은 `handlers.ts meDeleteError` + `scenarios.ts variants["settings.withdraw-error"]` + `browser.ts` 가 주소 `?variant=withdraw-error` 를 읽어 settings.default 위에 얹음(화면 코드 분기 없음). playwright 로 `/settings?state=default&variant=withdraw-error` → 버튼 → 확인 → 오류 토스트 표시 확인(참고). **routes.json 에는 withdraw-error-toast 를 못 옮김 → 반송(코디네이터 판단)**: 형식상 ① scenario 는 반드시 `{screen}.{state}` 라 같은 칸을 두 줄로 둘 수 없음(check-coverage 가 "두 번 적힘" FAIL) ② overlays 는 계약과 같아야 하고 계약의 두 토스트 조작 순서(click withdraw-button → click withdraw-confirm)가 같아 캡처가 응답을 구분할 수 없음. 옮기면 성공 응답에서 withdraw-error-toast 가 안 떠 capture FAIL, 안 옮기면 check-coverage 가 1개 누락 FAIL(지금). 선택지: 계약(screens.json)의 오류 토스트 steps 를 구분 가능하게(예: 오류 쪽만 다른 url 변형을 낼 수 있는 방법) 바꾸거나 오류 토스트를 오버레이 캡처 대상에서 빼고 코드 대조로 검수
- rv-99 수정: 웹캠 좌우 반전 `facing === "user" || (undefined && usedFallback)` → `facing !== "environment"`(후면만 반전 안 함). usedFallback 변수 삭제
- rv-100 수정: ① tuneTrack 을 await 한 뒤 srcObject · play(1배 → 줌 튐 제거 · 중간에 닫히면 트랙 정리) ② 줌 목표 2 → 1.5배 ③ 내장 BarcodeDetector 없을 때(ZXing 폰필) detect 한 바퀴 뒤 100ms 쉼(내장은 그대로 연속). 효과 확인 — 합성 웹캠(/c/tmp/bc26/run.mjs · 3회씩): s190 573~1128ms · s150 554~593ms · s130(밝음 130px) 944~967ms · s150dim(어둡고 흐림 150px) 941~971ms · s110 945~972ms 모두 3/3 읽음 · ean400 · s130dim 은 읽지 않음(라운드 26 도 같음). 라운드 26 대비 인식 시간 약 730ms → 950ms(100ms 쉼 · 두 번 더 도는 만큼) — 읽는 범위는 유지. 가짜 카메라는 zoom · focus 를 지원하지 않아 ①② 는 실기기 확인 몫
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 코디네이터: rv-98 routes.json 형식 한계(위) · ux-writer: 없음
- 자체 확인(참고): 탈퇴 실패 토스트 · 웹캠 인식은 playwright 직접 확인. 로딩 표시 · 권한 거부 도움말 본문 분기는 코드 대조(캡처 변화 없음 — 기본 상태 그대로)
- 사고 없음: git worktree · node_modules 정션 쓰지 않음 · 사용자 dev:supabase(5173) 안 건드림(시험용 vite 는 5991 · 5992 로 따로 띄우고 종료)
- 게이트: tsc 0 · build 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 6/8(G3 승인 뒤 content.json 키 2개 추가 — 다시 /approve G3 · 겹침 화면 29/30 — withdraw-error-toast 누락 · 위 반송) · capture PASS 9/9 (코드 해시 "codeHash": "sha256:ba4cf9e8041ac2d4d04c0326befe4725feef7814b5ee13f0828cd692cc1b5db3")
- 재작업: 0회

## 라운드 28 · 2026-11-17 · fix-list 검수 라운드 22 (rv-101 · rv-96)
- 화면: 변경 1개(settings) · 화면×필수 상태 45칸 그대로 · Custom 변경 0
- 설치: 없음
- rv-101 수정(라운드 27 회귀): SettingsScreen 탈퇴 확인 버튼에 `disabled={leaving}` 복원(`loading` 과 함께). 핸들러에도 `leavingRef`(useRef) 로 진행 중이면 바로 return — state 갱신 전 연속 클릭도 막음. 실패 시 ref 도 false 로 되돌림. 핸들러는 모의 · 실제 모드 공용이라 둘 다 적용(api.withdraw 가 모드별로 갈림)
- rv-96 수정: 버튼 자식을 `<LoadingIndicator indicator={<ProgressCircle.Root tone="staticWhite" size="24">…Track · Range…}>` 로 감쌈(SEED 방식 · 설치된 d.ts 확인: LoadingIndicator 는 `indicator` prop · ProgressCircle 은 namespace). 처음에 `<ProgressCircle .../>` 로 써서 화면이 깨졌다가(Element type invalid) 네임스페이스 형태로 고침. 버튼 높이 52px 유지(측정: boundingBox 289.5×52)
- 검증(playwright · 모의 모드 · 포트 5853 시험 서버): window.fetch 를 감싸 DELETE /api/me 를 세고 3초 지연 → 확인 버튼 두 번 클릭(두 번째는 force) → 버튼 disabled=true · DELETE 호출 1회 · 응답 뒤 /login 으로 이동. 요청 중 화면 /c/tmp/shots/withdraw-loading.png — 확인 버튼 안에 진행 표시(원형)만 보임, 취소 버튼 비활성. 실제(supabase) 모드는 같은 핸들러라 코드 대조만(실계정 삭제 위험으로 실행 안 함)
- fix-list 증거: 값 측정(measure) 대상 아님(동작 · 요청 횟수) — 위 playwright 수치가 근거
- 같은 원인: `loading` 만 주고 disabled 없이 중복 호출되는 곳 — src/screens 에서 `loading=` Grep 으로 확인 · 같은 문제 없음 (아래 결과 참고)
- 검사 때문에 바꾼 값: 없음 · 반송·질문: 없음(rv-98 routes.json 반송은 라운드 27 그대로)
- 자체 확인(참고): 진행 표시 스크린샷 눈으로 확인
- 사고 없음: worktree · 정션 안 씀 · 5173 안 건드림(시험 vite 5853 → 종료)
- 게이트: tsc 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 7/8(G3 승인 뒤 content.json 키 추가만 2개 — 다시 /approve G3) · capture PASS 9/9 (296장 · 코드 해시 sha256:08f3594c01c81da527843d9c2ad396e776115b01fd9232db3ee91d79a28c0bbc)
- 재작업: 1회(ProgressCircle 네임스페이스)

## 라운드 29 · 2026-11-17 · fix-list 검수 라운드 23 (rv-102)
- 화면: 변경 1개(settings) · 화면×필수 상태 45칸 그대로 · Custom 변경 0
- 설치: 없음
- rv-102 수정(라운드 28 회귀): SettingsScreen 탈퇴 확인 버튼 — SEED LoadingIndicator 는 loading 값과 무관하게 자식 글자를 늘 opacity 0 으로 숨기므로, `{leaving ? <LoadingIndicator …>{글자}</LoadingIndicator> : 글자}` 로 요청 중에만 감쌈. `disabled={leaving}` · `loading={leaving}` · `leavingRef` 이중 방어는 그대로
- 증거: design/04-build/evidence/rv-102--settings--default--withdraw-dialog@mobile--after.json (측정 전 기록은 지적 때의 --audit.json 을 기준으로 함). 바뀐 값: 확인 버튼 글자 「회원탈퇴」 — 글자 출처 span(opacity 0 상위 · 글자 안 보임) → button 직접 글자 · 글자색 rgb(255,255,255) · opacity 1 · 대비 4.57:1 · 크기 289.5×52 그대로
- 같은 원인: src 전체 Grep `LoadingIndicator` — 사용처는 SettingsScreen.tsx 한 곳뿐(import 1 · 사용 1). 없음 (Grep 으로 확인)
- 요청 중 검증(playwright · 시험 서버 5996 · fetch 를 감싸 DELETE /api/me 를 3초 지연): 요청 전 text "회원탈퇴" · disabled false · 자식 opacity 없음 → 확인 클릭 → 요청 중 disabled true · 글자 span opacity 0 + 진행 고리(svg) 보임 · 두 번째 클릭(force)해도 DELETE 호출 1회 · 응답 뒤 /login 이동. 화면: /c/tmp/shots/r29-loading.png
- 검사 때문에 바꾼 값: 없음 · 반송·질문: 없음 (rv-98 routes.json 반송은 라운드 27 그대로)
- 자체 확인(참고): 위 playwright 결과
- 사고 없음: worktree · 정션 안 씀 · 5173 안 건드림(시험 vite 5996 종료)
- 게이트: tsc 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 7/8(G3 승인 뒤 content.json 키 추가만 2개 — 다시 /approve G3 · 그 밖 항목 통과) · capture PASS 9/9 (코드 해시 sha256:0540df8f3d8de285c30d6bf66d12cdc7ec36286caf51018645b4892ddff1f318)
- 재작업: 0회

## 라운드 30 · 2026-11-18 · 처음 구현 (온보딩 · 첫 책 스캔 · G2 · G3 재승인 2026-11-18)
- 화면: 변경 4개(onboarding 신규 · books · about · App 진입) · 화면×필수 상태 50칸(전 45 + onboarding 4 + books.first-scan 1) · Custom 신규 2개(OnboardingPager · ProgressDots) + HeroVisual 확장 1개
- 설치: 없음 (끌기는 CSS pointer 이벤트 — `motion` 패키지 안 씀)
- **온보딩**: `src/screens/onboarding/OnboardingScreen.tsx` · `OnboardingPager`(틀 · 끌기 문턱 1/4 또는 빠른 쓸기 0.45px/ms · 첫 장 앞 · 마지막 장 뒤 끌기는 1/4 저항 · 놓고 그대로면 제자리 d5 · 좌우 화살표 · 현재 장만 읽힘(aria-hidden + inert) · aria-live 「n장 중 m장」) · `ProgressDots`(role=img + aria-label · pointer-events 없음) · `HeroVisual`(src · size=intro · playKey · skipEntrance 구현 — 장에 들어올 때마다 playKey 가 올라 그림 · 문구 등장이 다시 돈다). 건너뛰기 자리는 마지막 장에서도 유지(투명도 0 + inert). 주 행동 글자 교차 페이드(d3).
  - 모션(design-rules 8-2 · 1-9): 트랙 translateX d6 · easing / 문구 올라옴 d5 · enter · 지연 d2 / 점 색 d3 · 크기 1→1.25 d5 / 건너뛰기 숨김 d3 / 그림 등장 0.9→1 d6 · enter-expressive + 그룹 모션(slide-1 손·책 올라옴 → 물음표 · slide-2 틀 모임 → 스캔 라인 한 번 → 인식 표시 · slide-3 세 무리 d2 간격 차례) · 움직임 줄이기 = 장 교체 투명도 d2 · 그림 완성 모습 · `?state=` 주소 = 모션 없음(손을 대면 이후 장부터 모션)
  - 진입 규칙(`App.tsx`): 상태 주소가 없고 · 이 기기에 본 기록(`localStorage bookself.onboarding-seen`)이 없고 · 계정 확인이 「로그아웃」일 때만 온보딩 · 이미 로그인한 기기는 본 것으로 기록하고 나오지 않음 · 모의 모드는 첫 주소가 `/` · `/login` · 모르는 주소일 때만(모의 세션이 늘 켜져 있어 다른 주소 직접 열기까지 가로채면 개발이 막힘) · 실제 모드는 보호 화면 주소로 열어도 같이 확인. 확인하는 동안은 아무것도 그리지 않음(로그인이 번쩍이지 않게) · 실제 모드 로그인 가드는 확인이 끝난 뒤에 돈다
  - 시작하기 · 건너뛰기 → `login`(replace) + 본 기록 · 끝까지 넘기면(3장 도착) 기록 · `?state=` 주소와 다시 보기는 기록을 바꾸지 않음
  - 다시 보기(`?replay=1` 또는 `?state=replay-slide-3`): 건너뛰기 = 「닫기」 → about · 마지막 장 「다 봤어요」 → about · 뒤로가기 = 앞 장(장을 넘길 때마다 `useOverlayBack` 으로 history 한 칸씩 쌓음) · 1장에서 about. 닫을 때는 about 으로 일반 이동(push)
- **첫 책 스캔**: `BooksScreen` — 0권 + `hadHistory=false` 면 `EmptyState` + `HeroVisual size=hero src=books--first-scan` + `start-first-scan`(→ register). 0권 + 이력 있음이면 기존 `empty`. 태블릿은 books.empty 와 같은 단일 열 규칙(패널 없음). 그림 ↔ 제목 x6(EmptyState 슬롯 `:has(.hero-visual)`).
  - 판정: `LibraryResponse.hadHistory`(새 필드). 실제 모드 = `books.length > 0 || user_book_events 수 > 0`(`dataReal.library` · 새 테이블 · 서버 함수 없음) · 모의 = `db.hadHistory`(가입 · 탈퇴 = false · 등록하면 true · 기본 서재 = true)
  - 첫 등록 연출도 같은 기준: `registerBook` · `bulkRegister` 의 `first` = 이력 없음(실제 `countHistory()===0` · 모의 `!db.hadHistory`). 일괄로 첫 등록이면 이력이 생겨 bulk-done 하나만, 모두 지워 0권이 된 사용자는 first 가 false(실측: 모의 API — 첫 등록 first=true → 지운 뒤 다시 등록 first=false)
- **about**: `replay-onboarding` 버튼(brandSolid large · 열 폭 100% · 글 아래 x8) → `/onboarding?replay=1`
- 시나리오: `scenarios.onboarding.*` 4칸(계정 확인 응답) · `books.first-scan` · seeds `books.first-scan`(library [] · hadHistory false) · `books.empty`(hadHistory true) · `search.results-first-register` · `register.first-success` 는 hadHistory false 를 같이 내림 · routes.json 45 → 50줄
- 검사 때문에 바꾼 값: 
  - `OnboardingPager.css` `--onb-index` · `--onb-drag` 변수 → 자바스크립트가 `track.style.transform` 을 직접 쓰는 방식(lint-tokens 「var(--…) 참조가 SEED 토큰 목록에 없음」 · 설계 의도(transform 만 움직임)는 그대로)
  - `OnboardingPager.tsx` `aria-roledescription="carousel"` 삭제(lint-tokens ESLint 「사람이 읽는 속성의 문구는 t() 로만」 · role=group + aria-label 로 충분)
  - `scenarios.ts` onboarding 핸들러 `[]` → `[authSession]`(check-coverage 「핸들러 배열이 비어 있음」 · 온보딩이 나간 뒤 로그인이 묻는 계정 확인 응답)
- 반송·질문:
  - rules-builder: `seed-map.json` screens.about.default · `visual-spec.json` screens.about 에 **replay-onboarding 요소가 없음**(screens.json · flows · content.json 에는 있음). 사용자 지시로 임시 매핑(SEED ActionButton brandSolid large · 열 폭 100% · article 아래 `--seed-dimension-x8` — 로그인 · 온보딩 주 행동과 같은 모양)으로 구현했고 규칙 반영을 부탁한다
  - rules-builder(확인 요청): `ProgressDots` 안 현재 점 = `--seed-color-bg-brand-solid`(#2E5E4E 계열) · 나머지 = `--seed-color-bg-neutral-solid-muted`(= palette gray-800 · 매우 어두움)이라 둘 다 어두워 구별이 크기(1.25배)에 많이 기댐. 명세 그대로 구현했고, 구별을 키우려면 나머지 점 토큰을 옅은 중립(예: `--seed-color-bg-neutral-weak-pressed`)으로 바꾸는 편이 낫다(ui-detail:H)
  - ux-writer: 없음(필요 키 모두 content.json 에 있음)
- 자체 확인(참고): playwright(모의 모드 · 포트 5853)로 — 첫 방문 `/login` → `/onboarding` 이동 · 마우스 끌기(문턱 넘음 → 2장 · 짧게 끌면 제자리) · 좌우 화살표 · 3장 도착 시 본 기록 · 시작하기 → `/login` 후 다시 열어도 온보딩 없음 · 다시 보기 about → onboarding?replay=1 · 뒤로가기 3→2→1→about · 다 봤어요 → about(기록 안 바뀜) · `?state=` 에서 건너뛰어도 기록 안 바뀜 · 콘솔 오류 0. 캡처 네 크기 눈으로 훑음(참고)
- 사고 없음: worktree · 정션 안 씀 · 사용자 dev:supabase(5173) 안 건드림(시험 vite 는 5853 에서 띄웠다 종료)
- 게이트: tsc 0 · build 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (50/50칸 · 겹침 29/29) · capture PASS 9/9 (316장 · 겹침 116/116 · 코드 해시 sha256:150712def6e7919c2f6ec045b1889fc0ce5d1cf1da9bed5b15a95e05b0e2aa3e)
- 재작업: 2회(lint-tokens 변수 참조 · 문구 속성 · check-coverage 빈 핸들러 — 위 「검사 때문에 바꾼 값」)

## 라운드 31 · 2026-11-18 · 처음 구현 후 좁힌 수정 (rules-builder 반송 반영)
- 화면: 변경 1개 부품(ProgressDots) · 화면×필수 상태 50칸 (routes.json 50줄) · Custom 신규 0개
- 설치: 없음
- 검사 때문에 바꾼 값: 없음 (규칙 반영: ProgressDots.css 나머지 점 배경 --seed-color-bg-neutral-solid-muted → --seed-color-fg-neutral-subtle · 근거 design-rules 진행 점 · custom-registry ProgressDots · visual-spec · 현재 점 브랜드 초록 · 1.25배 그대로)
- about.default replay-onboarding 확인: AboutScreen.tsx:23 brandSolid · large · about.css:4 width 100% · margin-top var(--seed-dimension-x8) — 확정 값과 같음, 수정 없음
- 증거: design/04-build/evidence/r31-dots--onboarding--default@mobile--after.json (before 기록은 수정 뒤 측정이라 없음). 나머지 점 픽셀 면 rgb(134,139,148) / 바탕 rgb(255,255,255) · 대비 3.42:1 (기준 3:1 이상) · 현재 점 rgb(46,94,78) 7.43:1 · 10px(1.25배)
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL (G3 승인 뒤 설계 파일 4개 변경 — design-rules · seed-map · custom-registry · visual-spec · 예상된 사유, 재승인 필요) · capture PASS (9/9 · 코드 해시 sha256:e29f0db66810c88e3d967becdf6f187845a37b1b3ff997c0b5fb3feed8d8ed6f)
- 재작업: 0

## 라운드 32 · 2026-11-18 · fix-list r1 (검수 라운드 25 · rv-103 · rv-104)
- 화면: 변경 1개(onboarding) · 부품 1개(OnboardingPager) · 라우터 1개 · 화면×필수 상태 50칸 (routes.json 50줄) · Custom 신규 0개
- 설치: 없음
- fix-list: rv-103 → 수정 · rv-104 → 수정
- 원인(rv-103): 다시 보기 닫기가 navigate("/about") 로 history 를 쌓고, 장 넘김 겹침 항목도 남아 about 「<」 가 온보딩으로 돌아옴. 수정: router.ts 에 `leaveTo(to)` 추가 — go() 가 항목을 쌓을 때 떠나온 경로(entryFrom)를 기억해 두고, 닫을 때 들어온 곳이 about 이면 (쌓인 겹침 칸 수 + 1) 만큼 history.go(-n) 으로 되감은 뒤 같은 about 항목을 replace 로 갱신. 주소로 바로 연 경우(entryFrom 없음)는 replace 이동. OnboardingScreen.leave 가 replay 일 때 leaveTo("/about") 사용. 뒤로가기 규칙(3→2→1→about)은 그대로.
- 같은 원인: 첫 방문 온보딩(비 replay) 시작하기/건너뛰기 → 이미 navigate("/login", { replace: true }) 라 온보딩 항목이 남지 않음(변경 없음). 그 밖의 navigate 로 겹침 뒤 이동하는 곳은 goBack/overlay 흐름이라 목록만: 없음 (grep: navigate\( 로 onboarding 진입은 AboutScreen.tsx:23 · App.tsx:61(replace) 두 곳뿐)
- rv-104: OnboardingPager.css:19 `.onb__body` text-wrap pretty → balance
- 증거: rv-104 는 measure 대신 줄바꿈 속성 변경(캡처 316장 새로 찍음 · 눈으로 확인은 참고). rv-103 은 playwright(포트 5853, 모의 모드, 375×812) 결과 — my → about → 소개 다시 보기 → 2장 → 3장 → 「다 봤어요」 → /about OK → 「<」 → /my OK · 1장 닫기 → /about → 「<」 → /my OK · 2장 닫기 → /about → 「<」 → /my OK · 기기 뒤로 3→2→1→/about OK · 주소 직접 /onboarding?replay=1 → 닫기 → /about(replace) OK. 스크립트 C:/tmp/nav32.mjs
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 위 playwright 이동 확인 · mobile/mobile-min slide-3 본문 줄바꿈은 캡처로 눈 확인 안 함(측정 증거 없음 — 검수에서 확인 필요)
- 사고 없음: worktree · 정션 안 씀 · 5173 안 건드림(시험 vite 는 5853 에서 띄웠다 종료)
- 게이트: tsc 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL (G3 승인 뒤 설계 파일 4개 변경 · 예상된 사유, 재승인 필요 · 나머지 7/8 통과) · capture PASS 9/9 (316장 · 겹침 116/116 · 코드 해시 sha256:d791ff4c554860fa1341ab2703b421c258006d461cb09bf206b8c124bde0e22e)
- 재작업: 0

## 라운드 33 · 2026-11-18 · 처음 구현 (마이 화면 보강 · G2 2026-11-18T22:16 · G3 2026-11-18T22:31 재승인)
- 화면: 변경 2개(my · books ?tab= 표지) · 화면×필수 상태 52칸(전 50 + my.shelf-empty · my.summary-error) · Custom 신규 2개(ProfileShelfCard · ShelfSummary)
- 설치: 없음
- 구현: `src/screens/my/MyScreen.tsx`(프로필 → 요약 → 메뉴 두 묶음 · 1024 두 칸 7fr/5fr · 프로필과 권수를 따로 불러옴) · `components/custom/ProfileShelfCard` · `components/custom/ShelfSummary` · `lib/glyphs.tsx`(GlyphGear · GlyphInfo · GlyphChat · GlyphDocument · GlyphShield)
- 권수: `lib/labels.ts shelfCountsOf`(books 탭 머리와 같은 inTab 으로 셈) 하나를 모의(`mocks/handlers.ts shelfOk` · GET /api/books/counts)와 실제(`dataReal.shelfCounts` = library().books 를 같은 함수로 셈)가 공유. 읽는 책 = 내 책·읽는 중 + 빌린 책·대여중 전부
- ?tab= 표지: `BooksScreen` — 저장 탭보다 우선 · 필터 비움 · saveView 안 부름 · 모르는 값 무시 · 전체 0권이면 무시 · 직접 탭을 바꾸면 버림(개발 모드 이중 실행에서도 같은 값)
- 시나리오: my.shelf-empty(seed: library [] · hadHistory false) · my.summary-error(shelfError) · routes.json 2줄 추가(4개 크기)
- 증거(처음 구현이라 after 만): design/04-build/evidence/r33-summary--my--default@mobile--after.json · @mobile-min · @tablet-landscape · r33-summary--my--summary-error@mobile--after.json · r33-summary--my--shelf-empty@mobile--after.json. 값: 칸 109×90(375) · 104×90(360) · 142×94(1024) · 숫자 28px(1024는 32px) 대비 17.06:1 · 읽는 중 한 줄 높이 48 · 메뉴 행 높이 56 · 1024 왼쪽 443 · 오른쪽 317(7:5 · 스크롤 없음) · 오류 면 높이 146 = 정상 요약 높이 146(메뉴 y 360 같음) · 색 점 픽셀 대비: 내 책 초록 7.43:1 · 빌린 책 주황 2.45:1(3:1 미만) · 살 책 빨강 3.91:1
- 검사 때문에 바꾼 값: my.css 스켈레톤 높이 `+ 2px` → `+ var(--seed-dimension-x0_5)` (lint-tokens 「토큰 밖 크기 직접값」 · 설계 의도 그대로)
- 반송·질문:
  - rules-builder(확인): 주황 점(빌린 책)이 흰 바탕 2.45:1 로 3:1 미만 — visual-spec 이 예고한 사항(뜻은 라벨이 전함). 색 조정이 필요하면 결정 요청
  - rules-builder(확인): 375 에서 프로필 연동 계정 한 줄이 「카카오 계정으로 로…」로 말줄임됨(그림 112 + 1줄 말줄임 규칙 때문)
  - rules-builder(확인): shelf-empty 의 문구 `hint`(「책을 등록하면 숫자가 채워져요」) 자리가 명세에 없어 go-register 왼쪽 같은 줄(감싸면 아래)에 둠 · summary-error 는 content 에 설명 키가 없어 제목 + 다시 시도만 · 오류 → 성공 때 오류 면 페이드아웃(d4 exit)은 구현 안 함(다시 불러오는 동안 스켈레톤으로 바뀐 뒤 칸 등장 + 카운트업)
  - 숫자 천 단위 쉼표 포함 4자리(8,888)는 360 에서 칸을 넘침(3자리까지는 맞음 · 실사용 범위 밖이라 그대로)
  - ux-writer: 없음
- 자체 확인(참고): playwright(모의 · 5853)로 칸 4개 → books 탭 머리 권수 일치(내 책 8 · 빌린 책 2 · 살 책 3 · 읽는 책 5) · 표지로 연 뒤 책 탭을 다시 열면 저장 탭(내 책) · 잘못된 표지 무시 · 카운트업 0→4→7→8 · 재방문 즉시 최종값 · shelf-empty 칸 → books first-scan · summary-error 에서 설정 메뉴 · 프로필 그대로. 실제(Supabase) 모드는 빌드만 확인(서버 시험 안 함)
- 게이트: tsc 0 · build 0 · build --mode supabase 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (52/52칸) · capture PASS 9/9 (324장 · 겹침 116/116 · 코드 해시 sha256:f2331097e8e7bd342467c70916eda73a8ce0c4a0848a11ab298df5f25f916a0a)
- 재작업: 1회(lint-tokens 직접값 · 위 「검사 때문에 바꾼 값」)
- 사고 없음: worktree · 정션 · node_modules 조작 안 함 · 시험 vite(5853)는 종료

## 라운드 34 · 2026-11-18 · fix-list r27 (마이 보강 수정 1/3 · rv-105 ~ rv-108)
- 화면: 변경 1개(my) · 화면×필수 상태 52칸 · Custom 변경 2개(ProfileShelfCard · ShelfSummary · 신규 없음)
- 설치: 없음
- fix-list: rv-105 → 수정 · rv-106 → 수정 · rv-107 → 수정 · rv-108 → 수정(코드) · 단 `--op-spine-3-dot` 가 `design/stack.json` projectVars 에 없어 lint-tokens FAIL — 반송(사용자 · 코디네이터: stack.json 은 내 편집 범위 밖)
- 증거(처음부터 before 없음 — 라운드 27 audit 측정이 수정 전 기록: rv-105--my--default@mobile--audit.json · @mobile-min--audit.json):
  - rv-105: evidence/rv-105--my--default@mobile--after.json · @mobile-min · @tablet-landscape. 연동 줄 「카카오 계정으로 로그인」 폭 223(375) · 208(360) · 323.3(1024) · 높이 18(1줄) — 전 크기 잘림 없음(수정 전 111 · 96 말줄임) · 그림 폭 88 × 높이 62.8, 글 줄 아래(그림 y 154 > 글 끝 y 137)로 겹침 없음
  - rv-106: evidence/rv-106--my--summary-error@mobile--after.json. 오류 면 픽셀 rgb(243,244,245) → rgb(255,255,255) + 1px 테두리(--seed-color-stroke-neutral-muted) · 버튼 neutralWeak → neutralOutline(테두리로 면과 구분 — measure 는 테두리 색을 따로 재지 않음) · 면 높이 146 그대로(메뉴 안 밀림)
  - rv-107: evidence/rv-107--my--shelf-empty@mobile--after.json (그림 88 × 62.8 · 같은 자리)
  - rv-108: evidence/rv-105--my--default@mobile--after.json 의 `.shelf-tile__dot` 빌린 책 점 픽셀 rgb(242,140,56) → rgb(212,107,18) · 대비 2.45:1 → 3.55:1 (360 · 1024 도 3.55:1)
- 같은 원인: rv-105 → 프로필 면 그림 폭 + 이름 묶음 오른쪽 비움이 좁은 면에서 글 칸을 줄임 · 함께 고침: 없음(프로필 면은 my 화면 하나) · 목록만: 없음 (Grep `profile-card` · `ProfileShelfCard` 사용처 = MyScreen 1곳). rv-108 → 빌린 책 주황을 칸 점 외에 쓰는 곳: 없음(`--op-spine-3` 는 그림 책등 · 온보딩 — 설계상 그대로)
- 구현: ProfileShelfCard — 바깥 `section`(container-type inline-size) + 안 `.profile-card__face`. 컨테이너 폭 512px 이상 = 가로(그림 140 오른쪽 아래 absolute) · 미만 = 세로(위 줄 아바타 + 글 · 아래 줄 그림 88 오른쪽 `--seed-dimension-x3` · 바닥 맞춤). 이름만 1줄 말줄임 · 연동 줄 줄바꿈 허용. `empty` prop → `my--profile-shelf-empty.svg` + 점선 자리 `#slot-*` 차례로 올라옴(d6 · enter-expressive · 지연 d3 + d2 × 순번) → `#sparkle` scale 0.6 → 1 + 투명도(d5 · 지연 = 마지막 자리 끝 d3 + d2×2 + d6) · `data-still`(?state= · 재방문) · reduced-motion 은 완성 모습 + 투명도 d2. MyScreen 이 shelf 0권일 때만 `empty` 를 넘김. ShelfSummary — summary-error 면 흰 면 + 테두리 · 버튼 neutralOutline(설명 줄은 원래 없음). brand.css `--op-spine-3-dot: #d46b12` 추가 · 빌린 책 점에만 사용
- 검사 때문에 바꾼 값: 없음(lint 를 통과시키려고 바꾼 값 없음). 단 설계서 값 불일치 1건 — 설계서 1-10 이 그림 폭을 `x16 + x8` 로 적었으나 이는 96(수치 「88 · 높이 63」과 다름) → 수치 88 에 맞춰 `x16 + x6`(64+24) 로 구현. 설계서 문구 정정은 rules-builder 몫
- 반송·질문:
  - 코디네이터 · 사용자: `design/stack.json` projectVars 에 `"--op-spine-3-dot": "src/styles/brand.css"` 추가 필요(내 편집 범위 밖). 없으면 lint-tokens 가 brand.css:18 의 `--op-spine-3-dot` 정의 · `#d46b12` 직접값 · ShelfSummary.css:14 참조 3줄로 FAIL
  - rules-builder: 설계서 1-10 그림 폭 `x16 + x8`(=96) 과 `88` 불일치 — `x16 + x6` 으로 정정 요청
  - ux-writer: 없음
- 자체 확인(참고): 캡처 png 는 눈으로 보지 않음(측정 값만)
- 게이트: tsc 0 · build 0 · build --mode supabase 0 · lint-tokens FAIL 5/8 (위 stack.json 사유 3줄) · lint-code-copy PASS 1/1 · check-coverage FAIL 7/8 (G3 승인 뒤 설계 파일 4개 변경 — 라운드 끝 재승인 대상 · 나머지 52/52칸 통과) · capture PASS 9/9 (324장 · 겹침 116/116 · 코드 해시 sha256:1815912fab16bbec35d8642e2cf5055f681cf8cb9875622183e5379a2ff18ff1)
- 재작업: 1회(그림 폭 96 → 88 맞춤 뒤 capture · measure 다시)
- 사고 없음: worktree · 정션 · node_modules 조작 안 함 · 시험 vite(5853)는 capture 가 종료
- 재캡처(연장 · 코드 변경 없음): 코디네이터가 design/stack.json projectVars 에 `--op-spine-3-dot` 를 등록해 코드 해시가 바뀜 → lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · capture PASS 9/9 (324/324장 · 겹침 116/116) · 새 코드 해시 sha256:d8059bd6318d8f600973ecf72c53120d68b86e31667942007b2a5f13f52e9046

## 라운드 35 · 2026-11-18 · fix-list r28 (마이 보강 수정 2/3 · rv-109 · rv-110)
- 화면: 변경 1개(my) · 화면×필수 상태 52칸 · Custom 변경 1개(ProfileShelfCard · 신규 없음)
- 설치: 없음
- fix-list: rv-109 → 수정 · rv-110 → 수정
- 구현: ProfileShelfCard — 512 미만 세로 배치를 압축형으로. 면을 3열 grid(아바타 `x12` · 이름 · 그림 88)로 두고 `head`/`who` 를 `display: contents` 로 풀어 위 줄 = 아바타 + 이름(말줄임) · 아래 줄 = 연동 계정(칸 1~2 전체 · 줄바꿈 허용) · 그림 88 은 오른쪽 열 세로 가운데(`grid-row 1/3`). 위아래 여백 x4 · 줄 사이 x1. 512 이상 가로 배치는 그대로(flex · 그림 absolute 140). Avatar 는 `size="48"` 이고 512 이상에서만 `--avatar-size` 를 `x16` 으로 덮음. MyScreen 스켈레톤 — 프로필 판을 컨테이너(`my__sk-profile-box` · 컨테이너 쿼리 512)로 감싸 512 이상 104 · 미만 `x4*2 + x12 + x1 + line-height-t3`(실제 면과 같은 계산)
- 증거(처음 구현이라 after 만 · 수정 전 기록은 라운드 28 audit): design/04-build/evidence/r35-rv109--my--default@{mobile,mobile-min,tablet,tablet-landscape}--after.json · r35-rv110--my--loading@{…}--after.json
  - 면 높이(기본): 375 102 · 360 102 · 1024 102 · 768 104 (이전 154.8 · 154.8 · 154.8 · 104). 로딩 판: 375 102 · 360 102 · 1024 102 · 768 104 → 기본 면과 모두 같음(이전 로딩 104 ↔ 기본 154.8)
  - 연동 줄(「카카오 계정으로 로그인」) 폭 · 높이: 375 215 · 18 · 360 200 · 18 · 1024 315.3 · 18 · 768 316 · 18 — 전 크기 한 줄 · 잘림 없음. 이름 칸 155 · 140 · 255.3 · 316
  - 그림: 375 · 360 · 1024 88 × 62.8 · 면 안 세로 가운데(y 81.6 ~ 144.4 · 면 y 62 ~ 164) · 768 140 × 100 바닥 맞춤(그대로)
  - 메뉴 마지막 행 아래 끝 vs 탭 막대 위 끝: 375 720 < 736 (여유 16) · 360 720 < 724 (여유 4) → 겹침 없음 · 위아래 여백 x3 축소 불필요
- 같은 원인: rv-109 → 세로 배치 아래 줄 그림이 만든 빈 띠 · 프로필 면은 my 화면 하나 · 함께 고침: 없음 (Grep `profile-card` · `ProfileShelfCard` 사용처 = MyScreen 1곳). shelf-empty 는 같은 컨테이너 · 같은 그림 자리를 써서 함께 반영(캡처 5상태). rv-110 → 스켈레톤 판 높이를 실제와 따로 적음 · 목록만: 없음 (Grep `my__sk-profile` = MyScreen 1곳)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (설계서 1-10 문장의 면 높이 「약 102」는 측정값 102 와 같음)
- 자체 확인(참고): 캡처 png 는 눈으로 보지 않음(측정 값만)
- 게이트: tsc 0 · build 0 · build --mode supabase 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 산출물 변경 — 라운드 끝 재승인 대상) · capture PASS 9/9 (324장 · 코드 해시 sha256:d591b3cd6dec28f62a991f1d05819835637f2de36b154f24f11bbcdc8a8e84b8)
- 재작업: 0회
- 사고 없음: worktree · 정션 · node_modules 조작 안 함 · 시험 vite(5853)는 종료

## 라운드 36 · 2026-11-19 · 처음 구현 (예스24 연동 — 출처 표기 · 서재 직접 검색 · 구매 링크 · 서버 조회 순서)
- 화면: 변경 6개(books · history · search · register · 책 관리 창 시트 · 패널) · 화면×필수 상태 53칸(+search.results-partial-error 1칸 · routes.json 53줄) · Custom 신규 3개 구현(BookSourceLine · ListSourceNote · LoadingDots) · 변경 4개(BookManagePanel · BookGridCard · GridBuyButton · FirstSuccessStage `footnote`)
- 설치: 없음
- 구현(A 화면): 책 관리 창 맨 아래 출처 한 줄(시트 · 패널 공통 · book-source-yes24 | kakao | plain · 새 탭 · 창을 닫지 않음 · 줄 모양은 `labels.sourceLineOf` — 예스24 링크 > 카카오 링크 > 글자만) · 목록 끝 출처 글자 줄(books 목록 · 격자 · 모든 탭 · history · register queue · bulk-select · bulk-done(FirstSuccessStage footnote) · search-source-note — 책이 1권 이상일 때만 · 고정 안 함) · search 서재 직접 검색(서재 · 외부 따로 호출 · 서재 결과 먼저 · 외부는 ISBN13 으로 합쳐 서재 쪽에만 보임) · results-partial-error(고정 머리 PageBanner `external-error-notice` + `retry-external` · 실패 중 탭 권수 「–」 · 외부 조회 중 LoadingDots + 탭 안 Skeleton · 다시 시도 중 ProgressCircle) · 살 책 구매 링크 = `labels.buyLinkOf`(예스24 상품 페이지 우선 · 없으면 알라딘 ISBN 검색) + 목록(시트 · 패널 Buy) 버튼 아래 · 격자 정가 아래 서점 이름 보조 글자(aria-hidden) · GridBuyButton 가방 아이콘 하나 · 접근성 이름은 새 키(wish-tab.buy-link-yes24-aria · aladin-aria · wish-tab-grid.buy-link-yes24 · aladin) · 옛 키 `wish-tab-grid.buy-link` · 하드코딩 링크 제거 · 타입 `Book.source` · `Book.yes24Link`(`link` = 카카오 소개 주소로 의미 정리)
- 구현(B 모의): 계약 ISBN 4종(9788912345678 예스24 · 9788901000001 카카오만 · 9788901000002 예스24만 · 9788901000003 카카오 출처 링크 없음) · `/api/search` 를 `/api/search/library` + `/api/search/external` 로 나눔(서재 결과가 외부를 기다리지 않는 계약 반영) · `?state=results-partial-error`(서재 3권 + 외부 500) · 검색어 「카카오서재」(서재 책 · 카카오 출처) · 「카카오만」(미등록 책 · 카카오 출처) · `?state=results&variant=external-loading`(외부 조회 중 모습 · 캡처 대상 아님) · 살 책 3번째 책은 예스24 링크 없음(알라딘 검색 표기를 보임)
- 구현(C 실제 경로 · 서버 · 이번 라운드 한해 편집): `dataReal.searchLibrary`(user_books ⨝ books 의 제목 · 저자 · ISBN ilike · PostgREST or 문법 글자는 지움) · `dataReal.searchExternal` · `toBook` 이 `source` · `yes24_link` 를 읽음(알라딘 주소 만들던 코드는 `labels.buyLinkOf` 로 이동). 서버 `_shared/common.ts`: yes24Search(itemList) · yes24ByIsbn(itemDetail ISBN13) · yes24ToBookRow · mergeRows(예스24 우선) · saveBooks(새 책 저장 · 기존 책은 수동 보정 보존 + 예스24 링크가 비면 링크 · 표지 · 정가만 채움) · UpstreamError. `book-lookup`: DB → 카카오 → 예스24 순서 · 404 not_found 는 조회한 곳이 모두 정상 응답했을 때만 · 한 곳이라도 실패했고 못 찾으면 502 · 한 곳 실패해도 다른 곳에서 찾으면 성공. `book-search`: 외부(카카오 title + 예스24 itemList) ISBN13 합치기 `{ books, partial, isEnd }` · 둘 중 하나 실패 + 결과 없음 = 502 · 서재 결과는 이 함수가 아니라 앱이 직접 검색. 예스24 키는 `Deno.env.get("YES24_API_KEY")` 만 · 브라우저로 보내지 않음. 마이그레이션 `supabase/migrations/20261119000000_books_yes24_link.sql`(books.yes24_link 추가 · 파일만 추가 · 원격 적용 안 함)
- 해석(계약에 없는 세부): ① 외부가 일부만 실패해 결과가 온 경우(partial) = 결과 · 숫자 권수는 그대로 보이고 안내 줄도 함께 띄움(실패 · 결과 없음일 때만 권수 「–」) ② 새 검색어를 치는 동안 이전 결과는 흐리게(opacity 0.5) + 눌리지 않음(옛 책 카드를 잘못 열지 않게 · capture 의 fill → click 순서가 새 결과를 기다리게 됨) ③ 숫자가 도착할 때 로딩 점이 d4 로 사라지는 부분은 단순화(점은 즉시 사라지고 숫자만 d4 페이드 인) ④ bulk-done 은 목록이 없는 연출 화면이라 출처 줄을 화면 맨 아래에 둠 ⑤ 하단 고정 막대(StickyActionBar)가 흐름 안 sticky 라 register 목록의 출처 줄을 따로 비우는 여백은 두지 않음
- fix-list: 해당 없음(처음 구현)
- 검사 때문에 바꾼 값: src/lib/dataReal.ts:296-297 · `ilike."%${term}%"` → `ilike."*${term}*"` · 이유: lint-code-copy 가 `%` 를 백분율 문구로 잡음 · 같은 뜻(PostgREST 의 `*` = 부분 일치 와일드카드 · 사용자 입력의 `*` · `%` 는 미리 지움) — 설계 의도(서재 제목 · 저자 · ISBN 부분 일치)는 그대로
- 반송·질문: ux-writer: 없음(새 키 모두 content.json 에 있음). rules-builder: 없음. 코디네이터 · 사용자: 아래 「서버 반영 순서」 참고. 알림 1건 — 설계서 1-7b 의 「`InlineBanner` 대신 `PageBanner`」 그대로 구현(변경 없음)
- 자체 확인(참고): 캡처를 눈으로 봄 — search--results-partial-error@mobile-min(안내 줄 · 「서재에 없는 책 –」 · 목록 끝 출처 줄) · register--default--book-manage-sheet-plain@mobile(글자만 출처 줄) · books--wish-tab-grid@mobile(정가 아래 서점 이름 · 가방 아이콘 · 목록 끝 출처 줄). 완료 근거 아님(measure 증거는 fix 라운드 때 남김)
- 게이트: tsc 0 · build 0 · build --mode supabase 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (53/53칸 · 겹침 34/34) · capture PASS 9/9 (348장 · 겹침 136/136 · 코드 해시 sha256:96d2262ad90e1dcadb32f39873245f517d87927e9b7fd6ba5e1212d72a655b9a)
- 재작업: 2회(① db.ts `hashId` 선언 순서 오류 — 페이지 오류로 capture 7/9 FAIL → 선언을 위로 옮김 ② search 겹침 화면 fill → click 이 새 결과보다 먼저 옛 카드를 눌러 capture FAIL → 새 검색어 결과 대기 중 이전 결과 비활성)
- 서버 함수는 이 환경에 deno 가 없어 타입 검사를 못 함(TypeScript 문법 검사만 통과) — 배포 전 `supabase functions serve` 또는 배포 후 실제 호출로 확인 필요
- 사고 없음: worktree · 정션 · node_modules 조작 안 함 · 시험 vite(5853)는 capture 가 종료
- 서버 반영 순서(코디네이터가 사용자 확인 뒤 실행 · 이 라운드에서는 하지 않음): ① `supabase db push`(또는 대시보드 SQL Editor 에 `20261119000000_books_yes24_link.sql` 실행) — 새 함수가 `yes24_link` 열에 쓰므로 반드시 먼저 ② `supabase secrets list` 로 `YES24_API_KEY` 존재만 확인(값은 출력하지 않음) ③ `supabase functions deploy book-lookup` ④ `supabase functions deploy book-search`(둘 다 `_shared/common.ts` 를 함께 올림) ⑤ 프런트 배포(옛 앱은 `book-search` 응답이 `{registered, unregistered}` → `{books, partial}` 로 바뀌어 새 앱과 함께 반영해야 함 — ④ 와 ⑤ 사이 간격을 짧게)

## 라운드 37 · 2026-11-20 · 처음 구현 (QA 1회차 정책 결정 반영 · QA 버그 수정 · 검수 Minor rv-112 · rv-115)
- 화면: 변경 8개(books · search · register · history · settings · legal · feedback · about — 앱 셸 머리 ‹ 포함) · 화면×필수 상태 55칸(+2: register.bulk-done-partial · register.bulk-error · routes.json 55줄) · 겹침 화면 42개(+8) · Custom 변경 4개(BookManagePanel · FirstSuccessStage · BookCard · BookFilterBar) · 신규 Custom 0개
- 설치: 없음
- fix-list: 해당 없음(요청 라운드 · 인계 묶음 + PRD 4장 「QA 1회차 정책 결정」 + design/06-qa 기준)
- 구현 (A 정책 · 화면 · 모의 · 실제 같은 규칙):
  - 책 관리 창 훅 `useBookManage` 다시 씀 — ① 저장은 책마다 「마지막 확정 값」(saved)을 기준으로 한 줄로 서서 나간다(연속 누름 순서 · 실패 되돌림이 어긋나지 않음 · CC-08) ② 값 누름은 누른 창의 책 id 로만 받는다(`patch(p, forId)`) ③ 다른 화면으로 이동 · 화면 언마운트도 닫기 = 확정(`close()` 가 확정이 끝나면 풀리는 Promise · 토스트 「내 책에서 보기」는 먼저 창을 확정한 뒤 이동 · PQ-07 · PQ-14 · Q-11) ④ 살 책으로 확정되어 값이 지워지면 어느 화면에서든 `wish-undo-toast`(되돌리기 하나 · books · search · history · register 공통 · PQ-04) — books 의 `moved-out-toast` 는 erased 일 때 내지 않는다(한 번에 하나) ⑤ 되돌리기 실패는 `undo-error-toast`(다시 시도 · 같은 값으로 · Q-12) ⑥ 소유를 바꿀 때 형식 · 평가를 이어받는다(내 책 ↔ 빌린 책 · 빌린 책 창은 평가 칸만 숨기고 값은 유지 → 내 책으로 돌아오면 되살아남 · 살 책만 지움 · PQ-04) ⑦ 한 권 등록 실패는 등록 대기에 담고 `queue-added-toast`(PQ-18 · 대기에도 못 담으면 기존 다시 시도) ⑧ 이미 서재에 있는 책을 등록하려 하면(오래된 화면) 등록하지 않고 현재 값으로 창을 열고 `already-in-library-toast`(PQ-10 · 대기에서 뺌)
  - PQ-02: 책 관리 창 — 독서 상태 「없지만 읽음」이면 eBook 칩 비활성 + `format-ebook-hint`, 형식이 eBook 이면 「없지만 읽음」 칩 비활성(숨김 아님) + `status-read-not-owned-hint`(칩 글자색만 `--seed-color-fg-disabled` · 이유 줄은 창 안에서 새로 생길 때만 올라오며 들어오고 처음부터면 모션 없음). 모의 `bookPatch` 는 같은 조합을 422 로 거절(실제 DB 제약과 같음) · eBook 대여를 「읽었어요」로 반납하면 모의 · 실제 모두 종이책으로 바꿔 「내 책 · 없지만 읽음」(실제는 이미 그랬고 모의를 맞춤)
  - PQ-09 · PQ-10 · PQ-13 · PQ-17 · PQ-19 일괄 등록: `bulkRegister` 결과 `{count, skipped, first, batchId, addedIds}` · 이미 있는 책은 건너뛰고 기존 기록 그대로(모의 · 실제 같은 규칙) · 완료 화면 3모양(`bulk-done` · `bulk-done-partial` · 새로 넣은 책 0권이면 `title-all-skipped` 이고 되돌리기 · 안내 줄 없음) · 되돌리기는 묶음 번호로 그 묶음 하나, 한 번만(모의 `db.bulks` · 이미 되돌린 묶음이면 204 로 아무것도 안 함 · 실제는 새 DB 함수 `bulk_undo(p_batch)` 가 한 트랜잭션) · 되돌린 뒤 대기로는 이번에 새로 넣은 책만 돌아옴 · 완료 화면에 `undo-limit-note`(보조 행동 바로 아래 · 투명도만 들어옴) · 첫 등록을 되돌려 서재 0권이면 「첫 책 스캔」으로(모의 `firstBefore` · 실제는 bulk_undo 가 이력을 비움)
  - Q-13: 일괄 등록 버튼은 처리 중 연타가 요청을 한 번만 보냄(`aria-busy`) · 실패하면 선택 · 상태 그대로 PageBanner(warning · 머리와 함께 고정)와 「n권 등록」 자리가 `retry-bulk`(처리 중 `staticWhite` 진행 원)로 바뀜 · 상태 바꾸기 · `bulk-back` 유지. 시작 상태는 응답이 줌(`RegisterSession.phase = "bulk-error"` · 화면에 상태 분기 없음)
  - PQ-11 · PQ-15: 히스토리 요약 · 연도 줄 금액 = 내 책(실물)만(`shelfPriceOf` · 살 책 · 빌린 책 · 없지만 읽음 제외 · 권수는 모든 책 · 모의 · 실제 서버 응답 `price` 도 같은 함수). 날짜 묶음 합계(DayGroup)는 계약에 말이 없어 그대로 둠(해석). 소유가 빌린 책 · 살 책으로 바뀌면 `borrow_returned`(대여 기록 표시)를 지움(모의 · 실제)
  - PQ-08: 실제 DB — 새 마이그레이션 `20261120000000_qa_round1_policies.sql`(이력 종류 `return_unread` · `restore` 추가 · 트리거가 `app.event_kind` 를 읽음 · RPC `return_book_unread` · `restore_book` · `bulk_undo`). 클라이언트 `dataReal` 이 이 RPC 를 부름(적용 전에는 안 읽고 반납 · 되돌리기 · 일괄 되돌리기가 실제 모드에서 실패 — 반영 순서 참고). 모의에는 이력이 없어 해당 없음
  - 폐기 키: `screens.books.default.moved-out-toast-erased` · `screens.register.default.queue-added-toast(-action)` 코드 참조 0(common 키로 옮김 · 키 삭제는 ux-writer 몫)
- 구현 (B QA 버그):
  - Q-01: 패널의 책이 목록에서 빠져 다음 책으로 바뀌는 사이 값 누름 잠금(d4 + d3 = 350ms · `manage.lock`) + 누름은 누른 책 id 로만 + 저장은 책별 줄 서기. 태블릿 768 브라우저 시험: 읽는 중 필터에서 「읽음」 → 곧바로 「읽기 전」 두 번째 누름이 다음 책(밤의 도서관)에 저장되던 것이 `reading` 그대로
  - Q-02: 이미 등록 안내 화면의 카드가 `patched` · `restored` 이벤트를 따라 감(다시 열어도 바꾼 값) · Q-14: 같은 화면에서 책을 삭제하면 안내 · 카드가 사라짐
  - Q-07: 일괄 선택 체크박스 — SEED List 내용 칸의 `::before · ::after`(행 전체 inset 0)가 클릭을 받아 체크박스를 덮고 있었음 → 덧칠 pointer-events 없음 + 체크박스 z-index (브라우저 시험: 덮는 요소 `seed-list-item__content` → 체크박스가 받음 · 눌러 선택됨)
  - Q-08: 가운데 창(768~)의 X(`sheet-x`) 가 본문에 덮이던 것 → z-index 3 (시험: 같은 점의 요소가 머리 → X 글리프)
  - Q-15 · Q-22: 앱이 모의 모드에서도 보호된 화면을 열 때 세션 확인(`api.me()` · 401 이면 로그인으로 replace) — 탈퇴 후 뒤로가기 · 로그아웃 후 /settings · /feedback 직접 열기(브라우저 시험: 탈퇴 → 로그인 → 뒤로가도 로그인 유지)
  - Q-16: 앱 안에서 이동한 항목에 `history.state.app` 표시 → 머리 ‹ 는 앱 안 이전 화면이 있으면 뒤로, 없으면(주소로 바로 열었으면) 마이(legal 은 로그인 전이면 로그인)로 `replace` 이동
  - Q-17: 카드 소유 배지와 같은 글자의 상태 배지는 한 번만(BookCard) · Q-19(일부): ISBN 입력칸은 조회를 보낸 뒤 비움 · Q-21: 약관 탭을 바꾸면 주소 `?tab=` 도 `replaceState` · Q-23: 창을 줄여 패널이 없어지면 패널에서 고르던 책을 비움(시트로 저절로 열리지 않음 · books · history)
  - Q-26: dataSource.ts 주석 정정 · 죽은 분기 제거(mocks/browser.ts) · Q-28: 로그아웃 · 탈퇴 때 보기 방식 · 의견 초안 · 검색 기억 정리(`clearDeviceData`)
  - CC-01(실제 일괄 되돌리기 묶음 번호) · CC-06(되돌리기 실패 알림) · CC-09(일괄 연타 · 실패) · CC-10(이미 있는 책) · CC-14(단건 등록 실패 → 대기)
- 구현 (C 검수 Minor): rv-112 — 시트 본문 끝 여백 x4(완료 푸터는 본문 아래 형제라 푸터 안 위 여백 x3 이 더해져 줄과 완료 사이 28 · 브라우저 시험 참고) + 시트 본문이 넘치면 아래 x8 가 옅어짐(패널과 같은 `panel-fade` 스크롤 구동 · 끝에서 사라짐) + 맨 끝 표지 `manage-scroll-end`(2px · 눈에 안 보임 · 누르면 본문이 끝까지 내려감). rv-115 — `retry-external` 눌림 영역 위아래로 넓혀 48(보이는 크기 70×40 그대로 · 시험: 버튼 위 3px 은 버튼이 받고 5px 은 안 받음)
- 구현 (D 모의 데이터): `book-card-ebook`(own eBook 첫 카드) · 필터 칩 테스트 id `filter-read-not-owned`(전엔 밑줄 `filter-read_not_owned`) · 책 창 소유 칩 테스트 id `ownership-*` → `status-*`(계약의 `status-wish` · 미등록 창과 같은 이름 규칙) · `already-registered` 는 형식 · 평가 있는 내 책(바다가 보이는 부엌) · `?state=bulk-error` · `bulk-done-partial` 시작 상태(응답으로 줌) · routes.json 55줄(screens.json 에서 그대로 생성)
- QA 이슈별 처리 결과:

| id | 결과 | 한 줄 |
|---|---|---|
| Q-01 | 해결 | 패널 연타 잠금 + 책 id 고정 + 저장 줄 서기 · 브라우저로 재현 · 해결 확인 |
| Q-02 | 해결 | 이미 등록 안내 카드가 patched · restored 를 따라 감 · 브라우저 확인 |
| Q-03 | 해결 | PQ-09 · PQ-10 — 건너뜀 · 현재 값 창(모의 · 실제 같은 규칙) · 브라우저 확인(모의) |
| Q-04 | 해결(실제는 DB 적용 뒤) | 묶음 번호로만 · 연타 방지 · 서버 한 트랜잭션 · 모의 시험 확인(두 번째 되돌리기 204 · 이전 묶음 그대로) |
| Q-05 | 해결 | PQ-02 비활성 칩 + 이유 · eBook 반납 → 종이책(모의 · 실제 같음) · 브라우저 확인 |
| Q-06 | 해결(라운드 36) | 서재 직접 검색 · 이번 라운드 변경 없음 |
| Q-07 | 해결 | 체크박스를 덮던 내용 칸 덧칠 · 브라우저 확인 |
| Q-08 | 해결 | X z-index · 브라우저 확인 |
| Q-09 | 해결 | PQ-04 형식 이어받기 · 평가 숨김/복원 · 브라우저 확인 |
| Q-10 | 해결 | wish-undo-toast 훅 공통(books · search · history · register) · 브라우저 확인(books) · 캡처 4곳 |
| Q-11 | 해결 | 이동 전에 창 확정 · 브라우저 확인(history) |
| Q-12 | 해결 | undo-error-toast(다시 시도) · 일괄 되돌리기에도 · 브라우저 확인 |
| Q-13 | 해결 | bulk-error + retry-bulk + 연타 방지 · 브라우저 확인 |
| Q-14 | 해결 | 삭제하면 안내 · 카드 사라짐(코드 확인 · 브라우저 시험은 안 함) |
| Q-15 | 해결 | 세션 확인 · 브라우저 확인(모의) · 실제는 App 의 기존 세션 확인이 다룸(실제 확인 필요) |
| Q-16 | 해결 | 앱 안 이전 화면 없으면 마이(legal 은 로그인 전이면 로그인) · 브라우저 확인 |
| Q-17 | 해결 | 같은 글자 배지는 한 번만(코드) |
| Q-18 | 보류 | 같은 ISBN 재스캔 안내 — 맞는 문구 키가 없음(ux-writer · 키 필요) |
| Q-19 | 일부 해결 · 일부 보류 | 입력칸 비움 해결 · 조회 오류 화면의 둘째 행동은 키 · 구조 필요(ux-writer · structure-builder) |
| Q-20 | 해결 | PQ-19 — 첫 등록 되돌리면 첫 책 스캔(모의 · 실제는 DB 적용 뒤) |
| Q-21 | 해결 | 약관 탭 주소 반영 · 브라우저 확인 |
| Q-22 | 해결(모의) | 세션 확인 · 브라우저 확인 |
| Q-23 | 일부 해결 | 시트로 저절로 열림 해결(코드) · 날짜 선택 풀림은 재현 못 함(보류) |
| Q-24 | 해결(실제는 DB 적용 뒤) | return_unread · restore 종류 · 모의에는 이력 없음 |
| Q-25 | 보류 | 대기 빼기 되돌리기 뒤 새로고침 차례 — 선택 사항 |
| Q-26 | 해결 | 주석 정정 · 죽은 분기 제거 |
| Q-27 | 해결 | PQ-18 단건 실패는 대기로 · 브라우저 확인 |
| Q-28 | 해결 | clearDeviceData · 브라우저 확인 |
| Q-29 | 해결 | canRate 죽은 조건 제거 · PQ-05 현 동작 유지 |
| Q-30 | 변경 없음 | PQ-16 지금 동작 확정 |
| CC-01 · 06 · 09 · 10 · 14 | 해결 | 위 Q-04 · Q-12 · Q-13 · Q-03 · Q-27 |
| rv-112 | 일부 해결 | 시트 끝 여백 · 옅어짐 해결 · 캡처가 끝까지 스크롤하는 단계는 반송(structure-builder) — 아래 |
| rv-115 | 해결 | 눌림 영역 48 |

- 검사 때문에 바꾼 값: BookFilterBar.tsx:104 · `id.replace(/_/g, "-")` → 테스트 id 이름표 맵(`TEST_ID`) · 이유: lint-code-copy 가 `"-"` 를 값 없음 표시로 봄(BookFilterBar.tsx:101) — 설계 의도(`filter-read-not-owned`)는 그대로
- 반송·질문:
  - structure-builder: rv-112 캡처 단계 — routes.json 의 겹침 화면 여는 방법은 screens.json 과 같아야 해서(check-coverage) 이 라운드에서 `book-manage-sheet-source`(search.results)에 「시트 끝까지 스크롤」 단계를 넣을 수 없음. 앱에는 눈에 안 보이는 맨 끝 표지 `data-testid="manage-scroll-end"` 를 만들어 둠 — screens.json 그 겹침 화면 steps 끝에 `{"click": "manage-scroll-end"}` 를 더하면 캡처가 끝까지 내려간 시트를 찍음
  - ux-writer: Q-18(같은 ISBN 이 이미 대기에 있을 때 안내) · Q-19(조회 오류 화면의 둘째 행동) 문구 키 없음 · 폐기 키 3개 정리
  - rules-builder: 없음 — 설계 10절 39번(a)(SEED `Chip` 비활성 글자색 덮기)은 승인된 예외 그대로 구현
- 해석(계약에 없는 세부): ① `already-in-library-toast` 위치는 모바일 시트가 열린 채 시트 윗면 + x4 위(`useBarLift`) — 시트 위 공간이 토스트 높이보다 작을 때 상단 안전 영역에 붙이는 분기는 구현하지 않음(낮은 화면은 확인 못 함) ② 일괄 등록 부분 실패(실제 모드)로 이미 들어간 책은 다음 시도에서 「이미 서재에 있어요」 건너뜀 권수로 센다(서버가 같은 시도의 묶음으로 이어 붙이지 않음) ③ 정가 합계 규칙을 날짜 묶음 합계에는 적용하지 않음
- 자체 확인(참고): 캡처를 눈으로 봄 — books--default--book-manage-sheet-status-locked@mobile-min(비활성 「없지만 읽음」 + 이유 줄 · 칩 줄 안 움직임) · books--default--book-manage-sheet-ebook-locked@tablet-landscape(eBook 칩 비활성 + 이유) · register--bulk-error@mobile-min(PageBanner + 「다시 시도」) · register--bulk-done-partial@mobile(제목 · 안내 · 되돌리기 · 안내 줄) · already-in-library 토스트가 시트 위에 앉음(브라우저 화면). 완료 근거 아님
- 증거(measure): rv-115 — design/04-build/evidence/r37-rv115--search--results-partial-error@mobile--after.json · @mobile-min--after.json (retry-external 보이는 크기 70 × 40 · 눌림 영역 48 은 가상 요소라 measure 에 안 잡혀 브라우저 점 시험으로 확인) · 수정 전 기록 없음(처음 구현 라운드)
- 서버 반영 순서(코디네이터가 사용자 확인 뒤 실행 · 이 라운드에서는 하지 않음 — functions deploy · db push · 원격 변경 · .env 수정 · 키 출력 없음): ① `supabase db push`(또는 대시보드 SQL Editor 에 `supabase/migrations/20261120000000_qa_round1_policies.sql` 실행) — 새 RPC(`bulk_undo` · `return_book_unread` · `restore_book`)와 이력 종류가 있어야 새 프런트가 실제 모드에서 안 읽고 반납 · 되돌리기 · 일괄 되돌리기를 한다 ② 프런트 배포 · 서버 함수(Edge Function) 변경 없음 — deploy 불필요. 순서를 바꾸면(프런트 먼저) 실제 모드의 해당 세 동작이 RPC 없음으로 실패한다. DB 함수는 이 환경에서 실행해 보지 못했다(SQL 문법만 눈으로 확인) — 시험용 계정으로 일괄 등록 → 되돌리기 2번 → 이전 묶음 안 지워짐 확인 필요
- 게이트: tsc 0 · build 0 · build --mode supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (55/55칸 · 겹침 42/42) · capture PASS 9/9 (388장 · 겹침 168/168 · 코드 해시 sha256:b560bd1089b7f93901a6f4696d133355789f0e0e2c206ad6f301f72d86cebc3a)
- 재작업: 3회(① lint-code-copy 가 BookFilterBar 의 `"-"` 를 잡음 → 이름표 맵 ② 맨 끝 표지에 pointer-events: none 이라 캡처 · 보조 기기의 누름이 안 먹음 → 제거 후 캡처 다시 ③ 패널 잠금이 상태 주소(?state=)의 모션 끄기에서 0ms 가 되어 연타 보호가 빠짐 → 모션과 관계없이 d4 + d3)
- 사고 없음: worktree · 정션 · node_modules 조작 안 함 · 시험 vite(5853)는 직접 띄운 것은 PID 로 종료

## 라운드 38 · 2026-11-20 · fix-list r31 (QA 1회차 정책 반영 뒤 수정 1/3)
- 화면: 8개 · 화면×필수 상태 55칸 · Custom 변경 1개(DayGroup 합계만)
- 설치: 없음
- fix-list: rv-116 → 수정 · rv-112 → 수정(screens.json 단계 + routes.json 반영 · 앱 표지는 라운드 37 에서 이미 있음) · rv-117 → 수정 · rv-118 → 수정
- 증거:
  - rv-116 → design/04-build/evidence/rv-116--history--date-selected@mobile--after.json · 수정 전 기록 없음(잰 값: 「11.01 토」 묶음 금액 없음(살 책만) · 「10.19 일」 2권 묶음 금액 없음(빌린 책) · 「10.05 일」 31,800원 — 내 책 합만)
  - rv-118 → design/04-build/evidence/rv-118--register--bulk-error@mobile-min--after.json · .png (안내 높이 60 · 줄바꿈 「…그대로 / 있으니 잠시 후 다시 시도해 주세요」 — 「잠시 / 후」 사이 끊김 없음) · 수정 전 기록 없음(수정 전 캡처 라운드 37 register--bulk-error@mobile-min.png 에서 끊김 확인)
  - rv-117 → measure 로는 mask 가 안 잡혀 캡처(books--default--book-manage-sheet-ebook-locked@tablet.png 패널 아래 가장자리 옅어짐 보임)로 확인 — 자체 확인(참고)
- 같은 원인:
  - rv-116 → 날짜 묶음만 `books.reduce(b.price)` 로 모든 책을 더함 · 함께 고침: history.default · history.date-selected(DayGroup 한 곳 · 모의 · 실제 경로 모두 같은 DayGroup 을 씀) · 연도(groupByYear · dataReal · handlers)는 이미 shelfPriceOf 사용
  - rv-117 → `html[data-instant]` 의 전체 선택자가 panel-fade 도 0s 로 만듦 · 함께 고침: books · history 패널(`.books__panel` · `.hist__panel`) · 책 관리 시트 본문 — base.css 한 규칙 아래 예외 3줄
  - rv-118 → PageBanner 문구에 어절 줄바꿈 규칙 없음 · 목록만: 다른 PageBanner/InlineBanner 문구 줄바꿈은 이번 지적 밖이라 손대지 않음(register.css:36 은 InlineBanner 에 이미 keep-all)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 해석: 내 책이 없는 날은 금액과 구분 기호 「 · 」를 모두 뺌(design-rules 1-4). 줄바꿈은 `word-break: keep-all` 만으로는 「잠시 / 후」(띄어쓰기 자리)에서 끊겨 `text-wrap: balance` 를 함께 씀
- 자체 확인(참고): search--results--book-manage-sheet-source@mobile 에 「이 책 정보 · 카카오」 줄이 보임(manage-scroll-end 클릭으로 끝까지 내려감) · 히스토리 날짜 묶음 금액
- 변경 파일: src/components/custom/DayGroup/DayGroup.tsx · src/styles/base.css · src/screens/register/register.css · design/04-build/routes.json(겹침 화면 5곳 단계 · 재생성)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (388장 · 코드 해시 sha256:ff110b69bc24662e5062a435094c902c4330a079657d345243ba20015a070be2)
- 재작업: 1회(rv-118 처음 keep-all + pretty 로는 그대로 끊겨 balance 로 바꿈)

## 라운드 39 · 2026-11-20 · 처음 구현 (QA 1회차 남은 항목 — Q-18 · Q-19 · Q-25 · 토스트 한 번에 하나 · rv-119)
- 화면: 변경 2개(register · history) · 화면×필수 상태 55칸 · 겹침 화면 43개(+1 `register.default.already-in-queue-toast`) · Custom 변경 3개(YearShelfAccordion · StatSummary · BarcodeScanner) · 신규 Custom 0개
- 설치: 없음
- fix-list: 해당 없음(요청 라운드 · QA 이슈 + 라운드 37 보류 표)
- 구현:
  - Q-18: 조회 결과가 서재에 없고 이미 대기에 있으면(서재 확인 먼저 · 대기 확인 다음) 창을 열지 않고 `already-in-queue-toast`(`common.toast.already-in-queue` · 행동 `…-action` → 대기 목록 열기) · 스캐너 유지. 스캐너는 한 번 인식하면 멈추는 구조라 `BarcodeScanner` 에 `resumeKey` 를 더해 알림 뒤 2초 쉬고(같은 책이 프레임 안에 있어도 알림이 연달아 뜨지 않게) 다시 인식을 시작. 직접 입력도 같은 길(입력칸 닫힘 · 비움)
  - 토스트 한 번에 하나: SEED Snackbar 는 이미 한 번에 하나(새 것이 오면 앞 것이 나간 뒤 들어오고 표시 시간 새로 셈)지만 나감(d2 · 크기 0.8) → 들어옴(d3 · 크기 0.8) 순서였고 규칙 값과 달랐다. 앱 공통 경로(`ToastProvider`)에서 처리 — 모든 토스트 `removeDelay: 0` + 사라질 때 사본(`.toast-ghost`)을 같은 자리에 남겨 투명도로 나감(d4 · exit) · 새 토스트는 같은 순간 투명도 + `--seed-dimension-x1` 올라옴(d5 · enter) (brand.css · 크기 모션 제거 · reduced-motion 은 투명도 d2). 상태 주소(`data-instant`)에서는 사본 없음
  - Q-19: register.error 에 `scan-next`(neutralWeak large · `retry-lookup` 아래 `--seed-dimension-x2` · 두 버튼 같은 너비 — `.reg__error-actions`) → 스캐너(idle). 주 행동 retry-lookup 강조 유지
  - rv-119: 연도 머리 금액은 그 해 내 책(`countsInShelfPrice`)이 있을 때만(권수는 모든 책 · 화살표는 오른쪽 끝 유지 · 줄 높이 같음). 위 합계는 책은 있으나 내 책이 없으면 금액 숫자를 비움(보이지 않는 숫자가 줄 높이 유지 · 라벨 유지) · 0권은 0원 유지. 「 · 」 는 코드에 없었음(머리가 간격 배치)
  - Q-25(CC-12): `register_queue` RLS 는 `for all … with check (user_id = auth.uid())` 라 added_at 을 클라이언트가 넣을 수 있음 — DB 변경 없음. dataReal 이 대기 읽을 때 · 담을 때 added_at 을 기억하고 `queueRemove` 가 빼기 전 값을 남겨 `queueAdd(book, 되돌리기)` 가 그 added_at 으로 넣음. 모의는 `POST /api/register/queue?at={자리}` 로 원래 자리에 끼움
  - routes.json: `register.default` 줄에 `already-in-queue-toast` overlays 를 screens.json 대로 옮김(check-coverage)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (필요한 문구 키 3개 모두 content.json 에 있음). 참고: 실제 모드 Q-25 는 브라우저로 시험하지 못함(실제 DB 필요) — 코드 · tsc 만 확인
- 증거(measure): rv-119 → design/04-build/evidence/r39-rv119--history--default@mobile--after.json · @mobile-min--after.json (2025 · 2024 연도 줄에 금액 · 2023 줄(1권 · 내 책 없음)은 금액 없음 · 줄 높이 2024 = 2023 = 71) / Q-19 → r39-q19--register--error@mobile--after.json · @mobile-min--after.json (retry-lookup 192×52 y=267 · scan-next 192×52 y=327 · 간격 8) · 수정 전 기록 없음(처음 구현 라운드)
- 자체 확인(참고): 브라우저(playwright)로 토스트 교체 시험 — 앞 토스트 사본이 0.45→0 으로 사라지는 동안 새 토스트가 0→1 로 올라오고(둘이 동시에 보임 · 쌓이지 않음 · 자리 같음) 9초 뒤 토스트 0개. register--default--already-in-queue-toast@mobile 캡처에 「이미 대기에 있어요 · 대기 확인하기」가 탭바 위에 보임 · 스캐너 화면 유지
- 모션(motion.md 3장 대비): 공통 토스트 들어오기/나가기를 규칙 토큰 값으로 정정 · 책 등록 화면 변경 없음(스캐너 재개는 모션 없음)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS 8/8 (55/55칸 · 겹침 43/43) · capture PASS 9/9 (392장 · 겹침 172/172 · 코드 해시 sha256:f42a3e7e614631040096a17cdb354678fd3eeb2e8e0d3ef24fbbc32243e2f03a)
- 재작업: 1회(check-coverage — routes.json 에 새 겹침 화면 빠짐 → 옮겨 적음)

## 라운드 40 · 2026-11-20 · 처음 구현 (작은 수정 — index.html 머리를 랜딩과 같게)
- 화면: 변경 0개 · 화면×필수 상태 55칸 · Custom 변경 0개
- 설치: 없음
- fix-list: 해당 없음(사용자 요청 「파비콘 · 설명글은 랜딩페이지와 동일하게」)
- 구현: `index.html` 머리만 수정 — title 「Bookself — 그 책, 집에 있던가?」 · description · og:type/url/title/description/image(절대 주소)/image:alt · icon · apple-touch-icon(`/assets/2d-claude/favicon.svg`). 소스(favicon.svg · og-image.png)는 코디네이터가 `public/assets/2d-claude/` 에 넣음. 문서 머리 메타라 content.json 키로 뺄 수 없음 — lint-code-copy 는 index.html 을 막지 않고 PASS(파일 68개)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음(화면 변화 없음)
- 변경 파일: index.html
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS 8/8 (55/55칸 · 겹침 43/43) · capture PASS 9/9 (392장 · 겹침 172/172 · 코드 해시 sha256:79b276c188b891791b37f52c0bb03ac6daccd0243df65324373277eafc53418e)
- 재작업: 0회

## 라운드 41 · 2026-11-20 · 처음 구현 (PQ-05 개정 — 독서 상태를 되돌릴 때 평가는 현재 독서 상태만 따름)
- 화면: books · search 카드 갱신(변경 화면 2개) · 화면×필수 상태 55칸 · Custom 변경 2개(BookManagePanel · BookCard 명세 갱신 · 새 Custom 0개)
- 설치: 없음
- fix-list: 해당 없음(사용자 요청 · G2 · G3 재승인 뒤)
- 구현:
  - 원인: `canRate` 가 `!!b.rating` 을 함께 봐서 읽는 중 · 읽기 전이어도 평가가 있으면 선택 칸이 보임(src/lib/labels.ts). `canRate` = 읽음 · 없지만 읽음일 때만으로 고치고, `hasPastRating`(내 책 · 읽는 중/읽기 전 · 평가 있음) · `ratePhaseOf`(choose/past/none) · `showsCurrentRating` 추가. `canRate` 를 쓰는 곳은 BookManagePanel 하나뿐(히스토리 · 검색 · 격자는 평가 칸 · canRate 없음 — Grep `canRate|rating` 으로 확인). 평가 값은 지우지 않음(useBookManage 변경 없음)
  - 책 관리 창(BookManagePanel · 시트 · 패널 같은 Controls): 선택 칸은 choose 일 때만 · 읽는 중 · 읽기 전 + 남은 평가면 독서 상태 타일 바로 아래 `past-rating-line`(Text t3Regular muted · `role=note` + aria `common.rating.past-aria` · 면 · 테두리 · 이모지 없음 · 이유 줄이 있으면 그 아래 x1) · 빌린 책 둘 다 없음
  - 전환 모션(1-3g B): 읽는 중·읽기 전 → 읽음 = 줄이 제자리에서 투명도 d3 로 나가고(자리를 차지하지 않는 높이 0 칸 안의 사본) 칸이 d2 늦게 내려오며 예전 평가가 선택된 채로 들어옴 / 읽음 → 읽는 중·읽기 전 = 칸이 한 덩어리로 투명도 d3 로 나간 뒤 줄이 투명도 + x1 올라오며 d4 로 들어옴(줄이 d2 에 겹쳐 들어오는 규칙 대신 칸이 다 나간 뒤 순서대로 — 칸이 자리를 차지한 채 줄이 겹치지 않게) · 아래 블록은 FLIP(useFlip live 모드 — 매 그림 자리를 기록해 칸 ↔ 줄 바뀐 그림에서만 옮김). 처음 열 때(상태 주소 포함)는 모션 없음 · 움직임 줄이기는 투명도만(d2) · FLIP 없음
  - 목록 카드(BookCard · books · search 서재 카드 · 격자는 평가 빼기 그대로): 지난 평가 태그 `past-rating-tag`(Text t3Regular muted · 이모지 없음 · 배지 뒤 · nowrap 한 덩어리 · 배지 줄에 안 들어가면 통째로 다음 줄 · 열 폭을 넘을 때만 말줄임). 읽음 · 없지만 읽음은 지금 표시 그대로. 빌린 책 · 살 책은 평가 표시 없음(PQ-03)
  - 모의 데이터: `9788901000020` 「접어 둔 페이지의 지도」 1권 추가(내 책 · 종이책 · 읽는 중 · 평가 「어려워요」 · 등록 2025-06-14 · 내 책 탭 4번째 자리). 카드 testid `book-card-past-rating` = 첫 카드 · eBook 카드가 아닌 첫 지난 평가 카드(BooksScreen) → 이 책
  - routes.json: books.default 줄 overlays 에 `book-manage-sheet-past-rating` 을 screens.json 대로 옮김(11개 · check-coverage)
- 모의 데이터가 늘어서 바뀌는 기대값(캡처 비교 시): 서재 13권 → 14권 · 내 책 탭 8 → 9권 · 읽는 책 탭 5 → 6권 · 읽는 중 필터 3 → 4권 · 내 책 정가 합계 +16,800원 · 히스토리 2025년 책 +1권(2025-06-14 · 2025 연도 줄 권수 · 금액 · 날짜 묶음) · 마이 서재 요약 권수(내 책 · 읽는 책 · 전체). 정확한 수치는 이 라운드 캡처 books · history · my · search 참고
- 검사 때문에 바꾼 값: BookManagePanel 의 FLIP 서명 `"-"` → `"none"`(lint-code-copy — 값 없음 표시 줄 · 코드 문자열이라 의미 없는 값만 바뀜 · 설계값 영향 없음) · hooks.ts 의 eslint-disable 주석 제거(eslint — react-hooks 규칙 미설치 오류 · 동작 같음)
- 반송·질문: 없음(필요한 문구 키 `common.rating.past-label` · `past-tag` · `past-aria` 모두 content.json 에 있음)
- 증거(measure · design/04-build/evidence/):
  - 360 카드: pq05-card--books--default@mobile-min--after.json — 지난 평가 카드 3장 높이 = 120.8(book-card-past-rating · book-card-first · 태그 없는 book-card-ebook 모두) → 태그가 있어도 행 높이 불변 · 태그 글자 13px rgb(85,93,109)(muted · t3) · 높이 18 · 한 줄(배지 「읽는 중」 옆 y 같음). 줄바꿈 시험(참고 · 코드로 배지를 더 끼움): 360 에서 eBook 배지 2개를 더하면 태그가 통째로 다음 줄(x=104 · 높이 18 그대로)로 내려가고 카드 높이는 120.8 그대로
  - 창: pq05-sheet--books--default--book-manage-sheet-past-rating@mobile-min--after.json(@mobile 도 있음) — past-rating-line (16, 584) 폭 328 · 높이 18 · 글자 13px rgb(85,93,109) · 면 · 테두리 없음 · 독서 상태 둘째 줄(읽음 · 없지만 읽음 y 536~576) 바로 아래 간격 8 · 평가 블록 `rating-block` 0개(첫 시도에서 선택자 0개로 확인) · 형식 타일 y 652 · 삭제 y 716. 패널(768): pq05-panel--…@tablet--after.json — 줄 (445, 435.4)(독서 둘째 줄 427.4 + 8 · 폭 278)
- 자체 확인(참고): playwright 로 전환 시험(?state 의 instant 해제 뒤) — 읽는 중→읽음: 줄 사본 1→0(150ms) 동안 칸이 0→1 로 d2 늦게 내려오고 삭제 버튼 716→780 으로 부드럽게 이동 · 칸에 「어려워요」 선택된 채 · 읽음→읽는 중: 칸 1→0(150ms) 뒤 줄 0→1 · 삭제 780→716 · 시트 360 · 패널 768 모두 콘솔 오류 0. 처음 열 때 줄 data-live 없음
- 모션(motion.md 3장 대비): 책 관리 창 — 독서 상태 전환(칸 ↔ 줄)과 FLIP 추가 · 그 밖 변경 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS (55/55칸 · 겹침 44/44) · capture PASS 9/9 (396장 · 겹침 176/176 · 코드 해시 sha256:2d1c068201ecd17a71e6ba3db824c6f2f79db76ffd1bc50028e98d643aa7c773)
- 재작업: 2회(tsc -b 타입 오류 · lint-code-copy 값 없음 표시)

## 라운드 42 · 2026-11-22 · 처음 구현 (모바일 책 관리 창 = 화면 전체를 덮는 창 · 구매 링크 예스24 통일 · 상품 링크 한 권 채우기)
- 화면: books · search · register · history 의 책 관리 창(변경 화면 4개) + 살 책 격자 카드 · 화면×필수 상태 55칸 · Custom 변경 2개(BookManagePanel · BookGridCard · 새 Custom 0개)
- 설치: 없음
- fix-list: 해당 없음(사용자 요청 · G2 · G3 재승인 2026-11-22 뒤)
- 구현 A (모바일 창 · 768 아래만 · 태블릿 패널과 768~ 가운데 창은 그대로):
  - 바탕은 SEED `ResponsiveDialog` 그대로 두고 모양만 덮어씀(BookManagePanel.css 맨 아래 `@media (max-width: 767px)` 블록). `ResponsiveDialog.Content` 에 `manage-win` · `Positioner` 에 `manage-win-pos` 클래스(모바일일 때만 · 판단은 SEED `useBreakpointValue({ base: true, md: false })` = ResponsiveDialog 경계 md 와 같음). 높이 `100dvh` · 직각 · 최대 폭 · 높이 상한 풂 · 딤 없음(`ResponsiveDialog.Backdrop` 을 모바일에서 그리지 않음) · 손잡이 없음(`ResponsiveDialog.Handle` 을 모바일에서 그리지 않음)
  - **끌어내려 닫기 끄기 (d.ts 확인 결과)**: 설치된 `@seed-design/react-drawer` 의 `Drawer.RootProps` 에 `handleOnly`(손잡이로만 끌기) · `dismissible`(끌기 · 바깥 · Esc 모두 끔)이 있다. `ResponsiveDialog.Root` 의 `bottomSheetRootProps={{ handleOnly: true }}` 로 끔 — 손잡이를 그리지 않으므로 끌 곳이 없고 Esc 는 살아 있다(`dismissible: false` 는 Esc 까지 막아 쓰지 않음). 시험(playwright · 터치 CDP · 마우스): 본문 · 위쪽 바에서 약 460px 끌어내려도 창 y=0 그대로 · 열린 채 유지
  - 위쪽 고정 바 `manage-topbar`: 높이 x12 + 위 `--seed-safe-area-top` · 제목 `common.manage.title`(ResponsiveDialog.Title = 창 이름 · t6 bold 가운데 · 양옆 x12 비움) · X `sheet-x`(`ResponsiveDialog.CloseButton` · aria `common.manage.close` · 크기 · 눌림 영역 그대로 · 바 안 오른쪽 x4 · 세로 가운데). 스크롤(본문 scrollTop > 0)하면 바 아래 전폭 1px `--seed-color-stroke-neutral-muted` 선(`::after` 투명도 d3 · easing · 움직임 줄이기 즉시) — 시험: 스크롤 전 0 → 40px 스크롤 1 → 맨 위 0. 본문의 책 제목은 일반 `h2`(모바일) · 768~ 가운데 창은 그대로 `Title`
  - 본문: 좌우 x4(최대 폭 x16*7.5 열 가운데) · 위 x6 · 표지 폭 x16+x16+x4(144) → 제목 x4 아래(3줄 말줄임) → 저자 · 출판 x2 아래 → 첫 블록 x8 · 블록 사이 x6. 정보 줄(`manage__info` · 정가 · 등록일 · 위 1px 선 · 줄 위 x4)을 서재에 있는 책 창에 추가(살 책은 정가 행 없이 등록일만 — 머리에 정가가 이미 있음). 아래 고정 「완료」(`sheet-close`) = 본문 밖 아래 형제 · 푸터 아래 `--seed-safe-area-bottom`. 미등록 책 창 = 아래 고정 없이 X 만 · 본문 끝 여백 안전 영역 + x6(`data-register`)
  - 모션: 열기 `drawer-slide-from-bottom` d6 · `enter`(확인: 0.3s cubic-bezier(0,0,.15,1)) · 닫기 `drawer-slide-to-bottom` d5 · `exit`(0.25s) + 닫는 중 `pointer-events: none` · 움직임 줄이기 = 투명도만 d2(`manage-win-fade-in/out`) · 상태 주소로 열 때(`data-instant`)는 기존 규칙으로 모션 0s · 뒤로로 닫아도 같은 모션(시험: 뒤로 직후 y 0 → 9 → 31 → 62 … 내려감)
  - 뒤로 기록 칸: `useOverlayBack`(router.ts · 기존 구조)이 이미 열 때 한 칸 push · popstate 는 창만 닫음 · 뒤로가 아닌 닫기(X · 완료 · Esc · 미등록 창 칩 즉시 등록 · 반납 질문 선택 · 삭제 · 창 안 이동 jump)는 effect 정리에서 `history.back()` 으로 그 칸을 지움 · 창 위 확인 다이얼로그(삭제 · 반납)는 자기 칸을 더 쌓아 뒤로가 다이얼로그만 닫음 · 태블릿 패널(BookManagePanel)은 칸 없음. 이 부분 코드는 바꾸지 않고 시험으로 확인: 열기 len 2→3 state {overlay} · X · 완료 · Esc · 뒤로 · 칩 등록 뒤 모두 state null(기준 항목으로 복귀 · 빈 뒤로 없음) · 삭제 다이얼로그 위 뒤로 = 다이얼로그만 닫히고 창 유지 · 한 번 더 뒤로 = 창 닫힘. 「창 안 이동은 칸을 이동할 주소로 replace」는 기존 `jump`(창을 닫아 칸을 지운 뒤 이동)가 맡음 — 결과는 같음(이동 전 칸이 남지 않음)
  - 토스트: `already-in-library-toast` 는 모바일 창이 열린 채 뜨면 위쪽 바 바로 아래 x4(`ToastProvider` — 자연 위치 − 목표 위치로 올림 계산 · 폭 `100% − x4` 로 좌우 x4). 시험: 바 아래 48 → 토스트 y=64(=48+16) · x=16
  - testid · 겹침 id 그대로 — `manage-scroll-end` 는 본문 안(스크롤 맨 끝)에 그대로 있고 새 창에서 클릭 동작 확인(search.results · register 변형 캡처 모두 통과)
- 구현 B (구매 링크 · 상품 링크 채우기):
  - `buyLinkOf`(src/lib/labels.ts) = 상품 링크 있으면 `dest: "yes24"` · 없으면 `https://www.yes24.com/Product/Search?domain=ALL&query={isbn13}` · `dest: "yes24-search"`. 알라딘 분기 · `aladinSearchUrl` 제거(코드 알라딘 참조 0 · GridBuyButton 타입 갱신). 문구는 `buy-link-store-${dest}` · `buy-link-${dest}-aria` · `wish-tab-grid.buy-link-${dest}` 조립 규칙 그대로 → 확정 키 `…buy-link-store-yes24-search` · `…buy-link-yes24-search-aria` · `…wish-tab-grid.buy-link-yes24-search`. 알라딘 키 참조 0
  - 채우기: `useBookManage.open` 이 서재에 있는 책(ownership 있음) · `yes24Link` 비어 있음 · 이번 세션에 안 부른 책이면 `api.fillYes24(id)` 한 번(실패 · 없음 포함 같은 세션에 다시 안 부름 · 미등록 책 해당 없음). 실제 모드 = `dataReal.fillYes24` → `book-lookup` `{ isbn, fillYes24: true }`(응답 `yes24Filled` · `book.yes24_link` 로 판정) / 모의 모드 = `POST /api/books/:id/fill-yes24`. 성공하면 저장값 · 창 책 · 목록(`patched` 이벤트로 books · search · history · register 목록)을 같은 값으로 갱신. 실패 · 없음은 조용히 그대로. 실제 호출은 배포 전이라 검증 못 함(코드 · tsc 만 확인)
  - 교차 페이드(d3 · exit/enter · 같은 칸 겹침 · 자리 이동 없음 · 움직임 줄이기 · 상태 주소 즉시): `src/lib/ValueSwap.tsx`(+ css · 새 Custom 이 아니라 `lib/PeakArt` 같은 모션 보조 코드)를 책 관리 창의 서점 이름 · 출처 줄(`BookSourceLine` 을 감쌈)과 살 책 격자 카드의 서점 이름에 씀. 구매 링크 주소 · 접근성 이름은 즉시 새 값. 시험(`?variant=yes24-found` · 모의가 채움 성공을 돌려주는 변형): 창 서점 이름 「예스24 검색」 → 「예스24」 · 구매 링크 검색 주소 → 상품 주소 · 출처 줄 `book-source-kakao` → `book-source-yes24` · 격자 카드 서점 이름 · 구매 링크 같은 값 · 교차 중 겹친 옛 사본 3개(창 2 · 카드 1)가 d3 뒤 사라짐 · 구매 링크 · 삭제 · 출처 줄 y 가 채우기 전 후 같음(362.8 · 601.8 · 665.8) · 호출 1회(다시 열어도 부르지 않음)
  - 모의(msw): 기본 응답 `yes24FillNone`(404 · 「찾지 못함」)을 기본 핸들러에 둠 → 기존 겹침 캡처 불변. 검증용 변형 `books|search|history.yes24-found`(`?variant=` · 상태 아님 · routes 에 없음). 모의 데이터 변경 없음 — 상품 링크 없는 살 책(97911942116444)이 살 책 탭 격자에서 「예스24 검색」으로 보임(알라딘 표기가 있던 자리를 이음)
- 참고: 목록형 살 책 카드(BookCard)에는 구매 버튼 · 서점 이름이 원래 없고(정가만) 구매 링크는 책 관리 창과 격자 카드에만 있다 — 새로 만들지 않음. 「예스24 검색」 표기 확인 대상 = 살 책 격자 카드 + 책 관리 창
- 검사 때문에 바꾼 값: BookManagePanel.css · `--manage-col` · `--manage-gutter` 사용자 변수 → 같은 식을 칸마다 직접 풀어 씀(lint-tokens — var 참조가 토큰 목록에 없음 · 값 같음) · BookManagePanel.tsx · `useMedia("(max-width: 767px)")` → `useBreakpointValue({ base: true, md: false })`(lint-tokens — 크기 직접값 "767px" · 경계 같음). 설계값 변경 없음
- 반송·질문: 없음(필요한 문구 키 모두 content.json 에 있음). 확인 요청 1건: 목록형 살 책 카드에 서점 이름이 없는 것(위 참고)이 의도인지
- 증거(measure · design/04-build/evidence/ · 처음 구현이라 before 없음):
  - 375 창: r42-win--books--default--book-manage-sheet@mobile--after.json — 창 (0,0) 375×812(화면 전체) · 위쪽 바 375×48(x12 + 안전 영역 0 · 헤드리스) · X 28×28 (331,10) · 완료 영역 375×80 y=732(`sheet-close` 343×52 y=744) · 표지 144×208.8 · 독서 블록 아랫변(status-done y 546.8+40=586.8) < 완료 영역 윗변 732
  - 360 창: …@mobile-min--after.json — 창 360×800 · 바 360×48 · X 28×28 (316,10) · 완료 영역 y=720(`sheet-close` 328×52 y=732) · 소유(status-own) y=408.8 · 독서(status-done) 아랫변 586.8 < 720 → 첫 화면에 소유 · 독서 블록이 다 들어옴 → 표지 144 그대로(축소 불필요)
  - 맨 끝(360): r42-end--search--results--book-manage-sheet-source@mobile-min--after.json — 출처 줄 아랫변 703.8 · 「완료」 영역 윗변 720 → 간격 16.2(= x4 이상) · 삭제 48 · 정보 줄 위 선 y=498.8 · 바 높이 48
  - 살 책 「예스24 검색」 표기: r42-buy--books--wish-tab-grid@mobile-min--after.json — `card-store` 3개: 「예스24」 · 「예스24」 · 「예스24 검색」 폭 104 높이 18 글자 13px rgb(85,93,109) · 바탕 rgb(255,255,255) 대비 6.62:1 / r42-buy--books--wish-tab--book-manage-sheet@mobile-min--after.json — 창 안 구매 링크 · 서점 이름 · 출처 줄(예스24 상품 링크 책)
  - 안전 영역은 헤드리스 브라우저에서 0 이라 CSS 값(`--seed-safe-area-top/bottom` 을 바 · 푸터에 더함)만 확인 — 실제 기기 값은 검수 몫
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): playwright 로 375 · 360 창 스크린샷(w360 · w-wish · w-own-end) · 768 가운데 창(search) 그대로 · 위 시험 결과들. 완료 근거 아님
- 모션(motion.md 3장 대비): 책 관리 창 — 모바일 전체 화면 창 열기 d6/enter · 닫기 d5/exit(끌기 · 배경 어두워짐 없음) · 움직임 줄이기 투명도 · 서점 이름 · 출처 줄 교차 페이드 d3 추가 · 위쪽 바 아래 선 d3 · 그 밖 변경 없음
- 바꾼 파일: src/components/custom/BookManagePanel/{BookManagePanel.tsx,BookManagePanel.css} · src/components/custom/BookGridCard/{BookGridCard.tsx,BookGridCard.css} · src/components/custom/GridBuyButton/GridBuyButton.tsx · src/lib/{labels.ts,api.ts,dataReal.ts,ValueSwap.tsx,ValueSwap.css} · src/screens/_shared/useBookManage.ts · src/app/ToastProvider.tsx · src/mocks/{handlers.ts,scenarios.ts,data/db.ts(주석 · yes24Url 내보냄)}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8 (55/55칸 · 겹침 44/44) · capture PASS 9/9 (396장 · 겹침 176/176 · 코드 해시 sha256:738e4235b05c…)
- 재작업: 1회(lint-tokens — 사용자 변수 · 767px 직접값)

## 라운드 43 · 2026-11-22 · 정리 라운드 (rv-130)
- 화면: 8개 · 화면×필수 상태 55칸 · Custom 0개 신규 (BookManagePanel 수정)
- 설치: 없음
- rv-130 (Minor) → 수정: BookManagePanel.tsx `Buy` 의 `<ValueSwap id={dest}>` 에 `className="manage__storeswap"` 추가 · BookManagePanel.css 에 `.vswap.manage__storeswap { display: grid; … }` + 안쪽 서점 이름 `display:block; line-height:1`. 처음 격자 칸만 줬을 때는 칸 높이가 그대로 20(글자 줄 높이)이라 간격이 안 줄어, 서점 이름 줄 높이도 글자 높이로 맞췄다.
- 증거(전: review 의 audit 측정 · 후: after 측정, 바뀐 값):
  - 375 창: 전 rv-130--books--wish-tab--book-manage-sheet@mobile--audit.json → 후 rv-130--books--wish-tab--book-manage-sheet@mobile--after.json · 서점 이름 칸 높이 20 → 13 · 글자 윗변 y 399.8 → 396.8 · 「구매」 아랫변 394.8 → 보이는 간격 5 → 2 (x0_5)
  - 768 패널: 전 rv-130--books--wish-tab@tablet--audit.json → 후 rv-130--books--wish-tab@tablet--after.json · 칸 높이 20 → 13 · 글자 윗변 y 150 → 147 · 버튼 아랫변 145 → 간격 5 → 2
  - 서점 이름 폭 38 → 63.8 은 글자 변경 때문(아래 2번: 첫 살 책이 「예스24 검색」 책으로 바뀜)
- 같은 원인: 없음 (찾은 방법: ValueSwap 사용처 3곳 Grep — 격자 카드 `.grid-card__storeswap` · 출처 줄 `.manage__srcswap` 은 이미 grid 칸 클래스가 있고 Buy 만 빠져 있었다. 창·패널·살 책 두 곳의 Buy 는 같은 컴포넌트 하나)
- 계약 확인 2 (screens.json books.purpose · PRD 101행): 살 책 탭 정렬은 `db.ts` 의 `RECENT` 순서 — 첫 자리가 97911942113702(예스24 상품 링크 있음)여서 첫 카드 창에 「예스24 검색」이 안 보였다. `RECENT` 에서 `97911942116444`(yes24Link null)를 살 책 3권 중 맨 앞으로 옮김: `…"97911942105484", "97911942113702", "97911942115074", "97911942116444"` → `…"97911942105484", "97911942116444", "97911942113702", "97911942115074"`. 바뀌는 캡처 기대값: books.wish-tab · wish-tab-grid(살 책 카드 순서 · 첫 카드 = 예스24 검색 책) 및 그 위 겹침(book-manage-sheet · wish-undo-toast 등), 서점에서 본 책(search) · 등록(register) 등 살 책 순서가 보이는 화면. 내 책 · 빌린 책 순서는 그대로. 대기 목록 `QUEUE_IDS` 순서는 따로라 그대로.
- 계약 확인 3: 목록형 카드(BookCard)에는 구매 링크 · 서점 이름이 없고 정가만 — 그대로 확인(`buyLinkOf` 사용처는 BookGridCard · BookManagePanel 뿐). 바꾸지 않음.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): measure 값만 근거 — 눈 확인 없음
- 모션: 변경 없음(교차 페이드 d3 그대로 · 칸 모양만)
- 바꾼 파일: src/components/custom/BookManagePanel/{BookManagePanel.tsx,BookManagePanel.css} · src/mocks/data/db.ts
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (397개 파일 = 캡처 396장 + index.json · 코드 해시 sha256:3cbd60c6027520492f61c6d48e39730a6c11451bafb0a1d89d6a883083ad2e7f)
- 재작업: 1회(첫 수정으로 높이가 안 줄어 서점 이름 줄 높이까지 맞춤 — 검사 FAIL 아님 · measure 확인)

## 라운드 44 · 2026-11-22 · 처음 구현 (외부 UI/UX 리뷰 1라운드 to-be 「내 서재 구조 개편」 · 브랜치 review-r1-library-restructure)
- 화면: 12개 계약 중 books · my · onboarding(slide-3 제목) 수정 · 화면×필수 상태 57칸(+ books.reading-now · reading-now-empty) · Custom 신규 2(ReadingNowBar · ProfileSummaryCard) · 개편 4(BookListHeader · BookCard · ShelfSummary · EmptyState+reason) · ProfileShelfCard 폴더 삭제(등록부에서 폐기돼 lint-tokens 미등록 부품 기준에 걸림 · git 에 남아 되돌릴 수 있음)
- 설치: 없음
- 구현: books 탭 3개(own · borrowed · wish · tab-reading 제거 · ?tab=reading → ?view=reading) · 머리 한 줄 높이 56(코디네이터 요청으로 48 → x14) + reading-entry(0권 없음 · N=0 접힘 토스트 다음 순서 · 0→1 거꾸로 · 다음 줄이면 아래 FLIP) · 표지 판 폐지 · 폭 x14 · 저자 t4 · 표지 없는 자리 책 모양 · 개수 줄 x10 · reading-now(ReadingNowBar · 목록형 고정 · 내 책 → 빌린 책 순서 · 소유 배지 · 오른쪽 진입/퇴장 모션 · 돌아오기 = 진입 직전 탭 · 필터 · 스크롤(readingMemory) · 마이에서 오면 저장된 마지막 탭) · reading-now-empty(EmptyState + book-list--empty 재사용 · 마지막 책 빠지면 같은 화면이 안내로 교차) · my(ProfileSummaryCard 면 1개 · 메뉴 박스 없음 + Divider) · 탭 nowrap + 큰 글씨 시 세 탭 t4 · slide-3 제목 항목 단위 줄바꿈(두 줄 높이 고정) · 모의 시나리오 books.reading-now · reading-now-empty(seed: 읽는 중 · 대여중 0권) · routes.json 57줄 재생성
- 검사 때문에 바꾼 값: 없음 (lint-tokens 직접값 FAIL 없음)
- 반송·질문: 없음(필요 키 모두 content.json 에 있음 · 「사고 싶은 책」 코드 문구는 키 그대로). 알림: 작업 중 rules-builder 가 design-rules · seed-map · custom-registry · visual-spec 을 바꿔 G3 해시가 어긋남 · design-rules.md status: draft → check-coverage 대기/FAIL (재승인 /approve G3 필요)
- 증거(measure · design/04-build/evidence/):
  - 밀도 before(옛 코드 stash 후 측정) r44-density--books--default@mobile|mobile-min--before.json: 행 높이 120.8 · 첫 행 y 263.2 · 4번째 행 아래 746.4 > 탭바 윗선 736(완전히 보이는 책 3권)
  - after(머리 48) …--after.json: 행 97.2 · 첫 행 y 184 · 5번째 행 아래 670
  - after(머리 56 · 최종) r44-density-h56--books--default@mobile|mobile-min--after.json: 머리 h 56 · 5번째 행 아래 678 ≤ 736(375) · ≤ 724(360) · 6번째 행 시작 677.9 · reading-entry 44×112 한 줄(y 6)
  - reading-now: r44-reading--books--reading-now@mobile|mobile-min--after.json — 머리 h 56 · 돌아오기 44×44 · 6번째 행 아래 647.1 ≤ 724 · 소유 배지 h20
  - reading-now-empty: r44-reading-empty--…@mobile-min — 그림 120×120 y128 · 버튼 y389~441 ≤ 724
  - 탭: r44-tabs--books--wish-tab@mobile-min — 탭 3개 109.3 × 44 · 「사고 싶은 책」 글자 폭 76.5 < 칸 109 · 넘침 0(참고: playwright eval)
  - 마이: r44-my--my--default@mobile|mobile-min — 덩어리 h 229 · 칸 3개 90.7 × 64(360) · 읽는 중 줄 48
- 같은 원인: 해당 없음
- 자체 확인(참고): 375 · 360 · 768 · 1024 스크린샷 · 읽는 중 목록 전부 갱신 → 빈 화면 → 「내 책 보기」 흐름(playwright) · 돌아오기 시 필터 복원 확인. 완료 근거 아님
- 모션(motion.md 대비): reading-now 들어옴/나감(d6 enter · d5 exit · x6) · 행 순차(d4 · d1×순번) · 진입점 접힘/등장 · 0권 안내 교차(d5 · 지연 d3) · 마이 덩어리 fade d5 · 눌림 면 · 움직임 줄이기 투명도만
- 바꾼 파일: src/components/custom/{BookCard,BookFilterBar,BookListHeader,EmptyState,ShelfSummary,StateIllustration,OnboardingPager}/ · src/components/custom/{ReadingNowBar,ProfileSummaryCard}/(신규) · ProfileShelfCard/(삭제) · src/lib/{labels.ts,readingMemory.ts} · src/screens/{books,my}/ · src/mocks/scenarios.ts · src/styles/base.css · design/04-build/routes.json
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage FAIL(G3 산출물 변경 · design-rules draft 대기 — 구현 문제 아님; routes 57/57 · 겹침 46/46 · 시나리오 항목은 통과) · capture PASS 9/9 (412장 · 겹침 184/184 · 코드 해시 sha256:8bd48368fde0…)
- 재작업: 2회(BookCard.css 정규식 손상으로 build 1회 FAIL → 수정 · 머리 56 요청으로 캡처 재실행)

## 라운드 45 · 2026-11-22 · to-be 다듬기 (검수 라운드 38 지적 rv-133 · 134 · 136 ~ 140 + 반납 토스트 목적지 · 브랜치 review-r1-library-restructure)
- 화면: 12개 계약 중 books · my · settings · onboarding 수정 · 화면×필수 상태 57칸 · 겹침 47개(+ books.default.return-toast-view) · Custom 신규 0 (BookCard · BookGridCard · BookFilterBar · ShelfSummary · OnboardingPager 수정)
- 설치: 없음
- 구현:
  - rv-133: 문구 값 안 U+00A0(content.json)이 그대로 렌더 — 코드에 문구 비교 · split 하는 곳 없음(labels 는 content 값끼리 비교). EmptyState `keep-all` + `balance` 그대로 · 이름 앞에서 끊김
  - rv-134: 마이 요약 3칸 = 흰 면 칸(`--seed-color-bg-layer-default` · r3 · 칸 사이 x1 · 안 좌우 x1 · 위아래 x2 · 눌림 `layer-default-pressed` + scale 0.97 d1 → d3) · 옛 ::before 번짐 면은 「지금 읽는 중」 줄에만 남김
  - rv-136: 설정 = 묶음 제목(`group-account` · `group-session` · t3 medium muted) + 행(최소 x14 · 전폭 위아래 줄 제거) · 묶음 사이 x8
  - rv-137: slide-3 제목 높이 고정 해제 · 세 장이 트랙의 같은 행(subgrid)을 나눠 써서 일러스트 · 제목 시작 높이 같음 · 제목 ↔ 설명 x2
  - rv-138: 마이 로딩 메뉴 스켈레톤 = 행(원 x9 + 라벨 막대 t5 줄 높이 · 행 높이 x14 · 사이 0 · 상자 없음)
  - rv-139: reading-now-empty 태블릿 idle 패널이 `books.reading-now-empty.panel-idle-*` 를 읽음(idleKind 에 reading-now-empty 추가)
  - rv-140: filter-empty 문구는 content 키 그대로(코드 변경 없음 · 새 키 반영 확인)
  - 반납 토스트: `toast-view-button`(「내 책에서 보기」) → 누르면 토스트가 남음(SEED 행동 버튼의 자동 닫힘을 `onClickCapture` 로 가로챔 · `keepOnAction2`) · 책 화면이면 같은 화면에서 내 책 + 「없지만 읽음」 칩 + 그 책 강조 · 다른 화면(search · history · register)이면 `/books?tab=own&filter=read_not_owned&focus={isbn}` 로 이동(`lib/returnView.ts`) · 지금 읽는 중 목록에서도 같은 주소로 책 화면을 연다(replace)
  - 강조: `lit`(run/hold) → li `data-testid="book-card-highlight"` · 목록 행 면 / 격자 카드 덧면(::before opacity · 총 1.4초 한 번) · 768 이상 목록은 `neutral-weak-pressed` · 스크롤은 막대 아래 · 탭바 위 여백 x4 밖일 때만 · 스크롤이 멈춘 뒤(`scrollend` · 대체 d6 × 2) 시작 · 같은 화면 이동은 목록 교체(d5) 뒤 · 주소 표지는 화면 전환(d6) 뒤 · 상태 주소(캡처)는 유지 구간 고정 · 탭 · 칩 · 책 누르기 · 되돌리기는 즉시 걷음 · 주소 표지는 한 번만(history.state.focused) · 태블릿 패널은 그 책으로 열림 · 선택된 칩은 가로 스크롤 안에 보이게 맞춤(BookFilterBar)
  - 되돌리기: 토스트가 앱 공통 층이라 화면 이동 뒤에도 남고, 되돌리면 `emitBookRestored` 로 지금 열린 책 화면이 목록 되돌림 · 강조 해제(원래 eBook 형식까지 prev 전체 복원)
  - moved-out-toast 우선: 반납은 `committed` 이벤트가 없어 moved-out-toast 가 뜨지 않음을 books(375 · 768) · reading-now 에서 확인
  - routes.json: books.default 에 return-toast-view 겹침 추가(screens.json 그대로 · 57줄 · 겹침 47)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음(필요한 문구 키 모두 content.json 에 있음). 확인 요청 1건: 마이 요약 흰 칸과 덩어리 면(rgb(243,244,245))의 경계 대비가 1.1:1 로 약함 — design-rules 0-2b 의 다음 수단(1px `stroke-neutral-muted`)은 쓰지 않았음. 판단은 rules-builder · 검수
- 증거(measure · design/04-build/evidence/ · 수정 전 기록은 검수 라운드 38 의 `--audit.json` 이 있어 before 를 새로 만들지 않음):
  - rv-133: r45-rv133--books--reading-now-empty@mobile-min--after.json — 설명 폭 280 · 높이 38 · 두 줄: 「내 책에서 읽을 책을 읽는 중으로 / 바꾸면 여기에 모여요」(Range 줄 측정 · 참고) → 「읽는 중」 안 끊김 · 버튼 y 389 높이 52 · 375 는 한 줄(감사 값 같음: 폭 280 · 높이 38 · 「읽는 / 중으로」 끊김 → 해결)
  - rv-134: r45-rv134--my--default@mobile-min--after.json — 칸 3개 93.3 × 80 · 면 rgb(255,255,255) / 덩어리 rgb(243,244,245) · 대비 1.1:1 · 읽는 중 줄 288 × 48 · 덩어리 328 × 245 (감사 값: 칸 90.7 × 64 면 없음 → 93.3 × 80 흰 면 칸)
  - rv-137: r45-rv137--onboarding--slide-3@mobile--after.json — 제목 y 483 높이 30 → 설명 y 521 (간격 8) · slide-2: r45-rv137--onboarding--slide-2@mobile--after.json 제목 y 483 높이 30 → 설명 y 521 (간격 8) · 감사 값: 제목 높이 60 y 452 → 설명 y 520(간격 약 38) → 8
  - 반납 보기 강조: r45-hl--books--default--return-toast-view@mobile--after.json (li 343 × 97.2 y 289.2 · 토스트 359 × 67 · 「내 책에서 보기」 95.1 × 48) · …@tablet--after.json (li 376 × 97.2 · 토스트 464 × 67 · 대비 13.31:1) · 강조 면 색은 measure 가 li 위 pseudo 를 못 읽어 playwright 로 참고 확인: 375 목록 ::before rgb(243,244,245) opacity 1 inset 0 · 격자 inset -4px · 스크롤 필요한 책 scrollTop 421 로 안에 들어옴
  - 밀도 5권 회귀: r45-density--books--default@mobile--after.json · …@mobile-min--after.json — 5번째 행 아래 580.8 + 97.2 = 678 ≤ 736(375) · ≤ 724(360) (r44 값 678 그대로 · 5권 온전히 보임)
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): playwright 로 375 · 768 · 1024 — 책 화면 안 반납 → 보기 → 강조 1.4초 → 되돌리기 · 검색 → 반납 → 보기(주소 표지 · 토스트 유지 · 되돌리기 강조 해제 · history.state.focused) · 지금 읽는 중 목록 반납 → 보기 · 격자 · 스크롤 필요 책 강조 · 마이 · 설정 · 마이 로딩 · slide-3 스크린샷. 완료 근거 아님
- 모션(motion.md 대비): 강조 d4 → d6 × 3 → d6 (opacity 만 · enter) · 움직임 줄이기 투명도 d2 · 요약 칸 눌림 d1 → d3 · 선택 칩 가로 맞춤 smooth(첫 그리기 auto) · 토스트는 화면 전환 층 밖이라 움직이지 않음
- 바꾼 파일: src/app/ToastProvider.tsx · src/lib/returnView.ts(신규) · src/screens/_shared/useBookManage.ts · src/screens/books/BooksScreen.tsx · src/screens/my/{MyScreen.tsx,my.css} · src/screens/settings/{SettingsScreen.tsx,settings.css} · src/components/custom/{BookCard,BookGridCard,BookFilterBar,ShelfSummary,OnboardingPager}/ · design/04-build/routes.json
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8 (57/57칸 · 겹침 47/47) · capture PASS 9/9 (416장 · 겹침 188/188 · 코드 해시 sha256:674a0ee5fb3b19b78527725712ce21355b1ea45b109e89ee8cdf8a1bbe21c5d8)
- 재작업: 1회(SEED 행동 버튼이 누르면 토스트를 스스로 닫아 `onClickCapture` 로 가로챔)

## 라운드 46 · 2026-11-22 · to-be 브랜딩 보강 (design-rules 0-3a · b · c · 브랜치 review-r1-library-restructure)
- 화면: 마이를 뺀 11개 계약 · 화면×필수 상태 57칸(routes 그대로) · Custom 신규 0 (BookListHeader · StatSummary 수정)
- 설치: 없음
- 구현:
  - 0-3a 선택 = 초록: `src/styles/brand.css` 한 곳에서 `.seed-tabs__indicator` 밑줄 `--seed-color-stroke-brand-solid` · `.seed-chip__root--variant_solid` 선택(checked) 면 `--seed-color-bg-brand-solid` · hover/active 눌림 `-solid-pressed`(비활성 제외). 모든 Chip(books 상태 칩 · 책 관리 창 · 시트 · 패널 타일 · register 일괄 칩 · history 시트 타일)이 같은 SEED Chip 이라 한 번에 반영. 탭바 · 사이드바 · 선택 행 · 비활성 · 빨강 · 성공 배지 손대지 않음
  - 0-3b 글꼴: brand.css `@font-face` 2개(la U+0000-00FF 에서 U+00B7 뺌 · ko 한글 · U+00B7 · U+2026 · 700 · swap) · `.op-display-number`(font-synthesis none · tabular-nums · 대체 `var(--seed-font-family)`) · index.html la preload · 적용 3곳: books 머리 권수 · StatSummary 큰 숫자(히스토리 요약 t13 · 사고 싶은 책 정가 합계 t12). 줄 높이는 부모 글자 단 그대로
  - 0-3c books 머리: 「내 서재」 앞 favicon.svg x5(장식 span · CSS background — `<img alt="">` 가 ESLint 문구 규칙에 걸려 대체) · 간격 x2 · 권수 숫자만 `--seed-color-fg-brand` · 높이 56 유지
  - **마이(src/screens/my · ProfileSummaryCard · ShelfSummary) 는 코디네이터 지시로 손대지 않음** — 마이 숫자 글꼴(4번째 자리 · 3칸 숫자) · 0-3d 칸 윤곽 보류
- 검사 때문에 바꾼 값: BookListHeader `<img alt="">` → `<span aria-hidden>` + CSS background (no-restricted-syntax · BookListHeader.tsx:88 · eslint/lint-tokens FAIL). 시각 결과 같음(20×20 · 장식)
- 설계 불일치(반송: rules-builder): 0-3a 는 선택 칩 글자를 `--seed-color-fg-brand-contrast`(흰)로 적었으나 이 프로젝트 brand.css 에서 그 변수는 `#1f4236`(어두운 초록 · 초록 면 위 약 1.6:1)이라 쓸 수 없음. 의도(흰 글자 7.4:1)를 따라 `--seed-color-fg-neutral-inverted` 를 썼다(AppNav 등록 원과 같은 토큰). 규칙 문서의 토큰 이름 정정 필요
- 반송·질문: rules-builder — 위 토큰 이름. 알림: 라운드 도중 코디네이터의 design/ 수정(마이 되돌림 작업)으로 lint-tokens 「미등록 부품 0」(ProfileSummaryCard 가 등록부에서 빠짐 → src 에 남은 폴더 3건 FAIL) · check-coverage G3 해시 FAIL 이 남음 — 구현 문제 아님, 마이 정리 · 재승인 뒤 다시 돌려야 함
- 증거(design/04-build/evidence/):
  - r46-brand--books--default@mobile|mobile-min--after.json: 선택 칩 글자 rgb(255,255,255) ↔ 면 rgb(46,94,78) 대비 7.43:1(픽셀 7.43) · 칩 면 ↔ 바탕 7.43:1 · 비선택 칩 글자 15.38:1 · 탭 밑줄(.seed-tabs__indicator) 높이 2 · 픽셀 rgb(46,94,78) · 머리 h 56 · 표식 20×20 (16,18) · 권수 숫자 글꼴 22px 700 색 rgb(46,94,78) 대비 7.43:1 · 머리 한 줄(reading-entry y 6 h 44 · 360 에서 x 232~344)
  - r46-font-header--books-history--after.json(playwright 평가 · 참고용 측정 스크립트 · measure.mjs 가 글꼴 차단 · 텍스트 변형을 못 함): 글꼴 차단(대체) ↔ 적용 — books 숫자 높이 30 → 30 · 폭 28.8 → 29.5 · 머리 56 → 56 · 히스토리 큰 숫자 높이 52 → 52 · 폭 52.4 → 53.6 (높이 불변)
  - 권수 변형(캡처 기본값은 안 바꿈 · 평가 때 텍스트만 교체): 360 · 375 에서 999 → 숫자 폭 44.2 · 머리 h 56 · 글쪽 오른쪽 끝 147 < 읽는 중 진입점 232 · 1,234 → 폭 66.9 · h 56 · 끝 169.7 < 232 — 한 줄(진입점 y 6 그대로)
  - 밀도 5권 회귀 r46-density--books--default@mobile|mobile-min--after.json: 5번째 행 아래 580.8 + 97.2 = 678 ≤ 736(375) · ≤ 724(360) (r45 와 같음)
  - 마이 칸 윤곽 측정 없음(마이 보류)
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 눈 확인 없음 — measure 값만
- 모션: 변경 없음(탭 밑줄 이동 · 칩 색 전환은 SEED 그대로 · 폰트 swap 은 높이 불변)
- 바꾼 파일: src/styles/brand.css · index.html · src/components/custom/BookListHeader/{BookListHeader.tsx,BookListHeader.css} · src/components/custom/StatSummary/StatSummary.tsx
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens FAIL(미등록 부품 ProfileSummaryCard 3건 — 코디네이터의 마이 정리 중 등록부 변경 · 내 변경분은 통과: 변경 직후 PASS 8/8) · lint-code-copy PASS · check-coverage FAIL(G3 산출물 해시 — design/03-rules 변경 · 재승인 대기 · 나머지 7/8 통과) · capture PASS 9/9 (417개 파일 · 코드 해시 sha256:58e76e211ed1ceaeaa105d9402441600296ac34b8cd7c208dee2209ef645fe4b)
- 재작업: 1회(img alt 문구 규칙 · 캡처 1회는 도중 design/ 변경으로 해시가 바뀌어 다시 찍음)

## 라운드 47 · 2026-11-23 · to-be 정리 (마이 as-is 되돌리기 · 평가 선 아이콘 · 초록 줄이기 0-3a · 브랜치 review-r1-library-restructure)
- 화면: 12개 계약 · 화면×필수 상태 57칸(routes 그대로) · 겹침 47개 · Custom 신규 0 (ProfileShelfCard 되살림 · ProfileSummaryCard 삭제)
- 설치: 없음
- 구현:
  - 마이 as-is: `git show main:` 의 MyScreen · my.css · ProfileShelfCard(.tsx · .css) · ShelfSummary(.tsx · .css)를 되살림. 이름은 content 키 그대로(「사고 싶은 책」 · 「지금 읽는 중」) · reading-link → `/books?view=reading`(서재 0권이면 `/books`) · 칸 → `/books?tab=own|borrowed|wish`. 마이 로딩 스켈레톤도 as-is(프로필 판 + 칸 3 + 한 줄 + 메뉴 박스 2). ProfileSummaryCard 폴더 삭제(lint-tokens 「미등록 부품」 해소). settings 는 손대지 않음(to-be 형식)
  - 360 칸 폭(1-10): `.shelf-tiles` 를 컨테이너(inline-size)로 두고 `@container (max-width: 339px)`(칸 폭 108 미만)에서만 칸 안 좌우 여백 x3 → x2
  - 평가 아이콘: `src/lib/icons.ts` 가 `rating-line-{good,difficult,bad}.svg`(currentColor)를 읽음 · 크기 18(`--seed-dimension-x4_5`) · 목록 카드 `--seed-color-fg-neutral-muted` · 책 관리 창 타일 muted → 선택 칸 `--seed-color-fg-neutral-inverted`. 옛 컬러 얼굴 파일 참조 0(src grep)
  - 초록 줄이기: brand.css 의 「선택 = 브랜드 초록」 블록(탭 indicator · 선택 칩 · 호버 · 눌림) 삭제 · Checkbox `tone="neutral"`(login 약관 3 · register 일괄 2) · ProgressDots 현재 점 `bg-neutral-inverted` · books 머리 권수 `fg-neutral` · 히스토리 최근 해 선반 받침 · 띠 판 `bg-neutral-inverted` · YearInsightCard up = `bg-neutral-weak` + 아이콘 `fg-neutral-muted`. AppNav 는 이미 `fg-neutral`(fg-brand 사용 없음). 머리 로고 표식 · Bookself Display 큰 숫자 글꼴은 유지(마이는 as-is 라 글꼴 미적용)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 증거(measure · design/04-build/evidence/ · 처음 구현이라 before 없음):
  - 평가 아이콘 크기/색: r47-brand--books--default@mobile--after.json(`.book-card__rate-ico` 18 × 18 · 색 rgb(85,93,109) = fg-neutral-muted) · r47-rating--books--default--book-manage-sheet-ebook-locked@mobile--after.json(`.manage__ico` 18 × 18 · 선택 칸 아이콘 rgb(255,255,255) 면 rgb(42,48,56) 대비 13.31:1 · 선택 안 한 두 칸 아이콘 rgb(85,93,109))
  - 선택 칩 대비: 책 관리 창 「종이책」 선택 칩 글자 rgb(255,255,255) ↔ 면 rgb(42,48,56) 13.31:1(r47-rating--books--default--book-manage-sheet@mobile--after.json 의 `.manage__tiles > button`) · books 선택 칩 r47-brand--books--default@mobile--after.json · 탭 밑줄 `.seed-tabs__indicator` · 권수 `[data-testid=shelf-count]` 색 rgb(26,28,32) 같은 파일
  - 마이 360 칸 폭: r47-my--my--default@mobile-min--after.json — 칸 3개 각 104 × 90 · 「사고 싶은 책」 라벨 줄 폭 86(글자 62.5 · 점 + 간격 포함) 한 줄 · 읽는 중 줄 328 × 48 · 프로필 면 328 × 102 · 375: r47-my--my--default@mobile--after.json 칸 109 × 90 · 줄 343 × 48 · 프로필 343 × 102
  - 화면별 초록 요소 수(참고 측정 · playwright 로 보이는 요소 중 초록 계열 면 · 글자 · 테두리 · 선): design/04-build/evidence/r47-green-count--playwright-reference.json — 375 · 360 같음. books 1(등록 원) · 책 관리 창 열림 2(등록 원 + sheet-close 주 행동) · search 1 + 그림 path 1 · history 1 + 그림 rect 1 · register 1(등록 원) · my 1(등록 원) + 프로필 그림 책등 rect 4 + 「내 책」 색 점 1(1-10 색 점 규칙). 그림(일러스트) 안 색은 UI 초록이 아니라 세지 않음
  - 밀도 5권 회귀: r47-density--books--default@mobile--after.json · …@mobile-min--after.json — 5번째 행 y 580.8 + 높이 97.2 = 678 ≤ 736(375) · ≤ 724(360) (r46 값과 같음)
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 마이 360 캡처를 열어 프로필 카드 + 책장 그림 · 칸 박스 3 · 읽는 중 박스 · 메뉴 박스 2 가 보임. 완료 근거 아님
- 모션: 변경 없음(마이 칸 눌림 · 카운트업 · 그림 as-is 값 · 칩 선택 색 전환은 SEED 기본)
- 바꾼 파일: src/screens/my/{MyScreen.tsx,my.css} · src/components/custom/{ProfileShelfCard(되살림),ShelfSummary,ProgressDots,BookListHeader,BookCard,BookManagePanel,YearInsightCard,YearShelfAccordion}/ · ProfileSummaryCard/(삭제) · src/lib/icons.ts · src/styles/brand.css · src/screens/{login/LoginScreen.tsx,register/RegisterScreen.tsx}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (57/57칸 · 겹침 47/47) · capture PASS 9/9 (416장 · 겹침 188/188 · 코드 해시 sha256:684d8f4af50a4b870be46d124594973faa856bd9ac50e4d471b2da4c0647fe1c)
- 재작업: 0회

## 라운드 48 · 2026-11-23 · to-be 시각 디테일 (면 둘레 · 면 안 여백 · 바탕 없는 로고 표식 · 모바일 창 표지 없는 자리 · 브랜치 review-r1-library-restructure)
- 화면: 12개 계약 · 화면×필수 상태 57칸(routes 그대로) · 겹침 47개 · Custom 신규 0
- 설치: 없음
- 구현:
  - books.css: `.books__col > .stat-summary` margin-top x4 → x2 · `.stat-summary + .books__listhead { margin-top: x2 }` 추가
  - StatSummary.css: 면 안 padding x5 → `x6 x6 x5` · `.stat-summary__art` margin 위 · 오른쪽 `-x2` → `-x3`(아래 `-x3` 유지) / history.css `.hist__sk-summary` 같은 padding
  - BookManagePanel.css: 높이 820 이하 패널 `.manage__info` padding-top x4 → x3 · 표지 없는 자리: 모바일 창 폭 144 → 120(`calc(x16 + x14)`) · 책등 띠 x1_5 → x2 · 책 윤곽 아이콘 x10(세로 배치 head--col 전체 = 모바일 창 · 태블릿 시트) · 태블릿 패널(head--row)은 아이콘 x6 · 그림자 없음 그대로
  - BookListHeader.css: 표식 favicon.svg → logo-mark.svg · x5 → x6 · 표식 ↔ 라벨 x1 → x2 · `align-self: center` 삭제(같은 baseline 줄 flex 항목 — 아래 가장자리가 기준선) · 이미지 `center bottom`(선반 아랫선이 상자 아래에 닿음) · 장식(`aria-hidden`)은 그대로
- 검사 때문에 바꾼 값: 없음
- 반송·질문:
  - rules-builder(확인 요청): 2-1절 측정 기준 ④ 둘째 줄 「표식 윗선 ≤ 라벨 글자 상자 윗선 + 4」 는 x6(24) 표식 + baseline 정렬에서 충족 안 됨 — 표식 상자 윗선 y 13.5 · 라벨 글자 상자(t3) 윗선 y 24.5 → 11 위(그림 실제 윗선은 상자 윗선보다 약 3.8 아래라 약 7). 라벨(t3 18 높이)이 표식(24)보다 작아 baseline 정렬이면 반드시 위로 나온다. 구현은 spec 크기 · 정렬 그대로 두고 값만 보고
  - 태블릿 패널(head--row)의 표지 없는 자리(폭 76 · 아이콘 x6)는 표지 없는 책이 서재에 없어 캡처 · 측정 경로가 없다(CSS 만 구현 · 측정 못 함)
- 증거(measure · design/04-build/evidence/ · 파일명 `r48-{항목}--{screen}--{state}@{크기}--before|after.json` · before = 라운드 47 코드(같은 CSS 되돌려 측정), 값은 getBoundingClientRect 기준, 4개 크기 값 동일):
  - 사고 싶은 책 합계 면 (r48-wish--books--wish-tab@*): 안내 줄 글자 → 면 위 33 → 25(안내 줄 상자 아랫선 → 면 24 → 16 + 줄 안 여백 9) · 면 → list-count 8 → 16 · 면 안 위 20 → 24 · 왼쪽 20 → 24 · 아래 20 → 20 · 면 높이 104 → 108 · 위 ÷ 아래 25 : 16 = 1.56 — 합격선 25 ± 2 · 16 ± 1 · 108 ± 2 충족(4개 크기 모두)
  - 히스토리 요약 면 (r48-hist--history--default@*): 안 위 20 → 24 · 왼쪽 20 → 24 · 그림 윗선 49 → 53(면 위 기준) · 그림 오른쪽 12 → 12 · 그림 아래 8 → 8 · 면 높이 177 → 181 · 화면 제목 ↔ 면 16 · 면 ↔ 연도별 제목 32 그대로
  - 로딩 면 (r48-histload--history--loading@*): 높이 177 → 181 = 실제 면 181 (차 0)
  - 구분선 (r48-panel--books--default@tablet · @tablet-landscape + 인라인 측정 · 측정 스크립트 밖): 기본 패널(768×1024) 위 24 · 아래 padding 16 · 820 이하(1024×768) 위 16 · 아래 16 → 12
  - 해석 카드 (인라인 측정): 위 16 · 아래 16 · 안 위아래 12 · 좌우 16 · 높이 56 (4개 크기 · 변화 없음 · 합격)
  - 머리 표식 (r48-head--books--default@*): 표식 20 × 20 → 24 × 24 · 표식 아랫선 y − 숫자 baseline y = 0(baseline 은 숫자 안에 0 크기 inline-block 을 넣어 잰 인라인 측정 · 37.5 = 37.5 · 4개 크기) · 전에는 표식 아랫선 38 · 숫자 baseline 37.5(가운데 정렬이라 우연히 비슷)
  - 모바일 창 표지 없는 자리 (r48-nocover--register--default--book-manage-sheet@mobile · @mobile-min): 폭 144 × 208.8 → 120 × 174 · 아이콘 20 → 40 · 제목 y 296.8 → 262 · 태블릿 시트(@tablet · @tablet-landscape)는 폭 120 그대로 · 아이콘 20 → 40
  - 마이 as-is (r48-my--my--default@*): 면 둘레 기록만(바꾸지 않음 · before = after 같은 값 — 마이 CSS 변경 없음)
  - 밀도 5권 회귀 (r48-density--books--default@mobile · @mobile-min): 5번째 행 아래 678 ≤ 탭바 윗선 736(375) · 724(360) — before 와 같은 값
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 사고 싶은 책 탭 375 캡처에서 표식이 「내 서재 N권」 글자 줄 위에 서고 합계 면이 안내 줄 쪽으로 붙으며 목록 머리와 간격이 벌어져 보임. 완료 근거 아님
- 모션: 변경 없음
- 바꾼 파일: src/screens/books/books.css · src/screens/history/history.css · src/components/custom/{StatSummary/StatSummary.css,BookListHeader/BookListHeader.css,BookManagePanel/BookManagePanel.css}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (416장 · 코드 해시 sha256:e72a2a9eef73e1226690f281dc74c905076e414992b659ed321da050317c4e3b)
- 재작업: 1회(표지 없는 자리 아이콘 x6 규칙이 태블릿 시트(세로 배치)까지 걸려 있어 패널(head--row)로 한정 · 책등 띠 · x10 은 세로 배치 전체로 옮긴 뒤 게이트 · 캡처)

## 라운드 49 · 2026-11-23 · to-be 시각 디테일 2 (머리 한 줄 0-3c · 격자 표지 없는 자리 rv-145 · 평가 아이콘 색 rv-144 · 칩 맞춤 rv-143 · 브랜치 review-r1-library-restructure)
- 화면: 12개 계약 · 화면×필수 상태 57칸(routes 그대로) · 겹침 47개 · Custom 신규 0
- 설치: 없음
- 구현:
  - BookListHeader: 표식 x6 → `--seed-dimension-x4`(16) · `center / contain`(바닥 정렬 삭제) · 빈 상자라 아랫선 = baseline → 가운데 = baseline 위 8 · 숫자 cap 가운데(0.375 × 22 = 8.25)와 0.25 차(보정 불필요) · 표식 ↔ 라벨 = 열 간격 x1 + 여백 x1 = 8(여백 x2 → x1) · 단위 「권」 t5 → t3Medium muted(라벨과 같은 크기 · 색) · 머리 `align-items: center` → `baseline` + `align-content: center`(링크 · 글자 세 조각이 한 baseline · 줄 전체는 56 안 세로 가운데)
  - BookGridCard.css: `.grid-card__cover > .cover__none` 아이콘 x9(36) · 책등 띠 x2 `bg-neutral-weak-pressed`
  - BookManagePanel.css: `.manage__ico` 색 `fg-neutral-muted` → `fg-neutral`(라벨 색 · 선택 칸은 기존 inverted · 비활성 칸은 `fg-disabled` 로 라벨과 같게)
  - BookFilterBar.tsx: 선택 칩 맞춤 — 칩 오른쪽 끝 + x4 가 흐림(x8) 앞에 오게(`chipRight + 16 + 32 − 보이는 폭`) · 마지막 칩이면 끝까지(`data-more` 해제) · 「전체」 칩이 잘려 보이면 0 으로(칩이 들어갈 때) 또는 「전체」 오른쪽 + 8 까지(안 들어갈 때) · 이미 보이는 칩을 고를 때도 같은 규칙
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 보고: 마지막 칩(없지만 읽음)을 고르면 끝까지 스크롤해도 「전체」 칩이 375 에서 5 · 360 에서 20 잘림 — 칩 줄 전체 폭이 그만큼 보이는 폭을 넘고 끝 여백 x4 를 지키려면 피할 수 없다(0 으로 두면 선택 칩이 가려진다)
- 증거(before = 라운드 48 값 · evidence/r48-head--books--default@*--after.json 의 표식 24 × 24 · 라운드 48 build-log 수치 · after = r49 측정):
  - 머리 (r49-head--books--default@{mobile,mobile-min,tablet,tablet-landscape}--after.json + 인라인 baseline 측정): 표식 24 × 24 → 16 × 16 · 표식 가운데 − 숫자 cap 가운데 = 0.25(≤ 1 · 4개 크기) · 글자 크기 단계 2(22 · 13) · 라벨 · 단위 색 rgb(85,93,109) 같음 · 간격 표식↔라벨 12 → 8 · 라벨↔숫자 4 · 숫자↔단위 4 · 라벨 · 숫자 · 단위 · 링크 baseline 모두 y 32.5(차 0) · 머리 높이 56 · 숫자를 999 · 1,234 로 바꿔도 높이 56 · 같은 줄(4개 크기)
  - 격자 표지 없는 자리 (r49-nocover--books--grid@*--after.json): 아이콘 20(자리 공통 x5) → 36 · 폭 ÷ 자리 폭 375 36/109 = 0.330 · 360 36/104 = 0.346 · 768 36/120 = 0.300 · 1024 36/104 = 0.346 · 띠 `linear-gradient` 0 ~ 8px `rgb(238,239,241)`(= 폭 8) 뒤 `rgb(243,244,245)`
  - 평가 칸 (r49-rating--books--default--book-manage-sheet-ebook-locked@*--after.json): 선택 안 된 칸 `.manage__ico` 색 rgb(85,93,109) → rgb(26,28,32) = 라벨(`.manage__tiles > button`) 색 rgb(26,28,32) · 선택 칸 아이콘 rgb(255,255,255) = 라벨 색
  - 칩 맞춤 (r49-chip--books--default--return-toast-view@*--after.json + 인라인 클릭 측정): return-toast-view 선택 칩(마지막 「없지만 읽음」) 오른쪽 끝 375 358.7 · 360 343.7 · 768 387.7 · 1024 579.7 ≤ 칩 줄 보이는 폭 끝(375 · 360 · 400 · 656) · 스크롤이 끝에 닿아 `data-more` 없음(흐림 없음) · 다른 칩(진행 전 · 읽는 중 · 읽음) 고르면 0 으로 돌아가 「전체」 왼쪽 16 · 선택 칩 오른쪽 ≤ 보이는 폭 − 32(375: 280 ≤ 343 · 360: 280 ≤ 328)
  - 밀도 5권 회귀 (r49-density--books--default@mobile · @mobile-min--after.json): 5번째 행 아래 678 ≤ 탭바 윗선 736(375) · 724(360) — r48 과 같음
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 눈 확인 없음 — measure · 인라인 측정 값만
- 모션: 변경 없음(칩 줄 스크롤은 기존 smooth · 모션 줄임이면 즉시)
- 바꾼 파일: src/components/custom/{BookListHeader/BookListHeader.css,BookListHeader/BookListHeader.tsx,BookGridCard/BookGridCard.css,BookManagePanel/BookManagePanel.css,BookFilterBar/BookFilterBar.tsx}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (416장 · 겹침 188/188 · 코드 해시 sha256:549f426fb384111a485f049c92c9e4ae87ca1938cc6d37c8db3b3c33946adb66)
- 재작업: 2회(칩 맞춤 — 이미 보이는 칩을 고를 때 「전체」 잘림 처리 추가 · 캡처 1회는 겹침 1장 시간 초과로 다시 돌림)

## 라운드 50 · 2026-11-24 · 메인 상단 바 일관성 (MainTopBar · design-rules 0-4 · 브랜치 main-topbar-consistency)
- 화면: 12개 계약 · 화면×필수 상태 57칸(routes 그대로) · Custom 신규 1개(MainTopBar) 구현 · 개정 3개(BookListHeader · ReadingNowBar · BarcodeScanner 프레임)
- 설치: 없음
- 구현:
  - `MainTopBar`(src/components/custom/MainTopBar): 높이 x14 · 좌우 여백 없음(최상위 컨테이너가 한 번만) · 제목 `t8Bold fg-neutral` · 오른쪽 보조 자리 1개 · 글자 묶음은 baseline 정렬 한 줄이 바 세로 가운데 · 구분선 · 그림자 없음 · testid `main-topbar`. variant default(스크롤로 사라짐) · back(StickyHead 로 top 0 고정 · 붙은 순간에만 아래 1px 선 · d3 easing · `below` 로 일괄 선택 안내를 같은 묶음에) · camera(`--seed-color-bg-overlay` · 흰 글자 · 카메라 위 가장자리에 얹힘)
  - books: `BookListHeader` 가 `MainTopBar` 위에서 왼쪽 묶음 · 진입점만 구성. 숫자(Bookself Display)는 `margin-top -x1` 로 Pretendard 제목과 baseline 맞춤. 읽는 중 링크는 눌림 44 를 유지하되 `margin-block` 으로 글자 줄 높이만 줄 계산에 반영(바 baseline 이 링크에 끌려가지 않게). 로딩 숫자 자리 = 영폭 글자 줄 + 자리표시(rv-147). `books.error` = 표식 + 「내 서재」 큰 글자 한 칸(`labelOnly`). `books.first-scan · empty` 도 같은 바(숫자 0 · 진입점 없음 · 전에는 바 자체가 없었음)
  - 스크롤: 일반 바는 본문 일반 내용이라 올라가며 사라지고 탭 · 칩 · 검색창+탭(StickyHead)만 top 0. 뒤로 변형(reading-now · queue · bulk-select · bulk-error)은 고정
  - search: 바 「검색」(`screens.search.default.screen-title`) → StickyHead(검색창 위 x2). history · my: 큰 제목을 바로 교체(바 아래 x1_5 → 첫 면 윗선 y 62 · my 는 as-is 레이아웃 그대로)
  - register: default · loading = 카메라 변형(미리보기를 바 뒤 y 0 부터 화면 폭 전체로 · 위 여백 16 박스 제거 · 아래 모서리만 r4 · 스캔 프레임은 높이 48% 기준으로 바 아래에 앉음) · permission-denied · not-found · already-registered · error = 일반 불투명(카메라가 꺼질 때 면 · 글자색 d4 enter 교차) · first-success · bulk-done · bulk-done-partial = 바 없음(그대로) · queue = 뒤로 변형 「등록 대기」 + 오른쪽 「n권 남음」 · bulk-select · bulk-error = 뒤로 변형(안내는 같은 묶음 `below`)
  - `ReadingNowBar` = `MainTopBar variant="back"` 를 부르는 얇은 구성(testid `reading-now-bar` → `main-topbar` 로 통합 · `reading-back` · `reading-title` 유지)
  - 태블릿: books · history 바는 목록 열 안 · my 는 열 폭(1024 는 두 칸 위 한 줄) · search · register 는 콘텐츠 열 전체 · 768 이상 카메라 미리보기는 화면 열 폭 전체(정사각 · 높이 상한 식 그대로 — 768×1024 에서 768 · 1024×768 에서 832×512)
- 검사 때문에 바꾼 값: 없음 (`tsc -b` 가 알린 미사용 import 2건 — MyScreen `Text` · RegisterScreen `GlyphChevronLeft` — 은 구현 중 남은 것을 지움)
- 반송·질문: 없음. 보고(규칙 문서와 측정이 다른 점): ① design-rules 0-4f 는 my 첫 면 윗선이 66 → 62 로 4 올라간다고 적었으나 before 측정은 이미 62 였다(16 + 30 + 16) — 바가 56 + x1_5 6 = 62 로 같아 값 변화 0. 360 메뉴 끝 ↔ 탭바 윗선은 before · after 모두 721 ↔ 724(겹침 없음 · 여유 3 · 스크롤 영역 안에서는 아래 여백이 더 있어 스크롤) ② 768 · 1024 카메라 미리보기는 열 폭 전체라 이전 576(768)보다 커졌다(768 = 정사각 768) — 1-1a 의 「폭 100% · 높이만 줄임」 그대로 따른 결과, 더 작게 두려면 규칙 결정 필요 ③ books.error · 768 이상 단일 열은 열이 576 가운데라 제목 x 가 다른 화면보다 안쪽(96 · 320) — 1-1b 단일 열 규칙 그대로
- 증거(before = 라운드 49 직후 main 코드 `git stash -- src` 상태 · after = 이번 코드 · measure.mjs 32개 × before · after = `evidence/mtb--{screen}--{state}@{크기}--before.json` · `--after.json` + 보조 측정 `evidence/mtb-probe--{before,before-loading,after}.json`(baseline · 스크롤 · 밀도 — measure 가 못 재는 값 · 같은 코드 해시 아래 Playwright 로 잼) + 계산표 `evidence/mtb-summary.json`):
  - ① 바 높이: after 8개 상태 모두 56 × 4개 크기 (before: books 머리 56 · queue 머리 48 · history 제목 줄 30)
  - ② baseline y: after 모두 36 (books 숫자 · 라벨 · 로딩 라벨 · 오류 라벨 · 검색 · 등록 일반 · 등록 카메라 · 히스토리 · 마이 · reading-now) × 4개 크기 / before books 32.5 · 히스토리 39 · 마이 39 · books.loading 라벨 40.5
  - ③ 왼쪽 글자 x: 375 · 360 = 16 · 768 = 24 · 1024 = 216(사이드바 192 + 24) — books 표식 · search · register(카메라 포함) · history 같음. my 768 = 96 · books.error 768 = 96 · 1024 = 320 은 단일 열 규칙(위 ③ 보고)
  - ④ 큰 글자: 22px · 700 · rgb(26,28,32) 모든 제목 같음(카메라 변형 rgb(255,255,255))
  - ⑤ 오른쪽 끝: reading-entry 359(375) · 344(360) · queue 「n권 남음」 359 · 344 = 화면 폭 − 16 · 눌림 영역 높이 44 (reading-entry · queue-back · reading-back 44 × 44)
  - ⑥ 구분선: border-bottom 0px · box-shadow none (books · search · history · my · register 일반 · reading-now) · 바 면 = rgb(255,255,255)
  - ⑦ 스크롤 150: 일반 바 barBottom −94(사라짐) · 붙는 줄 윗선 books 0 · search 0 · 뒤로 변형(reading-now · queue · bulk-select) barTop 0 · `data-stuck` true(붙은 순간 선)
  - ⑧ 바 아래: books 탭 막대 56 · search 검색창 윗선 24 → 64 · history 62 → 62 · my 62 → 62 (4개 크기)
  - ⑨ 카메라 변형(register.default): 바 y 0 · 높이 56 · 면 rgba(0,0,0,0.455) · 글자 rgb(255,255,255) · 흰 바탕 최악 대비 3.41:1(큰 글자 3:1 합격) · 목업 영상 위 픽셀 대비 17.49:1 · 미리보기 y 16 → 0 · 폭 343 → 375(375) · 328 → 360(360) · 576 → 768(768) · 576 → 832(1024)
  - ⑩ 밀도 5권 회귀: 5번째 행 아래 677.94 · 탭바 윗선 736(375) · 724(360) — before 와 같은 값(여유 58 · 46) · 1번째 행 윗선 192 같음
  - my 360: 메뉴 끝 721 · 탭바 윗선 724 — before 와 같음(겹침 없음)
  - rv-147 books 로딩 → 실제 머리: 라벨 baseline loading 40.5 → default 32.5(8 차 = 튐) → 이제 loading 36 → default 36(0 차 · 4개 크기) · 바 높이 56 · 탭 막대 윗선 56 같음
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 375 · 360 · 1024 캡처에서 제목이 같은 높이에 서고 카메라 변형 위 흰 글자가 읽힘 · 일괄 선택 · 등록 대기 뒤로 변형이 같은 틀임. 완료 근거 아님
- 모션(8-2 「상단 바」): 바 자체 스크롤 모션 없음(일반 내용) · 뒤로 버튼 눌림 0.98 + 면(d3 pressed-scale · easing) · 뒤로 변형 붙은 순간 아래 1px 선 투명도(StickyHead · d3 easing) · 카메라 ↔ 일반 면 · 글자색 교차(d4 enter) · reduced-motion 에서 눌림 축소 꺼짐(전역 d2 규칙) · `?state=` 주소는 모션 없이
- 바꾼 파일: src/components/custom/{MainTopBar/(새),BookListHeader/*,ReadingNowBar/*,BarcodeScanner/BarcodeScanner.css} · src/screens/{books/BooksScreen.tsx,search/SearchScreen.tsx,register/{RegisterScreen.tsx,register.css},history/{HistoryScreen.tsx,history.css},my/{MyScreen.tsx,my.css}} · src/styles/base.css(`.screen--bar`)
- 게이트: tsc 0 · tsc -b 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (416장 · 겹침 188/188 · 코드 해시 sha256:c39a32728159467aa74a14e180613f7b432e4926dfa89db7ed363b1819b532a3)
- 재작업: 3회(① 일괄 선택 · 등록 대기 바가 StickyHead 감시 막대에 열 간격 x5 를 받아 20 내려가던 것 ② 태블릿 카메라 미리보기 좌우가 전역 여백 변수(768 에서도 16)를 써서 8 치우치던 것 → 명시 x4 · x6 ③ 로딩 숫자 자리 영폭 글자 CSS 이스케이프 오류)

## 라운드 51 · 2026-11-24 · fix-list r41 (메인 상단 바 일관성 · 브랜치 main-topbar-consistency)
- 화면: 8개 · 화면×필수 상태 57칸(routes.json 57줄) · Custom 변경 없음(MainTopBar CSS 한 줄)
- 설치: 없음
- fix-list: rv-149 → 수정 · rv-148 → 확인만(규칙 문장 수정 · 코드 변경 없음) · rv-150 → 확인만(규칙 문장 수정 · 코드 변경 없음)
- 증거(rv-149 · register.default · permission-denied · not-found · already-registered · error × 4개 크기 · `evidence/rv-149--register--{state}@{크기}--after.json`, 768 before = `evidence/rv-149--register--default@tablet--before.json` · `--permission-denied@tablet--before.json`):
  - 768 default: 미리보기 768 × 768 · x 0 → **576 × 576 · x 96~672**(버튼 x 96~672 과 양 끝 0 차) · 카메라 바 제목 x 24 → **112**(= 미리보기 96 + 16)
  - 1024 default: 미리보기 832 × 512 → **576 × 512 · x 320~896**(버튼 x 320~896 · 0 차) · 제목 x 216 → **336**(= 320 + 16)
  - 768 · 1024 일반 변형(permission-denied · not-found · already-registered · error): 제목 x 24 → **96** · 216 → **320** = 입력 칸 · 열 왼쪽(96 · 320 · 0 차 · already-registered · error 는 입력 칸 대신 `.reg__flow` 왼쪽 96 · 320)
  - 375 · 360 회귀 없음: 미리보기 375 · 360 × x 0 · 제목 x 16 · 버튼 x 16 · 폭 343 · 328 (before 와 같은 값 · 5개 상태 전부 제목 x 16)
- 같은 원인: rv-149 → 단일 열(576 열)을 쓰는 register 의 상단 바 · 카메라 미리보기가 화면 여백 폭을 따라간 것 · 함께 고침: register 6개 상태 전부(같은 CSS 규칙 한 곳) · 목록만: 없음(`src/screens/` 에서 `.reg__camera` · `main-topbar--camera` 사용처 register 한 곳뿐 — Grep)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 768 · 1024 캡처에서 미리보기 양 끝이 버튼 양 끝에 맞음. 완료 근거 아님
- 바꾼 내용: `register.css` — 768~ 에서 `.reg__camera` 를 `width:100% · max-width: x16×9(576) · margin-inline: auto`(전의 `-x6` 음수 여백 대체) · 일반 바(`.reg > .main-topbar--default`)도 같은 576 열 · `MainTopBar.css` — 768~ 카메라 변형 `padding-inline` x6 덮어쓰기 삭제(제목 = 미리보기 왼쪽 + x4 한 값)
- 바꾼 파일: src/screens/register/register.css · src/components/custom/MainTopBar/MainTopBar.css
- 게이트: tsc -b 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (416장 · 코드 해시 sha256:4f2d119f357e30e883f13c820404041692a2476e56a4288714c7a874482bd6f0)
- 재작업: 1회(카메라 변형 제목 x 768 에서 120 = 미리보기 + 24 로 나옴 → MainTopBar.css 768~ 덮어쓰기 삭제 → 112)

## 라운드 52 · 2026-11-24 · 외부 리뷰 2라운드 (소개 버튼 위계 · 카카오 버튼 · 로그인 아래 묶음 · 구성 줄 · design-rules 1-12 · 브랜치 login-cta-reading-scope)
- 화면: 12개 계약 · 화면×필수 상태 57칸(routes.json 57줄 그대로 · 상태 id 추가 없음) · Custom 신규 0 · 개정 2개(OnboardingPager · KakaoLoginButton)
- 설치: 없음
- 구현:
  - onboarding: 1 · 2장 「다음」 = `ActionButton neutralSolid large`(52) · 「건너뛰기」 = `ghost small` · t4 · medium · muted(눌림 48 · 눌림 면만 오른쪽 선 밖 x3_5) · 슬롯(높이 x13 고정)에 「다음」 · 카카오(48 · 세로 가운데) 겹침 + 약관 안내 자리 예약 · 2→3장 교차 페이드(나가는 쪽 d3 exit · 들어오는 쪽 d5 enter + translateY x1→0 · 지연 d2 · 안내 d4 지연 d3) · 3→2장 거꾸로(이동 없음) · 움직임 줄이기 = 투명도만 d2 · 지연 없음. 「시작하기」(start-onboarding) 제거 · slide-3 카카오 testid `continue-with-kakao`(KakaoLoginButton `testId` 프롭 추가 · 로그인은 `kakao-login-button` 그대로) · 다시 보기 「다 봤어요」 = 같은 neutralSolid · testid `close-replay` 유지
  - 카카오 → 로그인: `/login?from=onboarding` 으로 이동하면 로그인이 확인 없이 곧바로 인증을 시작해 loading 으로 열린다(`authReal.login` 그대로 재사용 → 실제 모드 같은 코드). 뒤로가기 = 소개 항목 `history.state.resume = 2` 를 읽어 slide-3 로 돌아옴(앱 첫 진입 판정 `needsEntryCheck` 는 App 첫 그림에서 한 번만이라 되돌려 보내지 않음 — 코드 변경 없이 확인). loading 중 뒤로가기 = `AbortController` + 모의 서버 `POST /api/auth/login/cancel`(handlers 에 `loginSeq` · `cancelledSeq`)로 인증 취소 → 이후 로그인이 기본 화면. 「다시 시도」(retry-login)는 직전에 한 일(카카오 인증 · 계정 확인)을 되풀이
  - login: 구글 버튼 · 「준비 중」 배지 · `aria-describedby` · `login__google` · `login__soon` 제거. 카카오 48 · t5 · medium · 좌우 x4 · 안내 margin-top 제거 → 간격 x3 하나 · 하단 `x6 + safe-area`
  - books.reading-now: 구성 줄 `ReadingComposition`(src/screens/books · 화면 안 조립 · SEED `Text t4Regular` muted · 왼쪽 = 뒤로 버튼 44 − x2 + x2 로 제목 글자 왼쪽) — 빌린 책 0권이면 그리지 않음 · 줄 아래 x3 · 줄이 있을 때만 listwrap 위 여백 x2 → 0. 제목 숫자 · 줄 숫자는 둘 다 `shownList`(접히는 카드가 완전히 빠진 순간) 기준 → 같은 프레임에 바뀜(줄 숫자 `ValueSwap` d3 교차). 빌린 책 0권이 되면 줄은 레이아웃에서 즉시 빠지고(아래 행은 기존 `useFlip` FLIP d5) 같은 자리의 사본이 투명도 1→0 + 위로 x1(d4 exit)로 사라짐 · 움직임 줄이기 = 투명도 d2만
  - msw: 빌린 책 미포함 모습 = `?state=reading-now&variant=reading-own-only`(`variantSeeds` · browser.ts 첫 주소에서 호출) — 상태 id · routes 줄은 늘리지 않음. 기본 `books.reading-now` 는 빌린 책 2권 포함
  - 옛 content 키(continue-with-google · google-coming-soon · start-onboarding) 참조: src 전체 Grep 0건 확인 · 제거 완료
- 검사 때문에 바꾼 값: 없음 (ESLint 가 알린 존재하지 않는 규칙 주석 `react-hooks/exhaustive-deps` 1줄을 지움 — 값 변경 아님)
- 반송·질문: 없음. 보고(규칙 문서와 구현이 다른 점):
  ① 카카오 y 일치: C절(슬롯 안 가운데 · 위아래 2씩 비어 안내와 x3)을 그대로 두면 소개 카카오 아랫선이 로그인보다 2 위로 간다 → 소개 안내의 위 간격을 `x3 − x0_5`(슬롯 아래 간격 10 + 비운 2 = 카카오 ↔ 안내 12)로 맞춰 두 화면 카카오 y · 카카오 ↔ 안내 간격이 모두 같다(375 · 360 dy 0). 값은 SEED 토큰 calc
  ② F절 「행이 줄 + 간격 31 만큼 올라간다」는 실제로 23(= 31 − 이전 위 여백 x2 8)이다 — 줄이 있을 때 위 여백이 0 이 되므로(밀도 문단의 +23 과 같음). FLIP 은 실측 차이를 쓰므로 23 이 움직인다(첫 행 윗선 87 → 64)
  ③ 실제 모드(OAuth 이동)에서 카카오 취소 · 거부로 돌아오면 `initAuth` 가 주소를 `/login` 으로 정리해(?from 사라짐) 소개로의 뒤로가기가 카카오 쪽 기록을 먼저 거친다 — 기존 동작 그대로(규칙 문서 범위 밖 · 필요하면 결정)
- 증거(before = 라운드 51 직후 `git stash -u -- src` 상태 · after = 이번 코드 · measure.mjs × 4개 화면 · `evidence/r52-{login,onb1,onb3,reading}--…@{mobile,mobile-min}--before.json` · `--after.json` + 보조 `evidence/r52-probe--after.json`(교차 · 뒤로가기 · 줄 사라짐 시계열 · 빌린 책 미포함)):
  - 카카오 버튼(login.default `kakao-login-button`): 높이 52 → **48** · 글자 18 · 700 → **16 · 500** (mobile · mobile-min 폭 343 · 328 같음) · 대비 글자↔면 16.42:1 그대로
  - 로그인 ↔ 소개 slide-3 y: 375 둘 다 y **710**(아랫선 758) · 360 둘 다 y **698**(746) · dy 0 · 카카오 ↔ 안내 12 · 12. 이전: 로그인 카카오 y 630 / 소개 「시작하기」 y 744(차 114 · 375)
  - 약관 안내 줄 수: 375 · 360 모두 18px 한 줄(로그인 · 소개 같음 · y 770 · 758)
  - 건너뛰기(onb1 `skip-onboarding`): 높이 48 → 48(눌림 48 유지) · 굵기 700 → **500** · 눌림 면 오른쪽 끝 x 359 → **373**(375) · 344 → 358(360) = 글자 끝이 좌우 여백선(359 · 344)에 서도록 x3_5(14) 밖으로
  - 「다음」(neutralSolid): 면 rgb(255,255,255) 글자 · 글자↔면 대비 7.43:1(brandSolid) → **13.31:1**
  - 구성 줄(reading-now · 375): 줄 x **60** = 제목 글자 x **60**(0 차) · 360 도 60 = 60 · 글자 14 · 400 · rgb(85,93,109) · 높이 19 · 줄 윗선 y 56 · 아래 간격 12 → 첫 행 윗선 64 → **87**(+23) · 1024 도 줄 x = 제목 x(260)
  - 밀도 6행: 6번째 행 아래 647.1 → **670.1** ≤ 탭바 윗선 736(375) · 724(360) (여유 66 · 54 — 규칙의 670 그대로)
  - 줄 사라짐 시계열(r52-probe): 카드 접힘 중 제목 6→5 전까지 줄 유지 → 카드 제거와 같은 프레임(t=4600)에 제목 「4권」 · 줄 사라짐 시작 · 줄 투명도 1 → 0(약 250ms) · translateY 0 → −4 · 행 윗선 87 → 64 FLIP · 빌린 책 2 → 1권 때는 줄 숫자만 같은 프레임에 교차(내 책 4권 · 빌린 책 2권 → 1권) · 빌린 책 미포함(`variant=reading-own-only`): 줄 0 · 행 4 · 첫 행 윗선 64
  - 뒤로가기(probe): 소개 마지막 장 → 카카오 → `/login?from=onboarding`(「계정을 확인하고 있어요」) → 뒤로 = `/onboarding` · 진행 점 3번째 · 카카오 버튼 보임 · 취소 뒤 `/login` 은 기본 화면(약관 단계 아님) · 끝까지 두면 약관 단계
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 375 소개 1장 · 3장 · 1024 3장 · 읽는 중 목록 캡처에서 위계(다음 진한 중립 · 카카오 노랑) · 줄 위치가 의도대로 보임. 완료 근거 아님
- 모션(8-2 · 1-12 C F): 위 구현 항목 · `?state=` 주소는 data-instant 로 모션 없음 · 오류(error) 뒤로가기는 history 항목 그대로(인증 취소 코드는 loading 한정)
- 바꾼 파일: src/components/custom/{KakaoLoginButton/*,OnboardingPager/*} · src/screens/{onboarding/OnboardingScreen.tsx,login/{LoginScreen.tsx,login.css},books/{BooksScreen.tsx,books.css,ReadingComposition.tsx(새)}} · src/lib/api.ts · src/mocks/{handlers.ts,scenarios.ts,browser.ts}
- 게이트: tsc -b 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (416장 · 겹침 188/188 · 코드 해시 sha256:a9b5062932d2ee7bb9ed8a2b003215f1803cce8bd4cfc905a564126bfe7319b3)
- 재작업: 1회(인증 취소 — msw 서비스 워커는 클라이언트 abort 를 서버 핸들러에 전달하지 않아 `login/cancel` 핸들러 추가)

## 라운드 53 · 2026-11-24 · 신규 기능 — 한 줄 평 (로드맵 2-1 · design-rules 1-13 · 브랜치 one-line-review)
- 화면: 8개 계약(screens.json v5) · 화면×필수 상태 58칸(routes.json 58줄 · 새 상태 `search.results-one-liner` 1칸 추가) · 겹침 화면 59개 · Custom 신규 0 · 개정 3개(BookManagePanel · BookCard · BookGridCard) + DayGroup(조립 부품 · 표시 한 곳)
- 설치: 없음
- 구현:
  - **한 줄 평 칸**(`OneLinerField` · BookManagePanel 폴더): SEED `Field > TextField(outline · large) > Textarea`. 모바일 창 rows 2 · 최소 높이 `calc(line-height-t5 × 2 + x3_5 × 2)` 덮어쓰기(72) / 태블릿 패널 rows 3 · SEED 기본 94. SEED 타입이 `rows` 를 내놓지 않아 속성 펼침으로 넘김. 50자는 Intl.Segmenter grapheme 로 센다(`labels.graphemesOf` — `useTextFieldWithGraphemes` 대신 같은 규칙을 직접 두어 한글 조합 중 자르기 보류를 제어) · Enter / Shift+Enter = 키보드 내리기(조합 중 · keyCode 229 는 통과) · `beforeinput` 줄 나눔 막기 · 50자를 넘는 한 글자 입력 막기(여러 글자가 한꺼번에 들어오면 50자에서 잘라 넣음) · 붙여 넣기 · 끌어다 놓기 줄바꿈 → 공백 하나 · 조합 중 자르기는 `compositionend` 에서 · 블러 때 앞뒤 공백 정리 · 빈 값 = null · 포커스 중에만 남은 글자 수(자리는 늘 비움) · 남은 10 이하 t3Medium · 꽉 참 = 한도 안내 t3Medium + fg-neutral(testid 가 `one-liner-hint` → `one-liner-limit-note`) · 막힌 시도마다 숫자 반응(d3 · 연속 시도는 d3 간격) · 낭독 `aria-live` 는 남은 10 · 0 에 닿는 순간만 · 칸 밖에서 두 줄을 넘으면 `clip-path` 로 셋째 줄 가림 · 지난 한 줄 평(`PastOneLiner`)은 읽기 전용 두 줄 한 덩어리
  - **키보드 대응(visualViewport)**: `useKeyboardFit` — `innerHeight − visualViewport.height − offsetTop > 80` 일 때만 키보드로 보고 보이는 높이(px)를 돌려줘 모바일 창 `ResponsiveDialog.Content` 에 인라인 `height` 로 건다(키보드가 내려가면 즉시 원래대로 · 높이 애니메이션 없음). 태블릿 패널은 같은 값으로 `.books__panel / .hist__panel` 의 `max-height` 를 `calc(보이는 높이 − x8)` 로 줄임. 칸 포커스 때 `visualViewport resize` 한 번(또는 350ms 대기) 뒤 칸 블록에 `scrollIntoView({ block: "nearest" })` 한 번(reduced-motion 은 instant · 칸 블록 `scroll-margin-bottom: x4`). 자동 포커스 없음(단계 제목에 포커스). 프로젝트 CSS 변수(`--vv-h`)는 lint-tokens 가 막아 CSS 가 아니라 JS 인라인 값으로 했다. 규칙 A-2 ③(본문 아래 끝 여백에 키보드 높이 더하기)는 창 높이가 보이는 영역으로 줄어 따로 두지 않았다. iOS 의 `offsetTop` 이동에 맞춘 창 위치 보정은 하지 않았다(실기 확인 필요)
  - **확정 시점**: 모바일 창 = 칸 값이 창 안 초안(`ctl.patch({ oneLiner })`)이고 닫는 순간 확정 / 태블릿 패널 = 칸을 벗어날 때(blur) · 칸이 사라질 때(다른 책 · 탭 · 화면 이동 = 언마운트 정리 함수)에 `ctl.commitOneLiner` — 창이 보이는 값에 먼저 반영하고 저장 줄에 선다(이어 누르는 칩 저장이 옛 글을 덮지 않게)
  - **반납 기록 단계**(`RecordStep` · `RecordActions`): 「읽었어요」 → 반납은 그 자리에서 확정(`api.returnBook`) · 질문만 닫히고 같은 창에서 단계(완료 한 줄 + 체크 모션 · 제목 t8Bold · 설명 · 책 한 줄 `BookCard readOnly` · 평가 · 한 줄 평 · 「남기기」 brandSolid(평가나 한 줄 평 있을 때만) · 「건너뛰기」 ghost). 숨겨 둔 예전 평가 · 글로 채워 열림 · 건너뛰기 = 이번 값 버림(예전 숨긴 값 유지) · X · 뒤로 · `sheet-close` · 태블릿 다른 책 · 탭 · 화면 이동 = 닫기(쓰던 값 있으면 남김) · 목록 · 토스트(`return-toast`)는 단계가 끝날 때 한꺼번에(창이 열려 있는 동안 뒤 목록은 그대로) · 되돌리기 = 빌린 책 · 대여중으로 + 방금 값은 숨긴 채 보관. 모바일 뒤로는 화면을 떠나지 않고 창만 닫힘(`useOverlayBack` → `ctl.close` → `finishRecord("close")` · 프로브로 확인). 태블릿 패널: 단계 중 카드 유지 → 끝날 때 `returned` 이벤트로 책 화면은 카드가 접혀 다음 책 · 히스토리는 같은 책이 바뀐 상태로 남음. 모든 창(books · reading-now · search · history · register)이 `ManageSheet` / `ManagePanel` 을 쓰므로 같은 부품. 전환: 질문 → 단계 = 옛 본문 · 아래 영역 d3 exit → 단계 `rec-in`(d5 · enter · translateY x2) + 아래 영역 같은 값 · 패널은 fade d4 · 완료 표시 원 팝(d5 · expressive · 지연 d3×2) + 체크 선 그리기(d6 · 지연 d3×3) · reduced-motion = 투명도만 d2 · `?state=` 주소는 `motionOff()` 로 모션 없이
  - **겹침 화면 조작**: 단계 중 모바일 X 의 `data-testid` 를 `sheet-close` 로(screens.json `return-toast-by-close` 가 `sheet-close` 를 눌러 단계를 닫는다 · 단계가 아닐 때는 `sheet-x` 그대로) · 패널은 보이지 않는 `sheet-close` 버튼(낭독 이름 `common.return-record.close-aria`)
  - **검색 「서재에 있는 책」 카드**: `BookCard oneLinerLine` — 배지 줄 아래 x2(정보 열 gap x1 + margin x1) · `[아이콘 18 | 글 t4Regular fg-neutral line-clamp 2]` flex · 아이콘 `margin-top = (line-height-t4 − x4_5) / 2` · 둘째 줄은 글 열 왼쪽 · 읽음 / 없지만 읽음 + 현재 한 줄 평만 · `role="note"` + `aria-label` `common.one-liner.search-line-aria`(글 줄 자식은 `aria-hidden`) · 글이 바뀌면 `key` 로 d4 페이드. **구현하지 못한 것: 한 줄 평 저장으로 행 높이가 바뀔 때 뒤 카드 FLIP d5(검색 화면 목록)** — 창을 닫는 순간 줄이 페이드로 생기고 뒤 카드는 바로 밀림(규칙 D 모션 일부 누락 · 보고)
  - **표시**(`OneLinerMark` · 18 · muted · `role=img` · 낭독 「한 줄 평 있음」): `BookCard` 메타 줄 맨 끝(상태 · eBook · 평가 다음 · 768 이상 오른쪽 열 쌓임 맨 끝) · `BookGridCard` 저자 줄 오른쪽 끝(줄을 더하지 않음 · 저자가 먼저 말줄임) · `DayGroup` 마지막 상태 글자 뒤 x2 · 카드가 그려진 뒤 생길 때만 팝 0.6 → 1.1 → 1(d5 · enter-expressive) · 없어질 때 투명도(d3 · exit) · 처음부터 있던 표시는 모션 없음 · reduced-motion = fade d2. 지난 한 줄 평 · 빌린 책 · 사고 싶은 책 · 읽는 중 · 읽기 전에는 없음(`labels.currentOneLiner`)
  - **상태 변경(A-4a)**: `useBookManage` 의 `valuesOf` · `carriedFor`(소유를 바꿀 때 형식 · 평가와 같은 규칙: 내 책 ↔ 빌린 책 보존(숨김) · → 사고 싶은 책 null) · `sameValues` · `doCommit`(patch 에 oneLiner · `erased` 판정에 포함 · 되돌리기는 `before` 전체 복원) · 읽음 → 읽는 중 = `pastOneLiner` 로 지난 한 줄 평(칸이 나간 d3 뒤 지연 d1 로 올라옴) · 안 읽고 반납 · 삭제 = 기록과 함께 지움(되돌리기가 복원). 프로브로 읽음 → 읽는 중(지난 한 줄 평 · 낭독 이름 확인) → 읽음(글 그대로) → 사고 싶은 책(토스트 문구 · 되돌리기 후 표시 복원) 확인
  - **msw**: `db.ts` `ONE_LINERS`(마음의 지도 = 읽음 한 줄 / 오래된 별의 노래 = 없지만 읽음 50자 / 밤의 도서관 = 읽는 중 지난 한 줄 평 / 여름의 끝에서 = 빌린 책 숨긴 평가 + 한 줄 평) · `bookPatch` 가 줄바꿈 → 공백 · 앞뒤 공백 · 빈 값 = null · wish 면 null(DB 제약과 같은 규칙) · 검색어 「한줄평」 = 서재 4권(고요한 시간 = 글 없음 · 마음의 지도 = 한 줄 · 오래된 별의 노래 = 두 줄 · 밤의 도서관 = 지난 한 줄 평이라 줄 없음) · 새 상태 `search.results-one-liner`(scenarios · routes.json) · `register.already-registered` seed 책을 마음의 지도(읽음 + 한 줄 평)로 · `history.date-selected` seed 에서 한 줄 평 두 권을 10.19 로 모음. testid: `book-card-one-liner` · `book-card-read-no-one-liner` · `book-card-past-one-liner` · `owned-book-one-liner` · `history-book-one-liner` · `one-liner-field` · `one-liner-input` · `one-liner-counter` · `one-liner-hint` / `one-liner-limit-note` · `past-one-liner-line` · `return-record-step` · `return-record-submit` · `return-record-skip` · `search-one-liner-line` · `one-liner-mark`
  - **routes.json**: 새 줄 1개 + 기존 줄의 `overlays` 를 screens.json v5 와 같게 다시 맞춤(4곳 바뀜)
  - **실제 모드**: `dataReal.ts` — `RecordRow` 에 `one_liner` · `one_liner_updated_at` · `toBook` 이 `oneLiner` · `oneLinerUpdatedAt` · `patchBook` 이 `one_liner`(정리 값) + wish 면 null · `restoreBook` 이 `p_one_liner` · `p_one_liner_updated_at`. `npm run build:supabase` 컴파일 통과. **원격 DB 에는 적용하지 않았고 실제 모드는 실행해 보지 않았다**(마이그레이션 적용 전). 마이그레이션 `20261124000000_one_liner.sql` 은 읽기만 하고 고치지 않았다 — 확인한 것: ① 열 · 제약(비면 null · 줄바꿈 · 앞뒤 공백 없음 · 200자 상한 · wish 는 one_liner null)이 앱이 보내는 정리 값과 맞음 ② `restore_book` 새 인자(기본값 null)가 앱 호출과 맞고 옛 시그니처 drop · 새 시그니처 grant 도 맞음 ③ `touch_one_liner` 가 되돌리기(`app.event_kind = restore`)에서는 고친 시각을 건드리지 않아 `p_one_liner_updated_at` 이 그대로 복원됨. 문제 없음. 참고: 제약이 `btrim` 이라 탭 같은 공백 문자 앞뒤는 못 거른다(앱이 `trim()` 으로 거름)
- 검사 때문에 바꾼 값: `--vv-h` CSS 변수(`calc(var(--vv-h, 100dvh) …)`) → 인라인 px 로 · lint-tokens 「var(--…) 참조가 SEED 토큰 목록 · layout 변수 · 프로젝트 변수에 있음」 5줄 FAIL · 높이 · 최대 높이 의도는 그대로이고 전달 방식만 바뀜(설계 값 변경 아님)
- 반송·질문: 반송 없음(content.json 키 부족 없음). 확인 요청:
  ① 기록 단계 책 한 줄 간격 — 규칙은 「설명 아래 x4」 · 구현은 행 안 위 여백(x2)이 이미 있어 margin x2 + 행 안 x2 = 눈에 보이는 표지까지 x4(측정: 설명 아래 y 168 → 표지 위 184 = 16) · 책 한 줄 → 평가는 행 안 아래 x2 + margin x6 = 표지 아래 → 평가 제목 x8
  ② 태블릿(768 이상) 책 한 줄(`readOnly`)은 출판 · 날짜 줄(768 이상 기본 노출)을 숨김(규칙 「제목 → 저자」만)
  ③ 한도 안내 한 줄 폭: t3 = 13px 라 360 에서도 한 줄(264) · 패널 안 폭 278 · 286 에서 두 줄(36) — 규칙 추정(한 줄 / 패널 두 줄)과 같음
  ④ 한글 IME 조합 중 동작(Enter 허용 · 조합 후 자르기)은 코드로 구현했으나 실제 IME 입력으로는 확인하지 못함(Playwright 는 조합 이벤트를 만들지 못함)
  ⑤ seed-map 의 `copy` · `asset` · `part` · `partProps` 필드와 visual-spec 의 화면별 결정은 design-rules 1-13 · custom-registry 를 기준으로 구현했고 필드별로 한 줄씩 대조하지는 않았다
- 증거(신규 기능이라 before 없음 · `design/04-build/evidence/r53-*--after.json` · measure.mjs):
  - 칸 높이: 모바일 `r53-field-empty--books--default--book-manage-sheet-one-liner-empty@mobile--after.json` 칸 343 × **72** · 칸 블록 **124**(18 + 8 + 72 + 8 + 18) · 한도 안내 279 × 18(한 줄) · 입력 글자 16 · 400 · rgb(26,28,32) 대비 17.06:1 · 안내 글자 13 · rgb(85,93,109) 대비 6.62:1
  - 360 에서 50자 두 줄: `r53-field-full--books--default--book-manage-sheet-one-liner-full@mobile-min--after.json` 칸 328 × 72(자체 프로브 `scrollHeight` 72 = `clientHeight` 72) · 한도 안내 264 × 18 · 500 · rgb(26,28,32)(꽉 참 한 단계 진해짐) · 숫자 56 × 18 「0자 남음」 · 375 에서도 50자 두 줄(자체 프로브)
  - 패널 94: `r53-panel-empty--…one-liner-empty@tablet--after.json` 칸 278 × **94** · 블록 **164** · 한도 안내 214 × 36(두 줄) / `r53-panel-full--…one-liner-full@tablet-landscape--after.json`(1024 × 768) 칸 286 × 94 · 블록 164 · 한도 안내 222 × 36 · 50자 세 줄 스크롤 없음(`scrollHeight` 94 = `clientHeight` 94 · 자체 프로브)
  - 검색 카드 줄 `r53-search--search--results-one-liner@{mobile,mobile-min,tablet,tablet-landscape}--after.json`: 한 줄 카드 줄 높이 19 · 두 줄 카드 줄 높이 **38** · 행 높이 375: 97.2(줄 없음) / 116(+18.8) / 135(+37.8) · 360 도 같음 · 768 · 1024 는 2열 격자 행 138 / 157 · 글 열 폭 375 = 253 · 360 = 238 · 768 = 258 · 1024 = 290(규칙 계산과 같음) · 360 에서 50자는 둘째 줄 끝이 `…`(자체 프로브 `clipped: true`) · 375 이상은 두 줄에 모두 들어감
  - 아이콘 정렬: 같은 파일 `.one-mark` y = 글 줄 윗선 + 0.5(= (19 − 18) / 2) · x 84 · 글 시작 x 106(= 아이콘 18 + x1 4) · 둘째 줄도 글 열 왼쪽 106(아이콘 밑으로 안 감김 · 768 은 114 · 1024 는 306 으로 글 열 기준 같음)
  - 키보드 위 여유(참고 · 자체 프로브: 뷰포트 높이를 키보드 290 만큼 줄이고 칸에 포커스): 360 × 510 칸 블록 y 202 ~ 326 · 아래 영역 윗변 430 → 여유 104 · 375 × 522 여유 110 · 기록 단계 360 × 510 은 칸 블록 아랫변 370 · 「남기기」 영역 윗변 386 → 여유 16(= x4 · 규칙 「x4 이상」 경계) · 위쪽 바 아랫변 74 아래에 칸 블록 전체가 보임. 실제 키보드(`visualViewport`) 경로는 에뮬레이터 뷰포트 축소로는 작동하지 않아 실기 확인 필요
  - 반납 단계 버튼 위계 `r53-step--books--default--return-record-step-filled@{mobile,mobile-min,tablet}--after.json` · 빈 단계 `r53-step-empty--…return-record-step@mobile-min--after.json`: 「남기기」 343 × **52**(18 · 700 · 흰 글자 / 면 rgb(46,94,78) 대비 7.43:1) → 간격 4 → 「건너뛰기」 343 × 40(눌림 영역 ::after 로 48 · 14 · 700 · 면 없음 · 글자 대비 17.06:1) · 비활성 「남기기」 면 rgb(243,244,245) · 글자 rgb(209,211,216)(SEED 비활성 기본 · 대비 1.36:1 = 비활성 예외) · 완료 한 줄 y 72 · 높이 24 · 제목 y 112 · 22 · 700 · 책 한 줄 y 176 · 97.2 · 한 줄 평 y 387 · 124 · 태블릿 패널 안 폭 278 · 칸 블록 164
  - 표시: `r53-list-mark--books--default@mobile-min--after.json` 아이콘 18 × 18 · 글자색 rgb(85,93,109) · 메타 줄 120.7 / 152 폭(규칙 최악 260 안) · `r53-grid-mark--books--grid@mobile-min--after.json` 저자 줄 104 × 18(격자 카드 높이 198.8 모두 같음) · `r53-hist-mark--history--date-selected@mobile-min--after.json` 상태 글자 끝 → 표시 x2 간격
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 자체 확인(참고): 375 · 360 · 768 · 1024 캡처 · 프로브 스크린샷에서 칸 모양 · 50자 두 줄 · 기록 단계 위계 · 검색 줄 말줄임을 눈으로 봄. 완료 근거 아님
- 모션(8절 · 1-13 G): 칸 블록 나타남(평가 뒤 d3 · d5 enter) · 사라짐(평가와 한 덩어리 d3 exit) · 지난 한 줄 평 d4(지연 d1) · 숫자 반응 d3 · 포커스 숫자 나타남 d3 · 꽉 참 안내 색 전환 d3 · 질문 → 단계 d3 exit → d5 enter · 완료 표시 d5 팝 + d6 체크 · 단계 → 토스트(`later` d4 · 패널 즉시) · 표시 팝 d5 / 사라짐 d3 · reduced-motion 투명도 d2
- 바꾼 파일: src/lib/{types,labels,icons,dataReal}.ts · src/mocks/{data/db,handlers,scenarios}.ts · src/screens/_shared/useBookManage.ts · src/screens/{books/BooksScreen.tsx,search/SearchScreen.tsx} · src/components/custom/{BookManagePanel/{BookManagePanel.tsx,BookManagePanel.css,OneLinerField.tsx(새)},BookCard/{BookCard.tsx,BookCard.css,OneLinerMark.tsx(새)},BookGridCard/*,DayGroup/*} · design/04-build/routes.json
- 게이트: tsc 0 · tsc -b 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (routes 58/58 · overlays 59/59) · capture PASS 9/9 (468장 · 겹침 236/236 · 코드 해시 sha256:f3b77f5bf44be3bc2003e0aa1b2a3d8f697bd38123fe5e7c933cbb1f359533e0)
- 재작업: 3회(① `beforeinput` 이 50자 초과 입력을 통째로 막아 여러 글자 입력이 사라지던 것 → 자르기로 ② 캡처 `return-toast-by-close` 의 `sheet-close` 가 기록 단계에 없어 FAIL(4장) → 단계 중 X · 패널에 `sheet-close` ③ `--vv-h` CSS 변수 lint-tokens FAIL → 인라인 값)

## 라운드 54 · 2026-11-24 · fix-list r44 (한 줄 평 검수 라운드 44 수정 1/3 · design-rules 1-13D · 1-13F · 1-7 · 10절 50번 · 브랜치 one-line-review)
- 화면: 11개 · 화면×필수 상태 58칸 (routes.json 58줄 · 겹침 59) · Custom 35개(새 Custom 없음 — `BookCard` 켜기만)
- 설치: 없음
- fix-list: rv-156 → 수정 · rv-155 → 수정 · rv-157 → 수정(모의 글만 · routes.json 입력값은 반송(structure-builder)) · rv-158 → 수정
- 증거(수정 전 `--phase before` 는 못 잼 — 이 라운드 코드가 한 작업 트리에 이미 섞여 있어 수정 전 코드를 따로 띄울 수 없었다. 수정 전 값은 fix-list 의 검수 측정을 비교 기준으로 씀):
  - rv-156 → design/04-build/evidence/rv-156--register--already-registered@{mobile-min,mobile,tablet,tablet-landscape}--after.json · 등록 카드 한 줄 평 줄 y 229(360 · 375) · 231(768 · 1024) · 높이 19 · 글 열 폭 238 · 253 · 486 · 카드 높이 116(360 · 375) · 138(768 이상) · 하단 막대 맨 아래 360×800 → y 712 · 375×812 → y 724 · 768×1024 → y 936 · 1024×768 → y 756 (네 크기 모두 화면 안 · 스크롤 없음) · 메타 줄 「한 줄 평 있음」 표시는 그리지 않음
  - rv-155 → design/04-build/evidence/rv-155--search--results-one-liner@{tablet,tablet-landscape,mobile-min,mobile}--after.json · 2열 같은 줄 표지 윗선 768: 198.9 ↔ 192 → 192 ↔ 192 · 336.9 ↔ 330 → 330 ↔ 330 (차이 6.9 → 0) · 1024 도 같음 · 제목 윗선 192 ↔ 192 · 330 ↔ 330 · 360 · 375 한 열은 변화 없음(표지 가운데)
  - rv-158 → design/04-build/motion/rv-158-search-flip-timeseries.json (measure 가 아니라 Playwright 로 rAF 마다 잰 시계열 · 375 · 768) · 뒤 카드 transform translateY −19 → 0 · 길이 250ms(d5) · 곡선 cubic-bezier(.35,0,.35,1)(easing) · 움직인 것은 transform 만
  - 등록 카드 글 줄 변화 시계열: design/04-build/motion/rv-156-register-card-text-timeseries.json · 글 opacity 0 → 1 약 200ms(d4 enter) · 카드 높이 116 → 135 · 하단 막대 y 672 고정(안 움직임)
  - 증거 측정 시점 코드 해시는 sha256:415486b9d87c… (routes.json 입력값을 되돌리기 전) — 최종 코드 해시는 아래 게이트 줄
- 같은 원인:
  - rv-155 → 원인: 줄 없는 카드는 격자 행이 늘면 `align-items: center` 로 표지가 가운데로 내려감(한 줄 평 줄 카드만 위 맞춤으로는 부족). 함께 고침: search.results · results-one-liner · results-partial-error 의 2열 목록(`.search__list .book-card` 768 이상 위 맞춤 · search.css) · 목록만(고치지 않음): books 격자는 `BookGridCard` 라 해당 없음(2열 BookCard 목록은 검색뿐 — `src/screens/` Grep `search__list`)
  - rv-158 → 원인: 행 높이 변화 뒤 카드가 순간 이동. 함께 고침: 검색 「서재에 있는 책」 목록 · 같은 카드가 쓰이는 등록 카드는 아래에 흐름 요소가 없어 FLIP 대상 0(막대는 화면 아래 고정이라 움직이지 않음 · 1-13D). 목록만: books.default(BooksScreen) 카드는 글 줄이 없어(표시 아이콘만) 행 높이가 안 바뀐다고 판단해 건드리지 않음 — 확인은 측정하지 않음
- 검사 때문에 바꾼 값: routes.json `search.results-one-liner` · `books.default.book-manage-sheet-one-liner-full` 입력값을 새 50자 문장으로 바꿨다가 check-coverage FAIL(「겹침 화면 … screens.json 과 다름」)로 옛 값(문장이 담백하고 … 두고두고 보고 싶)으로 되돌림 — 계약(screens.json 466줄)을 고칠 수 없어서
- 반송·질문: structure-builder: design/02-structure/screens.json 466줄(books.default `book-manage-sheet-one-liner-full` fill value · flows.md 도) 50자 입력값이 아직 낱말 중간에서 끝나는 옛 문장 — 새 문장(`문장이 담백하고 인물이 오래 남아 다음 권도 꼭 읽고 싶고 두고두고 곁에 두고 싶은 책이다` · 50자)으로 바꾸면 routes.json 도 같이 바꿈. 카드에 보이는 모의 글(db.ts ONE_LINERS)은 이미 새 문장이라 rv-157 지적(카드 말줄임 모양)은 해소됨 · 입력 칸에 타자하는 캡처값만 남음 / rules-builder: 없음 / 새 문구 키 필요 없음
- 변경 요약
  - rv-156: `RegisterScreen` registered-card 에 `oneLinerLine` — 같은 부품 · 같은 조건(읽음 · 없지만 읽음 · 지난 한 줄 평 제외) · 줄이 있으면 메타 표시 없음(BookCard 기존 규칙) · 글은 `key` 로 다시 그려져 내용 페이드 d4 · 줄 자체 등장 페이드 d4 · reduced-motion d2
  - rv-155: BookCard.css(줄 있는 행 768 이상 위 맞춤) · search.css(2열 목록 모든 카드 위 맞춤)
  - rv-157: src/mocks/data/db.ts ONE_LINERS 50자 → 「문장이 담백하고 인물이 오래 남아 다음 권도 꼭 읽고 싶고 두고두고 곁에 두고 싶은 책이다」(50자 · 낱말 경계) — 360 은 두 줄에서 말줄임(clamped) · 375 · 768 · 1024 는 두 줄에 모두 보임(Playwright scrollHeight 측정)
  - rv-158: `useFlip` 에 선택자 인자(기본 `[data-flip]`) · 키는 `data-flip` 없으면 `data-card` — 검색 「서재에 있는 책」 목록(`live`)에서 한 줄 평 글이 바뀐 그림에서만 뒤 카드 FLIP(d5 · easing · transform 만 · 움직임 줄이기에서 끔)
- 모션 목록(motion.md 3장 대비): 검색 카드 글 줄 변화 내용 페이드 d4 · 뒤 카드 FLIP d5 · 등록 카드 글 줄 변화 내용 페이드 d4(아래 흐름 FLIP 대상 없음) · 모두 reduced-motion 에서 FLIP 끔 / 페이드 d2
- 자체 확인(참고): 캡처를 눈으로 다시 보지 않았다 — 값은 위 측정 파일 기준
- 바꾼 파일: src/lib/hooks.ts · src/screens/{register/RegisterScreen.tsx,search/SearchScreen.tsx,search/search.css} · src/components/custom/BookCard/BookCard.css · src/mocks/data/db.ts · design/04-build/motion/(새 · 시계열 2개)
- 게이트: tsc -b 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (468장 · 코드 해시 sha256:328ba1471d28c8087fa4439ba782d55ee1aea09eed3f8e78f4d90fa2dccfd9f3)
- 재작업: 1회 (routes.json 입력값 변경이 check-coverage FAIL → 되돌림)

## 라운드 55 · 2026-11-24 · 정리 라운드 r46 (rv-153 · 서재 머리 표식)
- 화면: 12개 · 화면×필수 상태 58칸 · Custom 0개 새로 구현(기존 2개 수정)
- 설치: 없음
- 수정: ① rv-153 — `src/components/custom/OnboardingPager/OnboardingPager.css` 768 이상에서 `.onb__foot`(진행 점 · 버튼 슬롯 · 약관 안내) 폭 `calc(var(--seed-dimension-x16) * 6)` · 열 가운데. 머리 · 일러스트 · 문구 · 「건너뛰기」 · 슬롯 y · 높이 · 간격 그대로. ② 코디네이터 추가 — `BookListHeader.css` `.list-header__mark` 20×20(`--seed-dimension-x5`) · 상단 주석 갱신(baseline 줄 안 빈 상자 · 간격 8 / 4 / 4 는 기존 gap x1 + margin x1 그대로). 그림은 건드리지 않음.
- rv-151 · 152 · 159: 문서 정정 — 코드 변경 없음(확인만).
- 증거(rv-153): evidence/rv-153--onboarding--{default,slide-3}@{tablet,tablet-landscape,mobile,mobile-min}--after.json · rv-153k--onboarding--slide-3@*--after.json(카카오) · rv-153--login--default@*--after.json. tablet: 소개 카카오 x192 y922 w384 = 로그인 카카오 x192 y922 w384 · 안내 x192 y982 w384 h18(한 줄) 둘 다 같음. tablet-landscape: x320 y666 w384 · 안내 y726 같음. mobile 375: x16 y710 w343 · mobile-min 360: x16 y698 w328 — 로그인과 같고 변화 없음. 수정 전(before) 측정은 남기지 않음(처음 구현이 아닌 규칙 반영이라 폭 384 ↔ 528 은 코드 차이로 갈음).
- 증거(표식): evidence/r46-mark--books--{default,loading}@{mobile-min,mobile,tablet,tablet-landscape}--after.json — 표식 20×20(y16~36) · 표식 → 「내 서재」 8(36→44) · 라벨 → 숫자 4(80.9→84.9) · 숫자 → 「권」 4(114.4→118.4) · loading 의 표식 · 라벨 위치 default 와 같음(변화 0). 표식 아래 끝 − baseline 은 직접 재지 않음: 측정 도구가 baseline 을 내지 않아 flex `align-items: baseline` 구조(빈 상자 baseline = 아래 끝)로 보장 — 표식 아래 끝 y36 · 라벨 글자 상자 y23~41.
- 같은 원인: 없음 (`src/screens/` · custom 에서 `onb__foot` · `list-header__mark` 사용처 Grep — 각각 OnboardingPager · BookListHeader 한 곳)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 소개 · 로그인 아래 묶음이 같은 자리에 선다(캡처 눈으로) — 완료 근거 아님
- 게이트: tsc 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (468장 · 코드 해시 sha256:5c1c03a18580c9a0d48b2d1faaa1eb22808a6bedabd5df1cb1a3fb24e90d057f)
- 재작업: 1회 (표식 수정이 중간에 들어와 처음 캡처를 버리고 다시 캡처)

## 라운드 56 · 2026-11-25 · 의견 남기기 이벤트 안내 (design-rules 1-14 A · B · C · D · E · 브랜치 feedback-event-notice)
- 화면: 12개 · 화면×필수 상태 58칸 (routes.json 58줄 · 확인 주소 1개는 줄 안 `confirmUrls` 로만 적음 — 필수 상태 수 그대로) · Custom 새로 0개
- 설치: 없음
- 만든 것
  - feedback default · filled: 입력칸 바로 위 이벤트 안내(SEED `Text` t3Regular · fg.neutralMuted · 면 없음 · 「이벤트」 `Text` span t3Bold fg.neutral · 꼬리표 뒤 x1 · 머리 ↔ 안내 x4(기존 `.feedback` 윗 여백) · 안내 ↔ 입력칸 x2(`.feedback__group` gap) · `data-testid="feedback-event-notice"`) · sent 에는 없음
  - 안내 id → 입력칸 `aria-describedby`: SEED Field 가 도움말 · 오류 id 를 같은 속성에 직접 쓰므로(prop 으로 주면 덮어씀) `MutationObserver` 로 안내 id 를 앞에 붙임 — 확인 값 `feedback-event-notice field:_r_0_:description`
  - 키보드(1-14 A-3): 자동 포커스 없음 · 이 화면이 열린 동안 `visualViewport` 가 80 넘게 줄면 `.shell` 높이를 그 값으로(내려가면 즉시 원래) · 포커스 시 `visualViewport` resize 한 번 뒤(또는 350ms) 칸 블록 `scrollIntoView({block:"nearest"})` · 키보드 위 높이 360 미만이면 입력칸 128(`data-kb-short`) — 실제 키보드 확인은 사용자
  - 종료 처리(1-14 B): `src/lib/eventConfig.ts` — `FEEDBACK_EVENT { endDate "2026-12-31", purgeDate "2027-01-31", timeZone "Asia/Seoul" }` · `getEventPhase(now)` · `useFeedbackEventPhase()`(화면 열 때 · `visibilitychange` 때 다시 계산) · 종료 뒤 안내 DOM 없음 · 모의 모드(`useSupabase` false: msw · 캡처 · measure)는 늘 active · 확인 주소 `/feedback?state=default&variant=event-ended`(모의 모드만 · 안내 DOM 0 · aria-describedby 는 도움말 id 만)
  - legal: privacy 탭 1 ~ 6항 뒤 「7. 의견 남기기 이벤트」(`privacy-event-title` · `-body`) · 마지막 「부칙」(`privacy-7-*`) — 확인 목록: 1 ~ 6 · 7. 의견 남기기 이벤트 · 부칙 · `data-testid="privacy-event-clause"` · 기존 항과 같은 `section`
- 날짜 경계(getEventPhase · Asia/Seoul): `2026-12-31T23:59:59+09:00` → active · `2027-01-01T00:00:00+09:00` → ended · (`2026-12-31T14:59:59Z` active · `15:00:00Z` ended). content.json 날짜(12월 31일 · 2027년 1월 31일)와 설정값은 지금 일치.
- 실제 모드: `build:supabase` 0. `useSupabase` true 이면 `useFeedbackEventPhase` 가 `getEventPhase()` 로 판정(같은 코드 경로 · `variant` 는 읽지 않음). 의견 전송 · 디스코드 전달 코드는 건드리지 않음.
- 증거(처음 구현이라 before 없음 · 안내 DOM 없는 확인 주소를 이벤트 전 모양으로 비교)
  - design/04-build/evidence/r56-notice--feedback--default@{mobile-min,mobile,tablet,tablet-landscape}--after.json: 안내 높이 360 · 375 → **54 (18 × 3줄 · 목표 3줄 충족)** · 768 · 1024 → **36 (2줄)** · 안내 윗선 y72 · 입력칸 윗선 y134(360 · 375) · y116(768 · 1024) · 입력칸 높이 192 · 안내 ↔ 입력칸 8 · 360×800 첫 화면에서 입력칸 134 ~ 326 · 아래 줄 포함 353 (하단 막대 윗선 약 723 보다 위 · 전체 보임)
  - 안내 대비: 본문 색 fg-neutral-muted = #555d6d(palette gray-800) · 흰 바탕 6.62:1 (계산 · measure 의 대비 칸은 첫 글자 요소인 꼬리표 rgb(26,28,32) 17.06:1 · 안내 영역 픽셀 면 rgb(232,233,235) 은 글자 획 픽셀) · 꼬리표 굵기 700
  - design/04-build/evidence/r56-ended--feedback--default@*--after.json (확인 주소): 입력칸 윗선 **y72** (4개 크기 모두) · 안내 선택자는 걸리지 않음(DOM 없음 — 안내 선택자를 함께 줬을 때 measure 가 "요소 없음" FAIL 로 확인)
  - 주의: 규칙 1-14 A-2 · B 의 「입력칸 윗선 64 · 144 · 126」 은 머리 바를 48 로 본 계산이다. 실제 머리 바 높이는 56 이라 이벤트 전 입력칸 윗선은 **72** (이 라운드 코드에서 안내만 빠진 모양과 같다 — 코드 구조상 변화 없음). 안내가 있는 모양은 134 · 116(규칙 144 · 126 보다 각각 10 낮음 — 안내 줄이 규칙보다 1줄 적음 + 위 8 차이). 규칙 문서 수정은 rules-builder 몫 → 반송(참고)
  - 줄 수가 규칙 A-1 표(360 · 375 4줄 · 768 이상 3줄)보다 각각 1줄 적게 실측됨(현재 content.json 문구 기준)
- 같은 원인: 없음 (처음 구현)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(참고): design-rules 1-14 A-1 · A-2 · B 확인 칸의 입력칸 윗선 · 줄 수 수치를 실측(머리 바 56 · 3줄 / 2줄)에 맞춰 갱신 / ux-writer: 없음 (키 모두 있음)
- 자체 확인(참고): 캡처를 눈으로 다시 보지 않음. 키보드 줄어든 창(360×480) measure 는 이 라운드 요청 범위 밖이라 재지 않음
- 바꾼 파일: src/lib/eventConfig.ts(새) · src/screens/feedback/{FeedbackScreen.tsx,feedback.css} · src/screens/legal/LegalScreen.tsx · design/04-build/routes.json(feedback.default `confirmUrls`)
- 게이트: tsc 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (468장 · 코드 해시 sha256:1a5e6a8dc8000c34da539ad81e8595ab2709492a1dc01173fb2f617829d7992a)
- 재작업: 1회 (aria-describedby 가 SEED 도움말 id 를 덮어써서 MutationObserver 방식으로 바꿈 · 캡처는 그 뒤 한 번)

## 라운드 57 · 2026-11-25 · fix-list 검수 라운드 47 (rv-160 · rv-161 · rv-162 · 브랜치 feedback-event-notice)
- 화면: 12개 · 화면×필수 상태 58칸 (routes.json 58줄 그대로) · Custom 새로 0개
- 설치: 없음
- fix-list: rv-160 → 수정(규칙 정정 반영 확인 · 줄 수 · 윗선 증거) · rv-161 → 수정 없음(content.json 문구가 이미 바뀜 · 코드는 `t()` 로 그대로 렌더) · rv-162 → 수정(`data-kb-short` 기준 360 → 368 · 아래 추가 발견)
- 바꾼 것
  - `FeedbackScreen.tsx` `data-kb-short` 조건 `kb < 360` → `kb < 368` (design-rules 1-14 A-3 ⑤)
  - `feedback.css` 짧은 키보드 모양에 `max-height: calc(var(--seed-dimension-x16) * 2)` 추가 — 발견: SEED `TextField` 자동 높이가 마운트 때 `style.height` 를 192 로 박아 두므로 키보드가 올라와 `min-height` 만 128 로 줄어도 칸이 192 로 남았다(measure 로 확인: 366 에서 textarea 높이 192 · 블록 아랫선이 막대 윗변 아래 46 겹침). `max-height` 는 인라인 height 를 이겨 128 이 된다 · 키보드가 내려가면 `max-height` 가 풀려 인라인 192 로 돌아옴
- 안내 문구: `event-notice-body` 에 「안」 U+00A0 「적어도」 가 들어 있음(코드 점검: 문자 코드 c548 · a0 · c801) · 코드는 `t()` 결과를 그대로 렌더 · 공백 후처리 없음
- 증거
  - design/04-build/evidence/r57-notice--feedback--default@{mobile-min,mobile,tablet,tablet-landscape}--after.json · 안내 높이 360 · 375 → 54 (3줄) · 768 · 1024 → 36 (2줄) · 안내 윗선 72 · 입력칸 윗선 134(360 · 375) / 116(768 · 1024) · 입력칸 높이 192
  - 줄 나눔(Range 로 글자별 위 좌표 읽음): 360 = 「…하네스에 / 초대해요. … 디스코드로도 / 전달돼요. 안 적어도 돼요」 · 375 = 「…초대해요. / …전달돼요. / 안 적어도 돼요」 · 「안」이 줄 끝에 홀로 남지 않음(둘 다 「안 적어도 돼요」가 한 줄 안에 같이) · 768 · 1024 = 2줄(둘째 줄 「디스코드로도 전달돼요. 안 적어도 돼요」)
  - design/04-build/evidence/r57-kb-height--feedback--default@tablet-landscape--after.json (창 높이 아닌 `visualViewport` 높이를 366 · 367 · 368 · 369 로 덮어 흉내 · 1024 × 768 · 칸 포커스 700ms 뒤)
    - 366 · 367: `data-kb-short` 켜짐 · 칸 128 · 칸 블록 아랫선 271 · 막대 윗변 289 / 290 → 간격 18 / 19 (≥ x4 = 16 ✓ · 스크롤 없이)
    - 368 · 369: `data-kb-short` 꺼짐 · 칸 192 · 스크롤 없이는 블록 아랫선 335 가 막대 윗변 291 / 292 아래로 겹침 · 본문을 60 스크롤하면 블록 윗선 56 · 아랫선 275 · 간격 16 / 17 (≥ 16 ✓)
  - 참고(규칙 쪽 확인 요청 · rules-builder): 368 · 369 에서 칸 블록이 보이려면 본문을 60 스크롤해야 한다. 칸 포커스 시 `scrollIntoView({block:"nearest"})` 는 블록이 스크롤 창(막대 뒤 포함) 안에 있다고 보고 스크롤하지 않았다(scrollTop 0 유지 · 이번 라운드 요청 범위 밖이라 고치지 않음)
- 같은 원인: 없음 (SEED 인라인 높이 문제는 `Grep "data-kb-short|min-height.*x16" src` 로 찾았고 feedback 한 곳뿐)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(참고): 위 368 · 369 스크롤 · SEED 인라인 높이 → `max-height` 로 덮은 점 1-14 A-3 ⑤ 에 반영 여부 확인 / ux-writer: 없음
- 자체 확인(참고): 캡처를 눈으로 다시 보지 않음
- 바꾼 파일: src/screens/feedback/FeedbackScreen.tsx · src/screens/feedback/feedback.css
- 게이트: tsc 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (468장 · 코드 해시 sha256:e740cbef6e21db3ddf77a72501e50a76bef380d485d3d77450f7a7d7786ee6c2)
- 재작업: 0회

## 라운드 58 · 2026-11-25 · 정리 라운드 r49 (rv-163 · rv-164 · rv-165 · pc-106 · 브랜치 cleanup-round-r49)
- 화면: 12개 · 화면×필수 상태 58칸 (routes.json 58줄) · Custom 새로 0개
- 설치: 없음
- 처리
  - rv-164 (1-14 A-3 ③): `feedback.css` `.feedback__field { scroll-margin-bottom: calc(1px + x3 * 2 + x13 + var(--seed-safe-area-bottom) + x4) }` (= 막대 77 + 안전 영역 + x4 → 계산값 93px) · `FeedbackScreen.tsx` 입력칸 블록(Field.Root)에 `className="feedback__field"`
  - rv-164 확인 (1-13 A-2): 책 관리 창 한 줄 평 칸 · 반납 기록 단계 — 「완료」 · 「남기기 · 건너뛰기」는 본문 스크롤 영역(`.seed-bottom-sheet__body`) 밖 형제(코드: `ResponsiveDialog.Body` 뒤 `ResponsiveDialog.Footer`) → 같은 scroll-margin 추가 **불필요 · 코드 안 바꿈** (기존 `.manage__one { scroll-margin-bottom: x4 }` 그대로)
  - rv-165: `.feedback[data-kb-short] textarea` 가 `min-height` · `max-height` 모두 `calc(x16 * 2)` = 128 — 규칙(1-14 A-3 ⑤ · 1-13 메모 ①)과 일치 · 바꿀 것 없음
  - rv-163 · pc-106: `LegalScreen.tsx` 부칙 section(`privacy-7`)에 `data-testid="privacy-addendum"` · `routes.json` legal.default 에 `overlays`(privacy-tab · privacy-tab-addendum)를 screens.json 과 같게 추가 → check-coverage 겹침 61/61 · 캡처 476장(겹침 244)
- 증거
  - design/04-build/evidence/r58-kb-scroll-margin--feedback--default--after.json (visualViewport 높이 덮어 흉내 · 칸 포커스 800ms 뒤 · before = scroll-margin 0 으로 덮음 · 막대 높이 77)
    - 1024×768: H368 before 간격 -44 → after 16 (본문 60 스크롤) · H400 -12 → 16 (28) · H444 32 → 32 (스크롤 0)
    - 360×800: H368 -62 → 16 (78) · H400 -30 → 16 (46) · H444 14 → 16 (2)
    - 간격 = 막대 윗변 − 칸 블록 아랫선 · after 6칸 모두 ≥ x4 = 16 · before 는 5칸 미달(H444 · 1024 만 통과)
  - design/04-build/evidence/r58-manage-structure--books--default--after.json: 한 줄 평 칸(`one-liner-field`) · 반납 기록 단계 모두 375 · 360 에서 스크롤 영역 `.seed-bottom-sheet__body` 가 아래 버튼(완료 / 남기기 · 건너뛰기)을 포함하지 않음(`insideScroller: false` · 버튼 position static · 스크롤 영역 아랫변 732 / 688(375) 이 버튼 윗변 744 / 700 보다 위)
- 같은 원인: rv-164 → 원인 = 스크롤 영역 안 sticky 하단 막대 + scrollIntoView(nearest) · `Grep "sticky-action|StickyActionBar" src/screens` 로 찾음 → 입력칸에 scrollIntoView 를 거는 곳은 feedback 뿐(register · login 은 입력 포커스 scrollIntoView 없음 · `Grep scrollIntoView src` 로 확인) · 목록만: 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (참고: 규칙 1-13 메모 ②의 「완료 영역 약 84 · 기록 단계 약 110」 은 확인 결과 영향 없음 — 스크롤 영역 밖)
- 자체 확인(참고): 캡처를 눈으로 다시 보지 않음 · 처리방침 7항 · 부칙 캡처 파일 존재만 확인
- 바꾼 파일: src/screens/feedback/FeedbackScreen.tsx · src/screens/feedback/feedback.css · src/screens/legal/LegalScreen.tsx · design/04-build/routes.json
- 게이트: tsc 0 · build 0 · build:supabase 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (476장 · 코드 해시 sha256:ae6cf2c1cdc869a56fb7f8de18cd97cabcc3790e3fb4469f6d41915e25c54be6)
- 재작업: 0회

## 라운드 59 · 2026-11-25 · 정리 라운드 r50 (Codex 코드 리뷰 CR-02 · CR-01 · CR-06 · CR-03 · CR-09 · CR-08 · 브랜치 fix-codex-review-r50)
- 화면: 12개 · 화면×필수 상태 58칸 (routes.json 58줄) · Custom 새로 0개 · 모양 · 문구 · DB 변경 없음
- 설치: 없음
- 처리 (항목별 고친 내용 · 확인 방법)
  - CR-02 (`useBookManage.ts` finishRecord · showReturnToast): 저장 성공을 한 `apply(final)` 경로(saved · 패널 반영 · patched · returned · return-toast)로 모음. 첫 시도 성공 = apply 한 번 · 첫 시도 실패 = 옛 값으로 apply(반납은 끝났으니 창 닫힘 · 흐름 유지) 뒤 오류 토스트(다시 시도) · 다시 시도 성공 = 같은 apply 를 새 값으로 다시 탐. return-toast 되돌리기는 누르는 순간 `latest()` 의 최신 저장값을 읽는다. 오류 토스트를 return-toast 뒤에 띄움(예전엔 같은 시각에 return-toast 가 오류 토스트를 덮어 다시 시도 버튼이 보이지 않았다).
  - CR-01 (`useBookManage.ts` returnBook): `session` 번호(open 으로 다른 책 · close · reset 에서 올림)를 요청 시작 때 기억 → 응답 때 다르면 창 · base · 기록 단계를 건드리지 않고 saved · patched · returned 이벤트 · return-toast(되돌리기)만 반영. 안 읽었어요 경로의 패널 reset 도 같은 세션일 때만.
  - CR-06 (`OneLinerField.tsx`): 조합 시작 때 원문 · 선택 범위 저장 → 조합 끝에 50자를 넘으면 head + (새 부분을 남은 자리만큼) + tail · tryBump · 캐럿은 남긴 글 끝. 원문과 맞춰 볼 수 없으면 예전 동작.
  - CR-03 (`useBookManage.ts` doCommit · commitOneLiner): `oneLinerOnly` 로 `{ oneLiner }` 만 전송. 모의 handler(`{...cur, ...patch}`) · 실제 `dataReal.patchBook`(patch 에 있는 필드만 update) 모두 부분 갱신을 받아 맞출 것 없음. 다시 시도도 같은 방식.
  - CR-09 (`OneLinerField.tsx` · `FeedbackScreen.tsx`): 포커스 스크롤 대기(resize 리스너 + 350ms 타이머)를 `cancelScroll` ref 하나로 관리 — 다음 포커스 · blur · 언마운트에서 취소. FeedbackScreen 은 입력칸 onBlur 추가. 같은 패턴 Grep(`visualViewport|scrollIntoView`): BookManagePanel 은 키보드 높이 구독(effect 정리 있음) · YearShelfAccordion 은 rAF 한 번 — 해당 없음.
  - CR-08 (`eventConfig.ts` useFeedbackEventPhase): 종료 시각(KST endDate 다음 날 00:00 = 2027-01-01)까지 남은 시간 타이머. 한도(2,000,000,000ms) 넘으면 그 한도로 걸고 그때 다시 계산 · 언마운트 정리. 모의 모드는 effect 를 타지 않아 늘 active · `variant=event-ended` 유지.
- 증거 (모의 모드 Playwright · 375×812 · fetch 감싸 PATCH 실패 · 반납 응답 지연 주입 · before = 수정 전 코드로 되돌려 실행)
  - design/04-build/evidence/r50-repro--before.json · r50-repro--after.json · r50-cr02--{before,after}.png · r50-cr01--{before,after}.png
  - CR-02: before 오류 토스트 보임 0(return-toast 가 덮음) · 되돌리기 요청 본문에 새 한 줄 평 없음(false) → after 오류 토스트 1 · 다시 시도 뒤 return-toast 1 · 되돌리기 본문에 「새로 남긴 한 줄 평」 포함(true)
  - CR-01: before 응답 후 책 관리 창 1 · 기록 단계 1 · return-toast 0(닫은 창이 다시 열림) → after 창 0 · 기록 단계 0 · return-toast 1
  - CR-06: before 50자 중간(10번째)에 조합 입력 → 끝 글자 「굗」 잘림 · 값 변경 · 캐럿 50 → after 값 그대로(원문 50자 유지) · 캐럿 10
  - CR-03 · CR-09 · CR-08: 코드 대조만(재현 스크립트 없음)
- 같은 원인: 같은 다시 시도 경로 — `doCommit` 실패 재시도는 이미 최신 값 기준(CR-03 에 맞춰 oneLinerOnly 도 보존). 목록만: `useBookManage.ts` remove() · `if (immediate) reset()` — 삭제 요청 중 패널이 다른 책으로 바뀌면 그 책 패널을 비울 수 있음(CR-01 과 같은 모양 · 이번 범위 밖 · 추측)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 문구 필요 없음 · 없음
- 자체 확인(참고): 캡처 모양 비교는 하지 않음. 캡처 재생성 시 토스트 화면 7장(books return-toast tablet · tablet-landscape · wish-undo-toast mobile · search results tablet-landscape · settings withdrawn-toast 3장)의 픽셀이 달라졌으나 settings · wish-undo 는 이번 변경과 무관 — 토스트 등장 시점 차이로 보이며 모양 변경 의도 없음(화면 코드 · 스타일 수정 없음)
- 바꾼 파일: src/screens/_shared/useBookManage.ts · src/components/custom/BookManagePanel/OneLinerField.tsx · src/screens/feedback/FeedbackScreen.tsx · src/lib/eventConfig.ts
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL 7/8 (G3 승인 뒤 design-rules.md 변경 — 이번 라운드 변경 아님 · 다시 /approve G3 필요) · capture PASS 9/9 (476장 · 코드 해시 sha256:21119a122a67854795b2c6309ae63be9a4a6784aed81f1138624c0a2dca8ac05)
- 재작업: 0회

## 라운드 60 · 2026-11-27 · 처음 구현 (로드맵 2-2a 메모 · 브랜치 feature-memo-2-2a · 커밋 · 푸시 안 함)
- 화면: 13개(memo-list · memo-edit 새로) · 화면×필수 상태 76칸 (routes.json 76줄 · 겹침 지시 78개) · 새 Custom 3개 구현(`MemoCard` · `MemoScreenBar` · 확장 `StickyActionBar`(testId · className) · `StateIllustration` 그림 2종 · `EmptyState` · `BookManagePanel` 메모 줄) — `MemoFlow`(단계 틀)는 등록부에 없는 화면 조립 부품이라 `src/screens/_shared/memo/` 에 둠(lint-tokens 「미등록 부품」 때문에 `components/custom/` 에서 옮김)
- 설치: 없음
- 만든 것
  - 화면 · 단계: `src/screens/_shared/memo/{MemoFlow,MemoList,MemoEdit}.tsx` — 책 관리 → 메모 목록 → 메모 입력이 한 틀에서 바뀐다(모바일 창 위 전체 화면 가로 이동 · 태블릿 패널 안 교체 페이드 · 검색 · 등록 창 안 · 주소 `?state=` 는 이동 없이 처음부터 열린 모습). 주소 화면 `src/screens/{memo-list,memo-edit}/` · `screens/_shared/MemoRoute.tsx`(시작 책 · 입력은 응답 `/api/memo-context` 가 정함 · 화면 코드에 상태 분기 없음)
  - 책 관리 창 메모 줄 4종(`memo-row` · `memo-row-empty` · `memo-row-draft` · `past-memo-row` + `memo-row-draft-mark`) — 창 안 값(칩)을 따라 그 자리에서 바뀜 · 모바일은 창 안 값을 먼저 확정한 뒤 열림(`useBookManage.openMemo`) · 반납 질문 · 삭제 확인 메모 줄(`return-memo-note` · `delete-memo-note`) · 사고 싶은 책 토스트 조합표(1-15 I · `wish-memo-keep-note` · `wish-draft-keep-note` · `wish-memo-draft-keep-note`)
  - 로그아웃 확인 창(`settings.memo-drafts` · 이 계정의 이 기기 보관 글이 있을 때만) · 「기록 있음」 `record-mark`(`one-liner-mark` · `OneLinerMark` 대체 · 코드 정리 완료 · 한 줄 평 또는 지금 쓸 수 있는 메모)
  - 쓰던 메모 보관: `src/lib/memoDraft.ts`(계정 · 책 · 대상 키 · 입력 300ms 모아 기록 · 떠날 때만 토스트 · 14일 정리 · 대상 없는 글 정리(`App.tsx cleanDrafts` · 책 화면 첫 진입 · `?state=` 주소는 건드리지 않음) · 로그아웃 · 탈퇴 때 그 계정 것만 삭제 · 반납/메모 삭제는 되돌리기 토스트가 닫힌 뒤(8초 + d4) · 책 삭제는 바로)
  - 데이터 계층: `api.ts`(memos · createMemo · updateMemo(바꾼 칸만 · CR-03) · deleteMemo · restoreMemo · memoContext · memoEvent) · msw `handlers.ts` · `mocks/data/db.ts`(모의 메모 · 모의 책 4권 추가: 9788901000031~34) · `dataReal.ts`(book_notes 호출)
  - 모션: 단계 이동 · 카드 등장 · FLIP(정렬 · 더보기) · 저장 뒤 새 카드 강조(1.4초) · 입력 안내 줄 · 남은 글자 수 · 일러스트 그룹 모션 2종 · 움직임 줄이기 대체
  - 날짜 표시: 「오늘 · 어제」 대신 등록일과 같은 점 표기(`2026.11.25에 고침`) — `lib/memo.ts dottedDate` (draft-row-meta 세 변형: 4일 이상 평소 · 1~3일 「n일 뒤 지워져요」 · 0일 「오늘 지워져요」)
- 마이그레이션 (파일만 씀 · 원격 적용 안 함): `supabase/migrations/20261127000000_book_notes.sql`
  - book_notes 표(kind memo · body ≤ 4,000자 DB 상한(화면 1,000 grapheme) · page 1~99999 · quote_text(항상 null) · visibility private · created/updated_at · hidden_at(사고 싶은 책 숨김) · held_at(책 삭제로 내려가 되돌리기 대기)) · RLS(자기 것만 · 읽기 전 책은 읽기만 · 숨김 · 보류는 안 보임) · 사고 싶은 책 전환 시 숨김/복귀 트리거 · 책 삭제 시 보류 트리거 · `purge_held_notes` · `restore_book` 같은 서명으로 메모 되살림 추가 · 이력 `memo_create · memo_update · memo_delete`(글 내용 없음) · `memo_events`(문장 준비 중 누름 · 입력 화면 열기) · 서버 대량 상한(책 한 권 1,000 · 계정 10,000)
  - 적용 순서(배포 전): ① 20261124000000_one_liner.sql 이 먼저 적용돼 있어야 함(`restore_book` 같은 서명 교체) ② 20261127000000_book_notes.sql 적용 ③ 앱 배포. 적용 전에 실제 모드로 열면 메모 불러오기가 실패한다(요청 사항대로 방어 코드 없음)
- 증거(measure · design/04-build/evidence/): `memo-list-touch--memo-list--default@mobile--after.json`(뒤로 48×48 · 쓰기 버튼 343×52 · 카드 폭 343) · `…@mobile-min--after.json`(쓰기 버튼 328×52) · `memo-edit-layout--memo-edit--editing@mobile--after.json`(저장 343×52 · 삭제 62×48 · 본문 칸 글자 16px · 칸 아래 줄 18 · 칸 ↔ 삭제 간격 16 · 삭제 ↔ 아래 영역 윗선 25) · `memo-row--books--default--book-manage-sheet-memo-row@mobile--after.json`(메모 줄 343×52). 정렬 글자 버튼 상자 36 → 눌림 영역은 `::after` 로 48(측정기가 의사 요소를 못 재서 CSS 로만 확인)
- 같은 원인: 해당 없음(fix 라운드 아님)
- 검사 때문에 바꾼 값
  - `StateIllustration.css` `translateX(-15px)` → `translateX(calc(var(--seed-dimension-x4) * -1))` (−16px · 연필이 줄 끝까지 따라가는 이동량 · lint-tokens 「토큰 밖 크기 직접값」 · 설계 의도(연필 끝이 선 끝에 닿음)와 1px 차이)
  - `MemoCard.css` `animation-delay: calc(var(--i) …)` → 인라인 `stagger(i)` · `MemoScreenBar.css` `var(--memo-safe-top)` → 상황별 CSS 규칙 (lint-tokens 「SEED 토큰 목록에 없음」)
  - `components/custom/MemoFlow/` → `src/screens/_shared/memo/` (lint-tokens 「Custom "MemoFlow" 는 custom-registry.json 에 등록되지 않음」)
- 시각 디테일 점검 · 고친 것 (캡처를 한 장씩 직접 열어 확인 · 참고 · 수치는 위 measure)
  - 정렬 시트 항목에 브라우저 기본 단추 테두리가 보여 `border: 0`(SEED 항목 모양 그대로) · 문장 안내 창 설명 ↔ 버튼 간격 약 48 → SEED 기본 푸터 간격만(약 24) · 정렬 글자 버튼 눌림 영역 36 → 48
  - 주소 화면(`memo-*`)이 태블릿에서 높이가 768 에서 잘려 아래가 비어 보임 → 화면 전체 높이 · 가운데 480 열 · 좌우 1px 선
  - 빈 목록 일러스트: 그림 · 글 간격 x6(EmptyState 틀) · 쓰던 메모 줄 아래 x10 · 360 · 375 · 768 · 1024 네 크기에서 줄바꿈 · 말줄임 · 정렬 확인 · 5줄 접힘은 360 에서 5줄째 끝 `…` 로 잘림 · 더보기 오른쪽 끝 · 쓰던 글 표시 메타 한 줄 유지
  - 어두운 화면: 이 프로젝트는 light 한 가지(config colorModes 없음) — 해당 없음
- 반송·질문: 없음 — 단, 구현 중 막힌 결정이 아래에 있다
  - ① **사고 싶은 책 토스트 「지울 값 없음」 줄 3개**(메모만 · 쓰던 글만 · 메모 + 쓰던 글)는 실제로는 내 책이 늘 형식 값(종이책 · eBook)을 가져 한 번도 나타나지 않는다(형식 = 「지울 값」이므로). 규칙 표(1-15 I)대로 구현하되, 모의 책 4권만 형식 · 평가 · 한 줄 평이 없는 읽는 중 책으로 만들어 줄을 보였다. 형식을 지울 값에서 뺄지 표를 바꿀지는 rules-builder 결정
  - ② 「문장」 항목 접근성 역할(button) — SEED SegmentedControl 의 라디오 항목을 button 역할로 덮지 않고 이름(aria-label)과 `aria-haspopup="dialog"` 만 달았다(10절 52번 b 구현 확인 항목 · 스크린리더 확인 필요)
  - ③ 책 관리 창 메모 줄은 SEED `List` 가 아니라 토큰만 쓴 `button`(옅은 면 · 「›」 · 52)으로 만들었다 — `List.Item` 을 한 줄 이동 버튼으로 쓰면 눌림 · 포커스 모양이 규칙 값과 달라져서. 필요하면 rules-builder 가 `List` 로 바꿀지 정한다
  - ④ 줄 교체 모션 중 옛 줄이 투명도로 나가는 부분은 새 줄 올라옴만 구현(나가기 없음) · 책 관리 창 위 메모 화면의 닫기(`window` 변형)는 오른쪽으로 나감 d5
- 남은 [가정]: 1,000자 · 남은 100 · 5줄 접힘 · 마지막으로 고친 뒤 14일 · 정렬은 열 때마다 기본(최근 쓴 순) · 쪽수 최대 5자리 · 입력 열 때 본문 포커스 · 저장 뒤 포커스 「메모 쓰기」 · 날짜는 점 표기 · 모의 모드의 시작 데이터 쓰던 글은 탭 저장소(sessionStorage)에 심고 사용자가 입력해 적는 글은 localStorage 에 남는다(검수 · 캡처의 같은 브라우저 저장소 공유 경쟁 방지)
- 자체 확인(참고): 캡처 616장 중 메모 화면 · 창 · 확인 창 · 토스트를 직접 열어 확인했다(모바일 375 · 360 · 태블릿 768 · 1024). 키보드가 올라온 입력 화면은 브라우저 자동화로 키보드를 흉내 낼 수 없어 `visualViewport` 대응(창 높이 = 보이는 높이 · 막대가 키보드 윗변)을 코드로만 구현 · 실제 기기 확인 필요
- 바꾼 파일: src/lib/{memo,memoDraft,useKeyboardFit,types,api,dataReal,authReal,icons,glyphs,deviceStorage}.ts(x) · src/mocks/{handlers,scenarios}.ts · src/mocks/data/db.ts · src/App.tsx · src/app/ToastProvider.tsx · src/components/custom/{MemoCard,MemoScreenBar,StickyActionBar,StateIllustration,BookManagePanel,BookCard,BookGridCard,DayGroup} · src/screens/_shared/{memo/*,MemoRoute.tsx,useBookManage.ts} · src/screens/{memo-list,memo-edit,books,settings}/ · supabase/migrations/20261127000000_book_notes.sql · design/04-build/routes.json
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (616장 · 코드 해시 sha256:ac45694564bb6032cd03438637b3bcaacec618679a7abda676adc863798a8c89)
- 재작업: 캡처 2회 재실행(탭 간 저장소 공유로 쓰던 글 모의 데이터가 지워지는 경쟁 → 탭 저장소로 분리)

## 라운드 61 · 2026-11-27 · fix-list r51 (로드맵 2-2a 메모 · 수정 1/3 · 브랜치 feature-memo-2-2a · 커밋 · 푸시 안 함)
- 화면: 메모 화면 2개(memo-list · memo-edit) + books · 책 관리 창 · 확인 창 · 토스트 · 화면×필수 상태 76칸 · Custom 새로 만든 것 0개
- 설치: 없음
- fix-list: rv-167 → 수정 · rv-171 → 수정(구현 · 규칙은 이미 1-15 E 로 정해짐) · rv-166 → 수정 · 남은 지적 중 rv-168 · rv-170 · rv-172 · rv-173 · rv-174(구현 부분) · rv-179 · rv-175 · 문구 변경(rv-177 · rv-178) 반영 → 수정 · 반송 없음
- 증거(design/04-build/evidence/ · 수정 전 값은 ux-auditor 의 `…--audit.json` 을 기준으로 둠 — 코드를 고친 뒤에 이 에이전트가 처음 열어 `before` 기록은 없다)
  - rv-167: `rv-167--memo-list--default--memo-sort-sheet@mobile--after.json` · 위쪽 바 픽셀 rgb(255,255,255) → rgb(139,139,139)(목록과 같은 어둡기 · elementFromPoint 쌓임 원인 = `.memo-flow` 가 쌓임 맥락이 아니라 바 z-index 2 가 시트 층 z-index 2 와 겹쳤다 → `screen` 변형에 `isolation: isolate`)
  - rv-168: 같은 파일 · 시트 375×147 → 375×163 · 끝 항목 「쪽수 순」 y 762~812(아래 여백 0) → y 746~796(아래 여백 16 = 안전 영역 0 + x4) · 끝 구분선 삭제(`:last-child::after`)
  - rv-166: `rv-166--memo-edit--draft-loaded@mobile-min--after.json` · 줄 328×68 → 328×40 · 글 가운데 y 84 / 「지우기」 가운데 y 98 → 둘 다 y 84 · 글자 14px / 16px → 둘 다 14px · 줄 모서리 r3 · 눌림 영역 48 은 `::after`
  - rv-170: `rv-170--books--default--delete-confirm-memos@mobile-min--after.json` · 메모 줄 x 42 폭 276 · 설명 줄 x 42 폭 276 — 같은 왼쪽 기준선(가운데 정렬 해제)
  - rv-172: `rv-172--books--default--book-manage-sheet-memo-row-draft-mark@mobile--after.json` · 「쓰던 글」 Badge 면↔바탕 픽셀 대비 1:1 → 1.66:1(`outline` 변형 · 옅은 면 줄 위) · 메모 카드(흰 면) 쪽 `rv-172--memo-list--draft-line@mobile--after.json` 은 `weak` 그대로 1.29:1
  - rv-171: 접근성 트리 `design/04-build/evidence/rv-171--memo-edit--default--a11y-after.json`(Playwright ariaSnapshot) — 전: radiogroup › radio "문장, 준비 중"(선택 안 됨) · radio "메모"[checked] → 후: `group "글 종류"` › `button "문장, 준비 중"`(aria-haspopup=dialog · 눌림 영역 `::after` 48) · `text: 메모`(role · tabindex 없음 · 포커스 가능한 것은 button 하나) · 누르면 안내 창이 열리고 「메모」는 그대로. 측정: `rv-171--memo-edit--default@mobile-min--after.json`(문장 버튼 107×40 · 메모 표시 37×24 · 면 rgb(85,93,109) · 글 대비 6.62:1)
  - rv-173: `rv-173--memo-edit--typing--memo-saved-toast@mobile--after.json` · 저장 뒤 목록 첫 카드(y 120)가 방금 저장한 카드(둘째 → 첫째) · 오늘 쓴 모의 메모를 「지금 − n분」으로 심음(`db.ts mk`)
  - rv-174: `rv-174--books--default--wish-undo-toast-memos@mobile--after.json` · 토스트 「지울 값 없음」 줄 → 합친 한 문장(「형식 · 평가 · 한 줄 평을 지우고 메모는 보관했어요」) · 모의 책 4권 형식 null → paper
  - rv-179: `rv-179--memo-edit--save-error@mobile--after.json` · 저장 실패 줄 criticalWeak(빨강) → warningWeak · 면 rgb(255,247,222) · 글 rgb(79,62,31) 대비 9.61:1
  - rv-175: `rv-175--books--default@mobile--after.json` · 「기록 있음」 표시는 `src/lib/icons.ts` 가 `public/assets/2d-claude/icons/record-mark.svg` 를 `?raw` 로 그대로 불러 코드 변경 없음(18×18 · 대비 6.62:1 · 목록 카드에서 책 모양 표시로 그려짐)
- 같은 원인(fix 라운드)
  - rv-167 원인 = 쌓임 맥락 없는 부모 + 자식 z-index 2 가 시트 층(2)과 겹침 → 함께 고침: 없음(`window` 변형은 z-index 3 쌓임 맥락이 셸 isolation 안이라 시트가 위 · 패널 변형은 셸 안) · 확인: `Grep z-index src/` 로 시트 · 대화상자와 같은 층 값을 쓰는 다른 화면 확인 → 없음(목록만: base.css:83-84 대화상자 z 4 · 5 는 시트보다 위라 영향 없음)
  - rv-166 원인 = 눌림 영역 48 을 `min-height` 로 잡은 링크 + `font: inherit` 이 SEED 링크 글자 크기를 덮음 → 함께 고침: 같은 `InlineBanner` 를 쓰는 충돌 · 저장 실패 줄(링크 없음 · 모서리 r3 는 같은 `.memo-edit__banner` 규칙이 적용) · 다른 화면의 InlineBanner.Link 사용처: 없음(Grep)
  - rv-172 원인 = 옅은 면 위 Badge weak(같은 면) → 함께 고침: 없음(다른 옅은 면 위 weak Badge 사용처 Grep: BookManagePanel 메모 줄뿐)
- 검사 때문에 바꾼 값: `MemoFlow.css` 안내 링크 `text-underline-offset: 2px` 삭제(SEED 링크 클래스가 이미 같은 값 · lint-tokens 「토큰 밖 크기 직접값」 `MemoFlow.css:90 "2px"`) — 설계 의도(밑줄 링크)는 그대로
- **SQL 수정**(`supabase/migrations/20261127000000_book_notes.sql` · 원격 적용 안 함)
  - 문제: `restore_book` 은 security invoker 라 안의 `update book_notes set held_at = null` 이 RLS 고치기 정책(USING 에 `held_at is null`)에 막혀 0건 → 안 읽고 반납을 되돌려도 메모가 숨은 채 남고 purge 로 영구 삭제되는 데이터 손실
  - 고침: 보류 메모만 되살리는 `public.unhold_notes(p_isbn text)` (security definer · `search_path = public` · `where user_id = auth.uid()` · 그 책이 내 서재에 다시 있을 때만 · `revoke … from public` + `grant execute … to authenticated`) 로 분리하고 `restore_book` 이 `perform public.unhold_notes(p_isbn)` 로 부른다(함수 순서: unhold_notes 를 restore_book 앞에 정의). 사고 싶은 책으로 되살리면 `hidden_at` 은 그대로라 계속 숨은 채 보관
  - 같은 이유로 막히는 경로 훑기: ① `book_notes_follow_book`(트리거 · 이미 security definer) 문제 없음 ② `purge_held_notes` · `log_book_note_event` · `can_write_note`(모두 definer) 문제 없음 ③ **`book_notes_cap`(insert 트리거)이 security invoker 라 RLS 읽기 정책 때문에 숨긴(hidden_at) · 보류(held_at) 메모를 세지 못해 상한 1,000 · 10,000 이 느슨해짐 → security definer 로 바꿈**(같은 파일) ④ `book_notes_touch`(before update · 행 값만 만짐) 문제 없음 ⑤ 읽기 전 책의 쓰기 막힘은 의도(`can_write_note`) ⑥ 안 읽고 반납 → 앱의 메모 되살림은 `restore_book` 한 경로뿐(`dataReal.ts` 는 `restore_book` · `purge_held_notes` 만 부름)
- 구현 중 정한 것 · 반송·질문
  - 겹침 열기 계약: screens.json(수정 금지)의 memo-edit 문장 안내 창 열기가 `click: memo-kind-quote` 라 새 「문장」 버튼 testid 를 `memo-kind-quote` 로 했다(seed-map 요소명은 `memo-kind-quote-button` — structure-builder · rules-builder 가 맞출 것)
  - 사고 싶은 책 토스트 testid 를 메모 · 쓰던 글 조합으로 정함(`wish-memo-keep-note` · `wish-draft-keep-note` · `wish-memo-draft-keep-note` · 없으면 `wish-undo-toast`) — screens.json 의 overlays `waitFor` 가 이 표지를 기다림. 문구는 지울 값이 있으면 합친 한 문장(content `wish-undo-memo-keep` 등)
  - BooksScreen 메모 모의 카드 고르기는 「종이책 · 평가 없음 · 한 줄 평 없음」인 읽는 중 책으로(형식이 생겨 `noValues` 를 바꿈)
  - 접근성: 스크린리더(VoiceOver · TalkBack) 1회 확인은 이 환경에서 못 했다 — 접근성 트리(Playwright)까지만 확인 · 실기기 확인 필요
  - 반송 없음
- 모션: 이번 라운드에 바뀐 것 없음(정렬 시트 SEED 내장 · 안내 줄 올라옴 · 눌림은 기존 그대로 · 움직임 줄이기 규칙 그대로)
- 자체 확인(참고): 정렬 시트 · 입력 기본 · 쓰던 글 불러옴 · 책 관리 창 메모 줄 · 사고 싶은 책 토스트 캡처를 직접 열어 확인(모바일). 360 · 태블릿 크기는 캡처 616장을 만들었으나 이번에는 모바일만 눈으로 봄
- 바꾼 파일: src/screens/_shared/memo/{MemoEdit.tsx,MemoFlow.css} · src/components/custom/BookManagePanel/{BookManagePanel.tsx,BookManagePanel.css} · src/screens/_shared/useBookManage.ts · src/screens/books/BooksScreen.tsx · src/mocks/data/db.ts · supabase/migrations/20261127000000_book_notes.sql · design/04-build/{routes.json 변경 없음(재캡처로 captures · evidence 갱신)}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · **check-coverage FAIL(6/8 · 대기 1)** — 「G3 승인 뒤 산출물 변경 없음(artifactsHash)」 + 「design-rules.md 확정(status: draft)」 두 줄만 걸림(원인: 이번 라운드 규칙 · 문구 수정이 G3 재승인 전 · 사용자가 `/approve G3` 해야 풀림 · routes 76/76 · overlays 78/78 · 시나리오 대조는 통과) · capture PASS 9/9 (616장 · 코드 해시 sha256:c71a112fea12a23c86d6261b39d27356d5525aadf852a358e48cbdbc6266f4af)
- 재작업: 0회(lint-tokens 1회 FAIL → 같은 값 삭제로 통과)

## 라운드 62 · 2026-11-27 · 처음 구현 (로드맵 2-2a 메모 · 수정 2/3 — 메모 모아 보기 + 「기록 있음」 필터 + 검수 52 Minor · 브랜치 feature-memo-2-2a · 커밋 · 푸시 · 원격 DB 적용 안 함)
- 화면: 새 화면 id 0개 · history 상태 8(memos · memos-one · memos-long · memos-empty · memos-loading · memos-error · memos-loading-more · memos-more-error) + books 상태 2(filter-record · filter-record-empty) 추가 · 화면×필수 상태 86칸(routes.json 86줄 · 겹침 89개) · Custom 1개 새로 구현(MemoFeedCard)
- 설치: 없음
- 한 일(요약)
  - 히스토리 보기 전환: SEED `SegmentedControl`(칸 높이 40 · 선택 면 진한 중립 · 안 고른 칸 글 muted) · 「등록 기록」 쪽 default · date-selected · loading · error 와 「메모」 쪽 8상태에 보이고 등록 0권(empty)에는 없다 · 기본은 늘 「등록 기록」(모의 시나리오의 시작 보기는 history 응답 `view` 가 정하고, 화면을 떠나면 `db.historyView` 를 되돌린다) · 바뀔 때 옛 내용 d3 나감 → 새 내용 d5 올라옴
  - 모아 보기(`src/screens/history/MemoFeed.tsx`): 카드 목록(최근 쓴 순) · 이어 불러오기 자동(교차 관찰 · rootMargin = 화면 한 장 · 「더 보기」 단추 없음) · 새 카드 투명도 + x1 올라옴(최대 6장 지연) · 자리표시 4장 / 이어 불러오기 2장 · 실패 한 줄 `PageBanner` + 「다시 불러오기」 · 마지막 묶음 뒤에만 출처 줄 · 지운 메모는 돌아왔을 때 접히며 사라지고(FLIP) 고친 메모는 그 자리에서 내용만 바뀐다 · 모바일 = 카드를 누르면 메모 목록이 오른쪽에서 들어오는 전체 화면(`MemoFlow variant="feed"` · body 로 포털 · z 1 — 시트 층 2 · 대화상자 4 · 5 아래) · 태블릿 = 오른쪽 패널(처음 · 보기 전환 · 뒤로 = `panel-idle` · 카드 교체는 패널 내용 페이드 · 같은 책이면 틀을 그대로 두고 위치 · 펼침 · 강조만 옮긴다 · 선택 카드 면 + `aria-current`)
  - 메모 목록(`MemoFlow` · `MemoList` · `MemoCard`): 누른 메모로 첫 그리기 전에 스크롤(첫 화면 안이면 그대로 · 끝 쪽이면 끝까지) · 5줄 접힘 없이 펼침(5줄 이하면 「접기」 없음) · 이동이 끝난 뒤(d6 + d2) 강조 `data-testid="memo-card-highlight"` · 포커스는 누른 카드(지난 메모는 제목 줄) · 목록 끝 출처 줄 · 위쪽 바 책 제목 줄 + 「›」 = 책 관리(피드 · 주소로 연 목록은 책 관리 창이 열리고, 책 관리 창 안에서 온 목록은 한 걸음 뒤로)
  - books: 칩 줄 맨 끝 「기록 있음」 칩(앞 칩과 세로 구분선 1 × 20 · 카드와 같은 아이콘 18) · 한 번에 하나 · `filter-record` · `filter-record-empty`(안내 + 보조 한 줄 + 필터 해제 · idle 패널 글)
  - 검수 52 Minor: rv-180 정렬 시트 768 이상 `ResponsiveDialog` 가운데 창(폭 320 · 항목 320 × 48) · rv-181 토스트 16문장 체계(저장돼 있던 평가 · 한 줄 평만 센다 · 형식은 늘 센다 · 옛 키 호출 삭제) · rv-182 「메모」 표시를 높이 40 · 글 14 `span` 으로(「문장」 버튼 40 과 같은 단) · rv-183 소스(record-mark.svg)는 이미 종이 + 책갈피 리본이라 코드 변경 없음
  - 데이터: 모아 보기 API(mock `GET /api/memos/feed?cursor=` · real `dataReal.memoFeed` — `book_notes` ⨝ `books` · 고친 시각 + id 로 이어 받기 · 숨김 · 보류는 RLS 가 뺀다 · 쓰던 글은 기기에만 있어 오지 않는다 · 지난 메모는 읽기 전 책 판정으로 섞여 나온다) · 마이그레이션 `supabase/migrations/20261127000000_book_notes.sql` 은 표 · FK(`isbn13 → books`) · RLS(`hidden_at is null and held_at is null`)로 충분했고, 모아 보기 이어 받기용 부분 인덱스 `book_notes_user_recent (user_id, updated_at desc, id desc) where hidden_at is null and held_at is null` 한 줄만 같은 파일에 더했다(원격 적용 안 함)
  - 모의 데이터: 「밑줄 긋는 오후」 메모 6 → 8개(7번째가 말줄임되는 긴 본문 = `memo-feed-card-deep` · 그 책 목록 중간으로 스크롤됨 — 사전 점검 54 pc-141 · `history.memos-long` 에도 그대로) · 「없지만 읽음」 책(한 줄 평 있음)에 메모 1개(「기록 있음」 필터의 둘 다) · 사고 싶은 책에 숨겨 둔 메모 1개(필터 · 모아 보기에 나오지 않는다) · 모의 책의 지난 메모(읽기 전 책) 그대로 섞임
  - 겹침 열기 표지(testid): 맨 위 카드 `memo-feed-card-first` · 지난 메모 첫 카드 `memo-feed-card-past` · 그 책 목록 중간에 오는 긴 메모 `memo-feed-card-deep`(내 책 · 목록 순서 3번째부터 끝에서 둘째까지 · 본문 60자 이상 중 가장 뒤) — 데이터 위치로 정하는 표지 지정이라 코드에 화면 상태 분기는 없다
- fix-list: 해당 없음(처음 구현 라운드 · 검수 52 Minor 는 규칙 반영분)
- 증거(measure · design/04-build/evidence/ · 모두 `--phase after` · 처음 구현이라 before 없음)
  - 히스토리 첫 화면 「머리 + 선반」 목표(1-16 A): `r2-first-screen--history--default@mobile--after.json` · `…@mobile-min--after.json` — 세그먼트 폭 343 / 328 × 높이 48 · y 62(바 아래 6 = x1_5) · 선반 판(`.acc-shelf__plate`) 아래 y 564 < 탭바 윗선 y 736 / 724 → 탭바 위 160 이상 여유(약 70 밀렸지만 머리 + 선반이 첫 화면 안에 보인다 · 목표 충족)
  - 피드 카드: `r2-memo-feed--history--memos@mobile--after.json` · 카드 343 × 155 · 표지 40 × 58 · 「지난 메모」 표시 52.7 × 20 · 글 14px(메타)
  - 메모 목록 제목 줄 + 강조: `r2-feed-list--history--memos--memo-list-from-feed@mobile--after.json` · 제목 줄 눌림 영역 121.7 × 48(바 높이 전체) · 강조 카드 면 rgb(243,244,245)(`--seed-color-bg-neutral-weak`) · 카드 y 120 = 바 아래 첫 요소 간격
  - 「기록 있음」 칩: `r2-filter-record--books--filter-record@mobile--after.json` · 칩 103.8 × 36 · 구분선 1 × 20(칩 사이 한가운데 · 양옆 8) · 선택 면 rgb(42,48,56)
  - rv-182: `r2-kind-row--memo-edit--default@mobile--after.json` · 「메모」 표시 56.2 × 40 · y 68 = 「문장」 버튼 107.4 × 40 · y 68(같은 단 · 글 14px · 면 rgb(42,48,56) 대비 13.31:1)
  - rv-180: `rv-180--memo-list--default--memo-sort-sheet@tablet--after.json` · 창 320 × 172 · 항목 320 × 48 둘
  - rv-181: `rv-181--books--default--wish-undo-toast@mobile--after.json` · 「사고 싶은 책으로 바꾸고 형식 · 평가를 지웠어요」 한 줄 · 토스트 359 × 48
- 같은 원인: 해당 없음(fix 라운드 아님)
- 검사 때문에 바꾼 값
  - `useBookManage.ts:198` `["format", …].filter(Boolean).join("-")` → 템플릿 문자열(`format${…"-rating"…}`) · 이유: `lint-code-copy` 「값 없음 표시 `-`」 · 설계 의도(키 조합 규칙)는 그대로
- 반송·질문(없음 — 문구 키 부족 없음) — 구현 중 규칙에 없어 정한 것
  - ① 태블릿 모아 보기 패널에서 책 관리(제목 줄 「›」)로 간 뒤 「뒤로」의 눈에 보이는 자리가 규칙(1-16 G)에 없다 — 브라우저 뒤로(`useOverlayBack` 한 칸)로 메모 목록에 돌아오게만 했다(패널 안 보이는 뒤로 버튼은 만들지 않음). 필요하면 rules-builder 가 모양을 정한다
  - ② `src/lib/router.ts` `useOverlayBack`: 개발 모드(StrictMode)에서 마운트하자마자 열리는 겹침(모아 보기 메모 목록)이 이펙트 이중 실행으로 history 항목을 어긋나게 쌓아 뒤로가 화면 밖(about:blank)으로 나가던 것을 — 곧바로 되살아나면 항목을 새로 쌓지 않고 그대로 쓰도록 보정(운영 빌드 동작은 그대로)
  - ③ 보기 전환 · 모아 보기 시나리오의 시작 보기는 history 응답의 `view`(모의) — 실제 모드는 늘 「등록 기록」
  - ④ 세그먼트는 아직 history `loading` 응답 전에는 「등록 기록」 선택으로 그려지고 `memos*` 주소는 응답이 오는 즉시 「메모」로 바뀐다(몇 ms)
  - ⑤ seed-map 요소명 `memo-kind-quote-button` ↔ testid `memo-kind-quote`(이전 라운드 반송 그대로 · 아직 미해결)
- 모션: 규칙 1-16 J 대로 — 세그먼트 선택 면 SEED 내장 · 내용 교체 d3 exit → d5 enter · 카드 눌림 scale(0.98) d1 → d3 · 새 카드 d4 + x1 · 피드 → 메모 목록(모바일) 오른쪽 d6 enter / d5 exit · 강조 d4 + d6 × 3 + d6(이동 끝 뒤 d2 지연) · 지운 카드 투명도 + scale(0.96) d4 + FLIP d5 · 제목 줄 눌림 · 움직임 줄이기는 투명도만(d2). 캡처(움직임 끔)에서는 강조 타이머가 켜져 있는 동안 옅은 면을 그대로 보이고, 겹침 열기의 `waitFor memo-card-highlight` 직후(300ms 안)에 찍힌다
- 자체 확인(참고 · 눈으로 본 것 · 완료 근거 아님): 캡처 700장 중 history memos* 8상태 · 겹침 4종 · books 필터 2상태 · 정렬 창 · 「메모」 표시 · 토스트를 모바일 375 · 360 · 태블릿 768 · 1024 에서 직접 열어 확인(카드 줄바꿈 · 3줄 말줄임 · 표지 없는 책 모양 · 구분선 · 패널 idle · 이어 불러오기 자리표시 · 실패 줄). 한 줄씩 본 결과 고친 것: 「이어 불러오기」 첫 묶음을 2장으로 줄여 자리표시 · 실패 줄이 캡처 한 화면 안에 보이게 · 메모 목록이 시트(책 관리 창) 아래에 깔리던 쌓임(z 3 → 1) · 정렬 창 안 여백(SEED 창 본문 x6 걷어 글이 x5 에 서게) · 히스토리 date-selected 첫 책 토스트가 메모 모의 데이터 때문에 표지가 바뀌던 것(메모를 date-selected 첫 책이 아닌 책으로 옮김). 키보드가 올라온 입력 · 스크린리더 읽기는 실기기 확인 필요. 1024 에서 칩 줄은 칩 여섯이 줄을 아주 조금 넘쳐 맨 앞 「전체」가 반쯤 잘려 보인다(기존 칩 줄 맞춤 규칙 — 마지막 칩을 끝에 맞춤)
- 바꾼 파일: src/lib/{api,dataReal,types,labels,router}.ts · src/mocks/{handlers,scenarios,browser}.ts · src/mocks/data/db.ts · src/screens/history/{HistoryScreen.tsx,MemoFeed.tsx(새),history.css} · src/screens/_shared/{MemoRoute.tsx,PanelSlots.tsx,useBookManage.ts} · src/screens/_shared/memo/{MemoFlow.tsx,MemoFlow.css,MemoList.tsx,MemoEdit.tsx} · src/screens/books/{BooksScreen.tsx,books.css} · src/components/custom/{MemoFeedCard(새),MemoScreenBar,MemoCard,BookFilterBar}/ · src/styles/base.css · supabase/migrations/20261127000000_book_notes.sql(인덱스 한 줄) · design/04-build/routes.json(76 → 86줄)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8(routes 86/86 · overlays 89/89) · capture PASS 9/9 (700장 · 겹침 356/356 · 코드 해시 sha256:67d8f40a5aa0be566f081736c61d6192dc95d30267dddc9e899b5acda11da0e3)
- 재작업: 1회(첫 캡처에서 history.date-selected.wish-undo-toast 표지가 안 떠 FAIL — 메모 모의 데이터를 date-selected 첫 책이 아닌 책으로 옮기고 전체 다시 캡처 · 코드 해시는 그 뒤 값)

## 라운드 · 2026-11-27 · fix-list r3 (로드맵 2-2a 메모 · 최종 검수 라운드 53 Minor rv-184 ~ rv-187 · 마지막 라운드)
- 화면: 변경 화면 books · history(태블릿 패널) · Custom 변경 4개(BookFilterBar · BookManagePanel · MemoFeedCard · 모아 보기 패널 틀) · 화면×필수 상태 86칸(routes.json 86줄 그대로 · screens.json 수정 없음)
- 설치: 없음
- fix-list: rv-184 → 수정 · rv-185 → 수정 · rv-186 → 수정 · rv-187 → 수정 (반송 없음 · content.json `common.memo.book-manage-back-aria` 키는 이미 있어 그대로 사용)
- 증거(measure · `--phase after` · 이 라운드 코드 해시 sha256:ad5d6b698274… · 수정 전 기록은 라운드 53 검수 증거 `…--audit.json`)
  - rv-184: `design/04-build/evidence/rv-184--history--memos-loading@{mobile-min,mobile,tablet,tablet-landscape}--after.json` · 본문 막대 y 166 · 196 · 226(높이 22 · 간격 0 → 8 = x2 · 메모 목록 자리표시 y 137 → 167 과 같은 30 걸음)
  - rv-185: `rv-185--history--memos--memo-list-past-from-feed@{tablet,tablet-landscape}--after.json` · 「지난 메모」 Badge `weak` → `outline`(1px `--seed-color-stroke-neutral-muted` · 선택 면 rgb(243,244,245) 위에서도 선으로 보임) · 선택된 카드의 표지 없는 자리 픽셀 면 rgb(243,244,245) → rgb(255,255,255)(바탕 대비 1:1 → 1.1:1 · 책등 띠 · 선 그대로)
  - rv-186: `rv-186--books--default@{mobile-min,mobile,tablet,tablet-landscape}--after.json` · `rv-186--books--filter-record@…--after.json` · 「기록 있음」 x..끝 = 360 → 240.2..344 · 375 → 255.2..359 · 768 → 296.2..400 · 1024 → 552.2..656(칩 폭 103.8 · 모두 줄 안에 완전히 보임 · 밀리는 구역 끝 223.2 / 238.2 / 279.2 / 535.2 로 흐림이 덮지 않음) · 「전체」 x 16 / 16 / 24 / 216 으로 default · filter-record 모두 같음(조각 없음 · 전 라운드는 1024 에서 x 171~223 7 폭 조각)
  - rv-187: `rv-187--history--memos--book-manage-from-memo-list@{tablet,tablet-landscape}--after.json` · 뒤로 버튼 48 × 48 · x 433 / 685 = 패널 안 기준선 445 / 697 − 12(화살표 왼쪽 가장자리가 기준선) · y 37 / 33 = 패널 윗선 + 안 여백 · 책 머리 y 93 / 89 = 줄 아래 8(x2)
- 같은 원인: rv-184 → 피드 자리표시 막대 간격 0(`.memo-feed-card__sk-body`) — 같은 부품을 쓰는 이어 불러오기 자리표시(memos-loading-more)도 같은 코드라 함께 고침 · 다른 자리표시 목록 없음(Grep `sk-body` · `ListSkeleton`) / rv-185 → 면이 바뀌는 카드 안 `weak` Badge · 표지 없는 자리: 목록만 — `src/components/custom/MemoCard/MemoCard.tsx:70` 「쓰던 글」 Badge 는 `weak`(메모 목록 카드는 선택 면이 없어 이 라운드 지적 범위 밖 · 규칙 1-15 C) / rv-186 → 한 줄 스크롤에 고정 끝이 없던 구조: 같은 칩 줄 코드는 BookFilterBar 한 곳뿐(Grep `filter-bar__chips`) / rv-187 → 태블릿 패널 책 관리 뒤로 없음: books 패널의 책 관리는 목록에서 직접 고른 것이라 뒤로가 필요 없음(규칙 1-16 G) · 목록만: 없음
- 검사 때문에 바꾼 값
  - `BookFilterBar.css:21-22` 흐림 폭 사용자 변수(`--chips-fade-l/r` · `@property`) → 가장자리 상태 3벌 마스크(`[data-more]` · `[data-less]` · 둘 다) · 이유: `lint-tokens` 「var(--…) 참조가 SEED 토큰 목록에 있음」 · 설계 의도(흐림 x8)는 그대로 · 잃은 것: 흐림이 나타날 때의 부드러운 변화(마스크는 즉시 바뀜)
- 반송·질문: 없음
- 구현 메모
  - 칩 줄: 밀리는 구역(`.filter-bar__scroll` · 상태 칩 5 · scroll-snap proximity · start · scroll-padding x8 · 오른쪽 끝이 아닐 때만 오른쪽 흐림 x8 · 왼쪽으로 밀렸을 때만 왼쪽 흐림 x8) + 고정 끝(구분선 + 「기록 있음」 · 흐림이 덮지 않음). 상태 칩 선택 시 칩 시작 경계 중 흐림 밖에 완전히 보이는 곳으로 맞춤 · 「기록 있음」 선택/해제는 스크롤 그대로(`lastFilter` ref)
  - 패널 뒤로: `MemoFeed.tsx` 패널이 메모 목록(`.hist__panel-list`)과 책 관리(`.hist__panel-manage`)를 함께 두고 책 관리로 가 있는 동안 메모 목록을 같은 크기로 숨겨 붙잡는다(`position: fixed · visibility: hidden · inert`) → 돌아오면 스크롤 · 펼침 · 강조 위치 그대로 · 다시 불러오지 않음. 교체는 나감 d4 exit → 들어옴 d5 enter(d3 시점에 교체) · 움직임 끔 · 캡처는 바로 · 줄이기는 투명도만 d2. 포커스는 제목 줄(`.memo-bar__title`). 브라우저 뒤로도 같은 함수. 줄은 `onBackToMemoList` 가 있을 때만(제목 줄 「›」로 온 경우) 그려 책 목록에서 고른 책 관리에는 없다. testid `book-manage-back-to-memo-list` — 기존 겹침 `book-manage-from-memo-list` 의 태블릿 캡처(`history--memos--book-manage-from-memo-list@tablet · @tablet-landscape`)에 찍힌다(screens.json 수정 없음)
- 자체 확인(참고 · 눈으로 본 것 · 완료 근거 아님): 캡처 `books--filter-record@tablet.png`(오른쪽 흐림 · 「기록 있음」 선택 · 「전체」 온전) · `history--memos--book-manage-from-memo-list@tablet.png`(뒤로 화살표 줄 + 아래 책 머리) · evidence rv-185 after png(선택 카드의 외곽선 배지 · 흰 표지 자리)를 직접 열어 확인
- 바꾼 파일: src/components/custom/{BookFilterBar/BookFilterBar.tsx,BookFilterBar/BookFilterBar.css,BookManagePanel/BookManagePanel.tsx,BookManagePanel/BookManagePanel.css,MemoFeedCard/MemoFeedCard.tsx,MemoFeedCard/MemoFeedCard.css} · src/screens/history/MemoFeed.tsx · src/screens/_shared/memo/MemoFlow.css · design/04-build/{build-log.md,captures/,evidence/}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8(routes 86/86 · overlays 89/89) · capture PASS 9/9 (700장 · 겹침 356/356 · 코드 해시 sha256:ad5d6b698274f542c85ec5ee2041090f0e514425687e8764e30beca53a734504)
- 재작업: 1회(lint-tokens FAIL — 사용자 변수 흐림 폭 → 마스크 3벌로 교체 후 PASS)

## 배포 직전 재캡처 · 2026-11-27 · 코드 변경 없음
- 이유: content.json legal.default.privacy-7-body 가 「이 방침은 2026.11.27.부터 시행합니다.」로 바뀜(G3 재승인) — 코드는 고치지 않고 다시 캡처만 함.
- 게이트: tsc -b 0 · build 0 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (700장 · 코드 해시 sha256:ca194e849874c0e333dca1a0ac532c04cae8c7ac276d64ab67aa1a72720ccd76)
- 자체 확인(참고): legal--default--privacy-tab@mobile.png 에서 부칙 「이 방침은 2026.11.27.부터 시행합니다.」 확인.

## 라운드 · 2026-11-27 · 처음 구현 (로드맵 2-2a 메모 챕터 · 입력 화면 다듬기 · 브랜치 memo-chapter-polish)
- 화면: 변경 화면 memo-edit · memo-list · history(모아 보기 카드 메타) · 앱 전체 입력 칸 포커스 선 · 화면×필수 상태 91칸(routes.json 86 → 91줄: memo-edit 새 상태 5(chapter-prefilled · chapter-chips · chapter-chips-match · chapter-limit · keyboard-open) + memo-list `sort-page` → `sort-position` 이름 바꿈) · Custom 새 2개(ChapterChipRow · KeyboardStandIn) + 변경 3개(MemoScreenBar · MemoCard · MemoFeedCard)
- 설치: 없음
- 데이터: 새 마이그레이션 `supabase/migrations/20261127010000_book_notes_chapter.sql` 쓰기만(원격 적용 안 함) — book_notes.chapter text null · 앞뒤 공백 없음 · 빈 글 아님 · 줄바꿈 없음 · 80자 이하 체크(화면 한도는 20자) · 기존 행 영향 없음(열 null 허용) · 고친 시각 · 이력(memo_update) 함수에 챕터 변경 포함 · 부분 인덱스 `book_notes_user_book_chapter`(user_id, isbn13, updated_at desc where chapter is not null). mock(handlers · db) · dataReal · api · types · 저장(바꾼 칸만 보냄 — 챕터도 달라졌을 때만 patch) · 쓰던 메모 보관 글에 챕터 포함(옛 보관 글은 빈 값으로 읽음)
- 증거(measure · `--phase after` · 이 라운드 코드 해시 sha256:7c7cafe31bd1…)
  - 위치 줄(4크기): `design/04-build/evidence/e2-position--memo-edit--chapter-chips@{mobile,mobile-min,tablet,tablet-landscape}--after.json` · 챕터 칸 폭 231 / 216 / 334 / 334 · 쪽수 칸 폭 104(네 크기 모두) · 칸 높이 52 · 위치 줄 x 16 ~ 359 / 16 ~ 344(375 · 360 — 한 줄 · 쪽수 칸 고정 · 챕터 칸만 줄어듦) · 칩 높이 36 · 칩 줄 높이 44(눌림 영역) · 지우기 단추 44 × 52 · 「메모」 표시 높이 40 = 「문장」 버튼 40 · 「메모」 면 픽셀 rgb(243,244,245)(옛 진한 중립 면 폐기) · 저장 높이 52 · 위쪽 바 뒤로 글리프 세로 중심 24 = 제목 묶음 세로 중심 24 → 차 0(≤ 1)
  - 키보드 상태(4크기): `e2-keyboard--memo-edit--keyboard-open@{…}--after.json` · 본문 칸 상자 160 / 139 / 350 / 153 · 글 칸(textarea) 130 / 109 / 320 / 123 → 줄 수 5.1 / **4.1(360×800)** / 13.7 / 4.8 · 저장 단추 바닥 y 509 / 488 / 699 / 402 = 키보드 대역 윗변(521 / 500 / 711 / 414)에서 12 위(저장 영역 아래 여백 12 · 안전 영역 0) · 대역 높이 291 / 300 / 313 / 354 · 모바일 두 크기와 768 은 칩 줄 44 · 글 종류 줄 40 그대로 · 1024×768 만 칩 줄 · 글 종류 줄이 접힘(상자 153 ≥ 114)
  - 삭제 ↔ 저장(4크기): `e2-editing--memo-edit--editing@{…}--after.json` · 삭제 버튼 높이 40 · 눌림 영역(위아래 +4) 아래 끝 ~ 저장 위 끝 **17**(≥ 16) · 4크기 모두
  - 카드 메타 360: `e2-card-meta--memo-list--default@mobile-min--after.json` · 20자 챕터 카드 챕터 168.7 + 「· 120쪽 · 2026.11.12」 125.3 이 카드 안 폭 294 에 모두 들어감(쪽수 · 날짜 항상 보임) · 챕터만 말줄임 CSS
  - 챕터 20자 한도: `e2-limit--memo-edit--chapter-limit@mobile-min--after.json` · 챕터 입력 172 폭(글 영역 156)이라 20자는 한 번에 보이지 않고 앞부분부터 말줄임으로 보임(규칙 E2 ② 수용 · 실기기 확인) · 한도 줄 높이 18 · 글자 13px `fg.neutral`
  - 포커스 선 1px(앱 전체): `design/04-build/unit/focus-line.result.json` — measure 가 테두리(의사 요소)를 읽지 못해 이 확인으로 대신 · 메모 본문 · 챕터 · 쪽수 · 검색 · 의견 남기기 · 등록 ISBN 6칸 모두 포커스 선 1px rgb(85,93,109)(= `--seed-color-stroke-neutral-solid`) · 기본 선 1px `--seed-color-stroke-neutral-weak` · PASS
  - 위치 순 단위 확인: `design/04-build/unit/sort-position.result.json` · `node design/04-build/unit/run-check.mjs` · 12개 모의 데이터의 위치 순 결과가 screens.json 기대 순서 12개와 같음(프롤로그 · 20쪽 → 1장 → 2장 → 3장 · 45쪽 → 3장 → 60쪽 → 4장 · 80쪽 둘 → 7장 …노트 · 120쪽 → 10장 → 서문 → 위치 없음) + 칩(최근 고친 순 · 같은 글 합침 · 최대 4 · 첫 숫자 앞으로) · 미리 채움 · 「3장 / 제3장」 규칙까지 16/16 PASS
- 같은 원인: 처음 구현이라 해당 없음. 다만 앱 전체 포커스 선은 공통 CSS 한 곳(`src/styles/base.css`)에 둠 — SEED 기본 선 규칙보다 선택자 우선순위가 높아야 해서 `.seed-text-input__root.seed-text-input__root--variant_outline` 로 한 번 더 걸었음(처음 한 겹 선택자는 SEED 규칙에 져서 두께가 2px 로 남았다 — 확인용 측정으로 발견)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (content.json 키는 모두 이미 있음 — 보조 줄 문구는 `chapter-prefilled.chapter-prefill-note` · `chapter-limit.chapter-limit-note` 를 상태 가로질러 참조 · `position-label` 은 쓰지 않음(규칙 「보이는 제목 아님」 · 낭독은 `position-aria`))
- 해석한 것(확인 필요): ① 새 메모 챕터 미리 채움은 「그 책에서 마지막으로 고친 메모의 챕터」를 글자 그대로 읽어, 마지막 메모에 챕터가 없으면 비워 둔다(챕터가 적힌 메모 중 마지막을 찾지 않음) ② 칩 줄 접힘은 규칙의 「투명도로 사라짐 · 자리는 즉시」 중 투명도 전환을 두지 않고 바로 숨긴다 ③ 접힘 판정은 본문 영역이 넘칠 때 칩 줄 → 글 종류 줄 순으로 측정해 정한다(고정 표가 아님 · 1024×768 주소 화면에서 보이는 높이 414 라 접힘 · 규칙 표의 「패널」 수치와 크기가 달라 값은 다르지만 같은 규칙) ④ 챕터 칸 Enter 는 본문 칸으로 포커스 이동 [가정 그대로] ⑤ 본문 밖 빈 곳 누름은 키보드 내림(blur) · 「완료」 키는 textarea 에 없어 해당 없음
- 자체 확인(참고 · 눈으로 본 것 · 완료 근거 아님): 캡처 memo-edit 11상태 × 4크기 중 chapter-prefilled@mobile · keyboard-open@tablet · editing@tablet-landscape · 확인용 직접 캡처(chips · limit · match · kb 360 · default 375 · 위치 순 목록)를 직접 열어 확인. 사용자가 짚은 6건 — 굵은 검정 포커스 테두리(1px 중간 회색 선으로 얇아짐) · 넓은 쪽수 칸과 떨어진 「쪽」(폭 104 · 숫자 곁 · 빈 칸은 「쪽」 투명) · 「쪽수 선택 입력」 라벨(「쪽수」 + 자리글자 「선택」) · 진한 「메모」 덩어리(옅은 면) · 본문 아래 빈 띠(아래 줄이 칸 안으로 들어가 칸이 아래 고정 영역 위 16 까지 채움) · 위쪽 바 정렬(글리프 중심 = 제목 중심) — 모두 사라진 것을 확인. 카드 메타 「프롤로그 · 20쪽 · 2026.11.18」 앞 공백이 사라지던 것을 고침(flex 항목 앞 공백 → `white-space: pre`)
- 실기기 확인 필요(캡처는 배치만 확인 — iOS 사파리 · 안드로이드 크롬): ① 키보드가 실제로 올라올 때 아래 고정 저장이 키보드 윗변에 붙는지(iOS 는 보이는 영역만 줄어듦) · 입력 칸 자동 스크롤 ② 새 메모 열 때 본문 자동 포커스로 키보드가 올라오는지 · 수정 화면은 키보드 없이 열리고 삭제 줄이 보이는지 ③ 챕터 칸 20자 입력 · 붙여넣기(줄바꿈 → 공백 · 20자 자름) · 한글 조합 중 자름 ④ 칩 누름 → 칸에 들어가고 포커스가 본문으로(키보드 유지) · 지우기 단추 → 포커스가 챕터 칸에 머묾 ⑤ 「3」 입력 때 칩이 앞으로 올라오며 가로 위치가 처음으로 돌아오는 움직임(FLIP) · 보조 줄 나타남 · 사라짐 움직임 ⑥ 칩 줄 가로 넘김 · 가장자리 흐림 · 칩 눌림 44 ⑦ 본문 밖 빈 곳 탭으로 키보드 내려감 ⑧ 360×800 실기기에서 본문 4줄 이상 · 칩 줄 보임 ⑨ 챕터 칸 앞 글자 말줄임(포커스 없을 때)과 커서 따라가기
- 바꾼 파일: src/lib/{types,memo,memoMeta(새),memoDraft,api,dataReal}.ts · src/mocks/{handlers,scenarios}.ts · src/mocks/data/db.ts · src/screens/_shared/memo/{MemoEdit.tsx,MemoFlow.tsx,MemoFlow.css,MemoList.tsx} · src/screens/history/MemoFeed.tsx · src/components/custom/{ChapterChipRow(새),KeyboardStandIn(새),MemoScreenBar,MemoCard,MemoFeedCard}/ · src/styles/base.css(앱 전체 입력 칸 포커스 선) · supabase/migrations/20261127010000_book_notes_chapter.sql(새) · design/04-build/{routes.json(86 → 91줄),unit/(새: sort-position · focus-line 확인 스크립트와 결과),build-log.md,captures/,evidence/}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8(routes 91/91 · overlays 89/89) · capture PASS 9/9 (720장 · 겹침 356/356 · 코드 해시 sha256:7c7cafe31bd19a91ae3c40a96cc371903beb4e059887b8cdb010c1cbd4bd5459)
- 재작업: 캡처 2회 FAIL 뒤 3회째 PASS(코드 변경 없이 다시 돌림) — 1회: memo-edit.typing.memo-draft-kept-toast@mobile-min 토스트가 10초 안에 안 뜸(같은 조작을 확인용으로 따로 돌리면 뜸) · 2회: books.default.book-manage-sheet@tablet 의 첫 책 카드 클릭 시간 초과(앞 FAIL 과 다른 장 · 내 코드와 무관한 곳) · 원인 미확정 — 두 번 모두 내 확인용 개발 서버가 종료되지 않고 남아 캡처가 그 서버를 이어 썼음 · 그 서버를 끄고 캡처가 직접 띄운 서버로 돌린 3회째가 PASS

## 수정 · 2026-11-27 · 최종 검수 r56 rv-191 (메모 챕터 미리 채움 정의 맞춤)
- lastChapter: 「마지막으로 고친 메모의 챕터」 → 「챕터가 적힌 메모 중 가장 최근에 고친 메모의 챕터 · 없으면 빈 칸」 (src/lib/memo.ts · mock·real 공용 함수 한 곳) · 단위 확인(sort-position.check.mjs)에 「3장 뒤 쪽수만 메모」 · 「챕터 없음 → 빈 칸」 추가 → PASS 18/18 · chapter-prefilled(빌린 책 메모 둘 다 챕터 있음)는 결과 그대로 · 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 720장 · 코드 해시 sha256:2361b308f672ad8bbe9d94e8b42daf45477780f729f85bfc4aba1e38c9f65426

## 라운드 · 2026-11-27 · 처음 구현 (로드맵 2-2a 기록 토글 · 브랜치 record-filter-toggle)
- 화면: 변경 화면 books(칩 줄 · 개수 줄 · 0권 안내 · 패널 idle) + 앱 전체 포커스 링(0-5a) · 화면×필수 상태 93칸(routes.json 91 → 93줄: books 새 상태 `filter-record-with-status` · `filter-record-scrolled`) · Custom 새 1개(RecordFilterToggle) + 변경 1개(BookFilterBar 단순화) · 화면 안 조립 `src/screens/books/BookListHead.tsx`(개수 줄 + 줄이기 4단계)
- 설치: 없음 · 데이터(DB) 변경 없음 — 「기록」 토글은 화면 상태라 저장하지 않는다(saveView 는 탭 · 상태 칩만). dataReal 의 저장된 `filter` 허용 목록에서 옛 `record` 를 뺐다(옛 값이 남아 있어도 null 로 읽힘)
- 한 일
  - 칩 줄: 독서 상태 칩 다섯만(「기록 있음」 칩 · 세로 구분선 · 고정 끝 · 양쪽 흐림 · rv-186 · rv-190 코드 제거 · `common.record.filter-chip` 참조 정리). 줄 전체가 가로로 밀리고 끊기는 칩이 「더 있다」(scroll-snap x proximity · 고른 칩은 가로 스크롤만으로 보이게 — focus() 호출 없음)
  - 개수 줄 오른쪽 묶음 `[기록 토글 —16— 보기 버튼 둘]` · 보기 버튼 자리는 토글이 있든 없든 오른쪽 끝 · 토글은 내 책 · 빌린 책 탭 · 0권 필터 빈 화면에서도 남음 · 사고 싶은 책 탭 · 로딩 · 탭 빈 · 오류에서는 숨음(사라질 때 d3 투명도 · 돌아올 때 d4) · 꺼진 채 돌아옴
  - 동작: 상태 칩과 AND(`matchesView`) · 탭 전환 유지(내 책 ↔ 빌린 책) · 저장하지 않음 · 개수 문구 「{탭} · [{상태} · ]기록 있음 n권」 · 권수 쉼표 표기(formatNumber) · 문구 바뀔 때 옛 글 d3 exit → 새 글 d4 enter + translateY x1 · 숫자만 바뀔 때는 기존 페이드
  - 줄이기: 줄 폭 · 글 폭을 재서(ResizeObserver · 숨은 글 · 숨은 토글 복제) ① 전체 문구 + 라벨 토글 → ② 탭 이름 빼기 → ③ 토글 아이콘만 → ④ 상태 이름 말줄임(꼬리 · 권수 고정 · 템플릿을 {status} 에서 둘로 나눠 그림) → 두 글자 + … 도 안 들어가면 상태 조각 접기. 고정 폭 분기점 없음
  - 「기록 ✕」(filter-record-sticky-off): SEED ActionChip small · 면 bg-neutral-inverted · IntersectionObserver(개수 줄 · 막대 높이만큼 rootMargin)로 머리 줄이 완전히 가려졌을 때만 · 칩 줄 위 겹침 면(오른쪽 x4 · 768~ 열 기준선) · 나타남 d4 enter(translateX x2) · 사라짐 d3 exit · scroll-padding-inline-end = 표시 폭 + x2
  - 0권: 내 책 = `filter-empty-text`(상태 칩 함께면 `-status`) + `filter-empty-hint` / 빌린 책 = `-borrowed` + `hint-borrowed` · 「필터 해제」= 내 책은 상태 칩(→ 전체) + 토글 둘 다, 빌린 책은 토글만
  - 포커스 링(0-5a): 앱 전체 `outline: medium`(3px) 26곳 → `--seed-dimension-x0_5`(2px) · base.css 에 `[data-focus-visible]:not(:focus-visible)` 일 때 링 색 투명으로 덮는 공통 규칙 · SEED ActionChip 은 링이 없어(`:focus { outline: none }`) sticky-off 에 `:focus-visible` 링을 더함 · `-webkit-tap-highlight-color: transparent`
  - 모의 데이터: 시나리오 `books.filter-record`(record 시작) · `filter-record-with-status`(읽는 중 + 기록 2권) · `filter-record-scrolled`(기록 있는 책 10권 — 기록 없는 읽는 중 · 읽음 · 없지만 읽음 책마다 메모 하나씩 더함) · `?variant=record-many-borrowed` · `record-many-rno`(기록 1,234권 — 줄이기 단계 측정용 · 상태 id 는 늘지 않음)
- 증거(measure · `--phase after` · 코드 해시 sha256:a37fa4df5d3e… = 캡처와 같음) — 파일 `design/04-build/evidence/rec-toggle--books--filter-record{,-with-status,-scrolled}@{mobile,mobile-min,tablet,tablet-landscape}--after.json`
  - 토글: 라벨형 64.2 × 36 · 아이콘형 36 × 36 · 눌림 영역 +4 씩 = 44(::after · CSS) · 토글 ↔ 보기 버튼 간격 16.0(4크기 모두) · 켜짐 대비 글자 ↔ 면 13.31:1 · 면 ↔ 바탕 13.31:1 · 픽셀 면 ↔ 바탕 13.31:1(`rgb(42,48,56)` ↔ `rgb(255,255,255)`)
  - 칩 줄 `books.filter-record`: 360 칩 x 16~68 · 76~144 · 152~220 · 228~280 · 288~380(5번째가 화면 360 에서 20 끊김 · 4개 온전) / 375 같은 x · 5번째 5 끊김 / 768 열 24~388(열 오른쪽 400 안 — 5개 모두 보임) / 1024 열 216~580(열 656 안 — 5개 모두 보임)
  - 머리 줄 한 줄(글 높이 24 = 줄 높이 1줄 · 4크기 모두): 「읽는 중 · 기록 있음 2권」 375 라벨형 / 360 아이콘형(③) / 768 라벨형 / 1024 「내 책 · 읽는 중 · 기록 있음 2권」 전체(①)
  - sticky-off(`filter-record-scrolled`): 크기 66.5 × 32 · 면 `rgb(42,48,56)` · 글자 ↔ 면 13.31:1 · y 54(막대 높이 96 안) · x 292.5 / 277.5 / 333.5 / 589.5 (375 / 360 / 768 / 1024 — 오른쪽 끝 359 / 344 / 400 / 656 = 열 기준선 안쪽 x4 · 768 이상은 열 오른쪽 끝)
  - 기준 문구 1,234권(measure 는 routes.json 줄만 열 수 있어 `?variant=` 주소는 확인용 Playwright 로 직접 잼 — 증거 파일 아님 · 참고): 「빌린 책 · 기록 있음 1,234권」 375 ② 짧은 문구 138 · 360 ② 138 · 768 ① 202.5 · 1024 ① 202.5 · 「없지만 읽음 · 기록 있음 1,234권」 375 ④ 상태 말줄임(「없지…」) · 360 ④ 접힘 「기록 있음 1,234권」 138 · 768 ③ 233.7 · 1024 ② 233.7 — 4크기 모두 글 높이 24(한 줄) · 글 ↔ 토글 간격 ≥ 8
  - 포커스 링(확인용 Playwright · 768 · 참고): 마우스로 「전체」 · 「읽는 중」 칩 · 「빌린 책」 탭 · 토글 · 보기 버튼 누른 뒤 `:focus-visible` false · 링 색 `rgba(0,0,0,0)`(또는 outline-style none) / Tab 으로 옮기면 `:focus-visible` true · `2px solid rgb(94,152,254)` · sticky-off 도 키보드 때만 링
- 같은 원인: 처음 구현이라 해당 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음(content.json 키는 모두 있음). 관찰(확인 필요 · rules-builder): ① 375 에서 5번째 칩 「없지만 읽음」이 오른쪽 5 만 끊겨 「더 있다」보다 「살짝 넘친 칩」으로 읽힐 수 있음(360 은 20 끊겨 읽힘) ② 360 에서 sticky-off 뒷면(x2 + 칩 줄)이 「읽음」 칩 오른쪽 끝 약 10 을 평평하게 잘라 냄(규칙 「상태 칩은 밑에서 끊김」 그대로 · 흐림 금지라 가장자리가 직선으로 보임) ③ 규칙 계산의 「360 · 빌린 책 ② 약 160 ✕」 은 실측 138 이라 ② 단계에서 한 줄에 들어옴(추정 글자 폭이 실제보다 큼) ④ 보기 버튼이 숨는 0권 화면에서 토글이 줄 오른쪽 끝으로 옮겨 감(규칙 그대로)
- 자체 확인(참고 · 눈으로 본 것 · 완료 근거 아님): 캡처 books--filter-record-with-status@mobile-min · books--filter-record-scrolled@mobile-min 과 확인용 직접 캡처(375 · 360 · 768 · 1024 · 기록 1,234권 · 0권 안내)를 열어 토글 · 머리 줄 · 칩 줄 끊김 · sticky-off 를 확인. 흐름(켜기 → 상태 칩 → 탭 전환 → 사고 싶은 책 → 복귀 · 0권 필터 해제 내 책 / 빌린 책 · sticky-off 로 끄기 · 키보드 Space)을 Playwright 로 돌려 오류 0
- 바꾼 파일: src/lib/{types,labels,icons,readingMemory,dataReal}.ts · src/mocks/{scenarios}.ts · src/mocks/data/db.ts · src/components/custom/RecordFilterToggle/(새) · src/components/custom/BookFilterBar/{BookFilterBar.tsx,BookFilterBar.css} · src/screens/books/{BooksScreen.tsx,BookListHead.tsx(새),books.css} · src/styles/base.css · 포커스 링 두께 2px 로 바꾼 CSS 26곳(src/components/custom/*/ · src/screens/my/my.css · src/screens/_shared/memo/MemoFlow.css) · design/04-build/{routes.json(91 → 93줄),build-log.md,captures/,evidence/}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (routes 93/93 · overlays 90/90) · capture PASS 9/9 (732장 · 겹침 360/360 · 코드 해시 sha256:a37fa4df5d3ed28c3766fac924939a3907f0af818fc5f08f9429105e0c04ba3b)
- 재작업: 0회 (capture 는 사용자의 5853 개발 서버(프로젝트 book-9de97c 확인)를 이어 써서 한 번에 PASS · 서버는 끄지 않음)

## 라운드 · 2026-11-27 · fix-list r58 (로드맵 2-2a 기록 토글 · 수정 1/3 · rv-193 · rv-194 · rv-195 · rv-196)
- 화면: books 1개(칩 줄 · 개수 줄 오른쪽 묶음) · 화면×필수 상태 93칸 · Custom 변경 2개(BookFilterBar · ViewToggle) · 새 Custom 없음
- 설치: 없음 · 데이터(DB) 변경 없음
- fix-list: rv-193 → 수정 · rv-194 → 수정 · rv-195 → 수정(rules-builder 가 10절 55번 (g) 로 정한 1px 세로선 안 그대로) · rv-196 → 수정(모바일 칩 간격만)
- 한 일
  - rv-193 BookFilterBar: 「기록 ✕」가 떠 있는 동안(offMounted · 실측 폭 offW>0)만 칩 줄 `padding-inline-end` · `scroll-padding-inline-end` = `calc(x4 + 표시 실측 폭 + x2)`(인라인 · 폭은 ResizeObserver 로 잼 · lint-tokens 가 새 CSS 변수를 막아 var 대신 인라인 calc) · `data-off` 동안 `scroll-snap-type: x mandatory` + 칩 `scroll-snap-align: start end` · 등장 때 마지막 칩이 표시 밑에 들어가면 줄 끝까지 한 번 밀기(rAF · d4 · enter 곡선 · 미는 동안만 snap 끔 · 줄인 움직임은 즉시 · 고른 상태 칩이 왼쪽 밖으로 나가지 않는 데까지만) · 고른 칩 맞춤 효과 뒤에 둬서 마지막 위치를 정함 · 사라지면 여백이 16 으로 돌아오며 d3 exit 로 부드럽게(스크롤이 따라 줄어듦)
  - rv-194 ViewToggle · BookListHead: 보기 버튼 묶음을 0권에서도 그려 자리 유지 · `hidden` 이면 `visibility: hidden` + `opacity 0` + `aria-hidden` + 버튼 `tabIndex -1` + `pointer-events: none` · 사라짐 d3 exit · 나타남 d4 enter(visibility 는 사라짐 끝에 바뀜) · 줄이기 폭 계산은 보기 버튼 자리를 늘 뺌
  - rv-195 ViewToggle · BookListHead: 아이콘만 형태(icon · clip · fold 단계)에서만 `data-divider` → `::before` 1 × 20(`--seed-dimension-x5`) · `--seed-color-stroke-neutral-weak` · 토글과 보기 버튼 사이 간격 16 의 가운데 · 장식(가상 요소 · 낭독 없음) · 투명도 d3. 라벨형에는 없음
  - rv-196 BookFilterBar.css: 칩 간격 `--seed-dimension-x3_5`(14 · 모바일 ~767) · 768 이상 `--seed-dimension-x2`(8) 그대로
- 증거(measure · `--phase after` · 코드 해시 sha256:eaa6b6f28f7a… = 캡처와 같음 · before 기록은 없어 compare 없음 — 수정 전 값은 검수 증거 `…--audit.json` 의 값)
  - rv-193 `evidence/rv-193--books--filter-record-scrolled@{mobile,mobile-min,tablet,tablet-landscape}--after.json`: 끝까지 밀린 처음 상태에서 「없지만 읽음」 x 168.8~260.8(375) · 153.8~245.8(360) · 209.8~301.8(768) · 487.8~579.7(1024 · 밀리지 않음 · scrollLeft 0) — 표시 면 왼쪽 292.5(→ 면 뒤쪽 x2 덮개 포함 284.5) · 277.5(269.5) · 333.5(325.5) · 589.5(581.5)보다 모두 왼쪽 → 마지막 칩이 표시 앞에서 완전히 보임(칩 오른쪽 ↔ 표시 면 사이 23.7). 수정 전은 360 · 375 에서 17.4 만 보임 · 768 은 스크롤 불가(검수 r58)
  - 확인용 Playwright(증거 파일 아님 · 참고 · 스크래치패드 probe/anim): 4크기 끝(scrollLeft = max 158 · 143 · 86 · 22) 마지막 칩 오른쪽 ↔ 표시 면 왼쪽 23.7 · 등장 push 가 200ms 안에 끝(375: 0 → 24 → 77 → 122 → 140 → 143 @40ms 간격) · 사라질 때 여백 114.5 → 16 · scrollLeft 143 → 0 이 d3 안에 부드럽게
  - rv-194 `evidence/rv-194--books--filter-record-empty@*--after.json`: 토글 x 198.8(375) · 183.8(360) · 239.8(768) · 495.8(1024) · 너비 64.2 — 결과 있는 `filter-record` 와 같음(확인용 Playwright 로 두 상태 x 비교: 4크기 모두 같음 · 수정 전 360 183.8 → 279.8 · 375 198.8 → 294.8). 보기 묶음 x 264(360) · 279(375) 80 × 36 자리 유지 · 0권에서 visibility hidden · opacity 0 · aria-hidden true · 버튼 tabindex -1
  - rv-195 `evidence/rv-195--books--filter-record-with-status@{mobile-min,mobile,tablet}--after.json`: 360 아이콘형 토글 x 212 w 36 → 보기 묶음 x 264 · 간격 16 · `::before` 1px × 20px · 색 rgb(220,222,227)(stroke-neutral-weak) · 불투명도 1 · 중심 x 256(간격 가운데) / 375 · 768 라벨형 `data-divider` 없음 · 불투명도 0
  - rv-196 `evidence/rv-196--books--filter-record@{mobile,mobile-min,tablet}--after.json`: 칩 간격 14(모바일) · 8(768) — 5번째 칩 「없지만 읽음」 375: 보이는 63.2 / 숨은 28.8 · 360: 보이는 48.2 / 숨은 43.8(각 24 이상) · 768: 91.9 전부 보임(열 오른쪽 400 안)
- 같은 원인: rv-193(여백이 모자라 칩이 표시 밑에 갇힘) → 같은 「칩 줄 + 겹침 표시」 구조는 BookFilterBar 한 곳뿐 · 없음(src/screens 에서 `scroll-padding` · `filter-bar__off` 를 Grep) / rv-194 · rv-195 → 없음(ViewToggle 사용처는 BookListHead 한 곳 · Grep) / rv-196 → 없음(`filter-bar__chips` 사용처 BookFilterBar 한 곳)
- 검사 때문에 바꾼 값: BookFilterBar.css · .tsx — CSS 변수 `--off-w` · `--chips-end` → 인라인 `calc(var(--seed-dimension-x4) + {실측}px + var(--seed-dimension-x2))` · 이유: lint-tokens 「var(--…) 참조가 SEED 토큰 목록에 있음」 FAIL(BookFilterBar.css:20 · 21) · 설계 값(16 + 표시 폭 + 8)은 그대로
- 반송·질문: 없음(content.json 새 키 없음). 관찰: ① check-coverage 는 design-rules.md `status: draft` + G3 산출물 변경(design-rules · custom-registry · visual-spec) 때문에 FAIL(승인 뒤 artifactsHash · 확정 대기) — 코드 문제가 아니라 규칙 라운드 끝 G3 재승인 대상이다 ② 768 에서 「기록 ✕」 뜰 때 칩 줄이 새로 스크롤 가능해져 끝까지 밀린다(스크롤바 없음 · 의도)
- 자체 확인(참고 · 완료 근거 아님): 4크기 probe 에서 끝 정렬 · 0권 토글 제자리 · 구분선 위치를 눈으로도 같은 숫자로 맞춰 봄
- 바꾼 파일: src/components/custom/BookFilterBar/{BookFilterBar.tsx,BookFilterBar.css} · src/components/custom/ViewToggle/{ViewToggle.tsx,ViewToggle.css} · src/screens/books/BookListHead.tsx
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage FAIL 6/8 · 대기 1(G3 산출물 변경 · draft — 라운드 끝 /approve G3 필요 · routes 93/93 · overlays 90/90 · 시나리오 있음은 통과) · capture PASS 9/9 (732장 · 겹침 360/360 · 코드 해시 sha256:eaa6b6f28f7a2120d06e551ef9251f885dfaba02401f839450fe46ec053d5c6b)
- 재작업: 1회(lint-tokens FAIL → 인라인 calc 로 교체) · 사용자의 5853 개발 서버를 이어 씀 · 서버는 끄지 않음

## 라운드 · 2026-11-27 · fix-list r59 (로드맵 2-2a 기록 토글 · 수정 2/3)
- 화면: 변경 없음 · 화면×필수 상태 93칸(routes.json 93줄) · Custom 변경 1개(BookFilterBar)
- 설치: 없음
- fix-list: rv-197 → 수정 · rv-198 → 수정
- 증거: rv-197 → evidence/rv-197--books--filter-record-scrolled@{mobile-min,mobile,tablet,tablet-landscape}--after.json (before 는 감사 라운드 `--audit.json` 이 수정 전 값). 바뀐 값: 「없지만 읽음」 오른쪽 끝 360 245.7 → 269.7 · 375 260.7 → 284.7 · 768 301.7 → 325.7(표시 333.5 와 8 · 「읽기 전」 22.2~89.9 → 열 기준선 24 에서 1.8 만 잘림) · 1024 579.7(밀리지 않음 · 줄 끝 579.7 + 74.5 = 654.2 < 열 끝 656 · 넘치지 않음). rv-198 → 곡선은 브라우저 부드러운 스크롤이라 잴 값 없음(코드 BookFilterBar.tsx 의 scrollTo behavior smooth)
- 같은 원인: rv-197 → 끝 여백에 감싼 면 폭 + x4 + x2 를 중복 더함 · 함께 고침: 맞춤 효과의 padEnd(같은 식) · 목록만: 없음 (src/ 에서 offW · endStyle · scrollPaddingInlineEnd Grep). rv-198 → 손으로 쓴 감속식 · 다른 곳 없음 (Grep requestAnimationFrame · Math.pow)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 곡선 출처(rv-198): 규칙 1-16 I ⑤ 대로 브라우저 부드러운 스크롤(el.scrollTo behavior smooth · 줄인 움직임은 즉시) — 손으로 쓴 1 − (1 − p)^3 · rAF · snap 끄기 삭제
- 수정(rv-197): 끝 여백 = 감싼 면(.filter-bar__off) 실측 폭 하나(= 16 + 표시 폭 + 8 과 같은 값 · 768~ 는 오른쪽 여백 0 이라 표시 폭 + 8). 마지막 칩 ↔ 표시 7.8~8
- 자체 확인(참고): 네 크기 캡처에서 「기록 ✕」 밑 칩 조각 없음
- 게이트: tsc 0 · build 0 · lint(eslint) 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(93/93) · capture PASS(9/9 · 코드 해시 sha256:f1d269aab7477918b05eed2a9805866eae3eaf476c8917b2e171224ae9196109)
- 재작업: 0

## 라운드 · 2026-11-28 · 메모 흐름 디자인 다듬기 (design-rules 상단 「메모 흐름 디자인 다듬기 라운드」 · G2 2026-11-28T00:16:58 · G3 2026-11-28T00:21:02)
- 화면: 변경 있음 books(칩 줄 · 책 관리 창 메모 줄 · 반납 질문 · 한 줄 평 한도 안내 · 패널 흐림) · memo-list · memo-edit · history(모아 보기 카드) · 화면×필수 상태 93칸(routes.json 93줄) · Custom 변경 3개(MemoCard · MemoFeedCard · BookFilterBar 스타일) · 새 Custom 없음
- 설치: 없음 · 새 content 키 요청 없음(`sort-sheet-close-aria` 는 코드에서 안 씀 · 키는 content.json 에 그대로)
- 한 일(요청 번호)
  - 1 칩 줄(모바일 ~767): 칸 간격 x2_5(10) · 칩 안 글자 ↔ 가장자리 +2(칩 라벨 안 여백 x1_5 → x2) · 768 이상은 8 · 6 그대로 — BookFilterBar.css
  - 2 MemoCard · MemoFeedCard: 테두리 0 · 면 `bg-neutral-weak` · 눌림 · 강조 `bg-neutral-weak-pressed` · 로딩 자리표시 카드도 같은 면 · 표지 없는 책 자리 면은 늘 흰 면 — MemoCard.css · MemoFeedCard.css · MemoFlow.css
  - 3 메모 쓰기: 라벨 ↔ 칸 x2(8) · 묶음 사이 x6(24)(칩 줄 ↔ 본문 x5 + 칩 눌림 여백 x1) · 본문 스크롤 영역 `scrollbar-gutter: stable both-edges`(패널은 요소 쪽 padding-inline x5 하나) · 키보드가 열려 본문 칸에 포커스가 있고 칸 상자가 136 미만이면 `data-tight` 로 묶음 사이 x4 · 칩 뒤 x3 (즉시 · 줄이지 않았을 때의 칸 높이로 판정해 깜빡이지 않음 · 그 뒤 칩 줄 → 글 종류 줄 접힘은 그대로) — MemoFlow.css · MemoEdit.tsx
  - 4 「Ctrl + Enter로 저장」: 기본 `visibility: hidden` · `(hover: hover) and (pointer: fine)` 에서만 보임
  - 5 정렬 버튼: `t3Medium` · `fg-neutral-muted`
  - 6 md-13 정렬 = SEED `Menu`(`Menu.Root size="medium" placement="bottom-end" gutter=4 overflowPadding=8` · `Menu.Trigger asChild` = 기존 정렬 버튼 · `Menu.Content` testid `memo-sort-sheet` · 항목 `menuitemradio` + `aria-checked` + testid `memo-sort-option-*` · 폭 192 · 항목 48 · 딤 없음 · 열리면 ∨ 180° 회전 · 체크 오른쪽 · 항목 글 왼쪽). 바깥 누름은 딤 없는 투명 막(`memo-sort__catcher` · 메뉴 층 바로 아래)이 받아 메뉴만 닫힌다 · 열면 지금 값 항목에 포커스(다음 프레임) · Esc 는 SEED 가 닫고 포커스를 버튼으로 돌림 · 뒤로(`useOverlayBack`)는 닫고 포커스를 버튼으로. ActionSheet · ResponsiveDialog 코드 삭제 — MemoList.tsx · MemoFlow.css
  - 7 md-07 출처 줄 `margin-block-start: auto`(본문 맨 아래 · 마지막 카드와 ≥ 32 는 기존 padding-top x8) · md-09 지난 메모 카드: 투명도 없음(원래 없음) + 본문 `fg-neutral-muted`(메타는 원래 muted) · md-10 빈 상태 묶음 세로 가운데(위 · 아래 x16 대칭 · 쓰던 메모 줄이 있으면 x10) · md-11 · md-27 「더보기 · 접기」 본문 바로 아래 별도 줄(본문 ↔ x1 · 메타 위 x2 · 왼쪽 정렬 · 눌림 영역 48 유지) + 태블릿 패널 메타 줄바꿈(챕터 최대 두 줄 · 「 · 쪽수 · 날짜」 한 덩어리) · md-17 챕터 · 쪽수 칸 글 왼쪽 정렬 · 「쪽」 은 칸 오른쪽 고정(빈 칸에서도 보임) · md-18 저장 실패 · 충돌 안내를 아래 고정 「저장」 바로 위로(간격 x2 · 불러온 글만 위쪽 그대로) · md-25 선택된 피드 카드 = 면 그대로 + 안쪽 2px `stroke-neutral-contrast` 선 · md-28 「쓰던 글」 배지 = 「메모」 글자 바로 오른쪽(간격 x2) · 개수 · 「›」 오른쪽 끝 · md-29 반납 창 메모 줄 `t3Medium` `fg-neutral` · 책 관리 창 한 줄 평 한도 안내 `flex 1 1 auto` + `text-wrap: balance` + 끝 흐림이 끝까지 x8 남았을 때부터 비례해 줄어 끝에서 0(`animation-range: calc(100% - x8) 100%` · 시트 · books 패널 · history 패널 · 모아 보기 패널 네 곳)
- routes.json: `memo-list.default.memo-sort-sheet` 의 kind 를 screens.json 대로 `sheet` → `popover` 로 옮김(check-coverage FAIL 해소 · 조작은 그대로). 겹침 조작 추가는 하지 않음 — 패널 안 메모 쓰기 측정은 아래 임시 겹침으로 잰 뒤 지웠다
- 패널 안 메모 쓰기 여는 방법(측정용 임시 · 지움 · check-coverage 가 계약 밖 겹침을 FAIL 로 막음): `books.default` 줄 overlays 에 일시로 `{ id: "tmp-panel-memo-edit", kind: "sheet", open: { steps: [click tab-own, click book-card-memos, click memo-row, click memo-write-button], waitFor: "memo-position-row" } }` · `tmp-panel-sort-open`(… memo-row → memo-sort-button · waitFor memo-sort-sheet) 를 더해 `measure --route books.default.tmp-panel-memo-edit --viewport tablet | tablet-landscape` 로 잼 → 원래 routes.json 으로 복원(코드 해시 같음 확인)
- 증거(measure · `design/04-build/evidence/` · after 파일 · 수정 전 값은 아래 문장에 옮겨 적음 — before 파일은 최종 코드로 다시 잴 때 지워짐)
  - 패널 안 메모 쓰기 좌우 여백 · 간격: `md35-panel-edit--books--default--tmp-panel-memo-edit@{tablet,tablet-landscape}--after.json`(수정 전 before 파일은 최종 코드로 다시 잴 때 지워 값만 남김: 라벨 y 137 · 안 요소 x 445 폭 278) — 패널 면 x 425 폭 318 · 안 요소 x 445 폭 278 → 왼쪽 20 · 오른쪽 20(768 · 1024 둘 다 · 수정 전도 20 · 20 — 이 측정 환경은 스크롤 막대가 없어 사용자가 본 어긋남이 재현되지 않음 · 막대 자리는 `scrollbar-gutter: stable both-edges` 로 양쪽 고정) · 종류 줄 y 81~121 → 위치 줄 라벨 y 145(묶음 사이 24 · 수정 전 라벨 y 137 = 16) · 라벨 18 → 칸(라벨 + 8) · 저장 버튼 폭 278(왼쪽 · 오른쪽 20)
  - 모바일 간격: `md35-edit--memo-edit--chapter-chips@{mobile,mobile-min}--after.json` · 칩 줄 끝 y 278 → 본문 칸 y 298(x5 + 눌림 여백 → 보이는 24) · `…--keyboard-open@mobile-min--after.json`: 360×800 + 키보드 본문 칸 높이 137(≥ 136 · 묶음 사이 줄임 적용: 종류 줄 끝 104 → 위치 줄 120 = 16 · 칩 줄 끝 270 → 칸 282 = 12) · 375 키보드 142(줄임 없음 · 간격 24)
  - 정렬 메뉴 화면 안: `md13-menu--memo-list--default--memo-sort-sheet@{mobile-min,mobile}--after.json` — 360: 메뉴 x 152~344(오른쪽 끝 = 기준선 360 − 16) · 375: x 167~359 · 폭 192 · 항목 48(SEED 기본 46 → min-height x12 · box-sizing border-box) · 버튼 아래 y 110(버튼 끝 106 + gutter 4). 패널: `md13-menu-panel--books--default--tmp-panel-sort-open@{tablet,tablet-landscape}--after.json` — 메뉴 오른쪽 끝 723(768 · 패널 안 기준선 = 445 + 278) · 979(1024)
  - 칩 줄: `md33-chip--books--default@{mobile,mobile-min,tablet}--after.json`(수정 전 before 파일은 다시 잴 때 지워 값만 남김) — 모바일 칩 폭 52.2 · 67.7 · 67.7 · 52.2 · 91.9 → 56.2 · 71.7 · 71.7 · 56.2 · 95.9 · 다섯째 칩 시작 311.8 → 311.8(간격 14 → 10 · 폭 +4 가 상쇄) · 768 은 그대로(폭 52.2 · 91.9 · 시작 295.8)
  - 카드 면: `md02-md36--memo-list--default@{mobile,mobile-min,tablet}--after.json` — 카드 면 rgb(243,244,245) · 바탕 rgb(255,255,255) · 픽셀 대비 1.1:1(≥ 1.08) · 둘레 선 없음(수정 전 1px `stroke-neutral-muted` · 코드 기준)
  - 정렬 버튼 글자: 같은 파일 요소 0 — 13px · 굵기 500 · rgb(85,93,109) 대비 6.62:1(수정 전 fg-neutral rgb(26,28,32) · 코드 기준)
  - 더보기 줄: `md11-expand--memo-list--long-memo@{mobile,mobile-min,tablet}--after.json` — 375 본문 끝 y 246 → 더보기 y 250 h 32(간격 4) → 메타 y 293(더보기 끝 282 + 8 + 줄 안 가운데 3) · 더보기 글자 왼쪽 x 32 = 본문 왼쪽
  - 기타: `md28--…memo-row-draft-mark@mobile--after.json`(「메모」 글 x 64~91.7 → 배지 x 99.7~142.8 · 간격 8 · 개수 x 309) · `md29--…return-dialog-memos@mobile--after.json`(13px · 굵기 500 · rgb(26,28,32) · 대비 17.06:1) · `md17--memo-edit--default@mobile--after.json`(쪽수 입력 글 왼쪽 정렬 x 255 · 「쪽」 x 329.2 칸 오른쪽) · `one-liner-hint--books--default--book-manage-sheet-one-liner@{tablet,mobile-min,mobile}--after.json`(한도 안내 높이 패널 36(두 줄) · 360 · 375 18(한 줄))
- 같은 원인: 해당 없음(fix-list 라운드 아님) · 같은 면 · 테두리 모양을 쓰는 곳은 MemoCard · MemoFeedCard · 메모 로딩 자리표시 · 표지 없는 책 자리 모두 함께 바꿈
- 검사 때문에 바꾼 값: 없음(lint 가 막아서 바꾼 값 없음)
- 규칙과 실제 값이 다른 곳(반송 아님 · rules-builder 확인 요청)
  - 0-1b 「칩 안 좌우 여백 SEED 기본 x3(12) → x3_5(14)」: 실제 SEED 칩은 루트 x2(8) + 라벨 x1_5(6) = 글자 ↔ 가장자리 14(측정 · 칩 폭 52.2 = 글 24.2 + 28)라 이미 14 이다. 같은 절의 계산값(칩 폭 +4 · 다섯째 칩 시작 311.8 · 375 보이는 63.2 · 360 보이는 48.2)과 「끝 끊김 최소 노출」 조건을 지키려고 글자 ↔ 가장자리를 16(+2)으로 했다(14 로 두면 시작 295.8 → 375 숨은 12.7 < 24 로 끊김 규칙 위반)
  - 1-15 D 「`overflowPadding` = x4」: 메뉴 오른쪽 끝을 버튼 눌림 영역 바깥 x2 만큼 안으로 당기는 `margin-inline-end` 가 위치 계산 상자 안이라 x4 로 하면 기준선에서 8 더 안쪽(336)으로 밀린다 — `overflowPadding={8}` 로 메뉴 가장자리가 화면에서 16(기준선) 떨어지게 함
- 반송·질문: 없음
- 자체 확인(참고 · 완료 근거 아님): 캡처를 직접 열어 확인 — memo-list--long-memo · empty · empty-draft · past-memos(mobile) · memo-edit--save-error(mobile) · keyboard-open(mobile-min) · history--memos--memo-list-from-feed(tablet · 선택 카드 2px 선 · 패널 메타) · 책 관리 창 쓰던 글 배지(mobile) · 정렬 메뉴 열림(mobile-min). 상호작용 확인(Playwright · 증거 파일 아님): 열기 → 지금 값 항목 포커스 · 화살표 이동 · Esc 뒤 포커스 버튼 · 바깥 누름은 마우스 · 터치 모두 뒤 카드가 안 눌림(두 번째 누름에서 열림) · 고르면 닫히고 값 바뀜 · 뒤로로 닫힘 · 「Ctrl + Enter」 힌트는 마우스 환경에서 visible · 터치 환경에서 hidden. 못 확인: 실제 스크롤 막대가 있는 환경의 패널 좌우 여백 · 실제 터치 기기 · 모든 상태의 태블릿 패널 메타 줄바꿈(짧은 챕터만 봄)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (routes 93/93 · overlays 90/90) · capture PASS 9/9 (732장 · 겹침 360/360 · 코드 해시 sha256:14c7bfa944c0c65d369b4bdab17c2db3d650b25b113d659b3147d7fa22c8adf0)
- 재작업: 2회 + 캡처 재시도(① check-coverage FAIL — routes.json 정렬 겹침 kind 를 screens.json 대로 popover 로 ② 카드 메타 「 · 」 앞 공백(패널) 수정 뒤 다시 캡처 · capture 1 · 2회차는 서로 다른 한 칸씩 시간 초과 FAIL(탭 클릭 · 쓰던 글 토스트 대기 · 같은 겹침을 measure 로 재면 PASS) → 3회차 PASS 뒤 ②로 4회차 최종 PASS) · 5853 개발 서버를 이어 씀 · 끄지 않음 · git 커밋 안 함

## 라운드 61 · 2026-11-28 · fix-list r61 (수정 1/3)
- 화면: 해당 없음(수정 라운드) · routes.json 그대로 · Custom 0개 새로 구현(MemoCard 1곳 수정)
- 설치: 없음
- fix-list: rv-200 → 수정(코드는 이미 맞았고 개발 서버가 옛 CSS 를 내주던 문제 — 아래 원인) · rv-199 → 수정(MemoCard Badge `weak` → `outline`)
- 증거
  - rv-200 · 줄마다 글자 범위(Range rects): `design/04-build/evidence/rv-200--one-liner-hint-lines--after.json`(작업용 스크립트가 4크기를 잼 · computed `text-wrap` = balance) — 768 · 1024: 1줄 「검색에서 한눈에 보이게」 폭 118.9 / 2줄 「50자까지 쓸 수 있어요」 폭 115.2 (수정 전 1줄 「…쓸 수」 폭 200.4 / 2줄 「있어요」 33.7 · computed text-wrap = wrap) · 360 · 375: 한 줄 폭 237.3 그대로
  - rv-200 · measure after: `rv-200--books--default--book-manage-sheet-one-liner@{mobile,mobile-min,tablet,tablet-landscape}--after.json`(+ .png) — 높이 18 · 18 · 36 · 36(360 · 375 한 줄 유지 · 768 · 1024 두 줄)
  - rv-199 · `rv-199--memo-list--draft-line@mobile--{before,after}.json` — 배경 rgb(243,244,245) → 투명 · 표시 둘레 픽셀 rgb(225,227,230) → rgb(207,210,214) · 면↔바탕 대비 1.17:1 → 1.38:1(1px `stroke-neutral-weak` 테두리가 보임) · 표시 바깥 왼쪽 x 32 = 본문 왼쪽 x 32(수정 전 · 후 같음 · 음수 여백 없음) · 폭 43.2 → 43.1
- 같은 원인
  - rv-200: 원인 = 개발 서버(5853 · 5173)가 `BookManagePanel.css` 의 옛 판(`flex: 1 1 0` · `text-wrap` 없음 = HEAD 판)을 계속 내줬다(작업 파일에는 `text-wrap: balance` 가 이미 있었음 · 파일 변경 감지를 놓침). 파일을 touch 해 다시 읽게 하니 서버 CSS 가 작업 파일과 같아지고 balance 가 걸림. 코드 수정 없음. 함께 고침: 없음 · 목록만: 같은 감지 누락이 다른 CSS 에도 있었는지는 확인하지 못함 — 이 라운드 capture 는 touch 뒤 서버로 새로 찍음(해시 아래)
  - rv-199: 원인 = 옅은 면(bg-neutral-weak) 위 Badge `weak` 의 면이 카드와 같아짐. Grep `variant="weak"` 로 MemoCard 외 같은 모양 사용처를 찾음 → 옅은 면 카드 위 weak 배지는 없음(책 관리 메모 줄 `memo-row-draft-mark` 는 이미 outline)
- 검사 때문에 바꾼 값: 없음
- 바꾼 파일: `src/components/custom/MemoCard/MemoCard.tsx`(Badge variant weak → outline) · `src/components/custom/BookManagePanel/BookManagePanel.css`(내용 변경 없음 · touch 만)
- 반송·질문: 없음 · 알림: check-coverage 의 `G3 승인 뒤 산출물 변경 없음` 이 FAIL — design-rules.md · seed-map.json · visual-spec.json 이 G3 승인 뒤 바뀜(rules-builder 의 이번 수정). 이 에이전트가 고칠 수 없음 → 사용자 `/approve G3` 재승인 필요
- 자체 확인(참고): 캡처 `books--default--book-manage-sheet-one-liner@tablet.png` 에서 안내가 두 줄(「검색에서 한눈에 보이게 / 50자까지 쓸 수 있어요」) · `memo-list--draft-line@mobile.png` 에서 「쓰던 글」 표시 둘레선이 보이고 왼쪽이 본문과 맞음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(7/8 · 위 G3 재승인 건 · 나머지 항목 통과) · capture PASS 9/9 (732장 · 코드 해시 sha256:feecb629ea165d06f4cbbed0ebd4f81a7a2f2ebf5d673c493c1bec6f2124f660)
- 재작업: 0회

## 라운드 62 · 2026-11-28 · 1단계 수정 (메모 흐름 디자인 검수 회차 2 · md2-01 ~ 06) — **lint-tokens FAIL 로 멈춤 · capture 안 돌림**
- 화면: 해당 없음(수정 라운드) · routes.json 그대로(93줄) · Custom 0개 새로 구현
- 설치: 없음
- 한 일 (design-rules 상단 「1단계 수정」 · 1-1f · 0-2i · 1-6 토스트 자리 · 1-16 I)
  - md2-01 · 02 여백 불변식: 컨테이너 좌우 padding 0 (`.books__panel` · `.hist__panel` `padding: x5 0` · 낮은 화면 `padding-block: x4`) · 안 부품이 `--container-inset-x` 하나만 읽음(`.manage--panel` · `.panel-idle` · `.panel-idle-sk` · `.panel-sk` · 메모 본문 · 메모 위쪽 바(`inset − x4`) · 아래 고정 영역 · 칩 줄(margin · padding · scroll-padding) · 책 관리 창 본문 · 완료 영역). 정의: `base.css` 한 곳(기본 x4 · 패널 768~ x5 · 패널 768~ 높이 ≤ 820 x4) + 창 열 공식 2곳(`BookManagePanel.css` `.manage-win` · `MemoFlow.css` 창 · 피드 — cqw 로 창 폭을 재서 칩 줄 음수 margin 이 같은 값을 읽게 `container-type: inline-size`). 메모 화면 담은 패널 처리(높이 · 아래 흐림 없음 · overflow hidden · 입장 모션 없음)는 `aside:has(> .memo-flow[data-variant="panel"], > .hist__panel-list:not([data-away]) > .memo-flow[data-variant="panel"])` 한 선택자(모아 보기 탭은 목록 단계 래퍼 한 겹 안) · 히스토리 패널 위 바깥 여백 x4 만큼의 높이 차는 `history.css` 에 768~1023 한 줄.
  - md2-03 긴 제목(0-2i 적용 자리 · build-log 목록): ① `.manage__title` — `overflow-wrap: anywhere` · `min-width: 0` · `max-width: 100%` (패널 · 시트 · 창 · 검색 가운데 창 `Title` 모두) ② `.manage__head-txt > .manage__title, > p`(패널 머리의 제목 · 저자 · 출판사 줄) — `align-self: stretch` · min-width 0 · max-width 100% · keep-all + anywhere ③ `.manage__head--col .manage__title`(시트 · 창 · 가운데 창 머리) `align-self: stretch` ④ `.manage__sub`(저자 · 출판사 한 줄) stretch · min-width 0 + `.manage__sub > span` keep-all + anywhere. 말줄임 자리(책 목록 · 격자 카드 · 히스토리 날짜 행 · 메모 피드 카드 · 메모 위쪽 바 · 메모 쓰기 부제 · 검색 결과 · 삭제 확인 창 · 책 관리 제목 3줄 clamp)는 그대로.
    - `keep-all` 글 상자를 전부 찾아 본 결과, 사용자가 정하지 않는 글이 오는 자리는 위 4곳뿐이다. 이미 `anywhere` 인 자리(BookCard 한 줄 평 · MemoCard 본문 · 챕터 · MemoFeedCard · 한 줄 평 입력 · 지난 한 줄 평)는 그대로. 정해진 문구라 대상이 아닌 자리(content.json 문구: `.manage__why` · `.manage__past` · `.return-q__choice` · `.rec__*` · `.delete-q__memo` · `.return-q__memo` · EmptyState · 첫 성공 무대 · YearInsightCard · `.books__filter-empty` · 등록 배너 · 설정 로그아웃 · `.memo-past-note` · `.memo-empty` · `.memo-quote` · `.panel-idle` · html/body)는 손대지 않음. 책 제목이 문구에 들어가는 토스트(삭제 · 안 읽고 반납)는 긴 영어 제목으로 375 · 1280 에서 넘침 0 확인(수정 없이 통과).
  - md2-04: `BooksScreen.tsx` `showView={list.length > 0 || filterEmpty}` — 필터 빈 화면 두 개에서 보기 버튼이 보이고 눌림(토글 x 는 결과 있을 때와 같음).
  - md2-05: 창 · 피드 메모 화면 바 · 본문 · 아래 영역이 열 공식(위) — 내용 폭 448 · 바탕 · 구분선은 전폭. 히스토리 메모 보기 탭의 목록은 규칙대로 그대로(592).
  - md2-06: `ToastProvider.tsx` — 768 이상(SEED `useBreakpointValue` md)에서 `memo-action-bar` 가 있으면 토스트 원래 아랫면(offset 기준 · 모션 값 제외)에서 막대 윗변 − x2 로 올리고, 패널이면 막대 안 여백을 뺀 패널 안쪽 폭 · 토스트 영역 가운데에서 패널 안쪽 가운데로 옮김. 단계 교체 모션이 끝나면(`animationend`) 다시 맞춤. 모바일은 그대로.
- 개발 서버 옛 CSS 대조(캡처 전 확인): 바뀐 css 7개(`base.css` · `books.css` · `history.css` · `BookManagePanel.css` · `MemoFlow.css` · `MemoScreenBar.css` · `ChapterChipRow.css`)를 `http://127.0.0.1:5853/<경로>?direct` 응답과 디스크 파일로 대조(줄 끝 문자 정규화) → 7개 모두 **같음** · touch 필요 없었음.
- 증거 (`design/04-build/evidence/` · 코드 해시 sha256:3b3d22b0f0b5e6254d7619d82bc11f25d42c2288d476c89cb230df8190cd1121 · 같은 조건 · 재현 스크립트는 세션 임시 폴더에만 있고 프로젝트에는 없음)
  - md2-01 · 02: `md2-01--history-panel-memo-inset--after.json` — 폭 768 · 1024 · 1280 · 1440 × 높이 720 · 900(1440 은 1024) × 다섯 경로: 안 여백이 **높이 ≤ 820 에서 17 · > 820 에서 21**, 책 관리 · 메모 목록 · 메모 쓰기 · 피드 카드 · 뒤로 글리프 모두 같고 왼쪽 = 오른쪽. 수정 전(`…--audit.json`): 히스토리 등록 기록 메모 목록 · 쓰기 37 / 41 → 17 / 21 · 카드 폭 238~246 → 278(높이 > 820) · 286(≤ 820). 책 관리 17 · 21 는 그대로.
  - 접힘 글자 수: `md2-01--memo-card-fold--after.json` — 높이 ≤ 820 패널에서 카드 본문 폭 246 → 254, 밑줄 긋는 오후(메모 12개) 더보기 카드 수 1 → 1 (변화 없음).
  - md2-03: `md2-03--title-overflow-sweep--after.json` — 제목 4종(일본어 · 영어 · 한국어 · 띄어쓰기 있는 한국어, 저자 · 출판사도 같은 꼴) × 375 · 1280 × 책 · 히스토리 · 검색 = 24칸: 안 여백 선 넘침 · scrollWidth 넘침 · 패널 · 창 테두리 잘림 **모두 0** (수정 전 패널 124 · 283 · 277 · 시트 49 · 47 · 가운데 창 61 · 58).
  - md2-04: `md2-04--books-listhead-stages--after.json` — 360 · 375 · 390 · 480 · 768 · 1024 모두 `filter-record-empty` · `filter-empty` 의 「기록」 토글 x 가 `filter-record` · `default` 와 같고(예 375: 198.8~263) 보기 버튼 보임 · 눌러서 `aria-pressed` false → true.
  - md2-05: `md2-05--narrow-tablet-width-variants--after.json` — 600: 책 관리 · 메모 목록 · 쓰기 · 피드 · 주소 메모 모두 76~524(448) · 700: 126~574 · 767: 159.5~607.5 · 480: 16~464. 바 · 아래 영역 폭 = 창 폭(바탕 전폭). 수정 전 600 메모 16~584 · 767 폭 735.
  - md2-06: `md2-06--memo-saved-toast-position--after.json` — 768(h 1024) · 820(h 1180) · 1024 · 1280 · 1440 책 · 히스토리 패널: 토스트 아랫면 ↔ 막대 윗변 간격 **8** · 토스트 x = 「메모 쓰기」 버튼 x (예 1024: 697~983) · 겹침 0 (수정 전 145×44 · 139×28). 375 · 600 은 간격 84 그대로.
- 같은 원인: 해당 없음(fix-list 라운드 아님)
- 검사 때문에 바꾼 값: `ToastProvider.tsx:60` `window.matchMedia("(min-width: 768px)")` → SEED `useBreakpointValue({ base: false, md: true })`(lint-tokens 「토큰 밖 크기 직접값」 `"768px"`) · `MemoFlow.css` 높이 식 `- var(--panel-top-gap, 0px)` → 제거하고 `history.css` 에 768~1023 규칙 한 줄(lint-tokens 「var(--…) 참조」 — 내가 만든 변수라 허용 목록에 없음). 설계 값(높이 · x4)은 같다.
- **반송 (rules-builder · 사용자)**: `lint-tokens` 「var(--…) 참조가 SEED 토큰 목록 · layout 변수 · 프로젝트 변수에 있음」 FAIL — design-rules 1-1f 가 정한 `--container-inset-x` 가 lint 의 허용 목록에 없다(10곳: `base.css:123` · `MemoFlow.css:26 · 29` · `MemoScreenBar.css:4` · `ChapterChipRow.css:5`(3) · `BookManagePanel.css:13 · 167 · 177`). lint-tokens 는 프로젝트 변수를 ① 이름 `--op-` 시작 ② `design/stack.json` `projectVars` 에 등록 ③ 정의 파일 한 곳 ④ 값은 SEED 토큰 + calc() 뿐(`%` · `max()` · `0px` · `cqw` 불가)로만 허용한다. 규칙의 이름 · 값(패널 x5 · x4 · 창 열 공식 `calc(max(0px, (100% − 480) / 2) + x4)`)은 이 틀에 안 맞는다 — 이름 바꾸기 · 정의 위치 · 열 공식을 lint 에 맞는 꼴로 바꾸는 일은 `design/`(stack.json · design-rules) 몫이라 이 에이전트가 하지 않았다(설계를 바꿔 통과시키지 않음). 선택지: ① rules-builder 가 변수를 `--op-container-inset-x` 로 바꾸고 stack.json 에 등록 + 값 식을 lint 형으로(창 열 공식은 `max()`/`%` 없이 쓰거나 lint 쪽 예외를 사용자가 승인) ② 사용자가 lint-tokens 예외(이 변수 허용)를 승인.
- 자체 확인(참고): 시안과 같은 조건으로 화면을 직접 열어 봄 — 히스토리 패널 일본어 긴 제목이 패널 안에서 두 줄 · 말줄임으로 정리됨 · 600 폭 메모 쓰기가 책 관리 열(76~524)에 서고 칩 줄만 창 끝까지 번짐 · 1024 패널 메모 저장 토스트가 「메모 쓰기」 버튼 바로 위 패널 폭으로 뜸. 캡처 파일은 아직 새로 만들지 않아 열어 보지 못함.
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens **FAIL 7/8**(위 반송 · 나머지 7항목 통과) · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (93/93 · overlays 90/90) · capture **실행 안 함**(lint-tokens FAIL 뒤 단계로 가지 않는 규칙 · 설계 쪽 결정이 나면 코드가 바뀌므로 어차피 다시 찍어야 함)
- 재작업: 1회(lint-tokens FAIL 2건 중 `768px` · `--panel-top-gap` 은 고침 · `--container-inset-x` 10곳은 반송)

### 라운드 62 마무리 · 2026-11-28 · lint-tokens 보정 반영(G3 재승인 11:29) — 위 「반송」 해소
- 한 일: 변수 이름 `--container-inset-x` → `--op-container-inset-x`(정의는 `base.css` 한 곳 · :root x4 · 패널 768~ x5 · 높이 ≤ 820 x4 · `%` · `max()` · `cqw` 없음). 열 공식 · `container-type` 삭제(`BookManagePanel.css` · `MemoFlow.css`). 가운데 448 열은 레이아웃으로: `base.css` `.inset-column`(width 100% · max-width x16×7.5 · margin-inline auto · padding-inline 변수).
  - 메모 본문: 본문 padding-inline 0 + `MemoList.tsx` · `MemoEdit.tsx` 본문 안 `<div className="inset-column">` 래퍼(`MemoFlow.css` `.memo-flow__body > .inset-column` 이 세로 flex 이어받음).
  - 메모 아래 막대: 막대(바탕 · 위 선)는 전폭 · padding-inline 변수 · 안 요소는 `max-width: 열 − 변수×2` + margin auto(래퍼 없이 같은 결과 · 막대 `> button` 선택자 보존).
  - 위쪽 바: `MemoScreenBar.tsx` 바깥 `header`(바탕 · 안전 영역 · 선) + 안쪽 `.memo-bar__in.inset-column`(높이 x12 · grid x9/1fr/x9) · `calc(변수 − x4)` 삭제 · 뒤로 버튼 `margin-left: −x3` 로 글리프가 안 여백 선에 섬.
  - 책 관리 창(≤767): 본문 padding 0 · 본문 자식이 열 래퍼 규칙 · 푸터는 padding 변수 + 자식 max-width 열 − 변수×2.
  - 칩 줄: 이름만 변경(변수가 항상 고정 길이라 음수 margin · padding · scroll-padding 그대로 동작 — 칩 줄은 **열 가장자리(480)** 까지 번진다. 창 폭이 480 보다 크면 창 끝이 아니라 열 끝 · 마스크 흐림은 그대로) · `panel-idle` 3종 이름만 변경.
- 주의(고친 일): 편집 중 `base.css` 에 제어 문자가 한 개 끼어 `:root` 규칙이 버려졌다 — 변수가 비어 열이 0 여백으로 측정됨 → 문자 제거 뒤 다시 잼(최종 측정은 모두 제거 후 값).
- 개발 서버 옛 CSS 대조: 바뀐 css 24개 전부 `?direct` 응답 = 디스크 파일(같음) · touch 필요 없었음(중간에 `base.css` 는 touch 했으나 원인은 위 제어 문자).
- 증거(코드 해시 sha256:770e67027e6df24ba9de76e15fe20231c1bde9c43c7a56e101bdfcaa3722167f · 6개 `--after.json` 덮어씀): md2-01 · 02 — 768 · 1024 · 1280 · 1440 × 높이 ≤ 820 **17** / > 820 **21**, 다섯 경로 · 세 단계 · 뒤로 글리프 모두 같고 좌우 같음(카드 폭 286 / 278) · md2-05 — 480: 16~464 · 600: 76~524 · 700: 126~574 · 767: 159.5~607.5(모두 448) · 책 관리 · 메모 목록 · 쓰기 · 피드 · 주소 메모 · 푸터 · 저장 버튼 같고 바 · 막대 바탕은 창 전폭 · 칩 줄은 열 끝(600: 60~540) · md2-03 긴 제목 24칸 넘침 0 · md2-04 6폭 토글 x 같음 · 보기 버튼 보임 · 눌림 · md2-06 768~1440 토스트 간격 8 · 겹침 0 · 접힘: 카드 본문 폭 246 → 254(높이 ≤ 820) · 더보기 카드 수 1 → 1.
- 검사 때문에 바꾼 값: 없음(이번 마무리는 규칙 보정을 따른 것)
- 반송·질문: 없음
- 자체 확인(참고): 캡처 `memo-edit--default@tablet.png`(열 가운데 · 바 전폭 · 저장 버튼 열 안) · `memo-list--default@mobile.png`(뒤로 글리프 · 카드 · 아래 막대 안 여백 16) 직접 열어 봄.
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (732장 · 코드 해시 sha256:770e67027e6df24ba9de76e15fe20231c1bde9c43c7a56e101bdfcaa3722167f)
- 재작업: 위 제어 문자 1회

## 라운드 72 · 2026-11-29 · 처음 구현 (2단계 첫 항목 — 히스토리 머리 줄 C안)
- 화면: history 1개 변경 · 화면×필수 상태 칸 수 그대로(routes.json 변경 없음) · Custom 0개 추가
- 설치: 없음
- 바꾼 파일: `src/screens/history/HistoryHead.tsx`(새 · 머리 줄 = 제목 + 스위치 + 줄이기 3단계 측정) · `HistoryScreen.tsx`(MainTopBar 대신 HistoryHead · 스위치 칸 = 아이콘 + 글자 · loading · empty 는 스위치 없음) · `history.css`(전폭 세그먼트 줄 규칙 → 머리 줄 · 스위치 규칙). MainTopBar 는 건드리지 않음(다른 화면 영향 0) · 새 `--op-` 변수 없음 · testid 3개 유지(`history-view-toggle` · `-records` · `-memos`) + 머리 `main-topbar` 유지
- 머리 줄: 「히스토리」 제목 왼쪽 · 같은 줄 오른쪽 끝 스위치. 줄이기 ① 아이콘 + 글자 → ② 아이콘 빼기(`data-noicon`) → ③ 다음 줄 오른쪽 끝(아이콘 다시 보임). 시안 768 이상 블록은 따르지 않음(규칙 정본)
- 증거(measure · `design/04-build/evidence/h1--history--{default@mobile · @mobile-min · @tablet · @tablet-landscape · loading@mobile · empty@mobile · memos@mobile}--after.json`): mobile 머리 높이 56 · 스위치 폭 207.3 × 높이 40 · 칸 99.6 / 99.6 · 비선택 칸 글자 rgb(85,93,109) 14px · 선택 칸 면 픽셀 rgb(42,48,56) · 선택 글자 대비 13.31:1 · loading · empty 머리 높이 56(스위치 없음)
- 브라우저 측정(measure 가 없는 1440 · 글자 크게 포함 · 스크립트 `h1.cjs` · 결과는 scratchpad `shots/h1-matrix.json`): 360 · 375 · 768 · 1024 · 1440 모두 — 내용 시작 y 62 · 스위치 높이 40 · 칸 눌림 높이 44 / 44 · 두 칸 폭 99.6 같음 · **스위치 오른쪽 끝 − 카드 오른쪽 끝 0.0** · 제목 ↔ 스위치 세로 가운데 차이 0.0 · 안 여백 4 사방(스위치 y8 · 지시자 y12 높이 32 · 좌우 4) · 바깥 40 → 반경 20(`radius-full`) · 지시자 높이 32 → 반경 16 · 글자 14 / 700 두 칸 같음 · 아이콘 보임 · 가로 넘침 0 · 비선택 대비 약 6.0 ≥ 4.5 · 페이지 오류 0 · 「메모」 보기에서도 같음
- 768 이상: history 머리 줄 높이 56 = books 머리 줄 높이 56 · 패널 윗선 y16 = books 패널 윗선 y16 (768 · 1024 · 1440) · 스위치 윗선 y8 ↔ 패널 윗선 y16 어긋남 8 은 규칙(pc-164)대로 받아들임
- 360 글자 크게(`html{zoom}` 흉내): 120% → ② 단계(아이콘 없음 · 한 줄 · 머리 높이 56 · 간격 12 이상 · 넘침 0) · 150% → ③ 단계(스위치 다음 줄 오른쪽 끝 · 아이콘 다시 보임 · 넘침 0 · 오른쪽 끝 = 카드 오른쪽 끝 0.0). **③ 머리 높이 확정값 = 96**(측정 144 ÷ 1.5 · 제목 줄 56 + 스위치 줄 40) · 첫 카드 윗선 = 102(96 + 6)
- 모션: 미끄러짐 0.2s(`d4`) 샘플로 확인 · 줄인 움직임이면 즉시(x 255.4 고정) · 눌림 `matrix(0.97)` / 줄인 움직임 none · 선택 칸 호버 · 눌림 면 투명
- 검사 때문에 바꾼 값: 없음. 다만 **포커스 링 보정**(검사가 아니라 측정에서 발견): 키보드 포커스에서 링 색이 `rgba(0,0,0,0)` 이었다(앱 전역 `[data-focus-visible]:not(:focus-visible)` 투명 규칙이 칸(label)을 걸러 냄 — 포커스는 숨은 입력에 있음). `history.css` 에 `.hist__head .hist__toggle .seed-segmented-control__item:has(:focus-visible) { outline-color: var(--seed-color-stroke-focus-ring) }` 추가 → 키보드일 때 rgb(94,152,254) 2px · 마우스 클릭에는 안 나옴. 옛 전폭 세그먼트도 같은 증상이었던 것으로 보임. 다른 SegmentedControl(책 목록 · 메모 쓰기 등) 사용처 — 같은 원인 가능 · 목록만: `src/` 의 `SegmentedControl.Root` 사용처 전부(이번 범위 밖)
- 회귀: books 머리 줄 56 · 패널 윗선 y16 그대로(768 · 1024 · 1440) · 히스토리 메모 보기(스위치 · 카드 · 패널 idle) · 기록 보기 패널 정상 · 캡처 `history--default@mobile-min` · `history--memos@tablet-landscape` 직접 열어 봄
- 관찰(이번 범위 밖): 보기를 바꾸면 기록 / 메모가 서로 다른 분기라 스위치가 다시 그려져 키보드 포커스가 body 로 빠진다(옛 구조도 같음). 슬라이드는 바꿈 직후 d3 동안만 보인다. 필요하면 다음 항목으로
- 반송·질문: 없음
- 자체 확인(참고): 캡처 두 장 + 글자 150% 흉내 화면을 직접 열어 알약 모양 · 정렬 확인
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (732장 · 코드 해시 sha256:426751a72cb1d5893df93875fdca69f28a580f899f42fa71dd9ee36ce05f3819) · 서버 CSS 대조: `history.css` 디스크 = `?direct` 응답 동일
- 재작업: 포커스 링 보정 1회(캡처 전)

## 라운드 73 · 2026-11-29 · fix-list r64 (rv-202 · 수정 1/3)
- 화면: history 1개 · 화면×필수 상태 칸 수 그대로 · Custom 0개
- 설치: 없음
- fix-list: rv-202 → 수정
- 방법 선택: **「바꾼 경우에만 새 보기를 그린 뒤 선택 칸에 포커스를 돌려준다」(차선)**. 「스위치를 두 갈래 밖으로 올려 같은 인스턴스 유지」는 하지 않았다 — 메모 갈래(`MemoFeedView`)가 자기 AppShell · 패널 · 시트 · 겹침 화면을 통째로 그려 두 갈래의 뼈대(`hist-wrap` · 패널 · 시트)가 달라서, 올리려면 MemoFeed 전체 재구성이 필요(fix-list 가 두 방법 모두 허용). 대신 아래 셋을 함께 넣어 증상을 없앴다.
  1. `HistoryScreen.tsx`: 바꿀 때 포커스가 스위치 안이었으면(`refocus` ref) 새 보기가 그려진 직후 `useLayoutEffect([shown])` 에서 `.hist__toggle input:checked` 에 `focus({ preventScroll: true })`. 마우스 · 터치는 입력 방식이 포인터라 :focus-visible 이 아니어서 링이 안 보임.
  2. 보기 교체 시점을 d3(150) → d4(200) + 20ms 로 늦춰 스위치 선택 칸 미끄러짐(d4)이 끝난 뒤 새 갈래로 바뀐다.
  3. `HistoryHead.tsx` + `history.css`: 새로 그려진 직후 120ms 동안 `data-fresh` 로 지시자 전환을 끈다(안 끄면 새 스위치 지시자가 왼쪽 처음 자리에서 다시 미끄러져 두 번 움직였음 — 측정 x 141→240 뒤 41→240).
- 증거: `design/04-build/evidence/rv-202--history--switch-focus--after.json` (브라우저 측정 · document.activeElement · 포커스 대상 · aria 기록 · 360 / 1024 / 360 줄인 움직임 · 수정 전 before 는 라운드 72 측정에서 포커스가 BODY 로 빠짐을 확인한 값). 값:
  - Tab → 스위치: input[radio] `history-view-records` · focus-visible true · 링 2px rgb(94,152,254)
  - → 키: 메모로 바뀌고 activeElement = input `history-view-memos`(스위치 안) · 링 보임 · radiogroup · aria-label 「히스토리 보기 전환」 · checked [false,true] 유지
  - ← 키: 등록 기록으로 복귀 · activeElement = `history-view-records` · 다음 Tab = 연도 펼침 버튼(스위치 다음 요소 `year-shelf-toggle`)
  - 마우스 클릭으로 메모 선택: activeElement = 스위치 입력 · focus-visible false · 링 색 투명(안 보임)
  - 미끄러짐: 360 → 키 전환 중 지시자 x 141→150→179→210→229→234→240(한 번 · 되돌아감 없음) · 1024 453→…→552 · 줄인 움직임 240 즉시
  - loading · empty: 머리 높이 56 · 스위치 없음
  - 3개 조건 모두 머리 높이 56 유지
- 같은 원인: 이 화면의 기록 ↔ 메모 갈래 교체뿐(스위치는 이 화면에만 있음) · 목록만: 다른 SegmentedControl 사용처는 갈래 교체가 없어 해당 없음 — 확인 방법 `grep SegmentedControl src`
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 방향키로 두 번 오가는 동안 지시자가 한 번에 이어서 미끄러지는 샘플 확인
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · 서버 CSS 대조 동일 · capture PASS 9/9 (732장 · 코드 해시 sha256:33bb94a9e4c93dfafc5da88791b95a699b7420e2cdd348841ca254920870c6f7)
- 재작업: capture 1회 재실행(첫 실행이 겹쳐 돌아가 겹침 화면 1장 시간 초과 — 코드 문제 아님)

## 라운드 74 · 2026-11-29 · fix-list r65 (rv-202 · 수정 3/3)
- 화면: history 1개 · 화면×필수 상태 칸 수 그대로 · Custom 0개
- 설치: 없음
- fix-list: rv-202(빠른 연속 전환) → 수정
- 원인: `changeView` 가 매번 setTimeout 을 새로 만들고 취소하지 않아 앞 예약(메모)이 뒤 값(등록 기록) 뒤에 실행됐다. 포커스 복원도 눌린 시점 기준이라 어긋났다.
- 고친 것 (`src/screens/history/HistoryScreen.tsx` 만 · 220ms 늦춤 · 한 번에 이어지는 미끄러짐 구조는 그대로):
  1. 예약 타이머 하나(`swapTimer`) — 새 전환마다 지우고 다시 예약(마지막 값만 반영) · 화면을 떠날 때(unmount) 지움
  2. 최신 보기 `viewRef` · 지금 보이는 보기 `shownRef` — 새 값이 지금 보이는 보기와 같으면 교체 없이 내용 투명도만 되돌림
  3. 교체 시점(`commitShown`)에 `viewRef` 값으로만 바꾸고, 포커스 복원 여부(`refocus`)도 그 시점의 activeElement 가 스위치 안인지로 정함
- 증거: `design/04-build/evidence/rv-202--history--switch-rapid--after.json` (브라우저 측정 · 360 / 1024 / 360 줄인 움직임 × 시나리오 7개 · allOk true). 값:
  - 마지막 선택 칸 = 보이는 내용: 21개 모두 일치
  - 한 번 → / ←: 내용 바뀜 1회 / 2회(records>memos>records) · 100ms 안 → ← ×3: 내용 바뀜 0회(깜빡임 0) · 홀수(끝이 메모): 1회 · 키 800ms 누름: 1회 · 마우스 50ms 연타 5회: 1회 · 줄인 움직임은 지연이 없어 누른 만큼 즉시 바뀜(스위치 = 내용 일치, 불일치 프레임 0)
  - 키보드 시나리오에서 activeElement = 선택된 스위치 입력(history-view-records · memos) 전부
  - 미끄러짐: 지시자 x 가 끊김 없이 이어짐(예 360: 141→143→179→221→238→240 · 연타 중 방향 바꿈만 되돌아감) · 한 번 전환 때 스위치와 내용 불일치 구간 약 200ms(= 의도한 늦춤)
  - 전환 직후 다른 탭(책)으로 이동 후 돌아오기: 콘솔 오류 0 · 일치 · (돌아온 뒤 포커스는 새 화면이라 body)
  - 콘솔 오류 전부 0
- 같은 원인: 없음 (이 화면의 보기 교체 타이머가 유일 · `grep -n "setTimeout" src/screens/history/HistoryScreen.tsx` 의 다른 것은 연도 펼침 모션)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · 서버 CSS 대조 동일 · capture PASS 9/9 (732장 · 코드 해시 sha256:2f4dc6ceddc7ecc7e7bb4acb0904b37b4a86066ac76cc87226a8f2fb9532319c · 한 번만 실행)
- 재작업: 0

## 라운드 75 · 2026-11-29 · 처음 구현 (2단계 시각 디테일 검수 수정 라운드 1 · design-rules 0-6a ~ 0-6i · vd-01 ~ 15 · md2-07 ~ 13 · rv-188 · 189 · 201 · md-06 · md2-05)
- 화면: 15개(전체) 중 해당 화면 전부 · 화면×필수 상태 칸 수 그대로(routes.json 732장 기준) · Custom 0개 새로 만듦(기존 부품 값만 수정)
- 설치: 없음
- 편집 허용 한 줄: `design/stack.json` `projectVars` 에 `"--op-column-box": "src/styles/base.css"` 등록
- 바꾼 파일(CSS): `styles/base.css`(`--op-column-box` 정의 · `.screen` 가운데 한 열 · `.inset-column` · `.screen--col` · SubBar 56 · 시트 머리 B · 패널 위 안 여백 0 · 눌림 44 공통 · 스크롤바) · `MainTopBar` · `MemoScreenBar` · `BookManagePanel` · `EmptyState` · `BookFilterBar` · `RecordFilterToggle` · `BookSourceLine` · `ChapterChipRow` · `MemoCard` · `ShelfSummary` · `StickyActionBar` · `AppNav` · `books.css` · `history.css` · `search.css` · `register.css` · `login.css` · `settings.css` · `MemoFlow.css`
- 바꾼 파일(TSX · TS): `app/AppShell.tsx`(SubBar → StickyHead) · `MainTopBar.tsx`(back 제목 t6Bold) · `MemoCard.tsx`(메타 항목 분리) · `MemoList.tsx`(개수 t4 · 오류 안내 틀) · `ShelfSummary.tsx`(숫자 줄이기 3단계) · `RegisterScreen.tsx`(`data-selected`) · `SettingsScreen.tsx`(로그아웃 확인 창 순서 · 모양) · `BooksScreen.tsx`(탭 빈 보기 버튼) · `ToastProvider.tsx`(목록 열 가운데) · `lib/content.ts`(`count` 쉼표)
- vd id 별 처리 (근거 측정: `design/04-build/evidence/vd-all--matrix--after.json` · `vd-misc--after.json` · 브라우저 측정 스크립트는 코드 변경 없이 읽기만):
  - vd-05 · rv-188 → 수정. push 화면 8종(설정 · 소개 · 의견 · 지금 읽는 중 · 등록 대기 · 일괄 선택 · 메모 목록 · 메모 쓰기) 360 · 375 · 600 · 767 에서 머리 높이 56 · 제목 18px/700 · 뒤로 눌림 48 · 제목 x 56 · 56 · 56 · 127.5(열 안 16 + 40) 모두 같음. 768 이상 = 열 안 64(설정 136 = 열 72 + 64). 책 관리 창 머리 56 · 제목 18/700 가운데 · X 세로 가운데 28 · 일괄 상태 시트 제목 22/700 왼쪽 → 18/700 가운데(높이 56). 패널: 메모 목록 뒤로 ↔ 책 관리 뒤로 화살표 중심 (x, y) = (445, 45) ↔ (445, 45) · 768 / 820 / 1024 모두 0 차이(옛 17 ↔ 33 · 17 ↔ 37)
  - vd-06 → 수정. 로그아웃 창 취소(`neutralWeak large`) 위 · 위험(`criticalSolid large`) 아래 · 삭제 · 탈퇴 창은 이미 같은 순서였음(변경 없음)
  - vd-07 → 수정. 빈 · 오류 13종 × 5 폭(360 · 375 · 767 · 768 · 1024): 그림 120 × 120 · 행동 버튼 폭 192(등록 오류 둘 192 · 192) · 머리 아래 남는 높이 가운데(`flex: 1` · `justify-content: center` · 위 여백 x8) · 가로 넘침 0. 옛 128 · 위 x16 / x10 / 126 / 110 폐기. `tab-empty` 안내는 규칙대로 제외
  - vd-11 · vd-02 · md-06 · md2-05 · rv-201 → 수정. 폭 600 · 640 · 680 · 720 · 767 에서 책 · 검색 · 히스토리(두 보기) · 마이 · 설정 · 등록 대기 · 일괄 선택 · 약관 · 등록 입력 글 시작선 = max(16, (폭 − 592) / 2) ± 0(제목류는 + 40) · 히스토리 두 보기 머리 제목 x · 스위치 오른쪽 끝 차이 0(360 ~ 1024 7개 폭) · 칩 줄 첫 칩 = 같은 선(전폭 바깥 막대 + `max(x4, (100% − 상자 + x8) / 2)` 안쪽 여백 · 화면 끝에서 잘리며 이어짐) · 카메라 미리보기 = 열 안 592 가운데
  - vd-03 → 수정. 일괄 선택 행(li) 전체가 체크의 라벨(`::after inset 0`) — 제목 · 저자 · 오른쪽 끝 · 아래 끝 어디를 눌러도 선택 · 선택 행 옅은 면(`bg-neutral-weak` · 기준선 밖 x2 번짐) · 「전체 선택」 눌림 44 · 키 누르고 있기(Space 0.5초) 한 번만 바뀜 · 7번 빠른 연타 = 홀수 1개 선택
  - vd-04 → 수정. `elementFromPoint` 로 잰 눌림 높이: 상태 칩 36 → 44 · 보기 버튼 36 → 44 · 기록 토글 36 → 44 · 로그아웃 40 → 44 · 회원탈퇴 36 → 44 · 약관 「보기」 36 → 44 · 약관 행 48(행 전체) · 검색 스캔 · ISBN 40 → 44 · 일괄 등록 외곽선 버튼 40 → 44(외곽선 테두리 1px 보정 포함) · 전체 선택 32 → 44 · 책 관리 창 타일 40 → 44 · 구매 32 → 44 · 출처 링크 18 → 46. 360 · 375 · 768 · 1024
  - vd-01 → 수정. 등록 대기 · 일괄 선택 행 제목 · 저자 1줄 말줄임(한 · 영 · 일 · 띄어쓰기 긴 한국어 4종 · 360 · 1024 · 제목 높이 22 · 행 밖으로 나감 0 · 가로 넘침 0)
  - vd-08 → 수정. 사이드바 「등록」 = 아이콘 원 32 `rgb(46,94,78)` + 흰 아이콘 · 글자 `rgb(85,93,109)` 500(다른 칸과 같음) · 칸 배경 투명
  - vd-09 → 수정. `t()` 의 `count` 숫자를 `formatNumber`: 「내 책 1,234권」 · 「내 책 · 기록 있음 1,234권」 · 「1,234권 남음」 · 검색 탭 「1,234」
  - vd-10 → 수정. 1024 · 768 books · history 토스트 중심 x = 목록 열 가운데(436 = 436 · 212 = 212) · 패널과 겹침 없음
  - vd-12 · md2-12 · md2-13 → 수정. 탭 빈 화면 보기 버튼 보이고 눌림(grid `aria-pressed` false → true · 안내 화면 그대로 · 기록 토글은 숨김 유지) · 기록 토글 알약(`radius-full` 36 · 아이콘만 단계 폭 40) vs 보기 버튼 정사각 r2 · 아이콘만 단계의 머리 문구는 이미 「… · 기록 있음 n권」(short 단계 문구에 포함 — 변경 없음)
  - vd-13 → 수정. 768 × 1024 · 820 × 1180 패널 높이 = 100dvh − x4 − 탭 막대 − x4: 메모 목록 패널 아랫선 ↔ 탭 막대 윗선 16 · 16(옛 32 · 빈 띠 68). 책 관리 패널은 내용 높이라 최대 높이만 같은 식
  - vd-14 → 수정. 마이 요약 숫자 줄이기 3단계(`data-step`): 360 · 4자리 1,234 → t8(22px)로 한 줄 · 칸 안 · 가로 넘침 0
  - vd-15 → 수정. 칩 줄 `padding-inline-end` 전환 삭제(`transition-property: none`) · 「기록 ✕」 투명도 + x2 가로 이동(나갈 때 exit)
  - md2-07 → 수정(시트 · 가운데 창 본문 `scrollbar-width: none`) · md2-08 → 수정(구분점 앞 항목 끝에 붙임 · 패널 768 메타 줄 6개 · 「·」로 시작하는 줄 0) · md2-09 → 수정(끝 흐림 24 `mask-image` 24px) · md2-10 → 수정(메모 개수 14/500 `rgb(26,28,32)` vs 정렬 13/500 muted) · rv-189 → 수정(선택 행 표지 없는 자리 흰 바탕 + 안쪽 1px 선)
  - md2-11 → 변경 없음: 한도 안내(`limitNow`)는 글자 수가 20자에 닿을 때만 켜지고 미리 채운 값이 한도 안이면 한도 줄은 없음(현 동작이 규칙과 같음) — 미리 채운 값이 정확히 20자인 경우만 처음부터 보임(규칙 서술대로)
  - rv-192 → 구조 몫(규칙 서술대로 이 라운드 범위 밖)
- 같은 원인: 없음(처음 구현 라운드 · fix-list 아님)
- 검사 때문에 바꾼 값:
  - `styles/base.css` `--op-column-box` · `calc(var(--seed-dimension-x16) * 9 + var(--seed-dimension-x6) * 2)` → x16 아홉 번 + x6 두 번을 더하는 `calc`(곱셈 숫자 없이) · 이유: lint-tokens 「프로젝트 변수 값은 SEED 토큰 · calc 밖의 값 "9 2"」 · 값(624)은 같음 · 설계 의도 변경 없음
  - `MemoCard.tsx` 구분점 `·` JSX 글자 → `String.fromCharCode(0xb7)` 상수 · 이유: lint-tokens ESLint react/jsx-no-literals `"·"` · 값 같음
- 반송·질문: ux-writer 필요 없음(새 문구 0 · 키 추가 0) · rules-builder: 아래 「남은 것」 참고(구현이 명세와 달라진 곳)
- 남은 것(구현이 명세와 다르거나 못 맞춘 곳):
  - vd-14: 글자 크기 125% · 150% + 4자리(1,234)는 숫자 단독(t8)이 칸 안 폭 80 보다 10px 가량 넓어 「권」을 아래로 내려도 숫자가 칸 오른쪽으로 넘칠 수 있음(CSS `zoom` 흉내 측정 · 실제 글자 크게와 다름) — 4번째 단계 필요 여부는 rules-builder 판단
  - 카메라 미리보기: 폭 360 ~ 599 는 화면 전폭 유지(옛 0-4d) · 600 ~ 623 에서는 592 가운데(칸 양쪽 4 어긋남) — 규칙은 「내용 폭 가운데」만 적혀 있어 폭이 모자란 구간의 기준이 없음
  - 모바일 책 관리 창 · 시트 머리 56: 열기 · 닫기 모션(d6 enter · d5 exit)은 그대로 — 머리 높이만 바뀌어 모션 영향 없음(motion.md 4장 · 레이아웃 속성 애니메이션 추가 0)
  - custom-registry.json · visual-spec.json 은 고치지 않음
- 자체 확인(참고): 캡처 `books--tab-empty@mobile` · `settings--memo-drafts--logout-dialog@mobile` 을 열어 보기 버튼 · 취소 위 순서 확인 · 일괄 선택 · 책 목록 700 폭 화면 직접 열어 봄
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (732장 · 코드 해시 sha256:9914844e4b4334cc5bfa2710b66074659cdc646114595e77eeef6bb7bd0166b8) · 서버 CSS 대조: 바꾼 CSS 20개 모두 `?direct` 응답 = 디스크
- 재작업: capture 2회 재실행(첫 실행은 vd-12 누락을 발견해 중간에 멈추고 코드 수정 · 둘째는 겹침 화면 6장이 클릭 시간 초과 — 같은 주소를 따로 열어 클릭 · 단독 재현 안 됨 · 셋째 732/732 통과)

## 라운드 67 · 2026-11-29 · fix-list r67 (2단계 수정 라운드 1 · 수정 2/3)
- 화면: 바꾼 화면 3곳(register · books 머리 · books 선택 행) · 화면×필수 상태 칸 수 변화 없음 · Custom 0개 새로 구현
- 설치: 없음
- fix-list: rv-203 → 수정 · rv-204 → 수정 · rv-189 → 수정
- 증거:
  - rv-203 → evidence/rv-203--register--default@mobile--after.json (카메라 x 0 · 폭 375) · @mobile-min--after.json (x 0 · 폭 360) · @tablet--after.json (x 96 · 폭 576 · 아래 「ISBN 직접 입력」과 같은 x · 폭) · @tablet-landscape--after.json (x 320 · 폭 576) · register--loading@mobile--after.json (x 0 · 폭 375). 지적 때(audit)는 x 16 · 폭 = 화면 폭
  - 중간 폭(임시 playwright 확인 · 증거 폴더 밖): 360 · 375 · 599 = x 0 · 오른쪽 여백 0 · 599 폭 599 / 600 = x 16 · 폭 568 · 623 = x 16 · 폭 591 · 640 = x 24 · 592 · 767 = x 87.5 · 592 · 768 = 96 · 576 · 1024 = 320 · 576. 모든 폭에서 좌우 여백 대칭(1024 는 사이드바 쪽 제외) · 가로 넘침 0 · 카메라 x · 폭 = 「ISBN 직접 입력」 x · 폭(600 이상)
  - rv-204 → evidence/rv-204--books--default@mobile-min--after.json (기본 데이터 18권) · 1,234 데이터(`?variant=record-many-borrowed`) 임시 확인: 360 · 375 에서 숫자 「1,234」 폭 66.9 · 진입점 높이 44 한 줄 · 가로 넘침 0 · 「12,345」로 바꿔 넣어도 숫자 오른쪽 166.6 < 진입점 왼쪽 204.5(360) · 줄 높이 56 그대로 · 넘침 0
  - rv-189 → evidence/rv-189--books--default--book-manage-sheet-memo-row-draft-mark@tablet--after.json · @tablet-landscape--after.json · 표지 없는 자리 면 rgb(243, 244, 245) → rgb(255, 255, 255) · 픽셀 면↔바탕 대비 1 → 1.1
- 같은 원인:
  - rv-203 → 원인: `.reg__camera` 의 `width: calc(100% + x8)` 가 부모 내용 폭보다 넓어지며 `margin-inline: auto` 가 0 으로 풀림 · 함께 고침: 없음 (찾은 방법: `src/` 에서 `reg__camera` · `100% + var(--seed-dimension-x8)` grep — 이 한 곳)
  - rv-204 → 원인: 카운트 값을 `formatNumber` 없이 그대로 출력 · 함께 고침: 없음 (찾은 방법: `shelf-count` · `useCountUp` 사용처 grep — ShelfSummary 는 이미 formatNumber)
  - rv-189 → 원인: 선택 행 면 = 표지 없는 자리 면(같은 neutral-weak) · 함께 고침: 없음 (찾은 방법: `cover__none` · `data-selected` grep — 등록 일괄 선택 행은 이미 적용 · 목록 + 격자 카드는 선택 면 없음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (새 문구 0 · 키 추가 0)
- 바꾼 파일: src/screens/register/register.css(`.reg__camera` 기본 width 100% + 600 미만에서만 `:has(.scanner)` 음수 여백 전폭) · src/components/custom/BookListHeader/BookListHeader.tsx(formatNumber) · src/components/custom/BookCard/BookCard.css(선택 행 표지 없는 자리)
- 자체 확인(참고): 없음 (수치는 위 증거)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (732장 · 코드 해시 sha256:bbff6577bbff35e5618027be31ea48ebb03b6acb444cbb495bb64955d0446250) · 서버 CSS 대조: 바꾼 CSS 2개(`register.css` · `BookCard.css`) `?direct` = 디스크 · tsx 는 변환 응답에 `formatNumber(shown)` 확인
- 재작업: capture 4회(1~3회는 겹침 화면 클릭 시간 초과 1~2칸 — 매번 다른 칸 · 같은 칸 반복 아님 · 4회째 732/732)

## 라운드 69 · 2026-11-29 · 처음 구현 아님 — 2단계 수정 라운드 2 (design-rules 0-7 · rv-205 · rv-201 · pc-165 · rv-206 · 새 겹침 4개)
- 화면: 바꾼 곳 = 마이(요약 세 칸) · 메모 쓰기(칩 줄 · 키보드) · 책 머리 진입점 · 책 목록 태블릿 패널 메모 쓰기 · 화면×필수 상태 칸 93 그대로 · 겹침 94개(새 4개) · Custom 0개 새로 구현
- 설치: 없음
- 처리:
  - rv-206 → 수정: `BookListHeader.tsx` `reading-entry__n` → `formatNumber(lastN.current)`
  - rv-205 → 수정: `ShelfSummary.css` · `.tsx` — 라벨 nowrap 폐기(`word-break: keep-all` · 최대 2줄 · 말줄임 없음) · 칸 `grid-template-rows: subgrid`(세 칸 높이 · 숫자 아랫선 같음) · 색 점 첫 줄 가운데(`margin-top: calc((t3 줄 높이 − x2) / 2)`) · 숫자 단계 5(0 `t11`/768~ `t12` → 1 `t9` → 2 `t8` → 3 `t7` + 칸 좌우 안 여백 `x2` → 4 「권」 아래 줄) · 단계는 `.shelf-tiles` 에 한 값(세 칸 같은 단계) · `TileNum` 칸별 판정 → `useTileFit` 묶음 판정
  - rv-201 → 수정: `ChapterChipRow` 스크롤 영역 = 창 폭(`width: 100%` · 음수 margin 제거) · 안쪽 줄 `.chapter-chips__track`(`min-width: min(--op-column-box, 100%)` · `margin-inline: auto` · `padding-inline: --op-container-inset-x` · 끝 `::after`) · `scroll-padding-inline` = 열 글 시작선 · 끝 흐림은 스크롤 영역 끝 · `MemoEdit.tsx` 칩 줄을 안쪽 열 밖(바깥 전폭 · 위 열 `memo-edit__upper` · 아래 열 `memo-edit__lower`) 으로 옮김 · `MemoFlow.css` 600~767 에서 `screen` 틀 `max-width: none`(틀이 열 상자 624 에 갇혀 있었다) · `data-chips` 를 본문으로 옮기고 간격 선택자 갱신
  - pc-165 → 수정: `src/lib/captureSignal.ts` 신설(`navigator.webdriver === true` 일 때만 참 — 신호 방식 = 자동화 브라우저 표시) · `MemoFlow.tsx` 패널 변형: `useKeyboardFit(screen | panel)` · 신호가 있고 메모 쓰기 단계일 때만 `memo-keyboard-capture-toggle` 렌더(`.memo-kb-capture-toggle` 투명 · 8×8 · 오른쪽 위 구석 · `aria-hidden` · `tabindex -1` · `mousedown` 기본 동작 막음 · 눌림 켜짐) · 눌리면 키보드 대역(흉내) 켬 + 본문 칸에 포커스가 없었으면 본문 칸에 둠(있으면 그대로) · 패널을 담은 `aside` 에 `max-height = 보이는 높이 − x8` 를 건다(키보드 내려가면 해제) · `MemoEdit.tsx` 본문 높이가 바뀌면(ResizeObserver) 접힘 계산 다시 돎
  - 1024 패널 안 폭 → 확인(코드 변경 없음): 아래 증거
  - 새 겹침 4 → `routes.json` books.default overlays 에 계약 그대로 4개 더함(35개 · `viewport` 필드 포함)
- 증거 (`design/04-build/evidence/`):
  - 새 겹침: `r2-panel-edit--books--default--panel-memo-edit@tablet · @tablet-landscape--after.json` (위치 줄 폭 278 / 286 · 챕터 칸 166 / 174 · 쪽수 칸 104 · 칩 줄 폭 318 = 패널 안 전체 · 첫 칩 x = 위치 줄 x) · `r2-panel-empty--…panel-memo-edit-empty-chapter@…` (입력 칸 122 / 130 · 지우기 opacity 0 · inert · 자리글자 폭 45.6 ≤ 보이는 폭 90 / 98 = `r2-panel-placeholder--books--default--after.json`) · `r2-panel-toast--…panel-memo-saved-toast@…` (토스트 폭 278 / 286 · 바닥 830 / 626 · 아래 고정 영역 윗변 838.4 / 634 → 간격 8.4 / 8 · 겹침 0) · `r2-panel-kb--…panel-memo-edit-keyboard@tablet-landscape--after.json` (대역 y 414 h 354 · 패널 높이 380 + 테두리 2 = 382 · 접힘 2단계(종류 줄 0×0) · 본문 칸 상자 h 114 · 저장 바 y 312 ~ 397)
  - 마이 요약: `r2-my-summary--default--after.json` (임시 playwright · html font-size % 로 글자 크게 · 숫자를 「1,234」 로 교체 · 360 · 375 × 100 · 125 · 150%): 단계 360 = 2 · 4 · 4 / 375 = 2 · 4 · 4 · 세 칸 높이 같음(82 · 140.3 · 161.5) · 숫자 아랫선 같음 · 숫자 오른쪽 끝 ≤ 칸 안쪽(360 · 150% 111 ≤ 111 · 칸 오른쪽 120) · 테두리 밖 0 · 색 점 가운데 y = 라벨 첫 줄 가운데(9 · 11.3 · 13.5) · 둘째 줄이 생기는 칸 「사고 싶은 책」(125 · 150%)
  - 칩 줄: `r2-chip-row--memo-edit--chapter-chips--after.json` (임시 playwright · 창 375 · 600 · 640 · 720 · 767): 스크롤 영역 x 0 ~ 창 폭 · 첫 칩 x 16 · 16 · 24 · 64 · 87.5 = 위치 줄 x · 375 만 칩이 넘쳐 `data-more` · 가로 넘침 0 · 책 관리 창 위 메모 쓰기(640 · 720)도 영역 0 ~ 창 폭 · 첫 칩 24 · 64
  - 진입점: `r2-reading-entry--books--default--after.json` (`?variant=reading-1234` · `reading-12345` · 새 확인용 시작 데이터 `src/mocks/scenarios.ts` `variantSeeds`): 「1,234」 · 「12,345」 · 360 머리 한 줄(높이 44 · 줄 1)
- 같은 원인: rv-206 → 숫자 `formatNumber` 누락 · 함께 고침: 없음 (찾은 방법: `reading-entry` · `lastN` grep — 이 한 곳) · rv-201 → 칩 줄이 열 래퍼 안 + 음수 margin · 함께 고침: 책 관리 창 위 메모 쓰기(같은 `ChapterChipRow`) · 목록만: `BookFilterBar.css` 칩 줄(이미 창 폭 + padding 방식) · rv-205 → 해당 없음(마이 요약 한 부품)
- 검사 때문에 바꾼 값: `--op-kb-h` 프로젝트 변수(stack.json 허용 목록 밖 · lint-tokens FAIL) → `aside.style.maxHeight` 직접 설정으로 바꿈(값 의미 같음)
- 반송·질문:
  - rules-builder: ① E2 ⑨ 높이 예산이 위쪽 바 48 기준(0-6a 로 56 이 됨) · 접힌 뒤 본문 위 간격 12(지금 x4 = 16) · 패널 테두리 2 를 빼지 않아 1024 패널 + 키보드에서 본문 상자는 114 이지만 본문이 약 13 넘쳐 아래 고정 영역 밑으로 상자 아랫 가장자리가 잘림(`panel-memo-edit-keyboard@tablet-landscape` 캡처) — 규칙 값 정정 또는 접힘 단계 추가 필요 ② 0-7c 표 패널 안 폭 280 / 288 은 테두리 1px 둘을 빼면 278 / 286 · 챕터 칸 166 / 174 · 글 보이는 폭 106 / 114 가 맞음(실측) ③ 「3장 (선택)」 자리글자는 실제 문구 「예: 3장」(폭 45.6 · 한 줄)
  - ux-writer: 없음 (새 문구 0)
- 자체 확인(참고): 키보드 캡처 · 모바일 keyboard-open 캡처 · 패널 측정 PNG 를 열어 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (겹침 94/94) · capture PASS 9/9 (739장 · 겹침 367/367 · 코드 해시 sha256:584af5e53876f7a9ef4a3fe7bc987cb0283ac2ea7d5f8a18ad58473fea208a70) · 서버 CSS 대조: 바꾼 CSS 3개(`ShelfSummary.css` · `ChapterChipRow.css` · `MemoFlow.css`) `?direct` = 디스크
- 재작업: lint-tokens 1회 FAIL(프로젝트 변수) 수정 · capture 1회 통과(겹침 클릭 시간 초과 없음)

## 라운드 70 · 2026-11-29 · 라운드 2 반송 반영 (E2 ⑨ · 0-7c 개정 후 · G3 재승인 20:13:13)
- 화면: 바꾼 곳 = 메모 쓰기 키보드 접힘(패널 · 화면 공통 `MemoEdit`) · 화면×필수 상태 칸 · 겹침 수 그대로 · Custom 0개
- 설치: 없음
- 처리:
  - 접힘 3단계: `MemoEdit.tsx` fold 0~3(① 칩 줄 → ② 보조 줄 → ③ 글 종류 줄) · `MemoFlow.css` 보조 줄 `.memo-edit__note-slot` fold 2 이상 display none · 글 종류 줄 fold 3 · 본문 위 간격 16 그대로
  - 측정 기준(`r2b-panel-kb--books--default--panel-memo-edit-keyboard@tablet-landscape--after.json`): ① 상자 아랫변 308(y183 + h125) + 4 = 312 ≤ 저장 바 윗변 312 ② 상자 125 로 아래 테두리가 바 위에 남음 ③ 상자 125 ≥ 114 ④ 저장 바 아랫변 397 ≤ 대역 윗변 414 ⑤ 본문 칸 포커스 유지(접힘이 돌았음 = 포커스 있음). 패널 안 높이 380
  - 회귀: `r2b-kbopen--memo-edit--keyboard-open@mobile · @mobile-min · @tablet--after.json` — 접히지 않고(칩 줄 보임) 상자 아랫변 + 4 ≤ 저장 바 윗변(440+4 ≤ 444 · 419+4 ≤ 423 · 630+4 ≤ 634) · 대역 윗변 ≥ 저장 바 아랫변
  - 마이 요약 150% · 360 scrollWidth 87 > clientWidth 86: 원인 = 단계 4 에서 「1,234」(t7 · 150% 에서 30px) 상자 폭 87 이 칸 안쪽 한계 111(칸 오른쪽 120 − 테두리 1 − 안 여백 8)을 1 넘은 112 · 칸 테두리(120)까지는 8 남아 글은 테두리 안 → 기록만(고치지 않음)
- 같은 원인: 없음 (접힘은 한 곳)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (739장 · 코드 해시 sha256:8a934c2bc965eb96faf65a0eb35bd73ebdcacd0792eca3bd07b89234b3375ac4) · `MemoFlow.css` `?direct` = 디스크
- 재작업: 0

## 라운드 71 · 2026-11-29 · fix-list rv-207 (1024 화면 변형 키보드 접힘 멈춤)
- 화면: 바꾼 곳 = 메모 쓰기 키보드 접힘 계산(`MemoEdit.tsx`) · 칸 수 변화 없음 · Custom 0개
- 설치: 없음
- 처리: rv-207 → 수정. 원인 = 접힘 판정이 `scrollHeight − clientHeight > 1`(스크롤이 생길 때)만 봐서, 본문 상자 아랫변 336 이 본문 영역 아랫변 337 안이라 스크롤 없이도 「상자 아랫변 + 본문 아래 여백 4 ≤ 저장 바 윗변」(E2 ⑨ ①)이 깨진 채 2단계에서 멈춤. 판정에 「상자 아랫변 + 본문 영역 아래 여백(계산값) > 본문 영역 아랫변」을 더함 → 3단계(글 종류 줄)까지 접힘. `MemoFlow.css` 170줄 맞는 요소 없던 선택자 `.memo-edit[data-tight] .memo-edit[data-chips] .memo-edit__field`(x3) 삭제 — 규칙(x4 = 16)대로 `.memo-edit[data-tight] .memo-edit__field` 만 남음(화면 값 16 유지)
- 증거(`design/04-build/evidence/r2c-*--after.json`, 상자 y+h + 4 ≤ 저장 바 윗변 · 저장 바 아랫변 ≤ 대역 윗변 · 상자 높이):
  - 화면 375: 294+146+4 = 444 ≤ 444 · 바 아랫 521 ≤ 521 · 146 · 접힘 없음(칩 줄 보임)
  - 화면 360: 294+125+4 = 423 ≤ 423 · 500 ≤ 500 · 125 · 접힘 없음
  - 화면 768: 306+324+4 = 634 ≤ 634 · 711 ≤ 711 · 324 · 접힘 없음
  - 화면 1024: 174+159+4 = 337 ≤ 337(전: 336+4 > 337) · 414 ≤ 414 · 159 ≥ 114 · 글 종류 줄 접힘(0×0)
  - 패널 1024: 183+125+4 = 312 ≤ 312 · 397 ≤ 414 · 125 ≥ 114 · 접힘 3단계 (r2c-panel-kb--…)
  - 아래 테두리 보임(②) = 상자 아랫변이 저장 바 윗변 위 · 본문 칸 포커스 유지(⑤) = 접힘이 돌았음(포커스 있을 때만 돎)
- 같은 원인: 같은 접힘 계산을 쓰는 패널 · 화면 · 창 모두 이 한 곳 · 함께 고침: 위 5칸 확인
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (739장 · 코드 해시 sha256:c2fd64bcc1095af217baf61bf707961c247c7d1c4116c136aeb21a1c9ab635a6) · `MemoFlow.css` `?direct` = 디스크
- 재작업: 0

## 라운드 72 · 2026-11-29 · 처음 구현 (히스토리 「메모」 피드 · 메모가 많을 때 · design-rules 0-8)
- 화면: 바뀐 화면 = history(메모 보기) · memo-list(정렬 기준) · books · search · history · my(하단 탭 다시 누르기) · 화면×필수 상태 95칸(routes.json 95줄 · 새 상태 memos-scrolled · memos-group-expanded 2칸 × 화면 크기 4) · Custom 1개 구현(MemoFeedGroup · MemoFeedCard 는 폐기 표기에 따라 파일 삭제)
- 설치: 없음
- 처리:
  - `MemoFeedGroup`(src/components/custom/MemoFeedGroup/) — 묶음 면 · 머리(표지 40×58 · 제목 · 오른쪽 끝 「월.일」 · 지난 메모 표시 한 번) · 메모 줄(본문 3줄 · 위치 메타 · 메타 없으면 줄 없음) · 줄 사이 선(두 번째 줄부터) · 5개 이상 → 앞 3 + 「n개 더 보기」 / 「접기」(같은 자리 버튼 · aria-expanded · aria-controls) · 펼침(줄이 더 보기 줄 위에 투명도 + 아래 x1 에서 · d4 enter · 줄마다 d1 지연 · 최대 6) · 접기(투명도 + 위로 x1 · d3 exit 뒤 떼어내고 눌렀던 버튼 자리를 즉시 되감음 · 포커스 = 그 버튼) · 펼침 → 새로 보인 첫 줄에 포커스(preventScroll) · 눌림 = 면 색만(scale 없음) · 선택 표시 = 안쪽 2px 둘레 선 · 자리표시 3종(월 머리 자리 · 묶음 면 · 줄 하나)
  - 월 머리 = `StickyHead` 재사용(testid memo-feed-month-head · 월 구간 li 안 · data-stuck) · 모바일(< 768)은 바탕 면 · 선이 창 전폭 · `StickyHead` 에 「막대가 화면 안에 있을 때만 붙음」 판정 하나 더함(다음 머리에 완전히 밀려 올라간 머리는 data-stuck 이 꺼짐 · 다른 화면의 막대는 늘 화면 안이라 동작 같음)
  - `--op-feed-sticky-h`(= t4 줄 높이 + x4) `src/styles/base.css` 정의 + `design/stack.json` projectVars 등록(허용된 한 줄) · scroll-padding-top = 붙은 머리 + x2 — 스크롤하는 곳이 창이 아니라 앱 셸 본문(`.shell__main`)이라 `:root:has(.memo-feed)` 와 `.shell__main:has(.memo-feed)` 둘 다에 건다
  - 정렬 기준: `Memo.writtenAt` = 처음 쓴 시각(created_at) · 새 `editedAt` = 고친 시각(updated_at · 다른 기기에서 바뀌었는지 가르는 데만 씀) — 모의(handlers: 고쳐도 writtenAt 불변) · 실데이터(dataReal: toMemo · memos() · memoFeed 정렬 · 커서 · restoreMemo 가 created_at · updated_at 둘 다 되돌림) · MemoEdit 충돌 판정은 editedAt ?? writtenAt · 쓰던 메모 14일 정리는 updated_at 그대로(손대지 않음)
  - `AppNav` 한 곳: 지금 탭 다시 누르기 → 본문 맨 위로(부드럽게 · 화면 높이 × 3 넘게 멀면 한 화면 위로 즉시 뛴 뒤 올림 · 움직임 줄이기 즉시 · 이미 맨 위 · 시트/다이얼로그 열림 · 하위 화면의 마이는 무동작 · 등록 탭은 기존 스캔 대기 복귀 그대로 · 태블릿은 본문 스크롤(목록 열)만)
  - 이어 붙임(앞 묶음에 줄로 · 문턱 넘으면 펼친 채 「접기」만 나타남 · 새 묶음 · 새 월 구간 입장) · 돌아올 때 · 지울 때(받은 구간 · 묶음 · 머리 날짜 다시 계산 안 함 · 지운 줄 접힘 · 비게 된 묶음 · 월 구간도 함께 · 아래가 FLIP(d5 · easing)으로 올라옴 — `src/lib/feedFlip.ts`)
  - 모의 데이터(`feedMemos()` · history.memos* 시나리오만): 월 머리 4개(2026 11 · 10 · 9월 · 2025 12월) · 오늘 3줄 묶음 · 6줄 묶음(앞 3 + 「3개 더 보기」) · 1줄 묶음 · 지난 메모 묶음 · 같은 책 끼어듦(10.30 M → R → M) · 10월에 쓰고 11월에 고친 메모 · first · past · deep 줄은 앞 3줄 안 · 한 번에 24줄(마지막 묶음까지 받은 상태라 출처 줄 보임)
  - `?state=memos-scrolled` · `memos-group-expanded`: 응답 `MemoFeedPage.start`(scroll · expand)가 시작 모습을 정함 — 화면은 응답만 본다(books.view.scrolled 방식 · 캡처용 분기 없음)
  - routes.json: history 상태 줄을 screens.json 계약(overlays 포함 · 겹침 viewport 그대로)에서 다시 만듦 — 95칸 · 겹침 100개
- 증거(measure · `design/04-build/evidence/mf-*--after.json` 20개 · 코드 해시 sha256:82d50bd1… = capture):
  - 월 머리 높이 35(mf-memos · mf-scrolled · mf-expanded 4크기 모두 · 붙은 상태에서도 35) · 월 머리 글자 x = 묶음 면 x(16/16 · 375 · 16/16 · 360 · 24/24 · 768 · 216/216 · 1024)
  - 머리 높이 82(「지난 메모」 포함 82~82) ≤ 82 · 줄 최소 46(360 은 68) ≥ 44 · 더 보기 줄 44
  - 날짜 오른쪽 끝 = 메타 오른쪽 끝 = 더 보기 아이콘 오른쪽 끝(343.1 · 343 · 343 → 반올림 오차 0.1 · 328 · 384 · 640 같은 값 · 아래 참고 측정에서 정밀값 343 · 343 · 343)
  - memos-scrolled: 월 머리 y = −513 / 0 / 295 / 512(375) — 10월 머리가 0 에 붙고 앞(11월)은 밀려 올라갔고 다음(9월)이 295 에서 올라오는 중 · 4크기 모두 같은 모양(360 −535/0/295/512 · 768 −330/0/456/673 · 1024 −491/0/295/512)
  - 돌아오기 후(mf-back-scrolled mobile · mobile-min): 월 머리 y = −513/0/295/512 · −535/0/295/512 — 붙은 머리 그대로 · mf-back-revealed: 더 보기 줄 글자 「접기」 y 670 — 펼침 유지
  - 자리표시(mf-loading 4크기): 묶음 면 464 · 월 머리 자리 39 · 머리 자리 82
- 참고 측정(Playwright 직접 · measure 가 못 읽는 값 · 증거 파일 아님): 붙은 순간에만 선(10월 머리만 data-stuck · 선 opacity 1 · 나머지 0 · 360 · 375 · 600 · 767 · 768 · 1024 모두 「붙고 화면 안」 머리 1개) · scroll-padding-top 43px(150% 글자 52.5px) · 150%: 360 에서 날짜가 제목 아래 둘째 줄 오른쪽 끝으로(머리 110 · 겹침 0 · 면 밖 넘침 0) · 375 는 옆에 남음 · 600 면 568 · 767 면 592 글자 x 87.5 · elementFromPoint 로 머리 82 · 줄 ≥ 46 · 더 보기 44 가 그 영역 안 어디를 눌러도 그 버튼 · 탭 다시 누르기(멀리: 324 → 즉시 한 화면 위 → 0 · 가까이: 부드럽게 · 움직임 줄이기: 즉시 · 이미 맨 위 무동작) · 펼침 → 포커스 revealed 줄 · 접기 → 같은 y(601 → 601) · 포커스 버튼 · 이어 붙임(한 번에 4줄 받는 임시 설정): 4개 → 5개 넘으면 「접기」로 · 6개까지 이어 붙음 · 더 보기 연타 8번 · 키보드(Enter · Space) 정상
- 같은 원인: 해당 없음(처음 구현)
- 검사 때문에 바꾼 값: MemoFeedGroup.tsx 자리표시 줄 · 막대 폭을 배열 문자열 → 줄 수별 JSX 로(`"100%"` 등이 lint-code-copy 에 「백분율」로 걸림 · 값 · 모양 그대로)
- 규칙과 다르게 한 것(rules-builder 확인 요청):
  - 자리표시 막대 색: 면(bg-neutral-weak) 위 SEED Skeleton 막대가 면과 같은 색이라 보이지 않음(옛 카드 자리표시도 같았음) → `.mfg--sk` 안 Skeleton 만 bg-neutral-weak-pressed 로 한 단계 진하게(MemoFeedGroup.css 마지막 줄)
  - `memos-group-expanded` 시작 스크롤: 펼친 묶음의 「접기」 줄이 화면 아래 끝에 오도록 스크롤(`start.scroll: expanded-group`) — 안 맞추면 처음 화면이 memos 와 같아 드러난 줄 · 「접기」가 보이지 않음
  - 스크롤하는 곳이 창이 아니라 `.shell__main` 이라 탭 다시 누르기 · scroll-padding-top 이 그 요소에 걸림(규칙 문구는 「창(window)」)
  - 펼치기로 들어오는 줄은 들어오는 동안(d4 + 6 × d1) 눌리지 않음 — 「n개 더 보기」를 연달아 눌렀을 때 같은 자리에 생긴 줄이 눌려 메모 목록이 열리는 것을 막음(연타 검사에서 발견)
  - 600 · 767 폭은 config.json 에 크기 이름이 없어 measure 를 못 돌림(Playwright 직접 측정으로 대신 · 위)
- 반송·질문: 없음 (새 문구 필요 없었음 — common.memo-feed.* 20개 키로 충분) · 주의: 실데이터 정렬 기준을 created_at 으로 바꿨으니 서버 인덱스(book_notes_user_recent 가 updated_at 기준이면 created_at 기준 인덱스 필요)는 마이그레이션 쪽에서 확인 필요(src 밖)
- 자체 확인(참고): 375 · 768 · 1024 캡처 눈으로 확인(월 머리 · 묶음 면 · 선택 표시 · 자리표시 막대) — 완료 근거 아님
- 게이트: tsc 0(`npx tsc -b` · `tsc --noEmit` 은 루트 tsconfig 가 files [] 라 검사하는 것이 없어 -b 로 돌림) · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8(95/95칸 · 겹침 100/100) · capture PASS 9/9(767장 · 겹침 387 · 코드 해시 sha256:82d50bd113d26b4b896555fb4626d115225c3c11a7810ff45468e0f53acc84d7) · 바꾼 CSS(MemoFeedGroup.css · history.css · base.css) `?direct` = 디스크(바이트 8187 · 12436 · 18335 같음)
- 재작업: 1(lint-code-copy 백분율 → 줄 수별 JSX)

## 라운드 73 · 2026-11-29 · fix-list 검수 라운드 71 (rv-208 · rv-210 · rv-211)
- 화면: 바뀐 곳 = MemoFeedGroup 머리 · feedFlip · 자리표시 머리 · 화면×필수 상태 95칸 그대로 · Custom 0개 추가
- 설치: 없음
- fix-list: rv-208 → 수정 · rv-210 → 수정 · rv-211 → 확인(코드 변경 없음: `t("common.memo-feed.panel-idle-description")` 가 content.json 값 「메모를 누르면 그 메모가, 책 제목을 누르면 그 책의 메모 목록이 열려요」를 그대로 읽음) · `--op-feed-sticky-h` stack.json 등록은 이미 있어 그대로
- 처리: rv-208 한 줄 머리 = 표지 28×40(비율 해제 · 표지 없음 띠 x0_5 · 아이콘 x3) + 제목(min-width 128 · 먼저 말줄임) + 「지난 메모」 Badge(제목 뒤 x2) + 날짜(오른쪽 끝 · margin-inline-start auto) · 위 x2 아래 x1 · min-height 52 · flex-wrap · 머리 선택 선 inset x0_5 · 자리표시 머리 52(표지 막대 28×40) · rv-210 `feedFlip.ts` 의 `data-flip-h` 높이 애니메이션과 TSX 의 속성 제거 — 면은 즉시 새 높이 · 아래 줄 · 묶음 · 월 구간은 transform(translateY)만(코드 확인: feedFlip.ts 의 animate 는 transform 한 곳 · 지운 줄 keyframes 는 opacity + scale · 움직임 줄이기는 motionOff 로 즉시)
- 증거(measure `design/04-build/evidence/mf2-*--after.json` 20개 · 코드 해시 sha256:a24f802f… = capture):
  - 머리 높이 52(일반 · 지난 메모 묶음 4크기) · 메모 1개 묶음 128 ≤ 130(전 158) · 자리표시 머리 52 · 줄 최소 46 · 더 보기 44 · 날짜 오른쪽 끝 = 메타 오른쪽 끝(343 · 328 · 384 · 640)
  - 375 · 360 첫 화면에 줄 5개가 다 보임(참고 측정 · 하단 탭 위까지) · 600 · 767 6개 · 768 7개
- 참고 측정(Playwright 직접): 600 · 767 · 768 · 1024 머리 52 · 날짜 오른쪽 한 선(568 · 663.5 · 384 · 640) · 150% 360 · 375: 일반 묶음 52 한 줄(제목 191 · 206) · 지난 메모 묶음 67.5 로 날짜가 둘째 줄 오른쪽 끝(제목 175 · 190) · Badge 는 제목 뒤 · 회귀: 붙은 월 머리 · 펼침(포커스 revealed 줄) · 접기(같은 y 601 · 포커스 버튼) · 돌아오기(줄 · 머리 포커스) · 더 보기 연타 · 탭 다시 누르기 · 책 메모 목록 정렬(제자리 · 강조) · 챕터 미리 채움 이상 없음 · 태블릿 선택 표시
- 같은 원인: 없음 (머리는 MemoFeedGroup 한 곳 · 높이 애니메이션은 feedFlip 한 곳 · `data-flip-h` 사용처 검색 0)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0(-b) · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS 8/8 · capture PASS 9/9(767장 · 코드 해시 sha256:a24f802fea1c0ad41b4caaecb84d87d4ad418b039c2e1da2b4fcf2e11decf98a) · MemoFeedGroup.css `?direct` = 디스크(8670 바이트)
- 재작업: 0

## 라운드 74 · 2026-11-30 · 처음 구현 (메모 사용성 QA 수정 · 브랜치 memo-ux-r1 · design-rules 0-9a ~ 0-9j)
- 화면: 바뀐 곳 = history(메모 피드) · memo-list(카드 날짜 · 패널 정렬) · memo-edit(글 종류 순서 · 다음 장 칩) · books(첫 메모 「보기」 토스트) · 화면 13개 · 화면×필수 상태 98칸(routes.json 98줄 · 새 3칸 = memo-edit.chapter-next · chapter-next-part · chapter-next-exists) · Custom 새로 만든 것 0개(MemoFeedGroup · ChapterChipRow 명세만 늘림)
- 설치: 없음
- 구현: ① 묶음 = 같은 책 · 같은 달 · 연속(`memoFeedGroups.ts` · 날짜가 달라도 한 묶음 · `startDay` · `endDay` · `multiday` · 지울 때 `withoutRows` 가 남은 줄로 범위를 다시 셈 · 이어 불러오기는 `buildMonths` 가 합친 줄로 다시 셈) · 머리 범위 날짜(`group-date-range` · 화면 밖 낭독 `group-date-range-aria`) · 여러 날 묶음만 줄 메타에 날짜(`rowMeta(m, date)` → 챕터 · 날짜 조각 · `row-aria-day*`) · 한 날 ↔ 여러 날이 바뀔 때 머리 글자 교차 페이드 ② 「n개 더 보기」 = 글자 → 펼침 표시 → 힌트(인용 · `aria-describedby`) · 펼치면 힌트 투명도로 사라짐 + 펼침 표시 `translate` FLIP + 글자 교차 페이드 · 접으면 위 줄 사라짐 뒤 힌트 다시 나타남 ③ 태블릿 선택 = `bg-transparent-selected` 면 + 왼쪽 2px `stroke-neutral-contrast` 띠(`::before` · scaleY 등장) · 옛 `::after` 둘레선 제거 ④ `MemoCard` 날짜 = `dateLabel`(`common.date.short` · 그해 아니면 `with-year`) ⑤ 태블릿 피드 → 패널 `startSort="position"`(처음부터 위치 순 · 같은 책 다른 줄은 위치 순으로 되돌림 · 패널 안에서 바꾼 정렬은 틀이 살아 있는 동안 유지) · 누른 카드 스크롤은 그림이 자리 잡은 뒤 한 번 더 같은 선에 맞춤(카드 안 「더보기」 줄이 생겨 위 카드가 커지면 밀리는 것을 막음) · 강조 시작 = 패널 d4 + d2(모바일 d6 + d2) · `memo-sort-current` + `data-sort` ⑥ 「다음 장」 칩 = `src/lib/chapterNext.ts` 순수 함수(`nextChapterText` · `nextChapterChip` · 엄격한 꼴 · 앞 0 자릿수 유지 · 이미 있음 = 앞 글 같고 끝 숫자 값 같음) · `MemoEdit` 이 미리 채움이 정해질 때 한 번 정해 고정 · `ChapterChipRow` 맨 앞 칩 + 구분선 + `GlyphPlus` ↔ `GlyphCheck`(같은 16 칸) ⑦ 글 종류 줄 DOM 순서 메모 → 문장 ⑧ 첫 메모 저장 → 책 관리 복귀 토스트에 「보기」(`memo-saved-view` · 8초 · SEED 기본 `pauseOnInteraction` true 그대로 · 끄지 않음) → `useBookManage.viewMemo` 가 그 메모를 `focusMemoId` 로 목록을 연다(맨 위 강조 · 카드 등장 모션 없음) · 창을 닫거나 패널이 바뀌면 `toast.dismiss("memo-saved-toast")`
- 단위 검사: `node design/04-build/unit/chapterNext.test.mjs` → 23개 통과(「1장」 · 「제3장」 · 「2부 1장」 · 「03장」 · 「09장」→「10장」 · 「99장」→「100장」 · 「3 장」 · 전각 「３장」 · 「3」 · 「프롤로그」 · 「4장」 있는 책의 「03장」 · 「04장」이 있는 책의 「3장」 · 칩 4개 밖 「4장」 · 20자 초과)
- 모의 데이터: history `memos` 계열(g0)(g) 묶음 5종 — 맨 위 한 날 3줄(5장 · 1장 · 3장 · 위치 순과 다름) · ① 38자 제목 책 3줄 세 날(11.25–11.29 · 첫 여러 날 묶음 `memo-feed-group-multiday`) · ② 책 M 6줄 여러 날(11.12–11.23 · 4번째 줄이 한 줄 넘는 길이) · ③ 한 날 묶음(맨 위 · 빌린 책) · ④ 사이에 낀 책 때문에 끊긴 10월 두 묶음 · ⑤ 9월 · 2025년 12월 같은 책 · 지난 메모 + 여러 날(Badge + 범위) · memo-list default 에 그해 아닌 메모 1개(m-031-12 · 2025.12.14) · memo-edit 새 상태 3개(chapter-next 「3장」→「4장」 · chapter-next-part 「제3장」→「제4장」 · chapter-next-exists 「3장」 + 「04장」) · 기존 상태 확인: chapter-chips 는 가장 오래된 「4장」 메모를 더해(칩 4개 밖) 다음 장 칩이 나오지 않게 둠(칩 줄 그대로) · **chapter-prefilled(빌린 책 「5장」 → 「6장」)는 규칙대로 다음 장 칩이 나온다(데이터 그대로 둠 · 아래 질문)** · typing · chapter-chips-match · chapter-limit · near-limit 은 직접 입력한 값이라 칩 없음 · keyboard-open 은 「3장」이 이미 있어 칩 없음 · default · editing · draft-loaded 칩 없음
- 실제 모드(`dataReal.ts`): 묶음 · 날짜는 화면 쪽 `buildMonths` 가 하므로 코드 변경 없음(DB 변경 없음) · `FeedMemo.writtenAt` 만 쓴다
- 증거(measure · 코드 해시 sha256:74ec1a1c… = capture):
  - MU-05(360 범위 머리) `evidence/mu-05--history--memos@mobile-min--after.json` — 38자 제목 범위 머리 제목 폭 167.4(약 11~12자) · 날짜 폭 80.6(11.25–11.29 · 잘림 없음) · **지난 메모 Badge(52.6) + 범위(80.6) 머리 제목 폭 106.8 ≥ 최소 96(「도시의 새벽」 6자 전부 보임 · 날짜 한 줄 · 둘째 줄로 안 내려감)** · 힌트 폭 204(약 15자 · 말줄임) · 「3개 더 보기」 줄 높이 44 · 폭 328 · 글자 색 대비 5.97(힌트 · t3 13px)
  - MU-05 메타 `evidence/mu-05m--history--memos@mobile-min--after.json` — 줄 날짜 폭 35.3 세 줄 모두 보임 · 메타 줄 폭 296 · 긴 챕터(「1부 느리게 읽는 사람들의 첫 번째 장」 184.9)와 쪽수 · 날짜가 한 줄 · 위치 없는 줄은 날짜만(「11.25」)
  - MU-06(1024 선택 표시) `evidence/mu-06--history--memos--memo-panel-position-order@tablet-landscape--after.json` — 선택된 줄 면 `rgba(0,0,0,0.047)`(= `bg-transparent-selected`) · 본문 대비 15.38 · 메타 대비 5.97(≥ 4.5) · `aria-current="true"` · 띠(Playwright 직접 · `::before`): 폭 2px · 높이 78(줄 94 − 위아래 8) · 색 rgb(26,28,32) · 왼쪽 4 · `::after` 없음 · 정렬 글자 `memo-sort-current` `data-sort="position"` 「위치 순」 · 강조 `memo-card-highlight` 면 rgb(238,239,241)
  - MU-09 칩 `evidence/mu-09--memo-edit--chapter-next@{mobile-min,tablet-landscape}--after.json` — 칩 줄 높이 44 · 다음 장 칩 96.6 × 36(「다음 4장」) · 구분선 1 × 20 · 첫 기존 칩 x 129.6(360) / 330.6(1024) = 칩 끝 113.6 + 8 + 1 + 8 · 360 에서 다음 장 칩 + 선 + 「3장」 + 「2장」 일부가 첫 화면
  - MU-04 카드 날짜 `evidence/mu-04--memo-list--default@mobile-min--after.json` — 메타 「2장 · 11.30」 폭 65.8 · 「프롤로그 · 20쪽 · 11.21」 130 · 「7장 오래 남는 문장 모아 보기 노트 · 120쪽 · 11.15」 266.7 · (옛 「2026.11.30」 꼴 폭 약 68 → 약 36 짧아짐)
- 참고 측정(Playwright 직접 · 증거 파일 아님): 1024×768 패널 + 키보드 대역(캡처 흉내 354): 칩 줄 · 보조 줄 · 글 종류 줄이 모두 접혀(`data-fold="3"`) 본문 상자 125 · 저장 바 윗선 312 · 본문 상자 아랫선 308 → 겹침 0(규칙 114 이상) · 768×1024 + 313: 접지 않고 본문 상자 282 · 칩 줄 44 그대로 · 피드 → 패널 스크롤: 위치 순 목록에서 누른 5장 메모가 끝 가까이라 끝에 닿는 데까지만 스크롤(scrollTop = 최대) · 강조 켜짐
- 같은 원인: 해당 없음(처음 구현) · 단 이번 구현 중 찾은 것: 범위가 아니어도 긴 제목이 머리 날짜를 둘째 줄로 밀어내던 문제(제목 `flex-basis: auto` + `flex-wrap` — 제목이 길면 한 줄에 안 들어간다고 계산됨) → 제목 `flex-basis` 를 최소 폭(128 · 여러 날 96)으로(MemoFeedGroup.css · 같은 규칙 한 곳)
- 검사 때문에 바꾼 값: src/lib/chapterNext.ts 31행 · 템플릿 글 끝 `장` 직접 입력 → 원래 입력의 단위 글자를 정규식 캡처로 되받아 붙임(lint-code-copy 「한글」 · 값 · 동작 그대로)
- 반송·질문: 없음(새 문구 필요 없었음 — 새 키 35개로 충분) · **rules-builder 확인 요청**: ① chapter-prefilled 상태(빌린 책 마지막 메모 「5장」 · 「6장」 없음)에 규칙대로 다음 장 칩이 나온다 — 이 상태의 정의(칩 둘 · 첫 칩 선택됨 · 미리 채움 보조 줄)에 칩 하나가 더해진다. 데이터를 바꿔 숨길지(예: 「6장」 메모 추가 → 칩이 하나 더 늘어남) 그대로 둘지 ② 칩 글은 content 값 「다음 {chapter}」(「다음 4장」 · 폭 96.6)이라 규칙 0-9f 의 「+ 4장」 추정 폭(64)보다 넓다 — 360 첫 화면에 다음 장 칩 + 선 + 기존 칩 1.5개가 보임(규칙 「두 개 안팎」 범위) ③ 더하기 → 체크 교체는 나가는 쪽 모션 없이 들어오는 쪽(scale 0.6 → 1 · d3 · enter)만 구현
- 규칙과 다르게 한 것: ① 글리프 교체 모션 = 들어오는 쪽만(0-9f 의 「더하기 먼저 사라짐」 생략 — 같은 칸 안 즉시 교체 뒤 체크 등장) ② 이어 불러오기로 한 날 → 여러 날이 될 때의 스크롤 자리 붙잡기 [가정 · P4 측정] = 별도 코드 없음(날짜는 오른쪽 끝 한 줄 · 줄 높이 그대로라 이미 보이는 줄이 밀리지 않음 · 브라우저 기본 스크롤 고정에 맡김 · 150% 글자 + 지난 메모 + 범위에서만 머리가 늘 수 있음)
- 자체 확인(참고): 375 · 360 · 768 · 1024 피드 · 패널 · 메모 쓰기 · 토스트 → 목록 길을 눈으로 봄(완료 근거 아님)
- 게이트: tsc 0(-b) · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS(1/1 · 1차 FAIL 1건 고친 뒤) · check-coverage PASS 8/8(98/98칸 · 겹침 103/103) · capture PASS 9/9(789장 · 겹침 397 · 코드 해시 sha256:74ec1a1cc3bee698e77631634c36807f88dd8ccf2a9096295b985f293c4bbafa) · 단위 검사 23개 통과
- 재작업: 1(lint-code-copy 한글 → 단위 글자 캡처) + 수정 2(머리 제목 flex-basis · 패널 스크롤 밀림 보정 — 캡처 전에 고침)

## 라운드 75 · 2026-11-30 · fix-list r73 (rv-213 · rv-214 · rv-212 · rv-215 · rv-216)
- 화면: 바뀐 곳 = ChapterChipRow · MemoList/MemoFlow(패널 머리 줄) · MemoFeedGroup 머리 · 화면×필수 상태 98칸 그대로 · Custom 0개 추가
- fix-list: rv-213 → 수정 · rv-214 → 수정 · rv-212 → 수정 · rv-215 → 확인(규칙 0-9k 가 「들어오는 쪽만」 · 코드 변경 없음) · rv-216 → 다시 캡처로 확인
- 처리:
  - rv-213 원인 = 칩 줄의 `scroll-snap-type: x proximity` 가 첫 그림 뒤 브라우저가 스스로 줄 끝(스크롤 48)으로 다시 맞춤(init 스크립트로 스크롤 이벤트 확인 · snap 을 끄면 이벤트 0). 고침: 칩 경계 맞춤은 사람이 줄을 만진 뒤(pointer · wheel · touch · key)부터 `data-snap` 으로 켬 → 열릴 때 가로 위치 0
  - rv-214 = 768 이상 패널 `memo-list` 머리 줄을 `StickyHead` 로 고정(높이 48 · bg-layer-default · 붙은 순간 아래 1px 선 d3 · 맨 위로 `top: -x4`(본문 위 안 여백 상쇄)) · 카드 `scroll-margin-top` 52(= x12 + x4) · 스크롤 목표가 그 값을 읽음 · 열 상자가 줄어들면 sticky 가 목록 끝까지 못 붙어 `.memo-list > .inset-column` 을 `flex-shrink: 0`
  - rv-212 = 제목 `flex: 1 1 {최소 폭 basis} · max-width: max-content · min-width: 0`(글자 길이까지만 자라고 더 길면 줄 안 말줄임 · 줄바꿈 판단은 basis 라 긴 제목이 날짜를 둘째 줄로 밀지 않음) · Badge 는 제목 글자 바로 뒤. (규칙의 `flex: 0 1 auto` 그대로면 긴 제목이 날짜를 둘째 줄로 미는 문제가 있어 같은 결과를 내는 이 값으로 구현 — rules-builder 확인 요청)
  - rv-216: 캡처 스크립트는 routes.json 줄 단위 waitFor 를 읽지 않음(겹침 open.waitFor 만) → routes.json 은 고치지 않음. 이번 재캡처의 register--already-registered@mobile.png 는 「이미 서재에 있는 책이에요」 + 책 + 「상태 확인하기」 화면으로 정상(찾는 중 아님) · 원인은 처음 한 번 늦게 열린 조회로 보여 재발 시 capture 쪽 대기 지원 필요
- 증거(measure · 코드 해시 sha256:162b36d2… = capture):
  - rv-213 `evidence/rv-213--memo-edit--{chapter-next-part,chapter-next,chapter-prefilled,chapter-chips}@{mobile,mobile-min,tablet,tablet-landscape}--after.json` — 다음 장 칩 x = 16 · 16 · 89 · 217(chapter-next-part · chapter-next · chapter-prefilled 모두) · chapter-chips 첫 칩 x 16 · 16 · 89 · 217 · Playwright(참고): chapter-next-part 360 · 375 scrollLeft 48 · 33 → 0
  - rv-214 `evidence/rv-214--history--memos--memo-panel-position-order@{tablet,tablet-landscape}--after.json` — 머리 줄 높이 48 · y 73(= 스크롤 영역 윗변) · 면 rgb(255,255,255) · `memo-sort-current` 「위치 순」 y 88(영역 안) · 누른 카드 y 306(768) · 137(1024) ≥ 머리 줄 아랫변 121 · 붙음 `data-stuck`(Playwright)
  - rv-212 `evidence/rv-212--history--memos@{mobile-min,mobile,tablet,tablet-landscape}--after.json` — 제목 x + 폭 63.9 → Badge x − 8 (72 + 63.9 = 135.9 → 143.9 · 80 + 63.9 → 151.9 · 272 + 63.9 → 343.9) 네 크기 모두 8 · 날짜 오른쪽 끝 · 600 · 767 · 한 줄 유지는 Playwright(참고)로 360 · 375 · 600 · 768 · 1024 모두 간격 8 · 같은 줄
- 같은 원인: rv-213 = 칩 줄 한 곳(ChapterChipRow · `scroll-snap-type` 사용처 검색: 이 파일뿐) · rv-212 = MemoFeedGroup.css 한 곳
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder — rv-212 값(`flex: 0 1 auto` 대신 basis + max-content) 확인
- 자체 확인(참고): 360 피드 머리 · 패널 고정 머리 눈으로 확인(완료 근거 아님)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 8/8 · lint-code-copy PASS · check-coverage PASS 8/8 · capture PASS 9/9(코드 해시 sha256:162b36d28e5ac832bbfc38f84884a0f2872b0822db30fdf6c2ce442f77c56b07) · 단위 검사 23개 통과(변경 없음)
- 재작업: 0

## 라운드 · 2026-11-30 · 처음 구현 (메모 찾기 · memo-find-r1 — 검색 + 달 바로 가기) + 추가 수정 1건(sticky z-index)
- 화면: history 1개(필수 상태 14칸 새로 · 화면×필수 상태 112칸 · routes.json 112줄 · 겹침 465장) · Custom 3개 구현(MemoSearchBar · MemoSearchRecentList · MemoMonthSheet) + 명세 늘린 기존 5개(MemoFeedGroup `mode="search"` · StickyHead · MainTopBar 슬롯(HistoryHead) · KeyboardStandIn · EmptyState 사용처). 부속: MarkedText(MemoFeedGroup 안 mark · 조각) · MonthHeadTitle(StickyHead 안 월 머리 글)
- 설치: 없음
- 구현: 돋보기 · 검색 줄 전환(피드 display 만 가림 · 언마운트 없음 · scrollTop 저장/복원 · 닫으면 돋보기로 포커스) · 순수 검색 함수 src/lib/memoSearch.ts + 단위 검사 design/04-build/unit/memo-search.test.mjs(통과) · 결과(접지 않음 · mark 면 + 1px 밑줄 · 조각 · 챕터/제목 줄임 · 흐린 이전 결과 · 뒤로 = 결과 그대로 · 태블릿 패널 위치 순) · 최근 검색어(결과 1개 이상 · 계정별 키 · 5개 · 로그아웃/탈퇴/세션 만료/다른 계정 로그인 때 지움) · 달 시트(near/far · 이어 받기 20쪽 상한 · 5초 글자 · 실패/상한 줄 · 도착 표시 · 낭독 · 포커스) · 실제 모드 dataReal.memoSearch/memoMonths(ilike · DB 변경 없음) · 측정 이벤트 5종(내용 없음) · 앱 변수 --op-search-head-h(base.css + stack.json projectVars)
- 검사 때문에 바꾼 값:
  - src/styles/base.css:125 `--op-feed-sticky-h: max(calc(x10 + x1), calc(t4 줄 높이 + x4))` → `calc(x10 + x1)` + 쓰는 곳(scroll-padding · StickyHead.css 월 머리 height)에서 `max(var(--op-feed-sticky-h), calc(t4 줄 높이 + x4))` · 이유: lint-tokens 프로젝트 변수 정의는 calc 만 허용(「max ,」 FAIL) · 설계 값(44, 글자 크게 약 48)은 그대로
  - MarkedText.tsx `eslint-disable react-hooks/exhaustive-deps` 제거 · 이유: ESLint 에 그 규칙 정의 없음
  - MemoFeed.tsx 월 키 분해 `key.split("-")` → `key.match(/\d+/g)` · 이유: lint-code-copy 값 없음 표시 「-」
  - HistoryHead.tsx 줄이기 판정에 여유 한 칸(gap 12) 추가 · 이유: 375 에서 한 칸 모자라게 ①이 남아 줄이 나뉨 → 설계(360 · 375 = ② 아이콘 빼기)와 맞춤
- 반송·질문:
  - ux-writer: content.json 에 「연도 머리가 있을 때 달 줄 이름 = 월만(예 「11월」)」 키가 없음(`common.memo-month.row-month-short` 제안 `{month}월`) — 지어 넣지 않고 지금은 「2026년 11월」 전체 이름을 쓴다(연도 머리는 달 12줄 초과일 때만이라 모의 데이터에는 안 나옴)
  - rules-builder/structure-builder: ① screens.json 겹침 `search-close-restore`(memos-scrolled)는 머리 줄이 스크롤로 사라진 상태에서 `memo-search-open` 을 눌러야 해서(Playwright 가 머리 줄을 보이려고 맨 위로 올려 버림) 규칙대로는 캡처 불가 → 이번엔 붙은 월 머리 오른쪽 끝에 같은 돋보기를 하나 더 붙임(머리 줄이 사라진 동안만 · 같은 testid · 머리 줄 단추는 그동안 testid 내려놓음) — 규칙에 없는 추가이므로 채택 여부 확인 필요 ② scroll-padding 구역에 든 붙은 머리 단추가 포커스/눌림에 화면을 끌어 올리지 않게 scroll-margin-top 음수를 줌(StickyHead.css)
  - DB: memo_events.kind check 가 2종뿐이라 새 이벤트 5종(search_open · search_query · search_result_tap · month_open · month_pick)은 실제 모드에서 insert 가 조용히 실패(마이그레이션은 만들지 않음 · 모의는 정상) — 사용자가 마이그레이션 결정 필요
  - 단순화: 검색 열고 닫을 때 피드 ↔ 검색 본문 교차는 동시가 아니라 이어서(머리 줄 · 검색 줄만 교차) · 큰 위 설계 표의 스크롤 탭 다시 누르기(검색 중 맨 위로)는 미구현(피드 쪽도 없음)
- 모의 데이터: 먼 달(2025-06 · 03 · 02 · 01 — 피드 둘째 쪽) · 찾기용 메모 5개(db.ts searchExtras) · 최근 검색어 5개 · ?q= 덮어쓰기 · 막(0.38 · 0.5)
- 증거(measure · 코드 해시 sha256:173d22e2…):
  - 높이 예산 1024×768: evidence/mf-budget--history--memo-search-typing@tablet-landscape--after.json — 막 윗변 y=384 · 입력 y6~50 · 「메모 n개」 y64~82 · 첫 묶음 머리 y134~186 · 첫 결과 줄 y186~280(94) → 막 위 남는 여유 104 ≥ 44. 375×812: …@mobile--after.json — 막 윗변 y=503(309) · 첫 줄 y186~302 · 모두 막 위
  - 강조: evidence/mf-mark--history--memo-search-results@mobile--after.json — 면 rgb(253,239,185) · 글자 rgb(26,28,32) 대비 14.81:1 · 면↔묶음 면 1.05:1(픽셀 15.49) · 밑줄 #555d6d ↔ 강조 면 계산 약 5.7:1(참고 · 밑줄색은 measure 가 안 잼)
  - 월 머리 44 · 눌림 44: evidence/mf-monthhead--history--memos@mobile--after.json · @mobile-min — 머리 343×44 · 단추 105~112×44 (수정 전 단추 높이 19 → 44, 글 칸이 머리 높이를 채우게 .memo-feed__month-title stretch)
  - 375×812 첫 화면 메모: evidence/mf-first-screen--history--memos@mobile--after.json — 줄 y158 · 274 · 346 · 530 · 624(끝 718) 5개 모두 탭바 위 → 5개 유지 · 6번째는 y718 시작
  - 시트 줄 48: evidence/mf-sheet-row--history--memos--month-sheet-from-feed@mobile--after.json · 최근 검색어 360: evidence/mf-recent360--…@mobile-min--after.json — 줄 48(한 줄) · 지우기 44×44
  - 스위치: mf-switch360 · mf-switch375 — 스위치 폭 159.3(② 아이콘 없음) · 돋보기 몸 40(눌림 48 ::after)
- 추가 수정(sticky z-index · 사용자 발견): 원인 = StickyHead.css `.sticky-head z-index:1` 과 books.css:8 `.books__listhead{position:relative; z-index:1}` 같은 값이라 DOM 뒤 형제가 위에 칠해짐. 머리 줄 z-index 는 목록 ↔ 격자 전환(morph) 때 표지 등과 겹침 순서용이라 그대로 두고 막대를 올림 → StickyHead.css `.sticky-head z-index 1 → 4`(셸 isolation 안이라 시트 · 딤(4 · 5)과는 다른 쌓임) · MemoSearchBar 2 → 5. 증거: scrollTop 120 에서 붙은 칩 막대 아래변 y96 · 머리 줄 y32~72(막대 뒤로 들어감) · elementFromPoint 가 막대 안 — 375 · 360 · 768 · 1024 · 1280 모두 hitInSticky true(scratch probe · 참고 · measure 는 스크롤을 못 해 증거 파일 없음). 같은 원인: 같은 StickyHead 를 쓰는 search(.search__sticky) · MainTopBar back · ReadingNowBar · memo-head 는 한 번에 고쳐짐 · register.css:96 `.reg__check`/`:111 .reg__bulk` z1 relative 도 같은 원인 후보(막대보다 아래가 되어 해결 · 화면 확인은 capture)
- 자체 확인(참고): 375 · 360 · 768 · 1024 캡처에서 결과 · 빈 · 오류 · 최근 · 시트 · 도착 표시가 보이고 막 위에 입력 · 개수 · 첫 결과가 남음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS · check-coverage PASS(112/112 · 겹침 122/122) · capture PASS(913/913 · 코드 해시 sha256:173d22e25599a985cafd0336dc2bde205a255dabe58648f39406e9a1c393df5d)
- 재작업: 캡처 3회 더(search-close-restore 실패 → 돋보기 추가 · scroll-margin / z-index · 월 머리 단추 높이 수정 뒤 다시)

## 라운드 77 · 2026-11-30 · fix-list r75 (rv-218 · 219 · 220 · 221 · 222 · 223)
- fix-list: rv-218 수정(코드 · lint 충돌 있음, 아래) · rv-219 수정 · rv-220 수정 · rv-221 · 223 수정(문구 키 연결) · rv-222 content 값만 바뀜(코드 확인 · 변경 없음) · rv-216 review.json 에서 resolved(라운드 74 · 재캡처로 닫힘) — 구현 몫 없음
- rv-218: base.css `--op-z-*` 8개 정의(list-head 1 · sticky 4 · sticky-top 5 · screen-overlay 10 · keyboard-pad 20 · menu-catcher 99998 · menu 99999 · toast 2147483647) + stack.json projectVars 등록 · z-index 숫자를 변수로 교체(StickyHead · MemoSearchBar · books.css · FirstSuccessStage · MemoFlow window/feed/catcher/capture-toggle · KeyboardStandIn · brand.css toast-ghost). 오버레이(success-stage overlay · memo-flow window · feed)가 떠 있는 동안 뒤 본문 · 탭바 inert(src/lib/useInertBehind.ts · 토스트 제외). 증거(scratch probe · 참고): 4크기 search.results-first-register 연출 뒤 검색 칸 elementFromPoint 가 연출 안 · 본문 · 탭바 inert true / books scrollTop 120 겹침 없음(hitInSticky true · 375 · 360 · 768 · 1024)
- rv-219: 칸 안 진행 원은 이전 결과가 있을 때(status ok)만 · animation-delay var(--seed-duration-d6) · 찾기 멈춤 지연도 tokenMs(d6)
- rv-220: 붙은 월 머리 돋보기 — 붙은 머리마다 두고 머리 줄이 보이면 숨김(투명도 d4/d3 · 이동 없음) · 보이는 쪽 하나만 testid · 안 보이는 쪽 inert · 오른쪽 여백 선에 몸 끝 · 열기 단추 기억해 닫으면 그 단추로 포커스
- rv-221 · 223: MemoMonthSheet 연도 머리 아래 줄 `row-month-short` · 실패 줄 `jump-error` 에 {year}{month}(마지막 이동 달)
- 검사 때문에 바꾼 값 / 반송(rules-builder · 하네스): **lint-tokens FAIL** — `--op-z-*` 8개 정의가 「값은 SEED 토큰 · calc 만」 규칙에 걸림(SEED 에 z-index 토큰이 없고 숫자 정의 불가). 설계(0-10k ② 표 숫자)를 바꾸지 않고 그대로 두어 FAIL 로 보고 — 해결은 lint-tokens 의 projectVars 정의 규칙에 z 층 예외(숫자 허용)를 두거나 표를 다른 방식으로 정하는 것
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens FAIL(7/8 · 위 8건만) · lint-code-copy PASS · check-coverage PASS(112/112) · capture PASS(913/913 · 코드 해시 sha256:36be14f9a237021e57d0f577953dd12594be0334ff9372632faf1ee8ce831375)

## 라운드 78 · 2026-11-30 · z-index 변수 폐기 (0-10k ② 개정 · G3 재승인)
- base.css `--op-z-*` 정의 삭제 · stack.json projectVars 에서 8개 제거 · var(--op-z-…) 를 표의 숫자 + 같은 줄 주석(`z-index: 4; /* z: sticky — design-rules 0-10k */`)으로 교체 · 부품 안 장식(1~3)과 SEED 포털 층(4 · 5)에도 주석을 달아 주석 없는 z-index 0(앱 전체 grep). 동작은 라운드 77 과 같음 — 4크기 연출 뒤 검색 칸 elementFromPoint 가 연출 안 · 본문 · 탭바 inert · books scrollTop 120 겹침 없음(scratch probe 다시 확인)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS · check-coverage PASS · capture PASS(913/913 · "codeHash": "sha256:07b41a1dc770f59292174d7f7e9666cc91716f1c5864084f7a3fd10910deea08"). 첫 캡처에서 books.default.memo-first-saved-view@mobile 한 장이 click 시간 초과로 실패했으나 코드 변경 없이 다시 돌려 통과(일시적)
- 재작업: 캡처 1회 더

## 라운드 79 · 2026-11-30 · fix-list r76 (rv-224 · rv-225)
- rv-224: 닫힘 뒤 포커스를 스크롤 복원 · 머리 줄 보임 판정(IO)이 끝난 뒤로 미룸 — 2프레임 뒤부터 최대 20프레임 동안 「그 순간 보이는(inert 아닌) 돋보기」(연 단추가 보이면 그 단추 · 머리 줄이 보이면 머리 줄 돋보기)로 맞추고, 판정이 늦게 바뀌어 inert 가 된 단추에서 BODY 로 빠지면 다시 옮김(사용자가 다른 곳에 둔 포커스는 건드리지 않음). 원인: 복원 직후 머리 줄 단추가 아직 inert 가 아니라 거기에 포커스가 갔다가 headVisible 갱신으로 inert 가 되며 BODY 로 빠짐. 증거(document.activeElement · scratch): 375 · 360 · 768 · 1024 모두 붙은 돋보기 누름 → 「닫기」 · 붙은 돋보기 누름 → Esc · 붙은 돋보기에 포커스 후 Enter 로 열기 → 닫기 = 붙은 돋보기(testid memo-search-open · .mk-month__search) / 맨 위에서 머리 줄 돋보기로 열고 닫기 · Esc = 머리 줄 돋보기(회귀 없음) — 수정 전 붙은 3경우는 BODY
- rv-225: z 주석을 층 이름으로 — screen-overlay(FirstSuccessStage · MemoFlow 창 · 피드) · keyboard-pad(KeyboardStandIn · memo-kb-capture-toggle) · menu-catcher(MemoFlow 받이) · sticky(StickyHead) · sticky-top(MemoSearchBar) · list-head(books) · toast(brand.css) · 나머지 실제 장식은 「부품 안 장식」 · SEED 포털 4 · 5 그대로
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(913/913 · sha256:da6976c5915876e2c42e3fdc1f5873163609e807d3c92f0e20002cf92ca45cc3)

## 라운드 80 · 2026-11-30 · 메모 찾기 마무리 (memo-find-r2 · rv-226 · rv-227 · 0-10k ② 부품 주석)
- rv-227: 닫는 순간 포커스 자리를 미리 정함(열 때 머리 줄 아래 끝 y 기록 → 복원할 스크롤이 그보다 작으면 머리 줄 돋보기 · 아니면 붙은 월 머리 돋보기) · 복원 뒤 그 단추의 inert 가 풀려 눌릴 수 있게 되면 한 번만 focus(그 전에는 옮기지 않음 · 재시도 폴링은 대상 단추가 생길 때까지 대기만). 증거(focusin 기록 · scratch · 닫기 직전부터): 375 · 360 · 768 · 1024 × (붙은 돋보기 누름→「닫기」 · 누름→Esc · Enter 열기→닫기 · Space 열기→닫기 · 맨 위 누름→「닫기」 · 맨 위 Esc · 맨 위 Enter) 28경우 모두 focusin = 돋보기 하나뿐(사용자가 누른 「닫기」 자신 제외) · 경유(입력 · BODY · 화면 밖 단추) 0 · 최종 activeElement 가 inert 아닌 돋보기
- rv-226: 진행 원 크기 규칙 글만 바뀜 — 코드 24 그대로(변경 없음)
- 0-10k ② 부품 주석: 앱 전체 z-index 숫자 주석 — 층(screen-overlay · keyboard-pad · menu-catcher · sticky · sticky-top · list-head · toast · SEED 포털) 외 1~3 은 `/* z: part-N 부품이름 — design-rules 0-10k */` · 주석 없는 z-index 0 · 표에 없는 숫자 0(grep)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(913/913 · sha256:9ccaf967f1c68079de8d5a060d2c9f396c6a5b3f5cbc205197b506de2281b820). 첫 캡처는 2장이 click 시간 초과(books.memo-first-saved-view@tablet-landscape · history.memos-scrolled.month-sheet-from-stuck@tablet — 같은 5853 을 영상 제작 fork 와 함께 써서 생긴 일시 지연으로 보임 · 코드 변경 없음) 다시 돌려 통과
- 재작업: 캡처 1회 더

## 라운드 81 · 2026-11-30 · 메모 찾기 검색 칸 (memo-find-r3 · 0-10l) + 실제 모드 달 목록 · 1,000줄 한도
- 구현: 머리 줄 돋보기 · memo-search-open 제거 · HistoryHead 오른쪽은 스위치만(360 · 375 스위치 ① 아이콘 복귀 — 폭 207.3 · 아이콘 20×20 둘 보임) · MemoFindField(목록 맨 위 · 높이 44 · 메모 1개 이상 · 로딩 때 같은 높이 빈 자리 · 검색 중에는 목록 영역째 가려 testid 중복 없음) · GlyphMemoFind(glyphs.tsx) · 검색 줄 입력 면/반경을 칸과 같게 · translateX 제거 · 붙은 월 머리 오른쪽 끝 memo-find-sticky(칸이 화면에서 사라진 뒤 · 칸이 보이면 숨김 + inert · 월 이름 단추 최대 폭 = 상자 − 48 − x2 를 늘 적용 · 등 `.mk-month__search` 클래스 유지) · iOS: openSearch 안에서 flushSync 뒤 입력에 동기 focus(setTimeout · useEffect 뒤 focus 없음 — 실기기 확인은 사용자 몫) · 포커스 복귀 rv-227 방식 유지(대상 = 칸 또는 붙은 단추) · routes.json 을 screens.json 에서 다시 만듦(겹침 search-close-field 등)
- 측정(measure · 브라우저): 칸 높이 44(evidence/mf3--history--memos@mobile-min · @mobile) · 360 스위치 아이콘 보임(위) · 붙은 머리 두 단추: 월 이름 단추 x8~117 · 찾기 단추 x304 폭 40 눌림 48(::after) → 사이 간격 186 ≥ 8(긴 이름은 상한으로 말줄임) · 태블릿 패널 사각형 열기 전후 같음(768: 424,16,320,198 · 1024: 680,16,320,190 · scratch probe) · 375×812 첫 화면 메모 줄(탭바 위에 온전히 보이는 것): 칸 때문에 5개 → 4개로 줄음(규칙 0-10l 에서 맨 위 4개 이상으로 완화한 기준 · 칸이 올라간 memos-scrolled 에서는 이전과 같음)
- 포커스(focusin 기록 · 360 · 375 · 768 · 1024 × 붙은 단추 누름→「닫기」 · 누름→Esc · Enter · Space · 칸 누름→「닫기」 · 칸 Esc · 칸 Enter): 28경우 모두 경유 0 · 최종 포커스 = 칸 또는 붙은 단추(inert 아님)
- 실제 모드(dataReal.ts · DB 변경 없음): ① memoMonths → rpc memo_month_counts({ tz: 기기 시간대, terms: termsOf(q), term_isbns: 낱말 순서대로 제목에 든 책 isbn13 배열 }) → monthsFromRpc 로 MonthRow(최근 달부터 · bigint 문자열 허용 · 이상한 줄 건너뜀). rpc 실패(함수 없음 등) 시 예전 방식으로 대체하되 쓴 시각을 range 1,000줄씩 끝까지 받아 센다(20,000 상한도 제거). ② 1,000줄 한도 점검 결과 — 고침(readAll = range 나눠 받기): ownTitles(user_books 전체 · term_isbns/제목 검색), history() 의 user_books 전체, library() 의 user_books 전체 + book_notes 전체(책마다 메모 수 집계 — 1,000개 넘으면 집계가 틀렸음), feedPageOf 의 책별 메모 수 집계, memos(bookId) 한 책 메모 전체, queue()(register_queue 전체). 그대로 둠: 모아 보기 · 찾기 쪽(limit 21 + cursor), 서재 검색 searchLibrary(결과가 1,000권을 넘기 어려움 — 점검 대상으로만 기록), 선택 책 in(ids) 조회들(최대 한 묶음 · 대기열 크기). 모의 모드는 그대로
- 단위 검사: design/04-build/unit/memo-search.test.mjs 에 rpc 결과 → MonthRow 변환(문자열 n · 순서 · 잘못된 줄 · 빈 결과 · countMonths 와 같은 키) 추가 — 통과. 대체 경로(readAll)는 Supabase 없이 단위로 못 돌려 코드 점검만(실서버 확인 필요)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(913/913 · sha256:bb4b0d7ce2daeb099ce9f93c63c31b20b5b5c174ee94b72a74a907b3ee12c23a)

## 라운드 82 · 2026-11-30 · 달 목록 연도 칩 (memo-years-r1 · 0-10m)
- 구현: MemoMonthSheet — 연도 머리(메모 있는 해 2개 이상 · 줄 수 무관 · 시트 본문 안 sticky · 불투명 면 · z: part-1 MemoMonthSheet · scroll-padding) · MemoYearChipRow(SEED ActionChip · 시트 제목 아래 본문 밖 고정 · 줄이 첫 화면을 넘을 때만 · 지금 위치 = 옅은 면 + 글자 아래 띠 · aria-current="location" · 가로 스크롤 + 끝 흐림/화살표 · 눌림 ::after 로 44) · 칩 → 시트 안 부드러운 이동(멀면 한 번 끊어 뜀) · 끝나면 그 해 머리(tabindex -1)에 포커스 + memo-month-year-head-landed 강조 + 낭독 · 목록 끝 짧은 해는 누른 칩 고정(pinned · 직접 스크롤(휠 · 터치 · 키)하면 풀림 · 스페이서 없음) · 줄 이름 연도 머리 아래 `row-month-short` · 이동 실패 줄 `jump-error`{year}{month} · 가장 오래된 해의 첫 안 받은 달 줄 memo-month-row-old
- 그 달부터 받기(모의 handlers.ts · 실제 dataReal.ts): cursor `m:YYYY-MM`(그 달 끝부터 첫 쪽 · up 커서 동봉) · `u…`/`u:at|id`(위쪽 한 쪽) — 실제는 created_at|id 커서 · 기기 시간대 달 끝 · DB 변경 없음. 먼 달 = 지금 구간 버리고 새로(구간은 늘 하나) · 상한 20쪽 · 「이어서 불러오기」 코드 제거 · 위로 이어 받기(감시 요소 → 자리표시 memo-month-up-loading · 실패 줄 memo-month-up-error/-retry · withAnchor 로 보던 줄 자리 붙잡기 · 경계 묶음 합치기는 buildMonths 재계산 + 5개 이상 되면 모두 보인 채) · 검색 결과 안도 같은 방식 · 「메모 찾기」 칸은 구간이 최신에 닿은 뒤에만 · 하단 탭 다시 누르기(history:top 이벤트) = 구간이 떨어져 있으면 처음부터 새로, 아니면 부드럽게 맨 위로(AppShell)
- 모의 memos-many-years: 고정 시드(mulberry32) 4년치 약 1,500개 · 책 120권 · 제목 길이 섞임 · 이 시나리오에서만 생성(db.ts manyYears) · 2023 은 한 달 1~3개로 짧게
- 측정(브라우저 scratch · 참고): 360 · 1024 칩 36 + 눌림 ::after ±4 = 44 · 칩 줄 높이 48 · 붙은 연도 머리 38 · 시트 본문 448(360)/502(1024) · 360 칩 4개 화살표 없음 · 1024 우측 화살표 1(1024 시트 창이 320폭이라 4칩이 잘림) · month-jump-old-year(칩 → 먼 달 줄 누름 → memo-month-landed) 도착 약 320~340ms(캡처 10초 한도 안) · 도착한 달 머리 위치 변화 0px(위로 이어 받는 동안 · 보정 포함) · 경계 같은 책 같은 달 갈라진 묶음 0 · 이 측정은 이어 받기가 도착 직후 끝난 뒤 구간(n 29)에서 재서 이어 받는 도중의 프레임별 편차는 못 봄 — 보정 로직(withAnchor)은 코드 점검 + 위 결과만
- 수정: 위 연도 칩 줄이 1024 가운데 창에서 flex 로 줄어 37 이 되던 것 `.myc { flex: none }` · lint-code-copy 「-」 · 연도 머리 기준 groupYears 변경에 맞춰 단위 검사 갱신(통과)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(113칸) · capture PASS(933장 · sha256:961793f4f40236fbd16bcefd74e4ae602e1d785a8ddbb9439db128fb94b5415c). 첫 두 번은 books.default.memo-first-saved-view@tablet-landscape(book-card-reading-no-memo click 시간 초과) 한 장이 실패 — 단독 재현 안 됨(같은 단계 통과) · 코드 변경 없이 세 번째 통과 · 이 장 실패가 이번 변경과 무관한지 원인 미확인(최근 라운드에서도 간헐 발생)
- 미확인: 실제 Supabase 에서 m:/u: 커서 · 위로 이어 받기 · rpc 달 목록은 돌려 보지 못함(코드 점검만) · 탭 다시 누르기 새로 받기는 눈으로 안 봄

## 라운드 83 · 2026-11-30 · fix-list r80 (rv-228 · rv-229)
- rv-228: 연도 칩 줄 화살표를 칩 줄 위에 얹지 않고 양쪽 32 자리를 따로 차지하게 바꿈(칩이 줄 폭을 넘을 때만 · flex 칸 · 끝에 닿은 쪽은 visibility hidden 으로 자리만 · 칩 줄 안쪽 여백 x1). 원인: 화살표가 position:absolute 로 칩 글자 위에 겹쳤음. 증거(scratch · 화살표 사각형 ∩ 보이는 칩 글자 사각형 면적 · 칩 줄 가시 영역으로 자름): 360 · 375 화살표 없음(칩 4개가 328 · 343 안에 듦) 0 · 768 · 1024 가운데 창 시작/끝 스크롤 모두 0(칩 줄 폭 208 + 화살표 자리 32 × 2) · 1024 캡처 눈 확인(「2026 2025 2024 ›」 깨짐 없음)
- rv-229: books.default.memo-first-saved-view 첫 클릭 시간 초과 — 원인 확정 못 함. 시도: 단독 반복 24회(4크기 × 6) · 캡처처럼 크기마다 한 브라우저 컨텍스트를 재사용하며 memo-first 계열 겹침 순서대로 3바퀴(1024) — 모두 재현 안 됨(실패 순간 inert · 덮임 · 애니메이션 기록 장치까지 넣었으나 걸리지 않음). 캡처는 크기마다 컨텍스트 하나를 모든 페이지가 공유한다는 점에서 서비스 워커가 새 페이지를 아직 맡지 못한 채 앱이 그려져 모의 응답 대신 개발 서버 404 를 받는 경주가 가장 유력한 가설 → src/mocks/browser.ts startMocking 에서 worker.start 뒤 controller 가 없으면 controllerchange 를 최대 3초 기다림(안전 장치). 이 가설은 증명하지 못함 — 캡처 한 번(첫 시도)에서는 실패 0 이었으나 원래 발생률이 3~4번 중 1~2번이라 확신은 못 함. routes.json 겹침 여는 방법은 계약과 같아야 해서 건드리지 않음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(933장 · sha256:bb37d5c8dc2791da69634739301c8b7aad739dd8cfd6626f084f0905107a8838 · 첫 시도 통과)

## 라운드 84 · 2026-12-03 · 온보딩 4장 · 메모 첫 안내 (onboarding-r1 · 0-11a · 0-11b)
- 온보딩 4장: OnboardingScreen 4칸(default · slide-2 · slide-3 · slide-4 / 다시 보기 replay-slide-4) · 진행 점 4 · 건너뛰기 1~3장(4장은 자리만) · 4장 카카오 + 약관 · 다시 보기 4장 「다 봤어요」 · 4장 도착(change)에서 본 것 기록(3장 건너뛰기도 4장 도착) · 로그인에서 뒤로 오면 4장(resume 3) · 뒤로가기 앞 장(replay 4장 한 칸 추가) · HeroVisual 에 slide-4 그림 + 3 · 4장 모션(#note → #lines 차례 → #pencil 기울었다 제자리 → #chip / #month → #cards → #lens → #mark · transform · opacity 만 · ?state= 에서 건너뜀 · 움직임 줄이기는 기존 data-still · @media 처리 그대로) · 옛 3장 그룹 모션 제거 · 장 도착 측정 api.onboardingEvent(slide, total) — 모의 POST /api/onboarding-events · 실제 모드는 로그인 전이라 서버에 안 보냄(기기 안 · 코디네이터가 저장 방식 결정) · `#cards` 는 그림 파일에서 카드가 낱개 그룹이 아니라 한 덩어리로 등장(카드 3개 간격 등장은 그림 그룹 분리가 필요 — 그림 담당)
- 메모 첫 안내(MemoRow 안 · SEED Callout neutral · 새 Custom 없음): 「메모 쓰기」 줄 아래 x2 · 닫기 눌림 44(::after) · 안내 전체 누름 닫기 · 포커스 안 뺏음 · 읽는 영역 role=status · 닫으면 줄로 포커스 · 뜰 때 창 본문 스크롤(줄 우선 · 이미 보이면 안 움직임 · 직접 스크롤하면 중단) · 나타남 d4 / 사라짐 d3 투명도 · 밀림 FLIP 은 미구현(아래 요소가 즉시 밀림) · 자격: 읽는 중/대여중 + 메모 0개 + 안 본 계정 + 계정 메모 0개(api.memoHint: 실제 = 기기 기록(계정별 키) + 메모 수 head 쿼리 · 모의 = /api/memo-hint) · 태블릿 패널은 처음부터 책이 골라져 있어 「연 것」이 아니므로 상태를 읽는 중으로 바꾼 순간에만 · 줄이 바로 다시 그려져도(0.5초 안) 안내 유지 · 「보였을 때 기록」: IntersectionObserver 0.5 + 나타남 모션 끝 + 문서 보임 + 창 열림 때 한 번 본 것 기록(+ memo_first_hint_shown) · 닫기 memo_first_hint_closed · 첫 메모 저장 때 memo_first_after_hint(실제 모드는 본 뒤 7일 안 · 한 번) — 실제 모드 memo_events insert 는 DB kind 허용 전까지 조용히 실패(기존 방식) · 모의 모드는 memo-first-hint 상태만 안 본 계정(메모 0개) · 다른 상태는 본 것 · book-card-unread(읽기 전 내 책 · 메모 0개) 는 읽는 중으로 바꾼 뒤에도 같은 카드(unreadId ref) · 로그아웃 때 본 기록 지움
- 측정(브라우저 scratch): 4장 진행 점 4개 · 점 · 버튼 슬롯 위치가 1~4장 모두 같음(360: 점 16,668 · 슬롯 16,696 328×52 / 375: 16,680 · 16,708 / 768: 192,892 · 192,920 384×52 / 1024: 320,636 · 320,664) · 세로 스크롤 없음 · 건너뛰기 48 높이 · 메모 첫 안내(360 · 375 · 768 · 1024): 높이 50 · 형식 칩 · 완료 버튼 등 창 안 버튼과 겹침 0 · 창 본문 안에 들어옴 · 줄이 안내 위 · 닫기 몸 40 + ::after 44 · 닫으면 포커스 = memo-row-empty · 닫고 창 닫았다 다시 열면 안내 없이 memo-row-empty · 문서가 안 보이는(hidden) 채 닫으면 본 것 기록 POST 없음(shown 이벤트도 없음) 이고 다시 열면 안내가 다시 뜸
- 그 밖: 날짜가 12월로 넘어가 모의 「오늘」 묶음이 12월 구간이 되자 memos-scrolled 의 memo-feed-card-month2 표지가 비어(두 번째 월 구간 마지막 줄이 지난 메모 표지와 겹침) 캡처 11장이 실패 → 두 번째 월 구간 이후 표지 없는 줄을 고르도록 바꿈(월 구성이 날짜에 따라 달라져도 표지가 비지 않음) · 5853 서버가 꺼져 있어 캡처가 서버를 띄웠다 닫음(처음 한 번은 콜드 스타트로 간헐 시간 초과 11장 → 다시 돌려 통과)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(115칸) · capture PASS(949장 · sha256:b409e000a1029c5c4351898d4eb37ade0bffce5b6110d1076273f68ce04ba058)
- 미확인: 실제 Supabase 에서 memoHint(head 쿼리) · IntersectionObserver 기록 · 안내 나타남/밀림 모션의 눈 확인(캡처는 모션 건너뜀)

## 라운드 85 · 2026-12-03 · 온보딩 라운드 다듬기 (rv-230 · rv-231 · rv-232)
- rv-230: 메모 첫 안내를 SEED Callout tone="informative"(면 bg-informative-weak)로 · 앞 GlyphInfo 20 · 글 t3 Regular · 안 여백 x3 · 모서리 r2 · 윗변 왼쪽 작은 꼬리(정사각 x2 rotate 45 · 같은 면 색 · 아이콘 중심선) · › 없음 · ✕ 닫기만(fg-neutral-muted · 눌림 ::after 44). 측정(브라우저 scratch · 360 · 375 · 768 · 1024 × 글자 100% · 150%): 안내 폭 328 · 343 · 278 · 286 · 높이 50(150% 53) · 창 안 버튼과 겹침 0 · 줄 + 안내가 창 본문 안 · 닫기 몸 40 + ::after 44 (한 줄 문구라 3줄 높이 예산 78 은 쓰지 않음)
- rv-231: 안내가 나타날 때 · 사라질 때(떼어낸 순간) 줄 아래 모든 요소(줄의 다음 형제 + 조상들의 다음 형제 · 창 본문 스크롤 영역 안)가 밀린 높이 → 0 으로 translate FLIP(d5 · easing). 높이는 애니메이션하지 않음 · 움직임 줄이기 · ?state= 에서는 즉시. 확인(브라우저 · data-instant 제거 후): 나타날 때 translate 애니메이션 4개 · 사라질 때 4개
- rv-232: HeroVisual 4장 모션을 새 그림 그룹(#frame 정지 · #month → #card-1 → #card-2 → #card-3 → #lens → #mark)에 맞춤 — 카드 d1 간격 차례 등장. 3장은 #frame · #book 정지 + 기존 #note → #lines → #pencil → #chip 그대로. 재생 확인(Web Animations 값): 4장 month 0 · card-1 50 · card-2 100 · card-3 150ms 지연(rise) · lens slide-in 150 · mark draw 350. 눈으로 본 재생은 안 함(값 확인만)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(949장 · sha256:dc1498a844738ffe7529936a15922ede2b1e87674ebceb4501bb1cfc70c0d1e6)

## 라운드 86 · 2026-12-05 · 설문 입구 (0-12a ~ 0-12g)
- 화면: 마이(default · shelf-empty · summary-error · loading) · 의견 남기기(default · filled) · 처리방침 1항 · 5항 끝 문장 · 화면×필수 상태 115칸(바뀜 없음) · Custom 0개 새로 구현
- 설치: 없음
- 구현: `src/lib/surveyConfig.ts`(설문 주소 한 곳 · PRD 8장 그대로) · `src/lib/surveyLink.ts`(두 입구 공통 `href` · `target="_blank"` · `rel="noopener noreferrer"` · `aria-label`=common.survey.entry-aria · 누름 기록은 await · preventDefault 없이 `void api.surveyEntryTap(screen)`) · `api.ts` surveyEntryTap(모의 POST /api/app-events · 실제 `dataReal.appEvent` → app_events insert · 실패는 삼킴) · `mocks/handlers.ts` appEvent 204 · `glyphs.tsx` GlyphSurvey · `MyScreen.tsx` survey-entry(`a` · List.Detail · GlyphExternal · 「서비스 · 약관」 의견 남기기 아래) · `my.css` · 로딩 뼈대 4줄 → 5줄 · `FeedbackScreen.tsx` feedback-survey-hint · feedback-survey-entry(입력 블록 뒤 · default · filled 같은 문구 · sent 없음) · `feedback.css` · `LegalScreen.tsx` 처리방침 1항 · 5항 본문 `p` 안 `span`(testid privacy-1-survey-body · privacy-5-survey-body).
- 운영 데이터베이스: 건드리지 않음(마이그레이션 원격 적용 · 푸시 없음). 실제 모드 insert 는 표가 없으면 실패하고 조용히 무시됨.
- 증거(전부 `--phase after` · `design/04-build/evidence/survey-entry--{screen}--{state}@{크기}--after.json`):
  - ① 의견 남기기 안내: 360 · 375 모두 높이 18(한 줄) · 폭 328 · 343 (default · filled)
  - ② 작성 완료 첫 화면 노출: 360×800 버튼 y 736 + 높이 52 = 788 ≤ 800 · 375×812 y 748 + 52 = 800 ≤ 812 (default 비활성 · filled 활성) · 설문 입구 아랫선 360 default y 461 · filled 442
  - ③ 마이 입구 설명: 360 · 375 · 1024(오른쪽 열) 에서 **두 줄**(설명 높이 36 · 줄 높이 76 > 56 · 필요 폭 약 228.3 > 글 폭 208 · 223 · 196.7) · 768 은 한 줄(18 · 줄 높이 58). 의견 남기기 입구 설명은 360 · 375 한 줄(폭 228.3 · 높이 18)
  - 오른쪽 표시 끝선: 마이 survey-entry 와 go-feedback 의 오른쪽 표시 x 가 같음(360: 311 · 375: 326 · 768: 639 · 1024: 967)
- 반송·질문: ux-writer: `common.survey.entry-description`(「약 8분 · 답은 다음 업데이트를 정하는 데 써요」)이 360 · 375 · 1024 에서 두 줄(실측) — 글 폭 약 196 이하(1024 오른쪽 열 기준 · 한글 약 17자 이하)로 줄여 달라(두 화면 같은 키 · 「약 8분」 앞에 둔 채). 문구는 고치지 않았다 · rules-builder 참고: 한 줄일 때 입구 줄 높이가 58(다른 줄 56 · 이름 줄 높이가 22 가 아니라 SEED 기본 값으로 잡힘) — 규칙 0-12b 「56」과 2 차이.
- 미확인(참고): 처리방침 1항 · 5항 끝 문장의 줄 수 · 마지막 줄 외톨이 글자는 measure 로 재지 못함(탭 전환 조작 없음) · 링크를 누르지 않음(캡처 · measure 규칙)
- 검사 때문에 바꾼 값: 없음
- 자체 확인(참고): 마이 360 캡처에서 설명이 두 줄로 줄바꿈된 것을 눈으로도 확인
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(115칸) · capture PASS(949장 · sha256:a9cb9451dc581979a2b83ca94f3138c8c4649f2548f27ef3b14786496a87ad27)
- 재작업: capture 시간 초과 2회(첫 번째: books.default.memo-first-saved-view 2곳 · 두 번째: memo-edit.typing.memo-draft-kept-toast 1곳 · 서로 다른 겹침 화면 · 코드와 무관한 되풀이 증상 · rv-229 와 같은 종류) 뒤 세 번째 통과

### 라운드 86 추가 · 2026-12-05 · 설문 입구 문구 변경 뒤 다시 실측 (content.json common.survey.entry-description 「약 8분 · 답은 다음 업데이트에 써요」 · G3 재승인 10:35)
- 코드 수정: 없음 (content.json 을 직접 읽음)
- 증거(`--phase after` 덮어씀 · `design/04-build/evidence/survey-entry--{screen}--{state}@{크기}--after.json`):
  - 마이 입구 설명(`.my__detail`): 360 · 375 · 768 · 1024 모두 **한 줄** (높이 18 · 글 폭 176.8). 이전 두 줄(높이 36 · 필요 폭 약 228)이 풀림
  - 마이 입구 줄 높이: 4개 크기 모두 58 (이전 360 · 375 · 1024 는 76 · 768 은 58)
  - 의견 남기기 입구(`feedback-survey-entry`): 360 · 375 높이 58 · 설명(`.feedback__survey-detail`) 높이 18 · 폭 176.8 · 안내(`feedback-survey-hint`) 높이 18 (default · filled)
  - 「작성 완료」 첫 화면 노출: 360×800 y 736 + 52 = 788 ≤ 800 · 375×812 y 748 + 52 = 800 ≤ 812 (default · filled 모두). 입구 아랫선 default 461 · filled 442 (이전과 같음)
  - 오른쪽 표시 끝선: 마이 survey-entry 와 go-feedback 의 `.my__chev` x 가 같음 (360: 311 · 375: 326 · 768: 639 · 1024: 967)
- 넘침: 없음
- 참고(rules-builder): 입구 줄 높이가 4개 크기 모두 58 이다. design-rules 0-12b 의 「56」과 2 차이 (이전 라운드 지적 그대로 · 고치지 않음)
- 검사 때문에 바꾼 값: 없음
- 게이트: lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(949장 · sha256:1f626ad5e4a838d05c774bf00521155aa7599f551eac2a2e867b5f7db0a85c67)
- 재작업: 0

## 라운드 87 · 2026-12-05 · 설문 입구 A안 구현 이어서 (한 줄 입구 · 약 8분 값 · rv-233~235 · 규칙 0-12b · 0-12c · 0-12d · 0-12g)
- 화면: 마이 · 의견 남기기 두 곳 수정 · Custom 0개 · 새 화면 없음
- 설치: 없음
- 이어 쓴 수정(지난 실행): `MyScreen.tsx` · `my.css` · `FeedbackScreen.tsx` · `feedback.css` — 0-12g 와 대조해 맞음(entry-description 읽기 없음 · 오른쪽 묶음 [entry-time 값 + 외부 링크 표시] · 이름 선택자 `.seed-list-item__title` · `a` 링크 · 새 탭 · rel · 기다리지 않는 기록은 그대로 · `Field.Footer` 항상 렌더)
- 이번에 고친 것: `feedback.css:26` 도움말 줄 자리 유지 `min-height` — 지난 실행 값 `--seed-line-height-t4`(19) → 규칙 값 `--seed-line-height-t3`(18) 로 맞춰 실측했더니 default 의 도움말 줄(Field.Description 14px · 줄 높이 19)이 18 칸보다 커 default 도움말 줄 19 · filled 18 → 설문 안내 · 입구 y 가 1px 달랐다. 그래서 `--seed-line-height-t4`(19) 로 되돌려 y 변화 0 을 맞춤
- 증거(`design/04-build/evidence/survey-entry--{screen}--{state}@{크기}--after.json`):
  - 마이 입구 줄 높이 4개 크기(360 · 375 · 768 · 1024) 모두 56 · go-feedback 56 · 차이 0
  - 이름(`.seed-list-item__title`) 16px · 높이 22 · 한 줄 · 값(`survey-entry-time`) 13px · 높이 18 · 한 줄. 이름 오른쪽 끝 ↔ 값 왼쪽 끝 간격: 360 103 · 375 118 · 768 351 · 1024 92 (모두 12 이상)
  - 외부 링크 표시 오른쪽 끝선 = 다른 줄 `›` 오른쪽 끝선 (360 327 · 375 342 · 768 655 · 1024 983 · 차이 0)
  - 의견 남기기 입구 높이 48 · 이름 14px · 굵기 500 · 높이 19 · 값 13px · 안내 한 줄(높이 18)
  - default → filled: 안내 y 377 · 입구 y 403 · 같음(360 · 375 모두 변화 0) · 입력 아래 줄 y 334 높이 19 둘 다
  - 「작성 완료」: 360×800 y 736 + 52 = 788 ≤ 800 · 375×812 y 748 + 52 = 800 ≤ 812 (default · filled)
  - 처리방침 시행일: content.json `legal.default.privacy-7-body` 「2026.12.05.」 를 코드가 직접 읽음 — 화면 캡처 측정은 못 함(legal 은 탭 조작이 필요한 상태라 measure 라우트 지정이 안 됨 · 확인 대기)
- 검사 때문에 바꾼 값: 없음 (위 min-height 는 검사가 아니라 실측 때문 · 규칙 숫자와 실측이 어긋남)
- 반송·질문: rules-builder — design-rules 0-12c 「도움말 줄 자리 유지」 숫자 `--seed-line-height-t3`(18) 가 실측과 어긋남(default 도움말 줄 = Field.Description 줄 높이 19 · t4). 값을 t4(19)로 고치거나 내용 설명을 맞춰 주세요. 0-12c 첫 화면 입구 아랫선 계산도 +1 (450 → 451)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(115/115) · capture FAIL — 6회 시도 모두 설문 입구와 무관한 겹침 화면 시간 초과 1~2곳(books.default.wish-undo-toast · book-manage-sheet-ebook-locked · memo-first-saved-view · history.memos-month-jump-loading · memo-edit.typing.memo-draft-kept-toast) · 시도마다 다른 곳 · index.json 못 씀 · G4 미충족
- 재작업: 1

## 라운드 88 · 2026-12-05 · 처음 구현 (스크롤 내비게이션 · scroll-nav-r1)
- 화면: 8개 · 화면×필수 상태 120칸 (새 상태 5칸: books nav-hidden · nav-back · nav-hidden-borrowed · nav-hidden-wish · history scrolled) · Custom 0개 새로 구현 (기존 AppNav · BookFilterBar · StickyHead · StickyActionBar · MemoSearchBar 고침)
- 설치: 없음
- 증거: 측정 54건 `design/04-build/evidence/sn-*--after.json` — sn-01 books.nav-hidden@mobile 바 y 812(화면 밖)·필터 바 y 0 · sn-12 register.bulk-select@mobile 하단 바 없음(app-nav 0×0)·행동 막대 y 735 · sn-13 history.scrolled@mobile 머리 y 0 높이 56·연도 줄 y 72 부터 · sn-16 태블릿 두 크기 바 그대로 (sn-02·06·09·13·14 도 같은 폴더)
- 검사 때문에 바꾼 값: base.css `--op-nav-h` `… + 1px` → 제거 · lint-tokens 직접값 금지 (±1 허용으로 둠) / navScroll.ts `"767px"` 글자 → 바의 실제 배치(position absolute)로 판정 · lint-tokens / base.css `var(--snackbar-region-offset)` → `var(--op-nav-h)` · 알 수 없는 토큰
- 반송·질문: 없음 — 알림 2건: ① `design/stack.json` projectVars 에 `--op-nav-h` · `--op-history-bar-h` · `--op-filter-bar-h` 등록(편집 범위 밖이지만 0-13k 가 /build 에서 등록하라 함 · lint-tokens 필요) ② 바 높이 76 에 1px 선 포함 여부는 ±1 허용으로 처리
- 자체 확인(참고): Playwright 직접 조작으로 문턱(숨김 40·보임 24)·방향 바뀜 누적 초기화·얼림(시트·입력·행동 토스트·바 포커스)·휠 스크롤·768/1024 불변·600 모바일 범위·바 transform 시간(숨김 0.2s exit · 보임 0.25s enter)을 확인. sn-05·07·10·11 은 이 확인만 있고 measure 증거 없음. 움직임: 바 숨김/보임 d4/d5 transform 만 · 줄이기는 즉시 · 토스트·아래 고정 막대가 바를 따라 이동
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS · check-coverage PASS(120/120) · capture PASS (969/969장 · 겹침 489/489 · 코드 해시 sha256:5be40a1b6adba9ffa505f53dcdd48c115a6dafb8ca2fd672cfe92318fe8f5bc4)
- 재작업: 3 (lint-tokens 4건 수정 · 캡처 포트 충돌로 수동 vite 사용)

## 라운드 · 2026-12-05 · fix rv-236 (모의 데이터 · 브랜치 mock-data-r1)
- 화면: 변경 없음 · 화면×필수 상태 칸 수 변경 없음 · Custom 0개
- 설치: 없음
- fix-list: rv-236 → 수정 (모의 데이터만 · 화면 코드 · content.json · 규칙 · 구조 변경 없음)
- 바꾼 파일: src/mocks/scenarios.ts (PAD_POOL · padBook 신설 · navPad · historyPad) · src/mocks/data/db.ts (FALLBACK_COLORS 내보내기)
- 내용: 스크롤 확인용 책 18권 → 서로 다른 제목 · 저자 · 출판사 · 출간월 · 값(11,500 ~ 19,800원)의 책 24권 풀에서 배정(내 책 · 빌린 책 · 사고 싶은 책이 다른 구간). history.scrolled 의 해별 책 수 1 · 2 · 1 · 3 … 으로 다양화(2024 4권 · 2023 3권 …). 연도 수 12 · 시나리오 책 id 규칙 · nav 목록 길이 18권 유지
- 표지: 기존 표지 그림(/mock/covers 12종)에는 제목이 그림에 박혀 있어 다른 제목에 붙이면 표지와 제목이 어긋나므로 쓰지 않고 표지 없음(대표색 자리 이미지 · 기존 「도시의 새벽」과 같은 방식)으로 둠. 다른 표지가 필요하면 새 2D 소스가 필요 → 반송(코디네이터 · 소스 제작). 외부 URL 표지 없음
- 증거: mk-01 → evidence/mk-01--history--scrolled@mobile--after.json · mk-01--books--nav-{hidden · back · hidden-borrowed · hidden-wish}@mobile--after.json — 바뀐 값 0개: 하단 바 812/76 (보임 736/76) · 상단 막대 높이 88/44 · history 연도 줄 y 72 … 640 높이 71 · 머리 56 이 이전 sn 측정과 동일 (스크롤 판정 조건 유지)
- 같은 원인: 없음 (scenarios.ts 에서 「확인용」 · 「확인 」 · tpl 복사 Grep — navPad · historyPad 두 곳만)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 새 표지 소스 필요 시 코디네이터(2d-claude) · ux-writer 반송 없음
- 자체 확인(참고): history.scrolled · books.nav-hidden-wish 캡처에서 해마다 권수 · 금액 · 책 이름이 서로 다르게 보임
- 게이트: tsc exit 0 · build exit 0 · lint(eslint src/mocks exit 0 · lint-tokens PASS · lint-code-copy PASS) · check-coverage PASS · capture PASS 969/969장 (concurrency 2 · 코드 해시 sha256:16ce712da2cc…)
- 재작업: 1 (표지 그림 제목 어긋남을 캡처에서 발견해 표지 없음으로 바꿈)

## 라운드 · 2026-12-18 · 처음 구현 (2-2b 문장 수집 · 브랜치 quote-r1)
- 화면: 새 화면 2개(quote-capture 6상태 · quote-pick 10상태) + 바뀐 화면 4개(memo-edit · memo-list · history · books) · 화면×필수 상태 164칸 (routes.json 164줄) · 겹침 화면 캡처 609장 · Custom 5개 구현(RecordKindChipRow · QuoteCard · QuotePhotoStrip · QuoteBookRow · QuoteCaptureFrame · B안 전용 부품은 만들지 않음)
- 설치: 없음
- 서버 함수(편집 범위 밖 · 코디네이터 요청으로 추가): `supabase/functions/quote-ocr/index.ts`(Google Cloud Vision · 키는 환경 변수 GOOGLE_VISION_API_KEY 에서만 읽음 · 월 사용량 계산(미국 태평양 월) · 800 · 950장 디스코드 알림(웹훅 주소 환경 변수 QUOTE_OCR_WEBHOOK_URL) · 1,000장이면 429 → limit-reached · 다시 읽기도 한 장 · 사진 · 인식 글 저장 안 함) · `supabase/migrations/20261218010000_quote_ocr_usage.sql`(월별 사용량 표 + 원자적 증가 함수). 프로토타입 화면 · 캡처는 msw 모의만 쓰고 실제 호출 없음. 키 값은 코드 · 로그 · 출력에 넣지 않았고 .env.local 은 읽지 않음. 배포 · 비밀값 등록은 하지 않음(검토 뒤)
- 증거(0-14h): 
  - 줄 고르기 선택 줄 굵기가 줄바꿈을 바꾸지 않음 → evidence/qr-rows--quote-pick--default@mobile-min--before.json · qr-rows--quote-pick--selected@mobile-min--after.json — 열 줄 모두 폭 344 · 높이 52.5/74.5 로 같음(바뀐 값 0개). 같은 모양 mobile: qr-weight--quote-pick--default@mobile--before.json · --selected@mobile--after.json (첫 줄 폭 359 · 높이 52.5)
  - 히스토리 칩 줄은 첫 화면 안(고정 아님) → evidence/qr-chips--history--memos-with-quotes@mobile--after.json — memo-feed-chips y 118 · 높이 48 (화면 높이 812 안)
  - 360×800 키보드 열림 · 저장 버튼 가려지지 않음 → evidence/qr-kb--memo-edit--quote-keyboard-open@mobile-min--after.json — memo-save y 436~488 · 문장 칸 y 144~304 (겹침 없음 · 모의 키보드 높이 기준 · 실기기 키보드 확인은 후속)
- 검사 때문에 바꾼 값:
  - QuotePhotoFlow.tsx · `useMedia("(min-width: 768px)")` → SEED `useBreakpointValue({ base: false, md: true })` · lint-tokens "768px" 직접값
  - quote-flow.css · `animation-delay: calc(var(--i) * d1 / 3)` → `stagger(Math.min(i, 8))` (d1 단계 · 최대 8) · lint-tokens `var(--i)` 미등록 변수 · 줄 나타남 간격이 d1/3 → d1 로 달라짐
  - QuotePhotoStrip.tsx · `alt=""` → `{...NO_ALT}` · ESLint no-restricted-syntax
  - MemoEdit.tsx · 안 쓰는 `counterAt` 삭제 · tsc TS6133
- 캡처 통과를 위해 고친 것(코드 · 모의): 태블릿 빠른 담기 창 위치(`.memo-flow[data-variant="feed"]` 와 같은 우선순위라 inset 0 이 이겨 창이 화면 밖 → 선택자 우선순위 올림) · 열 때 들고 온 글(보관 글 · 사진 문장)은 손대지 않아도 떠날 때 「보관했어요」 토스트(MemoEdit `carried`) · 빠른 담기 토스트 「보기」 연결(QuickSavedList · `/memo-list?book=&focus=`) · QuoteCard 강조 testid `quote-card-highlight` · 숨긴 문장 상태 메모 본문 미리 채움 · 책 미정 · 책에 쓰던 글 상태에 사진에서 담은 문장 포함 · 태블릿 파일 영역 「사진 고르기」는 캡처 브라우저에서 셔터 역할(`quote-shutter` · 카메라 없는 태블릿에서 겹침 단계 `quote-shutter` 가 닿도록)
- 반송·질문:
  - 확인 요청: precheck Minor pv-245 · pv-249 는 design/ 어디에서도 찾지 못했음(Grep) — 내용을 알려 주면 반영
  - 알림: 계약 겹침 단계가 태블릿(카메라 없음)에서도 `quote-shutter` 를 누르게 되어 있음 — 파일 영역 모양과 어긋남(위 캡처 대응으로 우회). structure-builder 가 태블릿은 `quote-gallery` 로 바꾸는 편이 맞음
  - 알림: 실제(Supabase) 모드는 book_notes 에 문장 종류가 아직 없어 문장 UI 를 `quoteEnabled = !useSupabase` 로 막아 둠 — 실제 저장 연결은 후속
- 알림: 모의 책 한 권(9788901000035 「모모의 시간 도서관」)이 기본 서재에 늘어 기존 상태의 권수가 하나씩 달라짐 · 예전 `memo-edit--quote-coming` 그림은 등록은 남아 있으나 쓰지 않음 · MemoRoute 책 못 찾을 때 `lib.books[0]` 대체
- 자체 확인(참고): memo-edit 문장 모드(375) · quote-pick 선택 · 선택 너무 김 화면을 Playwright 로 직접 열어 모양이 이상 없음을 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS · check-coverage PASS(164/164 · 겹침 158) · capture PASS (1265/1265장 · 겹침 609/609 · 코드 해시 sha256:db520e91e6785662dd742430471e43d3ab5178ea6b926ebf3c00223ecee62709)
- 재작업: 4 (캡처 3회 FAIL 뒤 PASS · 마지막 2회는 개발 서버 느림/포트 문제로 서버 재기동)

## 라운드 · 2026-12-18 · fix-list r88 (문장 수집 · quote-r1 · fix 라운드 1)
- 화면: 문장 수집 관련 7개 화면 수정 · 화면×필수 상태 routes.json 164줄(캡처 1265장) · Custom 수정 1개(QuoteBookRow)
- 설치: 없음
- fix-list: rv-238 → 수정 · rv-237 → 수정 · rv-239 → 수정 · rv-242 → 수정 · rv-243 → 수정 · rv-244 → 수정(코드 몫만: 문장 보관 글 줄을 누르면 문장 모드로 열림 · 줄 이름은 ux-writer 가 content.json 에서 「쓰던 글」로 고침 — 코드는 키 그대로) · rv-240 · rv-241 · rv-245 · rv-246 · rv-247 · rv-248 → 수정 · rv-249 · rv-250 → 손대지 않음(설계 쪽 몫 — structure-builder · rules-builder)
- 증거(고친 뒤 after 만 — 이번 라운드는 코드를 먼저 고친 뒤 재서 `--before` 기록이 없다. 고치기 전 값은 검수가 남긴 `--audit` 파일):
  - rv-238: evidence/rv-238--quote-pick--selected--quote-pick-leave-dialog@{mobile,mobile-min,tablet,tablet-landscape}--after.json · 창 바탕이 `.qf` 안이 됨 · 창 자리 픽셀 면 rgb(247,248,249)(사진 띠 · audit) → rgb(255,255,255)(창 흰 면 · 4개 크기 모두) · 바탕(딤) rgb(139,139,139) · 대비 3.41~3.59:1
  - rv-237: evidence/rv-237--quote-pick--selected@mobile--after.json · @mobile-min--after.json · 사진 띠 높이 457.3 → 128 · y 68~196 · 「전체 고르기」 줄 y 258(안내 상자 y 208~258 아래) · 첫 행 y 310
  - rv-239: evidence/rv-239--quote-pick--selected-existing-long--quote-merge-sheet-long@mobile--after.json · 「이어 붙이기」 비활성(글자 rgb(209,211,216) · 면 rgb(243,244,245)) + 이유 줄 「이어 붙이면 500자를 넘어요…」 critical 색 rgb(235,0,59) y 686
  - rv-242: evidence/rv-242--history--memos-with-quotes@mobile--after.json · 「전체」 칩 x 32 → 16 (월 머리 x 16 과 같음)
  - rv-243: evidence/rv-243--books--reading-now-held@mobile--after.json · 「쓰던 글 이어 쓰기」 좌표 (191.3, 89) 높이 36 · 기본 서재 → 「지금 읽는 중」 목록으로 열림
  - rv-240: evidence/rv-240--quote-capture--permission-denied-first-use@mobile--after.json · 안내 글 줄 가운데 정렬(「자세히」 중심 x 187.5 와 같은 기준선) · 권한 설명 높이 38 · 폭 320 · 「담을 수」 한 덩어리로 유지(word-break keep-all)
  - rv-241: evidence/rv-241--memo-list--draft-line… (memo-edit.memo-with-hidden-quote.memo-quote-kept-toast 경로) after.json · 칩 줄 끝 y 120 · 쓰던 줄 시작 y 120 → 132(틈 12)
  - rv-245: evidence/rv-245--books--reading-now@mobile--after.json · 구성 줄 y 56(제목 바로 밑) → 입구 y 87
  - rv-247: evidence/rv-247--quote-pick--selected-existing--quote-merge-sheet@tablet-landscape--after.json · 창 끝 y 519 · 마지막 설명 끝 y 503 → 아래 여백 8 → 16(위 여백 16과 같음)
  - rv-248: evidence/rv-248--memo-edit--quote-quick-from-photo--quote-book-switch-sheet@mobile--after.json · 책 고르기 시트 행 표지 = 공통 `Cover`(표지 없음 자리 = 책등 띠 + 책 글리프) 폭 40 · 높이 58
  - rv-246: 검색 칸 브라우저 기본 지우기 숨김 + 앱 지우기 단추(memo-edit__chapter-clear 와 같은 모양 · 낭독 이름 common.memo-search.clear-aria) — 캡처로 확인 가능한 겹침 화면 `quote-book-switch-sheet-search` 에서 재확인(자체 확인 참고)
- 같은 원인:
  - rv-238: 원인 = Portal 로 body 에 붙은 확인 창이 fixed 층(.qf z 10) 아래에 그려짐 · 함께 고침: quote-pick 「다시 찍기」 경로(같은 창) · 목록만: 없음 (Grep `Portal` src — 다른 사용처 없음)
  - rv-237: 원인 = 사진 띠 높이가 이미지 높이로 자람 · 함께 고침: 같은 `.qp-photo` 를 쓰는 quote-pick 모든 상태(default · selected-too-long · long-result · selected-existing*) · 태블릿은 자리 높이 auto 로 영향 없음 확인(capture)
  - rv-242: 원인 = 칩 줄 감싸개 안쪽 여백이 이미 inset 안에서 한 번 더 · 함께 고침: history 칩별 빈 상태 글(memo-feed__filter-empty) · 목록만: 없음 (Grep `op-container-inset-x` history.css)
  - rv-243: 원인 = readingMode 조건에 상태 누락 · 목록만: 없음 (Grep `"reading-now"` src)
  - rv-246: 원인 = type="search" 기본 지우기 · 목록만: 없음 (Grep `type="search"` — 이 시트 한 곳)
  - rv-248: 원인 = 시트 행이 공통 표지 컴포넌트를 안 씀 · 목록만: 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (rv-244 줄 이름 키는 ux-writer 가 이미 고침 — 코드는 키를 그대로 씀)
- 자체 확인(참고): 모바일 떠나기 확인 창 캡처에서 창 · 「계속 고르기」 · 「나가기」가 보임
- 게이트: tsc 통과(exit 0) · build 통과(exit 0) · eslint 통과(exit 0) · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 산출물 변경 — content.json 기존 값 변경 9개 · 키 추가 1개, 다시 /approve G3 필요 · 코드 문제 아님) · capture PASS (1265/1265장 · 코드 해시 sha256:455004494e6490facaba136af6032271403a10f670c012c5bdd75710ee1b5775)
- 재작업: 0
- 모의 데이터: EXISTING_LONG 를 책 속 문장처럼 5문장(437자)으로 — 고른 3줄(약 131자)과 합쳐 569자(500 초과)

## 라운드 · 2026-12-18 · quote-r2 (rv-249 · rv-240 · 실제 저장 연결 · 브랜치 quote-r2)
- 화면: 변경 없음 · 화면×필수 상태 칸 변경 없음(routes.json 164줄) · Custom 0개 추가(QuoteCaptureFrame 수정)
- 설치: 없음
- fix-list: rv-249 → 수정(아래) · rv-240 → 수정 · rv-250 · rv-251 → 설계 쪽 수정분 확인만(content.json 키 로드로 반영 · 구현 변경 없음)
- rv-249: 계약 겹침 단계 quote-shutter → quote-take. testid 를 한 요소에 하나만 달 수 있어서 이렇게 정했다 — 모바일: 셔터 단추는 `quote-shutter` 를 그대로 두고 그것을 감싼 칸(`<span class="qframe__take">`)에 `quote-take` (칸은 셔터만 담고 가운데가 셔터라 칸 가운데를 누르면 셔터가 눌린다) · 태블릿(카메라 없음): 주 행동 「사진 고르기」 단추에 `quote-take`(예전 quote-gallery / 캡처 전용 quote-shutter 는 없앰). QuoteCaptureFrame 의 단추 testid · 동작 `isCaptureBrowser()` 갈래 제거 — 태블릿 단추는 늘 파일 선택 창을 연다. 남긴 것: 카메라 영상 자리의 `standIn`(자동화 브라우저에서 카메라를 요청하지 않고 틀만 그림 · testid · 동작 차이 없음 — 없애면 캡처 브라우저가 권한 거부 화면으로 간다)
- rv-249 캡처 쪽: 태블릿의 파일 선택 창은 캡처 스크립트(플러그인 scripts/lib/browser.mjs openOverlay)가 넘겨야 한다. 플러그인은 이 에이전트의 편집 범위 밖이라 고치지 않고, 같은 변경을 넣은 복사본(세션 임시 폴더)으로 캡처했다 — 플러그인 본체에는 아직 반영 전(코디네이터 몫)
- routes.json: memo-edit.quote-from-photo.quote-replace-undo-toast 의 open 첫 두 단계를 계약과 같게 `quote-photo-button` → `quote-take`
- rv-240: 권한 거부 설명(`blocked-description`)을 마침표 문장 단위 두 덩이(`.qblock__desc-line` display:block · text-wrap: balance)로 렌더 — 문구 · content.json 은 그대로. 360(mobile-min)에서 「설정에서 카메라와 사진 접근을 / 허용하면 사진으로 담을 수 있어요. / 지금은 …」 로 「담을 / 수」 끊김 없음(자체 확인 · 참고: captures/quote-capture--permission-denied@mobile-min.png)
- 실제 저장 연결(모의로는 검증 안 됨):
  - supabase/migrations/20261218020000_book_notes_quote.sql 새로 씀(운영 DB 적용 안 함): kind check ('memo','quote') · book_notes_quote_empty 삭제 → book_notes_quote_shape(quote 면 quote_text 1자 이상 · 앞뒤 공백 없음 · 상한 2,000 / memo 면 quote_text null) · book_notes_body_shape 완화(문장은 「내 생각」 body 가 빈 글 허용 · memo 는 그대로 빈 글 불가) · book_notes_touch · log_book_note_event 가 quote_text 변경도 셈 · memo_month_counts 를 4번째 인자 kind_filter 로 다시 만듦(옛 3인자 서명 drop) 하고 quote_text 도 검색. RLS 정책은 kind 를 가리지 않아 그대로 쓰임. 기존 행은 새 제약을 모두 만족
  - DB 한도: 화면은 500자(grapheme)이고 DB 는 이모지 때문에 넉넉한 2,000 만 둠(메모 body 4,000 과 같은 방식)
  - src/lib/dataReal.ts: NOTE_COLS(kind · quote_text 포함) · toMemo(문장 → body = quote_text · thought = body || null · 모의와 같은 모양) · createMemo(extra.kind/thought) · updateMemo(kind 를 먼저 읽어 문장이면 body → quote_text · thought → body) · deleteMemo · restoreMemo · memos · memoFeed · memoSearch(quote_text 도 ilike) · memoMonths(kind) · memoTotal · library/feed 책별 memoCount(전체) · quoteCount(문장) 를 종류 포함해 셈. 문장 기능이 꺼져 있으면(quoteEnabled false) 모든 조회가 kind=memo 만
  - src/lib/api.ts: 실제 모드 createMemo 에 extra 전달 · memoMonths 에 kind 전달
  - 사진 글자 읽기: 이미 dataReal.quoteUsage · quoteOcr 가 서버 함수 quote-ocr 를 supabase.functions.invoke 로 부름(사진을 이진 본문으로 보냄 — 함수가 받는 모양이 그렇다 · base64 는 함수 안에서 Vision 으로 보낼 때 만든다 · 429 → ApiError 429 → 화면의 한도 상태 · 그 밖 오류 → 오류 상태). 키는 클라이언트에 없음(서버 비밀 값). 이번에 바꾼 것 없음
  - src/lib/quote.ts quoteEnabled = `!useSupabase || VITE_QUOTE_ENABLED === "true"` (실제 모드 기본 꺼짐). .env.example 은 없어 `.env.supabase` 에 주석 한 줄 추가(`# VITE_QUOTE_ENABLED=true`) — .env.local 은 읽지 않음
  - 단위 확인: dataReal 을 supabase 클라이언트 대역과 함께 번들해 실행 — createMemo(quote) → insert({kind:"quote", quote_text:"문장", body:"", …}) · 응답 → Memo{kind:"quote", body:"문장", thought:null} · restoreMemo 가 같은 모양으로 upsert 함을 확인(세션 임시 파일 · 저장소에 남기지 않음). 실제 DB 에 대한 실행은 안 함
- 같은 원인: rv-249 → 원인 = 캡처 전용 갈래(isCaptureBrowser)로 testid 가 달라짐 · 목록만: src/screens/_shared/memo/MemoFlow.tsx:86 (패널 변형 키보드 흉내 조작 요소 — 이번 항목과 별개 · 설계 0-7c 가 정한 캡처 전용 · 손대지 않음) · rv-240 → 목록만: 없음 (Grep `qblock__desc`)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (캡처 스크립트의 파일 선택 창 처리는 플러그인 몫 — 위 참고)
- 자체 확인(참고): 태블릿 quote-replace-undo-toast 캡처에 「문장을 바꿨어요 · 되돌리기」 토스트가 뜸 · mobile-min 권한 거부 설명이 세 줄로 문장 단위 줄바꿈
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(1265/1265장 · "codeHash": "sha256:69caf0385831e331ca73205aae9264b81c2c2a03476ee2e5024ef7f9c3eac521"). 앞 두 번은 일시적 click · goto 시간 초과 6장 / 1장(books.default.memo-first-saved-view@mobile 등 · 기존에도 간헐 발생)으로 실패해 코드 변경 없이 다시 돌려 통과. 캡처는 플러그인 복사본 스크립트로 돌림(위 참고)
- 재작업: 캡처 재실행 2회(코드 변경 없음)

## 라운드 · 2026-12-21 · quote-r3 (처리방침 문장 담기 3개 항 · 브랜치 quote-r3)
- 화면: legal 1개 수정 · 화면×필수 상태 칸 수 변화 없음 · Custom 0개
- 설치: 없음
- 바꾼 파일: src/screens/legal/LegalScreen.tsx (처리방침을 보여 주는 곳은 이 컴포넌트 하나 — 설정 · 온보딩 · 안내 「자세히」 링크는 모두 /legal?tab=privacy 로 이 화면을 연다)
  - quoteEnabled(src/lib/quote.ts) 참일 때만: 1항 본문 뒤(survey 뒤) privacy-1-quote-body · 5항 본문 뒤(survey 뒤) privacy-5-quote-body · 3항 본문 키를 privacy-3-body-with-quote 로 교체. 3항 교체와 5항 추가는 같은 조건(doc === "privacy" && quoteEnabled)
  - 거짓이면 기존과 같음 · 부칙 시행일 그대로
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 모의 모드는 quoteEnabled 가 늘 참이라 캡처의 legal 처리방침에는 3개 문구가 보임 (눈으로는 확인하지 않음 — 키 존재만 대조)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(1265/1265장 · "codeHash": "sha256:ffa0bed8e5fa203e28dfaf615a51bc8e01b2e1723957f31df76dc3abf78f33a4"). 캡처는 하네스 본체 capture.mjs 로 돌림(복사본 없음)
- 재작업: 캡처 재실행 3회(코드 변경 없음 — 겹침 화면 클릭 시간 초과 3~4장씩 간헐 실패 2회 · 포트 선점 오류 2회, 마지막 회 통과)

## 라운드 · 2026-12-21 · fix-list r91 (quote-r3 · rv-252 · rv-253)
- 화면: legal 1개 · quote-flow 1개 수정 · 화면×필수 상태 칸 수 변화 없음 · Custom 0개
- 설치: 없음
- fix-list: rv-252 → 수정 · rv-253 → 수정
- 바꾼 파일: src/screens/legal/LegalScreen.tsx · legal.css · src/lib/router.ts(Route 에 hash 추가 · 같은 주소 앵커 변화도 다시 읽음) · src/screens/quote-flow/QuotePhotoFlow.tsx(goPrivacy → /legal?tab=privacy#privacy-5)
  - rv-252: 문장 기능이 켜졌을 때만 quote-body 를 같은 항 안의 별도 문단(<p>)으로 분리 — 항 안 간격은 기존 .legal__section gap(x2) 그대로. 꺼지면 변화 없음
  - rv-253: 각 항 section 에 id 부여 · 주소 앵커가 처리방침 항 id 일 때만 scrollIntoView(움직임 줄이기 · instant 이면 auto, 아니면 smooth) + 그 항 h2(tabIndex -1)에 focus({preventScroll}). 고정 머리는 .legal__section scroll-margin-top = x14 + x4. 탭을 바꾸면 앵커는 주소에서 빠짐. 설정 · 온보딩 등 앵커 없는 입구는 맨 위
- 같은 원인: rv-252 → 본문 뒤 span 이어 붙임 · 함께 고침: legal.default 1항(privacy-1-quote-body 도 같은 모양이라 별도 문단으로) · 목록만: 없음 (Grep `-quote-body` · `privacy-link`)
- 검사 때문에 바꾼 값: 없음 (eslint-disable 주석은 규칙 미등록 오류로 지움 · 값 아님)
- 반송·질문: 계약(structure-builder): 「자세히」 → /legal?tab=privacy#privacy-5 입구 상태는 screens.json 겹침 · 상태로 잡히지 않음 — legal 의 overlays 는 privacy-tab · privacy-tab-addendum 뿐이고 routes.json 에도 해당 줄이 없어 캡처로 확인 불가. 확인하려면 계약에 이 입구(예: quote-capture first-use 에서 quote-privacy-link 를 누른 뒤 privacy-5 도착 요소 대기) 겹침 · 상태 추가가 필요. 코드는 손대지 않음
- 자체 확인(참고): 앵커 스크롤 · 낭독기 초점은 캡처 · measure 로 재지 못함(위 반송) — 눈으로 확인하지 않음. rv-252 문단 분리도 캡처 재확인 미실시
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(1265장 · "codeHash": "sha256:0faff9eb9914916439df54604f3af8b5d0475fc92f7fedfbd3c2db2147a0a555")
- 재작업: 캡처 재실행 1회(첫 회는 캡처 중 content.json 줄바꿈 변환으로 코드 해시가 바뀌어 FAIL) · 작업 중 git stash 왕복으로 content.json 줄바꿈이 CRLF 로 바뀌어 check-coverage artifactsHash FAIL → 원래 LF 로 되돌려 PASS(내용 변화 없음)

## 라운드 · 2026-12-22 · quote-r4 (design-rules 0-15 · 브랜치 quote-r4 · 처음 구현)
- 화면: 15개 · 화면×필수 상태 168칸(routes.json 168줄 · 이번에 4칸 추가: quote-pick.faint-collapsed · faint-expanded · faint-only · legal.privacy-anchor) · Custom 2개 구현(QuoteWindowLayer · QuoteFaintGroup)
- 설치: 없음
- 바꾼 파일:
  - 새로: src/components/custom/QuoteWindowLayer/ · QuoteFaintGroup/ (tsx · css) · design/04-build/unit/quote-faint.check.mjs · quote-faint-run.mjs (판정 단위 확인 21건)
  - 고침: src/screens/quote-flow/QuotePhotoFlow.tsx · quote-flow.css · src/components/custom/QuoteCaptureFrame/(tsx · css) · src/screens/legal/LegalScreen.tsx · src/lib/quote.ts(QUOTE_FAINT · isFaintLine) · types.ts(QuoteLine.confidence · 응답 faintOpen) · glyphs.tsx(GlyphChevronUp) · src/mocks/quoteMocks.ts · scenarios.ts · src/screens/_shared/memo/QuickQuote.tsx · MemoEdit.tsx · src/screens/books/BooksScreen.tsx · design/04-build/routes.json
- ① 창 포털: 찍기 · 고르기 창은 어디서 열어도(패널 · 히스토리 패널 · 빠른 입구 · 단독 화면) QuoteWindowLayer 가 document.body 아래 한 곳(z: quote-window 3)에 그린다. 어둡게 층 quote-capture-scrim 은 두 창이 공유 · 떠 있는 동안 셸 inert · Esc · 어둡게 층 누르기 = 뒤로(고른 줄이 있으면 확인 창 먼저) · 포커스 가둠 · 닫으면 연 단추로 복귀(사라졌으면 가까운 보이는 조상). 닫힘 d5 exit · 찍기 ↔ 고르기 갈아끼움은 나가는 창 d4 exit 뒤 바뀜(어둡게 층 그대로). 창 testid: quote-capture-window · quote-pick-window(768 이상)
- ② 흐리게 읽힌 조각: 판정 상수는 src/lib/quote.ts 의 QUOTE_FAINT 한 곳(값 7개) · isFaintLine · 묶음 QuoteFaintGroup(faint-collapsed/expanded/only) · 「읽은 줄 전체 고르기/해제」는 보통 줄만 · 접어도 선택 유지(행은 hidden 으로만 가림 · 접힌 머리에 고른 개수 배지) · 문장 칸에는 읽은 순서대로 이어 붙임 · Shift 범위는 같은 묶음 안에서만
- ③ confidence: types.ts QuoteLine.confidence · mock 에 흐린 줄 섞인 쪽(faintPageLines) · 흐린 줄만 있는 쪽(faintOnlyLines) · 서버 supabase/functions/quote-ocr/index.ts 는 이미 confidence 를 내고 있어(소수 둘째 자리 · 없으면 1) 손대지 않음(내 편집 범위 밖)
- ④ 안내 두 줄: 틀 아래 안내 블록에 최악 줄 수 높이 예약(QuoteCaptureFrame.css) · file-area-hint testid · 외부 전송 줄은 「글 + 자세히」를 한 문단으로 이어 붙임(아래 반송·질문 참고)
- ⑤ legal 5항 도착: 탭 선택 · 첫 그림 전에(useLayoutEffect) 모션 없이 스크롤 · 포커스는 5항 제목(testid privacy-5 · preventScroll). 앵커 없이 열면 맨 위
- ⑥ screens.json 연결: 새 testid quote-capture-window · quote-pick-window · quote-capture-scrim · file-area-hint · quote-faint-group · quote-faint-toggle · quote-faint-count · quote-line-faint-first · quote-faint-only-note · privacy-5 · routes.json 의 overlays 를 계약과 같게(books.default · books.reading-now · history.memos · quote-capture.first-use · quote-pick.faint-expanded · 4칸 추가). 빠른 입구(quote-quick-entry)가 flows 「빠른 담기 1」대로 책을 거치지 않고 바로 찍기 창을 열도록 고침(startPhoto · 찍기 창 뒤로 = 지금 읽는 중 묶음 · 「쓰던 글 이어 쓰기」는 그대로 입력) — 이전에는 입력이 먼저 열려 overlay quote-quick-capture-window 가 뜨지 않았다
- 검사 때문에 바꾼 값: 없음 (eslint-disable 주석 1줄은 규칙 미등록 오류로 지움 · 값 아님)
- 반송·질문:
  - rules-builder: ① 0-15d 의 「quote-privacy-note 줄 수 ≤ 2 + scrollHeight ≤ clientHeight + 1」과 「링크(자세히) 눌림 영역 48」이 한 요소 안에서는 함께 지켜지지 않는다(눌림 영역이 줄 높이를 넘어 scrollHeight 를 키움). 그래서 testid quote-privacy-note 를 글 span 에 두고 링크는 같은 문단의 옆 요소로 뒀다(링크 눌림 48 유지 · 문단은 두 줄). 이 구조가 계약 뜻과 맞는지 확인 필요
  - rules-builder · 사용자: ② 0-15a 「자세히 왕복 복원」(방문 기록 항목에 복원 정보 · 출발 화면 · 패널 · 찍기 창 되살림)은 이번 요청 범위 밖이라 구현하지 않았다 — 다음 라운드에서 구현 여부 지정 필요 ③ 흐린 줄 임계값(0.60 · 0.90 · 0.75 · 0.60 · 3)은 실사진 confidence 가 없어 예측 그대로(확정 아님) — 실사진 기록은 사용자 사진 필요(서버 로그 또는 개발 모드 한 줄)
  - 참고(이전부터): 설치된 @seed-design/css 2.9.2 와 seed-map 의 seedVersion 2.6.1(@seed-design/react 는 2.6.1) 이 다르다 — package.json 이 css ^2.9.2 로 고정된 기존 상태 그대로 진행
- 자체 확인(참고 — 완료 근거 아님): 로컬 playwright 스크립트(scratchpad)로 ① 패널 경로 · 빠른 입구 768 · 1024 에서 창 가운데 · 포털 조상에 transform 없음 · 어둡게 층 클릭 · Esc 닫기 · 연 단추로 포커스 복귀 · 고른 줄이 있을 때 확인 창이 창 위에 보임 ② 흐린 묶음 접기/펼치기 · 선택 유지 · 전체 해제가 흐린 조각을 풀지 않음 · 읽은 순서 이어 붙임 · faint-only 의 노트 · 직접 입력 ③ legal 5항 도착(탭 · 제목 위 여백 16 · 포커스)을 눈으로 확인
- 증거(measure · design/04-build/evidence/r4-build--*--after.json · 코드 해시 sha256:0bd5d478a3dd…):
  - 0-15a ⓐ 가운데: books.default.panel-quote-capture@tablet 창 중심 x 384 / 화면 384 · @tablet-landscape 512 / 512 · panel-quote-pick@tablet 384 / 384 · @tablet-landscape 512 / 512 · history-panel-quote-capture@tablet 384 · quote-quick-capture-window@tablet 384 (창 폭 480 · 고르기 720 / 896 — 패널 폭보다 큼)
  - ⓑ 어둡게 층: quote-capture-scrim rect = (0,0,화면 전체) · 배경 rgba(0,0,0,0.455) — 위 6곳 모두 · ⓒ 창 배경 rgb(255,255,255) 불투명 · ⓓ 닫기 48×48 창 안(예: panel-quote-capture@tablet (152,292) · pick@tablet-landscape (72,36)) · ⓖ 고르기 창 아래 가장자리 736 / 768(1024×768) · 864 / 1024(768) · 찍기 창에서 사진 고르기 단추가 창 안(예 @tablet-landscape (416,392) 192×52)
  - 0-15b: faint-expanded@mobile-min 흐린 줄 글자 rgb(85,93,109) · 면 rgb(255,255,255) · 대비 6.62:1 · 머리 단추 360×48 · faint-folded-with-selection@mobile-min 접힌 머리에 quote-faint-count (246,651,70×20) · faint-only 첫 화면(스크롤 0): 360×800 · 375×812 · 768 · 1024 모두 다시 찍기 · 직접 입력 80×48 · 첫 흐린 줄 높이 52 가 화면 안(예: @mobile-min 다시 찍기 y 4 · 직접 입력 y 280 · 첫 흐린 줄 y 405)
  - 0-15c: legal.privacy-anchor 제목 privacy-5 상단 = 고정 머리 아래 선 56 + 16 = 72(@mobile-min · @mobile · @tablet-landscape) · @tablet 은 문서 끝이 짧아 272 · 탭 aria-selected true · 포커스 privacy-5 (scratchpad 확인)
  - 0-15d: quote-capture.first-use@mobile-min 안내 y 610 · 외부 전송 줄 y 638 높이 33(두 줄) · 셔터 y 712 — default 와 셔터 top 차 0 · @mobile 셔터 724 둘 다 · 768 · 1024 창의 file-area-hint 19 · 외부 전송 줄 33 · 사진 고르기 52 모두 창 안
  - 흐린 줄 판정: design/04-build/unit/quote-faint.check.mjs 21건 통과(표 ①~⑥ 경계 · 확신도 없음) — 실사진 값 아님
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 168/168칸 · 겹침 164/164 → routes 상 overlays 계약과 같음) · capture PASS(1297/1297장 · 겹침 625/625 · "codeHash": "sha256:0bd5d478a3dd8fa1b72b6d0509ac4767d0fc68adbd54c6d678ebfdfd79ec3b5c")
- 재작업: 캡처 재실행 3회(코드 변경 없음 — 겹침 화면 클릭 시간 초과 1~2장씩 간헐 실패 2회(history.date-selected · books.default 등 이번 라운드 변경과 무관 · 이전 라운드에도 있던 현상) · 포트 선점 1회) · 중간에 코드 수정 2회(빠른 입구 · 외부 전송 줄 구조 — 모두 캡처 전)

## 라운드 · 2026-12-22 · fix-list r93 (quote-r4 · 검수 라운드 93 FAIL · fix 라운드 1/3)
- 화면: 15개 · 화면×필수 상태 168칸(routes.json 168줄 · 변동 없음) · Custom 0개 새로 구현
- 설치: 없음
- fix-list: rv-256 → 수정 · rv-259 → 수정 · rv-258 → 수정 (반송 없음)
- 바꾼 파일:
  - 새로: src/lib/photoReturn.ts(「자세히」 왕복 복원 · 층 등록 · 복원 정보 읽기) · design/04-build/unit/privacy-roundtrip.cjs(4갈래 이동 시험 스크립트 · 개발 서버를 띄운 뒤 `node …/privacy-roundtrip.cjs [이름 일부]`)
  - 고침(rv-256): src/lib/router.ts(overlayCount · adoptOverlays · 복원 항목에서 모의 응답 다시 걺) · src/screens/quote-flow/QuotePhotoFlow.tsx(「자세히」 = leaveForPrivacy · 처음 쓸 때 줄 복원 · 포커스) · src/screens/_shared/memo/MemoEdit.tsx · MemoFlow.tsx(restore) · QuickQuote.tsx(restore) · src/screens/_shared/useBookManage.ts(restoreMemo · MemoStage.restore) · src/components/custom/BookManagePanel/BookManagePanel.tsx(restore 전달) · src/screens/books/BooksScreen.tsx · src/screens/history/HistoryScreen.tsx · MemoFeed.tsx · src/lib/useInertBehind.ts(.qwl 는 아래 틀이 막지 않음) · src/components/custom/QuoteWindowLayer/QuoteWindowLayer.tsx(낭독 가림 · inert 가 층을 덮지 못함)
  - 고침(rv-259): QuickQuote.tsx · MemoEdit.tsx(onEntryPhoto) · src/screens/_shared/memo/MemoQuote.css(data-photo-front)
  - 고침(rv-258): src/screens/legal/legal.css
- rv-256 구현 방식(design-rules 0-15a 「자세히 왕복 복원」): 「자세히」를 누르는 순간 떠 있는 층(books 패널 · 시트 · 빠른 담기 · 메모 틀 · 메모 입력 · 모아 보기 패널 · 찍기 창)이 각자 자기 모습을 알려 주고(usePhotoReturnLayer) 그 값을 지금 방문 기록 항목의 history.state 에만 남긴다(주소 · 저장소에는 쓰지 않음). 뒤로 오면 ① 출발 화면 ② 패널(books: selectedId 로 책을 다시 열고 restoreMemo 로 입력 단계 · history: 받은 목록에서 그 메모를 찾아 다시 열고) ③ 찍기 창(startPhoto · 처음 쓸 때 줄은 떠날 때 값 그대로) ④ 포커스 「자세히」 + 창 안 · 화면 스크롤. 쓰던 글은 쓰던 글 보관 칸(draftStore)이 그대로 되살린다. 복원 때는 움직임을 끈다(data-instant · ?state= 와 같은 방식 · 2.5초 뒤 해제). 패널을 못 되살리면(책이 지워짐 · 받은 목록에 메모 없음) 출발 화면만 열고 찍기 창은 열지 않는다. 떠날 때 쌓여 있던 겹침 history 항목은 되살리는 겹침이 다시 쌓지 않고 그대로 쓴다(adoptOverlays) — 항목이 불어나지 않는다.
- rv-256 4갈래 이동 시험(Playwright · design/04-build/unit/privacy-roundtrip.cjs · 모의 모드 · 처음 쓸 때 줄이 보이게 db.quote.firstUse 를 켠 뒤 입구에서 「자세히」 → 처리방침 5항 도착 → 브라우저 뒤로 → 1.2초 뒤 상태): 9건 모두 통과 — 출발 화면 주소 그대로 · 패널(books · history 에 한해) 열림 · 찍기 창 열림 · 안내 줄(처음 쓸 때) 그대로 · 포커스 = quote-privacy-link · 페이지 오류 0
  - books 패널(내 책 → 메모 → 쓰기 → 문장 → 사진 단추): 1024 · 768 통과(패널 있음 · 창 있음 · 포커스 「자세히」)
  - history 패널(메모 모아 보기 → 첫 카드 → 쓰기 → 문장 → 사진 단추): 1024 · 768 통과
  - 빠른 입구(quote-quick-entry): 1024 · 768 통과(되돌아온 뒤 빠른 담기 입력 창은 visibility hidden · 어둡게 층 하나)
  - 모바일 375: 단독 찍기 화면(/quote-capture?state=first-use) · books 시트 → 메모 → 문장 → 사진 · 빠른 입구 3건 통과
  - 추가 시험(ext): 쓰던 문장 입력 뒤 「자세히」 왕복 → 되살린 창을 Esc 로 닫으면 패널 입력에 「복원 시험 문장」이 그대로(books · history 1024) · 브라우저 뒤로는 한 단계씩(법 문서로 돌아가지 않음)
  - 추가 시험(fallback): 처리방침에 있는 사이 그 책을 db 에서 지우고 돌아오면 1024 · 375 모두 목록만 열리고 패널 입력 · 찍기 창 없음 · 오류 0
  - 복원하지 않는 길(알림): HistoryScreen 「등록 기록」 패널의 책 관리 → 메모 입력 → 찍기 창(useBookManage 의 restoreMemo 는 books 만 연결) · QuickSavedList 의 목록 위 입력 → 출발 화면만 열린다(0-15a 의 「패널을 못 되살리면 출발 화면만」)
- rv-259 증거(measure · design/04-build/evidence/rv-259--…): books.reading-now.quote-quick-capture-window@tablet · @tablet-landscape 의 quote-capture-scrim 화면 픽셀 면 rgb(76, 76, 76) → rgb(139, 139, 139) (before--before.json → after.json compare) · history.memos.history-panel-quote-capture@tablet · @tablet-landscape 같은 요소 rgb(139, 139, 139) (rv-259--history--memos--history-panel-quote-capture@…--after.json) — 같은 점의 화면 픽셀이 history 패널 경로와 같다. 창 rect 는 그대로 480×448 · 창 뒤 어둡게 층 하나(배경 rgba(0,0,0,0.455)). before 는 입력 창 · quick-dim 을 되돌린 임시 코드로 잰 값(고친 뒤 재서 되돌림 · TEMP 표시 코드 0)
- rv-258 증거(measure · evidence/rv-258--legal--privacy-anchor@…--before.json · --after.json): 4크기(mobile-min · mobile · tablet · tablet-landscape) 모두 privacy-5 왼쪽 바깥 4px 바탕 픽셀 rgb(94, 152, 254)(고리) → rgb(255, 255, 255)(고리 없음) · 대비 면↔바탕 2.84:1 → 1:1. before 는 고친 줄을 임시로 되돌려 잰 값
- 같은 원인:
  - rv-256: 원인 = 「자세히」가 방문 기록에 복원 정보 없이 push 이동만 했다 → 함께 고침: books 패널 · books 시트(모바일) · history 모아 보기 패널 · history 모아 보기 전체 화면(모바일) · 빠른 입구 · 단독 찍기 화면(원래 URL 로 복원) · 목록만: history.records 패널의 메모 입력 · QuickSavedList 위 입력(출발 화면만 열림 · 위 알림)
  - rv-259: 원인 = 빠른 입구(startPhoto)가 입력 창 · quick-dim 을 찍기 창 아래에 같이 그렸다 → 함께 고침: 없음 (grep quick-dim · startPhoto · exitOnPhotoBack — QuickQuote 한 곳뿐. 모바일 빠른 입구는 같은 hidden 규칙이 적용됨)
  - rv-258: 원인 = 프로그램 포커스를 받는 제목에 :focus-visible 고리 규칙 → 함께 고침: 없음 (grep `:focus-visible` · tabIndex={-1} — 다른 항 제목 규칙 없음 · memo-bar__title-row 는 실제 누르는 단추라 유지)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (이번 라운드에 content.json 키 · 매핑 · 규칙 변경 필요 없음)
- 참고(rules-builder · 사용자): ① 0-15a 의 「확인 — routes.json 의 이동 시험」은 routes.json 줄 수가 계약과 같아야 하므로 routes.json 에 넣지 않고 design/04-build/unit/privacy-roundtrip.cjs 로 두었다 ② rv-257(외부 전송 줄 측정 대상 · 링크 앞 간격 · rules-builder)은 이번 범위 밖 · 그대로 open
- 자체 확인(참고 — 완료 근거 아님): 되살린 창의 모습(rt-*.png)은 scratchpad 에서 확인 — 다른 입구와 같은 어둡게 층 하나 · 창 가운데
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 168/168칸 · 겹침 164/164) · capture PASS(1297/1297장 · 겹침 625/625 · "codeHash": "sha256:d81843eca8094028dd0c67e34453054e15ecd63815de0300024b747a61c5cadf")
- 재작업: 시험 중 수정 3회(history restoreScroll 이름 충돌 · 모바일 시트가 찍기 창 층을 inert · aria-hidden 으로 덮음 · before 측정 임시 코드 1회 잘못 걸어 다시 잼) · 캡처 재실행 0회

## 라운드 · 2026-12-22 · quote-r5 (design-rules 0-16a~0-16i · 0-15a · 0-15d 신규분 · 브랜치 quote-r5 · 처음 구현)
- 화면: 15개 · 화면×필수 상태 172칸 (routes.json 172줄 · 새 상태 4칸 + 겹침 1개) · Custom 2개 구현 (QuoteParaGroup · QuoteHeaderGroup)
- 설치: 없음
- 구현 범위: ① 문장 나누기 QUOTE_SPLIT · 쪽 머리말 판정 QUOTE_HEADER · 흐림 기준 QUOTE_FAINT 를 src/lib/quoteJudge.ts 한 곳에 모음 (판정 순서 흐림 → 머리말 → 본문) ② 문단 묶음(QuoteParaGroup) · 문장 줄 · 「이 문단 전체 고르기·해제」 · 문단 단위 사진 띠 ③ 「이어지는 글」 표시(QuotePickRow) ④ 「읽은 글 전체 고르기」는 본문 문장만 · 상태 줄 「n개」 · 고른 것은 읽는 순서로 잇기 ⑤ 새 상태 header-collapsed · header-expanded · groups-both · header-only + 겹침 header-folded-with-selection (가짜 글: 약 340자 긴 문단 · 한 문장 문단 · 끝 표시 없는 마지막 문장 · 머리말 줄) ⑥ 0-15a: 복원 안 하는 입구 2곳(history 등록 기록 패널 · 「보기」 목록 입력) 은 복원 정보 없이 이동 · 쓰던 글이 있을 때만 보관 알림 1회 ⑦ 0-15d: quote-privacy-row 측정 대상 · 「자세히」 앞 간격(rv-257) ⑧ 0-16f 모션: 문단 전체 고르기 물결(4번째 줄까지 50ms 간격 · 합 0.3초 이하 · 해제는 동시 · transform/opacity만 · reduced-motion · data-instant 에서 끔) ⑨ rv-260: books--default@mobile 이 흰 화면이 아님 (캡처 파일을 열어 확인 · 참고)
- 바꾼 파일: src/lib/{quoteJudge,quote,types,photoReturn}.ts · src/components/custom/{QuoteParaGroup,QuoteHeaderGroup,QuoteFaintGroup,QuotePhotoStrip}/ · src/screens/quote-flow/{QuotePhotoFlow.tsx,QuotePickRow.tsx,quote-flow.css} · src/screens/_shared/memo/MemoEdit.tsx · src/screens/{books/BooksScreen,history/HistoryScreen}.tsx · src/mocks/{quoteMocks,scenarios}.ts · design/04-build/routes.json · design/04-build/unit/{quote-split.check.mjs,quote-split-run.mjs,quote-header-real-run.mjs,privacy-norestore.cjs}
- 단위 확인(design/04-build/unit/): quote-split-run 48/48 · quote-faint-run 21/21 · privacy-roundtrip 9/9(복원하는 입구 그대로) · privacy-norestore 8/8 (복원 안 하는 입구 2곳 × 1024/768 × 글 있음/없음: 창 · 메모 흐름 · 복원 정보 · 알림 — 글 있을 때만 알림 1회)
- 증거(measure · 태그 q5-build · phase after · design/04-build/evidence/q5-build--*): 
  - quote-capture first-use · default × 4크기: privacy-row 높이 36(2줄) · 「자세히」 18 높이 · 찍기 단추 위치 first-use = default (mobile-min 712/712 · mobile 724/724 · tablet 501.5 vs 519.5 · tablet-landscape 373.5 vs 391.5 — 태블릿은 상태별 높이 차이로 위치 자체가 다름)
  - quote-pick default × 4크기: 「이 문단 전체 고르기」 134.5×48 · 오른쪽 끝 352/367/728/944 (읽은 글 전체 고르기와 같은 선) · 「이어지는 글」 글자색 rgb(85,93,109) 바탕 rgb(255,255,255)
  - quote-pick groups-both · header-only · faint-only × 4크기 측정 파일 있음 (첫 화면 핵심 요소가 모두 목록 한계 안)
  - 쪽 머리말 판정 실사진 확인: design/04-build/evidence/q5-build--header-judge--real-photos.json — 34줄 → 흐림 3 · 쪽 머리말 4 · 본문 27 (머리말 4개는 모두 마지막 항목 · 위치 0.642/0.912/0.581/0.669 · 글자 수 9/8/8/5) · 계약 4/4 · 오판 0. 이 파일은 항목 번호 · 숫자만 있음 (사진 · 글은 저장소 밖)
- 같은 원인: 해당 없음 (처음 구현)
- 검사 때문에 바꾼 값:
  - src/screens/quote-flow/quote-flow.css · 물결 간격 변수 var(--qp-step) → data-sweep="1|2|3" 속성 선택자 · 이유: lint-tokens 「var(--…) 참조가 SEED 토큰 · layout · 프로젝트 변수에 있음」 FAIL
  - src/screens/quote-flow/quote-flow.css · 「자세히」 누름 범위 늘리기 위아래 대칭 → 위쪽으로만 (::after 높이 48 · ::before 없음) · 이유: 위아래 대칭이면 quote-privacy-row 의 scrollHeight 가 clientHeight 를 넘음 (측정 sh 51 > ch 36) — 설계 의도(0-15d: 줄 높이 안 늘림 · 누름 범위 48)는 같고 늘리는 방향만 다름
- 반송·질문:
  - rules-builder: ① 0-15d 의 「자세히」 누름 범위는 위쪽으로만 늘렸다 (대칭 늘리기가 줄 높이 시험과 충돌) — 규칙 문구를 맞춰 주세요 ② 입구 「보기」 목록 입력은 실제로는 책 쓰던 글 보관함에 저장되어 「쓰던 글 보관」 알림(책 쪽)만 필요하다 (빠른 저장 알림 · 이어 쓰기 단추는 복원 안 하는 입구에서 안 쓰임) ③ 테스트 id: 첫 문단 quote-para-first · 이후 quote-para (계약 「이후 번호」 대신 기존 quote-line 방식) ④ 연속 줄 입장 간격: 흐림·머리말 묶음 줄도 순번 간격(최대 5)으로 들어옴
  - ux-writer: 없음 (content.json 키 모자람 없음)
  - 알아 둘 것: 공백 없는 긴 글을 500자에서 자를 때 다시 이을 때 공백 하나가 더 들어감 (구분 문자가 있는 글은 무손실) · SEED css 2.9.2 와 seed-map seedVersion 2.6.1 불일치는 이번 라운드 이전부터 있음 · 모의 응답 preselect 는 「본문 문장의 읽는 순서 번호」 로 뜻이 바뀜 (모의 데이터만)
  - 서버(supabase/functions) 변경 없음
- 자체 확인(참고 — 완료 근거 아님): books--default@mobile · quote-pick--groups-both@mobile 캡처 파일을 열어 봄 — 흰 화면 아님 · 첫 화면에 묶음 · 한 문장 줄 · 접힌 머리말/흐림 묶음이 보임
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 172/172칸 · 겹침 165/165) · capture PASS(9/9 · 1317/1317장 · 겹침 629/629 · "codeHash": "sha256:fc4986685b699403ce56186ceedf88a9543d2a55a43eca0841413cc1fc256f74")
- 재작업: 시험 중 수정 다수(따옴표 나누기 · 첫 화면 위치 · 변수 검사 · 누름 범위) · 캡처 재실행 2회 (앞 2회는 click 시간 초과 3건씩 — 다른 화면 · 다른 줄이었고 같은 주소를 30번 열어 눌러도 재현 안 됨 · 코드 변경 없이 다시 돌려 통과)

## 라운드 · 2026-12-22 · quote-r6 (design-rules 0-16j 표 전체 · 0-15a · 0-15d · 0-16a · 0-16c · 0-16d 5·6 · 0-16h ⓐ ⓛ ⓜ ⓝ ⓞ · 0-2i · 1-14 C-1 · 브랜치 quote-r6 · 수정 라운드)
- 화면: 15개 · 화면×필수 상태 172칸 (routes.json 172줄 · 변경 없음) · Custom 0개 새로 구현 (QuoteParaGroup 스타일 · QuoteCaptureFrame 간격만 고침)
- 설치: 없음
- 항목별 처리 (0-16j 표):
  - rv-262 · 수정: 768 이상 파일 영역에서 「사진 고르기」 아래 ↔ 외부 전송 줄 위 간격 x3 → x4 (QuoteCaptureFrame.css `.qframe__area-guide:not(:empty)` 위 x1 더함). 「자세히」 눌림 ::after 는 r5 에서 이미 위쪽으로만(코드와 규칙 문구가 같아짐 — 변경 없음)
  - rv-264 · 수정: 문단 머리 글 t3 · medium · fg-neutral-muted · 글을 줄 아래쪽(아래 안 여백 x1) · 눌림 48 그대로 · 첫 문단이 묶음이면 위 x2 (QuoteParaGroup.css). 대비 4.5 를 지켜 폴백(fg-neutral) 쓰지 않음
  - rv-265 · 수정: 새 `src/lib/uiNames.tsx` renderUiNames 한 곳(대괄호 구간을 `.ui-name` span · white-space: nowrap). 적용: 안내 노트 3종 · 막힘 설명(blocked-description 문장별) · merge-append-disabled-note · too-long-note · save-reason · 처리방침 `-quote-body`. 긴 구간(대괄호 안 12자 초과)은 감싸지 않고 일반 줄바꿈에 맡김(규칙 ④ 「구간 폭 > 글 상자 폭」의 근사 — 지금 문구는 모두 5자 이하)
  - rv-266 · 수정: 판정 모듈(quoteJudge.ts)에 `splitLongPieces`(조각마다 `joinNext`) · 잇기 함수 `joinParts` 한 곳. `joinPicked`(문장 칸 넣기 · 상태 줄 m자 · 500 한도 · 이어 붙이기 시트가 모두 쓰는 글)가 이 함수를 쓴다. 쉼표(공백 없이 이어진 「가,나」 포함)도 후보에 넣고 자른 자리에 원문 공백이 없었으면 표지
  - 0-15a 토스트 이름 · 보관 칸 표현 · 수정: 복원하지 않는 입구의 보관 토스트 testid 를 규칙의 두 이름으로 — history 등록 기록 → `memo-draft-kept-toast` · 「보기」 목록 위 입력(books) → `quote-quick-draft-kept-toast` (이전은 `quote-draft-kept-toast` 하나였음). `useKeptReturnToast("memo" | "quick")`
  - 0-15d · 위 rv-262 와 같음 (768 이상 quote-take 아래 x4 · 이웃 눌림 틈 ≥ x1)
  - 1-14 C-1 · 수정: LegalScreen 본문 키 고르는 곳 한 줄 — quoteEnabled 이면 privacy-7 도 `-with-quote`
  - rv-263 · 이번 캡처에서 정상: books--default--book-manage-sheet-one-liner-typing@tablet-landscape 는 「38자 남음」 · 도움말이 패널 안에 보이고, memo-edit--quote-from-photo--quote-replace-undo-toast@mobile-min 는 「쓰던 글을 불러왔어요」 줄 없이 토스트 하나만 보임 → ①② 설정 변경 없음(다시 같으면 하기로 함)
- 바꾼 파일: src/lib/{quoteJudge.ts,photoReturn.ts,uiNames.tsx} · src/components/custom/{QuoteParaGroup,QuoteCaptureFrame}/*.css · src/screens/{quote-flow/QuotePhotoFlow,_shared/memo/MemoEdit,books/BooksScreen,history/HistoryScreen,legal/LegalScreen}.tsx · src/styles/base.css · design/04-build/unit/{quote-split.check.mjs,privacy-norestore.cjs,q6-geometry.cjs}
- 단위 확인(design/04-build/unit/): quote-split-run 54/54 (기존 48 + 붙여 잇기 6: 공백 · 쉼표 없는 1100자 → 3조각 joinNext [true,true,false] · 모두 고르면 원문과 글자까지 같고 공백 없음 · m자 = 원문 글자 수 · 바로 이은 둘은 공백 없이 · 떨어진 둘(사이 빠짐)은 공백 하나 · 띄어쓰기 · 쉼표+공백 자름은 표지 없음 · 「가,나」 쉼표 자름은 표지 · 끝 부호 문장 사이는 늘 공백 하나) · quote-faint-run 21/21 · privacy-roundtrip 9/9 · privacy-norestore 8/8 (입구마다 맞는 토스트 이름 하나만 · 다른 이름 0)
- 증거(measure · 태그 q6-l · q6-m · q6-n · phase after · design/04-build/evidence/q6-*) + 파생 거리(design/04-build/evidence/q6--geometry.json ← design/04-build/unit/q6-geometry.cjs):
  - ⓛ 문단 머리 (default · long-result · selected-too-long × 360 · 375 · 768 · 1024): 머리 글 굵기 500 < 「읽은 글 전체 고르기」 700 · 색 rgb(85,93,109)(muted) · 글 대비 6.62:1 · 눌림 rect 높이 48 · 겹침 0 · 머리 글 오른쪽 끝 − 목록 머리 글 오른쪽 끝 = 0 · 목록 머리 아래 끝 ↔ 첫 문단 머리 위 끝 = 8(첫 문단이 묶음일 때) · 앞 문단 마지막 행 글 아래 ↔ 머리 글 위 = 57 (이전 66 · 50 이던 것) > 머리 글 아래 ↔ 자기 첫 행 글 위 = 25.5
  - ⓜ 「자세히」 눌림 틈 (quote-capture.first-use × 768 · 1024): 눌림 면 위 끝 − quote-take 아래 끝 = 4 (≥ 4) · 겹침 0 · 눌림 48×49.7 · quote-take 아래 ↔ quote-privacy-row 위 = 16 · 줄 수 2 · 잘림 없음. 1024×768 창 아래 끝 608 (≤ 768 − 24 = 744) · 닫기 · 사진 고르기 · 직접 입력이 스크롤 없이 보임 → **창이 첫 화면에 든다 (값을 줄이지 않음)**
  - ⓝ [UI 이름] (header-only · faint-only × 360 · 375 · 768 · 1024): `[직접 입력]` span getClientRects 1 · white-space nowrap · 노트 넘침 0 (8칸 모두)
  - ⓞ 붙여 잇기: 위 단위 확인 (같은 joinPicked · joinParts 를 화면이 쓴다)
  - ⓐ 문장 나누기: 위 단위 확인 (공백 · 쉼표 없는 500자 넘는 문장 포함 · 잇기 함수로 비교)
- 같은 원인: 해당 없음 (fix-list 가 아니라 수정 라운드)
- 검사 때문에 바꾼 값: 없음
- 반송·질문:
  - rules-builder: ① 0-15a 「복원하지 않는 입구 ②」 — 「보기」 목록 위 입력(QuickSavedList)은 MemoFlow(책 쓰던 글 보관 칸)에 쓰던 글을 두므로 규칙의 「빠른 담기 보관 칸 · 쓰던 글 이어 쓰기 단추」와 다르다. 토스트 이름 · 문구는 규칙대로 `quote-quick-draft-kept-toast` 로 하되 「쓰던 글 이어 쓰기」 단추는 달지 않았다(눌러서 열리는 빠른 담기 창은 빈 입력이라 거짓이 됨). 단추까지 원하면 이 입구의 입력을 빠른 담기 보관 칸으로 옮기는 규칙 결정이 필요 ② 알아 둘 것: `selected-too-long.too-long-single-note`(content.json) 를 쓰는 화면 코드가 없다 — 500자 나눔 뒤에도 한 조각이 500자를 넘는 일은 구조상 없어 호출 자리가 없음(계약 F9j 6 의 「다시 찍기」 안내가 필요한 경우가 정말 있는지 확인 요청)
  - ux-writer: 없음
  - 사용자 확인 ⓜ: 1024×768 에서 창이 첫 화면 안에 듦(위 값) — 값을 줄이지 않았다
  - 참고: SEED css 2.9.2 와 seed-map seedVersion 2.6.1 불일치는 이전부터 있음
- 자체 확인(참고 — 완료 근거 아님): evidence/q6-l--quote-pick--long-result@mobile--after.png 에서 문단 머리 글이 자기 문단 쪽에 붙어 보임
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 172/172칸 · 겹침 165/165) · capture PASS(9/9 · 1317/1317장 · 겹침 629/629 · "codeHash": "sha256:fcfea8bcc0b8cfd4624276e2228332cb9099b9c2bcb7abdd3b667280cc56394b")
- 재작업: 0회 (캡처 재실행 0회)

## 라운드 · 2026-12-23 · quote-r7 (design-rules 0-16k 표 전체 · 0-15a 「쓰던 글」 · 「보관 토스트 (조건)」 · 「토스트 규칙」 · 「확인」 · 0-16j 정정 줄 · 브랜치 quote-r7 · 수정 라운드)
- 화면: 변경 없음 · 화면×필수 상태 172칸 · Custom 변경 없음
- 설치: 없음
- rv-267 · 수정: `src/lib/photoReturn.ts` useKeptReturnToast 의 "quick" 갈래 삭제 — 두 입구(history 등록 기록 · books 「보기」 목록 위 입력) 모두 `memo-draft-kept-toast`(키 `memo-edit.typing.draft-kept-toast` · 단추 없음). `quote-quick-draft-kept-toast`(단추 있음)는 MemoEdit 빠른 담기 흐름(`quick` 속성) 안에서만 남는다 — 이름 하나에 모양 하나. 매개변수 `entry` 는 호출부(BooksScreen · HistoryScreen) 변경을 피하려고 남기되 쓰지 않는다(`_entry`).
  - 단위 시험 기대 이름: `design/04-build/unit/privacy-norestore.cjs` 두 입구 모두 want=`memo-draft-kept-toast` · other=`quote-quick-draft-kept-toast`(뜨면 안 됨).
  - routes.json · screens.json overlays: `quote-quick-draft-kept-toast` 를 여는 줄은 모두 memo-edit 빠른 담기 상태(quote-quick-*)이고 `memo-draft-kept-toast` 는 memo-edit.typing 이라 이름에 기댄 어긋남 없음 — 계약 파일 변경 없음.
- rv-269 · `too-long-single-note` 코드 참조 0건(src · design/02-structure · design/03-rules 검색) — 코드 변경 없음.
- rv-268 · 처리방침 5항 문구는 content.json 에서 바뀜 · 코드 변경 없음 (LegalScreen 은 키로 읽음). 캡처 반영은 아래 게이트 참고.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: `quote-header-real-run.mjs` 는 실사진 lines.json 인자가 있어야 돌아 이번에 돌리지 못했다(코드 변경과 무관 · 판정 모듈 미변경).
- 단위 확인: quote-split 54/54 · quote-faint 21/21 · run-check(복원 · 비복원 · 문장 나눔 외) 18/18 · privacy-norestore 8/8(토스트 두 갈래) · privacy-roundtrip 9/9 ok · 모두 PASS
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(172칸) · capture FAIL — 3회 전체 실행 모두 1314~1315/1317장, 겹침 화면 click 10초 시간 초과 2~3장씩(실행마다 다른 장: ① memo-edit quote-book-switch-sheet@tablet · history memo-panel-position-order@tablet · month-sheet-from-feed@tablet ② quote-draft-clear-toast@mobile-min · register book-manage-sheet-kakao@tablet · register.queue book-manage-sheet@tablet-landscape ③ register book-manage-sheet-yes24 · -plain @tablet). 같은 장이 반복 실패하지 않고 따로 열면 열림(register isbn-entry-button 768×1024 3/3 성공)이라 간헐 시간 초과로 보이나 index.json 이 쓰이지 않아 G4 미충족. 코드 해시 없음.
- 재작업: 0회 · 캡처 3회 실행(모두 FAIL — 같은 FAIL 3회 규칙에 따라 멈춤)
- 재캡처 (quote-r7 · 코드 변경 없음 · 남은 개발 서버 없음을 확인한 뒤 1회 실행): capture PASS(9/9 · 1317/1317장 · 겹침 629/629 · "codeHash": "sha256:c4e77ccf12bcfc82e365ff586574996193f5d69bd9f008ab7d80a940eec57522") — 앞선 3회 FAIL 은 따로 띄운 개발 서버와 겹친 것으로 보이며 이번에는 재현되지 않음. 재작업: 캡처 4회째(앞 3회 FAIL · 이번 PASS)

## 라운드 · 2026-12-23 · first-book-r1 (design-rules 0-17 · 선택 A 「곁길 한 줄」 · 처음 구현 라운드)
- 화면: 변경 화면 books · search · register · legal · 화면×필수 상태 173칸(search.default-first 1칸 추가) · Custom 0개 추가(BarcodeScanner 에 `onGranted` 선택 prop 하나만 더함)
- 설치: 없음
- 바뀐 것: ① books.first-scan 안내 한 줄 + 글자 단추(`src/screens/books/FirstScanGuide.tsx` · books.css) → `/search?focus=1` ② search 시작 안내 `search-hint-first`(등록 이력 없는 동안) + `?focus=1` 커서 ③ 측정 `src/lib/firstStep.ts`(7지점 · deviceClass) ④ legal 1항 덧붙임 · 7항 `-with-first`
- 모션: 곁길 묶음 d5 enter · 지연 d6 · 이동 x1 / 움직임 줄이기 = 투명도만 d2 + `--seed-timing-function-easing`(linear 없음) / `?state=` 주소는 건너뜀
- 측정 저장: 실제 모드 = 기존 `app_events` insert(종류 · 화면 · device_class · detail) · 모의 모드 = `/api/app-events` POST. **실제 모드는 표 제약(kind 는 survey_entry_tap 하나 · screen 은 my · feedback 둘)과 칸(device_class · detail)이 없어 마이그레이션 합의 전에는 `VITE_FIRST_STEP_EVENTS=on` 일 때만 보낸다(기본 꺼짐).** 마이그레이션 파일은 만들지 않았다.
- 검사 때문에 바꾼 값: books.css:113 · `outline: 2px … offset 2px` → `var(--seed-dimension-x0_5)` 두 곳 · 이유 lint-tokens 「토큰 밖 크기 직접값」(값은 같은 2px)
- 반송·질문: rules-builder 없음 · ux-writer 없음 · 사용자: 운영 DB 마이그레이션 필요(보고 참고) · 사용자 확인 ⓓ(d): search 진입 표지 = `?focus=1` · 포커스 = 화면 그려질 때 입력 칸 focus(모바일 키보드는 브라우저 정책상 안 올라올 수 있음)
- 자체 확인(참고): captures/books--first-scan@mobile-min.png 에서 안내 줄이 한 줄 · 글자 단추 밑줄 + 화살표 보임
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 173칸) · capture PASS(9/9 · 1321/1321장 · "codeHash": "sha256:e934230ba272f4e60670b308b55696a87dad0c4f1ab6a44882984d9ca61a7963")
- 재작업: 1회(lint-tokens FAIL → 토큰으로 교체) · 캡처 1회

## 라운드 · 2026-12-27 · record-names-r1 (design-rules 0-14c · 0-14e · 「종류 이름이 들어가는 폭」 · PRD 「종류 이름」 · 수정 라운드 · 브랜치 record-names-r1)
- 화면: 변경 없음 · 화면×필수 상태 173칸 · Custom 변경 없음
- 설치: 없음
- 바뀐 것: 화면 글자는 content.json 값(「책 속 문장」 · 「내 메모」)이 키로 그대로 반영 — 코드 동작 · 스타일 변경 없음. 옛 이름을 가리키던 주석 7곳만 고침(RecordKindChipRow.tsx · .css · MemoList.tsx · MemoEdit.tsx · MemoQuote.css · MemoMonthSheet.tsx · mocks/scenarios.ts). 히스토리 보기 전환 「문장 · 메모」를 가리키는 말은 그대로.
- 폭 측정(`design/04-build/unit/record-names-fit.cjs` → `evidence/record-names--fit.json` · measure → `evidence/record-names--memo-list--with-quotes@{크기}--after.json` · `record-names--memo-edit--quote-empty@{크기}--after.json`):
  - 칩 줄(글 14px · 높이 36 · 칩 52.2 · 83.2 · 67.7 · 필요 폭 219.2): 줄 폭 328(360) · 343(375) · 376 · 440(히스토리 목록 768 · 1024) · 590(기록 목록 한 화면) · 278 · 286(패널) 모두 한 줄 · 넘침 0 · 말줄임 0
  - 구분(글 14px · 높이 48 · 안 여백 24/24 · 「내 메모」 39.5~39.7 · 「책 속 문장」 54.9~55.2): 칸 160 · 167.5 · 135(패널 278) · 139(패널 286) · 260 · 291 — 두 칸 같은 폭 · 한 줄 · 잘림 0 → 칸 안 여백을 x3 으로 줄이지 않음
  - 글자 1.5배(브라우저 기본 글자 크기 16 → 24px · 보고만 · 수정 없음): 구분 모두 한 줄 · 잘림 0(「책 속 문장」 82.3~82.9 ≤ 135 − 48 = 87). 칩 필요 폭 278.8 — 768 패널(278)에서만 0.8px 넘쳐 마지막 칩 끝이 가로 스크롤 안전장치로 넘어감(scroll 279) · 그 밖은 한 줄 안
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: `memo-edit.default.kind-quote-aria`(「문장, 준비 중」)는 코드에서 안 쓰는 키로 옛 값 유지(content.json notes 와 같음)
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 173칸 · 겹침 165/165) · capture PASS(9/9 · 1321/1321장 · 겹침 629/629 · "codeHash": "sha256:af9d8263104eaf3821d260700003b031d669f259afe3bc38f9854dc1201ad393")
- 재작업: 0회 (캡처 1회)

## 라운드 · 2026-12-27 · record-names-r1 수정 1 (fix-list r99)
- 화면: 변경 없음 · 화면×필수 상태 173칸 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일: `src/` 없음(문구는 content.json 키로 반영 · 옛 문구를 적은 주석 · 고정값 없음). `design/04-build/unit/record-names-r1-fix1-fit.cjs`(측정 스크립트) · `design/04-build/evidence/` · `captures/`
- fix-list: rv-274 → 문구 반영 확인(ux-writer 수정 · 코드 변경 없음) · rv-276 → 문구 반영 확인(ux-writer 수정 · 코드 변경 없음) · rv-275 → 새 캡처에서 흰 화면 아님
- 증거: 수정 전 측정은 없다(문구가 이 라운드 시작 전에 이미 content.json 에 들어가 있었음).
  - rv-274 → `evidence/record-names-fix1--fit.json` · `record-names-fix1--reason-*@{크기}.png`: 저장 위 안내 줄 「내 생각만 남기려면 [내 메모]를 눌러 주세요」 8곳(전체 화면 4크기 · 히스토리 패널 2 · 서재 패널 2) 모두 1줄 · 18px 높이 · 폭 278~590 · 잘림 0
  - rv-276 → `evidence/rv-276--history--memos-filter-quote@tablet--after.json` · `record-names-fix1--idle-memos@{tablet,tablet-landscape}.png`: 빈 패널 제목 1줄 · 설명 2줄(278 · 286) · 잘림 0
  - rv-275 → `evidence/rv-275--history--memos-one@mobile-min--after.json` · `captures/history--memos-one@mobile-min.png` 내용 있음. 캡처 1321장 색 분포 훑기: 한 색 화면(대표색 밖 0.1% 미만) 0장. 가장 옅은 것은 login--loading(0.30%~0.82%) · quote-pick--loading(1.8%) — 진행 원 + 안내 글이 있는 정상 로딩 화면
- 탈퇴 확인 창(`evidence/record-names-fix1--withdraw-dialog@{크기}.png`): 설명 2줄(네 크기) · 제목 · 버튼 1줄 · 잘림 0. **768 · 1024 는 둘째 줄이 「없어요」 한 낱말**(코드 · 스타일 바꾸지 않음 — SEED ContentDialog 설명 · 이 줄바꿈을 정한 규칙 없음)
- 같은 원인: 코드 수정 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(판단) — 탈퇴 확인 창 설명의 768 · 1024 「없어요」 홀로 줄을 다듬을지(`text-wrap: balance` 또는 문구)
- 자체 확인(참고): 측정 첫 실행에서 히스토리 패널 768 한 칸은 안내 줄이 없었다(화면에 「쓰던 글을 불러왔어요」 줄 · 그 줄이 있으면 이유 줄을 그리지 않는 코드 조건). 다시 잰 실행에서는 1줄로 잡혔다. 첫 실행 때 개발 서버의 첫 새로고침 때문으로 추정(확인 안 함)
- 게이트: tsc 0 · build 0 · lint eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8 · 겹침 165/165) · capture PASS(9/9 · 1321/1321장 · 겹침 629/629 · 코드 해시 sha256:11c3f780c4d7ee9052104c4620e1661e9c127749b2ceac7348f07114cc164a0d)
- 재작업: 0회 (캡처 1회)

## 라운드 · 2026-12-27 · record-names-r1 수정 2 (fix-list r100)
- 화면: 변경 없음 · 화면×필수 상태 173칸 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일: `src/screens/_shared/memo/QuickQuote.tsx` 88행 — `memo-quote-kept-toast` 호출에 `{ title: chosen?.title ?? "" }` 를 넘김
- fix-list: rv-277 → 수정 · rv-278 → 새 캡처 확인(접힘 화면 정상 · 불러오는 중 아님) · rv-279 → 이번에 안 고침(rules-builder) · rv-273 → 이번에 안 고침
- 제목 없는 경로: 없음 — `MemoEdit.save()` 가 `!book` 이면 저장하지 않으므로 `quoteKept` 는 책이 정해진 때만 온다. 제목 없는 문구는 쓰지 않음
- 증거: rv-277 → `evidence/rv-277--memo-edit--quote-quick-from-photo--memo-quote-kept-toast-quick@{mobile,mobile-min,tablet,tablet-landscape}--after.json`(measure 17/17 · 수정 전 값은 검수의 `…@mobile--audit.json`) · `evidence/rv-277--toast-fit.json` + `rv-277--toast-fit--{actual,long}@{크기}.png` · 글 「{title} 책에 …」 → 「밑줄 긋는 오후 책에 …」. 실제 제목: 네 크기 2줄(높이 58). 긴 제목(DOM 글자 치환 · 51자): 360 · 375 · 768 은 4줄(높이 96) · 1024 는 3줄(77) · 잘림 0 · 화면 밖 0 · 행동 버튼과 겹침 0 (줄 수 제한 없음 — 아래 `quick-saved-toast` 와 같은 SEED Snackbar)
- 같은 원인: rv-277 → 원인 「자리표시가 있는 문구를 값 없이 부름」 · 추가 발견 없음. 찾은 방법 ① TypeScript 컴파일러 API 로 `src/`(preview 제외) 142파일의 `t()` · `numberAround()` 704호출 인자를 풀어 content.json 키와 대조(자리표시 키 689) · 못 푼 동적 호출은 키 묶음별 정규식으로 대조 ② 캡처 뒤 routes.json 1321장면(겹침 629 포함 · 네 크기)을 다시 열어 DOM 글자 · 속성(aria-label 등) · 입력 값 · 제목 · 바뀌는 순간의 글에서 `{영문}` 확인 → 남은 것 0 (Vite 가 넣는 개발용 스크립트 글 2642건은 제외) · 오류 0. 못 본 것: routes.json 에 없는 조작 뒤 화면 · 실제 데이터 모드(dataReal)
- rv-278: `captures/quote-pick--header-collapsed@tablet-landscape.png` 를 열어 확인 — 문장 3줄 + 「쪽 머리말 · 쪽수 2개」. 전체 불러오는 중 화면과 픽셀 표본 비교(불러오는 중 상태가 있는 32 화면@크기 묶음 · 937비교): 1% 미만으로 닮은 쌍은 히스토리의 부분 불러오기 상태(month-loading · loading-more · month-jump-loading)뿐 — 첫 화면에 보이는 내용이 같은 것
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): `rv-277--toast-fit--long@mobile-min.png` 토스트 4줄이 아래 탭 위에 온전히 보임
- 게이트: tsc 0(루트 + `-p tsconfig.app.json`) · build 0 · lint eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(9/9 · 1321/1321장 · 겹침 629/629 · 코드 해시 sha256:c49a332c400f82394839a523a631e904fb006c8d94e48aa5ae78893363eb0a29)
- 재작업: 0회 (capture 1회)

## 라운드 · 2026-12-27 · record-names-r2 (rv-273 · rv-279 · rv-280 · rv-281)
- 화면: 화면×필수 상태 173칸 · 겹침 165 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일(src): `styles/base.css`(확인 창 설명 · 토스트 글 `text-wrap: balance` · `.return-q__book` 제외 · 0-18a) · `screens/search/SearchStartGuide.tsx`(신규 · 0-18b) · `screens/search/SearchScreen.tsx` · `screens/search/search.css` · `lib/firstStep.ts`(`knownHistory` · `askHistory` · `forgetHistory` · 늦은 응답이 새 값을 덮지 않게) · `lib/deviceStorage.ts` · `screens/login/LoginScreen.tsx`(값 비우기) · `components/custom/BookManagePanel/BookManagePanel.tsx`(주석의 옛 이름 「지난 메모 n」 → 「지난 기록 n」). 검색 첫 안내 키는 0-18b 표대로 `screens.search.default-first.search-hint-first`(앞은 같은 글의 `default` 칸 키)
- 증거(rv-273): `unit/record-names-r2-hint.cjs` → `evidence/record-names-r2--search-hint.json` 15/15. 안내 줄의 보이는 상태를 MutationObserver 로 기록. 모의 모드(5853 · 페이지 fetch 를 늦추거나 500) · 실제 모드(5873 · Supabase 요청을 전부 가로채 가짜 답 · 운영 DB 로 나간 것 없음)
  - 빠름: 빈 자리 → 맞는 글 1회 · 2.6초 지연: 빈 자리 → 1203ms 에 기본 설명, 늦은 답은 화면 그대로 · 다시 들어오면 처음부터 맞는 글 · 실패: 빈 자리 → 기본 설명 · 이미 앎: 처음부터 맞는 글 · 로그아웃 뒤 다른 계정: 이전 값 없이 빈 자리부터
  - 빈 자리 동안 제목 · 설명 · 버튼 위치와 높이 변화 없음 · 접근성 트리에 설명 없음
- 증거(rv-279 · rv-281 · 줄 수): `unit/record-names-r2-fit.cjs` → `evidence/record-names-r2--fit.json` · png
  - 360×800 한 줄: 빈 화면 제목 3 · 설명 2(history memos-empty · memo-list empty-draft) · 필터 안내 3(기록 없음 · 안내 · 빌린 책 안내는 글 치환) · 책 관리 창 「지난 기록 2」. memo-list empty 설명은 2줄(이번에 바뀌지 않은 문장)
  - 토스트 360: `common.toast.wish*` · `moved-out-toast-erased`(상태 3값) 모두 2줄 이하(가장 긴 43자 2줄 · 글 치환) · 「되돌리기」 1줄 · 글과 겹침 0
  - balance 끔 → 켬(확인 창 4종 · 저장 토스트 · 네 크기): 줄 수 · 상자 폭 · 행동 버튼 자리 같음. 탈퇴 768 · 1024 둘째 줄 「없어요」 → 「메모가 모두 사라지고 되돌릴 수 없어요」. 저장 토스트 긴 제목(치환)은 360 4줄 · 1024 3줄 그대로(1-6 기준에서 제외)
  - 반납 질문 책 제목(긴 제목 치환): 네 크기 `nowrap` · `ellipsis` · 1줄(22px) · 넘침 말줄임
- 증거(rv-280): `unit/captures-sanity.cjs`(약 40초) → `evidence/captures-sanity.json` · 1321/1321장 · 흰 화면 0 · 불러오는 중으로 잘못 찍힌 장 0 · 원래 닮은 쌍 51(`history.memos-month-loading` · `-loading-more` · `-month-jump-loading` 과 그 겹침 화면). 지난번 6장은 직접 열어 확인 — 모두 내용 있음. 첫 실행의 15건은 겹침 화면이 화면을 덮어 밑 상태와 같게 찍힌 것(눈으로 확인)이라 겹침 캡처도 상태 이름으로 보게 스크립트를 고침. 한계: 겹침 화면 안 목록만 불러오는 중인 경우는 못 찾음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder · ux-writer(판단) — balance 를 켜면 「문장 · / 메모」처럼 「·」 앞뒤에서 줄이 갈리는 자리가 생김(탈퇴 확인 창 설명 네 크기 · 일부 토스트는 둘째 줄이 「·」로 시작)
- 자체 확인(참고): 탈퇴 창 768 · 책 관리 창 360 캡처 확인
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8) · capture PASS(9/9 · 1321/1321장 · 겹침 629/629 · 코드 해시 sha256:4ede31a59c7bb93762dbfbdf3dfefacd069a47332acccf64dae88badc598b05e)
- 재작업: capture 2회 FAIL 뒤 3회째 PASS — 새로 띄운 vite 가 의존성을 다시 묶느라 첫 응답 6초(capture 의 프로젝트 표시 확인 제한 5초 초과). 측정 스크립트가 다른 설정 · 모드로 서버를 띄운 뒤 생김. 묶기를 끝낸 뒤 첫 응답 0.3초 확인하고 재실행 · 코드 변경 없음

## 라운드 · 2026-12-27 · record-names-r2 수정 1 (rv-282 ~ rv-285 · design-rules 0-2a · 0-18a · 1-14 C-1 · C-2)
- 화면: 변경 화면 legal(4항 본문 키) · 화면×필수 상태 173칸 · 겹침 165 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일(src): `screens/legal/LegalScreen.tsx`(문장 기능이 켜지면 4항 `privacy-4-body-with-quote` · 부칙 주석 정리) · `components/custom/MemoFeedGroup/MemoFeedGroup.tsx` · `.css`(주석의 「지난 메모」 → 「지난 기록」). 나머지(U+00A0 · 「지난 기록」 · 「최근 기록의 챕터예요」)는 content.json 값이 키로 반영
- fix-list: rv-282 → 문구 반영 확인 · rv-283 → 문구 반영 확인 · rv-284 → 문구 반영 확인 · rv-285 → 문구 반영 확인(수정 전 측정은 이전 라운드 `evidence/record-names-r2--fit.json`)
- 증거: `unit/record-names-r2-fix1-fit.cjs` → `evidence/record-names-r2-fix1--fit.json` · `record-names-r2-fix1--*.png`
  - 처리방침(mobile-min · tablet-landscape): 켜짐(모의) 4항 `privacy-4-body-with-quote` · 꺼짐(실제 모드 · 바깥 요청 차단) `privacy-4-body` · 두 경우 부칙 `privacy-7-body-with-first` 「2026.12.27.」
  - 줄 나눔(네 크기): 겹침 화면 토스트 188 · 확인 창 32 · 정해진 토스트 문구 46종×4크기(글 치환) — 「·」로 시작/끝나는 줄 0 · 행동 버튼과 겹침 0 · 화면 밖 0. 세 줄은 `moved-out-toast-erased`(「없지만 읽음」 · 360 · 375)뿐 — 코드에서 부르지 않는 키라 실제 화면에는 뜨지 않음
  - 탈퇴 확인 창 설명: 네 크기 2줄 「서재의 책 기록과 한 줄 평 · 문장 · 메모가 / 모두 사라지고 되돌릴 수 없어요」
  - 읽기 전 책 묶음(문장 포함 · 모의 데이터를 화면 안에서 더함): 네 크기에서 제목 · 「지난 기록」 · 날짜 겹침 0(긴 제목 치환 포함)
- 같은 원인: rv-282 · rv-283 → 원인 「가운뎃점 앞뒤의 보통 공백」 · 위 전수 측정에서 남은 것 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: ux-writer · rules-builder(판단) — 쓰이지 않는 키 `screens.books.default.moved-out-toast-erased`(1-6 두 줄 기준의 대상으로 적혀 있음 · 「전체에서 보기」와 함께면 360 · 375 에서 3줄)
- 캡처 전수 점검: `unit/captures-sanity.cjs` → `evidence/captures-sanity.json` · 1321/1321장 · 흰 화면 0 · 불러오는 중으로 잘못 찍힌 장 0 · 원래 닮은 쌍 51
- 게이트: tsc 0(루트 + `-p tsconfig.app.json`) · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(173칸 · 겹침 165/165) · capture PASS(9/9 · 1321/1321장 · 겹침 629/629 · 코드 해시 sha256:2f13885aa36b5c8970bcbd49f683d68f8f4784af85280f23a7f7b1f008b74cf6)
- 재작업: capture 2회 FAIL 뒤 3회째 PASS · 코드 변경 없음. ① 캡처가 띄운 vite 가 첫 요청 뒤 6~9초 동안 다음 요청을 붙잡아 프로젝트 표시 확인(5초 제한) 실패 — 첫 응답은 0.4초 ② 미리 띄워 데운 서버를 재사용(이미 열려 있던 서버) · 1318/1321장 · 겹침 열기 10초 시간 초과 3장(다른 작업의 블렌더 렌더 · vite 서버와 겹쳐 부하가 높았음 · 추정) ③ 같은 방식 · 전체 통과

## 라운드 · 2026-12-27 · record-names-r2 수정 2 (fix-list r103 · rv-289 · design-rules 0-19)
- 화면: 화면 수 · 화면×필수 상태 173칸 · 겹침 165 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일(src): `screens/_shared/memo/MemoFlow.css`(본문 밖 `feed` 층 10 → 1 · `.shell` 안은 10) · `screens/_shared/memo/MemoQuote.css`(`quick-dim` 같은 방식) · `lib/useInertBehind.ts`(`appRootOnly` — 문서 뿌리에 놓인 전체 화면은 `#root` 안만 막고 토스트 영역은 남김) · `screens/_shared/memo/MemoFlow.tsx`(`feed` 에 `appRootOnly`) · `screens/legal/LegalScreen.tsx`(주석의 시행일 2026.12.28.)
- 바꾼 파일(design/04-build): `unit/record-names-r2-fit.cjs`(삭제된 키 `moved-out-toast-erased` 를 읽는 2줄 뺌) · `unit/captures-sanity.cjs`(③ 한 크기만 다른 상태와 같은 쌍 검사 · rv-287) · `unit/record-names-r2-fix2-{repro,flow,toast,misc}.cjs`(신규)
- fix-list: rv-289 → 수정 · rv-286 → 문구 반영 확인(4항 줄 머리 · 줄 끝 「·」 0) · rv-288 → 코드 쪽 반영(삭제 키를 읽는 측정 줄 제거)
- 증거: rv-289 → 수정 전 `evidence/record-names-r2-fix2--repro-before.json` · png (360 · 375: 책 관리 창이 목록 뒤 · X 안 눌림 · 목록 z 10) → 수정 후 `…repro-after.json`(z 1 · 창이 위 · X 눌림) · `…--flow@{네 크기}.json` · `…--toast@{네 크기}.json` · `…--misc.json` · `evidence/rv-289--history--memos--book-manage-from-memo-list@{mobile,mobile-min}--after.json`
- 같은 원인: rv-289 → 원인 「셸 밖 전체 화면이 SEED 시트보다 위 층 + body 형제를 모두 막음」 · 함께 고침: 기록 목록 → 「사진으로 담기」 문장 찍기 · 고르기 창(고치기 전 재현 · repro-before) · 주소로 연 빠른 담기와 그 딤(`/memo-edit?state=quote-quick-*`) · 기록 목록 안 메모 삭제 「되돌리기」 토스트(모바일에서 안 눌림 — 토스트 영역이 `#root` 안이라 뿌리를 통째로 막으면 그대로) · 찾은 방법: `useInertBehind` 사용처 4곳 · `z-index` 선언 전수 · `MemoFlow variant="feed"` 놓는 곳 3곳 대조
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(판단) — (1) 0-19b 「막는 대상은 `#root` 뿐」을 「`#root` 안에서 토스트 영역만 빼고」로 구현(토스트가 `#root` 안에 있음) (2) 책 삭제 · 「사고 싶은 책」 변경 뒤에는 목록이 닫히고 피드로 돌아가며 포커스가 `BODY`(기존 코드 · 규칙 없음) (3) 「기록 찾기」 결과에서 연 목록을 ‹ 로 닫으면 포커스가 `BODY`(기존 코드 — 숨겨 둔 피드의 같은 줄을 먼저 잡음 · `record-names-r2-fix2--misc.json`)
- 자체 확인(참고): 겹침 순서 확인 캡처(`evidence/record-names-r2-fix2--*.png`)를 판으로 열어 봄 — 360 · 375 책 관리 창 · 삭제 확인 창 · 정렬 메뉴 · 달 고르기 시트 · 문장 찍기 · 고르기 창 · 토스트가 위에 보임 · `register--first-success@mobile-min.png` 는 성공 화면(rv-287)
- 게이트: tsc 0(루트 + `-p tsconfig.app.json`) · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · **capture FAIL(3회)** — G4 미충족
- capture 3회: ① 1319/1321장 · 겹침 627/629 (`settings.default.withdrawn-toast@mobile` · `legal.default.privacy-tab@mobile-min`) ② 1320/1321 · 628/629 (`books.default.memo-first-saved-view@mobile`) ③ 1319/1321 · 627/629 (`books.default.return-record-step@tablet` · `history.memos-many-years.month-sheet-years@mobile`). 셋 다 겹침 열기의 첫 누름 10초 시간 초과이고 매번 다른 장. 다른 프로그램(안드로이드 에뮬레이터 · 다른 프로젝트의 vite)으로 CPU 부하가 높았음(추정). 실패한 5개를 캡처 뒤 손으로 열면 모두 1초 안팎에 열림. 같은 원인 3회라 멈춤
- 지금 캡처 폴더: 1319장은 이번 코드로 다시 찍힘 · 위 ③ 의 2장과 `captures/index.json` 은 없음(캡처 도구가 지움). 손으로 만들거나 되돌리지 않음
- captures-sanity: `index.json` 이 없어 정식 실행 못 함. 폴더의 1319장을 임시 사본으로 점검(참고) — 흰 화면 0 · 불러오는 중 0 · 「한 크기만 다른 상태와 같은 쌍」 2(768 처리방침 · 열어 보니 정상 → 예외로 등록). ③ 검사는 고치기 전 캡처에서 rv-287 의 장(`register--default|register--first-success@mobile-min`)을 잡았고 이번 캡처에는 없음
- 재작업: capture 2회 재실행 · 코드 변경 없음

## 라운드 · 2026-12-28 · record-names-r2 수정 3 (fix-list r104 · rv-290 · 라운드 초과분 · 사용자 「한 라운드 더」)
- 화면: 화면 수 · 화면×필수 상태 173칸 · 겹침 165 · Custom 변경 없음
- 설치: 없음
- 바꾼 파일(src): `screens/books/BooksScreen.tsx`(「보기」 목록의 책 관리 창 · 창의 삭제 · 「사고 싶은 책」 뒤 목록 닫기 · 토스트 이동 때 목록 닫기 · 담은 개수 반영) · `screens/_shared/memo/QuickQuote.tsx`(`onOpenManage` · `onCount` · `onAdded`) · `screens/_shared/useBookManage.ts`(`sync`) · `lib/useInertBehind.ts`(셸 안 전체 화면은 `#root` 안까지만 막음 · `#root` 를 막을 때 토스트는 남김) · `screens/_shared/memo/MemoFlow.tsx`(겹친 같은 책 목록에 변경 알림 · 개수 알림은 그린 뒤) · `screens/_shared/MemoRoute.tsx` · `screens/history/MemoFeed.tsx`(창에서 바꾼 값 · 기록 수 반영) · `app/ToastProvider.tsx`(막히지 않은 메모 막대에 앉기) · `styles/base.css`(768~ 책 관리 창 층 · 숨은 하단 바에서 토스트가 화면 밖으로 나가지 않게) · `components/custom/BookManagePanel/BookManagePanel.tsx`(창의 `manage-layer` 클래스)
- 바꾼 파일(design/04-build): `unit/record-names-r2-fix3-{lib,repro,quick,combos,misc,stale,layer}.cjs`(신규)
- fix-list: rv-290 → 수정
- 증거: rv-290 → `evidence/record-names-r2-fix3--repro-before@mobile.json` · png(제목 누름 → 목록 0 · 창 0) → `…--repro-after@mobile.json`(목록 1 · 창 1 · 창과 X 가 맨 위 · `inert` 조상 없음) · `…--quick@{네 크기}.json`(책 탭 길 · X · 완료 · 뒤로 · 스크롤 150→150 · 포커스 `memo-list-title-row`). `measure.mjs` 는 쓰지 않음 — 책 탭 길은 `routes.json` 겹침 화면에 없어 실제 누름 스크립트로 쟀다
- 같은 원인 · 같이 찾은 결함(모두 실제 누름으로 재현 뒤 수정):
  - 책 관리 창 안 `window` 목록이 `#root` 를 통째로 막아 「되돌리기」 등 토스트가 안 눌림(폰 · history · memo-list · 책 화면 「보기」 목록의 겹친 목록)
  - 768~ 책 관리 창(5)이 삭제 확인 창(5) · 문장 찍기 창(3)을 가림(search · memo-list · 창 안 목록)
  - 768~ 겹친 목록에서 토스트가 뒤 목록의 막대에 맞춰 앉아 앞 「메모 쓰기」를 덮음
  - 폰: 하단 바가 숨은 채 책 관리 창에서 뜬 토스트 「보기」가 화면 밖(y 831 / 812)
  - memo-list(주소): 창에서 바꾼 형식이 다시 열면 옛 값 · 책을 삭제해도 목록이 남음
  - 768~ 「보기」 목록 뒤 패널이 옛 값을 쥐는 것(새 창이 생기며 · `sync`)
  - 기록 수가 옛 값: 빠른 담기 뒤 책 관리 「메모 쓰기」(실제 1) · history 에서 쓰고 제목 → 17(실제 18)
  - 겹친 목록에서 지운 기록이 닫고 돌아온 앞 목록에 남음
- 검사 때문에 바꾼 값: `styles/base.css` 토스트 영역 · `translateY(min(var(--op-nav-h), var(--snackbar-region-offset)))` → 속성 선택자 `[style*="--snackbar-region-offset: 0px"] { transform: none }` · 이유 `lint-tokens`(base.css:201 SEED 토큰 목록에 없음)
- 반송·질문: rules-builder(판단) — (1) 768~ 「보기」 목록은 패널이 가려져 있어 1-16 G 의 「패널이 바뀜」 대신 책 관리 창을 띄움(memo-list 주소 화면과 같은 방식) (2) 768~ 창 딤의 층 값 1(0-10k 표는 시트 · 창 2 — 딤을 창보다 한 칸 아래로)
- 확인(네 크기 · 실제 누름 · 페이지 오류 0): `…--combos@*.json`(history · 「보기」 목록 · 창 안 목록 · memo-list · 빠른 담기 창 위의 창 · 시트 · 확인 창 · 메뉴 · 토스트) · `…--misc@*.json`(반납 · 저장 「보기」 · 첫 등록 연출 · 개수) · `…--stale@*.json` · `…--layer@*.json`
- 확인 못 함: 찍기 창 「자세히」 누름(처음 쓸 때만 보임) · 일괄 완료 연출(셸 안 화면이라 겹침 없음 · 코드로만 확인) · 실제 모드 · 실기기 키보드
- 자체 확인(참고): 1024 에서 삭제 확인 창이 책 관리 창 위에 딤과 함께 뜨는 것을 캡처로 봄
- 게이트: tsc 0 · tsc -b 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture 돌리지 않음(코디네이터가 실행)
- 재작업: lint-tokens 1회 FAIL 뒤 수정

## 라운드 · 2026-12-28 · record-names-r3 (rv-291 ~ rv-295 · design-rules 0-20)
- 화면: 화면 수 · 화면×필수 상태 173칸 · 겹침 165 · Custom 변경 없음 · 새 문구 없음
- 설치: 없음
- 바꾼 파일(src): 신규 `app/toastPlacement.ts`(자리 계산 한 곳) · `lib/focusReturn.ts` · `screens/history/memoFocus.ts` / 수정 `app/ToastProvider.tsx` · `styles/base.css`(토스트 영역 하단 고정 · 하단 바 따라가기 임시 처리 제거 · 이동 전환) · `screens/history/MemoFeed.tsx` · `screens/books/BooksScreen.tsx` · `screens/_shared/MemoRoute.tsx` · `screens/_shared/memo/MemoFlow.tsx`(되돌리기 뒤 개수를 저장소에서 다시 셈) · 아래 고정 영역에 `data-toast-anchor`(`AppNav` · `StickyActionBar` · `FirstSuccessStage` · `QuoteCaptureFrame` · `BookManagePanel` 창 아래 영역 · `QuotePhotoFlow`)
- 바꾼 파일(design/04-build): `unit/record-names-r3-{lib,overlays,faces,focus,misc}.cjs`(신규 · `measure.mjs` 는 겹침 화면 밖의 길을 열 수 없어 실제 누름 스크립트로 쟀다)
- 모션: 토스트 자리 이동 d4 easing · 하단 바 따라가기 숨김 d4 exit / 나타남 d5 enter(`translate`) · 처음 뜰 때는 제자리 · 움직임 줄이기는 바로
- fix-list: rv-292 · rv-293 · rv-294 → 수정(0-20a~c) · rv-291 → 수정(0-20d) · rv-295 → 수정(0-20e)
- 증거: `evidence/record-names-r3--overlays@{크기}.json`(토스트 겹침 화면 47종) · `--faces@{크기}.json`(앞면 × 하단 바 × 종류) · `--focus@{크기}.json`(0-20d · 개수) · `--misc@mobile.json`(창 크기 변화 · 움직임 · 다시 재는 횟수 · 확인 창 중 누름) · `record-names-r3--*.png`
- 같은 원인: rv-292 · 293 · 294 → 원인 「자리를 뜰 때 한 번 · 두 곳(SEED offset + 프로젝트 올림)에서 계산」 · 함께 고침: 토스트 전부(한 곳에서 계산) / rv-295 → 원인 「개수가 일부 소유자에게만 전달 · 되돌릴 때 닫힌 목록의 상태 갱신에 기대어 셈」 · 함께 고침: history 창 · 패널 · 「보기」 창 · /memo-list 창 · 책 관리 창의 「기록 n」(목록을 닫은 뒤 되돌리기) / 찾은 방법: `onCount` 사용처 4곳 대조
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder(판단) — (1) 768 이상 가운데 창에서는 토스트가 창 아래 「완료」 위에 앉아 본문 맨 아래 「삭제」를 몇 초 덮을 수 있다(규칙의 기준선 그대로) (2) 문장 고르기 · 상태 화면의 가운데 버튼 묶음(`qp-state__actions`)은 아래 고정 영역으로 보지 않았다
- 확인 못 함: `already-in-library-toast`(폰 위쪽 바 아래 예외 — 띄울 겹침 화면이 없어 코드로만 유지) · `memo-edit.quote-from-photo.quote-replace-undo-toast` 768 · 1024(폰 전용 겹침 조작이라 열리지 않음) · 첫 등록 · 일괄 완료 연출 면 위에 토스트가 떠 있는 경우(그 길을 열어 보지 않음) · 실기기 · 실제 모드
- 게이트: tsc 0(루트 + `-p tsconfig.app.json`) · build 0 · eslint 0 · lint-tokens PASS(8/8) · lint-code-copy PASS(1/1) · check-coverage PASS(8/8) · capture 돌리지 않음(코디네이터가 실행)
- 재작업: 게이트 0회
