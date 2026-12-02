// 시안용 임시 문구 — A안 표지 격자 보기(살 책 탭: 정가 + 구매 버튼). 캡처가 ?screen= 하나만 열 수 있어 격자로 연 진입 파일을 따로 둔다 (history 는 안내만)
import { createRoot } from "react-dom/client";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@seed-design/css/all.css";
import "../../../styles/layout.css";
import "../../shared/brand.css";
import BooksA from "../BooksA";

const screen = new URLSearchParams(location.search).get("screen") ?? "books";
createRoot(document.getElementById("root")!).render(
  screen === "books" ? (
    <BooksA fixedView="grid" fixedTab="wish" />
  ) : (
    <main style={{ display: "grid", placeItems: "center", minHeight: "100dvh", padding: "var(--seed-dimension-x6)", textAlign: "center", color: "var(--seed-color-fg-neutral-muted)", font: "var(--seed-font-size-t5) var(--seed-font-family)" }}>
      이 진입 파일은 책 화면의 격자 보기만 열어요. 히스토리는 A안 기본 진입 파일에서 봐요.
    </main>
  ),
);
