// 시안용 임시 문구
import { createRoot } from "react-dom/client";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "../../styles/layout.css";
import "../shared/brand.css";
import BooksA from "./BooksA";
import HistoryA from "./HistoryA";
import QuotePickA from "./quote/QuotePickA";
import MemoQuoteA from "./quote/MemoQuoteA";

const screen = new URLSearchParams(location.search).get("screen") ?? "books";
// 2-2b 문장 수집 라운드: quote-pick · memo-edit(문장 모드) 가 대표 화면. books · history 는 지난 라운드 시안 그대로
const view = screen === "quote-pick" ? <QuotePickA /> : screen === "memo-edit" ? <MemoQuoteA /> : screen === "history" ? <HistoryA /> : <BooksA />;
createRoot(document.getElementById("root")!).render(view);
