// 클로드 제작 2D 아이콘(public/assets/2d-claude/icons) 파일 내용 그대로 인라인 (?raw)
import good from "../../public/assets/2d-claude/icons/rating-line-good.svg?raw";
import difficult from "../../public/assets/2d-claude/icons/rating-line-difficult.svg?raw";
import bad from "../../public/assets/2d-claude/icons/rating-line-bad.svg?raw";
import oneLiner from "../../public/assets/2d-claude/icons/one-liner-line.svg?raw";
import books from "../../public/assets/2d-claude/icons/nav-books.svg?raw";
import booksFill from "../../public/assets/2d-claude/icons/nav-books-fill.svg?raw";
import search from "../../public/assets/2d-claude/icons/nav-search.svg?raw";
import searchFill from "../../public/assets/2d-claude/icons/nav-search-fill.svg?raw";
import scan from "../../public/assets/2d-claude/icons/nav-scan.svg?raw";
import history from "../../public/assets/2d-claude/icons/nav-history.svg?raw";
import historyFill from "../../public/assets/2d-claude/icons/nav-history-fill.svg?raw";
import my from "../../public/assets/2d-claude/icons/nav-my.svg?raw";
import myFill from "../../public/assets/2d-claude/icons/nav-my-fill.svg?raw";

export const RATING_ICON = { good, difficult, bad };
/** 한 줄 평 있음 표시(선 아이콘 · currentColor) — 목록 · 격자 · 히스토리 · 검색 글 줄 */
export const ONE_LINER_ICON = oneLiner;
export const NAV_ICON = {
  books: { line: books, fill: booksFill },
  search: { line: search, fill: searchFill },
  register: { line: scan, fill: scan },
  history: { line: history, fill: historyFill },
  my: { line: my, fill: myFill },
};
export const SCAN_ICON = scan;
import memoLine from "../../public/assets/2d-claude/icons/memo-line.svg?raw";
import memoDraft from "../../public/assets/2d-claude/icons/memo-draft.svg?raw";
import recordMark from "../../public/assets/2d-claude/icons/record-mark.svg?raw";
import recordMarkFilled from "../../public/assets/2d-claude/icons/record-mark-filled.svg?raw";

/** 책 관리 창 「메모」 줄 아이콘 · 「쓰던 메모」 줄 아이콘 (currentColor) */
export const MEMO_ICON = { line: memoLine, draft: memoDraft };
/** 「기록 있음」 표시(연필 + 밑줄 · currentColor) — 목록 · 격자 · 히스토리 카드 (design-rules 1-15 H) */
export const RECORD_MARK_ICON = recordMark;
/** 「기록」 토글 켜짐 — 채운 모양(종이 면 currentColor · 안쪽 선은 --icon-cutout = 토글 면 색 · 인라인 SVG 로만 · design-rules 1-16 I) */
export const RECORD_MARK_FILLED_ICON = recordMarkFilled;
