// 시안용 임시 문구
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "../../styles/layout.css";

// first-book-r1 라운드(2026-12-23): books(첫 책 스캔 안내) · search(처음 등록 안내)가 대표 화면 — 실제 앱 셸 · 스타일로 그린다.
// 지난 라운드 시안(quote-pick · memo-edit · history)은 main-legacy 로 그대로 둔다 (두 스타일이 섞이지 않게 화면마다 따로 불러온다)
const screen = new URLSearchParams(location.search).get("screen") ?? "books";
if (screen === "books" || screen === "search") import("./firstscan/entry").then((m) => m.mount(screen));
else import("./main-legacy");
