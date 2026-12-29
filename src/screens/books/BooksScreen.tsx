import { ActionButton, Skeleton, Text, useBreakpointValue } from "@seed-design/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AppShell } from "../../app/AppShell";
import { BookCard } from "../../components/custom/BookCard/BookCard";
import { BookFilterBar } from "../../components/custom/BookFilterBar/BookFilterBar";
import { BookGridCard } from "../../components/custom/BookGridCard/BookGridCard";
import { BookGridSkeleton } from "../../components/custom/BookGridSkeleton/BookGridSkeleton";
import { BookListHeader } from "../../components/custom/BookListHeader/BookListHeader";
import { ReadingNowBar } from "../../components/custom/ReadingNowBar/ReadingNowBar";
import { ListSourceNote } from "../../components/custom/ListSourceNote/ListSourceNote";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { StatSummary } from "../../components/custom/StatSummary/StatSummary";
import { type View } from "../../components/custom/ViewToggle/ViewToggle";
import { BookListHead } from "./BookListHead";
import { api } from "../../lib/api";
import { numberAround, t } from "../../lib/content";
import { setFlash, takeFlash } from "../../lib/flash";
import { readingMemory } from "../../lib/readingMemory";
import { motionOff, toMs, tokenMs, useFlip } from "../../lib/hooks";
import { canRate, currentOneLiner, hasPastRating, inTab, matchesFilter, matchesView, orderReading, pastOneLiner, ownershipLabel, statusLabel, tabLabel } from "../../lib/labels";
import { hasAppBack, navigate, useRoute } from "../../lib/router";
import { peekReturn, restoreScroll, useKeptReturnToast, usePhotoReturnLayer } from "../../lib/photoReturn";
import { onBookRestored, returnViewUrl, setReturnViewHandler } from "../../lib/returnView";
import type { Book, FilterId, TabId } from "../../lib/types";
import { ManagePanel, ManageSheet } from "../_shared/BookManage";
import { draftStore } from "../../lib/memoDraft";
import { memoAccess } from "../../lib/memo";
import { QUICK_BOOK, quoteEnabled } from "../../lib/quote";
import { GlyphCamera } from "../../lib/glyphs";
import { QuickQuote, QuickSavedList } from "../_shared/memo/QuickQuote";
import { firstShown, focusWhenClear, inViewport, shown } from "../../lib/focusReturn";
import { useToast } from "../../app/ToastProvider";
import { PanelIdleBody, PanelSkeletonBody } from "../_shared/PanelSlots";
import { useBookManage, type GoTarget, type ManageEvent } from "../_shared/useBookManage";
import { resetListToTop, scrollByApp, showNav, startNavHidden } from "../../lib/navScroll";
import "./books.css";
import { ReadingComposition } from "./ReadingComposition";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";
import { FirstScanGuide, EmptyTabSeen } from "./FirstScanGuide";
import { setHistoryKnown } from "../../lib/firstStep";

const SCROLLED_AT = 320;
const EMPTY_ART = "/assets/2d-claude/book-list--empty.svg";
const VIEW_KEY = "bookself.books.view";

type OwnTab = Exclude<TabId, "reading">;
const TAB_MARKS: readonly OwnTab[] = ["own", "borrowed", "wish"];
/** 주소 표지 ?tab= 값 - 소유 기준 셋 중 하나일 때만 인정한다 (옛 ?tab=reading 은 지금 읽는 중 목록 ?view=reading 과 같다) */
const parseTabMark = (v: string | null): OwnTab | null => ((TAB_MARKS as readonly string[]).includes(v ?? "") ? (v as OwnTab) : null);
/** 주소 표지 ?filter= 값 - 내 책 상태 칩 id 만 인정한다 (tab=own 일 때만 읽는다) */
const FILTER_MARKS: readonly FilterId[] = ["before", "reading", "done", "read_not_owned"];
const parseFilterMark = (v: string | null): FilterId | null => ((FILTER_MARKS as readonly string[]).includes(v ?? "") ? (v as FilterId) : null);
/** 강조 총 시간 = 나타남 d4 + 유지 d6 × 3 + 사라짐 d6 (design-rules 0-2e) */
const litTotalMs = () => tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d6", 300) * 4;
/** 길이 토큰이 아닌 간격 토큰(--seed-dimension-x4 등)을 px 로 */
const dimPx = (name: string, fallback: number) => {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;width:var(${name})`;
  document.body.appendChild(probe);
  const w = probe.getBoundingClientRect().width;
  probe.remove();
  return w || fallback;
};
/** 가장 가까운 스크롤 조상 */
const scrollerOf = (el: HTMLElement): HTMLElement | null => {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
};
/** 저장된 탭이 옛 「읽는 책」이면 내 책으로 */
const ownTabOf = (tab: TabId): OwnTab => (tab === "reading" ? "own" : tab);

type Load = { status: "loading" } | { status: "error" } | { status: "ok"; scrolled: boolean; scrollAt?: number; navHidden?: boolean };

/** 고른 보기를 기억한다 (목록이 기본) */
const storedView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
};

/** 탭이 0권일 때의 안내 · 다음 행동 */
const TAB_EMPTY: Record<OwnTab, { key: string; go: () => void }> = {
  own: { key: "own", go: () => navigate("/register") },
  borrowed: { key: "borrowed", go: () => navigate("/register") },
  wish: { key: "wish", go: () => navigate("/search") },
};

export default function BooksScreen() {
  const route = useRoute();
  // 상태 주소(?state=)는 저장된 보기보다 우선한다 — 격자 상태는 늘 격자, 나머지는 늘 목록. 주소로 연 보기는 저장된 보기를 바꾸지 않는다
  const urlState = route.search.get("state");
  // 지금 읽는 중 목록 = 이 화면 안의 한 상태(?view=reading · 옛 ?tab=reading · ?state=reading-now / reading-now-empty) — 탭바는 그대로 「책」 · 목록형 고정 (design-rules 0-1e)
  const readingMode = route.search.get("view") === "reading" || route.search.get("tab") === "reading" || urlState === "reading-now" || urlState === "reading-now-empty" || urlState === "reading-now-held";
  const [leaving, setLeaving] = useState(false);
  const [backTab, setBackTab] = useState<OwnTab>(() => ownTabOf(readingMemory.peek()?.tab ?? "own"));
  const [view, setView] = useState<View>(() => (urlState ? (urlState === "grid" || urlState === "wish-tab-grid" ? "grid" : "list") : storedView()));
  const [morph, setMorph] = useState(false);
  const snap = useRef<Map<string, DOMRect> | null>(null);
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [books, setBooks] = useState<Book[]>([]);
  // 이 계정의 등록 이력 — 0권일 때 첫 책 스캔 안내(이력 없음) ↔ 서재가 비어 있어요(이력 있음)를 가른다
  const [hadHistory, setHadHistory] = useState(true);
  const [tab, setTabRaw] = useState<TabId>(readingMode ? "reading" : "own");
  const [filter, setFilter] = useState<FilterId | null>(null);
  // 「기록」 토글 — 화면을 쓰는 동안만 기억한다(저장하지 않는다 · 내 책 ↔ 빌린 책에서는 켜진 채 · 사고 싶은 책으로 가면 꺼진다 · design-rules 1-16 I)
  const [recordOn, setRecordOn] = useState(false);
  // 개수 줄(머리 줄)이 위에 붙은 막대 뒤로 완전히 가려졌는가 — 「기록 ✕」(sticky-off) 표시 판단
  const [headHidden, setHeadHidden] = useState(false);
  const headRef = useRef<HTMLDivElement | null>(null);
  // SEED 의 md 구간(768~)부터 목록 옆 관리 패널
  const panelMode = useBreakpointValue({ base: false, md: true }) ?? false;
  const panelModeRef = useRef(panelMode);
  panelModeRef.current = panelMode;
  const mainRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const toast = useToast();
  /** 빠른 담기 — 「지금 읽는 중」 묶음 위 입구에서 여는 문장 입력 (design-rules 0-14f) */
  // 「자세히」에서 뒤로 돌아왔다 — 열려 있던 패널 · 시트 · 빠른 담기 창을 되살린다 (design-rules 0-15a)
  const returnSnap = useRef(peekReturn()).current;
  // 복원하지 않는 입구에서 돌아왔고 보관할 글이 있으면 「쓰던 글 보관」 토스트를 한 번 (design-rules 0-15a)
  useKeptReturnToast("quick");
  const fromPrivacy = !!returnSnap && returnSnap.origin !== "history";
  const [quickRestore, setQuickRestore] = useState(() => (fromPrivacy && returnSnap?.quick ? returnSnap.quick : undefined));
  const [quickOpen, setQuickOpen] = useState(() => route.search.get("quick") === "1" || !!quickRestore);
  // 빠른 입구로 열면 바로 찍기 창 · 「쓰던 글 이어 쓰기」로 열면 보관 글이 채워진 입력
  const [quickPhoto, setQuickPhoto] = useState(false);
  const [quickView, setQuickView] = useState<{ book: Book; memoId: string } | null>(null);
  const quickViewRef = useRef(quickView);
  quickViewRef.current = quickView;
  // 책 관리 창은 「보기」 목록을 한 번 연 뒤부터 붙어 있다 — 목록이 닫혀도 창의 닫힘 · 토스트가 끊기지 않는다
  const [listUsed, setListUsed] = useState(false);
  if (quickView && !listUsed) setListUsed(true);
  // 목록에서 빠지는 카드 — 접히는 동안 자리를 지킨다(투명도 + scale · d4) · 방금 옮겨 간 책 강조
  const [ghosts, setGhosts] = useState<{ book: Book; index: number }[]>([]);
  // 방금 옮겨 온 책 강조 — hl: 강조해 달라는 요청(스크롤이 먼저) · lit: 지금 강조 중인 책(book-card-highlight · 1.4초 한 번 · 상태 주소 캡처는 유지 구간에 고정)
  const [hl, setHl] = useState<{ id: string; via: "same" | "entry" } | null>(null);
  const [lit, setLit] = useState<{ id: string; hold: boolean } | null>(null);
  const focusRef = useRef<string | null>(fromPrivacy ? (returnSnap?.books?.selectedId ?? null) : null);
  // 이벤트 안에서 최신 값을 읽는다
  const booksRef = useRef<Book[]>([]);
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const filterRef = useRef(filter);
  filterRef.current = filter;
  const recordRef = useRef(recordOn);
  recordRef.current = recordOn;

  const entryTab = useRef<OwnTab | null>(parseTabMark(route.search.get("tab")));
  // 반납 뒤 보기 표지(filter · focus) — 진입 때 한 번만 읽고 저장된 탭 · 칩은 바꾸지 않는다. filter 는 tab=own 일 때만 · focus 는 그 목록에 있는 책일 때만 (design-rules 0-2h)
  const entryFilter = useRef<FilterId | null>(entryTab.current === "own" ? parseFilterMark(route.search.get("filter")) : null);
  const entryFocus = useRef<string | null>(!readingMode && entryTab.current === "own" ? route.search.get("focus") : null);
  // 지금 읽는 중 목록에서 돌아온 책 화면 — 들어가기 직전의 탭 · 필터 · 스크롤 (한 번 꺼낸다)
  const returned = useRef(readingMode ? null : readingMemory.take());
  const fetchLibrary = useCallback(() => {
    setLoad({ status: "loading" });
    api
      .library()
      .then((res) => {
        booksRef.current = res.books;
        setBooks(res.books);
        setHadHistory(res.hadHistory);
        setHistoryKnown(res.hadHistory);
        // 마이에서 온 진입 표지(?tab=)는 저장된 탭보다 우선한다 - 진입 때 한 번만 읽고(탭을 직접 바꾸면 버림 · 개발 모드 이중 실행에도 같은 값) · 저장값은 바꾸지 않으며 · 모르는 값은 무시 · 전체 0권이면 무시(화면 전체 빈 상태)
        const mark = entryTab.current;
        if (readingMode) {
          setTabRaw("reading");
          setFilter(null);
          setRecordOn(false);
          setBackTab(ownTabOf(readingMemory.peek()?.tab ?? res.view.tab));
        } else if (returned.current) {
          setTabRaw(ownTabOf(returned.current.tab));
          setFilter(returned.current.filter);
          setRecordOn(!!returned.current.record);
        } else if (mark && res.books.length > 0) {
          setTabRaw(mark);
          setFilter(entryFilter.current);
          setRecordOn(false);
          // 주소 표지의 책 강조 — 그 목록에 있을 때만, 한 번만(되돌아오거나 새로 고쳐도 되풀이하지 않는다)
          const fid = entryFocus.current;
          const seen = (history.state as { focused?: boolean } | null)?.focused === true;
          if (fid && !seen && res.books.some((b) => b.id === fid && inTab(b, mark) && (!entryFilter.current || b.status === entryFilter.current))) {
            focusRef.current = fid;
            setHl({ id: fid, via: "entry" });
          }
        } else {
          setTabRaw(ownTabOf(res.view.tab));
          setFilter(res.view.filter);
          setRecordOn(!!res.view.record && res.view.tab !== "wish");
        }
        // 실제 모드: 마지막으로 고른 보기(목록 · 격자) — 상태 주소(?state=)가 있으면 그쪽이 우선
        if (!readingMode && res.view.mode && !new URLSearchParams(location.search).has("state")) setView(res.view.mode);
        // 다른 화면의 토스트 행동으로 옮겨 온 책은 강조한다
        const flashed = takeFlash("highlight");
        if (flashed) setHl({ id: flashed, via: "entry" });
        setLoad({ status: "ok", scrolled: res.view.scrolled, scrollAt: res.view.scrollAt, navHidden: res.view.navHidden });
      })
      .catch(() => setLoad({ status: "error" }));
  }, []);
  useEffect(fetchLibrary, [fetchLibrary]);

  /** 지금 탭 · 필터에서 보이는 목록 */
  const visibleOf = (bks: Book[]) => {
    const inT = bks.filter((b) => inTab(b, tabRef.current));
    if (tabRef.current === "reading") return orderReading(inT);
    return inT.filter((b) => matchesView(b, tabRef.current === "own" ? filterRef.current : null, recordRef.current && tabRef.current !== "wish"));
  };
  /** 서재를 바꾼다 — 목록에서 빠지는 책은 접히며 나가게 자리를 지켜 둔다 (design-rules 1-6) */
  const applyBooks = useCallback((update: (l: Book[]) => Book[]) => {
    const before = booksRef.current;
    const next = update(before);
    booksRef.current = next;
    setBooks(next);
    const was = visibleOf(before);
    const now = new Set(visibleOf(next).map((b) => b.id));
    const gone = was.map((book, index) => ({ book, index })).filter((g) => !now.has(g.book.id));
    if (gone.length === 0) return;
    setGhosts((g) => [...g, ...gone]);
    const ids = new Set(gone.map((g) => g.book.id));
    window.setTimeout(() => setGhosts((g) => g.filter((x) => !ids.has(x.book.id))), motionOff() ? 0 : tokenMs("--seed-duration-d4", 200));
  }, []);

  /** 토스트 「보기」 — 그 탭 · 필터로 옮겨 그 책을 강조한다 (반납 토스트의 「내 책에서 보기」는 returnView 가 같은 길로 부른다) */
  const gotoTarget = useCallback((tg: GoTarget) => {
    // 지금 읽는 중 목록에서는 그 탭 · 책 화면으로 나간다(강조는 책 화면이 한다)
    if (readingMode) {
      setQuickView(null);
      readingMemory.clear();
      void api
        .saveView({ tab: tg.tab, filter: tg.filter })
        .catch(() => {})
        .then(() => {
          setFlash("highlight", tg.highlight);
          navigate("/books", { replace: true });
        });
      return;
    }
    // 옮겨 갈 책 목록이 「보기」 목록 뒤에 있으면 닫는다
    setQuickView(null);
    entryTab.current = null;
    setTabRaw(tg.tab);
    setFilter(tg.filter);
    // 옮겨 온 책이 가려지지 않게 「기록」 토글도 푼다
    setRecordOn(false);
    void api.saveView({ tab: tg.tab, filter: tg.filter });
    // 태블릿: 패널은 목록 첫 책이 아니라 방금 옮겨 온 책으로 열린다 (0-2e 7)
    focusRef.current = tg.highlight;
    setLit(null);
    setHl({ id: tg.highlight, via: "same" });
    if (tg.tab !== "reading") setSelectedId((cur) => (panelModeRef.current ? tg.highlight : cur));
  }, []);

  // 반납 토스트 「내 책에서 보기」 — 책 화면이 열려 있으면 같은 화면에서 내 책 · 「없지만 읽음」 칩 + 강조. 다른 화면에서 누르면 returnView 가 주소 표지로 이동한다.
  // 지금 읽는 중 목록은 내 책 탭이 따로 없으므로 주소 표지로 책 화면을 연다
  useEffect(() => {
    const h = (isbn: string) => {
      if (readingMode) {
        setQuickView(null);
        readingMemory.clear();
        navigate(returnViewUrl(isbn), { replace: true });
        return;
      }
      gotoTarget({ tab: "own", filter: "read_not_owned", highlight: isbn });
    };
    setReturnViewHandler(h);
    return () => setReturnViewHandler(null);
  }, [gotoTarget, readingMode]);

  const later = (fn: () => void) => window.setTimeout(fn, motionOff() ? 0 : tokenMs("--seed-duration-d4", 200));

  // 반납 · 삭제 · 되돌리기가 서재 · 머리 권수 · 목록 제목 · 목록을 한꺼번에 맞춘다 (rv-08)
  const onEvent = useCallback(
    (e: ManageEvent) => {
      if (e.type === "patched") applyBooks((l) => l.map((b) => (b.id === e.book.id ? e.book : b)));
      if (e.type === "removed") applyBooks((l) => l.filter((b) => b.id !== e.id));
      if (e.type === "restored") {
        applyBooks((l) => (l.some((b) => b.id === e.book.id) ? l.map((b) => (b.id === e.book.id ? e.book : b)) : [e.book, ...l]));
        // 되돌리면 그 책의 강조는 즉시 걷힌다 (0-2e 8)
        setLit((cur) => (cur && cur.id === e.book.id ? null : cur));
        setHl((cur) => (cur && cur.id === e.book.id ? null : cur));
      }
      if (e.type === "committed") {
        const { before, after, erased } = e;
        // 값이 지워지는 확정(→ 살 책)은 어느 화면에서든 책 관리 창이 wish-undo-toast(되돌리기 하나)를 낸다 — 이 토스트가 갈음한다 (한 번에 하나)
        if (erased) return;
        // 창을 닫는 순간(패널은 즉시) 그 책이 지금 탭 · 필터 밖으로 나갔다면 어디로 갔는지 알린다 (moved-out-toast)
        const wasIn = inTab(before, tabRef.current) && (tabRef.current !== "own" || !filterRef.current || matchesFilter(before, filterRef.current));
        const tabOut = !inTab(after, tabRef.current);
        const filterOut = !tabOut && tabRef.current === "own" && !!filterRef.current && !matchesFilter(after, filterRef.current);
        if (!wasIn || (!tabOut && !filterOut)) return;
        const label = before.ownership !== after.ownership ? ownershipLabel(after.ownership!) : statusLabel(after.status!);
        const target: GoTarget = tabOut ? { tab: after.ownership as TabId, filter: null, highlight: after.id } : { tab: "own", filter: null, highlight: after.id };
        const viewLabel = tabOut ? t("screens.books.default.moved-out-view-tab", { tab: tabLabel(target.tab) }) : t("screens.books.default.moved-out-view-filter");
        later(() => toast.show({ message: t(readingMode ? "screens.books.reading-now.moved-out-toast" : "screens.books.default.moved-out-toast", { status: label }), action: viewLabel, onAction: () => gotoTarget(target), testId: "moved-out-toast" }));
      }
    },
    [applyBooks, gotoTarget, toast],
  );
  const manage = useBookManage({ onEvent, immediate: panelMode, goto: gotoTarget });
  // 「보기」 목록의 책 제목 줄 「›」가 여는 책 관리 창 — 모든 크기에서 목록 위에 뜨는 창이다 (design-rules 1-16 G). 768~ 의 패널 인스턴스(`manage`)는 목록 뒤에 있어 따로 둔다
  const onListEvent = useCallback(
    (e: ManageEvent) => {
      onEvent(e);
      // 창에서 바꾼 값이 뒤의 패널에도 남게 — 옛 값이 새 값을 덮어 저장되지 않는다
      if (e.type === "patched" || e.type === "restored") manage.sync(e.book);
      // 책이 지워졌거나 「사고 싶은 책」이 되면 그 기록 목록은 남지 않는다 (히스토리 모아 보기와 같음)
      if ((e.type === "removed" && e.id === quickViewRef.current?.book.id) || (e.type === "patched" && e.book.id === quickViewRef.current?.book.id && e.book.ownership === "wish")) closeQuickList(quickViewRef.current.book.id, true);
    },
    [onEvent, manage.sync],
  );
  /** 「보기」 목록을 닫고 포커스를 옮긴다 — 흐름을 시작한 「사진으로 문장 담기」 → 그 책(빠졌으면 다음 · 이전) 카드 → 「지금 읽는 중」 제목 (design-rules 0-20d) */
  const closeQuickList = useCallback((bookId: string, gone: boolean) => {
    const ids = Array.from(document.querySelectorAll<HTMLElement>(".books__list > li[data-card]")).map((li) => li.dataset.card!);
    const at = ids.indexOf(bookId);
    const order = !gone ? [bookId] : [...ids.slice(at + 1), ...ids.slice(0, Math.max(0, at)).reverse()];
    setQuickView(null);
    focusWhenClear(
      () =>
        firstShown('[data-testid="quote-quick-entry"]') ??
        ((el) => (!el || inViewport(el) ? el : (Array.from(document.querySelectorAll<HTMLElement>(".books__list button.book-card")).find((c) => shown(c) && inViewport(c)) ?? el)))(
          order.map((id) => firstShown(`li[data-card="${CSS.escape(id)}"] button.book-card`)).find((el) => !!el),
        ) ??
        firstShown('[data-testid="reading-title"]'),
    );
  }, []);
  const listManage = useBookManage({ onEvent: onListEvent, goto: gotoTarget });
  /** 「보기」 목록이 알려 주는 그 책의 기록 수 — 빠른 담기로 늘어난 수가 창 · 목록에 바로 보인다 */
  const onListCount = useCallback(
    (id: string, count: number) => {
      applyBooks((l) => l.map((b) => (b.id === id && b.memoCount !== count ? { ...b, memoCount: count } : b)));
      manage.memoChanged(id, count);
      listManage.memoChanged(id, count);
    },
    [applyBooks, manage.memoChanged, listManage.memoChanged],
  );
  const onQuickAdded = useCallback(
    (id: string) => {
      const b = booksRef.current.find((x) => x.id === id);
      if (b) onListCount(id, (b.memoCount ?? 0) + 1);
    },
    [onListCount],
  );
  // 「자세히」 왕복 복원 — 지금 패널 · 시트의 책과 열려 있던 입력 단계를 알려 준다
  usePhotoReturnLayer("books", () => ({ books: { selectedId: panelModeRef.current ? selectedId : null, memoBookId: manage.memoStage?.book.id ?? null, editFirst: !!manage.memoStage?.editFirst } }));
  const memoRestore = useRef(fromPrivacy && !returnSnap?.quick && returnSnap?.flow && returnSnap.books?.memoBookId ? returnSnap : null);
  // 다른 화면에서 띄운 반납 토스트의 되돌리기도 이 화면이 받는다
  useEffect(() => onBookRestored((book) => onEvent({ type: "restored", book })), [onEvent]);
  // 창을 줄여 패널이 없어지면 패널에서 고르던 책이 시트로 저절로 열리지 않게 비운다 — 패널은 누른 즉시 저장해 잃는 값이 없다 (Q-23)
  useEffect(() => {
    if (!panelMode && manage.book) manage.reset();
  }, [panelMode]);

  const ok = load.status === "ok";
  // 「자세히」 왕복 복원 ② ③ — 패널(모바일은 시트)에 그 책을 다시 열고 입력 단계(찍기 창이 열린 채)를 되살린다. 책이 없어졌거나 열리지 않으면 출발 화면만 연다
  useEffect(() => {
    const r = memoRestore.current;
    if (!r || !ok) return;
    const b = books.find((x) => x.id === r.books!.memoBookId);
    if (!b) {
      memoRestore.current = null;
      return;
    }
    if (manage.book?.id !== b.id) {
      if (!panelMode) manage.open(b); // 패널은 선택한 책을 따라 열린다
      return;
    }
    memoRestore.current = null;
    manage.restoreMemo(b, r.flow!, r.books!.editFirst);
  }, [ok, books, panelMode, manage.book]);
  // ① 떠난 자리의 스크롤
  useEffect(() => {
    if (ok && fromPrivacy && returnSnap) restoreScroll(returnSnap);
  }, [ok]);
  // 스크롤 위치 복원(books.scrolled) — 막대는 숨지 않고 붙은 채 보인다
  const restoreAt = ok && returned.current ? returned.current.scroll : ok && load.scrollAt !== undefined ? load.scrollAt : ok && load.scrolled ? SCROLLED_AT : null;
  useEffect(() => {
    const main = mainRef.current;
    if (restoreAt === null || !main) return;
    // 자리를 되찾는 것은 앱이 한 스크롤이다 — 하단 바는 보임(pc-239) · 시나리오가 숨긴 채 열라고 하면 숨긴 채 (nav-hidden 계열 · design-rules 0-13e)
    scrollByApp(main, () => {
      main.scrollTop = restoreAt;
    });
    if (ok && load.navHidden && !returned.current) startNavHidden(true);
    else showNav();
  }, [restoreAt]);

  const inThisTab = books.filter((b) => inTab(b, tab));
  // 「기록」 토글은 내 책 · 빌린 책에서만 — 상태 칩과는 AND (design-rules 1-16 I)
  const recordActive = recordOn && (tab === "own" || tab === "borrowed");
  const list = tab === "reading" ? orderReading(inThisTab) : inThisTab.filter((b) => matchesView(b, tab === "own" ? filter : null, recordActive));
  const readingCount = books.filter((b) => inTab(b, "reading")).length;
  // 개수 줄이 위에 붙은 막대 뒤로 완전히 가려졌는가 — 감시 요소(IntersectionObserver · 막대 높이만큼 rootMargin)로만 안다. 스크롤 이벤트로 높이를 재지 않는다 (design-rules 1-16 I · 1-2 붙는 선과 같은 방식)
  useEffect(() => {
    const head = headRef.current;
    if (!ok || !recordActive || !head) {
      setHeadHidden(false);
      return;
    }
    const root = scrollerOf(head);
    const bar = document.querySelector<HTMLElement>(".filter-bar__sticky");
    const covered = bar ? bar.getBoundingClientRect().height : 0;
    const io = new IntersectionObserver(
      ([e]) => setHeadHidden(!e.isIntersecting && e.boundingClientRect.bottom <= (e.rootBounds?.top ?? 0) + 1),
      { root, rootMargin: `-${Math.round(covered)}px 0px 0px 0px`, threshold: 0 },
    );
    io.observe(head);
    return () => {
      io.disconnect();
      setHeadHidden(false);
    };
  }, [ok, recordActive, tab]);
  // 빠지는 중인 카드는 원래 자리에 접히며 남아 있다
  const shownList = (() => {
    const out = [...list];
    [...ghosts].sort((x, y) => x.index - y.index).forEach((g) => {
      if (!out.some((b) => b.id === g.book.id)) out.splice(Math.min(g.index, out.length), 0, g.book);
    });
    return out;
  })();
  const ghostIds = new Set(ghosts.map((g) => g.book.id));
  // 이 화면에서 목록에 책이 한 번이라도 보였는가 — 마지막 책이 빠져 안내가 들어올 때만 교차 모션(주소로 바로 열면 모션 없는 완성 모습)
  const hadItems = useRef(false);
  if (list.length > 0) hadItems.current = true;
  // 형식이 eBook 인 내 책 첫 장 — 책 관리 창의 「없지만 읽음」 비활성 변형을 여는 표지(book-card-ebook)
  const firstEbookId = shownList.find((b) => b.ownership === "own" && b.format === "ebook")?.id;
  // 지난 평가가 남은 내 책(읽는 중 · 읽기 전 + 평가) 중 첫 카드 · 아닌 것 — 책 관리 창의 past-rating-line 을 여는 표지(book-card-past-rating · PQ-05). 첫 카드 · eBook 카드와 겹치지 않는 다른 책
  const firstPastId = shownList.find((b, i) => i > 0 && b.id !== firstEbookId && hasPastRating(b))?.id;
  // 한 줄 평 창을 여는 표지 셋 — 쓸 수 있는 한 줄 평이 있는 책 · 읽음인데 한 줄 평이 없는 책 · 지난 한 줄 평이 있는 책(위 표지들과 겹치지 않는 다른 책 · design-rules 1-13)
  const taken = new Set([shownList[0]?.id, firstEbookId, firstPastId]);
  const firstOneLinerId = shownList.find((b) => !taken.has(b.id) && currentOneLiner(b))?.id;
  const firstNoOneLinerId = shownList.find((b) => !taken.has(b.id) && b.ownership === "own" && canRate(b) && !currentOneLiner(b))?.id;
  const firstPastOneLinerId = shownList.find((b) => !taken.has(b.id) && pastOneLiner(b))?.id;
  // 메모 창 줄 · 확인 창 · 사고 싶은 책 토스트를 여는 표지들 (design-rules 1-15 · 메모 모의 책은 사고 싶은 책 토스트 변형을 보인다)
  const unreadId = useRef<string | null>(null);
  const memoCards = new Map<string, string>();
  {
    // 메모 모의 책 = 종이책 · 평가 없음 · 한 줄 평 없음인 읽는 중 책 (rv-174 · 형식은 늘 지울 값으로 센다)
    const noValues = (b: Book) => b.format === "paper" && !b.rating && !b.oneLiner;
    const pick = (id: string, ok: (b: Book) => boolean) => {
      const hit = shownList.find((b, i) => i > 0 && ![...memoCards.keys()].includes(b.id) && ok(b));
      if (hit) memoCards.set(hit.id, id);
    };
    const drafts = (b: Book) => draftStore.hasAny(b.id);
    const writable = (b: Book) => b.ownership === "own" && b.status === "reading" && noValues(b);
    // 읽기 전 내 책 · 메모 0개 — 메모 첫 안내를 보이는 카드. 읽는 중으로 바꾼 뒤에도 같은 카드를 가리킨다(상태가 바뀌어도 testid 는 그대로 · pc-223)
    if (unreadId.current) memoCards.set(unreadId.current, "book-card-unread");
    else {
      pick("book-card-unread", (b) => b.ownership === "own" && b.status === "before" && b.format === "paper" && !b.rating && !b.oneLiner && !b.memoCount && !drafts(b));
      const u = [...memoCards].find(([, v]) => v === "book-card-unread")?.[0];
      if (u) unreadId.current = u;
    }
    pick("book-card-quotes", (b) => writable(b) && (b.quoteCount ?? 0) > 0 && !drafts(b));
    pick("book-card-memos", (b) => writable(b) && (b.memoCount ?? 0) > 0 && !drafts(b));
    pick("book-card-memos-draft", (b) => writable(b) && (b.memoCount ?? 0) > 0 && drafts(b));
    pick("book-card-reading-no-memo", (b) => writable(b) && !b.memoCount && !drafts(b));
    pick("book-card-reading-draft-only", (b) => writable(b) && !b.memoCount && draftStore.hasNew(b.id));
    pick("book-card-past-memos", (b) => b.ownership === "own" && b.status === "before" && (b.memoCount ?? 0) > 0);
    pick("book-card-borrowed-memos", (b) => b.ownership === "borrowed" && (b.memoCount ?? 0) > 0);
  }
  const cardTestId = (b: Book, i: number) =>
    i === 0
      ? "book-card-first"
      : memoCards.has(b.id)
        ? memoCards.get(b.id)
      : b.id === firstEbookId
        ? "book-card-ebook"
        : b.id === firstPastId
          ? "book-card-past-rating"
          : b.id === firstOneLinerId
            ? "book-card-one-liner"
            : b.id === firstNoOneLinerId
              ? "book-card-read-no-one-liner"
              : b.id === firstPastOneLinerId
                ? "book-card-past-one-liner"
                : undefined;
  useFlip(listRef, shownList.map((b) => b.id).join(), `${tab}|${view}`);

  // 태블릿(768~): 오른쪽 패널은 늘 목록 선택과 짝이다 — 탭 · 필터 · 보기를 바꾸면 새 목록의 첫 책 · 패널 책이 빠지면 다음 책 → 이전 책 → 안내 (design-rules 1-6)
  const [selectedId, setSelectedId] = useState<string | null>(fromPrivacy ? (returnSnap?.books?.selectedId ?? null) : null);
  const prevIds = useRef<string[]>([]);
  const viewKey = `${tab}|${filter}|${recordActive}|${view}`;
  const lastViewKey = useRef(viewKey);
  useEffect(() => {
    if (!panelMode || !ok) return;
    const ids = list.map((b) => b.id);
    let next = selectedId;
    if (lastViewKey.current !== viewKey) {
      lastViewKey.current = viewKey;
      // 반납 토스트 · 주소 표지로 옮겨 온 목록은 첫 책이 아니라 방금 옮겨 온 책으로 연다 (0-2e 7)
      const f = focusRef.current;
      next = f && ids.includes(f) ? f : (ids[0] ?? null);
      focusRef.current = null;
    } else if (next === null || !ids.includes(next)) {
      if (next !== null) {
        // 패널의 책이 목록에서 빠져 다음 책으로 바뀐다 — 그 사이 연타가 다음 책에 저장되지 않게 값 누름을 잠깐 받지 않는다 (Q-01)
        manage.lock(tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d3", 150));
        const old = prevIds.current;
        const i = old.indexOf(next);
        next = old.slice(i + 1).find((id) => ids.includes(id)) ?? old.slice(0, i).reverse().find((id) => ids.includes(id)) ?? null;
      } else next = ids[0] ?? null;
    }
    prevIds.current = ids;
    if (next !== selectedId) setSelectedId(next);
  }, [panelMode, ok, list, viewKey, selectedId]);
  // 선택한 책을 패널에 연다 (선택이 없으면 패널을 비운다)
  useEffect(() => {
    if (!panelMode || !ok) return;
    const b = selectedId ? books.find((x) => x.id === selectedId) : null;
    if (b && manage.book?.id !== b.id) manage.open(b);
    if (!b && manage.book) manage.reset();
  }, [panelMode, ok, selectedId, books, manage.book]);

  // 방금 옮겨 온 책 — 목록이 바뀌어 자리를 잡은 뒤 필요할 때만 스크롤하고(탭 + 칩 막대 아래 · 탭바 위 · 이미 안에 있으면 그대로), 스크롤이 멈춘 순간 강조를 시작한다 (design-rules 0-2e · 0-2h)
  useEffect(() => {
    if (!hl || !ok) return;
    let alive = true;
    let fallback = 0;
    let endScroll: (() => void) | null = null;
    let sc: HTMLElement | null = null;
    // 같은 화면에서 목록이 바뀌었으면 새 목록이 들어온 뒤(d5) · 다른 화면에서 넘어왔으면 화면 전환이 끝난 뒤(d6)
    const wait = motionOff() ? 0 : tokenMs(hl.via === "entry" ? "--seed-duration-d6" : "--seed-duration-d5", 300);
    const start = window.setTimeout(() => {
      const li = listRef.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(hl.id)}"]`);
      if (!li) {
        setHl(null);
        return;
      }
      const light = () => {
        if (!alive) return;
        setLit({ id: hl.id, hold: "instant" in document.documentElement.dataset });
        setHl(null);
        // 한 번 그린 강조는 뒤로 가기 · 새로 고침으로 되풀이하지 않는다
        try {
          history.replaceState({ ...(history.state ?? {}), focused: true }, "");
        } catch {
          /* 표시를 남기지 못해도 강조는 한 번 한다 */
        }
      };
      sc = scrollerOf(li);
      const box = sc ? sc.getBoundingClientRect() : { top: 0, bottom: window.innerHeight };
      const bar = document.querySelector<HTMLElement>(".filter-bar__sticky");
      const x4 = dimPx("--seed-dimension-x4", 16);
      const top = Math.max(box.top, bar ? bar.getBoundingClientRect().bottom : box.top) + x4;
      const nav = document.querySelector<HTMLElement>('[data-testid="app-nav"]');
      const navRect = nav?.getBoundingClientRect();
      const bottom = (navRect && navRect.top > window.innerHeight / 2 ? Math.min(box.bottom, navRect.top) : box.bottom) - x4;
      const r = li.getBoundingClientRect();
      if (!sc || (r.top >= top && r.bottom <= bottom)) {
        light();
        return;
      }
      const to = sc.scrollTop + (r.top - top);
      if (motionOff()) {
        const target = sc;
        scrollByApp(target, () => target.scrollTo({ top: to, behavior: "auto" }));
        window.requestAnimationFrame(light);
        return;
      }
      const target = sc;
      const done = () => {
        target.removeEventListener("scrollend", done);
        window.clearTimeout(fallback);
        light();
      };
      endScroll = () => target.removeEventListener("scrollend", done);
      target.addEventListener("scrollend", done, { once: true });
      // scrollend 를 지원하지 않는 곳 · 이미 끝에 닿아 움직이지 않는 경우 — 스크롤 시작 뒤 d6 에 시작
      fallback = window.setTimeout(done, tokenMs("--seed-duration-d6", 300) * 2);
      scrollByApp(target, () => target.scrollTo({ top: to, behavior: "smooth" }), { smooth: true });
    }, wait);
    return () => {
      alive = false;
      window.clearTimeout(start);
      window.clearTimeout(fallback);
      endScroll?.();
    };
  }, [hl, ok]);
  // 강조는 1.4초 뒤 걷힌다(상태 주소 캡처는 유지 구간 그대로) — 다른 탭 · 칩 · 책을 누르면 바로 걷힌다
  useEffect(() => {
    if (!lit || lit.hold) return;
    const id = window.setTimeout(() => setLit(null), litTotalMs() + 50);
    return () => window.clearTimeout(id);
  }, [lit]);

  const setTab = (next: TabId) => {
    entryTab.current = null;
    focusRef.current = null;
    setLit(null);
    setHl(null);
    setTabRaw(next);
    setFilter(null);
    // 탭을 바꾸면 목록은 모션 없이 맨 위에서 시작하고 하단 바는 보인다 (design-rules 0-13b 첫 상태)
    resetListToTop(mainRef.current);
    // 사고 싶은 책 탭으로 가면 토글은 숨으면서 꺼진 채 돌아온다(보이지 않는 필터가 남지 않게)
    if (next === "wish") setRecordOn(false);
    void api.saveView({ tab: next, filter: null });
  };
  const clearFilters = () => {
    if (tab === "own") changeFilter(null);
    changeRecord(false);
  };
  const changeRecord = (next: boolean) => {
    resetListToTop(mainRef.current);
    focusRef.current = null;
    setLit(null);
    setHl(null);
    setRecordOn(next);
  };
  const changeFilter = (next: FilterId | null) => {
    resetListToTop(mainRef.current);
    focusRef.current = null;
    setLit(null);
    setHl(null);
    setFilter(next);
    void api.saveView({ tab, filter: next });
  };

  // 보기 바꾸기 — 바뀌기 전 표지 위치를 적어 두고, 바뀐 뒤 표지가 옛 자리에서 새 자리로 옮겨 간다 (transform 만 · d6 · easing). 움직임 줄이기면 건너뜀
  const changeView = (next: View) => {
    if (next === view) return;
    resetListToTop(mainRef.current);
    const root = listRef.current;
    if (root && !motionOff()) {
      const m = new Map<string, DOMRect>();
      root.querySelectorAll<HTMLElement>("[data-cover]").forEach((el) => m.set(el.dataset.cover!, el.getBoundingClientRect()));
      snap.current = m;
    }
    setMorph(true);
    setView(next);
    void api.saveMode(next).catch(() => {});
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      /* 저장하지 못해도 이번 화면은 바뀐다 */
    }
  };
  useLayoutEffect(() => {
    if (!morph) return;
    const root = listRef.current;
    const before = snap.current;
    snap.current = null;
    const cs = root ? getComputedStyle(root) : null;
    const dur = toMs(cs?.getPropertyValue("--seed-duration-d6") ?? "", 300);
    const easing = cs?.getPropertyValue("--seed-timing-function-easing").trim() || "ease";
    if (root && before) {
      const vh = window.innerHeight;
      root.querySelectorAll<HTMLElement>("[data-cover]").forEach((el) => {
        const a = before.get(el.dataset.cover!);
        if (!a) return;
        const b = el.getBoundingClientRect();
        const seen = (r: DOMRect) => r.bottom > 0 && r.top < vh;
        if (!seen(a) && !seen(b)) return;
        el.animate(
          [
            { transformOrigin: "top left", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: dur, easing },
        );
      });
    }
    const id = window.setTimeout(() => setMorph(false), dur + 120);
    return () => window.clearTimeout(id);
  }, [morph, view]);

  /** 머리 진입점 — 지금 읽는 중 목록으로 (들어가기 직전의 탭 · 필터 · 스크롤을 적어 둔다) */
  const openReading = () => {
    readingMemory.set({ tab, filter, record: recordOn, scroll: mainRef.current?.scrollTop ?? 0 });
    navigate("/books?view=reading");
  };
  /** 돌아오기 — 현재 화면이 오른쪽으로 밀려 나간 뒤(d5 exit) 진입 직전의 탭 · 필터 · 스크롤로. 마이에서 왔으면 저장된 마지막 탭 */
  const leaveReading = () => {
    if (leaving) return;
    const go = () => {
      if (readingMemory.peek() && hasAppBack()) history.back();
      else navigate("/books", { replace: true });
    };
    if (motionOff()) return go();
    setLeaving(true);
    window.setTimeout(go, tokenMs("--seed-duration-d5", 250));
  };

  let head: ReactNode = null;
  let content: ReactNode;
  if (load.status === "loading") {
    head = readingMode ? <ReadingNowBar title={t("common.ownership.reading-tab")} backLabel={t("screens.books.reading-now.reading-back", { tab: tabLabel(backTab) })} onBack={leaveReading} /> : <BookListHeader total={null} readingCount={0} onOpenReading={openReading} />;
    content = (
      <>
        {!readingMode && (
          <div className="books__listhead">
            <Skeleton width="var(--seed-dimension-x16)" height="lineHeight.t6" radius="8" />
          </div>
        )}
        <div className="books__listwrap">
          {view === "grid" ? (
            <BookGridSkeleton />
          ) : (
            <ul className="books__list" aria-busy="true">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="books__sk">
                  <Skeleton width="var(--seed-dimension-x14)" height="auto" radius="0" className="books__sk-cover" />
                  <span className="books__sk-meta">
                    <Skeleton width="70%" height="lineHeight.t5" radius="8" />
                    <Skeleton width="40%" height="lineHeight.t5" radius="8" />
                    <Skeleton width="30%" height="lineHeight.t3" radius="8" />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <span className="sr-only" role="status">
          {t("screens.books.loading.title")}
        </span>
      </>
    );
  } else if (load.status === "error") {
    head = <BookListHeader total={null} readingCount={0} onOpenReading={openReading} labelOnly />;
    content = (
      <EmptyState testId="error-state" art={<StateIllustration art="state--error" />} title={t("screens.books.error.title")} description={t("screens.books.error.description")}>
        <ActionButton variant="brandSolid" size="large" onClick={fetchLibrary} data-testid="retry">
          {t("screens.books.error.retry")}
        </ActionButton>
      </EmptyState>
    );
  } else if (readingMode) {
    const canQuick = quoteEnabled && books.some((b) => memoAccess(b) === "write");
    const held = draftStore.get(QUICK_BOOK, draftStore.NEW);
    const heldPreview = held ? ((held.quote?.trim() ? held.quote : held.body.trim() ? held.body : (held.thought ?? "")).replace(/\s+/g, " ").trim().slice(0, 24)) : "";
    const quickEntry = canQuick ? (
      <div className="books__quick" data-testid="quote-quick-row">
        <ActionButton variant="neutralOutline" size="medium" className="books__quick-btn" onClick={() => {
          setQuickPhoto(true);
          setQuickOpen(true);
        }} data-testid="quote-quick-entry">
          {GlyphCamera}
          {t("screens.books.reading-now.quote-quick-entry")}
        </ActionButton>
        {held && (
          <ActionButton variant="ghost" size="small" className="books__quick-resume" aria-label={t("screens.books.reading-now-held.quote-quick-resume-aria", { preview: heldPreview })} onClick={() => {
            setQuickPhoto(false);
            setQuickOpen(true);
          }} data-testid="quote-quick-resume">
            {t("screens.books.reading-now-held.quote-quick-resume")}
          </ActionButton>
        )}
      </div>
    ) : null;
    // 지금 읽는 중 목록 — 0권이면(마이 줄로 들어와도 · 마지막 책이 빠져도) 같은 화면이 안내로 바뀐다 (reading-now-empty)
    const emptyNow = list.length === 0 && ghosts.length === 0;
    const openBook = (b: Book) => {
      setLit(null);
      if (panelMode) setSelectedId(b.id);
      else manage.open(b);
    };
    // 제목 숫자 · 구성 줄은 카드가 완전히 접혀 빠진 순간에 같이 바뀐다(접히는 중인 카드는 아직 센다 · design-rules 1-12 F)
    head = <ReadingNowBar title={t("screens.books.reading-now.title", { count: shownList.length })} backLabel={t("screens.books.reading-now.reading-back", { tab: tabLabel(backTab) })} onBack={leaveReading} />;
    content = emptyNow ? (
      <div ref={listRef} className="books__listwrap">
        {quickEntry}
        <EmptyState
          className={hadItems.current ? "reading-empty reading-empty--swap" : "reading-empty"}
          testId="reading-now-empty-state"
          art={<StateIllustration art="book-list--empty" />}
          title={t("screens.books.reading-now-empty.empty-title")}
          reason={t("screens.books.reading-now-empty.reason")}
          description={t("screens.books.reading-now-empty.description")}
        >
          <ActionButton variant="brandSolid" size="large" onClick={() => { readingMemory.clear(); void api.saveView({ tab: "own", filter: null }).catch(() => {}).then(() => navigate("/books", { replace: true })); }} data-testid="reading-now-empty-cta">
            {t("screens.books.reading-now-empty.cta")}
          </ActionButton>
        </EmptyState>
      </div>
    ) : (
      <div ref={listRef} className="books__listwrap">
        <ReadingComposition owned={shownList.filter((b) => b.ownership === "own").length} borrowed={shownList.filter((b) => b.ownership === "borrowed").length} />
        {quickEntry}
        <ul className="books__list" aria-label={t("common.ownership.reading-tab")}>
          {shownList.map((b, i) => (
            <BookCard key={b.id} book={b} index={i} flip readingList testId={cardTestId(b, i)} selected={panelMode && selectedId === b.id} leaving={ghostIds.has(b.id)} lit={lit?.id === b.id ? (lit.hold ? "hold" : "run") : undefined} onOpen={() => openBook(b)} />
          ))}
        </ul>
        <ListSourceNote key="reading-note" />
      </div>
    );
  } else if (books.length === 0 && !hadHistory) {
    // 0권도 같은 바 — 숫자 0 · 진입점 없음 (design-rules 0-4d)
    head = <BookListHeader total={0} readingCount={0} onOpenReading={openReading} />;
    content = (
      <FirstScanGuide />
    );
  } else if (books.length === 0) {
    head = <BookListHeader total={0} readingCount={0} onOpenReading={openReading} />;
    content = (
      <EmptyState testId="empty-state" illustration={EMPTY_ART} title={t("screens.books.empty.title")} description={t("screens.books.empty.description")}>
        <ActionButton variant="brandSolid" size="large" onClick={() => navigate("/register")} data-testid="go-register">
          {t("screens.books.empty.go-register")}
        </ActionButton>
      </EmptyState>
    );
  } else {
    const tabEmpty = inThisTab.length === 0 && ghosts.length === 0;
    const filterEmpty = !tabEmpty && list.length === 0 && ghosts.length === 0;
    const wish = tab === "wish" && !tabEmpty;
    const sum = list.reduce((s, b) => s + b.price, 0);
    const wishUnit = numberAround("screens.books.wish-tab.wish-summary-value", "price").post;
    const openBook = (b: Book) => {
      setLit(null);
      if (panelMode) setSelectedId(b.id);
      else manage.open(b);
    };
    head = <BookListHeader total={books.length} readingCount={readingCount} onOpenReading={openReading} />;
    content = (
      <>
        {wish && <StatSummary testId="wish-summary" label={t("screens.books.wish-tab.wish-summary-label")} value={sum} unit={wishUnit} />}
        <BookListHead
          headRef={headRef}
          tab={tab}
          status={tab === "own" ? filter : null}
          record={recordActive}
          onRecord={changeRecord}
          count={list.length}
          toggleHidden={tab === "wish" || tabEmpty}
          showView={list.length > 0 || filterEmpty || tabEmpty}
          view={view}
          onView={changeView}
        />
        <div ref={listRef} className="books__listwrap" data-morph={morph ? "" : undefined}>
          {tabEmpty && (tab === "borrowed" || tab === "wish") && <EmptyTabSeen tab={tab} />}
          {tabEmpty ? (
            <EmptyState
              compact
              testId="empty-state"
              illustration={EMPTY_ART}
              title={t(`screens.books.tab-empty.${TAB_EMPTY[tab as OwnTab].key}-title`)}
              description={t(`screens.books.tab-empty.${TAB_EMPTY[tab as OwnTab].key}-description`)}
            >
              <ActionButton variant="brandSolid" size="large" onClick={TAB_EMPTY[tab as OwnTab].go} data-testid="tab-empty-cta">
                {t(`screens.books.tab-empty.${TAB_EMPTY[tab as OwnTab].key}-cta`)}
              </ActionButton>
            </EmptyState>
          ) : filterEmpty ? (
            <div className="books__filter-empty">
              <Text as="p" textStyle="t5Regular" color="fg.neutralMuted" data-testid="filter-empty-text">
                {recordActive
                  ? tab === "borrowed"
                    ? t("screens.books.filter-record-empty.filter-empty-text-borrowed")
                    : filter
                      ? t("screens.books.filter-record-empty.filter-empty-text-status", { status: statusLabel(filter) })
                      : t("screens.books.filter-record-empty.filter-empty-text")
                  : t("screens.books.filter-empty.filter-empty-text", { status: filter ? statusLabel(filter) : "" })}
              </Text>
              {recordActive && (
                <Text as="p" className="books__filter-hint" textStyle="t3Regular" color="fg.neutralMuted" data-testid="filter-empty-hint">
                  {t(tab === "borrowed" ? "screens.books.filter-record-empty.filter-empty-hint-borrowed" : "screens.books.filter-record-empty.filter-empty-hint")}
                </Text>
              )}
              {/* 「필터 해제」는 지금 탭에 보이는 필터만 푼다 — 내 책: 상태 칩(→ 전체) + 기록 토글 · 빌린 책: 토글만 */}
              <ActionButton variant="neutralWeak" size="medium" onClick={() => clearFilters()} data-testid="clear-filter">
                {t(recordActive ? "screens.books.filter-record-empty.clear-filter" : "screens.books.filter-empty.clear-filter")}
              </ActionButton>
            </div>
          ) : (
            <>
              {view === "grid" ? (
                <ul className="grid-list" key={`${tab}-grid`} aria-label={tabLabel(tab)}>
                  {shownList.map((b, i) => (
                    <BookGridCard key={b.id} book={b} index={i} testId={cardTestId(b, i)} selected={panelMode && selectedId === b.id} leaving={ghostIds.has(b.id)} lit={lit?.id === b.id ? (lit.hold ? "hold" : "run") : undefined} onOpen={() => openBook(b)} />
                  ))}
                </ul>
              ) : (
                <ul className="books__list" key={`${tab}-list`} aria-label={tabLabel(tab)}>
                  {shownList.map((b, i) => (
                    <BookCard key={b.id} book={b} index={i} flip testId={cardTestId(b, i)} selected={panelMode && selectedId === b.id} leaving={ghostIds.has(b.id)} lit={lit?.id === b.id ? (lit.hold ? "hold" : "run") : undefined} onOpen={() => openBook(b)} />
                  ))}
                </ul>
              )}
              {/* 목록 끝 출처 글자 줄 — 책이 보일 때만 · 스크롤 끝에 붙는다(고정 아님) */}
              <ListSourceNote key={`${tab}-${view}-note`} />
            </>
          )}
        </div>
      </>
    );
  }

  // 768~ 배치는 상태가 정한다 (design-rules 1-1b): 책 0권 · 오류 = 패널 열 없이 단일 열 / 탭 · 필터 0권 = 두 열 + idle 패널 / 로딩 = 두 열 + 패널 모양 자리표시
  const single = load.status === "error" || (ok && books.length === 0 && !readingMode);
  const idleKind = ok && (books.length > 0 || readingMode) && inThisTab.length === 0 ? (readingMode ? "reading-now-empty" : "tab-empty") : ok && books.length > 0 && list.length === 0 ? (recordActive ? "filter-record-empty" : "filter-empty") : null;
  const showPanel = panelMode && !single && !idleKind && ok && !!manage.book;
  return (
    <AppShell current="books" mainRef={mainRef}>
      <div className="books" data-tab={tab} data-panel={panelMode && !single ? "" : undefined} data-single={single ? "" : undefined} data-reading={readingMode ? "" : undefined} data-composition={readingMode && load.status === "ok" && shownList.some((b) => b.ownership === "borrowed") ? "" : undefined} data-leaving={leaving ? "" : undefined} style={{ "--books-count": list.length } as CSSProperties}>
        <div className="books__col">
          <h1 className="sr-only">{t("common.nav.books")}</h1>
          {head}
          {!readingMode && <BookFilterBar tab={tab} onTab={setTab} filter={filter} onFilter={changeFilter} recordOn={recordActive} headHidden={headHidden} onRecordOff={() => changeRecord(false)} slot={load.status === "loading" ? "loading" : ok && books.length > 0 ? "ready" : "none"} hasChips={ok && tab === "own" && books.length > 0 && inThisTab.length > 0} onBorrowedGuide={() => { resetListToTop(mainRef.current); setTabRaw("own"); setFilter("read_not_owned"); void api.saveView({ tab: "own", filter: "read_not_owned" }); }} />}
          {content}
        </div>
        {showPanel && manage.book && (
          <aside className="books__panel" aria-label={t("common.manage.title")}>
            <ManagePanel ctl={manage} book={manage.book} />
          </aside>
        )}
        {panelMode && load.status === "loading" && (
          <aside className="books__panel" aria-hidden="true" data-testid="panel-skeleton">
            <PanelSkeletonBody />
          </aside>
        )}
        {panelMode && idleKind && (
          <aside className="books__panel panel-idle" aria-label={t("common.manage.title")} data-testid="panel-idle">
            <PanelIdleBody icon="books" title={t(`screens.books.${idleKind}.panel-idle-title`)} description={t(`screens.books.${idleKind}.panel-idle-description`)} />
          </aside>
        )}
      </div>
      {!panelMode && <ManageSheet ctl={manage} />}
      {quickOpen && <QuickQuote variant="window" startPhoto={quickPhoto} restore={quickRestore} onExit={() => { setQuickRestore(undefined); setQuickOpen(false); }} onResume={() => { setQuickPhoto(false); setQuickOpen(true); }} onViewSaved={(b, memoId) => setQuickView({ book: b, memoId })} onAdded={onQuickAdded} />}
      {quickView && (() => {
        const book = books.find((b) => b.id === quickView.book.id) ?? quickView.book;
        return <QuickSavedList book={book} memoId={quickView.memoId} onExit={() => closeQuickList(book.id, false)} onOpenManage={() => listManage.open(book)} onCount={(n) => onListCount(book.id, n)} />;
      })()}
      {listUsed && <ManageSheet ctl={listManage} />}
    </AppShell>
  );
}
