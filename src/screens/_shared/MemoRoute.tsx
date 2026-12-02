import { useEffect, useState } from "react";
import { ManageSheet } from "./BookManage";
import { MemoFlow } from "./memo/MemoFlow";
import { useBookManage } from "./useBookManage";
import { api } from "../../lib/api";
import { useSupabase } from "../../lib/dataSource";
import { backOr, useRoute } from "../../lib/router";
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
      const book = lib.books.find((b) => b.id === ctx.bookId);
      if (live && book) setReady({ book, ctx });
    })().catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!ready) return null;
  const { book, ctx } = ready;
  const target = stage === "edit" ? (ctx.edit ?? draftStore.NEW) : draftStore.NEW;
  return (
    <>
      <MemoFlow
        book={book}
        variant="screen"
        start={stage === "edit" ? { stage: "edit", target } : { stage: "list" }}
        ctx={stage === "edit" ? ctx : { ...ctx, edit: undefined, prefill: undefined, autoSave: undefined }}
        onExit={() => backOr("/books")}
        onOpenManage={() => manage.open(book)}
      />
      <ManageSheet ctl={manage} />
    </>
  );
}
