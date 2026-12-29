import { useEffect, useState } from "react";
import { ManageSheet } from "./BookManage";
import { MemoFlow } from "./memo/MemoFlow";
import { useBookManage } from "./useBookManage";
import { firstShown, focusWhenClear, inViewport } from "../../lib/focusReturn";
import { api } from "../../lib/api";
import { useSupabase } from "../../lib/dataSource";
import { backOr, navigate, useRoute } from "../../lib/router";
import { QuickQuote } from "./memo/QuickQuote";
import { draftStore } from "../../lib/memoDraft";
import type { Book, MemoContext } from "../../lib/types";

/** 주소로 연 기록 목록을 닫은 뒤의 포커스 — 돌아간 화면에 보이는 그 책의 카드 → 그 화면의 제목(책 화면은 고른 책 탭). 지워진 책(null)은 바로 제목 (design-rules 0-20d) */
function focusReturned(bookId: string | null) {
  focusWhenClear((late) => {
    if (location.pathname === "/memo-list") return null;
    const card = bookId ? firstShown(`li[data-card="${CSS.escape(bookId)}"] button`) : null;
    // 「돌아간 화면에 보이는 카드」 — 화면 밖이면 스크롤하지 않고 제목으로
    if (card && inViewport(card)) return card;
    // 돌아간 화면이 아직 그려지는 중이면 그 책의 카드를 조금 더 기다린다
    if (bookId && !card && !late) return null;
    return firstShown('.filter-bar__tabs [role="tab"][aria-selected="true"]') ?? firstShown('[data-testid="reading-title"]') ?? firstShown(".shell__main h1:not(.sr-only)") ?? (late ? firstShown(".shell__main h1") : null);
  });
}

/**
 * 주소로 여는 메모 화면(/memo-list · /memo-edit) — 모든 상태가 ?state= 로 열린다.
 * 어느 책 · 어떤 입력으로 시작하는지는 응답(msw 의 memo-context)이 정한다. 실제 모드는 주소 ?book= (ISBN).
 */
export default function MemoRoute({ stage }: { stage: "list" | "edit" }) {
  const route = useRoute();
  // 목록 위쪽 바의 책 제목 줄(「›」)이 여는 책 관리 창 — 어떤 길로 들어와도 같다 (design-rules 1-16 G)
  const [ready, setReady] = useState<{ book: Book; ctx: MemoContext } | null>(null);
  // 창에서 바꾼 값은 목록 · 다시 여는 창이 그대로 읽는다. 책이 지워졌거나 「사고 싶은 책」이 되면 그 기록 목록은 남지 않는다 (히스토리 모아 보기와 같음)
  const manage = useBookManage({
    onEvent: (e) => {
      if (e.type === "removed" || (e.type === "patched" && e.book.ownership === "wish")) {
        backOr("/books");
        focusReturned(null);
      }
      else if (e.type === "patched") setReady((r) => (r && r.book.id === e.book.id ? { ...r, book: e.book } : r));
    },
  });
  useEffect(() => {
    let live = true;
    void (async () => {
      const ctx: MemoContext = useSupabase ? { bookId: route.search.get("book") ?? "", sort: "recent" } : await api.memoContext();
      const lib = await api.library();
      const want = route.search.get("book") ?? ctx.bookId;
      const book = lib.books.find((b) => b.id === want) ?? lib.books[0];
      if (live && book) setReady({ book, ctx });
    })().catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!ready) return null;
  const { book, ctx } = ready;
  // 빠른 담기 — 책을 거치지 않는 문장 입력 (책은 입력 안에서 고른다)
  if (stage === "edit" && ctx.quick)
    return <QuickQuote variant="screen" ctx={ctx} onExit={() => backOr("/books")} onResume={() => navigate("/books?view=reading&quick=1")} onViewSaved={(b, memoId) => navigate(`/memo-list?book=${b.id}&focus=${memoId}`)} />;
  const target = stage === "edit" ? (ctx.edit ?? draftStore.NEW) : draftStore.NEW;
  return (
    <>
      <MemoFlow
        book={book}
        variant="screen"
        focusMemoId={stage === "list" ? (route.search.get("focus") ?? undefined) : undefined}
        start={stage === "edit" ? { stage: "edit", target } : { stage: "list" }}
        ctx={stage === "edit" ? ctx : { ...ctx, edit: undefined, prefill: undefined, autoSave: undefined }}
        onExit={() => {
          backOr("/books");
          focusReturned(book.id);
        }}
        onOpenManage={() => manage.open(book)}
        onCount={(n) => {
          setReady((r) => (r && r.book.memoCount !== n ? { ...r, book: { ...r.book, memoCount: n } } : r));
          manage.memoChanged(book.id, n);
        }}
      />
      <ManageSheet ctl={manage} />
    </>
  );
}
