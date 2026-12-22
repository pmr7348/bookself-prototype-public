import { ActionButton, Icon, ResponsiveDialog, Text, TextField } from "@seed-design/react";
import { useEffect, useMemo, useState } from "react";
import { QuoteBookRow } from "../../../components/custom/QuoteBookRow/QuoteBookRow";
import { t } from "../../../lib/content";
import { GlyphClose } from "../../../lib/glyphs";
import type { Book } from "../../../lib/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 문장을 남길 수 있는 책(읽는 중 · 읽음 · 없지만 읽음 · 대여중) */
  books: Book[];
  currentId: string | null;
  scope: string;
  onPick: (id: string) => void;
};

const norm = (s: string) => s.replace(/\s+/g, "").toLowerCase();

/** 빠른 담기 「담을 책」 고르기 시트 — 제목으로 찾고 한 번 눌러 고른다 (design-rules 0-14c) */
export function QuoteBookSheet({ open, onOpenChange, books, currentId, scope, onPick }: Props) {
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);
  const list = useMemo(() => {
    const k = norm(q);
    return k ? books.filter((b) => norm(b.title).includes(k)) : books;
  }, [books, q]);
  return (
    <ResponsiveDialog.Root open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialog.Backdrop />
      <ResponsiveDialog.Positioner>
        <ResponsiveDialog.Content data-testid="quote-book-sheet" className="qbook-sheet">
          <ResponsiveDialog.Handle />
          <ResponsiveDialog.CloseButton aria-label={t(`${scope}.book-sheet-close-aria`)}>
            <span aria-hidden="true">{GlyphClose}</span>
          </ResponsiveDialog.CloseButton>
          <ResponsiveDialog.Body>
            <div className="qbook-sheet__in">
              <ResponsiveDialog.Title className="qbook-sheet__title">{t(`${scope}.book-sheet-title`)}</ResponsiveDialog.Title>
              <TextField.Root variant="outline" size="large" value={q} onValueChange={setQ}>
                <TextField.Input type="search" autoComplete="off" spellCheck={false} placeholder={t(`${scope}.book-search-placeholder`)} aria-label={t(`${scope}.book-search-aria`)} data-testid="quote-book-search" />
                <ActionButton type="button" variant="ghost" size="small" layout="iconOnly" className="memo-edit__chapter-clear" data-on={q !== "" ? "" : undefined} aria-label={t("common.memo-search.clear-aria")} inert={q === ""} onPointerDown={(e) => e.preventDefault()} onClick={() => setQ("")} data-testid="quote-book-search-clear">
                  <Icon svg={GlyphClose} />
                </ActionButton>
              </TextField.Root>
              {list.length === 0 ? (
                <div className="qbook-sheet__empty" data-testid="quote-book-empty" role="status">
                  <Text as="p" textStyle="t5Bold" color="fg.neutral">
                    {t(`${scope}.book-empty-title`)}
                  </Text>
                  <Text as="p" textStyle="t4Regular" color="fg.neutralMuted">
                    {t(`${scope}.book-empty-description`)}
                  </Text>
                </div>
              ) : (
                <ul className="qbook-sheet__list">
                  {list.map((b, i) => (
                    <li key={b.id} data-testid={i === 0 ? "quote-book-option-first" : undefined}>
                      <QuoteBookRow part="option" book={b} current={b.id === currentId} scope={scope} onPress={() => onPick(b.id)} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </ResponsiveDialog.Body>
        </ResponsiveDialog.Content>
      </ResponsiveDialog.Positioner>
    </ResponsiveDialog.Root>
  );
}
