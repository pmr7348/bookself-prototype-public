import { ActionButton, SegmentedControl, Skeleton, Text, useBreakpointValue } from "@seed-design/react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AppShell } from "../../app/AppShell";
import { DayGroup } from "../../components/custom/DayGroup/DayGroup";
import { ListSourceNote } from "../../components/custom/ListSourceNote/ListSourceNote";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { StatSummary } from "../../components/custom/StatSummary/StatSummary";
import { YearInsightCard, type InsightVariant } from "../../components/custom/YearInsightCard/YearInsightCard";
import { YearShelfAccordion, YearShelfAccordionSkeleton, type AccYear } from "../../components/custom/YearShelfAccordion/YearShelfAccordion";
import { api } from "../../lib/api";
import { quoteEnabled } from "../../lib/quote";
import { motionOff, tokenMs } from "../../lib/hooks";
import { PeakArt } from "../../lib/PeakArt";
import { formatNumber, numberAround, t } from "../../lib/content";
import { countsInShelfPrice, shelfPriceOf } from "../../lib/labels";
import { MEMO_ICON, NAV_ICON } from "../../lib/icons";
import { navigate } from "../../lib/router";
import { peekReturn, useKeptReturnToast } from "../../lib/photoReturn";
import type { Book } from "../../lib/types";
import { ManagePanel, ManageSheet } from "../_shared/BookManage";
import { PanelIdleBody, PanelSkeletonBody } from "../_shared/PanelSlots";
import { HistoryHead } from "./HistoryHead";
import { cssPx, scrollByApp, startNavHidden } from "../../lib/navScroll";
import { MemoFeedView } from "./MemoFeed";
import { useBookManage, type ManageEvent } from "../_shared/useBookManage";
import "./history.css";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";

/** 펼친 해에 먼저 보이는 날짜 묶음 수 (그 뒤는 「모두 보기」) */
const DAY_LIMIT = 3;

type View = "records" | "memos";

type Load = { status: "loading" } | { status: "error" } | { status: "ok" };
const EMPTY_ART = "/assets/2d-claude/book-list--empty.svg";

type Day = { date: string; books: Book[] };
type Year = { year: number; count: number; price: number; days: Day[] };

/** 등록한 책을 연도 → 날짜로 묶는다 (최신순). 요약 · 막대 · 연도 행이 모두 같은 합계를 쓴다 */
function groupByYear(books: Book[]): Year[] {
  const years = new Map<number, Year>();
  const dated = books.filter((b) => b.registeredAt).sort((a, b) => (b.registeredAt! > a.registeredAt! ? 1 : -1));
  for (const b of dated) {
    const year = Number(b.registeredAt!.slice(0, 4));
    const y = years.get(year) ?? { year, count: 0, price: 0, days: [] };
    y.count += 1;
    y.price += shelfPriceOf([b]);
    const d = y.days.find((x) => x.date === b.registeredAt);
    if (d) d.books.push(b);
    else y.days.push({ date: b.registeredAt!, books: [b] });
    years.set(year, y);
  }
  return [...years.values()].sort((a, b) => b.year - a.year);
}

export default function HistoryScreen() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  // 보기 전환 — 기본은 늘 「등록 기록」(처음 열 보기는 응답이 정한다 · 모의 시나리오만) · 바꾸면 옛 내용이 나간 뒤 새 내용이 올라온다 (design-rules 1-16 A)
  // 「자세히」에서 뒤로 돌아왔고 메모 모아 보기의 패널을 열어 두었었다면 처음부터 「메모」 보기로 연다 (design-rules 0-15a)
  const toMemos = useRef(peekReturn()?.history !== undefined).current;
  // 복원하지 않는 입구에서 돌아왔고 보관할 글이 있으면 「쓰던 글 보관」 토스트를 한 번 (design-rules 0-15a)
  useKeptReturnToast("memo");
  const [view, setView] = useState<View>(toMemos ? "memos" : "records");
  const [shown, setShown] = useState<View>(toMemos ? "memos" : "records");
  const [swapOut, setSwapOut] = useState(false);
  const viewApplied = useRef(toMemos);
  const [books, setBooks] = useState<Book[]>([]);
  const [openYears, setOpenYears] = useState<number[]>([]);
  const [closing, setClosing] = useState<number[]>([]);
  const [day, setDay] = useState<string | null>(null);
  const [pickId, setPickId] = useState<string | null>(null);
  const [scaleK, setScaleK] = useState(1);
  // 날짜 묶음 모두 보기: 모두 보기로 연 해 · 모두 보기 버튼이 사라지는 중인 해 · 접는 중인 해 (화면에 머무는 동안만 · 해마다 독립)
  const [expandedAll, setExpandedAll] = useState<number[]>([]);
  const [leaving, setLeaving] = useState<number[]>([]);
  const [trimming, setTrimming] = useState<number[]>([]);
  const pendingFocus = useRef<{ year: number; to: "first-new" | "more" } | null>(null);
  const panelMode = useBreakpointValue({ base: false, md: true }) ?? false;
  const panelRef = useRef(panelMode);
  panelRef.current = panelMode;

  // 시작 자리(scrolled) — 응답이 알려 준다. 접힌 이전 해 연도 줄이 고정 상단 바 아래에 온전히 보이는 자리까지 내리고 하단 바는 숨긴 채 연다 (design-rules 0-13g)
  const startAt = useRef<"year-row" | null>(null);
  const fetchHistory = useCallback(() => {
    setLoad({ status: "loading" });
    api
      .history()
      .then((data) => {
        if (!viewApplied.current) {
          viewApplied.current = true;
          if (data.view === "memos") {
            setView("memos");
            setShown("memos");
            viewRef.current = "memos";
          }
        }
        startAt.current = data.scroll ?? null;
        const flat = data.years.flatMap((y) => y.dates.flatMap((d) => d.books));
        setBooks(flat);
        const first = data.years[0];
        setOpenYears(first ? [first.year] : []);
        setExpandedAll([]);
        // 768~ 는 목록 + 오른쪽 패널이라 첫 날짜를 고른 채로 시작한다 (패널은 늘 목록 선택과 짝)
        setDay(data.selectedDate ?? (panelRef.current ? (first?.dates[0]?.date ?? null) : null));
        setPickId(null);
        setLoad({ status: "ok" });
      })
      .catch(() => setLoad({ status: "error" }));
  }, []);
  useEffect(fetchHistory, [fetchHistory]);

  useEffect(() => {
    if (load.status !== "ok" || startAt.current !== "year-row") return;
    // 연도 선반 · 요약이 자리를 잡은 뒤(연속 세 프레임 같은 자리)에 맞춘다
    let raf = 0;
    let last = -1;
    let same = 0;
    let frames = 0;
    const tick = () => {
      const main = document.querySelector<HTMLElement>(".shell__main");
      const row = [...document.querySelectorAll<HTMLElement>('[data-testid="year-row"]')].find((r) => r.querySelector('[data-testid="year-shelf-toggle"][aria-expanded="false"]'));
      if (main && row) {
        const at = Math.round(row.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop);
        same = at === last ? same + 1 : 0;
        last = at;
        if (same >= 3) {
          startAt.current = null;
          const to = at - cssPx("var(--op-history-bar-h)") - cssPx("var(--seed-dimension-x4)");
          scrollByApp(main, () => {
            main.scrollTop = Math.max(0, to);
          });
          startNavHidden(true);
          return;
        }
      }
      if (++frames < 120) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [load.status, books]);

  const onEvent = useCallback((e: ManageEvent) => {
    if (e.type === "patched") setBooks((l) => l.map((b) => (b.id === e.book.id ? e.book : b)));
    if (e.type === "removed") setBooks((l) => l.filter((b) => b.id !== e.id));
    if (e.type === "restored") setBooks((l) => (l.some((b) => b.id === e.book.id) ? l.map((b) => (b.id === e.book.id ? e.book : b)) : [e.book, ...l]));
  }, []);
  const manage = useBookManage({ onEvent, immediate: panelMode });
  // 창을 줄여 패널이 없어지면 패널에서 고르던 책이 시트로 저절로 열리지 않게 비운다 — 패널은 누른 즉시 저장해 잃는 값이 없다 (Q-23)
  useEffect(() => {
    if (!panelMode && manage.book) manage.reset();
  }, [panelMode]);

  const years = useMemo(() => groupByYear(books), [books]);
  // 책장 — 해마다 그해 책을 등록일이 오래된 것부터(왼쪽부터 꽂힌다)
  const shelfYears: AccYear[] = years.map((y) => ({
    year: y.year,
    count: y.count,
    price: y.price,
    hasOwn: y.days.some((d) => d.books.some(countsInShelfPrice)),
    books: y.days
      .slice()
      .reverse()
      .flatMap((d) => d.books)
      .map((b) => ({ id: b.id, coverColor: b.coverColor })),
  }));
  const total = books.length;
  // 금액은 내 책(실물)만 더한다 — 살 책 · 빌린 책 · 없지만 읽음은 뺀다. 권수는 등록한 모든 책 (PQ-11 · 「소장 책 정가 합계」)
  const price = shelfPriceOf(books);
  // 책은 있으나 내 책이 한 권도 없으면 합계 금액 숫자를 비운다(0권 상태의 0원은 그대로 · design-rules 1-4 · rv-119)
  const hasOwnBook = books.some(countsInShelfPrice);
  const firstDate = years.length ? years[years.length - 1].days[years[years.length - 1].days.length - 1].date : null;

  const dayBooks = years.flatMap((y) => y.days).find((d) => d.date === day)?.books;
  // 패널 = 고른 책, 없으면 고른 날짜의 첫 책(그 책 행에도 선택 면이 켜진다). 날짜도 없으면 패널은 비어 있다
  const panelBook = panelMode && shown === "records" ? (dayBooks?.find((b) => b.id === pickId) ?? dayBooks?.[0] ?? null) : null;
  const panelId = panelBook?.id;
  useEffect(() => {
    if (panelBook && manage.book?.id !== panelBook.id) manage.open(panelBook);
  }, [panelId]);

  // 고른 날짜가 앞 3묶음 밖이면 그 해는 모두 보이게 두고, 그 상태를 기억한다 (앞 3개 안의 날짜로 옮겨도 목록이 갑자기 줄지 않게)
  const selYear = years.find((y) => y.days.findIndex((d) => d.date === day) >= DAY_LIMIT);
  useEffect(() => {
    if (selYear) setExpandedAll((l) => (l.includes(selYear.year) ? l : [...l, selYear.year]));
  }, [selYear?.year, day]);
  // 눌린 버튼이 사라지거나 바뀐 뒤 포커스를 옮긴다
  useLayoutEffect(() => {
    const p = pendingFocus.current;
    if (!p) return;
    const list = document.getElementById(`year-days-${p.year}`);
    const target = p.to === "more" ? list?.querySelector<HTMLElement>('[data-testid="year-days-more"]') : (list?.children[DAY_LIMIT]?.querySelector<HTMLElement>("button") ?? null);
    if (target) {
      target.focus({ preventScroll: true });
      pendingFocus.current = null;
    }
  });
  const showAllDays = (year: number) => {
    pendingFocus.current = { year, to: "first-new" };
    setExpandedAll((l) => [...l, year]);
    setLeaving((l) => [...l, year]);
    window.setTimeout(() => setLeaving((l) => l.filter((x) => x !== year)), tokenMs("--seed-duration-d3", 150) + 30);
  };
  const trimDays = (year: number) => {
    setTrimming((l) => [...l, year]);
    window.setTimeout(() => {
      pendingFocus.current = { year, to: "more" };
      setExpandedAll((l) => l.filter((x) => x !== year));
      setTrimming((l) => l.filter((x) => x !== year));
    }, tokenMs("--seed-duration-d4", 200) + 30);
  };

  const toggleYear = (y: number) => {
    if (closing.includes(y)) setClosing((c) => c.filter((x) => x !== y));
    else if (openYears.includes(y)) {
      setClosing((c) => [...c, y]);
      // 접었다 다시 펼치면 날짜는 늘 앞 3묶음부터 (모두 보기 상태는 기억하지 않는다)
      setExpandedAll((l) => l.filter((x) => x !== y));
    }
    else setOpenYears((l) => [...l, y]);
  };
  const finishClose = (y: number) => {
    setOpenYears((l) => l.filter((x) => x !== y));
    setExpandedAll((l) => l.filter((x) => x !== y));
    setClosing((c) => c.filter((x) => x !== y));
    if (day?.startsWith(String(y))) {
      setDay(null);
      setPickId(null);
    }
  };
  const toggleDay = (date: string) => {
    setDay(day === date ? null : date);
    setPickId(null);
  };
  // 패널 idle 안내의 다음 행동 — 가장 최근 연도를 펼치고 그 첫 날짜를 고른다
  const showLatest = () => {
    const y = years[0];
    if (!y) return;
    setClosing((c) => c.filter((x) => x !== y.year));
    setOpenYears((l) => (l.includes(y.year) ? l : [...l, y.year]));
    setDay(y.days[0]?.date ?? null);
    setPickId(null);
  };
  const openBook = (b: Book) => (panelMode ? setPickId(b.id) : manage.open(b));

  // rv-202 — 기록 / 메모는 서로 다른 갈래라 바뀔 때 스위치가 새로 그려진다. 스위치(안의 입력)에 포커스가 있었으면 새 스위치의 선택 칸으로 돌려준다
  const refocus = useRef(false);
  useLayoutEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    document.querySelector<HTMLInputElement>(".hist__toggle input:checked")?.focus({ preventScroll: true });
  }, [shown]);
  // 빠른 연속 전환(rv-202 3/3) — 예약은 하나만 두고 마지막 값만 반영한다 · 화면을 떠나면 지운다 · 포커스는 교체 시점에 실제로 바뀌는 순간에 정한다
  const viewRef = useRef<View>(toMemos ? "memos" : "records");
  const shownRef = useRef<View>("records");
  shownRef.current = shown;
  const swapTimer = useRef<number | null>(null);
  const clearSwap = () => {
    if (swapTimer.current !== null) window.clearTimeout(swapTimer.current);
    swapTimer.current = null;
  };
  useEffect(() => clearSwap, []);
  const commitShown = () => {
    swapTimer.current = null;
    const target = viewRef.current;
    if (target !== shownRef.current) {
      refocus.current = !!document.activeElement?.closest(".hist__toggle");
      setShown(target);
    }
    setSwapOut(false);
  };
  const changeView = (next: View) => {
    if (next === viewRef.current) return;
    viewRef.current = next;
    setView(next);
    clearSwap();
    if (motionOff()) {
      commitShown();
      return;
    }
    // 아직 바뀌기 전에 보이는 보기로 되돌아오면 교체 없이 그대로 둔다
    if (next === shownRef.current) {
      setSwapOut(false);
      return;
    }
    setSwapOut(true);
    swapTimer.current = window.setTimeout(commitShown, tokenMs("--seed-duration-d4", 200) + 20);
  };
  const toggle = (
    <SegmentedControl.Root className="hist__toggle" aria-label={t("common.history-view.group-aria")} value={view} onValueChange={(v) => changeView(v as View)} data-testid="history-view-toggle">
      <SegmentedControl.Indicator />
      {(["records", "memos"] as const).map((id) => (
        <SegmentedControl.Item key={id} value={id} data-testid={`history-view-${id}`}>
          <span className="hist__toggle-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: id === "records" ? NAV_ICON.history.line : MEMO_ICON.line }} />
          <span className="hist__toggle-lbl">{t(id === "memos" && quoteEnabled ? "common.history-view.quotes-memos" : `common.history-view.${id}`)}</span>
          <SegmentedControl.ItemHiddenInput />
        </SegmentedControl.Item>
      ))}
    </SegmentedControl.Root>
  );
  // 「메모」 보기 — 머리 줄(제목 + 스위치)은 그대로 있고 아래 내용만 바뀐다
  if (shown === "memos") return <MemoFeedView head={(ctx) => <HistoryHead toggle={toggle} searching={ctx.searching} />} swapOut={swapOut} />;
  // 불러오는 중 · 등록한 책이 0권(empty)에는 스위치가 없다 — 제목만 · 머리 줄 높이는 같다 (1-16 A)
  const title = <HistoryHead toggle={load.status === "loading" || (load.status === "ok" && books.length === 0) ? undefined : toggle} />;

  if (load.status === "loading")
    return (
      <AppShell current="history">
       <div className="hist-wrap" data-panel={panelMode ? "" : undefined}>
        <div className="screen screen--bar hist" aria-busy="true">
          {title}
          <span className="sr-only" role="status">
            {t("screens.history.loading.status")}
          </span>
          <div className="hist__sk-summary">
            <Skeleton width="50%" height="lineHeight.t3" radius="8" />
            <Skeleton width="40%" height="lineHeight.t13" radius="8" />
            <Skeleton width="40%" height="lineHeight.t3" radius="8" />
            <Skeleton width="60%" height="lineHeight.t7" radius="8" />
          </div>
          <div className="hist__years">
            <div className="hist__sec-row">
              <Skeleton width="calc(var(--seed-dimension-x16) * 2)" height="lineHeight.t6" radius="8" />
            </div>
            <Skeleton className="hist__sk-card" width="100%" height="var(--seed-dimension-x14)" radius="8" />
            <YearShelfAccordionSkeleton
              afterFirst={
                <div className="hist__sk-days">
                {Array.from({ length: 2 }, (_, i) => (
                  <div key={i} className="hist__sk-day">
                    <Skeleton width="var(--seed-dimension-x10)" height="lineHeight.t6" radius="8" />
                    <Skeleton width="var(--seed-dimension-x14)" height="calc(var(--seed-dimension-x10) * 1.45)" radius="8" />
                    <span className="hist__sk-day-txt">
                      <Skeleton width="70%" height="lineHeight.t5" radius="8" />
                      <Skeleton width="40%" height="lineHeight.t3" radius="8" />
                    </span>
                  </div>
                ))}
                </div>
              }
            />
          </div>
        </div>
        {panelMode && (
          <aside className="hist__panel" aria-hidden="true" data-testid="panel-skeleton">
            <PanelSkeletonBody />
          </aside>
        )}
       </div>
      </AppShell>
    );

  if (load.status === "error")
    return (
      <AppShell current="history">
        <div className="screen screen--bar hist hist--col">
          {title}
          <EmptyState testId="error-state" art={<StateIllustration art="state--error" />} title={t("screens.history.error.title")} description={t("screens.history.error.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={fetchHistory} data-testid="retry">
              {t("screens.history.error.retry")}
            </ActionButton>
          </EmptyState>
        </div>
      </AppShell>
    );

  // 해석 카드: 가장 최근 해 vs 바로 앞 해 (한 해뿐이면 single)
  let insight: { variant: InsightVariant; text: string } | null = null;
  if (years.length === 1) insight = { variant: "single", text: t("screens.history.default.year-insight-single", { year: years[0].year, count: years[0].count }) };
  else if (years.length > 1) {
    const [cur, prev] = years;
    const prevName = prev.year === cur.year - 1 ? t("screens.history.default.year-insight-prev-last") : t("screens.history.default.year-insight-prev-year", { year: prev.year });
    const diff = cur.count - prev.count;
    const variant: InsightVariant = diff > 0 ? "up" : diff < 0 ? "down" : "same";
    insight = { variant, text: t(`screens.history.default.year-insight-${variant}`, { prev: prevName, diff: formatNumber(Math.abs(diff)), count: cur.count }) };
  }

  const priceUnit = numberAround("screens.history.default.summary-price", "price").post;
  const summary = (
    <StatSummary
      testId="history-summary"
      size="t13"
      countUp
      label={t("screens.history.default.summary-total-label")}
      labelAside={firstDate ? t("screens.history.default.summary-period-label", { year: firstDate.slice(0, 4), month: firstDate.slice(5, 7) }) : undefined}
      value={total}
      unit={t("screens.history.default.summary-total-unit")}
      secondary={{ label: t("screens.history.default.summary-price-label"), value: total === 0 || hasOwnBook ? price : null, unit: priceUnit }}
      art={total > 0 ? <PeakArt art="summary" className="stat-summary__art" /> : undefined}
    />
  );

  if (total === 0)
    return (
      <AppShell current="history">
        <div className="screen screen--bar hist hist--col">
          {title}
          {summary}
          <EmptyState testId="empty-state" illustration={EMPTY_ART} title={t("screens.history.empty.title")} description={t("screens.history.empty.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={() => navigate("/register")} data-testid="go-register">
              {t("screens.history.empty.go-register")}
            </ActionButton>
          </EmptyState>
        </div>
      </AppShell>
    );

  return (
    <AppShell current="history">
      <div className="hist-wrap" data-panel={panelMode ? "" : undefined}>
        <div className="screen screen--bar hist">
          {title}
          <div className="hist__content" data-out={swapOut ? "" : undefined}>
          {summary}
          <section className="hist__years" aria-labelledby="hist-years-title">
            <div className="hist__sec-row">
              <Text as="h2" id="hist-years-title" className="hist__sec" textStyle="t6Bold" color="fg.neutral">
                {t("screens.history.default.year-section-title")}
              </Text>
              {scaleK > 1 && (
                <Text as="span" className="hist__scale" textStyle="t3Regular" color="fg.neutralMuted" data-testid="year-shelf-scale">
                  {t("screens.history.default.year-shelf-scale", { k: scaleK })}
                </Text>
              )}
            </div>
            {insight && <YearInsightCard variant={insight.variant} text={insight.text} />}
            <YearShelfAccordion
              years={shelfYears}
              recentYear={years[0].year}
              isOpen={(y) => openYears.includes(y) && !closing.includes(y)}
              onToggle={toggleYear}
              onScale={setScaleK}
              renderPanel={(year, panelId) => {
                const y = years.find((x) => x.year === year)!;
                const isClosing = closing.includes(year);
                const long = y.days.length > DAY_LIMIT;
                const forced = y.days.findIndex((d) => d.date === day) >= DAY_LIMIT;
                const all = !long || expandedAll.includes(year) || forced;
                const shown = all ? y.days : y.days.slice(0, DAY_LIMIT);
                const trim = trimming.includes(year);
                return (
                  <ul id={panelId} className="day-list" data-closing={isClosing ? "" : undefined} data-trim={trim ? "" : undefined} onAnimationEnd={(e) => isClosing && e.target === e.currentTarget && finishClose(year)}>
                    {shown.map((d, i) => (
                      <DayGroup key={d.date} date={d.date} books={d.books} index={i < DAY_LIMIT ? i : Math.min(i - DAY_LIMIT, 8)} selected={day === d.date} pickedId={panelBook?.id ?? null} onToggle={() => toggleDay(d.date)} onOpenBook={openBook} />
                    ))}
                    {long && (!all || leaving.includes(year)) && (
                      <li className="day-more" data-leaving={all ? "" : undefined} aria-hidden={all ? "true" : undefined}>
                        <ActionButton variant="neutralWeak" size="large" className="day-more__btn" tabIndex={all ? -1 : undefined} onClick={() => showAllDays(year)} data-testid="year-days-more">
                          {t("screens.history.default.year-days-more", { year, count: y.count })}
                        </ActionButton>
                      </li>
                    )}
                    {long && all && !forced && (
                      <li className="day-more day-more--less">
                        <ActionButton variant="ghost" size="large" className="day-more__btn" onClick={() => trimDays(year)} data-testid="year-days-less">
                          {t("screens.history.default.year-days-less")}
                        </ActionButton>
                      </li>
                    )}
                  </ul>
                );
              }}
            />
          </section>
          {/* 목록(연도 선반 · 날짜 목록 전체) 맨 아래 출처 글자 줄 — 스크롤 끝에 붙는다 */}
          <ListSourceNote />
          </div>
        </div>
        {panelMode && panelBook && manage.book && (
          <aside className="hist__panel" aria-label={t("common.manage.title")}>
            <ManagePanel ctl={manage} book={panelBook} />
          </aside>
        )}
        {panelMode && !panelBook && (
          <aside className="hist__panel panel-idle" aria-label={t("common.manage.title")} data-testid="panel-idle">
            <PanelIdleBody
              icon="history"
              title={t("screens.history.default.panel-idle-title")}
              description={t("screens.history.default.panel-idle-description")}
              cta={{ label: t("screens.history.default.panel-idle-cta"), onClick: showLatest, testId: "panel-idle-cta" }}
            />
          </aside>
        )}
      </div>
      {!panelMode && <ManageSheet ctl={manage} />}
    </AppShell>
  );
}
