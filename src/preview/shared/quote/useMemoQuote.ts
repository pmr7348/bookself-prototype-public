// 시안용 — 문장 입력(메모 · 문장 중 「문장」 모드) 상태 (?state=from-photo|empty|quick|near-limit|save-error) · 캡처 기본은 from-photo
import { useState } from "react";
import { BOOK, MAX, QUOTE_FROM_PHOTO } from "./data";

export type MemoView = "from-photo" | "empty" | "quick" | "near-limit" | "save-error";

const FILL = "읽는 시간은 눈에 보이지 않는 곳에서 먼저 자란다. 그러니 한 줄을 오래 바라보아도 괜찮다. 시간이 지나야 보이는 문장이 있다. ";
export function useMemoQuote() {
  const raw = new URLSearchParams(location.search).get("state") ?? "from-photo";
  const view = (["from-photo", "empty", "quick", "near-limit", "save-error"].includes(raw) ? raw : "from-photo") as MemoView;
  const init = view === "empty" ? "" : view === "near-limit" ? (QUOTE_FROM_PHOTO + " " + FILL.repeat(4)).slice(0, MAX - 22) : QUOTE_FROM_PHOTO;
  const [quote, setQuote] = useState(init);
  const [thought, setThought] = useState("");
  const [chapter, setChapter] = useState(view === "empty" ? "" : "3장");
  const [page, setPage] = useState(view === "empty" ? "" : "45");
  const remaining = MAX - quote.length;
  return { view, quote, setQuote: (v: string) => setQuote(v.slice(0, MAX)), thought, setThought, chapter, setChapter, page, setPage, remaining, near: remaining <= 50, quick: view === "quick", fromPhoto: view === "from-photo" || view === "quick" || view === "near-limit", book: BOOK, max: MAX, error: view === "save-error" };
}
