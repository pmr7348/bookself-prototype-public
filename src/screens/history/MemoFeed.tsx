import { ActionButton, Icon, PageBanner, Text, useBreakpointValue } from "@seed-design/react";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AppShell } from "../../app/AppShell";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { KeyboardStandIn, searchPadHeight } from "../../components/custom/KeyboardStandIn/KeyboardStandIn";
import { ListSourceNote } from "../../components/custom/ListSourceNote/ListSourceNote";
import { MemoFeedGroup, MemoFeedGroupSkeleton, MemoFeedMonthSkeleton, MemoFeedRowSkeleton } from "../../components/custom/MemoFeedGroup/MemoFeedGroup";
import { MemoMonthSheet, type MonthSheetRow } from "../../components/custom/MemoMonthSheet/MemoMonthSheet";
import { MemoSearchBar, type CountSlot } from "../../components/custom/MemoSearchBar/MemoSearchBar";
import { MemoSearchRecentList } from "../../components/custom/MemoSearchRecentList/MemoSearchRecentList";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";
import { StickyHead } from "../../components/custom/StickyHead/StickyHead";
import { MonthHeadTitle } from "../../components/custom/StickyHead/MonthHeadTitle";
import { api } from "../../lib/api";
import { t } from "../../lib/content";
import { useFeedFlip } from "../../lib/feedFlip";
import { motionOff, tokenMs } from "../../lib/hooks";
import { MEMO_ICON } from "../../lib/icons";
import { memoAccess } from "../../lib/memo";
import { buildMonths, foldable, GROUP_FOLD_AT, GROUP_SHOWN, withoutRows, type FeedGroup, type FeedMonth } from "../../lib/memoFeedGroups";
import { monthKeyOf, termsOf, type MonthCount } from "../../lib/memoSearch";
import { navigate, useOverlayBack } from "../../lib/router";
import { peekReturn, restoreScroll as restoreReturnScroll, usePhotoReturnLayer } from "../../lib/photoReturn";
import type { FeedMemo, MemoSearchContext } from "../../lib/types";
import { GlyphMemoFind } from "../../lib/glyphs";
import { RecordKindChipRow, type RecordKind } from "../../components/custom/RecordKindChipRow/RecordKindChipRow";
import { quoteEnabled } from "../../lib/quote";
import { MemoFindField } from "../../components/custom/MemoFindField/MemoFindField";
import { useKeyboardFit } from "../../lib/useKeyboardFit";
import { ManagePanel, ManageSheet } from "../_shared/BookManage";
import { MemoFlow, type MemoChange } from "../_shared/memo/MemoFlow";
import type { FlowRestore } from "../../lib/photoReturn";
import { PanelIdleBody, PanelIdleSkeleton } from "../_shared/PanelSlots";
import { useBookManage, type ManageEvent } from "../_shared/useBookManage";
import { useMemoSearch } from "./useMemoSearch";
import { pickMemoFocus, type MemoOpener } from "./memoFocus";
import { focusWhenClear } from "../../lib/focusReturn";
import { cssPx, scrollByApp, showNav, startNavHidden } from "../../lib/navScroll";
import "./history.css";

type Phase = "loading" | "ok" | "error";
type More = "idle" | "loading" | "error";
type SearchPhase = "closed" | "open" | "closing";
type Scope = "feed" | "search";

/** 이어 불러온 뒤 보여 줄 움직임 — 앞 묶음에 붙은 새 줄 · 새 묶음 · 새 월 구간 · 4개 이하였다가 5개 이상이 된 묶음의 더 보기 줄 (design-rules 0-8d) */
type Enter = { rows: Map<string, number>; groups: Map<string, number>; months: Set<string>; more: Set<string> };
const EMPTY = new Set<string>();
const NOOP = () => {};
/** 겹침을 연 곳 — 줄(그 메모 위치로 · 강조) 또는 묶음 머리(맨 위 · 강조 없이). 검색 결과에서 연 줄은 찾은 낱말(terms)을 목록 안 그 메모에 같은 강조로 칠한다 */
type Opened = { kind: "row" | "head"; item: FeedMemo; groupKey: string; terms?: string[] };
/** 이동 중 불러오기가 이 시간을 넘으면 줄에 「불러오는 중」 글자를 더한다 */
const JUMP_SLOW_MS = 5000;

const mainEl = () => document.querySelector<HTMLElement>(".shell__main");

/** 위 월 머리 칸의 선·스크롤 기준 — 지금 맨 위에 보이는 월 구간의 키 */
function topMonthKey(list: HTMLElement | null, offset: number): string | null {
  const main = mainEl();
  if (!list || !main) return null;
  const line = main.getBoundingClientRect().top + offset + 1;
  let cur: string | null = null;
  list.querySelectorAll<HTMLElement>(":scope > [data-month]").forEach((li) => {
    if (li.getBoundingClientRect().top <= line) cur = li.dataset.month ?? cur;
  });
  return cur ?? list.querySelector<HTMLElement>(":scope > [data-month]")?.dataset.month ?? null;
}

type HeadCtx = {
  /** 검색 줄로 바뀌는 중 · 바뀐 뒤 — 머리 줄 안 내용이 투명도로 나간다 */
  searching: boolean;
};

type Props = {
  /** 메인 상단 바 · 보기 전환 세그먼트 — 화면 머리 (HistoryScreen 이 만든다) */
  head: (ctx: HeadCtx) => ReactNode;
  /** 보기 바꾸기 모션 중 — 내용이 투명도로 나간다 */
  swapOut: boolean;
};

/**
 * 히스토리 「메모」 보기 — 내 메모 전체를 처음 쓴 시각 최근 순으로 월 머리 + 같은 책 · 같은 날 묶음 면으로 모은 목록 (design-rules 0-8 · 1-16).
 * 모바일은 줄 · 머리를 누르면 그 책의 메모 목록이 오른쪽에서 들어오는 전체 화면으로 열리고(뒤로 = 이 목록 그 자리) · 태블릿은 오른쪽 패널에 열린다.
 * 돋보기를 누르면 같은 화면 위쪽이 검색 줄로 바뀌고(피드는 언마운트하지 않는다) · 월 머리를 누르면 달 목록 시트가 떠 그 달로 이동한다 (design-rules 0-10).
 */
export function MemoFeedView({ head, swapOut }: Props) {
  const panelMode = useBreakpointValue({ base: false, md: true }) ?? false;
  const [phase, setPhase] = useState<Phase>("loading");
  const [items, setItems] = useState<FeedMemo[]>([]);
  /** 기록 종류 칩 — 이 화면이 쥔다(메모 목록에 갔다 와도 유지) */
  const [kind, setKind] = useState<RecordKind>("all");
  const [next, setNext] = useState<string | null>(null);
  /** 「그 달부터 받기」로 받은 구간의 위쪽(더 최근) 이어 받기 커서 — null 이면 가장 최근 메모에 이어져 있다 (design-rules 0-10m ④ ⑤) */
  const [feedUp, setFeedUp] = useState<string | null>(null);
  const [upState, setUpState] = useState<{ feed: "idle" | "loading" | "error"; search: "idle" | "loading" | "error" }>({ feed: "idle", search: "idle" });
  const upBusy = useRef(false);
  const upSentinel = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState<More>("idle");
  /** 이어 불러온 직후의 들어오는 움직임 */
  const [enter, setEnter] = useState<Enter | null>(null);
  /** 이 화면에서 펼친 묶음 — 메모 목록에 갔다 와도 유지 (이 화면이 쥐고 있다) */
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [opened, setOpened] = useState<Opened | null>(null);
  // 「자세히」에서 뒤로 돌아왔다 — 열려 있던 메모 목록(패널 · 모바일은 전체 화면)과 입력 단계를 되살린다. 그 메모가 받은 목록에 없으면 모아 보기만 연다 (design-rules 0-15a)
  const returnSnap = useRef(peekReturn()).current;
  const histRestore = useRef(returnSnap?.history && returnSnap.flow ? returnSnap : null);
  const flowRestore = useRef<FlowRestore | undefined>(undefined);
  usePhotoReturnLayer("history", () => ({ history: opened ? { kind: opened.kind, itemId: opened.item.id, groupKey: opened.groupKey } : null }));
  const [panelManage, setPanelManage] = useState(false);
  /** 패널에 실제로 보이는 쪽 — 단계 교체 모션 때문에 panelManage 보다 한 박자 늦다 (design-rules 1-16 G · rv-187) */
  const [manageShown, setManageShown] = useState(false);
  const [panelOut, setPanelOut] = useState(false);
  /** 책 관리로 가 있는 동안 메모 목록을 그 자리 그대로 붙잡아 두는 크기(스크롤 · 펼침 · 강조 위치 유지) */
  const [keep, setKeep] = useState<{ w: number; h: number } | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const swapTimer = useRef<number | null>(null);
  /** 메모 목록 안에서 지운 카드 — 돌아왔을 때(또는 태블릿이면 바로) 접히며 사라진다 */
  const [gone, setGone] = useState<Set<string>>(new Set());
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const loadingMore = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const itemsRef = useRef<FeedMemo[]>([]);
  itemsRef.current = items;
  const nextRef = useRef<string | null>(null);
  nextRef.current = next;
  /** 모의 시나리오가 알려 준 시작 모습 — 스크롤 위치는 목록이 그려진 뒤 한 번 맞춘다 */
  const startScroll = useRef<"month2" | "expanded-group" | undefined>(undefined);
  const startJump = useRef<string | undefined>(undefined);
  const opener = useRef<MemoOpener | null>(null);
  const openedRef = useRef<Opened | null>(null);

  // ── 메모 찾기 ──
  const [searchPhase, setSearchPhase] = useState<SearchPhase>("closed");
  const searchOn = searchPhase === "open";
  const searching = searchPhase !== "closed";
  const search = useMemoSearch(searchOn);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchListRef = useRef<HTMLUListElement>(null);
  const searchSentinel = useRef<HTMLDivElement>(null);
  /** 검색을 열 때 피드 스크롤 자리 — 닫으면 모션 없이 되찾는다(점프가 보이지 않게 피드가 다시 보이기 전에) */
  const savedScroll = useRef(0);
  /** 검색을 연 돋보기 — 닫으면 포커스가 그 단추로 돌아온다 */
  const focusRaf = useRef(0);
  /** 닫을 때 정해 두는 포커스 자리 — 복원한 스크롤에서 머리 줄이 보이면 머리 줄 돋보기 · 아니면 붙은 월 머리 돋보기 */
  const focusTarget = useRef<"head" | "stuck">("head");
  /** 열 때의 머리 줄 아래 끝(스크롤 안 좌표) */
  const headBottom = useRef(0);
  const restoreScroll = useRef(false);
  const closeTimer = useRef<number | null>(null);
  /** 모의 키보드 막(캡처 전용) — 모의 응답이 알려 준 상태에서만 그린다 · 실기기 · 일반 브라우저에는 없다 */
  const [pad, setPad] = useState(false);
  const fit = useKeyboardFit(searchOn);
  const kbPad = searchOn ? (pad ? searchPadHeight() : fit !== null ? Math.max(0, window.innerHeight - fit) : 0) : 0;

  /** 머리 줄(돋보기가 있는 곳)이 화면 안에 있는가 — 스크롤해 사라지면 붙은 월 머리 오른쪽 끝에 돋보기가 하나 더 붙는다(깊이 내려가서도 맨 위로 올라가지 않고 찾을 수 있게 · build-log 반송 참고) */
  const [fieldVisible, setFieldVisible] = useState(true);

  // ── 달 바로 가기 ──
  const [sheet, setSheet] = useState<{ open: boolean; status: "loading" | "ready" | "error"; rows: MonthCount[]; scope: Scope; currentKey: string | null; /** 시트를 연 월 머리의 달 */ from: string | null }>({ open: false, status: "loading", rows: [], scope: "feed", currentKey: null, from: null });
  const [jump, setJump] = useState<"none" | "error">("none");
  const [loadingKey, setLoadingKey] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const [landed, setLanded] = useState<{ key: string; scope: Scope } | null>(null);
  const [jumpStatus, setJumpStatus] = useState("");
  const jumpTok = useRef(0);
  const lastJump = useRef<string | null>(null);
  const sheetOpener = useRef<HTMLElement | null>(null);
  const landedAt = useRef(0);
  const sheetRef = useRef(sheet);
  sheetRef.current = sheet;

  const load = useCallback(() => {
    setPhase("loading");
    api
      .memoFeed(null)
      .then((page) => {
        const first = buildMonths(page.items)
          .flatMap((m) => m.groups)
          .find(foldable);
        setItems(page.items);
        setNext(page.next);
        setFeedUp(page.up ?? null);
        setMore("idle");
        setEnter(null);
        setExpanded(page.start?.expand === "long-group" && first ? new Set([first.key]) : new Set());
        startScroll.current = page.start?.scroll;
        startJump.current = page.start?.jump;
        if (page.start?.kind) setKind(page.start.kind);
        setGone(new Set());
        setRemoved(new Set());
        setPhase("ok");
      })
      .catch(() => setPhase("error"));
  }, []);
  useEffect(load, [load]);

  const loadMore = useCallback(() => {
    if (!next || loadingMore.current) return;
    loadingMore.current = true;
    setMore("loading");
    api
      .memoFeed(next)
      .then((page) => {
        const cur = itemsRef.current;
        const merged = [...cur, ...page.items.filter((n) => !cur.some((c) => c.id === n.id))];
        // 이어 붙임 — 같은 책 · 같은 날이면 앞 묶음에 줄로 붙고(그 줄만 들어온다) · 새 묶음 · 새 월 구간은 면 · 머리가 들어온다 (design-rules 0-8d)
        const was = new Map(buildMonths(cur).flatMap((m) => m.groups).map((g) => [g.key, g.rows.length]));
        const wasMonths = new Set(buildMonths(cur).map((m) => m.key));
        const ids = new Set(cur.map((c) => c.id));
        const e: Enter = { rows: new Map(), groups: new Map(), months: new Set(), more: new Set() };
        const crossed: string[] = [];
        let gi = 0;
        buildMonths(merged).forEach((m) => {
          if (!wasMonths.has(m.key)) e.months.add(m.key);
          m.groups.forEach((g) => {
            const before = was.get(g.key);
            if (before === undefined) {
              e.groups.set(g.key, gi++);
              return;
            }
            g.rows.filter((r) => !ids.has(r.id)).forEach((r, i) => e.rows.set(r.id, i));
            // 4개 이하라 모두 보이던 묶음이 이어 붙어 문턱을 넘으면 펼친 채 둔다 — 보이던 줄이 숨는 일이 없다
            if (before < GROUP_FOLD_AT && g.rows.length >= GROUP_FOLD_AT) crossed.push(g.key);
          });
        });
        crossed.forEach((k) => e.more.add(k));
        setItems(merged);
        setEnter(e);
        if (crossed.length) setExpanded((x) => new Set([...x, ...crossed]));
        setNext(page.next);
        setMore("idle");
      })
      .catch(() => setMore("error"))
      .finally(() => {
        loadingMore.current = false;
      });
  }, [next]);

  // 맨 아래 한 화면 앞에서 다음 묶음을 자동으로 부른다 (「더 보기」 단추 없음 · 실패하면 멈추고 다시 불러오기를 기다린다)
  useEffect(() => {
    const el = sentinel.current;
    if (!el || phase !== "ok" || !next || more !== "idle" || searching) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && loadMore(), { rootMargin: `0px 0px ${window.innerHeight}px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [phase, next, more, loadMore, items.length, searching]);

  const onEvent = useCallback(
    (e: ManageEvent) => {
      // 열려 있던 목록의 책이 지워지거나 「사고 싶은 책」이 되면 그 줄이 모두 빠진다 — 창이 닫힌 뒤 다음 책의 묶음 머리로 (design-rules 0-20d)
      const goneBook = e.type === "removed" ? e.id : e.type === "patched" && e.book.ownership === "wish" ? e.book.id : null;
      const o = opener.current;
      if (goneBook && o && openedRef.current?.item.book.id === goneBook) {
        openedRef.current = null;
        focusWhenClear(() => pickMemoFocus(o, true));
      }
      if (e.type === "patched") {
        // 사고 싶은 책으로 바뀌면 그 책의 메모는 숨겨 보관돼 모아 보기에서 빠진다
        if (e.book.ownership === "wish") {
          setItems((l) => l.filter((x) => x.book.id !== e.book.id));
          search.mutate((l) => l.filter((x) => x.book.id !== e.book.id));
          setOpened((o) => (o && o.item.book.id === e.book.id ? null : o));
          setPanelManage(false);
        } else {
          setItems((l) => l.map((x) => (x.book.id === e.book.id ? { ...x, book: e.book } : x)));
          search.mutate((l) => l.map((x) => (x.book.id === e.book.id ? { ...x, book: e.book } : x)));
        }
        setOpened((o) => (o && o.item.book.id === e.book.id && e.book.ownership !== "wish" ? { ...o, item: { ...o.item, book: e.book } } : o));
      }
      if (e.type === "removed") {
        setItems((l) => l.filter((x) => x.book.id !== e.id));
        search.mutate((l) => l.filter((x) => x.book.id !== e.id));
        setOpened((o) => (o && o.item.book.id === e.id ? null : o));
        setPanelManage(false);
      }
      if (e.type === "restored") load();
    },
    [load, search.mutate],
  );
  const manage = useBookManage({ onEvent, immediate: panelMode });

  // 창을 줄여 패널이 없어지면 패널의 책 관리 · 메모 목록은 닫는다 (모바일은 목록에서 다시 누르면 된다)
  useEffect(() => {
    if (!panelMode) {
      clearSwap();
      setPanelManage(false);
      setManageShown(false);
      if (manage.book) manage.reset();
    }
  }, [panelMode]);
  function clearSwap() {
    if (swapTimer.current !== null) window.clearTimeout(swapTimer.current);
    swapTimer.current = null;
    setPanelOut(false);
  }
  /** 패널 내용 단계 교체 — 옛 내용이 투명도로 나간 뒤(d4 · exit) 새 내용이 올라온다(d5 · enter). 움직임 줄이기 · 캡처는 바로 */
  function swapPanel(toManage: boolean, after?: () => void) {
    clearSwap();
    const flip = () => {
      if (toManage) {
        const el = panelRef.current;
        if (el) setKeep({ w: el.clientWidth, h: el.clientHeight });
      }
      setManageShown(toManage);
      setPanelOut(false);
      swapTimer.current = null;
      after?.();
    };
    if (motionOff()) {
      flip();
      return;
    }
    setPanelOut(true);
    swapTimer.current = window.setTimeout(flip, tokenMs("--seed-duration-d3", 150));
  }
  /** 패널 책 관리 → 메모 목록(스크롤 · 펼침 · 강조는 그대로) · 포커스는 제목 줄 */
  const backToMemoList = () => {
    setPanelManage(false);
    swapPanel(false, () => {
      manage.reset();
      window.setTimeout(() => document.querySelector<HTMLElement>(".hist__panel .memo-bar__title")?.focus({ preventScroll: true }), 0);
    });
  };
  // 태블릿 패널에서 책 관리로 간 것은 한 단계 — 브라우저 뒤로는 그 메모 목록으로 돌아온다 (design-rules 1-16 G)
  useOverlayBack(panelMode && panelManage, backToMemoList);

  // 월 구간 · 묶음은 받은 줄로 한 번 정하고, 지운 줄만 빼 — 머리 날짜 · 월 구간은 다시 계산하지 않는다 (design-rules 0-8d · 돌아올 때 · 지울 때)
  const kindItems = useMemo(() => (!quoteEnabled || kind === "all" ? items : items.filter((m) => (kind === "quote") === (m.kind === "quote"))), [items, kind]);
  const months = useMemo(() => buildMonths(kindItems), [kindItems]);
  const shown = useMemo(() => withoutRows(months, removed), [months, removed]);
  const flat = useMemo(() => shown.flatMap((m) => m.groups), [shown]);
  const visible = useMemo(() => flat.flatMap((g) => g.rows), [flat]);
  // 메모 찾기 결과 — 피드와 같은 월 구간 · 묶음(접지 않는다)
  const sRes = search.res;
  const sMonths = useMemo(() => buildMonths(sRes.status === "ok" ? sRes.items : []), [sRes]);
  const sFlat = useMemo(() => sMonths.flatMap((m) => m.groups), [sMonths]);
  const sTerms = useMemo(() => termsOf(sRes.forQuery), [sRes.forQuery]);
  const landedFeed = landed?.scope === "feed" ? landed.key : null;
  // 줄 표지(testid) — 겹침 열기가 누르는 곳: 맨 위 줄 · 지난 메모 첫 줄 · 그 책 목록 중간에 오는 긴 메모(deep) · 두 번째 월 구간 안 줄 · 펼친 뒤 드러난 줄 · 머리 둘 · 이동으로 도착한 달의 첫 줄. 모두 접히지 않는 앞 3줄 안에 있다
  const marks = useMemo(() => {
    const out = new Map<string, string>();
    if (visible[0]) out.set(visible[0].id, "memo-feed-card-first");
    const past = flat.find((g) => g.past)?.rows[0];
    if (past && !out.has(past.id)) out.set(past.id, "memo-feed-card-past");
    const perBook = new Map<string, FeedMemo[]>();
    visible.forEach((x) => perBook.set(x.book.id, [...(perBook.get(x.book.id) ?? []), x]));
    let deep: FeedMemo | null = null;
    let deepAt = 0;
    flat.forEach((g) =>
      g.rows.slice(0, GROUP_SHOWN).forEach((x) => {
        const list = perBook.get(x.book.id) ?? [];
        const i = list.indexOf(x);
        if (memoAccess(x.book) !== "write" || i < 2 || i >= list.length - 1 || x.body.length < 60 || out.has(x.id)) return;
        if (i > deepAt) {
          deep = x;
          deepAt = i;
        }
      }),
    );
    if (deep) out.set((deep as FeedMemo).id, "memo-feed-card-deep");
    // 두 번째 월 구간 안 줄 — 그 구간의 마지막 묶음 첫 줄 · 이미 다른 표지(지난 메모 · deep …)가 붙은 줄이면 그 구간의 다른 묶음 줄 · 구간 안에 없으면 다음 구간(오늘 날짜에 따라 월 구성이 달라져도 표지가 비지 않게)
    const m2 = shown
      .slice(1)
      .flatMap((m) => [...m.groups].reverse().map((g) => g.rows[0]))
      .find((x) => x && !out.has(x.id));
    if (m2) out.set(m2.id, "memo-feed-card-month2");
    const open = flat.find((g) => foldable(g) && expanded.has(g.key));
    if (open) out.set(open.rows[GROUP_SHOWN].id, "memo-feed-card-revealed");
    const land = landedFeed ? shown.find((m) => m.key === landedFeed)?.groups[0]?.rows[0] : null;
    if (land && !out.has(land.id)) out.set(land.id, "memo-feed-card-landed");
    // 문장 줄 하나 — 겹침 열기가 누르는 곳(이미 다른 표지가 붙은 줄은 건너뛴다)
    const q = flat.flatMap((g) => g.rows.slice(0, GROUP_SHOWN)).find((x) => x.kind === "quote" && !out.has(x.id));
    if (q) out.set(q.id, "memo-feed-card-quote");
    return out;
  }, [visible, flat, shown, expanded, landedFeed]);
  const headMarks = useMemo(() => {
    const out = new Map<string, string>();
    if (flat[0]) out.set(flat[0].key, "memo-feed-group-head");
    const deepId = [...marks].find(([, v]) => v === "memo-feed-card-deep")?.[0];
    const g = deepId ? flat.find((x) => x.rows.some((r) => r.id === deepId)) : null;
    if (g && g !== flat[0]) out.set(g.key, "memo-feed-group-head-deep");
    return out;
  }, [flat, marks]);
  // 검색 결과 표지 — 첫 줄 · 지난 메모 첫 줄 · 첫 묶음 머리 (조각 줄의 memo-search-card-long 은 묶음이 그린 뒤 달아 준다)
  const sMarks = useMemo(() => {
    const out = new Map<string, string>();
    const first = sFlat[0]?.rows[0];
    if (first) out.set(first.id, "memo-search-card-first");
    const past = sFlat.find((g) => g.past)?.rows[0];
    if (past && !out.has(past.id)) out.set(past.id, "memo-search-card-past");
    const q = sFlat.flatMap((g) => g.rows).find((x) => x.kind === "quote" && !out.has(x.id));
    if (q) out.set(q.id, "memo-search-card-quote");
    return out;
  }, [sFlat]);
  const sHeadMarks = useMemo(() => new Map(sFlat[0] ? [[sFlat[0].key, "memo-search-group-head"]] : []), [sFlat]);
  const landedSearch = landed?.scope === "search" ? landed.key : null;

  // 여러 날 묶음 중 첫 번째(맨 위 묶음이 아닌 것) — 측정이 읽는 표지 (screens.json history.purpose (a1))
  const multidayKey = useMemo(() => flat.slice(1).find((g) => g.multiday)?.key, [flat]);
  /** 「연 자리」와 그때의 묶음 · 줄 차례 — 닫은 뒤 그 줄이 없으면 다음 줄 · 머리를 고른다 */
  const openerOf = (kind: "row" | "head", key: string, groupKey: string, fromSearch: boolean): MemoOpener => ({
    kind,
    key,
    groupKey,
    scope: fromSearch ? "search" : "feed",
    groups: (fromSearch ? sFlat : flat).map((g) => ({ key: g.key, bookId: g.rows[0].book.id, rows: g.rows.map((r) => r.id) })),
  });
  const openRow = (item: FeedMemo, group: FeedGroup, fromSearch = false) => {
    opener.current = openerOf("row", item.id, group.key, fromSearch);
    clearSwap();
    if (fromSearch) {
      // 결과를 눌렀다 — 최근 검색어에 올리고(결과 1개 이상일 때만) 세고, 키보드는 내려간다
      search.saveCurrent();
      void api.memoEvent("search_result_tap");
      (document.activeElement as HTMLElement | null)?.blur?.();
    }
    setOpened({ kind: "row", item, groupKey: group.key, terms: fromSearch ? sTerms : undefined });
    setPanelManage(false);
    setManageShown(false);
    if (panelMode && manage.book) manage.reset();
  };
  /** 묶음 머리 — 그 책의 메모 목록이 맨 위에서 강조 없이 열린다 */
  const openHead = (group: FeedGroup, fromSearch = false) => {
    opener.current = openerOf("head", group.key, group.key, fromSearch);
    clearSwap();
    if (fromSearch) {
      search.saveCurrent();
      void api.memoEvent("search_result_tap");
      (document.activeElement as HTMLElement | null)?.blur?.();
    }
    setOpened({ kind: "head", item: group.rows[0], groupKey: group.key });
    setPanelManage(false);
    setManageShown(false);
    if (panelMode && manage.book) manage.reset();
  };
  const closeOpened = () => {
    clearSwap();
    // 다른 화면(메모 목록 · 쓰기)에서 돌아와 자리를 되찾으면 하단 바는 보인다 — 돌아온 직후 다른 탭으로 갈 길이 바로 보인다 (design-rules 0-13e · pc-239)
    showNav();
    setOpened(null);
    setPanelManage(false);
    setManageShown(false);
    manage.reset();
    const o = opener.current;
    if (o) focusWhenClear(() => pickMemoFocus(o, false));
  };
  openedRef.current = opened;
  // 받은 목록이 그려지면 열려 있던 메모 목록을 다시 연다
  useEffect(() => {
    const r = histRestore.current;
    if (!r || phase !== "ok") return;
    histRestore.current = null;
    const h = r.history!;
    const item = items.find((x) => x.id === h.itemId);
    if (!item) return;
    flowRestore.current = r.flow;
    setOpened({ kind: h.kind, item, groupKey: h.groupKey });
    restoreReturnScroll(r);
  }, [phase, items]);
  // 입력 단계는 처음 그릴 때 한 번만 되살린다 — 닫았다 다시 열면 평소처럼 목록부터
  useEffect(() => {
    if (opened) flowRestore.current = undefined;
  }, [opened]);
  /** 열린 기록 목록이 알려 주는 그 책의 기록 수 — 책 제목 줄로 여는 책 관리가 같은 수를 보인다 */
  const onListCount = useCallback(
    (bookId: string, n: number) => {
      const set = <T extends FeedMemo>(x: T): T => (x.book.id === bookId && x.book.memoCount !== n ? { ...x, book: { ...x.book, memoCount: n } } : x);
      setItems((l) => l.map(set));
      search.mutate((l) => l.map(set));
      setOpened((o) => (o && o.item.book.id === bookId && o.item.book.memoCount !== n ? { ...o, item: set(o.item) } : o));
      // 열려 있는 책 관리 창 · 패널 · 확인 창에도 같은 수 (0-20e)
      manage.memoChanged(bookId, n);
    },
    [search.mutate, manage.memoChanged],
  );
  const openManage = () => {
    if (!opened) return;
    manage.open(opened.item.book);
    if (panelMode) {
      setPanelManage(true);
      swapPanel(true);
    }
  };
  const onChange = (e: MemoChange) => {
    // 고친 줄은 본문 · 위치만 바뀐다 — 자리 · 머리 날짜 · 월 구간은 그대로(기준이 처음 쓴 시각이라 옮겨 가지 않는다 · design-rules 0-8d)
    if (e.type === "saved" && !e.created) setItems((l) => l.map((x) => (x.id === e.memo.id ? { ...x, body: e.memo.body, chapter: e.memo.chapter, page: e.memo.page, editedAt: e.memo.editedAt } : x)));
    if (e.type === "deleted") setGone((g) => new Set(g).add(e.memo.id));
    if (e.type === "restored") {
      setGone((g) => {
        const n = new Set(g);
        n.delete(e.memo.id);
        return n;
      });
      setRemoved((r) => {
        if (!r.has(e.memo.id)) return r;
        const n = new Set(r);
        n.delete(e.memo.id);
        return n;
      });
    }
  };
  // 지운 카드는 메모 목록이 보이는 동안(태블릿 패널은 바로) 둔다 → 피드가 보일 때 접히며 사라진다(d4)
  const feedShown = (panelMode || !opened) && !searching;
  const folding = feedShown ? [...gone].filter((id) => !removed.has(id)) : [];
  const leavingSet = new Set(folding);
  useEffect(() => {
    if (!folding.length) return;
    const id = window.setTimeout(() => setRemoved((r) => new Set([...r, ...folding])), motionOff() ? 0 : tokenMs("--seed-duration-d4", 200) + 30);
    return () => window.clearTimeout(id);
  }, [folding.join()]);
  useFeedFlip(listRef, visible.map((x) => x.id).join() + "|" + [...removed].join());

  // ?state=memos-scrolled · memos-group-expanded — 응답이 알려 준 시작 모습으로 스크롤을 한 번만 맞춘다 (books.view.scrolled 와 같은 방식)
  //   month2 = 두 번째 월 구간 안으로(앞 월 머리가 붙고 다음 월 머리가 올라오기 직전) · expanded-group = 펼친 묶음의 「접기」 줄이 화면 아래 끝에 오게(드러난 줄이 보이도록)
  useLayoutEffect(() => {
    const want = startScroll.current;
    if (phase !== "ok" || !want) return;
    const root = listRef.current;
    const main = root?.closest<HTMLElement>(".shell__main");
    if (!root || !main) return;
    const top = (el: HTMLElement) => el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop;
    if (want === "month2") {
      const secs = root.querySelectorAll<HTMLElement>(".memo-feed__month");
      if (secs.length < 2) return;
      startScroll.current = undefined;
      const sticky = secs[1].querySelector<HTMLElement>(".sticky-head")?.offsetHeight ?? 0;
      const at = secs[2] ? top(secs[2]) - (sticky + 260) : top(secs[1]) + 200;
      scrollByApp(main, () => {
        main.scrollTop = Math.max(at, top(secs[1]) + 1);
      });
      // 시작 모습 = 아래로 훑어 내려온 자리라 모바일 하단 바는 숨어 있다 (design-rules 0-13 · memos-scrolled)
      startNavHidden(true);
      return;
    }
    const btn = root.querySelector<HTMLElement>('.mfg__more[aria-expanded="true"]');
    if (!btn) return;
    startScroll.current = undefined;
    scrollByApp(main, () => {
      main.scrollTop = Math.max(0, top(btn) + btn.offsetHeight - main.clientHeight + parseFloat(getComputedStyle(btn).minHeight || "0") / 2);
    });
  }, [phase, months, expanded]);
  /** 묶음 펼침 여부를 바꾼다 */
  const setOpen = (key: string, on: boolean) =>
    setExpanded((x) => {
      const n = new Set(x);
      if (on) n.add(key);
      else n.delete(key);
      return n;
    });

  // ═════════ 메모 찾기 — 열고 닫기 ═════════
  const openSearch = useCallback(
    (ctx?: MemoSearchContext) => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
      if (!ctx) {
        // 사용자가 돋보기를 눌렀다 — 피드 스크롤 자리를 저장하고 검색 본문은 맨 위에서 시작한다
        savedScroll.current = mainEl()?.scrollTop ?? 0;
        const hb = document.querySelector<HTMLElement>('[data-testid="memo-find-field"]')?.getBoundingClientRect();
        const mb = mainEl()?.getBoundingClientRect();
        headBottom.current = hb && mb ? hb.bottom - mb.top + savedScroll.current : 0;
        void api.memoEvent("search_open");
      } else savedScroll.current = 0;
      jumpTok.current++;
      setLanded(null);
      setPad(!!ctx?.keyboard);
      search.reset();
      if (ctx) search.seed({ query: ctx.query, recent: ctx.recent });
      // iOS — 누른 처리 안에서 검색 줄 입력이 그려진 뒤 동기로 focus 해야 키보드가 올라온다(setTimeout · useEffect 뒤 금지 · design-rules 0-10l ⑤)
      flushSync(() => setSearchPhase("open"));
      inputRef.current?.focus({ preventScroll: true });
    },
    [search.reset, search.seed],
  );
  const closeSearch = useCallback(
    () => {
      if (searchPhase !== "open") return;
      focusTarget.current = savedScroll.current < headBottom.current ? "head" : "stuck";
      jumpTok.current++;
      setSheet((s) => ({ ...s, open: false }));
      setLoadingKey(null);
      setSlow(false);
      setJump("none");
      setLanded((l) => (l?.scope === "search" ? null : l));
      setPad(false);
      // 태블릿 — 닫으면 패널 안 찾은 낱말 강조는 지우고 메모 강조(선택 표시)는 남긴다
      setOpened((o) => (o?.terms ? { ...o, terms: undefined } : o));
      const finish = () => {
        closeTimer.current = null;
        restoreScroll.current = true;
        search.reset();
        setSearchPhase("closed");
      };
      if (motionOff()) {
        finish();
        return;
      }
      setSearchPhase("closing");
      closeTimer.current = window.setTimeout(finish, tokenMs("--seed-duration-d3", 150));
    },
    [searchPhase, search.reset],
  );
  // 브라우저 뒤로 = 검색 닫기 (겹침 화면 뒤로 규칙)
  useOverlayBack(searchOn, () => closeSearch());
  useEffect(
    () => () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  // 열릴 때 검색 본문은 맨 위 · 입력에 포커스 / 닫힌 뒤 피드 스크롤 자리를 모션 없이 되찾고 포커스는 돋보기로
  useLayoutEffect(() => {
    if (searchPhase === "open") {
      const main = mainEl();
      if (main) scrollByApp(main, () => (main.scrollTop = 0));
    }
  }, [searchPhase === "open"]);
  useLayoutEffect(() => {
    if (searchPhase !== "closed" || !restoreScroll.current) return;
    restoreScroll.current = false;
    const main = mainEl();
    if (main) scrollByApp(main, () => (main.scrollTop = savedScroll.current));
    // 포커스는 닫는 순간 정해 둔 단추(스크롤 복원 뒤 보일 돋보기)가 inert 가 풀려 눌릴 수 있게 되면 한 번에 옮긴다 — 입력 → BODY → 화면 밖 단추를 거치지 않는다 (design-rules 0-10k ①)
    const sel = focusTarget.current === "stuck" ? ".mk-month__search:not([inert])" : '[data-testid="memo-find-field"]';
    let tries = 0;
    const pick = () => {
      const want = document.querySelector<HTMLElement>(sel);
      if (want) {
        want.focus({ preventScroll: true });
        return;
      }
      if (++tries < 60) focusRaf.current = requestAnimationFrame(pick);
    };
    if (focusRaf.current) cancelAnimationFrame(focusRaf.current);
    focusRaf.current = requestAnimationFrame(pick);
  }, [searchPhase]);
  useEffect(() => {
    if (searchPhase === "open" && document.activeElement !== inputRef.current) inputRef.current?.focus({ preventScroll: true });
  }, [searchPhase === "open"]);
  const focusInput = useCallback(() => inputRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (phase !== "ok") return;
    const el = document.querySelector<HTMLElement>('[data-testid="memo-find-field"]');
    const main = mainEl();
    if (!el || !main) return;
    const io = new IntersectionObserver(([e]) => setFieldVisible(e.isIntersecting), { root: main, threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [phase, searching, visible.length]);

  // 모의 — 주소 ?state= 로 연 메모 찾기는 검색이 열린 채 시작한다(검색어 · 최근 검색어 · 키보드 막은 응답이 정한다)
  const ctxApplied = useRef(false);
  useEffect(() => {
    if (ctxApplied.current) return;
    ctxApplied.current = true;
    void api.memoSearchContext().then((ctx) => {
      if (ctx.open) openSearch(ctx);
    });
  }, [openSearch]);

  // 결과를 아래로 스크롤하면 키보드가 내려간다 [가정]
  useEffect(() => {
    if (!searchOn) return;
    const main = mainEl();
    if (!main) return;
    let last = main.scrollTop;
    const on = () => {
      if (Math.abs(main.scrollTop - last) > 24 && document.activeElement === inputRef.current && !pad) inputRef.current?.blur();
      last = main.scrollTop;
    };
    main.addEventListener("scroll", on, { passive: true });
    return () => main.removeEventListener("scroll", on);
  }, [searchOn, pad]);

  const submitSearch = () => {
    inputRef.current?.blur();
    if (termsOf(search.query).length) search.run(search.query, { save: true });
  };
  const pickRecent = (term: string) => {
    search.setQuery(term);
    inputRef.current?.blur();
    search.run(term, { save: true });
  };
  const clearQuery = () => {
    search.setQuery("");
    focusInput();
  };

  // 검색 결과 맨 아래에서 이어 받기
  useEffect(() => {
    const el = searchSentinel.current;
    if (!el || !searchOn || sRes.status !== "ok" || !sRes.next || search.more !== "idle") return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && search.loadMore(), { rootMargin: `0px 0px ${window.innerHeight}px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [searchOn, sRes.status, sRes.next, search.more, search.loadMore, sRes.items.length]);

  // ═════════ 달 바로 가기 ═════════
  /** 이 보기(피드 · 검색 결과)가 지금 불러온 줄과 이어 받을 자리 */
  const listState = (scope: Scope) => (scope === "search" ? { items: search.res.items, next: search.res.next } : { items: itemsRef.current, next: nextRef.current });
  const searchRefs = useRef(search.res);
  searchRefs.current = search.res;

  const openSheet = (btn: HTMLElement, scope: Scope) => {
    sheetOpener.current = btn;
    // 이 시트가 뜨면 키보드는 내려간다(입력 · 검색어는 그대로)
    if (document.activeElement === inputRef.current) inputRef.current?.blur();
    const list = scope === "search" ? searchListRef.current : listRef.current;
    const headOffset = scope === "search" ? (document.querySelector<HTMLElement>(".msb")?.offsetHeight ?? 0) : 0;
    const cur = topMonthKey(list, headOffset);
    setSheet({ open: true, status: "loading", rows: [], scope, currentKey: cur, from: btn.dataset.month ?? null });
    setJump("none");
    void api.memoEvent("month_open");
    loadMonths(scope);
  };
  const loadMonths = (scope: Scope) => {
    setSheet((s) => ({ ...s, status: "loading" }));
    api
      .memoMonths(scope === "search" ? searchRefs.current.forQuery : undefined, scope === "feed" && quoteEnabled && kind !== "all" ? kind : undefined)
      .then((rows) => setSheet((s) => (s.open ? { ...s, status: "ready", rows } : s)))
      .catch(() => setSheet((s) => (s.open ? { ...s, status: "error" } : s)));
  };
  /** 시트 닫기 — 이동 없음: 이어 받던 요청을 멈추고(이미 받은 묶음은 남는다) 포커스는 시트를 연 머리 버튼으로 */
  const closeSheet = useCallback(() => {
    jumpTok.current++;
    setLoadingKey(null);
    setSlow(false);
    setJump("none");
    setSheet((s) => ({ ...s, open: false }));
    loadingMore.current = false;
    const btn = sheetOpener.current;
    window.setTimeout(() => {
      const target = btn?.isConnected ? btn : btn?.dataset.month ? document.querySelector<HTMLElement>(`.mk-month__btn[data-month="${btn.dataset.month}"]`) : null;
      target?.focus({ preventScroll: true });
    }, 0);
  }, []);
  useOverlayBack(sheet.open, closeSheet);

  /** 그 달 머리가 맨 위에 오게 스크롤 — 멀면 한 번 끊어 뜀 (0-8e 방식) */
  const scrollToMonth = (key: string, scope: Scope): Promise<boolean> =>
    new Promise((resolve) => {
      const main = mainEl();
      const list = scope === "search" ? searchListRef.current : listRef.current;
      const sec = list?.querySelector<HTMLElement>(`:scope > [data-month="${key}"]`);
      if (!main || !sec) return resolve(false);
      // 도착한 월 머리 윗선은 고정 상단 바 아랫선(56)에 맞붙는다 — 검색 중에는 검색 머리(바 자리 포함)의 아랫선 (design-rules 0-13g · pc-234)
      const offset = scope === "search" ? (document.querySelector<HTMLElement>(".msb")?.offsetHeight ?? 0) : cssPx("var(--op-history-bar-h)");
      const target = Math.max(0, sec.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - offset);
      if (motionOff()) {
        scrollByApp(main, () => (main.scrollTop = target));
        return resolve(true);
      }
      const dist = Math.abs(target - main.scrollTop);
      // 이동 전체가 앱의 스크롤이다 — 끊어 뜀 · 부드러운 이동이 끝날 때까지 하단 바 상태를 건드리지 않는다 (0-13e)
      const jumpFrom = dist > main.clientHeight * 3 ? target + (target > main.scrollTop ? -main.clientHeight : main.clientHeight) : null;
      let done = false;
      const end = () => {
        if (done) return;
        done = true;
        main.removeEventListener("scrollend", end);
        resolve(true);
      };
      main.addEventListener("scrollend", end);
      window.setTimeout(end, 900);
      scrollByApp(
        main,
        () => {
          if (jumpFrom !== null) main.scrollTop = jumpFrom;
          main.scrollTo({ top: target, behavior: "smooth" });
        },
        { smooth: true },
      );
    });

  /**
   * 달로 이동 — 이미 받은 구간 안의 달(near)은 바로 · 아직 안 받은 먼 달(far)은 **그 달부터 새로 받는다**(구간은 늘 하나 · 지금 구간은 버린다 · design-rules 0-10m ④).
   * 첫 쪽이 도착하면 시트를 닫으며 피드를 새 구간으로 바꾸고 그 달 머리가 맨 위에 선다. 사이 달은 위로 올릴 때 이어 받는다.
   */
  const goMonth = async (key: string, scope: Scope) => {
    const tok = ++jumpTok.current;
    lastJump.current = key;
    setJump("none");
    const has = (list: FeedMemo[]) => list.some((i) => monthKeyOf(i.writtenAt) === key);
    const { items: cur } = listState(scope);
    if (!has(cur)) {
      setLoadingKey(key);
      setSlow(false);
      const slowTimer = window.setTimeout(() => tok === jumpTok.current && setSlow(true), JUMP_SLOW_MS);
      try {
        const page: { items: FeedMemo[]; next: string | null; up?: string | null } = scope === "search" ? await api.memoSearch(searchRefs.current.forQuery, `m:${key}`) : await api.memoFeed(`m:${key}`);
        if (tok !== jumpTok.current) return;
        // 새 구간으로 바꾼다 — 시트 뒤에서 모션 없이(이동이 가리므로 들어오는 움직임은 쓰지 않는다)
        flushSync(() => {
          if (scope === "search") search.setRes((r) => ({ ...r, items: page.items, next: page.next, up: page.up ?? null }));
          else {
            setItems(page.items);
            setNext(page.next);
            setFeedUp(page.up ?? null);
            setEnter(null);
            setMore("idle");
          }
          setUpState((u) => ({ ...u, [scope]: "idle" }));
        });
        if (!has(page.items)) return;
      } catch {
        if (tok === jumpTok.current) setJump("error");
        return;
      } finally {
        window.clearTimeout(slowTimer);
        if (tok === jumpTok.current) {
          setLoadingKey(null);
          setSlow(false);
        }
      }
    }
    if (tok !== jumpTok.current) return;
    // 시트를 닫고(이동이므로 연 머리로 포커스를 돌려주지 않는다) 스크롤
    setSheet((s) => ({ ...s, open: false }));
    setLanded(null);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    if (tok !== jumpTok.current) return;
    const ok = await scrollToMonth(key, scope);
    if (!ok || tok !== jumpTok.current) return;
    const main = mainEl();
    landedAt.current = main?.scrollTop ?? 0;
    setLanded({ key, scope });
    const [y, m] = (key.match(/\d+/g) ?? []).map(Number);
    setJumpStatus(t("common.memo-month.jump-status", { year: y, month: m }));
    window.setTimeout(() => {
      const list = scope === "search" ? searchListRef.current : listRef.current;
      list?.querySelector<HTMLElement>(`:scope > [data-month="${key}"] .mk-month__btn`)?.focus({ preventScroll: true });
    }, 0);
  };
  /** 보이는 줄의 위치를 붙잡고 fn 을 같은 프레임에 그린 뒤 같은 자리로 되돌린다 — 위에 줄 · 자리표시가 들어와도 보던 내용이 밀리지 않는다 (design-rules 0-10m ⑤) */
  const withAnchor = (scope: Scope, fn: () => void) => {
    const main = mainEl();
    const list = scope === "search" ? searchListRef.current : listRef.current;
    const mt = main?.getBoundingClientRect().top ?? 0;
    const headOff = scope === "search" ? (document.querySelector<HTMLElement>(".msb")?.offsetHeight ?? 0) : cssPx("var(--op-history-bar-h)");
    let anchor: HTMLElement | null = null;
    list?.querySelectorAll<HTMLElement>("[data-memo-id]").forEach((el) => {
      if (!anchor && el.getBoundingClientRect().bottom > mt + headOff + 1) anchor = el;
    });
    const id = (anchor as HTMLElement | null)?.dataset.memoId;
    const top = (anchor as HTMLElement | null)?.getBoundingClientRect().top ?? 0;
    flushSync(fn);
    if (!main || !id) return;
    const again = (scope === "search" ? searchListRef.current : listRef.current)?.querySelector<HTMLElement>(`[data-memo-id="${id}"]`);
    if (again) {
      const d = again.getBoundingClientRect().top - top;
      scrollByApp(main, () => (main.scrollTop += d));
      // 보정으로 움직인 만큼은 사용자가 스크롤한 것이 아니다 — 도착 표시가 풀리지 않게 기준도 같이 옮긴다
      landedAt.current += d;
    }
  };
  const loadUp = async (scope: Scope) => {
    if (upBusy.current) return;
    const cursor = scope === "search" ? searchRefs.current.up : feedUpRef.current;
    if (!cursor) return;
    upBusy.current = true;
    const forQuery = searchRefs.current.forQuery;
    withAnchor(scope, () => setUpState((u) => ({ ...u, [scope]: "loading" })));
    try {
      const page: { items: FeedMemo[]; up?: string | null } = scope === "search" ? await api.memoSearch(forQuery, cursor) : await api.memoFeed(cursor);
      if (scope === "search" && searchRefs.current.forQuery !== forQuery) return;
      const cur = scope === "search" ? searchRefs.current.items : itemsRef.current;
      const fresh = page.items.filter((n) => !cur.some((c) => c.id === n.id));
      const oldIds = new Set(cur.map((c) => c.id));
      withAnchor(scope, () => {
        const merged = [...fresh, ...cur];
        if (scope === "search") search.setRes((r) => ({ ...r, items: merged, up: page.up ?? null }));
        else {
          setItems(merged);
          setFeedUp(page.up ?? null);
          setEnter(null);
          // 경계에서 같은 책 · 같은 달 묶음이 합쳐져 5개 이상이 되면 모두 보인 채 둔다(접기만) — 모션 없음
          const crossed = buildMonths(merged)
            .flatMap((m) => m.groups)
            .filter((g) => foldable(g) && g.rows.some((x) => oldIds.has(x.id)) && g.rows.some((x) => !oldIds.has(x.id)))
            .map((g) => g.key);
          if (crossed.length) setExpanded((x) => new Set([...x, ...crossed]));
        }
        setUpState((u) => ({ ...u, [scope]: "idle" }));
      });
    } catch {
      withAnchor(scope, () => setUpState((u) => ({ ...u, [scope]: "error" })));
    } finally {
      upBusy.current = false;
    }
  };
  const loadUpRef = useRef(loadUp);
  loadUpRef.current = loadUp;
  const feedUpRef = useRef(feedUp);
  feedUpRef.current = feedUp;

  // 구간 위쪽 끝이 본문 한 화면 안으로 다가오면 자동으로 위(더 최근) 쪽을 이어 받는다
  const searchUpSentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const scope: Scope = searching ? "search" : "feed";
    const el = scope === "search" ? searchUpSentinel.current : upSentinel.current;
    const has = scope === "search" ? !!sRes.up : !!feedUp;
    if (!el || !has || upState[scope] !== "idle") return;
    const main = mainEl();
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && void loadUpRef.current(scope), { root: main, rootMargin: `${main?.clientHeight ?? window.innerHeight}px 0px 0px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [searching, sRes.up, feedUp, upState, items.length, sRes.items.length]);

  // 하단 탭 다시 누르기 — 빈 구간이 위에 있으면 구간을 버리고 처음부터 새로 받아 가장 최근 메모 맨 위로 · 이어져 있으면 부드럽게 맨 위로 (design-rules 0-10m ④ ⓑ)
  useEffect(() => {
    const on = () => {
      const main = mainEl();
      if (searching) {
        if (sRes.up) {
          search.run(sRes.forQuery);
          if (main) scrollByApp(main, () => (main.scrollTop = 0));
        } else if (main) scrollByApp(main, () => main.scrollTo({ top: 0, behavior: motionOff() ? "auto" : "smooth" }), { smooth: true });
        return;
      }
      if (feedUp) {
        load();
        if (main) scrollByApp(main, () => (main.scrollTop = 0));
      } else if (main) scrollByApp(main, () => main.scrollTo({ top: 0, behavior: motionOff() ? "auto" : "smooth" }), { smooth: true });
    };
    window.addEventListener("history:top", on);
    return () => window.removeEventListener("history:top", on);
  }, [searching, sRes.up, sRes.forQuery, feedUp, load, search.run]);

  const goMonthRef = useRef(goMonth);
  goMonthRef.current = goMonth;
  /** 이동 실패 뒤 — 같은 달로 다시 */
  const retryJump = () => {
    if (lastJump.current) void goMonth(lastJump.current, sheetRef.current.scope);
  };
  const pickMonth = (row: MonthSheetRow) => {
    void api.memoEvent("month_pick");
    void goMonth(row.key, sheetRef.current.scope);
  };

  // 도착 표시는 사용자가 한 화면 이상 스크롤하면 사라진다
  useEffect(() => {
    if (!landed) return;
    const main = mainEl();
    if (!main) return;
    const on = () => {
      if (Math.abs(main.scrollTop - landedAt.current) > main.clientHeight) setLanded(null);
    };
    main.addEventListener("scroll", on, { passive: true });
    return () => main.removeEventListener("scroll", on);
  }, [landed]);

  // ?state=memos-month-jumped — 먼 달 이동을 마친 모습으로 시작한다(시트 없이 그 달까지 이어 불러와 그 달 머리가 맨 위에 선다)
  useEffect(() => {
    if (phase !== "ok") return;
    const k = startJump.current;
    if (!k) return;
    startJump.current = undefined;
    void goMonthRef.current(k, "feed");
  }, [phase]);

  const rawEmpty = items.length === 0;
  const filterEmpty = phase === "ok" && !rawEmpty && visible.length === 0;
  const twoCol = panelMode && phase !== "error" && !(phase === "ok" && rawEmpty);
  const single = !twoCol;

  /** 「메모 찾기」 칸 · 붙은 단추 — 「메모」 보기 · 메모가 1개 이상일 때만 (memos-empty · memos-loading · memos-error 에는 없다) */
  const searchEnabled = phase === "ok" && !rawEmpty;
  /** 붙은 월 머리 오른쪽 끝 「메모 찾기」 단추 — 칸이 화면에서 완전히 사라진 뒤 붙은 머리 하나에만(칸이 보이는 동안은 숨고 inert · 같은 testid 가 둘 겹치지 않는다) */
  const stickyFind = (
    <ActionButton
      variant="ghost"
      size="medium"
      layout="iconOnly"
      className="hist__search-btn mk-month__search"
      aria-label={t("common.memo-search.find-sticky-aria")}
      onClick={() => openSearch()}
      data-testid={fieldVisible ? undefined : "memo-find-sticky"}
      data-hidden={fieldVisible ? "" : undefined}
      inert={fieldVisible}
    >
      <Icon svg={GlyphMemoFind} size="x6" />
    </ActionButton>
  );

  /** 월 머리 + 묶음들 — 피드 · 검색 결과가 같은 모양 */
  const renderMonth = (m: FeedMonth, scope: Scope, openable: boolean) => {
    const isSearch = scope === "search";
    const monthLeaving = !isSearch && feedShown && m.groups.every((g) => g.rows.every((r) => folding.includes(r.id)));
    const quiet = !isSearch && searching;
    const land = (isSearch ? landedSearch : landedFeed) === m.key;
    const selectedOf = (g: FeedGroup) => {
      if (!panelMode || !opened) return null;
      if (opened.kind === "row") return g.rows.some((r) => r.id === opened.item.id) ? ({ kind: "row", id: opened.item.id } as const) : null;
      return opened.groupKey === g.key ? ({ kind: "head" } as const) : null;
    };
    return (
      <li key={m.key} className="memo-feed__month" data-month={m.key} data-flip={`month:${m.key}${isSearch ? ":s" : ""}`} data-entering={!isSearch && enter?.months.has(m.key) ? "" : undefined} data-leaving={monthLeaving ? "" : undefined}>
        {/* 월 머리 — 이 월 구간 안에서 붙는 머리 요소 자신(복제 없음) · 다음 달 머리가 올라오면 구간이 끝나며 밀려 올라간다 · 달이 2개 이상이면 누르면 달 목록 시트 */}
        <StickyHead className="memo-feed__month-head" testId={quiet ? undefined : "memo-feed-month-head"}>
          {(stuck) => (
            <>
            <MonthHeadTitle
              year={m.year}
              month={m.month}
              monthKey={m.key}
              openable={openable}
              stuck={stuck}
              sheetOpen={sheet.open && sheet.scope === scope && sheet.from === m.key}
              landed={land}
              quiet={quiet}
              onOpen={(btn) => openSheet(btn, scope)}
            />
            {/* 머리 줄이 스크롤로 사라진 동안 붙은 월 머리 오른쪽 끝의 돋보기 — 같은 단추 · 같은 testid(머리 줄 단추는 그동안 testid 를 내려놓는다) */}
            {stuck && !isSearch && !searching && searchEnabled ? stickyFind : null}
            </>
          )}
        </StickyHead>
        <div className="memo-feed__groups">
          {m.groups.map((g) => (
            <MemoFeedGroup
              key={g.key}
              group={g}
              mode={isSearch ? "search" : "feed"}
              terms={isSearch ? sTerms : undefined}
              quiet={quiet}
              expanded={!isSearch && expanded.has(g.key)}
              onExpandedChange={isSearch ? NOOP : (on) => setOpen(g.key, on)}
              selected={selectedOf(g)}
              enterRows={isSearch ? undefined : enter?.rows}
              enterGroup={isSearch ? undefined : enter?.groups.get(g.key)}
              moreAppear={isSearch ? false : enter?.more.has(g.key)}
              leavingIds={isSearch || monthLeaving ? EMPTY : leavingSet}
              leaving={!isSearch && !monthLeaving && feedShown && g.rows.every((r) => folding.includes(r.id))}
              marks={isSearch ? sMarks : quiet ? new Map() : marks}
              headTestId={isSearch ? sHeadMarks.get(g.key) : headMarks.get(g.key)}
              multidayTestId={!isSearch && g.key === multidayKey ? "memo-feed-group-multiday" : undefined}
              onOpenRow={(item) => openRow(item, g, isSearch)}
              onOpenBook={(grp) => openHead(grp, isSearch)}
            />
          ))}
        </div>
      </li>
    );
  };


  /** 위쪽 이어 받기 — 구간 맨 위 자리표시 · 실패 줄 · 감시 요소 (design-rules 0-10m ⑤) */
  const upBlock = (scope: Scope) => {
    const on = scope === "search" ? !!sRes.up : !!feedUp;
    if (!on) return null;
    const st = upState[scope];
    return (
      <>
        <div ref={scope === "search" ? searchUpSentinel : upSentinel} className="memo-feed__sentinel" aria-hidden="true" />
        {st === "loading" && (
          <div className="memo-feed memo-feed--more memo-feed--up" role="status" aria-label={t("common.memo-month.up-loading")} data-testid="memo-month-up-loading">
            <MemoFeedGroupSkeleton />
          </div>
        )}
        {st === "error" && (
          <div className="memo-feed__more-error memo-feed--up" data-testid="memo-month-up-error" role="alert">
            <PageBanner.Root variant="weak" tone="warning">
              <PageBanner.Content>
                <PageBanner.Body>
                  <PageBanner.Title>{t("common.memo-month.up-error")}</PageBanner.Title>
                </PageBanner.Body>
                <PageBanner.Button type="button" className="memo-feed__retry" onClick={() => void loadUp(scope)} data-testid="memo-month-up-retry">
                  {t("common.memo-month.up-retry")}
                </PageBanner.Button>
              </PageBanner.Content>
            </PageBanner.Root>
          </div>
        )}
      </>
    );
  };

  const feedOpenable = shown.length >= 2 || (shown.length >= 1 && !!next);
  let body: ReactNode;
  if (phase === "loading")
    body = (
      <div className="memo-feed memo-feed--sk" role="status" aria-label={t("screens.history.memos-loading.status")} data-testid="memo-feed-loading">
        <MemoFeedMonthSkeleton />
        <MemoFeedGroupSkeleton />
      </div>
    );
  else if (phase === "error")
    body = (
      <EmptyState testId="memo-feed-error" className="hist__feed-empty" art={<StateIllustration art="state--error" />} title={t("screens.history.memos-error.title")} description={t("screens.history.memos-error.description")}>
        <ActionButton variant="brandSolid" size="large" onClick={load} data-testid="retry">
          {t("screens.history.memos-error.retry")}
        </ActionButton>
      </EmptyState>
    );
  else if (filterEmpty)
    body = (
      <div className="memo-feed__filter-empty" data-testid="memo-feed-filter-empty" role="status">
        <Text as="p" textStyle="t5Medium" color="fg.neutral">
          {t(`screens.history.memos-filter-${kind}-empty.title`)}
        </Text>
        <Text as="p" textStyle="t4Regular" color="fg.neutralMuted">
          {t(`screens.history.memos-filter-${kind}-empty.description`)}
        </Text>
        <ActionButton variant="neutralOutline" size="medium" onClick={() => navigate("/books?view=reading")} data-testid="memo-feed-empty-cta">
          {t(`screens.history.memos-filter-${kind}-empty.cta`)}
        </ActionButton>
      </div>
    );
  else if (rawEmpty)
    body = (
      <EmptyState testId="memo-feed-empty" className="hist__feed-empty" art={<StateIllustration art="memo-list--empty" />} title={t("screens.history.memos-empty.title")} description={t("screens.history.memos-empty.description")}>
        <ActionButton variant="brandSolid" size="large" onClick={() => navigate("/books?view=reading")} data-testid="memo-feed-empty-cta">
          {t("screens.history.memos-empty.cta")}
        </ActionButton>
      </EmptyState>
    );
  else
    body = (
      <>
        {upBlock("feed")}
        <ul className="memo-feed" ref={listRef} aria-label={t(quoteEnabled && items.some((m) => m.kind === "quote") ? "screens.history.memos-with-quotes.list-aria" : "screens.history.memos.list-aria")} data-testid={searching ? undefined : "memo-feed-list"}>
          {shown.map((m) => renderMonth(m, "feed", feedOpenable))}
        </ul>
        {more === "loading" && (
          <div className="memo-feed memo-feed--more" role="status" aria-label={t("screens.history.memos-loading-more.loading-more")} data-testid={searching ? undefined : "memo-feed-loading-more"}>
            <MemoFeedRowSkeleton />
          </div>
        )}
        {more === "error" && (
          <div className="memo-feed__more-error" data-testid={searching ? undefined : "memo-feed-more-error"} role="alert">
            <PageBanner.Root variant="weak" tone="warning">
              <PageBanner.Content>
                <PageBanner.Body>
                  <PageBanner.Title>{t("screens.history.memos-more-error.more-error")}</PageBanner.Title>
                </PageBanner.Body>
                <PageBanner.Button type="button" className="memo-feed__retry" onClick={loadMore} data-testid={searching ? undefined : "memo-feed-retry-more"}>
                  {t("screens.history.memos-more-error.retry-more")}
                </PageBanner.Button>
              </PageBanner.Content>
            </PageBanner.Root>
          </div>
        )}
        {next && more === "idle" && <div ref={sentinel} className="memo-feed__sentinel" aria-hidden="true" />}
        {/* 끝까지 불러왔을 때만 출처 줄 — 이어 불러오는 중 · 실패에는 없다 */}
        {!next && <ListSourceNote />}
      </>
    );

  // ═════════ 메모 찾기 본문 ═════════
  const hasTerms = termsOf(search.query).length > 0;
  const dirty = termsOf(search.query).join(" ") !== sRes.forQuery.split(/\s+/).filter(Boolean).join(" ");
  const blurred = hasTerms && sRes.status === "ok" && (search.pending || dirty);
  const countSlot: CountSlot = !hasTerms ? (search.recent.length ? { kind: "recent-label" } : { kind: "none" }) : sRes.status === "ok" && sRes.items.length > 0 ? { kind: "count", count: sRes.total } : { kind: "none" };
  const sOpenable = sMonths.length >= 2 || (sMonths.length >= 1 && !!sRes.next);
  let searchBody: ReactNode = null;
  if (searching) {
    if (!hasTerms || (sRes.status === "idle" && !search.pending)) {
      searchBody = search.recent.length ? (
        <MemoSearchRecentList items={search.recent} onPick={pickRecent} onRemove={search.removeRecent} focusInput={focusInput} />
      ) : (
        <Text as="p" className="memo-search__hint" textStyle="t4Regular" color="fg.neutralMuted" data-testid="memo-search-recent-none">
          {t("screens.history.memo-search-recent-none.hint")}
        </Text>
      );
    } else if (sRes.status === "loading" || sRes.status === "idle")
      searchBody = (
        <div className="memo-feed memo-feed--sk" role="status" aria-label={t("screens.history.memo-search-loading.status")} data-testid="memo-search-loading">
          <MemoFeedMonthSkeleton />
          <MemoFeedGroupSkeleton />
        </div>
      );
    else if (sRes.status === "error")
      searchBody = (
        <div className="memo-search__center">
          <EmptyState testId="memo-search-error" art={<StateIllustration art="state--error" />} title={t("screens.history.memo-search-error.title")}>
            <ActionButton variant="brandSolid" size="large" className="memo-search__btn" onClick={() => search.run(search.query)} data-testid="memo-search-retry">
              {t("screens.history.memo-search-error.retry")}
            </ActionButton>
          </EmptyState>
        </div>
      );
    else if (sRes.items.length === 0)
      searchBody = (
        <div className="memo-search__center">
          <EmptyState testId="memo-search-empty" art={<StateIllustration art="search--no-result" />} title={t("screens.history.memo-search-empty.title")}>
            <ActionButton variant="brandSolid" size="large" className="memo-search__btn" onClick={clearQuery} data-testid="memo-search-empty-clear">
              {t("screens.history.memo-search-empty.clear")}
            </ActionButton>
          </EmptyState>
        </div>
      );
    else
      searchBody = (
        <div className="memo-search__results" data-blur={blurred ? "" : undefined}>
          {upBlock("search")}
          <ul className="memo-feed memo-feed--search" ref={searchListRef} aria-label={t("screens.history.memo-search-results.list-aria")} data-testid="memo-search-list">
            {sMonths.map((m) => renderMonth(m, "search", sOpenable))}
          </ul>
          {search.more === "loading" && (
            <div className="memo-feed memo-feed--more" role="status" aria-label={t("screens.history.memos-loading-more.loading-more")}>
              <MemoFeedRowSkeleton />
            </div>
          )}
          {search.more === "error" && (
            <div className="memo-feed__more-error" role="alert">
              <PageBanner.Root variant="weak" tone="warning">
                <PageBanner.Content>
                  <PageBanner.Body>
                    <PageBanner.Title>{t("screens.history.memos-more-error.more-error")}</PageBanner.Title>
                  </PageBanner.Body>
                  <PageBanner.Button type="button" className="memo-feed__retry" onClick={search.loadMore} data-testid="memo-feed-retry-more">
                    {t("screens.history.memos-more-error.retry-more")}
                  </PageBanner.Button>
                </PageBanner.Content>
              </PageBanner.Root>
            </div>
          )}
          {sRes.next && search.more === "idle" && <div ref={searchSentinel} className="memo-feed__sentinel" aria-hidden="true" />}
          {!sRes.next && <ListSourceNote />}
        </div>
      );
  }

  const panel = (() => {
    if (!twoCol) return null;
    if (phase === "loading")
      return (
        <aside className="hist__panel" aria-hidden="true" data-testid="panel-skeleton">
          <PanelIdleSkeleton />
        </aside>
      );
    if (opened)
      return (
        <aside ref={panelRef} className="hist__panel" aria-label={t("common.manage.title")} data-view={manageShown && manage.book ? "manage" : "list"}>
          <div
            className="hist__panel-list"
            data-away={manageShown && manage.book ? "" : undefined}
            data-out={panelOut && !manageShown ? "" : undefined}
            inert={manageShown && !!manage.book}
            style={manageShown && manage.book && keep ? { width: keep.w, height: keep.h } : undefined}
          >
            <MemoFlow
              key={opened.kind === "head" ? `${opened.item.book.id}:head:${opened.groupKey}` : opened.item.book.id}
              book={opened.item.book}
              variant="panel"
              start={{ stage: "list" }}
              startSort="position"
              focusMemoId={opened.kind === "row" ? opened.item.id : undefined}
              searchTerms={opened.terms}
              history={false}
              restore={flowRestore.current}
              onExit={closeOpened}
              onOpenManage={openManage}
              onChange={onChange}
              onCount={(n) => onListCount(opened.item.book.id, n)}
            />
          </div>
          {manageShown && manage.book && (
            <div className="hist__panel-manage" data-out={panelOut ? "" : undefined}>
              <ManagePanel ctl={manage} book={manage.book} onBackToMemoList={backToMemoList} />
            </div>
          )}
        </aside>
      );
    return (
      <aside className="hist__panel panel-idle" aria-label={t("common.manage.title")} data-testid="panel-idle">
        <PanelIdleBody iconSvg={MEMO_ICON.line} title={t("common.memo-feed.panel-idle-title")} description={t("common.memo-feed.panel-idle-description")} />
      </aside>
    );
  })();


  return (
    <AppShell current="history">
      <div className="hist-wrap" data-panel={twoCol ? "" : undefined}>
        <div className={`screen screen--bar hist hist--feed${single ? " hist--col" : ""}`} data-view="memos" data-searching={searching ? "" : undefined}>
          {head({ searching })}
          {searching && (
            <MemoSearchBar
              value={search.query}
              onChange={search.setQuery}
              onSubmit={submitSearch}
              onClear={clearQuery}
              onClose={() => closeSearch()}
              busy={search.pending && hasTerms && sRes.status === "ok"}
              slot={countSlot}
              inputRef={inputRef}
              leaving={searchPhase === "closing"}
            />
          )}
          <div className="hist__content" data-out={swapOut ? "" : undefined} data-hidden={searching ? "" : undefined}>
            {searchEnabled && !feedUp ? <MemoFindField onOpen={() => openSearch()} /> : phase === "loading" ? <MemoFindField slot="empty-slot" onOpen={() => undefined} /> : null}
            {quoteEnabled && searchEnabled && !feedUp && !searching && (
              <div className="memo-feed__chips" data-testid="memo-feed-chips">
                <RecordKindChipRow value={kind} onChange={setKind} />
                <span className="sr-only" role="status">
                  {t(`common.record-filter.status-${kind}`, { count: visible.length })}
                </span>
              </div>
            )}
            {body}
          </div>
          {searching && (
            <div className="memo-search" data-leaving={searchPhase === "closing" ? "" : undefined} aria-busy={blurred ? "true" : undefined} style={kbPad ? { paddingBottom: kbPad, ["--memo-pad-h" as string]: `${kbPad}px` } : undefined}>
              {searchBody}
            </div>
          )}
        </div>
        {panel}
      </div>
      {!panelMode && <ManageSheet ctl={manage} />}
      {searchOn && pad && <KeyboardStandIn height={searchPadHeight()} testId="memo-search-keyboard-pad" />}
      <MemoMonthSheet
        open={sheet.open}
        onClose={closeSheet}
        mode={sheet.scope === "search" ? "search" : "feed"}
        kind={sheet.scope === "feed" && quoteEnabled ? kind : "all"}
        status={sheet.status}
        rows={sheet.rows.map((r) => ({ ...r, loaded: (sheet.scope === "search" ? search.res.items : items).some((i) => monthKeyOf(i.writtenAt) === r.key) }))}
        currentKey={sheet.currentKey}
        loadingKey={loadingKey}
        slow={slow}
        jump={jump}
        jumpYM={{ year: Number((lastJump.current ?? "").slice(0, 4)), month: Number((lastJump.current ?? "").slice(5, 7)) }}
        onPick={pickMonth}
        onRetryList={() => loadMonths(sheet.scope)}
        onRetryJump={retryJump}
      />
      {/* 읽어 주는 영역 — 이동이 끝나면 「2025년 3월로 이동했어요」 (캡처의 기다릴 요소로는 쓰지 않는다) */}
      <div className="sr-only" role="status" aria-live="polite" data-testid="memo-month-jump-status">
        {jumpStatus}
      </div>
      {!panelMode &&
        opened &&
        createPortal(
          <MemoFlow
            key={`${opened.kind}:${opened.kind === "head" ? opened.groupKey : opened.item.id}`}
            book={opened.item.book}
            variant="feed"
            start={{ stage: "list" }}
            focusMemoId={opened.kind === "row" ? opened.item.id : undefined}
            searchTerms={opened.terms}
            restore={flowRestore.current}
            onExit={closeOpened}
            onOpenManage={openManage}
            onChange={onChange}
            onCount={(n) => onListCount(opened.item.book.id, n)}
          />,
          document.body,
        )}
    </AppShell>
  );
}
