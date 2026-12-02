# 레퍼런스 링크

PC 웹사이트처럼 uibowl 에 없는 레퍼런스는 여기에 링크를 적는다. `/collect` 가 `capture-refs` 로 링크마다 화면 크기별(예: desktop · mobile)로 캡처해 `inbox/` 에 넣는다.
`design/config.json` 의 `referenceSource` 에 `capture` 가 있어야 한다.

- **URL** — 그 화면이 바로 열리는 주소. 하위 페이지를 스스로 찾아 들어가지 않는다 → 보고 싶은 화면마다 한 줄
- **앱** — 사이트 표기. 소문자 영문·숫자 한 토큰, `-` 없음 (예: `notion` · `stripe`). 같은 사이트는 항상 같은 표기
- **화면** — 소문자 kebab-case 의미 이름 (예: `home` · `pricing` · `search-result`)
- **화면 크기** — `design/config.json` 의 viewports 이름 쉼표 목록. 비우면 전부 (반응형 비교)

로그인이 필요한 화면 · 메뉴를 눌러야 보이는 상태는 자동으로 찍지 않는다. 결과는 `capture-report.md` 에 남고, 실패한 장은 그 파일명대로 직접 캡처해 `inbox/` 에 넣는다.

> 2차 수집 (2026-11-09 · 사용자 승인한 코디네이터 초안) — 목적: 표지 중심 서재 · 책 상세 · 태블릿 2단 배치의 시각 완성도. 로그인 없이 열리는 공개 페이지만.

| URL | 앱 | 화면 | 화면 크기 |
|---|---|---|---|
| https://www.goodreads.com/book/show/5907.The_Hobbit | goodreads | book-detail | mobile, tablet |
| https://www.thestorygraph.com/ | storygraph | home | mobile, tablet |
| https://literal.club/ | literal | home | mobile, tablet |
| https://oku.club/ | oku | home | mobile, tablet |
| https://www.notion.com/ko | notion | home | mobile, tablet-landscape |
| https://evernote.com/ko-kr | evernote | home | mobile, tablet-landscape |

> 3차 수집 (2026-11-26 · 사용자 요청 링크) — 2-2a 메모: 노션 · 에버노트 공개 소개 페이지에 실린 제품 화면에서 메모 목록 · 편집 · 넓은 화면 분할(G7) · 쪽 표시 · 정렬 힌트. 위 표의 마지막 두 줄.

> 4차 수집 (2026-11-29 · 사용자 승인한 코디네이터 초안) — 메모가 많이 쌓였을 때의 기록 피드: 날짜 묶음 · 스크롤 고정 날짜 머리(Day One) · 하이라이트 책별 묶음 · 책 필터 · 검색(Readwise). 공개 소개 페이지에 실린 제품 화면만.

| URL | 앱 | 화면 | 화면 크기 |
|---|---|---|---|
| https://dayoneapp.com/ | dayone | home | mobile, tablet |
| https://dayoneapp.com/features/ | dayone | features | mobile, tablet |
| https://readwise.io/ | readwise | home | mobile, tablet |
| https://readwise.io/read | readwise | reader | mobile, tablet |
