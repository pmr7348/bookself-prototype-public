import { navigate } from "./router";
import type { Book } from "./types";

/** 반납 토스트 「내 책에서 보기」의 목적지 — 내 책 탭 · 「없지만 읽음」 칩 · 방금 반납한 책 강조 (design-rules 0-2e · 0-2h) */
export const returnViewUrl = (isbn: string) => `/books?tab=own&filter=read_not_owned&focus=${encodeURIComponent(isbn)}`;

type ViewHandler = (isbn: string) => void;
let handler: ViewHandler | null = null;

/** 책 화면이 열려 있는 동안 건다 — 같은 화면 안에서 탭 · 칩만 옮긴다. 책 화면이 아니면 비어 있어 주소 표지로 이동한다 */
export function setReturnViewHandler(h: ViewHandler | null) {
  handler = h;
}

/** 토스트는 앱 공통 층이라 화면이 바뀐 뒤에도 눌린다 — 누른 때 열려 있는 화면이 받는다 */
export function viewReturned(isbn: string) {
  if (handler) handler(isbn);
  else navigate(returnViewUrl(isbn));
}

// 되돌리기는 토스트를 띄운 화면이 이미 닫혀 있어도 동작한다 — 지금 열린 책 화면에 알린다 (강조 해제 · 목록 되돌림)
const restoredListeners = new Set<(b: Book) => void>();
export function onBookRestored(fn: (b: Book) => void) {
  restoredListeners.add(fn);
  return () => {
    restoredListeners.delete(fn);
  };
}
export const emitBookRestored = (b: Book) => restoredListeners.forEach((fn) => fn(b));
