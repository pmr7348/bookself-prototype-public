import { Badge, Text } from "@seed-design/react";
import { stagger } from "../../../lib/stagger";
import { hasCurrentMemo } from "../../../lib/memo";
import { buyLinkOf, currentOneLiner, priceLabel, statusLabel } from "../../../lib/labels";
import { t } from "../../../lib/content";
import type { Book } from "../../../lib/types";
import { Cover } from "../BookCard/BookCard";
import { RecordMark } from "../BookCard/RecordMark";
import { ValueSwap } from "../../../lib/ValueSwap";
import { GridBuyButton } from "../GridBuyButton/GridBuyButton";
import "./BookGridCard.css";

/** 표지 아래 왼쪽 배지 — 독서 · 대여 상태 글자 + eBook 2D 아이콘(글자 대신). 읽기 전 · 종이책 · 살 책은 배지 없음. 평가는 격자에서 뺀다 */
export function gridStatusText(b: Book): string | null {
  return b.ownership && b.ownership !== "wish" && b.status && b.status !== "before" ? statusLabel(b.status) : null;
}

/** 배지의 접근성 이름 — 「상태 · eBook」 (기존 키 조합) */
export function gridBadgeText(b: Book): string | null {
  const parts: string[] = [];
  const st = gridStatusText(b);
  if (st) parts.push(st);
  if (b.format === "ebook") parts.push(t("screens.books.grid.ebook-badge"));
  return parts.length ? parts.join(" · ") : null;
}

type Props = { book: Book; index: number; selected: boolean; onOpen: () => void; testId?: string; leaving?: boolean; /** 방금 옮겨 온 책 강조 — 카드 뒤 덧면(design-rules 0-2e) */ lit?: "run" | "hold" };

/** 표지 격자 카드 — 표지 · 제목 1줄 · 저자(살 책은 정가) + 합친 배지 · 살 책은 구매 버튼. 카드 높이는 늘 같다 */
export function BookGridCard({ book, index, selected, onOpen, testId, leaving = false, lit }: Props) {
  const badge = gridBadgeText(book);
  const status = gridStatusText(book);
  const ebook = book.format === "ebook";
  const wish = book.ownership === "wish";
  const buy = wish ? buyLinkOf(book) : null;
  return (
    <li className="grid-card" data-flip={book.id} data-leaving={leaving ? "" : undefined} data-card={book.id} data-lit={lit} data-testid={lit ? "book-card-highlight" : undefined} data-wish={wish ? "" : undefined} style={stagger(Math.min(index, 8))}>
      <button type="button" className="grid-card__body" data-selected={selected ? "" : undefined} data-testid={testId} onClick={onOpen}>
        <span className="grid-card__media">
          <Cover book={book} className="grid-card__cover" flipId={book.id} eager={index < 9} />
          {badge && (
            <span className="grid-card__badge" role="img" aria-label={badge}>
              <Badge variant="solid" tone="neutral" size="medium" aria-hidden="true">
                {status && <span className="grid-card__status">{status}</span>}
                {ebook && <span className="grid-card__ebook" aria-hidden="true" />}
              </Badge>
            </span>
          )}
        </span>
        <span className="grid-card__info">
          <Text as="span" className="grid-card__title" textStyle="t3Bold" color="fg.neutral" maxLines={1}>
            {book.title}
          </Text>
          {wish ? (
            <Text as="span" className="grid-card__sub num" textStyle="t3Medium" color="fg.neutralMuted" maxLines={1}>
              {priceLabel(book.price)}
            </Text>
          ) : (
            // 저자 줄 오른쪽 끝에 「한 줄 평 있음」 표시 — 줄을 더하지 않아 카드 높이가 그대로다 (design-rules 1-13 E)
            <span className="grid-card__subrow">
              <Text as="span" className="grid-card__sub" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                {book.author}
              </Text>
              <RecordMark present={!!currentOneLiner(book) || hasCurrentMemo(book)} />
            </span>
          )}
          {buy && (
            <ValueSwap id={buy.dest} className="grid-card__storeswap">
              <Text as="span" className="grid-card__store" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1} aria-hidden="true" data-testid="card-store">
                {t(`screens.books.wish-tab.buy-link-store-${buy.dest}`)}
              </Text>
            </ValueSwap>
          )}
        </span>
      </button>
      {buy && <GridBuyButton index={Math.min(index, 8)} bookId={book.id} title={book.title} href={buy.href} destination={buy.dest} />}
    </li>
  );
}
