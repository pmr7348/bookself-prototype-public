import { ActionButton, Icon, PageBanner, ProgressCircle, Skeleton, Tabs, TextField } from "@seed-design/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppShell } from "../../app/AppShell";
import { scrollByApp, showNav } from "../../lib/navScroll";
import { BookCard } from "../../components/custom/BookCard/BookCard";
import { EmptyState } from "../../components/custom/EmptyState/EmptyState";
import { ListSourceNote } from "../../components/custom/ListSourceNote/ListSourceNote";
import { LoadingDots } from "../../components/custom/LoadingDots/LoadingDots";
import { MainTopBar } from "../../components/custom/MainTopBar/MainTopBar";
import { StickyHead } from "../../components/custom/StickyHead/StickyHead";
import { FirstSuccessStage } from "../../components/custom/FirstSuccessStage/FirstSuccessStage";
import { api } from "../../lib/api";
import { motionOff, tokenMs, useFlip } from "../../lib/hooks";
import { readSearchMemory, writeSearchMemory, type ExternalState, type ResultTab } from "../../lib/searchMemory";
import { t } from "../../lib/content";
import { GlyphScanFrame, GlyphSearch } from "../../lib/glyphs";
import { currentOneLiner, ownershipLabel } from "../../lib/labels";
import { navigate, useRoute } from "../../lib/router";
import { askHistory, recordFirstStep, stopFirstSteps } from "../../lib/firstStep";
import type { Book, Ownership, SearchResponse } from "../../lib/types";
import { ManageSheet } from "../_shared/BookManage";
import { useBookManage, type ManageEvent } from "../_shared/useBookManage";
import { SearchStartGuide } from "./SearchStartGuide";
import "./search.css";
import { StateIllustration } from "../../components/custom/StateIllustration/StateIllustration";

type Phase = "idle" | "loading" | "results" | "error";

const badgeOf = (b: Book) => (b.status === "read_not_owned" ? t("screens.search.results.ownership-badge-readNotOwned") : ownershipLabel(b.ownership as Ownership));

export default function SearchScreen() {
  // 돌아왔으면 마지막 검색어 · 결과 · 탭 · 스크롤을 그대로 연다(로딩 자리표시 없이) — 뒤에서 조용히 갱신한다 (ft-18)
  const mem = useRef(readSearchMemory()).current;
  const route = useRoute();
  // 결과를 되살려 시작 안내가 안 뜨는 때에도 이력은 알아 둔다 (첫 등록 측정 · 다음 안내)
  useEffect(() => void askHistory().catch(() => undefined), []);
  const [query, setQuery] = useState(mem?.query ?? "");
  const [phase, setPhase] = useState<Phase>(mem ? "results" : "idle");
  const [data, setData] = useState<SearchResponse>(mem?.data ?? { registered: [], unregistered: [] });
  const dataRef = useRef(data);
  dataRef.current = data;
  const [stage, setStage] = useState<Ownership | null>(null);
  const seq = useRef(0);
  // 외부(카카오 · 예스24) 조회 상태 — 서재 결과는 이것을 기다리지 않는다. loading = 권수 자리 로딩 점 + 탭 안 스켈레톤 · failed = 권수 「–」 + 탭 바깥 안내 줄
  const [ext, setExt] = useState<ExternalState>(mem?.ext ?? "ok");
  // 외부 한 곳만 실패해 일부 결과만 온 경우(서버의 부분 실패 플래그) · 안내 줄의 다시 시도 진행 중
  const [extPartial, setExtPartial] = useState(false);
  const [retrying, setRetrying] = useState(false);
  // 검색어를 바꿨고 새 서재 결과가 아직 안 온 동안 — 이전 결과 카드는 흐려지고 눌리지 않는다(옛 책을 열지 않게)
  const [pending, setPending] = useState(false);
  // 사용자가 고른 결과 탭(같은 검색어 안에서 유지) · 탭별 스크롤 위치 · 마지막으로 결과를 받은 검색어
  const [tab, setTab] = useState<ResultTab | null>(mem?.tab ?? null);
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const scrolls = useRef<Record<ResultTab, number>>(mem?.scrolls ?? { owned: 0, "not-owned": 0 });
  const doneQ = useRef<string | null>(mem?.query ?? null);
  const mainRef = useRef<HTMLElement>(null);
  // 첫 책 스캔 안내의 「제목으로 찾아 등록」으로 들어왔다 — 입력 칸에 커서(?focus=1 · 한 번만 읽고 주소에서 지운다)
  const wantFocus = useRef(route.search.get("focus") === "1").current;
  useLayoutEffect(() => {
    if (!wantFocus) return;
    mainRef.current?.querySelector<HTMLInputElement>('[data-testid="search-input"]')?.focus({ preventScroll: true });
    const q = new URLSearchParams(location.search);
    q.delete("focus");
    const rest = q.toString();
    history.replaceState(history.state, "", `${location.pathname}${rest ? `?${rest}` : ""}${location.hash}`);
  }, [wantFocus]);
  // 검색을 시작하면 시작 안내가 d4 로 페이드아웃한 뒤 사라진다 (design-rules 검색 시작 모션)
  const [leaving, setLeaving] = useState(false);
  const wasIdle = useRef(!mem);
  // 방금 등록한 카드 — 「서재에 있는 책」 탭에서 배지가 팝하고 면으로 잠깐 강조된다 (ft-14) · 「서재에 없는 책」 탭에서 접히며 나가는 카드
  const [fresh, setFresh] = useState<string | null>(null);
  const [ghost, setGhost] = useState<{ book: Book; index: number } | null>(null);

  /**
   * 서재 직접 검색(내 서재 제목 · 저자 · ISBN)과 외부 검색을 따로 부른다 — 서재 결과가 먼저 오면 먼저 보이고,
   * 외부 결과는 ISBN13 으로 서재 결과와 합쳐 같은 책은 서재 쪽으로만 보인다.
   * silent: 기억해 둔 결과를 먼저 그린 뒤 조용히 갱신(실패해도 화면 그대로) · externalOnly: 안내 줄의 다시 시도(외부만 다시)
   */
  const load = useCallback((q: string, opts: { silent?: boolean; externalOnly?: boolean } = {}) => {
    const id = ++seq.current;
    const ctx: { lib: Book[] | null; ext: Book[] | null } = { lib: opts.externalOnly ? dataRef.current.registered : null, ext: null };
    const flush = () => {
      if (!ctx.lib) return;
      const mine = new Set(ctx.lib.map((b) => b.id));
      setData({ registered: ctx.lib, unregistered: ctx.ext ? ctx.ext.filter((b) => !mine.has(b.id)) : [] });
    };
    if (!opts.silent && !opts.externalOnly) setExt("loading");
    if (opts.externalOnly) setExt("loading");

    if (!opts.externalOnly)
      api
        .searchLibrary(q)
        .then((books) => {
          if (id !== seq.current) return;
          if (doneQ.current !== q) {
            // 기본 탭은 새 검색어의 서재 결과가 처음 도착할 때 한 번만 정한다
            setTab(books.length > 0 ? "owned" : "not-owned");
            scrolls.current = { owned: 0, "not-owned": 0 };
          }
          doneQ.current = q;
          ctx.lib = books;
          flush();
          setPending(false);
          setPhase("results");
          void api.saveSearch(q);
        })
        .catch(() => {
          if (id !== seq.current || opts.silent) return;
          doneQ.current = null;
          setPending(false);
          setPhase("error");
        });

    api
      .searchExternal(q)
      .then((res) => {
        if (id !== seq.current) return;
        ctx.ext = res.books;
        setExt("ok");
        setExtPartial(res.partial);
        setRetrying(false);
        flush();
      })
      .catch(() => {
        if (id !== seq.current) return;
        // 기억해 둔 결과를 조용히 갱신하다 실패하면 그 화면 그대로 둔다
        if (opts.silent) return;
        setExt("failed");
        setExtPartial(false);
        setRetrying(false);
      });
  }, []);

  const run = useCallback(
    (q: string) => {
      // 같은 검색어를 이미 받았으면 다시 부르지 않는다 (탭 · 스크롤 유지)
      if (q.trim() && q.trim() === doneQ.current) {
        setPending(false);
        return;
      }
      if (!q.trim()) {
        seq.current += 1;
        setPending(false);
        doneQ.current = null;
        setTab(null);
        setPhase("idle");
        setData({ registered: [], unregistered: [] });
        setExt("ok");
        setExtPartial(false);
        setRetrying(false);
        void api.saveSearch("");
        return;
      }
      setPhase((p) => (p === "results" ? p : "loading"));
      load(q.trim());
    },
    [load],
  );

  const retryExternal = () => {
    if (retrying || !doneQ.current) return;
    setRetrying(true);
    load(doneQ.current, { externalOnly: true });
  };

  // 마지막으로 찾던 검색어를 되살린다 — 기억해 둔 결과가 있으면 그것을 먼저 그리고 조용히 갱신한다
  useEffect(() => {
    if (mem) {
      load(mem.query.trim(), { silent: true });
      return;
    }
    api
      .lastSearch()
      .then(({ query: q }) => {
        setQuery(q);
        run(q);
      })
      .catch(() => setPhase("error"));
  }, [run, load, mem]);

  // 화면을 떠나도 남도록 결과 · 탭을 기억한다 (검색어를 지우면 비운다)
  useEffect(() => {
    if (phase === "results" && doneQ.current) writeSearchMemory({ query: doneQ.current, data, tab, scrolls: scrolls.current, ext: ext === "loading" ? "ok" : ext });
    if (phase === "idle") writeSearchMemory(null);
  }, [phase, data, tab, ext]);
  // 탭별 스크롤 위치를 계속 적어 둔다
  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let lastTop = main.scrollTop;
    const on = () => {
      if (tabRef.current) scrolls.current[tabRef.current] = main.scrollTop;
      // 키보드가 열린 채 결과를 끌면 입력 칸 포커스를 놓아 키보드를 내린다(검색어 · 결과 탭 · 결과는 그대로) — 그때부터 하단 바 판정이 정상으로 돈다 (design-rules 0-13e · F5i 10b)
      const a = document.activeElement;
      if (Math.abs(main.scrollTop - lastTop) > 8 && a instanceof HTMLInputElement && a.dataset.testid === "search-input") a.blur();
      lastTop = main.scrollTop;
    };
    main.addEventListener("scroll", on, { passive: true });
    return () => main.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (phase === "idle") {
      wasIdle.current = true;
      setLeaving(false);
    } else if (wasIdle.current) {
      wasIdle.current = false;
      setLeaving(true);
    }
  }, [phase]);

  const timer = useRef(0);
  const onInput = (q: string) => {
    setQuery(q);
    setPending(q.trim() !== "" && q.trim() !== doneQ.current);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => run(q), 250);
  };

  const onEvent = useCallback((e: ManageEvent) => {
    if (e.type === "registered") {
      const cur = dataRef.current;
      const idx = cur.unregistered.findIndex((b) => b.id === e.book.id);
      const remaining = cur.unregistered.length - (idx >= 0 ? 1 : 0);
      const d4 = motionOff() ? 0 : tokenMs("--seed-duration-d4", 200);
      if (idx >= 0) {
        // 카드가 「서재에 없는 책」 탭에서 나간다(투명도 · d4 exit) — 뒤 카드는 그다음 올라온다
        setGhost({ book: cur.unregistered[idx], index: idx });
        window.setTimeout(() => setGhost(null), d4);
      }
      setData({ registered: [e.book, ...cur.registered.filter((b) => b.id !== e.book.id)], unregistered: cur.unregistered.filter((b) => b.id !== e.book.id) });
      setFresh(e.book.id);
      // 현재 탭이 0권이 되면 「서재에 있는 책」 탭으로 넘어가 방금 카드를 보인다 — 빈 안내로 끝나지 않는다
      if (remaining === 0 && tabRef.current === "not-owned") window.setTimeout(() => setTab("owned"), d4);
      if (e.first) {
        setStage(e.book.ownership);
        // 측정: 첫 등록 성공 연출이 뜸(제목 찾기로 들어온 길) — 기록한 뒤 이 세션의 기록을 멈춘다
        recordFirstStep("first_register_done", "search", "title-search");
        stopFirstSteps();
      }
      return;
    }
    setData((d) => {
      if (e.type === "dismissed" || e.type === "committed" || e.type === "returned" || e.type === "queued") return d;
      // 오래된 결과에서 이미 서재에 있는 책을 등록하려 했다 — 「서재에 있는 책」으로 옮겨 현재 값으로 보인다 (PQ-10)
      if (e.type === "already") return { registered: [e.book, ...d.registered.filter((b) => b.id !== e.book.id)], unregistered: d.unregistered.filter((b) => b.id !== e.book.id) };
      if (e.type === "patched") return { ...d, registered: d.registered.map((b) => (b.id === e.book.id ? e.book : b)) };
      if (e.type === "removed") {
        const gone = d.registered.find((b) => b.id === e.id);
        return { registered: d.registered.filter((b) => b.id !== e.id), unregistered: gone ? [{ ...gone, ownership: null, status: null, format: null, rating: null, registeredAt: null }, ...d.unregistered] : d.unregistered };
      }
      return { ...d, registered: d.registered.some((b) => b.id === e.book.id) ? d.registered.map((b) => (b.id === e.book.id ? e.book : b)) : [e.book, ...d.registered] };
    });
  }, []);
  const manage = useBookManage({ onEvent });

  // 방금 등록한 카드를 보인다 — 스크롤하고 면으로 잠깐 강조(나타남 d4 · 유지 d6 × 3 · 사라짐 d6). 첫 등록 연출이 떠 있는 동안은 기다린다
  useEffect(() => {
    if (!fresh || stage) return;
    if (tab !== "owned") {
      const id = window.setTimeout(() => setFresh(null), 1500);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(
      () => {
        const li = mainRef.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(fresh)}"]`);
        const el = li?.firstElementChild as HTMLElement | null | undefined;
        if (el) {
          const d4 = tokenMs("--seed-duration-d4", 200);
          const d6 = tokenMs("--seed-duration-d6", 300);
          const total = d4 + d6 * 4;
          const weak = "var(--seed-color-bg-neutral-weak)";
          el.animate(
            [
              { backgroundColor: "transparent", offset: 0 },
              { backgroundColor: weak, offset: d4 / total },
              { backgroundColor: weak, offset: (d4 + d6 * 3) / total },
              { backgroundColor: "transparent", offset: 1 },
            ],
            { duration: total },
          );
          window.setTimeout(() => setFresh(null), total);
        } else setFresh(null);
      },
      80 + (motionOff() ? 0 : tokenMs("--seed-duration-d4", 200)),
    );
    return () => window.clearTimeout(id);
  }, [fresh, stage, tab]);

  // 행 높이가 바뀌면(한 줄 평을 고쳐 줄 수가 변함) 뒤 카드가 새 자리로 미끄러진다 — FLIP d5 · easing · transform 만 (design-rules 1-13D 모션 · rv-158)
  const ownedListRef = useRef<HTMLUListElement>(null);
  useFlip(ownedListRef, data.registered.map((b) => `${b.id}:${currentOneLiner(b) ?? ""}`).join("|"), `${tab}`, true, "[data-card]");
  const ownedN = data.registered.length;
  // 한 줄 평 글 줄이 있는 첫 카드(첫째 카드가 아닌 것) — 책 관리 창의 한 줄 평 칸을 여는 카드 (owned-book-one-liner)
  const oneLinerBookId = data.registered.find((b, i) => i > 0 && currentOneLiner(b))?.id;
  const notOwnedN = data.unregistered.length;
  // 접히며 나가는 카드는 원래 자리에 잠깐 남는다
  const notOwnedShown = (() => {
    const out = [...data.unregistered];
    if (ghost && !out.some((b) => b.id === ghost.book.id)) out.splice(Math.min(ghost.index, out.length), 0, ghost.book);
    return out;
  })();
  const onTab = (next: ResultTab) => {
    if (tab && mainRef.current) scrolls.current[tab] = mainRef.current.scrollTop;
    setTab(next);
  };
  // 탭을 오가면 그 탭에서 보던 자리로 돌아온다
  useLayoutEffect(() => {
    const main = mainRef.current;
    if (phase === "results" && tab && main) {
      // 탭마다 기억한 자리로 돌아오는 것은 앱의 스크롤이다 — 하단 바는 보임 (design-rules 0-13b 첫 상태)
      scrollByApp(main, () => (main.scrollTop = scrolls.current[tab]));
      showNav();
    }
  }, [tab, phase]);

  /** 「서재에 없는 책」 권수 자리 — 외부 조회 중 = 로딩 점 · 실패 = 「–」 · 아니면 숫자 */
  type NotOwnedCount = number | "loading" | "failed";
  const tabsBar = (k: "loading" | "results" | "results-partial-error", counts: { owned: number | null; notOwned: NotOwnedCount | null }) => {
    const item = (id: ResultTab, n: NotOwnedCount | null) => {
      const label =
        n === null
          ? t(`screens.search.${k}.tab-${id}`)
          : typeof n === "number"
            ? t(`screens.search.${k}.tab-${id}-aria`, { count: n })
            : n === "loading"
              ? t("screens.search.results.tab-not-owned-loading-aria")
              : t("screens.search.results-partial-error.tab-not-owned-failed-aria");
      return (
        <Tabs.Trigger value={id} data-testid={`search-tab-${id}`} aria-label={label}>
          <span className="search-tab__name">{t(`screens.search.${k}.tab-${id}`)}</span>
          {n === null ? (
            <Skeleton width="var(--seed-dimension-x5)" height="lineHeight.t3" radius="8" />
          ) : n === "loading" ? (
            <LoadingDots />
          ) : n === "failed" ? (
            <span className="search-tab__count search-tab__count--failed num" aria-hidden="true">
              {t("screens.search.results-partial-error.tab-count-failed")}
            </span>
          ) : (
            <span key={n} className="search-tab__count num" data-zero={n === 0 ? "" : undefined} aria-hidden="true">
              {t(`screens.search.${k}.tab-count`, { count: n })}
            </span>
          )}
        </Tabs.Trigger>
      );
    };
    return (
      <Tabs.Root className="search__tabs" value={k === "loading" ? "" : (tab ?? "")} onValueChange={(v) => onTab(v as ResultTab)} triggerLayout="fill" size="medium">
        <Tabs.List aria-label={t(`screens.search.${k}.tablist-aria`)}>
          {item("owned", counts.owned)}
          {item("not-owned", counts.notOwned)}
          <Tabs.Indicator />
        </Tabs.List>
      </Tabs.Root>
    );
  };
  const notOwnedCount: NotOwnedCount = ext === "loading" ? "loading" : ext === "failed" ? "failed" : notOwnedN;
  // 탭 바깥 안내 줄(외부 조회 실패 · 다시 시도 중) — 어느 탭에서나 보이고 사라질 때는 d4 로 나간다
  const wantNotice = phase === "results" && (ext === "failed" || extPartial || retrying);
  const [noticeMounted, setNoticeMounted] = useState(wantNotice);
  const [noticeOut, setNoticeOut] = useState(false);
  useEffect(() => {
    if (wantNotice) {
      setNoticeMounted(true);
      setNoticeOut(false);
      return;
    }
    if (!noticeMounted) return;
    setNoticeOut(true);
    const id = window.setTimeout(
      () => {
        setNoticeMounted(false);
        setNoticeOut(false);
      },
      motionOff() ? 0 : tokenMs("--seed-duration-d4", 200),
    );
    return () => window.clearTimeout(id);
  }, [wantNotice, noticeMounted]);
  const empty = phase === "results" && ext === "ok" && data.registered.length === 0 && data.unregistered.length === 0;

  return (
    <AppShell current="search" mainRef={mainRef}>
      <div className="screen screen--bar search">
        <MainTopBar title={t("screens.search.default.screen-title")} />
        <StickyHead className="search__sticky" showLine={false}>
          <div className="search__bar">
            <TextField.Root className="search__field" size="large">
              <TextField.PrefixIcon svg={GlyphSearch} />
              <TextField.Input type="search" enterKeyHint="search" aria-label={t("screens.search.default.search-placeholder")} placeholder={t("screens.search.default.search-placeholder")} value={query} onChange={(e) => onInput(e.target.value)} data-testid="search-input" />
            </TextField.Root>
              <ActionButton variant="neutralWeak" size="medium" layout="iconOnly" aria-label={t("screens.search.default.scan-entry")} onClick={() => navigate("/register")} data-testid="scan-entry">
                <Icon svg={GlyphScanFrame} />
              </ActionButton>
          </div>
          {noticeMounted && (
            <div className="search__notice" data-out={noticeOut ? "" : undefined} data-testid="external-error-notice" aria-live="polite">
              <PageBanner.Root variant="weak" tone="warning">
                <PageBanner.Content>
                  <PageBanner.Body>
                    <PageBanner.Title key={retrying ? "retrying" : "failed"} className="search__notice-title">
                      {retrying ? t("screens.search.results-partial-error.external-retrying") : t("screens.search.results-partial-error.external-error-notice")}
                    </PageBanner.Title>
                  </PageBanner.Body>
                  {retrying ? (
                    <span className="search__notice-spin" data-testid="external-retrying-indicator">
                      <ProgressCircle.Root tone="neutral" size="24" aria-hidden="true">
                        <ProgressCircle.Track />
                        <ProgressCircle.Range />
                      </ProgressCircle.Root>
                    </span>
                  ) : (
                    <PageBanner.Button type="button" className="search__notice-btn" onClick={retryExternal} aria-label={t("screens.search.results-partial-error.retry-external-aria")} data-testid="retry-external">
                      {t("screens.search.results-partial-error.retry-external")}
                    </PageBanner.Button>
                  )}
                </PageBanner.Content>
              </PageBanner.Root>
            </div>
          )}
          {phase === "loading" && tabsBar("loading", { owned: null, notOwned: null })}
          {phase === "results" && !empty && tabsBar(ext === "failed" ? "results-partial-error" : "results", { owned: ownedN, notOwned: notOwnedCount })}
        </StickyHead>

        {phase === "error" && (
          <EmptyState className="search__error" testId="error-state" art={<StateIllustration art="state--error" />} title={t("screens.search.error.title")} description={t("screens.search.error.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={() => run(query)} data-testid="retry">
              {t("screens.search.error.retry")}
            </ActionButton>
          </EmptyState>
        )}

        {(phase === "idle" || leaving) && (
          <div className="search__start-wrap" data-leaving={phase === "idle" ? undefined : ""} onAnimationEnd={() => phase !== "idle" && setLeaving(false)}>
            <SearchStartGuide />
          </div>
        )}

        {phase === "loading" && (
          <div className="search__skeleton" aria-busy="true">
            <span className="sr-only" role="status">
              {t("screens.search.loading.status")}
            </span>
            <div className="search__sk-grid">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="search__sk-row">
                  <div className="search__sk-cover">
                    <Skeleton width="100%" height="100%" radius="0" />
                  </div>
                  <div className="search__sk-meta">
                    <Skeleton width="70%" height="lineHeight.t5" radius="8" />
                    <Skeleton width="40%" height="lineHeight.t3" radius="8" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {empty && (
          <EmptyState testId="empty-state" art={<StateIllustration art="search--no-result" />} title={t("screens.search.empty.title")} description={t("screens.search.empty.description")}>
            <ActionButton variant="brandSolid" size="large" onClick={() => navigate("/register")} data-testid="go-register-isbn">
              {t("screens.search.empty.go-register-isbn")}
            </ActionButton>
          </EmptyState>
        )}

        {phase === "results" && !empty && (
          <div className="search__panel" key={tab ?? ""} role="tabpanel" data-tab={tab ?? ""} data-pending={pending ? "" : undefined} aria-busy={pending || undefined}>
            {tab === "owned" ? (
              ownedN > 0 ? (
                <>
                  <ul className="search__list" ref={ownedListRef}>
                    {data.registered.map((b, i) => (
                      <BookCard key={b.id} book={b} index={i} fresh={fresh === b.id} ownershipBadge={badgeOf(b)} oneLinerLine onOpen={() => manage.open(b)} testId={i === 0 ? "owned-book-first" : b.id === oneLinerBookId ? "owned-book-one-liner" : undefined} />
                    ))}
                  </ul>
                  <ListSourceNote testId="search-source-note" />
                </>
              ) : (
                <EmptyState compact testId="tab-empty-owned" title={t("screens.search.results.tab-owned-empty-title")} description={t("screens.search.results.tab-owned-empty-description")} />
              )
            ) : ext === "loading" ? (
              <div className="search__sk-grid" aria-busy="true" data-testid="tab-card-skeleton">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="search__sk-row">
                    <div className="search__sk-cover">
                      <Skeleton width="100%" height="100%" radius="0" />
                    </div>
                    <div className="search__sk-meta">
                      <Skeleton width="70%" height="lineHeight.t5" radius="8" />
                      <Skeleton width="40%" height="lineHeight.t3" radius="8" />
                    </div>
                  </div>
                ))}
              </div>
            ) : ext === "failed" ? (
              <EmptyState compact testId="tab-failed-state" title={t("screens.search.results-partial-error.tab-not-owned-failed-title")} description={t("screens.search.results-partial-error.tab-not-owned-failed-description")} />
            ) : notOwnedShown.length > 0 ? (
              <>
                <ul className="search__list">
                  {notOwnedShown.map((b, i) => (
                    <BookCard key={b.id} book={b} index={i} leaving={ghost?.book.id === b.id} hint={t("screens.search.results.unregistered-card-hint")} onOpen={() => manage.open(b)} testId={i === 0 ? "missing-book-first" : undefined} />
                  ))}
                </ul>
                <ListSourceNote testId="search-source-note" />
              </>
            ) : (
              <EmptyState compact testId="tab-empty-not-owned" title={t("screens.search.results.tab-not-owned-empty-title")} description={t("screens.search.results.tab-not-owned-empty-description")} />
            )}
          </div>
        )}
      </div>
      <ManageSheet ctl={manage} />
      {stage && (
        <FirstSuccessStage
          overlay
          variant="first"
          testId="first-success-stage"
          title={t("screens.search.results-first-register.title")}
          description={t("screens.search.results-first-register.description")}
          primaryLabel={t("screens.search.results-first-register.continue-register")}
          onPrimary={() => setStage(null)}
          secondaryLabel={t("screens.search.results-first-register.view-in-books")}
          onSecondary={async () => {
            await api.saveView({ tab: stage, filter: null });
            navigate("/books");
          }}
        />
      )}
    </AppShell>
  );
}
