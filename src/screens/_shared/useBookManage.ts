import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../../app/ToastProvider";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { setFlash } from "../../lib/flash";
import { motionOff, tokenMs } from "../../lib/hooks";
import { isEbookReadNotOwnedConflict, normalizeOneLiner, ownershipLabel } from "../../lib/labels";
import { memoAccess } from "../../lib/memo";
import type { FlowRestore } from "../../lib/photoReturn";
import { draftStore } from "../../lib/memoDraft";
import { emitBookRestored, viewReturned } from "../../lib/returnView";
import { navigate } from "../../lib/router";
import type { Book, FilterId, Format, Ownership, Rating, Status, TabId } from "../../lib/types";

/** 토스트 행동이 책 목록의 어느 탭 · 필터로 가야 하는지 */
export type GoTarget = { tab: TabId; filter: FilterId | null; highlight: string };

export type ManageEvent =
  | { type: "patched"; book: Book }
  | { type: "committed"; before: Book; after: Book; erased: boolean }
  | { type: "removed"; id: string }
  | { type: "returned"; before: Book; after: Book | null }
  | { type: "registered"; book: Book; first: boolean }
  | { type: "restored"; book: Book }
  | { type: "dismissed"; book: Book }
  /** 오래된 화면에서 이미 서재에 있는 책을 등록하려 했다 — 등록하지 않고 현재 값으로 창을 연다 (PQ-10) */
  | { type: "already"; book: Book }
  /** 한 권 등록이 실패해 등록 대기에 담겼다 (PQ-18) */
  | { type: "queued"; book: Book };

type Options = {
  onEvent: (e: ManageEvent) => void;
  /** 닫는 동작이 없는 오른쪽 패널(768~)이면 값을 누르는 즉시 확정한다 */
  immediate?: boolean;
  /** 토스트 행동의 목록 이동 — 책 목록 화면은 제자리에서, 다른 화면은 이동해서 */
  goto?: (target: GoTarget) => void;
  /** 「대기 확인하기」 — 등록 화면은 대기 목록을 열고, 다른 화면은 등록 화면으로 간다 */
  onViewQueue?: () => void;
};

/** 이번 세션에서 예스24 상품 링크 채우기를 이미 부른 책 — 같은 책은 다시 부르지 않는다(성공 · 실패 모두 · 한 권씩만 · 예스24 약관 6조 3항) */
const yes24Tried = new Set<string>();
/** 안 읽고 반납한 뒤 되돌린 책 — 되돌리기 토스트가 닫힌 뒤 쓰던 글을 지울 때 건너뛴다 */
const restoredBooks = new Set<string>();

type Values = { status: Status; format: Format; rating: Rating; oneLiner: string | null };
const valuesOf = (b: Book): Values => ({ status: b.status, format: b.format, rating: b.rating, oneLiner: b.oneLiner ?? null });
/**
 * 소유를 바꿀 때 그 소유에서 기억이 없으면 채우는 값 (design-rules 1-3b · PQ-04)
 * 형식은 내 책 ↔ 빌린 책 사이에서 이어받는다. 평가도 값은 이어 두고(빌린 책 창은 평가 칸을 숨길 뿐 — 내 책으로 돌아오면 되살아난다) 살 책으로 갈 때만 지운다.
 */
const carriedFor = (cur: Book, o: Ownership): Values => {
  if (o === "wish") return { status: null, format: null, rating: null, oneLiner: null };
  const had = cur.ownership !== null && cur.ownership !== "wish";
  return { status: o === "own" ? "before" : "renting", format: had ? (cur.format ?? "paper") : "paper", rating: had ? cur.rating : null, oneLiner: had ? (cur.oneLiner ?? null) : null };
};
const sameValues = (a: Book, b: Book) =>
  a.ownership === b.ownership && a.status === b.status && a.format === b.format && a.rating === b.rating && normalizeOneLiner(a.oneLiner) === normalizeOneLiner(b.oneLiner);

/** 반납 기록 단계(「어떤 책이었나요?」)의 초안 — 반납은 이미 확정됐고(book = 내 책 · 없지만 읽음), 평가 · 한 줄 평은 이 단계가 끝날 때 한 번에 확정한다 (design-rules 1-13 C) */
export type RecordDraft = { before: Book; book: Book; rating: Rating; oneLiner: string };
export type RecordMode = "submit" | "skip" | "close";

/** 메모 화면 단계 — 책 관리 → 메모 목록 → 메모 입력이 창 안에서 바뀐다 (design-rules 1-15 B · G) */
export type MemoStage = { book: Book; mode: "list" | "edit"; /** 책 관리 줄에서 곧장 입력으로 열었다(목록을 거치지 않음) */ editFirst: boolean; /** 「보기」 토스트로 열었다 — 이 메모가 맨 위에서 강조된 채 열린다 (design-rules 0-9h) */ focus?: string; /** 「자세히」에서 돌아와 되살리는 입력 단계 (design-rules 0-15a) */ restore?: FlowRestore };

/** 책 관리 창의 동작 — 시트는 초안을 두었다가 닫을 때 확정 · 패널은 즉시 확정 · 등록 · 삭제 · 반납 · 결과 토스트 */
export function useBookManage({ onEvent, immediate = false, goto, onViewQueue }: Options) {
  const toast = useToast();
  /** 창이 보이는 값(시트에서는 초안) */
  const [book, setBook] = useState<Book | null>(null);
  const current = useRef<Book | null>(null);
  current.current = book;
  /** 열 때(또는 마지막으로 확정한) 값 — 지금 창의 책 */
  const base = useRef<Book | null>(null);
  /** 책마다 마지막으로 확정된(서버가 돌려준) 값 — 저장은 늘 눌렀을 때의 그 책 기준이다(창이 다른 책으로 바뀌어도 앞 저장이 뒤 책에 가지 않는다 · Q-01) */
  const saved = useRef(new Map<string, Book>());
  /** 저장은 한 줄로 선다 — 앞 요청이 끝난 뒤 다음 값을 보낸다 (연속 누름의 순서 · 실패 되돌림이 어긋나지 않게 · CC-08) */
  const chain = useRef<Promise<void>>(Promise.resolve());
  const inflight = useRef(0);
  /** 이 시각 전에는 값 누름을 받지 않는다 — 책이 목록에서 빠져 패널이 다음 책으로 바뀌는 사이 연타가 그 책에 저장되지 않게 */
  const lockUntil = useRef(0);
  /** 소유 왕복 보존 — 그 소유에서 쓰이지 않게 된 값을 지우지 않고 기억한다 (닫는 순간에만 확정) */
  const stash = useRef<Partial<Record<Ownership, Values>>>({});
  const busy = useRef(false);
  /** 관리 세션 번호 — 창이 닫히거나 다른 책으로 바뀌면 올라간다. 오래 걸리는 요청(반납)이 시작한 세션과 응답 때 세션이 다르면 창 · 패널을 건드리지 않는다 (CR-01) */
  const session = useRef(0);
  const [memoStage, setMemoStage] = useState<MemoStage | null>(null);
  const [record, setRecordState] = useState<RecordDraft | null>(null);
  const recordRef = useRef<RecordDraft | null>(null);
  const event = useRef(onEvent);
  event.current = onEvent;
  const gotoRef = useRef(goto);
  gotoRef.current = goto;
  const viewQueueRef = useRef(onViewQueue);
  viewQueueRef.current = onViewQueue;

  /** 시트가 닫히는 중에 토스트가 들어온다 (지연 d4) — 패널(즉시 확정)은 닫는 동작이 없어 바로 */
  const later = useCallback(
    (fn: () => void) => {
      if (immediate) {
        fn();
        return;
      }
      const ms = motionOff() ? 0 : tokenMs("--seed-duration-d4", 200);
      window.setTimeout(fn, ms);
    },
    [immediate],
  );

  const undoRef = useRef<(prev: Book) => Promise<void>>(async () => {});
  const finishRef = useRef<(mode: RecordMode) => Promise<void>>(async () => {});
  const closeRef = useRef<() => Promise<void>>(async () => {});

  const jump = useCallback((target: GoTarget) => {
    if (gotoRef.current) {
      gotoRef.current(target);
      return;
    }
    // 다른 화면으로 옮겨 가기 전에 열려 있는 창의 값을 확정한다 — 다른 화면으로 이동도 닫기다 (Q-11 · PQ-07)
    void (async () => {
      await closeRef.current();
      try {
        await api.saveView({ tab: target.tab, filter: target.filter });
      } catch {
        // 보던 탭을 기억하지 못해도 이동은 한다
      }
      setFlash("highlight", target.highlight);
      navigate("/books");
    })();
  }, []);

  /** 서재에 있는 책의 창을 열 때 상품 링크가 비어 있으면 한 번 채운다(예스24 연동 전에 저장된 책). 채워지면 창 · 목록 · 격자가 같은 값으로 바뀌고, 못 채우면 조용히 그대로다 (PRD 4장 · design-rules 7-2) */
  const fillYes24 = useCallback((b: Book) => {
    if (b.ownership === null || b.yes24Link || yes24Tried.has(b.id)) return;
    yes24Tried.add(b.id);
    void api.fillYes24(b.id).then((r) => {
      const sv = saved.current.get(b.id);
      if (!r || !sv) return; // 못 찾았거나 그 사이 지워진 책
      const merge = (x: Book): Book => ({ ...x, yes24Link: r.yes24Link });
      const next = merge(sv);
      saved.current.set(b.id, next);
      if (base.current?.id === b.id) base.current = merge(base.current);
      setBook((cur) => (cur && cur.id === b.id ? merge(cur) : cur));
      event.current({ type: "patched", book: next });
    });
  }, []);

  const open = useCallback(
    (b: Book) => {
      // 기록 단계 중에 다른 책으로 옮겨 가는 것은 닫기와 같다 — 쓰던 값이 있으면 남긴다 (PQ-07 · pc-89)
      if (recordRef.current) void finishRef.current("close");
      if (current.current?.id !== b.id) session.current += 1;
      // 책을 다시 누르거나 다른 책을 누르면 메모 화면은 책 관리로 돌아가고 쓰던 글은 보관 규칙을 따른다 (design-rules 1-15 G)
      setMemoStage(null);
      base.current = b;
      // 같은 책의 저장이 아직 나가는 중이면 그 결과가 더 새 값이다
      if (inflight.current === 0 || !saved.current.has(b.id)) saved.current.set(b.id, b);
      stash.current = b.ownership ? { [b.ownership]: valuesOf(b) } : {};
      setBook(b);
      fillYes24(b);
    },
    [fillYes24],
  );

  const failed = useCallback(
    (retry: () => void) => {
      later(() => toast.show({ message: t("screens.books.default.save-error-toast"), action: t("screens.books.default.save-error-toast-action"), testId: "action-error-toast", onAction: retry }));
    },
    [later, toast],
  );

  // ── 확정: 창에서 고른 값을 한꺼번에 저장한다 ──────────────
  const doCommit = useCallback(
    async (next: Book, oneLinerOnly = false): Promise<void> => {
      const before = saved.current.get(next.id);
      if (!before || sameValues(before, next)) return;
      inflight.current += 1;
      try {
        // 한 줄 평 확정은 한 줄 평만 보낸다 — 다른 탭에서 바꾼 소유 · 상태 · 형식 · 평가를 옛 값으로 덮지 않는다 (CR-03)
        const res = await api.patchBook(
          before.id,
          oneLinerOnly ? { oneLiner: normalizeOneLiner(next.oneLiner) } : { ownership: next.ownership, status: next.status, format: next.format, rating: next.rating, oneLiner: normalizeOneLiner(next.oneLiner) },
        );
        const after = res.book!;
        saved.current.set(after.id, after);
        if (base.current?.id === after.id) base.current = after;
        // 그 사이 더 새 값을 눌렀다면(연속 누름) 그 값을 덮지 않는다
        if (immediate) setBook((cur) => (cur && cur.id === after.id && sameValues(cur, next) ? after : cur));
        const toWish = before.ownership !== "wish" && after.ownership === "wish";
        const erased = toWish && !!(before.status || before.format || before.rating || normalizeOneLiner(before.oneLiner));
        event.current({ type: "patched", book: after });
        event.current({ type: "committed", before, after, erased });
        // 사고 싶은 책으로 바뀌면: 지울 값(형식 · 평가 · 한 줄 평) · 숨겨 보관하는 메모 · 이 기기에 남는 쓰던 글 중 있는 것만 말하는 한 문장 토스트 + 되돌리기 (design-rules 1-6 · 1-15 I)
        if (toWish) {
          // 형식은 늘 지울 값으로 센다(책 관리 창이 형식 칸에 늘 값을 보여 준다 · rv-174) — 평가 · 한 줄 평은 저장돼 있던 값이 있을 때만 말한다 (rv-181 · 지운 값만 말한다)
          const memos = (before.memoCount ?? 0) > 0;
          const draft = draftStore.hasAny(before.id);
          const erasedParts = `format${before.rating ? "-rating" : ""}${normalizeOneLiner(before.oneLiner) ? "-oneliner" : ""}`;
          const keep = memos && draft ? "memo-draft" : memos ? "memo" : draft ? "draft" : "";
          const key = `wish-erased-${erasedParts}${keep ? `-keep-${keep}` : ""}`;
          // 토스트 표지(testid)는 메모 · 쓰던 글 조합을 따른다 — 겹침 열기(screens.json overlays waitFor)가 같은 표지로 기다린다
          const testId = memos && draft ? "wish-memo-draft-keep-note" : memos ? "wish-memo-keep-note" : draft ? "wish-draft-keep-note" : "wish-undo-toast";
          later(() => toast.show({ message: t(`common.toast.${key}`), action: t("common.toast.wish-undo-action"), testId, onAction: () => void undoRef.current(before) }));
        }
      } catch {
        // 저장하지 못했다 — 창 안 값을 이전으로 되돌리고 오류로 알린다 (지워진 책을 계속 편집하지 않는다 · ft-01)
        if (immediate) setBook((cur) => (cur && cur.id === before.id && sameValues(cur, next) ? before : cur));
        failed(() => void commit(next, oneLinerOnly));
      } finally {
        inflight.current -= 1;
      }
    },
    [immediate, failed, later, toast],
  );
  const commit = useCallback(
    (next: Book, oneLinerOnly = false): Promise<void> => {
      const run = chain.current.then(() => doCommit(next, oneLinerOnly));
      chain.current = run;
      return run;
    },
    [doCommit],
  );

  /** 되돌리기 — 확정 전 값으로 다시 저장한다. 실패하면 알리고 같은 값으로 다시 시도할 수 있다 (Q-12) */
  const undoTo = useCallback(
    async (prev: Book): Promise<void> => {
      try {
        const res = await api.restoreBook(prev);
        saved.current.set(res.book.id, res.book);
        restoredBooks.add(res.book.id);
        event.current({ type: "restored", book: res.book });
        // 토스트를 띄운 화면이 닫혔어도 지금 열린 책 화면이 되돌림을 알게 한다
        emitBookRestored(res.book);
      } catch {
        toast.show({ message: t("common.toast.undo-error"), action: t("common.toast.undo-error-action"), testId: "undo-error-toast", onAction: () => void undoRef.current(prev) });
      }
    },
    [toast],
  );
  undoRef.current = undoTo;

  /**
   * 메모 줄을 눌렀다 — 모바일 창은 창 안 값(칩 · 한 줄 평)을 먼저 확정한 뒤 연다(닫을 때와 같음) · 패널은 이미 확정돼 있어 바로 단계가 바뀐다.
   * 열리는 단계는 확정된 값으로 정한다: 지난 메모 · 메모 있음 = 목록 / 메모 0개(쓰기 · 쓰던 메모) = 곧장 입력(목록을 거치지 않는다)
   */
  const openMemo = useCallback(async () => {
    const cur = current.current;
    if (!cur) return;
    if (!immediate) await commit(cur);
    const sv = saved.current.get(cur.id) ?? cur;
    const access = memoAccess(sv);
    if (access === "none") return;
    const list = access === "past" || (sv.memoCount ?? 0) > 0;
    setMemoStage({ book: sv, mode: list ? "list" : "edit", editFirst: !list });
  }, [immediate, commit]);
  const closeMemo = useCallback(() => setMemoStage(null), []);
  /** 「자세히」에서 돌아왔다 — 책 관리가 열린 그 책 위에 문장 입력 단계(찍기 창이 열린 채)를 다시 연다 */
  const restoreMemo = useCallback((b: Book, restore: FlowRestore, editFirst: boolean) => {
    const sv = saved.current.get(b.id) ?? b;
    if (memoAccess(sv) === "none") return false;
    setMemoStage({ book: sv, mode: "edit", editFirst, restore });
    return true;
  }, []);
  /** 첫 메모 저장 뒤 토스트의 「보기」 — 방금 쓴 메모가 맨 위에서 강조된 목록을 연다(창 · 패널이 다른 책으로 바뀌었으면 열지 않는다) */
  const viewMemo = useCallback((bookId: string, memoId: string) => {
    const sv = saved.current.get(bookId) ?? (base.current?.id === bookId ? base.current : undefined);
    if (!sv || current.current?.id !== bookId) return;
    setMemoStage({ book: { ...sv, memoCount: Math.max(1, sv.memoCount ?? 0) }, mode: "list", editFirst: false, focus: memoId });
  }, []);
  /** 메모를 저장 · 삭제 · 되돌려 개수가 달라졌다 — 창 · 목록 · 격자의 「기록 있음」이 따라온다 */
  const memoChanged = useCallback((id: string, count: number) => {
    const sv = saved.current.get(id) ?? (base.current?.id === id ? base.current : undefined);
    if (!sv || sv.memoCount === count) return;
    const next = { ...sv, memoCount: count };
    saved.current.set(id, next);
    if (base.current?.id === id) base.current = { ...base.current, memoCount: count };
    setBook((cur) => (cur && cur.id === id ? { ...cur, memoCount: count } : cur));
    setMemoStage((s) => (s && s.book.id === id ? { ...s, book: { ...s.book, memoCount: count } } : s));
    event.current({ type: "patched", book: next });
  }, []);

  /** 같은 화면의 다른 창에서 확정한 값을 받아 둔다 — 이 창이 옛 값으로 덮어 저장하지 않게 (메모 단계 · 창 열림은 그대로) */
  const sync = useCallback((next: Book) => {
    if (saved.current.has(next.id)) saved.current.set(next.id, next);
    if (base.current?.id !== next.id) return;
    base.current = next;
    stash.current = next.ownership ? { ...stash.current, [next.ownership]: valuesOf(next) } : {};
    setBook((cur) => (cur && cur.id === next.id ? next : cur));
  }, []);

  /** 시트를 닫는다 — 닫기 = 확정 (완료 · X · 바깥 · 끌기 · 뒤로 · 다른 화면으로 이동이 모두 같다). 확정이 끝나면 풀린다 */
  const close = useCallback((): Promise<void> => {
    if (recordRef.current) return finishRef.current("close");
    const shown = current.current;
    const b0 = base.current;
    if (!shown) return Promise.resolve();
    session.current += 1;
    setMemoStage(null);
    setBook(null);
    // 창 안의 일인 「보기」 토스트는 창과 함께 사라진다 — 닫힌 창으로 돌아가는 「보기」는 없다 (design-rules 0-9h)
    toast.dismiss("memo-saved-toast");
    if (!b0) return Promise.resolve();
    // 소유 상태를 고르지 않고 닫은 새 책 — 호출한 화면이 처리한다 (등록 화면은 대기에 담는다)
    if (b0.ownership === null) {
      event.current({ type: "dismissed", book: b0 });
      return Promise.resolve();
    }
    return commit(shown);
  }, [commit, toast]);
  closeRef.current = close;

  // 화면을 떠나면(탭바 · 주소 이동 등) 열려 있던 창도 닫은 것으로 본다 — 바꾸던 값이 사라지지 않는다. 앱을 닫거나 새로고침하면 저장하지 않는다 (PQ-07)
  useEffect(
    () => () => {
      if (current.current) void closeRef.current();
    },
    [],
  );

  /** 독서 상태 · 형식 · 평가 한 가지를 바꾼다 — 시트는 초안만 · 패널은 즉시 확정. forId: 누른 창의 책(그 책이 아니면 받지 않는다) */
  const patch = useCallback(
    (p: Partial<Pick<Book, "status" | "format" | "rating" | "oneLiner">>, forId?: string) => {
      const cur = current.current;
      if (!cur || Date.now() < lockUntil.current || (forId && cur.id !== forId)) return;
      const next = { ...cur, ...p };
      // 없지만 읽음은 종이책만 기록한다 (PQ-02) — 칩이 비활성이라 누를 수 없지만 한 번 더 막는다
      if (isEbookReadNotOwnedConflict(next)) return;
      setBook(next);
      if (immediate) void commit(next);
    },
    [immediate, commit],
  );

  /** 소유 상태를 바꾼다 — 쓰이지 않게 된 값은 기억만 하고 같은 소유로 돌아오면 그대로 돌려 준다 */
  const setOwnership = useCallback(
    (o: Ownership, forId?: string) => {
      const cur = current.current;
      if (!cur || cur.ownership === o || Date.now() < lockUntil.current || (forId && cur.id !== forId)) return;
      if (cur.ownership) stash.current[cur.ownership] = valuesOf(cur);
      const next = { ...cur, ownership: o, ...(stash.current[o] ?? carriedFor(cur, o)) };
      setBook(next);
      if (immediate) void commit(next);
    },
    [immediate, commit],
  );

  /** 저장 없이 창을 비운다 — 목록 화면이 패널의 책을 바꾸거나 비울 때 */
  const reset = useCallback(() => {
    if (recordRef.current) void finishRef.current("close");
    session.current += 1;
    base.current = null;
    setMemoStage(null);
    setBook(null);
    toast.dismiss("memo-saved-toast");
  }, [toast]);

  /**
   * 태블릿 패널의 한 줄 평 확정 — 칸을 벗어날 때 · 다른 책 · 탭 · 화면으로 옮겨 가기 직전. 글자마다 저장하지 않는다 (design-rules 1-13 A 확정 시점).
   * 그 책의 마지막으로 확정된 값 위에 글만 얹어 한 줄로 서서 저장한다(앞 저장과 순서가 어긋나지 않게).
   */
  const commitOneLiner = useCallback(
    (text: string, forId: string): Promise<void> => {
      const norm = normalizeOneLiner(text);
      // 창이 보이는 값에 먼저 반영한다 — 이어서 누르는 칩 저장이 옛 글을 덮어쓰지 않게
      if (current.current?.id === forId) current.current = { ...current.current, oneLiner: norm };
      setBook((cur) => (cur && cur.id === forId ? { ...cur, oneLiner: norm } : cur));
      const run = chain.current.then(async () => {
        const before = saved.current.get(forId);
        if (!before || normalizeOneLiner(before.oneLiner) === norm) return;
        await doCommit({ ...before, oneLiner: norm }, true);
      });
      chain.current = run.catch(() => undefined);
      return run;
    },
    [doCommit],
  );

  /** 반납 기록 단계의 초안(평가 · 한 줄 평)을 바꾼다 */
  const setRecordDraft = useCallback((p: Partial<Pick<RecordDraft, "rating" | "oneLiner">>) => {
    const cur = recordRef.current;
    if (!cur) return;
    const next = { ...cur, ...p };
    recordRef.current = next;
    setRecordState(next);
  }, []);

  /** 패널이 다른 책으로 바뀌는 동안 값 누름을 잠깐 받지 않는다 (Q-01) */
  const lock = useCallback((ms: number) => {
    lockUntil.current = Date.now() + ms;
  }, []);

  /** 서재에 없는 책 — 소유 칩을 고르면 바로 등록되고 창이 닫힌다. 이미 서재에 있으면 등록하지 않고 현재 값으로 창을 연다 */
  const register = useCallback(
    async (ownership: Ownership) => {
      const b0 = base.current;
      if (!b0 || busy.current) return;
      busy.current = true;
      setBook(null);
      const run = async () => {
        try {
          const res = await api.registerBook(b0.id, ownership);
          if (res.already) {
            // 오래된 화면 — 등록은 하지 않았다. 그 책의 지금 값으로 책 관리 창을 열고 알린다 (PQ-10)
            event.current({ type: "already", book: res.book });
            open(res.book);
            const ms = motionOff() ? 0 : tokenMs("--seed-duration-d6", 300);
            window.setTimeout(() => toast.show({ message: t("common.toast.already-in-library"), testId: "already-in-library-toast" }), ms);
            return;
          }
          saved.current.set(res.book.id, res.book);
          event.current({ type: "registered", book: res.book, first: res.first });
          if (!res.first)
            later(() =>
              toast.show({
                message: t("common.toast.registered", { ownership: ownershipLabel(ownership) }),
                action: t("common.toast.registered-action"),
                testId: "register-toast",
                onAction: () => jump({ tab: ownership, filter: null, highlight: res.book.id }),
              }),
            );
        } catch {
          // 한 권 등록이 실패했다 — 책이 어디에도 없지 않게 등록 대기에 담고 알린다 (PQ-18). 대기에도 못 담으면 다시 시도로 알린다
          try {
            await api.queueAdd(b0);
            event.current({ type: "queued", book: b0 });
            later(() =>
              toast.show({
                message: t("common.toast.queue-added"),
                action: t("common.toast.queue-added-action"),
                testId: "queue-added-toast",
                onAction: () => (viewQueueRef.current ? viewQueueRef.current() : navigate("/register")),
              }),
            );
          } catch {
            failed(() => void run());
          }
        }
      };
      await run();
      busy.current = false;
    },
    [later, toast, jump, failed, open],
  );

  /** 삭제 확인 뒤 — 창이 닫히고 「삭제했어요」 */
  const remove = useCallback(async () => {
    const b0 = base.current;
    if (!b0 || busy.current) return;
    busy.current = true;
    // 패널(즉시 확정)은 결과를 받은 뒤 목록 화면이 다음 책으로 바꾼다 · 시트는 바로 닫는다
    if (!immediate) setBook(null);
    const run = async () => {
      try {
        await api.deleteBook(b0.id);
        saved.current.delete(b0.id);
        // 책 삭제는 되돌릴 수 없다 — 이 기기의 쓰던 글도 바로 지운다
        draftStore.removeBook(b0.id);
        if (immediate) reset();
        event.current({ type: "removed", id: b0.id });
        later(() => toast.show({ message: t("common.toast.delete-done", { title: b0.title }), testId: "delete-done-toast" }));
      } catch {
        failed(() => void run());
      }
    };
    await run();
    busy.current = false;
  }, [later, toast, failed, immediate, reset]);

  /** 반납 기록 단계가 끝난 뒤 — 알림 토스트 (되돌리기 · 내 책에서 보기). 되돌리면 빌린 책 · 대여중으로 돌아가고 방금 남긴 평가 · 한 줄 평은 숨긴 채 보관된다 (policy-matrix A-35) */
  const showReturnToast = useCallback(
    (b0: Book, latest: () => Book) => {
      later(() =>
        toast.show({
          message: t("screens.books.default.return-toast"),
          action: t("screens.books.default.return-toast-undo"),
          // 누르는 순간의 최신 저장값으로 되돌린다 — 기록 저장이 실패했다가 다시 시도로 성공해도 방금 저장한 평가 · 한 줄 평을 옛 값으로 덮지 않는다 (CR-02)
          onAction: () => {
            const final = latest();
            void undoRef.current({ ...b0, rating: final.rating, oneLiner: final.oneLiner ?? null, oneLinerUpdatedAt: final.oneLinerUpdatedAt ?? null });
          },
          action2: t("screens.books.default.return-toast-view"),
          action2TestId: "toast-view-button",
          // 「내 책에서 보기」를 눌러도 토스트는 남아 되돌리기가 유지된다 (design-rules 0-2g 예외)
          keepOnAction2: true,
          // 열린 창의 값을 먼저 확정한 뒤 지금 열린 화면이 받는다 — 책 화면이면 같은 화면에서 탭 · 칩만 옮기고, 아니면 주소 표지로 이동 (0-2e · 0-2h)
          onAction2: () => void closeRef.current().then(() => viewReturned(b0.id)),
          testId: "return-toast",
        }),
      );
    },
    [later, toast],
  );

  /**
   * 기록 단계 끝내기 — 「남기기」(submit) · 「건너뛰기」(skip) · X · 뒤로 · 다른 책 · 탭 · 화면 이동(close).
   * submit 은 이 단계 값을 저장 · skip 은 이 단계 값을 버리고(숨겨 둔 예전 값은 그대로) · close 는 쓰던 값이 있으면 남기고 없으면 skip 과 같다 (policy-matrix 표 B).
   * 끝나면 창이 닫히고(모바일) · 패널은 같은 책이 바뀐 상태로 남으며(목록 화면이 다음 책으로 옮긴다) return-toast 가 들어온다.
   */
  const finishRecord = useCallback(
    async (mode: RecordMode): Promise<void> => {
      const rec = recordRef.current;
      if (!rec) return;
      recordRef.current = null;
      setRecordState(null);
      const draftOne = normalizeOneLiner(rec.oneLiner);
      const keep = mode === "submit" || (mode === "close" && (!!rec.rating || !!draftOne));
      if (!immediate) setBook(null);
      const same = rec.rating === rec.book.rating && draftOne === normalizeOneLiner(rec.book.oneLiner);
      const latest = { final: rec.book };
      // 저장 성공(첫 시도든 다시 시도든)이 타는 같은 경로 — 저장값 · 패널 · 목록 이벤트 · 결과 토스트 (CR-02)
      const apply = (f: Book) => {
        latest.final = f;
        saved.current.set(f.id, f);
        // 그 사이 패널이 다른 책으로 옮겨 갔다면 그 책을 덮지 않는다
        if (immediate && base.current?.id === f.id) {
          base.current = f;
          setBook(f);
        }
        event.current({ type: "patched", book: f });
        event.current({ type: "returned", before: rec.before, after: f });
        showReturnToast(rec.before, () => latest.final);
      };
      const save = async (first: boolean): Promise<void> => {
        try {
          const res = await api.patchBook(rec.book.id, { rating: rec.rating, oneLiner: draftOne });
          apply(res.book ?? rec.book);
        } catch {
          // 반납은 이미 끝났다 — 기록만 못 남겼으니 먼저 반납 결과를 알리고 흐름은 이어 간다. 오류 토스트(다시 시도)가 그 위에 온다
          if (first) apply(rec.book);
          failed(() => void save(false));
        }
      };
      if (keep && !same) await save(true);
      else apply(rec.book);
    },
    [immediate, failed, showReturnToast],
  );
  finishRef.current = finishRecord;

  /** 반납 질문의 결과 — 「안 읽었어요」는 질문과 창이 함께 닫히고 결과 토스트 · 「읽었어요」는 질문만 닫히고 같은 창에서 기록 단계가 이어진다 (되돌리기는 대여중으로 복구) */
  const returnBook = useCallback(
    async (read: boolean) => {
      const b0 = base.current;
      const shown = current.current;
      if (!b0 || busy.current) return;
      busy.current = true;
      if (!immediate && !read) setBook(null);
      const sid = session.current;
      const format = shown?.format ?? b0.format;
      const run = async () => {
        try {
          const res = await api.returnBook(b0.id, read, format);
          if (res.book && session.current !== sid) {
            // 요청이 도는 사이 창이 닫혔거나 다른 책으로 바뀌었다 — 창을 다시 열거나 다른 책을 덮지 않고, 기록 단계 없이 끝난 반납으로 결과만 알린다 (policy-matrix 표 B 「close · 쓴 값 없음」 · CR-01)
            const after = res.book;
            saved.current.set(after.id, after);
            event.current({ type: "patched", book: after });
            event.current({ type: "returned", before: b0, after });
            showReturnToast(b0, () => after);
          } else if (res.book) {
            // 반납은 여기서 확정 — 목록 · 토스트는 기록 단계가 끝날 때 한꺼번에(창이 열려 있는 동안 뒤 목록은 바뀌지 않는다)
            const after = res.book;
            saved.current.set(after.id, after);
            base.current = after;
            setBook(after);
            const draft: RecordDraft = { before: b0, book: after, rating: after.rating, oneLiner: after.oneLiner ?? "" };
            recordRef.current = draft;
            setRecordState(draft);
          } else {
            saved.current.delete(b0.id);
            if (immediate && session.current === sid) reset();
            event.current({ type: "removed", id: b0.id });
            event.current({ type: "returned", before: b0, after: null });
            // 쓰던 글은 되돌리기 토스트가 닫힌 뒤 지운다(그 전에 되돌리면 그대로 · 앱이 닫혀도 열 대상이 없어 앱을 열 때 정리된다)
            restoredBooks.delete(b0.id);
            window.setTimeout(() => {
              if (!restoredBooks.has(b0.id)) draftStore.removeBook(b0.id);
            }, 8000 + tokenMs("--seed-duration-d4", 200) + 100);
            later(() =>
              toast.show({
                message: t("screens.books.default.unread-return-toast", { title: b0.title }),
                action: t("screens.books.default.unread-return-toast-action"),
                onAction: () => void undoRef.current(b0),
                testId: "unread-return-toast",
              }),
            );
          }
        } catch {
          failed(() => void run());
        }
      };
      await run();
      busy.current = false;
    },
    [later, toast, failed, immediate, reset, showReturnToast],
  );

  return { book, memoStage, openMemo, closeMemo, restoreMemo, viewMemo, memoChanged, record, setRecordDraft, finishRecord, commitOneLiner, open, close, reset, sync, lock, patch, setOwnership, register, remove, returnBook, undoTo };
}

export type BookManageCtl = ReturnType<typeof useBookManage>;
