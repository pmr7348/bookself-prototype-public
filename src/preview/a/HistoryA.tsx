// 시안용 임시 문구 — 히스토리: 요약 면(라벨 → 큰 숫자 → 단위, vis-09 · 2D 연도 요약 일러스트 슬롯) · 연도 비교 막대(cmp-17) · 연도 행 · 날짜 묶음 + 고정 폭 표지 겹침 칸(ux-15 · cmp-20 · cmp-24)
// 시안용 목: 같은 날 여러 권 모습을 보이려고 두 날짜에 책을 모았다(DEMO_DAY). 권수 · 금액 합계는 그대로 13권 · 203,900원이다. 목 데이터 파일은 그대로.
import { ActionButton, Text } from "@seed-design/react";
import { useMemo, useState, type CSSProperties } from "react";
import { Cover } from "../shared/Cover";
import { ManagePanel, ManageSheet } from "./ManageA";
import { NavA } from "./NavA";
import { IconChevronDown } from "./iconsA";
import { NAV_ICON } from "./ratingIcons";
import { STATUS_LABEL, historyOf, won, type Book, type HistoryDay } from "../shared/data";
import { useCountUp, useLibrary } from "../shared/hooks";
import { useMedia } from "../shared/useMedia";
import "./a.css";

const DEMO_DAY: Record<string, string> = { "97911942104111": "2025-10-19", "97911942100009": "2025-10-05", "97911942101372": "2025-10-05" };
const MAX_STACK = 3;
const lastStatus = (b: Book) => (b.status ? STATUS_LABEL[b.status] : "살 책");
const dotMD = (d: string) => `${d.slice(5, 7)}.${d.slice(8, 10)}`;
const idx = (i: number) => ({ "--i": i }) as CSSProperties;

/** 표지 겹침 칸 — 폭이 고정(권수와 무관)이라 제목 시작선이 한 줄에 선다. 3권 넘으면 둘째 칸까지 그리고 셋째 칸을 「+n」으로 */
function CoverStack({ books }: { books: Book[] }) {
  const over = books.length > MAX_STACK;
  const shown = over ? books.slice(0, MAX_STACK - 1) : books;
  return (
    <span className="h-stack" aria-hidden="true">
      {shown.map((b, i) => (
        <Cover key={b.id} book={b} className="h-stack__cover" eager={i === 0} />
      ))}
      {over && <span className="h-stack__more num">+{books.length - shown.length}</span>}
    </span>
  );
}

function DayRow({ d, i, selected, pickedId, onToggle, onOpen }: { d: HistoryDay; i: number; selected: boolean; pickedId: string | null; onToggle: () => void; onOpen: (b: Book) => void }) {
  const n = d.books.length;
  return (
    <li className="h-day" style={idx(i)} data-selected={selected ? "" : undefined}>
      <button type="button" className="h-day__head" aria-expanded={selected} onClick={onToggle}>
        <span className="h-day__date num">
          <Text as="span" textStyle="t3Medium" color="fg.neutral">
            {dotMD(d.date)}
          </Text>
          <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
            {d.weekday}
          </Text>
        </span>
        <CoverStack books={d.books} />
        <span className="h-day__txt">
          <Text as="span" textStyle="t5Bold" color="fg.neutral" maxLines={1}>
            {selected ? `${n}권 등록` : d.books[0].title}
          </Text>
          <Text as="span" className="num" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
            {!selected && n > 1 ? `외 ${n - 1}권 · ` : ""}
            {won(d.price)}
          </Text>
        </span>
        <span className="h-chev" aria-hidden="true">
          {IconChevronDown}
        </span>
      </button>
      {selected && (
        <ul className="h-books">
          {d.books.map((b, k) => (
            <li key={b.id}>
              <button type="button" className="h-book" style={idx(k)} data-selected={pickedId === b.id ? "" : undefined} aria-current={pickedId === b.id ? "true" : undefined} onClick={() => onOpen(b)}>
                <Cover book={b} className="h-book__cover" eager />
                <span className="h-book__txt">
                  <Text as="span" textStyle="t5Bold" color="fg.neutral" maxLines={1}>
                    {b.title}
                  </Text>
                  <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                    {b.author}
                  </Text>
                  <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                    마지막 상태 {lastStatus(b)}
                  </Text>
                </span>
                <Text as="span" className="num h-book__price" textStyle="t3Medium" color="fg.neutral">
                  {won(b.price)}
                </Text>
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function HistoryA() {
  const params = useMemo(() => new URLSearchParams(location.search), []);
  const panelMode = useMedia("(min-width: 768px)");
  const { books: raw, update } = useLibrary();
  const books = useMemo(() => raw.map((b) => ({ ...b, registeredAt: DEMO_DAY[b.id] ?? b.registeredAt })), [raw]);
  const h = useMemo(() => historyOf(books), [books]);
  const maxCount = Math.max(...h.years.map((y) => y.count));
  const [openYears, setOpenYears] = useState<number[]>([h.years[0].year]);
  const [closing, setClosing] = useState<number[]>([]);
  // 768~ 는 목록 + 오른쪽 패널이라 첫 날짜를 고른 채로 시작한다(책 목록 태블릿이 첫 행을 고른 채 시작하는 것과 같다 — 패널이 늘 목록 선택과 짝)
  const [day, setDay] = useState<string | null>(() => (params.get("state") === "date-selected" ? "2025-10-19" : window.matchMedia("(min-width: 768px)").matches ? h.years[0].days[0].date : null));
  const [pick, setPick] = useState<string | null>(null);
  const [sheetId, setSheetId] = useState<string | null>(null);
  const total = useCountUp(h.total);
  const priceNow = useCountUp(h.price);

  const dayBooks = h.years.flatMap((y) => y.days).find((d) => d.date === day)?.books;
  // 패널 = 고른 책, 없으면 고른 날짜의 첫 책(그 책 행에도 선택 면이 켜진다), 날짜도 없으면 안내(idle)
  const panelBook = panelMode ? (dayBooks?.find((b) => b.id === pick) ?? dayBooks?.[0] ?? null) : null;
  const sheetBook = books.find((b) => b.id === sheetId) ?? null;

  const toggleYear = (y: number) => {
    if (closing.includes(y)) setClosing((c) => c.filter((x) => x !== y));
    else if (openYears.includes(y)) setClosing((c) => [...c, y]);
    else setOpenYears((l) => [...l, y]);
  };
  const finishClose = (y: number) => {
    setOpenYears((l) => l.filter((x) => x !== y));
    setClosing((c) => c.filter((x) => x !== y));
    if (day?.startsWith(String(y))) {
      setDay(null);
      setPick(null);
    }
  };
  const open = (b: Book) => (panelMode ? setPick(b.id) : setSheetId(b.id));
  const toggleDay = (date: string) => {
    setDay(day === date ? null : date);
    setPick(null);
  };
  const openLatest = () => {
    const y = h.years[0];
    setOpenYears((l) => (l.includes(y.year) ? l : [...l, y.year]));
    setClosing((c) => c.filter((x) => x !== y.year));
    setDay(y.days[0].date);
    setPick(null);
  };

  return (
    <div className="shell a-root">
      <main className="shell__main a-main">
        <div className="a-body">
          <div className="a-col">
            <Text as="h1" className="h-title" textStyle="t9Bold" color="fg.neutral">
              히스토리
            </Text>

            {/* 요약 면 — 화면에서 면은 이 한 곳(vis-10): 라벨(기간) → 아주 큰 굵은 숫자 → 단위는 연하게 → 정가 누적은 한 단계 작게. 오른쪽 아래 = 2D 연도 요약 일러스트 슬롯(피크 1곳) */}
            <section className="h-sum" aria-label="등록 요약">
              <div className="h-sum__txt">
                <Text as="p" textStyle="t3Medium" color="fg.neutralMuted">
                  {h.first.slice(0, 4)}.{h.first.slice(5, 7)}부터 등록한 책
                </Text>
                <p className="h-sum__num num">
                  <span>{total}</span>
                  <Text as="span" textStyle="t6Medium" color="fg.neutralMuted">
                    권
                  </Text>
                </p>
                <div className="h-sum__price">
                  <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                    정가 기준 누적 금액
                  </Text>
                  <p className="num">
                    <Text as="span" textStyle="t7Bold" color="fg.neutral">
                      {priceNow.toLocaleString("ko-KR")}
                    </Text>
                    <Text as="span" textStyle="t5Medium" color="fg.neutral">
                      원
                    </Text>
                  </p>
                </div>
              </div>
              <img
                className="h-sum__art"
                src="/assets/2d-claude/history--year-summary.svg"
                alt=""
                width={120}
                height={120}
              />
            </section>

            <section className="h-years" aria-labelledby="h-years-title">
              <header className="h-sec">
                <Text as="h2" id="h-years-title" textStyle="t6Bold" color="fg.neutral">
                  연도별 등록
                </Text>
              </header>
              {/* 해 사이 비교 막대 — 모든 해 같은 중립 색 · 가는 굵기, 첫 화면에서 해마다 비교 (숫자는 아래 연도 행이 말한다) */}
              <div className="h-chart" aria-hidden="true">
                {h.years.map((y, i) => (
                  <div className="h-chart__row" key={y.year} style={idx(i)}>
                    <Text as="span" className="num" textStyle="t3Medium" color="fg.neutralMuted">
                      {y.year}
                    </Text>
                    <span className="h-chart__track">
                      <i style={{ "--w": y.count / maxCount } as CSSProperties} />
                    </span>
                  </div>
                ))}
              </div>
              <ul className="h-yearlist">
                {h.years.map((y) => {
                  const mounted = openYears.includes(y.year);
                  const isClosing = closing.includes(y.year);
                  const isOpen = mounted && !isClosing;
                  return (
                    <li key={y.year} className="h-year" data-open={isOpen ? "" : undefined}>
                      <button type="button" className="h-year__head" aria-expanded={isOpen} onClick={() => toggleYear(y.year)}>
                        <Text as="span" className="num" textStyle="t6Bold" color="fg.neutral">
                          {y.year}
                        </Text>
                        <span className="h-year__stat num">
                          <Text as="span" textStyle="t5Bold" color="fg.neutral">
                            {y.count}권
                          </Text>
                          <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
                            {won(y.price)}
                          </Text>
                        </span>
                        <span className="h-chev" aria-hidden="true">
                          {IconChevronDown}
                        </span>
                      </button>
                      {mounted && (
                        <ul className="h-days" data-closing={isClosing ? "" : undefined} onAnimationEnd={(e) => isClosing && e.target === e.currentTarget && finishClose(y.year)}>
                          {y.days.map((d, i) => (
                            <DayRow key={d.date} d={d} i={i} selected={day === d.date} pickedId={panelBook?.id ?? null} onToggle={() => toggleDay(d.date)} onOpen={open} />
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
          {panelMode && (
            <aside className="a-panel" aria-label="책 관리">
              {panelBook ? (
                <ManagePanel book={panelBook} onChange={(p) => update(panelBook.id, p)} />
              ) : (
                <div className="ma-idle">
                  <span className="ma-idle__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: NAV_ICON.history.line }} />
                  <Text as="p" textStyle="t6Bold" color="fg.neutral">
                    책을 고르면 여기서 관리해요
                  </Text>
                  <Text as="p" textStyle="t5Regular" color="fg.neutralMuted">
                    날짜를 펼쳐 책을 누르면 상태를 바꾸고 평가할 수 있어요
                  </Text>
                  <ActionButton variant="neutralWeak" size="medium" onClick={openLatest}>
                    가장 최근 등록일 보기
                  </ActionButton>
                </div>
              )}
            </aside>
          )}
        </div>
      </main>
      <NavA current="history" />
      <ManageSheet book={sheetBook} onChange={(p) => sheetBook && update(sheetBook.id, p)} onClose={() => setSheetId(null)} />
    </div>
  );
}
