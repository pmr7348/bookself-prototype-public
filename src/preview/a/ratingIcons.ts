// 시안용 — 클로드 제작 2D 아이콘(public/assets/2d-claude/icons) 파일 내용 그대로 인라인 (?raw)
import good from "../../../public/assets/2d-claude/icons/rating-good.svg?raw";
import difficult from "../../../public/assets/2d-claude/icons/rating-difficult.svg?raw";
import bad from "../../../public/assets/2d-claude/icons/rating-bad.svg?raw";
import books from "../../../public/assets/2d-claude/icons/nav-books.svg?raw";
import booksFill from "../../../public/assets/2d-claude/icons/nav-books-fill.svg?raw";
import search from "../../../public/assets/2d-claude/icons/nav-search.svg?raw";
import searchFill from "../../../public/assets/2d-claude/icons/nav-search-fill.svg?raw";
import scan from "../../../public/assets/2d-claude/icons/nav-scan.svg?raw";
import history from "../../../public/assets/2d-claude/icons/nav-history.svg?raw";
import historyFill from "../../../public/assets/2d-claude/icons/nav-history-fill.svg?raw";
import my from "../../../public/assets/2d-claude/icons/nav-my.svg?raw";
import myFill from "../../../public/assets/2d-claude/icons/nav-my-fill.svg?raw";

export const RATING_ICON = { good, difficult, bad };
export const NAV_ICON = {
  books: { line: books, fill: booksFill },
  search: { line: search, fill: searchFill },
  register: { line: scan, fill: scan },
  history: { line: history, fill: historyFill },
  my: { line: my, fill: myFill },
};
