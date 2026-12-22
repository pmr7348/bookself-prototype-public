import { useEffect, useState } from "react";
import { ManageSheet } from "./BookManage";
import { MemoFlow } from "./memo/MemoFlow";
import { useBookManage } from "./useBookManage";
import { api } from "../../lib/api";
import { useSupabase } from "../../lib/dataSource";
import { backOr, navigate, useRoute } from "../../lib/router";
import { QuickQuote } from "./memo/QuickQuote";
import { draftStore } from "../../lib/memoDraft";
import type { Book, MemoContext } from "../../lib/types";

/**
 * 주소로 여는 메모 화면(/memo-list · /memo-edit) — 모든 상태가 ?state= 로 열린다.
 * 어느 책 · 어떤 입력으로 시작하는지는 응답(msw 의 memo-context)이 정한다. 실제 모드는 주소 ?book= (ISBN).
 */
export default function MemoRoute({ stage }: { stage: "list" | "edit" }) {
  const route = useRoute();
  // 목록 위쪽 바의 책 제목 줄(「›」)이 여는 책 관리 창 — 어떤 길로 들어와도 같다 (design-rules 1-16 G)
  const manage = useBookManage({ onEvent: () => {} });
  const [ready, setReady] = useState<{ book: Book; ctx: MemoContext } | null>(null);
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
        onExit={() => backOr("/books")}
        onOpenManage={() => manage.open(book)}
      />
      <ManageSheet ctl={manage} />
    </>
  );
}
