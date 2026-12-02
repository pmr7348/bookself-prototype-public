// 시안용 임시 문구
import { createRoot } from "react-dom/client";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "../../styles/layout.css";
import "../shared/brand.css";
import BooksA from "./BooksA";
import HistoryA from "./HistoryA";

const screen = new URLSearchParams(location.search).get("screen") ?? "books";
createRoot(document.getElementById("root")!).render(screen === "history" ? <HistoryA /> : <BooksA />);
