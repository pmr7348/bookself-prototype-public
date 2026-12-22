// 시안용 임시 문구
import { createRoot } from "react-dom/client";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "../../styles/layout.css";
import "../shared/brand.css";
import BooksB from "./BooksB";
import QuotePickB from "./quote/QuotePickB";
import MemoQuoteB from "./quote/MemoQuoteB";

// B안은 책 목록만 그렸다. 수정 라운드(히스토리 · 책 목록 재설계)는 선택된 A안만 다시 그렸으므로 다른 화면은 안내만 둔다
const screen = new URLSearchParams(location.search).get("screen") ?? "books";
createRoot(document.getElementById("root")!).render(
  screen === "quote-pick" ? (
    <QuotePickB />
  ) : screen === "memo-edit" ? (
    <MemoQuoteB />
  ) : screen === "books" ? (
    <BooksB />
  ) : (
    <main style={{ display: "grid", placeItems: "center", minHeight: "100dvh", padding: "var(--seed-dimension-x6)", textAlign: "center", color: "var(--seed-color-fg-neutral-muted)", font: "var(--seed-font-size-t5) var(--seed-font-family)" }}>
      B안은 책 목록만 비교용으로 그렸어요. 이 화면은 선택된 A안으로만 다시 그렸어요.
    </main>
  ),
);
