# 레퍼런스 링크 캡처 결과
- 실행: 2026-11-29T21:16:45+09:00 · 대상 20장 · 성공 8 · 확인 필요 0 · 실패 5 · 건너뜀 7
- 입력: `design/01-research/links.md` · 저장: `design/01-research/inbox/` · 실패 화면: `design/01-research/capture-failed/`

| 파일 | 앱 | 화면 | 화면 크기 | URL | 결과 | 사유 · 메모 | 대응 |
|---|---|---|---|---|---|---|---|
| goodreads-book-detail-mobile.png | goodreads | book-detail | mobile | https://www.goodreads.com/book/show/5907.The_Hobbit | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| goodreads-book-detail-tablet.png | goodreads | book-detail | tablet | https://www.goodreads.com/book/show/5907.The_Hobbit | ✗ 실패 | 봇 확인(캡차) 화면 | 브라우저로 직접 열어 캡처 |
| storygraph-home-mobile.png | storygraph | home | mobile | https://www.thestorygraph.com/ | ✗ 실패 | 캡처 실패 — page.evaluate: Execution context was destroyed, most likely because of a navigation. | 직접 캡처 |
| storygraph-home-tablet.png | storygraph | home | tablet | https://www.thestorygraph.com/ | ✗ 실패 | 접근 차단 (응답 403) — 봇 차단 가능성 | 브라우저로 직접 열어 캡처 |
| literal-home-mobile.png | literal | home | mobile | https://literal.club/ | ✗ 실패 | 접근 차단 (응답 403) — 봇 차단 가능성 | 브라우저로 직접 열어 캡처 |
| literal-home-tablet.png | literal | home | tablet | https://literal.club/ | ✗ 실패 | 접근 차단 (응답 403) — 봇 차단 가능성 | 브라우저로 직접 열어 캡처 |
| oku-home-mobile.png | oku | home | mobile | https://oku.club/ | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| oku-home-tablet.png | oku | home | tablet | https://oku.club/ | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| notion-home-mobile.png | notion | home | mobile | https://www.notion.com/ko | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| notion-home-tablet-landscape.png | notion | home | tablet-landscape | https://www.notion.com/ko | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| evernote-home-mobile.png | evernote | home | mobile | https://evernote.com/ko-kr | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| evernote-home-tablet-landscape.png | evernote | home | tablet-landscape | https://evernote.com/ko-kr | ↷ 건너뜀 | inbox 에 이미 있음 | - |
| dayone-home-mobile.png | dayone | home | mobile | https://dayoneapp.com/ | ✓ 성공 | 페이지가 길어 위 3248px 만 (전체 10928px) | - |
| dayone-home-tablet.png | dayone | home | tablet | https://dayoneapp.com/ | ✓ 성공 | 페이지가 길어 위 4096px 만 (전체 9224px) | - |
| dayone-features-mobile.png | dayone | features | mobile | https://dayoneapp.com/features/ | ✓ 성공 | 페이지가 길어 위 3248px 만 (전체 19205px) | - |
| dayone-features-tablet.png | dayone | features | tablet | https://dayoneapp.com/features/ | ✓ 성공 | 페이지가 길어 위 4096px 만 (전체 17736px) | - |
| readwise-home-mobile.png | readwise | home | mobile | https://readwise.io/ | ✓ 성공 | 페이지가 길어 위 3248px 만 (전체 8754px) | - |
| readwise-home-tablet.png | readwise | home | tablet | https://readwise.io/ | ✓ 성공 | 페이지가 길어 위 4096px 만 (전체 8126px) | - |
| readwise-reader-mobile.png | readwise | reader | mobile | https://readwise.io/read | ✓ 성공 | 페이지가 길어 위 3248px 만 (전체 11887px) | - |
| readwise-reader-tablet.png | readwise | reader | tablet | https://readwise.io/read | ✓ 성공 | 페이지가 길어 위 4096px 만 (전체 12888px) | - |

## 직접 캡처가 필요한 파일
아래 이름 그대로 `design/01-research/inbox/` 에 넣고 `/collect` 를 다시 부른다 (이미 있는 파일은 다시 찍지 않는다).

- `goodreads-book-detail-tablet.png` — https://www.goodreads.com/book/show/5907.The_Hobbit · tablet 768px 너비 · 사유: 봇 확인(캡차) 화면
- `storygraph-home-mobile.png` — https://www.thestorygraph.com/ · mobile 375px 너비 (크롬 개발자도구 기기 모드) · 사유: 캡처 실패 — page.evaluate: Execution context was destroyed, most likely because of a navigation.
- `storygraph-home-tablet.png` — https://www.thestorygraph.com/ · tablet 768px 너비 · 사유: 접근 차단 (응답 403) — 봇 차단 가능성
- `literal-home-mobile.png` — https://literal.club/ · mobile 375px 너비 (크롬 개발자도구 기기 모드) · 사유: 접근 차단 (응답 403) — 봇 차단 가능성
- `literal-home-tablet.png` — https://literal.club/ · tablet 768px 너비 · 사유: 접근 차단 (응답 403) — 봇 차단 가능성
