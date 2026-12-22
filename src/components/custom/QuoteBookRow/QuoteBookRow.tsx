import { ActionButton, Text } from "@seed-design/react";
import { Cover } from "../BookCard/BookCard";
import { t } from "../../../lib/content";
import { GlyphCheck, GlyphChevronRight } from "../../../lib/glyphs";
import type { Book } from "../../../lib/types";
import "./QuoteBookRow.css";

type Props = {
  part: "row" | "option";
  book: Pick<Book, "id" | "title" | "coverUrl"> | null;
  current?: boolean;
  onPress: () => void;
  /** 읽어 주는 이름 · 보이는 글에 쓰는 문구의 키 범위(상태마다 같은 값이 따로 있다) */
  scope: string;
};

/** 빠른 담기 「담을 책」 한 줄(row) · 책 고르기 시트의 목록 행(option) — 같은 책 모양을 쓴다 (design-rules 0-14c) */
export function QuoteBookRow({ part, book, current = false, onPress, scope }: Props) {
  if (part === "row") {
    return (
      <div className="qbook-row" data-empty={book ? undefined : ""} data-testid="quote-book-row">
        {book ? (
          <>
            <div className="qbook-row__text">
              <Text as="span" textStyle="t3Medium" color="fg.neutralMuted">
                {t(`${scope}.book-row-label`)}
              </Text>
              <Text as="span" className="qbook-row__title" textStyle="t5Bold" color="fg.neutral" data-testid="quote-book-title">
                {book.title}
              </Text>
            </div>
            <ActionButton variant="ghost" size="small" aria-label={t(`${scope}.book-change-aria`, { title: book.title })} onClick={onPress} data-testid="quote-book-change">
              {t(`${scope}.book-change`)}
            </ActionButton>
          </>
        ) : (
          <button type="button" className="qbook-row__choose" aria-label={t(`${scope}.book-choose-aria`)} onClick={onPress} data-testid="quote-book-choose">
            <Text as="span" textStyle="t5Bold" color="fg.neutral">
              {t(`${scope}.book-choose`)}
            </Text>
            <span className="qbook-row__chev" aria-hidden="true">
              {GlyphChevronRight}
            </span>
          </button>
        )}
      </div>
    );
  }
  if (!book) return null;
  return (
    <button type="button" className="qbook-opt" aria-label={t(current ? `${scope}.book-option-current-aria` : `${scope}.book-option-aria`, { title: book.title })} aria-pressed={current} data-current={current ? "" : undefined} onClick={onPress} data-testid="quote-book-option">
      <Cover book={book} className="qbook-opt__cover" />
      <Text as="span" className="qbook-opt__title" textStyle="t5Regular" color="fg.neutral">
        {book.title}
      </Text>
      {current && (
        <span className="qbook-opt__mark" data-testid="quote-book-current-mark">
          <span aria-hidden="true">{GlyphCheck}</span>
          <Text as="span" textStyle="t3Medium" color="fg.neutral">
            {t(`${scope}.book-current-mark`)}
          </Text>
        </span>
      )}
    </button>
  );
}
