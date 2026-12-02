import { Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { GlyphChevronDown } from "../../../lib/glyphs";
import { hasCurrentMemo } from "../../../lib/memo";
import { countsInShelfPrice, currentOneLiner, ownershipLabel, priceLabel, shelfPriceOf, statusLabel } from "../../../lib/labels";
import { stagger } from "../../../lib/stagger";
import type { Book } from "../../../lib/types";
import { Cover } from "../BookCard/BookCard";
import { RecordMark } from "../BookCard/RecordMark";
import "./DayGroup.css";

const MAX_STACK = 3;
/** 2025-10-19 → 10.19 · 요일 (값의 표기 형식) */
const monthDay = (date: string) => `${date.slice(5, 7)}.${date.slice(8, 10)}`;
const weekday = (date: string) => t(`screens.history.default.weekday-${new Date(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8, 10))).getDay()}`);
const lastStatus = (b: Book) => (b.status ? statusLabel(b.status) : ownershipLabel(b.ownership!));
/** 빌렸다가 읽고 반납한 책은 마지막 상태가 아니라 대여 기록으로 남는다 — 「빌린 책 · 읽고 반납」 (PRD 4장 · ft-04) */
const rowStatus = (b: Book) =>
  b.borrowReturned && b.status === "read_not_owned" ? `${ownershipLabel("borrowed")} · ${statusLabel("returned_read")}` : t("screens.history.date-selected.last-status-meta", { status: lastStatus(b) });

/** 표지 겹침 칸 — 폭이 고정(권수와 무관)이라 제목 시작선이 한 줄에 선다. 3권 넘으면 둘째 칸까지 그리고 셋째 칸을 「+n」으로 */
function CoverStack({ books, group }: { books: Book[]; group: number }) {
  const over = books.length > MAX_STACK;
  const shown = over ? books.slice(0, MAX_STACK - 1) : books;
  return (
    <span className="cover-stack" aria-hidden="true">
      {shown.map((b, k) => (
        <span key={b.id} className="cover-stack__item" style={stagger(k, "d2", "d3")} data-k={k} data-group={group}>
          <Cover book={b} className="cover-stack__cover" eager={k === 0} />
        </span>
      ))}
      {over && (
        <span className="cover-stack__item" style={stagger(shown.length, "d2", "d3")} data-k={shown.length}>
          <span className="cover-stack__more num">{t("screens.history.default.cover-more", { count: books.length - shown.length })}</span>
        </span>
      )}
    </span>
  );
}

type Props = {
  date: string;
  books: Book[];
  index: number;
  selected: boolean;
  /** 768~ 패널에 열린 책 */
  pickedId: string | null;
  onToggle: () => void;
  onOpenBook: (b: Book) => void;
};

/** 날짜 묶음 — 날짜(위 MM.DD · 아래 요일) · 고정 폭 표지 겹침 칸 · 첫 책 제목 + 외 n권 · 금액. 고르면 면으로 바뀌며 그날 책 행이 펼쳐진다 */
export function DayGroup({ date, books, index, selected, pickedId, onToggle, onOpenBook }: Props) {
  const n = books.length;
  // 권수는 그날 등록한 모든 책 · 금액은 내 책(실물) 정가 합만 — 연도 머리 · 위쪽 합계와 같은 함수 (design-rules 1-4 · PQ-11). 내 책이 없는 날은 금액을 두지 않는다
  const hasOwn = books.some((b) => countsInShelfPrice(b));
  const sum = shelfPriceOf(books);
  // 한 줄 평이 있는 책 중 첫째가 아닌 첫 책 — 책 관리 창의 한 줄 평 칸을 여는 행 (history-book-one-liner)
  const oneLinerId = books.find((b, k) => k > 0 && currentOneLiner(b))?.id;
  return (
    <li className="day-group" style={stagger(index)} data-selected={selected ? "" : undefined}>
      <button type="button" className="day-group__head" aria-expanded={selected} onClick={onToggle} data-testid="date-row">
        <span className="day-group__date num">
          <Text as="span" textStyle="t3Medium" color="fg.neutral">
            {monthDay(date)}
          </Text>
          <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
            {weekday(date)}
          </Text>
        </span>
        <CoverStack books={books} group={index} />
        <span className="day-group__txt">
          <Text as="span" textStyle="t5Bold" color="fg.neutral" maxLines={1}>
            {selected ? t("screens.history.default.date-selected-count", { count: n }) : books[0].title}
          </Text>
          <span className="day-group__sub num">
            {!selected && n > 1 && (
              <>
                <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
                  {t("screens.history.default.date-group-more", { count: n - 1 })}
                </Text>
                {hasOwn && <i aria-hidden="true" />}
              </>
            )}
            {hasOwn && (
              <Text as="span" textStyle="t3Regular" color="fg.neutralMuted">
                {priceLabel(sum)}
              </Text>
            )}
          </span>
        </span>
        <span className="day-group__chev" aria-hidden="true">
          {GlyphChevronDown}
        </span>
      </button>
      {selected && (
        <ul className="day-group__books">
          {books.map((b, k) => (
            <li key={b.id}>
              <button type="button" className="day-book" style={stagger(k, "d1", "d2")} data-selected={pickedId === b.id ? "" : undefined} aria-current={pickedId === b.id ? "true" : undefined} data-testid={k === 0 ? "history-book-first" : b.id === oneLinerId ? "history-book-one-liner" : undefined} onClick={() => onOpenBook(b)}>
                <Cover book={b} className="day-book__cover" eager />
                <span className="day-book__txt">
                  <Text as="span" textStyle="t5Bold" color="fg.neutral" maxLines={1}>
                    {b.title}
                  </Text>
                  <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                    {b.author}
                  </Text>
                  <span className="day-book__status">
                    <Text as="span" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                      {rowStatus(b)}
                    </Text>
                    <RecordMark present={!!currentOneLiner(b) || hasCurrentMemo(b)} />
                  </span>
                </span>
                <Text as="span" className="num day-book__price" textStyle="t3Medium" color="fg.neutral">
                  {priceLabel(b.price)}
                </Text>
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
