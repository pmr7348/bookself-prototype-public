// 시안용 임시 문구 — B「나의 책장」: 표지 격자 · 머리 일러스트(확정 2D 소스) · 위쪽 밑줄 탭 · 표현적 모션
import { Badge, Tabs, Text } from "@seed-design/react";
import { useMemo, useRef, useState, type CSSProperties } from "react";
import { Cover } from "../shared/Cover";
import { Empty } from "../shared/Empty";
import { FilterChips } from "../shared/FilterChips";
import { ManageSheet } from "../shared/Manage";
import { IconBooks, IconFrown, IconHistory, IconPerson, IconScan, IconSearch, IconThumbDown, IconThumbUp, LogoMark } from "../shared/icons";
import { RATING_LABEL, TABS, applyFilter, badgesOf, booksIn, won, wishTotal, type Book, type FilterId, type Ownership, type TabId } from "../shared/data";
import { useFlip, useLibrary, useScrollHide } from "../shared/hooks";
import "./b.css";

const NAV = [
  { id: "books", label: "책", icon: IconBooks },
  { id: "search", label: "검색", icon: IconSearch },
  { id: "register", label: "등록", icon: IconScan },
  { id: "history", label: "히스토리", icon: IconHistory },
  { id: "my", label: "마이", icon: IconPerson },
];
const RATING_ICON = { good: IconThumbUp, difficult: IconFrown, bad: IconThumbDown };
const STAT: { id: Ownership; label: string }[] = [
  { id: "own", label: "내 책" },
  { id: "borrowed", label: "빌린 책" },
  { id: "wish", label: "살 책" },
];

function Tile({ b, i, onOpen }: { b: Book; i: number; onOpen: (b: Book) => void }) {
  const badges = badgesOf(b);
  const Rate = b.rating ? RATING_ICON[b.rating] : null;
  return (
    <li data-flip={b.id}>
      <button type="button" className="b-tile" style={{ "--i": i } as CSSProperties} onClick={() => onOpen(b)}>
        <Cover book={b} className="b-tile__cover" eager={i < 8} />
        <span className="b-tile__meta">
          <Text as="span" textStyle="t4Bold" color="fg.neutral" maxLines={1}>
            {b.title}
          </Text>
          <Text as="span" textStyle="t3Regular" color="fg.neutralSubtle" maxLines={1}>
            {b.author}
          </Text>
          {b.ownership === "wish" && (
            <Text as="span" className="num" textStyle="t5Bold" color="fg.neutral">
              {won(b.price)}
            </Text>
          )}
          {badges.length > 0 && (
            <span className="b-tile__tags">
              {badges.map((t) => (
                <Badge key={t} variant="weak" tone="neutral" size="medium">
                  {t}
                </Badge>
              ))}
            </span>
          )}
          {Rate && b.rating && (
            <span className="b-rate">
              <span className="b-rate__ico">{Rate}</span>
              <Text as="span" textStyle="t3Regular" color="fg.neutralSubtle">
                {RATING_LABEL[b.rating]}
              </Text>
            </span>
          )}
        </span>
      </button>
    </li>
  );
}

export default function BooksB() {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const { books, update } = useLibrary();
  // 마지막으로 본 탭을 기억해 다시 열면 그 탭 (quality-bar 3장 — 탭 선택 유지). 목 데이터의 마지막 탭 = 내 책
  const [tab, setTabRaw] = useState<TabId>((params.get("tab") as TabId) || "own");
  const [filter, setFilter] = useState<FilterId | null>(null);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const hidden = useScrollHide(mainRef, params.get("state") === "scrolled");

  const setTab = (t: TabId) => {
    setTabRaw(t);
    setFilter(null);
  };
  const inTab = params.get("state") === "empty" ? [] : booksIn(tab, books);
  const list = applyFilter(inTab, tab === "own" ? filter : null);
  const sheetBook = books.find((b) => b.id === sheetId) ?? null;
  useFlip(gridRef, list.map((b) => b.id).join(), tab);

  return (
    <div className="shell b-root">
      <main ref={mainRef} className="shell__main b-main">
        <header className="b-hero">
          <div className="b-hero__text">
            <Text as="h1" textStyle="t6Bold" color="fg.neutral">
              나의 책장
            </Text>
            <Text as="p" textStyle="t3Regular" color="fg.neutralSubtle">
              등록한 책
            </Text>
            <p className="b-hero__num">
              <Text as="span" className="num" textStyle="t13Bold" color="fg.neutral">
                {books.length}
              </Text>
              <Text as="span" textStyle="t6Bold" color="fg.neutral">
                권
              </Text>
            </p>
          </div>
          <dl className="b-hero__stats">
            {STAT.map((s) => (
              <div key={s.id}>
                <Text as="dt" textStyle="t3Regular" color="fg.neutralSubtle">
                  {s.label}
                </Text>
                <Text as="dd" className="num" textStyle="t8Bold" color="fg.neutral">
                  {books.filter((b) => b.ownership === s.id).length}
                </Text>
              </div>
            ))}
          </dl>
          <img className="b-hero__art" src="/assets/2d-claude/books--shelf-header.svg" width={200} height={140} alt="" />
        </header>

        <div className="b-bar" data-hidden={hidden ? "" : undefined}>
          <Tabs.Root className="b-tabs" value={tab} onValueChange={(v) => setTab(v as TabId)} triggerLayout="fill" size="medium">
            <Tabs.List>
              {TABS.map((t) => (
                <Tabs.Trigger key={t.id} value={t.id}>
                  {t.label}
                </Tabs.Trigger>
              ))}
              <Tabs.Indicator />
            </Tabs.List>
          </Tabs.Root>
          {tab === "own" && inTab.length > 0 && <FilterChips className="b-flt" value={filter} onChange={setFilter} />}
        </div>

        <section className="b-section" aria-label={TABS.find((t) => t.id === tab)?.label}>
          <div className="b-sum">
            <Text className="num" textStyle="t4Bold" color="fg.neutral">
              {list.length}권
            </Text>
            {tab === "wish" && (
              <Text className="num" textStyle="t4Bold" color="fg.neutralSubtle">
                정가 합계 <span className="b-sum__won">{won(list.length ? wishTotal(books) : 0)}</span>
              </Text>
            )}
          </div>
          <div ref={gridRef}>
            {list.length === 0 ? (
              <Empty filtered={tab === "own" && !!filter && inTab.length > 0} onReset={() => setFilter(null)} />
            ) : (
              <ul className="b-grid" key={tab}>
                {list.map((b, i) => (
                  <Tile key={b.id} b={b} i={i} onOpen={(x) => setSheetId(x.id)} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <nav className="b-nav" aria-label="주 메뉴">
        <div className="b-nav__brand">
          <LogoMark />
          <span>Bookself</span>
        </div>
        {NAV.map((n) => (
          <button key={n.id} type="button" className="b-nav__item" data-kind={n.id === "register" ? "scan" : undefined} aria-current={n.id === "books" ? "page" : undefined}>
            <span className="b-nav__ico">{n.icon}</span>
            <span className="b-nav__label">{n.label}</span>
          </button>
        ))}
      </nav>
      <ManageSheet book={sheetBook} onChange={(p) => sheetBook && update(sheetBook.id, p)} onClose={() => setSheetId(null)} />
    </div>
  );
}
