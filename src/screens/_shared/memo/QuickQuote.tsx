import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../app/ToastProvider";
import { api } from "../../../lib/api";
import { t } from "../../../lib/content";
import { memoAccess } from "../../../lib/memo";
import { usePhotoReturnLayer } from "../../../lib/photoReturn";
import { draftStore } from "../../../lib/memoDraft";
import { QUICK_BOOK } from "../../../lib/quote";
import { useOverlayBack } from "../../../lib/router";
import { useInertBehind } from "../../../lib/useInertBehind";
import { useKeyboardFit } from "../../../lib/useKeyboardFit";
import type { Book, MemoContext } from "../../../lib/types";
import { KeyboardStandIn, standInHeight } from "../../../components/custom/KeyboardStandIn/KeyboardStandIn";
import { MemoEdit } from "./MemoEdit";
import { MemoFlow } from "./MemoFlow";
import "./MemoFlow.css";
import "./MemoQuote.css";

const QK = "screens.memo-edit.quote-quick-from-photo";

type Props = {
  /** window = 책 화면 위로 여는 겹침 · screen = 주소(?state=)로 연 화면 */
  variant: "window" | "screen";
  /** 주소로 연 화면이 응답으로 받은 시작 값(미리 고른 책 · 사진에서 가져온 글) */
  ctx?: MemoContext;
  onExit: () => void;
  /** 빠른 입구(「사진으로 문장 담기」)로 열었는가 — 책을 고르지 않고 바로 찍기 창이 열리고, 그 찍기 창의 뒤로는 이 입력이 아니라 들어온 묶음이다 (flows 빠른 담기 1) */
  startPhoto?: boolean;
  /** 「자세히」에서 돌아와 되살리는 열림 — 찍기 창이 열린 채(entry: 빠른 입구로 연 창인가) */
  restore?: { entry: boolean };
  /** 저장 토스트의 「보기」 — 호스트가 그 책의 목록(방금 담은 문장 강조)을 연다 */
  onViewSaved?: (book: Book, memoId: string) => void;
  /** 그 책에 기록이 하나 담겼다 — 책 화면의 개수(「기록 n」)가 따라온다 */
  onAdded?: (bookId: string) => void;
  /** 떠난 뒤 토스트의 「쓰던 글 이어 쓰기」 */
  onResume?: () => void;
};

/**
 * 빠른 담기 — 책을 거치지 않고 책 화면에서 곧장 문장을 담는다 (design-rules 0-14c · 0-14f).
 * 모바일은 전체 화면 · 768~ 가운데 창. 쓰던 글은 어느 책의 쓰던 글과도 섞이지 않는 자기 칸(빠른 담기 보관 칸)에 둔다.
 */
export function QuickQuote({ variant, ctx, onExit, startPhoto = false, restore, onResume, onViewSaved, onAdded }: Props) {
  const toast = useToast();
  const rootRef = useRef<HTMLDivElement>(null);
  const [books, setBooks] = useState<Book[] | null>(null);
  const [bookId, setBookId] = useState<string | null>(() => draftStore.get(QUICK_BOOK, draftStore.NEW)?.bookId ?? ctx?.quick?.bookId ?? null);
  // 빠른 입구로 연 찍기 창이 앞에 있는 동안은 이 입력 창 · 어둡게 층을 그리지 않는다 — 뒤 화면은 다른 세 입구와 같은 어둡게 층 하나만 보인다 (design-rules 0-15a · rv-259)
  const entry = restore ? restore.entry : startPhoto;
  const [front, setFront] = useState(entry);
  usePhotoReturnLayer("quick", () => ({ quick: { entry: false } }));
  useInertBehind(rootRef, variant === "window");
  useOverlayBack(variant === "window", onExit);

  useEffect(() => {
    let live = true;
    api
      .library()
      .then((r) => live && setBooks(r.books.filter((b) => memoAccess(b) === "write")))
      .catch(() => live && setBooks([]));
    return () => {
      live = false;
    };
  }, []);

  const fit = useKeyboardFit(true);
  const standIn = ctx?.keyboard ? standInHeight() : null;
  const kb = standIn !== null ? window.innerHeight - standIn : fit;

  if (!books) return null;
  const chosen = books.find((b) => b.id === bookId) ?? null;
  return (
    <>
      {!front && <div className="quick-dim" aria-hidden="true" />}
      <div ref={rootRef} className="memo-flow" data-variant="feed" data-quick="" data-stage="edit" data-photo-front={front ? "" : undefined} data-kb={kb !== null ? "" : undefined} data-enter="" style={kb !== null ? { height: kb } : undefined} data-testid="quick-quote">
        <div className="memo-flow__stage" data-fresh="">
          <MemoEdit
            book={chosen}
            quick={{ books, onBook: setBookId, onResume, onEntryPhoto: setFront }}
            startQuote
            startPhoto={restore ? true : startPhoto}
            exitOnPhotoBack={entry}
            target={draftStore.NEW}
            memos={[]}
            ready
            kb={kb !== null}
            ctx={ctx}
            onBack={onExit}
            onSaved={(memo, _created, extra) => {
              onAdded?.(memo.bookId);
              if (extra?.quoteKept) toast.show({ message: t(`${QK}.memo-quote-kept-toast`, { title: chosen?.title ?? "" }), action: t(`${QK}.memo-quote-kept-action`), actionAria: t(`${QK}.memo-quote-kept-action-aria`), actionTestId: "memo-quote-kept-action", testId: "memo-quote-kept-toast", onAction: onResume });
              else if (memo.kind !== "quote") toast.show({ message: t("screens.memo-edit.typing.saved-toast"), testId: "memo-saved-toast" });
              else toast.show({
                message: t(`${QK}.quick-saved-toast`, { title: chosen?.title ?? "" }),
                testId: "quote-quick-saved-toast",
                ...(chosen && onViewSaved ? { action: t(`${QK}.quick-saved-view`), actionAria: t(`${QK}.quick-saved-view-aria`), actionTestId: "quote-quick-saved-view", onAction: () => onViewSaved(chosen, memo.id) } : null),
              });
              onExit();
            }}
            onDeleted={() => undefined}
          />
        </div>
        {standIn !== null && <KeyboardStandIn height={standIn} />}
      </div>
    </>
  );
}

/** 「보기」로 여는 목록 — 그 책의 문장 · 메모 목록, 방금 담은 문장이 맨 위에서 강조된다 */
export function QuickSavedList({ book, memoId, onExit, onOpenManage, onCount }: { book: Book; memoId: string; onExit: () => void; /** 책 제목 줄 「›」 — 그 책의 책 관리 창 (design-rules 1-16 G) */ onOpenManage: () => void; onCount: (count: number) => void }) {
  return <MemoFlow book={book} variant="feed" start={{ stage: "list" }} focusMemoId={memoId} onExit={onExit} onOpenManage={onOpenManage} onCount={onCount} />;
}
