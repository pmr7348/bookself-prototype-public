// 시안용 임시 문구 — A「시안 정제」 수정 라운드: 흰 바탕 · 카드 박스 없는 표지 중심 행(cmp-24 · vis-10) · 분할 탭을 위로(cmp-18) · 요약 면은 살 책 합계 1곳(cmp-16)
import { Badge, Tabs, Text } from "@seed-design/react";
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Cover } from "../shared/Cover";
import { Empty } from "../shared/Empty";
import { FilterChips } from "../shared/FilterChips";
import { ManagePanel, ManageSheet } from "./ManageA";
import { NavA } from "./NavA";
import { GridCard, GridSkeleton, ListSkeleton } from "./BookGrid";
import { ViewToggle, type View } from "./ViewToggle";
import { RATING_ICON } from "./ratingIcons";
import { BOOKS, RATING_LABEL, TABS, applyFilter, badgesOf, booksIn, wishTotal, type Book, type FilterId, type TabId } from "../shared/data";
import { toMs, useCountUp, useFlip, useLibrary, useScrollHide } from "../shared/hooks";
import { useMedia } from "../shared/useMedia";
import "./a.css";
import "./grid.css";

function Row({ b, i, selected, onOpen }: { b: Book; i: number; selected: boolean; onOpen: (b: Book) => void }) {
  const badges = badgesOf(b);
  return (
    <li data-flip={b.id}>
      <button type="button" className="a-row" data-selected={selected ? "" : undefined} style={{ "--i": i } as CSSProperties} onClick={() => onOpen(b)}>
        <span className="a-row__plate">
          <Cover book={b} className="a-row__cover" flipId={b.id} eager={i < 6} />
        </span>
        <span className="a-row__info">
          <Text as="span" className="a-row__title" textStyle="t5Bold" color="fg.neutral" maxLines={1}>
            {b.title}
          </Text>
          <Text as="span" className="a-row__author" textStyle="t5Regular" color="fg.neutralMuted" maxLines={1}>
            {b.author}
          </Text>
          <Text as="span" className="a-row__pub num" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
            {b.publisher} · {b.pubDate}
          </Text>
          {(badges.length > 0 || b.rating || b.ownership === "wish") && (
            <span className="a-row__meta">
              {b.ownership === "wish" && (
                <Text as="span" className="num a-row__price" textStyle="t5Bold" color="fg.neutral">
                  {b.price.toLocaleString("ko-KR")}원
                </Text>
              )}
              {badges.map((t) => (
                <Badge key={t} variant="weak" tone="neutral" size="medium">
                  {t}
                </Badge>
              ))}
              {b.rating && (
                <span className="a-rate">
                  <span className="a-rate__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RATING_ICON[b.rating] }} />
                  <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                    {RATING_LABEL[b.rating]}
                  </Text>
                </span>
              )}
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

// 고른 보기를 기억한다 (목록이 기본). ?state= 주소로 연 보기는 저장된 보기보다 우선하고 저장된 보기를 바꾸지 않는다 (screens.json books.purpose)
const VIEW_KEY = "bookself.books.view";
const storedView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
};
const prefersReduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** fixedView · fixedTab: 시안 캡처는 주소를 ?screen= 하나만 열 수 있어, 격자 화면은 진입 파일(a/grid · a/grid-wish)이 보기와 탭을 정해 준다 */
export default function BooksA({ fixedView, fixedTab }: { fixedView?: View; fixedTab?: TabId }) {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const urlState = params.get("state");
  const panelMode = useMedia("(min-width: 768px)");
  const { books, update } = useLibrary();
  // 마지막으로 본 탭을 기억해 다시 열면 그 탭 (quality-bar 3장 — 탭 선택 유지). 목 데이터의 마지막 탭 = 내 책
  const [tab, setTabRaw] = useState<TabId>((params.get("tab") as TabId) || fixedTab || (urlState?.startsWith("wish-tab") ? "wish" : "own"));
  const [view, setView] = useState<View>(() => (urlState === "grid" || urlState === "wish-tab-grid" ? "grid" : urlState ? "list" : (fixedView ?? storedView())));
  const [morph, setMorph] = useState(false);
  const snap = useRef<Map<string, DOMRect> | null>(null);
  const loading = urlState === "loading";
  // 시안 전용 ?view=grid : 격자를 고른 채 로딩일 때의 자리표시 확인용
  const skelView: View = params.get("view") === "grid" ? "grid" : "list";
  const [filter, setFilter] = useState<FilterId | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const hidden = useScrollHide(mainRef, params.get("state") === "scrolled");

  const setTab = (t: TabId) => {
    setTabRaw(t);
    setFilter(null);
  };
  const inTab = params.get("state") === "empty" ? [] : booksIn(tab, books);
  const list = applyFilter(inTab, tab === "own" ? filter : null);
  const selected = list.find((b) => b.id === pick) ?? list[0] ?? null;
  const sheetBook = books.find((b) => b.id === sheetId) ?? null;
  const tabLabel = TABS.find((t) => t.id === tab)?.label;
  const shelfCount = useCountUp(BOOKS.length);
  useFlip(listRef, list.map((b) => b.id).join(), `${tab}|${view}`);

  // 보기 바꾸기 — 바뀌기 전 표지 위치를 적어 두고, 바뀐 뒤 표지가 옛 자리에서 새 자리로 옮겨 간다 (transform 만 · d6 · easing). 움직임 줄이기면 건너뜀
  const changeView = (v: View) => {
    if (v === view) return;
    const root = listRef.current;
    if (root && !prefersReduce()) {
      const m = new Map<string, DOMRect>();
      root.querySelectorAll<HTMLElement>("[data-cover]").forEach((el) => m.set(el.dataset.cover!, el.getBoundingClientRect()));
      snap.current = m;
    }
    setMorph(true);
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* 저장 못 해도 이번 화면은 바뀐다 */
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
        const sx = a.width / b.width;
        el.animate(
          [
            { transformOrigin: "top left", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${sx})` },
            { transformOrigin: "top left", transform: "none" },
          ],
          { duration: dur, easing },
        );
      });
    }
    const t = window.setTimeout(() => setMorph(false), dur + 120);
    return () => window.clearTimeout(t);
  }, [morph, view]);

  return (
    <div className="shell a-root">
      <main ref={mainRef} className="shell__main a-main">
        <div className="a-body">
          <div className="a-col">
            <h1 className="sr-only">책</h1>
            {/* 화면 머리: 라벨 → 큰 숫자 → 단위(연하게) (vis-09) + 얇은 2D 선반 1곳 */}
            <header className="a-head">
              <div className="a-head__txt">
                <Text as="p" textStyle="t3Medium" color="fg.neutralMuted">
                  내 서재
                </Text>
                <p className="a-head__num num">
                  <span>{shelfCount}</span>
                  <Text as="span" textStyle="t6Medium" color="fg.neutralMuted">
                    권
                  </Text>
                </p>
              </div>
              {list.length > 0 && <img className="a-head__art" src="/assets/2d-claude/books--shelf-header.svg" alt="" width={96} height={67} />}
            </header>

            {/* 위쪽 밑줄 분할 탭(cmp-18) + 「내 책」 상태 칩(cmp-19) — 위로 붙고(sticky) 아래로 스크롤하면 숨는다 */}
            <div className="a-bar" data-hidden={hidden ? "" : undefined}>
              <Tabs.Root className="a-tabs" value={tab} onValueChange={(v) => setTab(v as TabId)} triggerLayout="fill" size="medium">
                <Tabs.List aria-label="책 구분">
                  {TABS.map((t) => (
                    <Tabs.Trigger key={t.id} value={t.id}>
                      {t.label}
                    </Tabs.Trigger>
                  ))}
                  <Tabs.Indicator />
                </Tabs.List>
              </Tabs.Root>
              {tab === "own" && inTab.length > 0 && <FilterChips value={filter} onChange={setFilter} />}
            </div>

            {tab === "wish" && list.length > 0 && (
              <section className="a-stat" aria-label="살 책 정가 합계">
                <Text as="p" textStyle="t3Medium" color="fg.neutralMuted">
                  살 책 정가 합계
                </Text>
                <p className="a-stat__num num">
                  <span>{wishTotal(books).toLocaleString("ko-KR")}</span>
                  <Text as="span" textStyle="t6Medium" color="fg.neutralMuted">
                    원
                  </Text>
                </p>
              </section>
            )}
            {/* 목록 제목 줄: 왼쪽 「내 책 8권」 · 오른쪽 보기 전환(목록/격자). 빈 상태에서는 전환 아이콘을 두지 않는다 */}
            <div className="a-listhead">
              <Text as="h2" key={`${tab}-${filter}`} className="a-count num" textStyle="t6Bold" color="fg.neutral">
                {tabLabel} {list.length}권
              </Text>
              {list.length > 0 && !loading && <ViewToggle view={view} onChange={changeView} />}
            </div>
            <div ref={listRef} className="a-listwrap" data-morph={morph ? "" : undefined}>
              {loading ? (
                skelView === "grid" ? (
                  <GridSkeleton />
                ) : (
                  <ListSkeleton />
                )
              ) : list.length === 0 ? (
                <Empty filtered={tab === "own" && !!filter && inTab.length > 0} onReset={() => setFilter(null)} />
              ) : view === "grid" ? (
                <ul className="g-grid" key={`${tab}-grid`} aria-label={tabLabel}>
                  {list.map((b, i) => (
                    <GridCard key={b.id} b={b} i={i} selected={panelMode && selected?.id === b.id} onOpen={(x) => (panelMode ? setPick(x.id) : setSheetId(x.id))} />
                  ))}
                </ul>
              ) : (
                <ul className="a-list" key={`${tab}-list`} aria-label={tabLabel}>
                  {list.map((b, i) => (
                    <Row key={b.id} b={b} i={i} selected={panelMode && selected?.id === b.id} onOpen={(x) => (panelMode ? setPick(x.id) : setSheetId(x.id))} />
                  ))}
                </ul>
              )}
            </div>
          </div>
          {panelMode && selected && (
            <aside className="a-panel" aria-label="책 관리">
              <ManagePanel book={selected} onChange={(p) => update(selected.id, p)} />
            </aside>
          )}
        </div>
      </main>
      <NavA current="books" />
      <ManageSheet book={sheetBook} onChange={(p) => sheetBook && update(sheetBook.id, p)} onClose={() => setSheetId(null)} />
    </div>
  );
}
