import { Badge, Text } from "@seed-design/react";
import { t } from "../../../lib/content";
import { ONE_LINER_ICON } from "../../../lib/icons";
import { RecordMark } from "./RecordMark";
import { stagger } from "../../../lib/stagger";
import { GlyphBook } from "../../../lib/glyphs";
import { RATING_ICON } from "../../../lib/icons";
import { hasCurrentMemo } from "../../../lib/memo";
import { badgesOf, currentOneLiner, hasPastRating, ownershipLabel, pastRatingAria, pastRatingTag, priceLabel, ratingLabel, showsCurrentRating, statusLabel } from "../../../lib/labels";
import type { Book } from "../../../lib/types";
import { DECORATIVE } from "../../../lib/decorative";
import "./BookCard.css";

/** 책 표지 — 모든 목록에서 같은 비율 · 같은 모서리 · 표지 없음 자리 이미지도 같은 모양. flipId: 목록 ↔ 격자 전환 때 표지가 옮겨 가는 표시 */
export function Cover({ book, className = "", eager = false, flipId }: { book: Pick<Book, "title" | "coverUrl">; className?: string; eager?: boolean; flipId?: string }) {
  return (
    <span className={`cover ${className}`} data-cover={flipId}>
      {book.coverUrl ? (
        <img {...DECORATIVE} src={book.coverUrl} width={400} height={580} loading={eager ? "eager" : "lazy"} decoding="async" />
      ) : (
        <span className="cover__none" aria-hidden="true">
          {GlyphBook}
        </span>
      )}
    </span>
  );
}

type Props = {
  book: Book;
  onOpen?: () => void;
  index?: number;
  selected?: boolean;
  /** 검색 · 등록 카드의 소유 상태 배지 · 안내 문구 */
  ownershipBadge?: string;
  hint?: string;
  testId?: string;
  /** 목록 ↔ 격자 전환 때 표지가 옮겨 가는 표시 (책 목록만) */
  flip?: boolean;
  /** 목록에서 빠지는 중 — 투명도 + 0.96 로 접히며 나간다 (design-rules 1-6) */
  leaving?: boolean;
  /** 방금 등록한 카드를 면으로 잠깐 강조(검색) — 배지 팝 */
  fresh?: boolean;
  /** 지금 읽는 중 목록(books.reading-now) — 독서 상태 배지 자리에 소유 배지(내 책 · 빌린 책) (design-rules 0-1e) */
  readingList?: boolean;
  /** 방금 옮겨 온 책 강조 — run: 나타남 d4 · 유지 d6 × 3 · 사라짐 d6 한 번 / hold: 상태 주소 캡처용 유지 구간 고정 (design-rules 0-2e) */
  lit?: "run" | "hold";
  /** 반납 기록 단계의 책 한 줄 — 누를 수 없고(눌림 · 호버 · 포커스 없음) 메타 줄이 없다 (design-rules 1-13 C 3) */
  readOnly?: boolean;
  /** 검색 「서재에 있는 책」 카드 — 배지 줄 아래 한 줄 평 글 줄(두 줄까지). 켜면 「한 줄 평 있음」 표시는 두지 않는다 (design-rules 1-13 D) */
  oneLinerLine?: boolean;
};

/** 박스 없는 책 행 — 표지(판 없음 · 폭 x14) + 제목 → 저자 → 메타 줄. 768 이상은 메타가 오른쪽 열로 간다 */
export function BookCard({ book, onOpen, index = 0, selected = false, ownershipBadge, hint, testId, flip = false, leaving = false, fresh = false, readingList = false, lit, readOnly = false, oneLinerLine = false }: Props) {
  // 소유 상태 배지와 같은 글자의 상태 배지는 한 번만 — 검색 결과의 「없지만 읽음」이 두 번 보이지 않게 (Q-17)
  const own = readingList && book.ownership ? ownershipLabel(book.ownership) : null;
  const badges = [...(own ? [own] : []), ...badgesOf(book).filter((label) => label !== ownershipBadge && !(readingList && book.status && label === statusLabel(book.status)))];
  // 평가: 읽음 · 없지만 읽음 = 지금 평가(아이콘) / 읽는 중 · 읽기 전에 남은 평가 = 지난 평가 태그(글자만 · 이모지 없음) — PQ-05
  const rating = book.rating;
  const current = showsCurrentRating(book);
  const past = hasPastRating(book);
  // 한 줄 평: 읽음 · 없지만 읽음 + 글이 있을 때만 (지난 한 줄 평 · 빌린 책 · 사고 싶은 책은 없다 — PRD)
  const oneLiner = currentOneLiner(book);
  const showMeta = !readOnly && (!!oneLiner && !oneLinerLine || badges.length > 0 || current || past || book.ownership === "wish" || !!ownershipBadge || !!hint);
  return (
    <li data-flip={flip ? book.id : undefined} data-leaving={leaving ? "" : undefined} data-fresh={fresh ? "" : undefined} data-card={book.id} data-lit={lit} data-testid={lit ? "book-card-highlight" : undefined} data-readonly={readOnly ? "" : undefined}>
      {(() => {
        const inner = (
          <>
            <Cover book={book} className="book-card__cover" eager={index < 6 || readOnly} flipId={flip ? book.id : undefined} />
            <span className="book-card__info">
              <Text as="span" className="book-card__title" textStyle="t5Bold" color="fg.neutral" maxLines={readOnly ? 2 : 1}>
                {book.title}
              </Text>
              <Text as="span" className="book-card__author" textStyle="t4Regular" color="fg.neutralMuted" maxLines={1}>
                {book.author}
              </Text>
              <Text as="span" className="book-card__pub num" textStyle="t3Regular" color="fg.neutralMuted" maxLines={1}>
                {book.publisher} {book.pubDate}
              </Text>
              {showMeta && (
                <span className="book-card__meta" data-row={ownershipBadge ? "" : undefined} data-past={past ? "" : undefined}>
                  {book.ownership === "wish" && (
                    <Text as="span" className="num" textStyle="t5Bold" color="fg.neutral">
                      {priceLabel(book.price)}
                    </Text>
                  )}
                  {ownershipBadge && (
                    <Badge variant="weak" tone="neutral" size="medium">
                      {ownershipBadge}
                    </Badge>
                  )}
                  {badges.map((label) => (
                    <Badge key={label} variant="weak" tone="neutral" size="medium">
                      {label}
                    </Badge>
                  ))}
                  {rating && current && (
                    <span className="book-card__rate">
                      <span className="book-card__rate-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: RATING_ICON[rating] }} />
                      <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                        {ratingLabel(rating)}
                      </Text>
                    </span>
                  )}
                  {rating && past && (
                    <Text as="span" className="book-card__past" textStyle="t3Regular" color="fg.neutralMuted" aria-label={pastRatingAria(rating)} data-testid="past-rating-tag">
                      {pastRatingTag(rating)}
                    </Text>
                  )}
                  {hint && (
                    <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                      {hint}
                    </Text>
                  )}
                  {!oneLinerLine && <RecordMark present={!!oneLiner || hasCurrentMemo(book)} />}
                </span>
              )}
              {oneLinerLine && oneLiner && (
                <span className="book-card__one" role="note" aria-label={t("common.one-liner.search-line-aria", { text: oneLiner })} data-testid="search-one-liner-line">
                  <span className="one-mark" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ONE_LINER_ICON }} />
                  <Text key={oneLiner} as="span" className="book-card__one-text" textStyle="t4Regular" color="fg.neutral" maxLines={2} aria-hidden="true">
                    {oneLiner}
                  </Text>
                </span>
              )}
            </span>
          </>
        );
        return readOnly ? (
          <div className="book-card book-card--readonly" data-testid={testId}>
            {inner}
          </div>
        ) : (
          <button type="button" className="book-card" data-selected={selected ? "" : undefined} data-testid={testId} style={stagger(Math.min(index, 12))} onClick={onOpen}>
            {inner}
          </button>
        );
      })()}
    </li>
  );
}
