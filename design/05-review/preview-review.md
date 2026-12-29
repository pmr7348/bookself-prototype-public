# 시안 검수 (preview)
- 대상: src/preview/a · b × books(첫 책 스캔 안내 · books.first-scan) · search(처음 등록 안내 · search.default-first — 두 안 공통 코드 src/preview/shared/firstscan/SearchFirst.tsx) · 검수일 2026-12-23 · 회차 1 (first-book-r1 라운드 · 브랜치 first-book-r1. 지난 문장 수집 라운드 판정 파일은 design/05-review/history/preview-review-quote-r1-2.md 로 남김)
- 캡처: design/05-review/preview/{a,b}--{books,search}@{mobile,mobile-min,tablet,tablet-landscape}.png 전부 16장 (mobile 375×812 · mobile-min 360×800 · tablet 768×1024 · tablet-landscape 1024×768 — 16장 모두 직접 열어 크기마다 따로 봄 · capturedAt 2026-12-23T06:36:42Z)
- 시안 해시: sha256:a3fbfc2e230db27b5dd96c08722c6f49b87df0f6234d133f387b37913e7c13a7
- 대조: direction.md(A 「곁길 한 줄」 · B 「두 갈래 길」 · 5개 축 표) · screens.json books.first-scan(primaryAction single start-first-scan) · search.default-first(single focus-search-input) · content.json screens.books.first-scan · screens.search.default-first · design/rules/quality-bar.md · motion.md · asset-pipeline.md · ux-laws.project.md · audit-checks.project.md · design/assets/asset-registry.json · 코드 src/preview/{a,b}/firstscan/ · src/preview/shared/firstscan/
- 참고: 시안 화면은 routes.json 밖이라 measure 수치는 쓰지 않음(크기 · 위치는 상대 표현 · 규격은 토큰 이름 · 코드로 인용). 문구는 판정하지 않음(content.json 키 그대로임만 확인). 틀(상단 머리 · 탭 줄 · 하단 탭바 · 사이드바 · 검색 화면 전체)은 지금 src/ 화면을 그대로 불러 써서 두 안이 같으므로, 이번 판정은 books 의 보조 행동 묶음과 search 의 안내 한 줄에 맞춤

## 지적
| id | 안.화면 | 심각도 | 근거 태그 | 지적 (관찰) | 제안 | 담당 | 상태 |
|---|---|---|---|---|---|---|---|
| pv-57 | a.books | Minor | law:심미적 사용성 효과 · llm-inferred | 375 캡처만 곁길 묶음이 들어오는 모션 도중에 찍혔다 — 안내 한 줄 「책이 손에 없어도 제목으로 찾을 수 있어요」와 글자 단추 「제목으로 찾아 등록」이 360 · 768 · 1024 캡처보다 눈에 띄게 옅다(단추 글자가 검정이 아니라 회색). 코드: `.fsa__side` 가 `--seed-duration-d6` 늦게 `--seed-duration-d5` 동안 들어옴 · 캡처 때 건너뛰지 않음. motion.md 4장 「캡처는 모션이 끝난 상태로 찍힌다」와 다르고, 사용자가 375 에서 두 안을 나란히 보면 A 의 곁길이 실제보다 더 약해 보여 비교가 기운다 | 시안 캡처 때(예: 캡처 표시 쿼리 · `document.fonts` 뒤 대기) 들어오기 모션을 건너뛰거나 끝날 때까지 기다린 뒤 다시 찍는다. B 카드 등장(d6 늦게 d6)도 같은 처리 | rules-builder | open |
| pv-58 | b.books | Minor | ui-detail:F · law:힉스의 법칙 | 4개 크기 모두 행 카드 「제목으로 찾아 등록」이 스캔 버튼과 같은 폭인데 높이는 스캔 버튼보다 커서(코드 `.fsb__card` 최소 높이 `x16 + x2` · 안내가 카드 안에서 두 줄), 면적으로는 보조 행동이 주 행동보다 크다. 굵은 검정 제목 + 원형 칩까지 더해 스캔 버튼 바로 아래 두 번째 눈길 자리가 된다. ui-detail F 「주 행동은 가장 크고 대비가 강한 조작 요소」 중 「가장 큼」이 깨짐. 다만 초록 채움 대 흰 면 · 옅은 테두리의 대비 차가 커서 첫 눈길은 여전히 스캔 버튼으로 감 — 과업 영향이 크지 않다고 보아 Major 후보에서 한 단계 내림 | 카드 높이를 스캔 버튼 높이 이하로(안내를 한 줄로 줄이거나 제목 · 안내 글 크기 한 단계 낮춤 · 최소 높이를 버튼 높이에 맞춤) 해 면적에서도 주 행동이 앞서게. 컨셉(같은 폭 두 갈래)은 유지 가능 | rules-builder | open |
| pv-59 | a.books · b.books | Minor | usability:변화제시성 · law:도허티 임계 | mo-01 일부: 움직임 줄이기 블록의 투명도 전환 곡선이 `linear` — SEED timing-function 토큰이 아니다(A `fsa-fade var(--seed-duration-d2) linear` · B `fsb-fade var(--seed-duration-d2) linear`). motion.md 「값은 SEED 토큰」 · 지난 라운드 pv-53 과 같은 종류 | `linear` 를 `--seed-timing-function-easing` 으로 | rules-builder | open |
| pv-60 | b.books | Minor | usability:변화제시성 · law:도허티 임계 | mo-01 일부: 카드를 누를 때 돋보기가 기울어지는 반응(`.fsb__card:active .fsb__chip svg`)의 전환 길이가 `--seed-duration-d5` 다. motion.md 2장 「반응(마이크로) d1~d3」 — 같은 카드의 눌림 축소 · 배경은 d3 인데 돋보기만 전환 길이라, 손을 뗀 뒤에도 돋보기가 늦게 따라온다 | 눌림 반응은 `--seed-duration-d3` 이하로(카드 눌림과 같은 길이). 등장 때 기울었다 펴지는 연출(fsb-tilt · d6)은 그대로 | rules-builder | open |

## 고정 점검
| 점검 id | 안.화면 | 결과 | 관찰 | 지적 id |
|---|---|---|---|---|
| qb-01 | a.books | 일부 | 4개 크기: 머리(내 서재 0 권) → 탭 줄 → 히어로 일러스트 → 제목 · 설명 → 초록 「첫 책 스캔하기」(가운데 · 최소 폭) → 안내 한 줄 → 밑줄 글자 단추 「제목으로 찾아 등록 ›」. 묶음 전체가 가운데 한 축 · 안내와 단추가 붙은 한 묶음 · 기본 브라우저 모양 없음. 360 에서도 제목 · 설명 · 안내 · 단추 모두 한 줄. 남은 것: 375 캡처만 곁길 묶음이 들어오는 모션 도중이라 옅음 | pv-57 |
| qb-01 | b.books | 보임 | 4개 크기: 같은 틀 → 초록 「첫 책 스캔하기」가 열 폭(최대 x16×5)을 채움 → 같은 폭 · 같은 좌우 끝의 행 카드[원형 중립 칩(돋보기) · 굵은 제목 + 연한 안내 두 줄 · 오른쪽 ›]. 버튼과 카드 사이 간격 일정 · 카드 안 칩 · 글 · 화살표 세로 가운데 맞음 · 768 · 1024 도 같은 관계. 안내 두 줄은 「책이 손에 없어도 / 제목으로 찾을 수 있어요」 구 단위로 갈려 마지막 한두 글자만 넘어가는 줄 없음(ui-detail G) | - |
| qb-01 | a · b.search | 보임 | 두 안 같은 코드 · 4개 크기 같은 모습: 「검색」 머리 → 입력 칸 + 스캔 아이콘 단추 → 일러스트 → 「찾는 책을 검색해 보세요」 → 안내 한 줄(search-hint-first) → 중립 「ISBN으로 등록」. 360 에서 안내 한 줄 유지 · 정렬 가운데 한 축 | - |
| qb-06 | a · b (books) | 보임 | 컨셉 이름 · 한 줄 주장 두 안 모두 있음(direction.md). 축별: ① 레이아웃 다름(A 좁은 버튼 + 가운데 글자 두 줄 / B 열 폭 버튼 + 같은 폭 카드 쌓임 — 캡처에서 바로 보임) ② 시각 톤 다름(A 면 · 테두리 없음 / B 테두리 카드 · 원형 칩) ③ 상호작용 다름(A 밑줄 글자만 눌림 / B 카드 전체 + › — 캡처에서 눌림 단위가 보임) ④ 모션 다름(코드: A 투명도 + x1 이동 · B 튀어 오름 + 돋보기 기울기 — 캡처로는 안 보임) ⑤ 그래픽 다름(A 새 그림 0 / B 돋보기 선 아이콘). 캡처에서 보이는 차이 4개 축(①②③⑤) — 3개 이상 충족. 완성도는 같은 틀 위라 비슷함(375 A 옅음은 pv-57) | - |
| qb-02 | a.books | 보임 | 초록: 「첫 책 스캔하기」(주 행동 하나) · 하단 탭 가운데 등록 원(768 · 1024 사이드바 등록 원) · 히어로 일러스트 안 스캔 틀(그림). 곁길 안내 · 단추는 중립 회색 · 검정. 선택 상태(탭 「내 책」 밑줄)는 진한 중립. 빨강 없음 | - |
| qb-02 | b.books | 보임 | 초록: 「첫 책 스캔하기」 · 등록 원 · 일러스트 그림뿐. 카드 테두리 · 칩 면 · 제목 · 안내 · › 모두 중립. 선택 탭 진한 중립 · 빨강 없음 | - |
| qb-02 | a · b.search | 보임 | 초록은 등록 원(하단 탭 · 사이드바)과 일러스트 표지 띠뿐. 이 상태의 주 행동은 입력 칸(focus-search-input)이고 「ISBN으로 등록」 · 스캔 아이콘 단추는 중립. 선택 탭(검색) 진한 중립 · 빨강 없음 | - |
| qb-03 | a.books · b.books · a · b.search | 보임 | 두 대표 화면 모두 책 표지가 나오지 않는다(빈 서재 안내 · 검색 시작 안내) — 어긋날 표지 없음 | - |
| as-01 | a.books · b.books | 보임 | 히어로 `books--first-scan` — asset-registry `ready` · `HeroVisual.tsx` 가 `public/assets/2d-claude/books--first-scan.svg` 를 불러옴. 4개 크기 깨짐 · 늘어짐 · 흐림 없음. B 돋보기는 앱 글리프(`GlyphSearch` · 코드 선 아이콘)라 소스 등록 대상 아님. firstscan 코드에 외부 URL(`http`) 없음 | - |
| as-01 | a · b.search | 보임 | `search--start` — asset-registry `ready` · `PeakArt.tsx` 가 `public/assets/2d-claude/search--start.svg` 를 불러옴. 4개 크기 같은 크기 · 선명 · 외부 URL 없음 | - |
| mo-01 | a.books | 일부 | 책 목록 필수 모션(탭 전환 · 필터 등)은 틀이 실제 src 모듈 그대로. 새 요소: 곁길 묶음 들어오기 `--seed-duration-d5` · `--seed-timing-function-enter` · 늦춤 `--seed-duration-d6` · 이동 `--seed-dimension-x1` · 글자 단추 눌림은 SEED ActionButton 내장 · 직접 ms · cubic-bezier 없음. 남은 것: 움직임 줄이기 곡선 `linear` | pv-59 |
| mo-01 | b.books | 일부 | 카드 들어오기 d6 · `enter-expressive` · 눌림 축소 0.97 + 배경(d3 · `pressed-scale` · `easing`) · 돋보기 등장 기울기(d6) — 직접 ms · cubic-bezier 없음. 남은 것: 움직임 줄이기 곡선 `linear` · 눌림 때 돋보기 반응이 d5 | pv-59 · pv-60 |
| mo-01 | a · b.search | 보임 | 새 모션 없음 — 안내 한 줄만 바뀌고 화면은 src 의 검색 모듈(EmptyState · PeakArt · TextField) 그대로. 도서 검색 필수 모션(입력 중 결과 갱신 · 묶음 등장)은 입력 뒤 상태라 이 캡처 대상 밖 · SearchFirst.tsx 에 직접 ms · cubic-bezier 없음 | - |

## 배정 요청 확인 (주 행동 위계 · 360 한 줄 · 눌림 영역)
- 주 행동 위계: A — 「첫 책 스캔하기」가 4개 크기 모두 유일한 색 면 · 가장 큰 조작 요소, 곁길은 더 작은 글자 · 아래 · 중립(ui-detail F 지킴). B — 첫 눈길은 초록 채움 버튼으로 가지만 행 카드가 면적으로 더 큼(pv-58 · Minor).
- 360 한 줄: A 제목 · 설명 · 안내 · 글자 단추 모두 한 줄. B 카드 제목 한 줄 · 안내는 4개 크기 모두 의도된 두 줄(구 단위로 갈림 · `text-wrap: balance`) — G 위반 아님. search 안내 한 줄 유지.
- 눌림 영역 44 이상(코드 기준 · 수치 측정 아님): A 글자 단추 최소 높이 `x10 + x1` · 최소 폭 `x16 × 2` · B 카드 최소 높이 `x16 + x2`(카드 전체가 눌림) — 둘 다 44 이상. B 칩은 장식(aria-hidden)이라 따로 눌리지 않음.

## 요약
- Critical 0 · Major 0 · Minor 4 (미해결 Critical 0 · Major 0)
- 판정: PASS — 미해결 Critical/Major 0
