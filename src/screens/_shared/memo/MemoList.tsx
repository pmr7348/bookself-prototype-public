import { ActionButton, Menu, Portal, Skeleton, Text } from "@seed-design/react";
import { useEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { GlyphCheck, GlyphChevronDown, GlyphChevronRight } from "../../../lib/glyphs";
import { useFlip } from "../../../lib/hooks";
import { MEMO_ICON } from "../../../lib/icons";
import { dottedDate, sortMemos, type MemoSort } from "../../../lib/memo";
import { draftStore, type Draft } from "../../../lib/memoDraft";
import { useOverlayBack } from "../../../lib/router";
import type { Memo } from "../../../lib/types";
import { ListSourceNote } from "../../../components/custom/ListSourceNote/ListSourceNote";
import { EmptyState } from "../../../components/custom/EmptyState/EmptyState";
import { MemoCard } from "../../../components/custom/MemoCard/MemoCard";
import { QuoteCard } from "../../../components/custom/QuoteCard/QuoteCard";
import { RecordKindChipRow, type RecordKind } from "../../../components/custom/RecordKindChipRow/RecordKindChipRow";
import { memoAriaKey } from "../../../lib/memoMeta";
import { quoteEnabled } from "../../../lib/quote";
import { StateIllustration } from "../../../components/custom/StateIllustration/StateIllustration";
import { StickyHead } from "../../../components/custom/StickyHead/StickyHead";
import { StickyActionBar } from "../../../components/custom/StickyActionBar/StickyActionBar";

const L = "screens.memo-list";

type Props = {
  bookId: string;
  status: "loading" | "ok" | "error";
  memos: Memo[];
  /** 읽기 전 책의 지난 메모 — 읽기만 */
  past: boolean;
  sort: MemoSort;
  onSort: (s: MemoSort) => void;
  expanded: Set<string>;
  onToggle: (id: string) => void;
  highlightId: string | null;
  enteringId: string | null;
  /** 이 책의 새 메모 쓰던 글 (있을 때만) */
  newDraft: Draft | null;
  /** 고치던 메모의 쓰던 글이 있는 메모 id */
  editDrafts: Set<string>;
  onWrite: () => void;
  onOpen: (id: string) => void;
  onRetry: () => void;
  writeRef: React.RefObject<HTMLButtonElement | null>;
  /** 태블릿 패널 — 머리 줄(정렬 글자 · 메모 n개)이 스크롤해도 위에 붙는다 (design-rules 0-9k) */
  sticky?: boolean;
  /** 본문이 스크롤돼 바 밑으로 들어가는가 */
  onScrolled: (scrolled: boolean) => void;
  /** 메모 찾기에서 열었다 — 그 메모(markId)의 찾은 낱말에 강조를 칠한다 */
  markTerms?: string[];
  markId?: string;
  /** 기록 종류 칩 — 전체 · 책 속 문장 · 내 메모 (design-rules 0-14e) */
  kind?: RecordKind;
  onKind?: (k: RecordKind) => void;
  /** 「문장 담기」 — 문장 모드로 입력을 연다 */
  onWriteQuote?: () => void;
  /** 「사진으로 문장 담기」 — 문장 모드 입력을 사진 흐름과 함께 연다 */
  onPhoto?: () => void;
};

/** 쓰던 메모 줄 — 새 메모 쓰던 글이 있을 때만 · 목록 맨 위 · 정렬과 무관 (design-rules 1-15 C) */
function DraftRow({ draft, onOpen }: { draft: Draft; onOpen: () => void }) {
  const days = draftStore.daysLeft(draft);
  const date = dottedDate(draft.updatedAt);
  const metaKey = days === 0 ? "draft-row-meta-today" : days <= 3 ? "draft-row-meta-expiring" : "draft-row-meta";
  const first = (draft.body.trim() ? draft.body : draft.quote?.trim() ? draft.quote : (draft.thought ?? "")).split(/\r?\n/).find((l) => l.trim()) ?? "";
  return (
    <button type="button" className="memo-draft-row" onClick={onOpen} aria-label={t(`${L}.draft-line.draft-row-aria`)} data-testid="memo-draft-row">
      <span className="memo-draft-row__top">
        <span className="memo-draft-row__ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: MEMO_ICON.draft }} />
        <Text as="span" className="memo-draft-row__label" textStyle="t5Medium" color="fg.neutral">
          {t(`${L}.draft-line.draft-row-label`)}
        </Text>
        <span className="memo-draft-row__chev" aria-hidden="true">
          {GlyphChevronRight}
        </span>
      </span>
      <span className="memo-draft-row__bottom">
        <Text as="span" className="memo-draft-row__first" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-draft-row-first">
          {first}
        </Text>
        <Text as="span" className="memo-draft-row__meta" textStyle="t3Regular" color="fg.neutralMuted" data-testid="draft-row-meta">
          {t(`${L}.draft-line.${metaKey}`, { date, days })}
        </Text>
      </span>
    </button>
  );
}

function ListSkeleton() {
  return (
    <div className="memo-skeleton" role="status" aria-label={t(`${L}.loading.status`)} data-testid="memo-list-loading">
      <div className="memo-skeleton__head">
        <Skeleton width="var(--seed-dimension-x16)" height="lineHeight.t3" radius="8" />
        <Skeleton width="var(--seed-dimension-x14)" height="lineHeight.t3" radius="8" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="memo-skeleton__card" aria-hidden="true">
          <Skeleton width="100%" height="lineHeight.t5" radius="8" />
          <Skeleton width="92%" height="lineHeight.t5" radius="8" />
          <Skeleton width="60%" height="lineHeight.t5" radius="8" />
          <Skeleton width="30%" height="lineHeight.t3" radius="8" />
        </div>
      ))}
    </div>
  );
}

/**
 * 정렬 = 버튼에 붙어 열리는 드롭다운 메뉴 (SEED Menu · md-13 · design-rules 1-15 D).
 * 위치 bottom-end(오른쪽 끝이 머리 줄 기준선) · 폭 192 · 항목 48 · 딤 없음 · 열리면 ∨ 가 돌아 ∧.
 * 바깥을 처음 누르면 메뉴만 닫히고 그 누름은 뒤 요소에 전달되지 않는다 · Esc · 뒤로는 메뉴만 닫고 포커스가 버튼으로 돌아온다 · 열면 지금 값 항목에 포커스.
 */
function SortMenu({ sort, onPick }: { sort: MemoSort; onPick: (s: MemoSort) => void }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // 뒤로 — 메뉴만 닫고 포커스를 버튼으로
  useOverlayBack(open, () => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  });
  // 열면 지금 값 항목에 포커스 (메뉴가 자리를 잡은 다음 프레임)
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => contentRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open]);
  const label = t(`${L}.default.sort-label-${sort}`);
  return (
    <Menu.Root
      open={open}
      onOpenChange={(o) => setOpen(o)}
      size="medium"
      placement="bottom-end"
      gutter={4}
      overflowPadding={8}
    >
      <Menu.Trigger asChild>
        <ActionButton ref={triggerRef} variant="ghost" size="small" className="memo-sort-btn" aria-label={t(`${L}.default.sort-button-aria`, { sort: label })} data-testid="memo-sort-button">
          <span className="memo-sort-btn__txt" data-sort={sort} data-testid="memo-sort-current">
            {t(`${L}.default.sort-button`, { sort: label })}
          </span>
          <span className="memo-sort-btn__chev" aria-hidden="true">
            {GlyphChevronDown}
          </span>
        </ActionButton>
      </Menu.Trigger>
      {/* 바깥을 처음 누르면 메뉴만 닫히고 그 누름은 뒤 요소(카드 · 더보기 · 메모 쓰기)에 전달되지 않는다 — 딤 없는 투명한 막이 누름을 받는다 */}
      {open && <Portal><div className="memo-sort__catcher" data-testid="memo-sort-catcher" /></Portal>}
      <Menu.Positioner>
        <Menu.Content ref={contentRef} className="memo-sort__menu" aria-label={t(`${L}.default.sort-sheet-title`)} data-testid="memo-sort-sheet">
          <Menu.ScrollArea className="memo-sort__area">
          {(["recent", "position"] as const).map((s) => (
            <Menu.Item key={s} role="menuitemradio" aria-checked={sort === s} data-checked={sort === s ? "" : undefined} className="memo-sort__item" onClick={() => sort !== s && onPick(s)} data-testid={`memo-sort-option-${s}`}>
              <Menu.ItemBody>
                <Menu.ItemLabel className="memo-sort__label" data-on={sort === s ? "" : undefined}>
                  {t(`${L}.default.sort-option-${s}`)}
                </Menu.ItemLabel>
              </Menu.ItemBody>
              <span className="memo-sort__check" aria-hidden="true">
                {sort === s && GlyphCheck}
              </span>
            </Menu.Item>
          ))}
          </Menu.ScrollArea>
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  );
}

/** 메모 목록 본문 + 아래 고정 「메모 쓰기」 (design-rules 1-15 C · D) */
export function MemoListBody({ bookId, status, memos, past, sort, onSort, expanded, onToggle, highlightId, enteringId, newDraft, editDrafts, onWrite, onOpen, onRetry, writeRef, onScrolled, sticky = false, markTerms, markId, kind = "all", onKind, onWriteQuote, onPhoto }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const filter: RecordKind = quoteEnabled ? kind : "all";
  const hasQuotes = quoteEnabled && memos.some((m) => m.kind === "quote");
  const visible = filter === "all" ? memos : memos.filter((m) => (filter === "quote") === (m.kind === "quote"));
  const shown = sortMemos(visible, sort);
  useFlip(listRef, `${shown.map((m) => m.id).join()}|${[...expanded].join()}|${sort}|${filter}`, bookId, true, ".memo-card, .quote-card");
  const hasList = status === "ok" && memos.length > 0;
  const filterEmpty = hasList && visible.length === 0;
  const chips = quoteEnabled && hasList && !!onKind;
  const countKey = past
    ? filter === "quote" ? "past-records.count-quote" : filter === "all" && hasQuotes ? "past-records.count-all" : hasQuotes ? "past-records.count" : "past-memos.count"
    : filter === "quote" ? "with-quotes.count-quote" : filter === "all" && hasQuotes ? "with-quotes.count-all" : "default.count";
  const emptyDraft = status === "ok" && memos.length === 0 && !!newDraft && !past;

  let body;
  if (status === "loading") body = <ListSkeleton />;
  else if (status === "error")
    body = (
      <EmptyState testId="memo-list-error" className="memo-empty" art={<StateIllustration art="state--error" />} title={t(`${L}.error.title`)} description={t(`${L}.error.description`)}>
        <ActionButton variant="brandSolid" size="large" onClick={onRetry} data-testid="memo-retry">
          {t(`${L}.error.retry`)}
        </ActionButton>
      </EmptyState>
    );
  else if (!hasList)
    body = (
      <>
        {emptyDraft && newDraft && <DraftRow draft={newDraft} onOpen={newDraft.kind === "quote" && onWriteQuote ? onWriteQuote : onWrite} />}
        <EmptyState
          testId={emptyDraft ? "memo-list-empty-draft" : "memo-list-empty"}
          className="memo-empty"
          art={<StateIllustration art="memo-list--empty" />}
          title={t(`${L}.${emptyDraft ? "empty-draft" : "empty"}.title`)}
          description={t(`${L}.${emptyDraft ? "empty-draft" : "empty"}.description`)}
        >
          {quoteEnabled && !past && onPhoto && (
            <ActionButton variant="ghost" size="medium" onClick={onPhoto} data-testid="record-empty-quote-cta">
              {t(`${L}.${emptyDraft ? "empty-draft" : "empty"}.empty-quote-cta`)}
            </ActionButton>
          )}
        </EmptyState>
      </>
    );
  else
    body = (
      <>
        {past && (
          <Text as="p" className="memo-past-note" textStyle="t3Regular" color="fg.neutralMuted" aria-label={t(`${L}.past-memos.past-note-aria`)} data-testid="memo-past-note">
            {t(`${L}.past-memos.past-note`)}
          </Text>
        )}
        {chips && <RecordKindChipRow value={filter} onChange={onKind!} />}
        {chips && (
          <span className="sr-only" role="status" data-testid="record-filter-status">
            {t(`common.record-filter.status-${filter}`, { count: visible.length })}
          </span>
        )}
        {!past && newDraft && <DraftRow draft={newDraft} onOpen={newDraft.kind === "quote" && onWriteQuote ? onWriteQuote : onWrite} />}
        {filterEmpty && (
          <div className="memo-filter-empty" data-testid="record-filter-empty" role="status">
            <Text as="p" textStyle="t5Medium" color="fg.neutral">
              {t(`${L}.filter-${filter}-empty.title`)}
            </Text>
            <Text as="p" textStyle="t4Regular" color="fg.neutralMuted">
              {t(`${L}.filter-${filter}-empty.description`)}
            </Text>
            {!past && (
              <ActionButton variant="neutralOutline" size="medium" onClick={filter === "quote" ? onWriteQuote : onWrite} data-testid="record-filter-empty-cta">
                {t(`${L}.filter-${filter}-empty.empty-cta`)}
              </ActionButton>
            )}
          </div>
        )}
        {!filterEmpty && (() => {
          const headBody = (
            <>
              <Text as="span" textStyle="t4Medium" color="fg.neutral" data-testid="memo-count">
                {t(`${L}.${countKey}`, { count: visible.length })}
              </Text>
              {visible.length >= 2 && !past && <SortMenu sort={sort} onPick={onSort} />}
            </>
          );
          return sticky ? (
            <StickyHead className="memo-head memo-head--sticky" testId="memo-list-head">
              {headBody}
            </StickyHead>
          ) : (
            <div className="memo-head">{headBody}</div>
          );
        })()}
        {!filterEmpty && (
        <ul className="memo-cards" ref={listRef} key={filter} data-swap={chips && filter !== "all" ? "" : undefined} data-testid="memo-cards">
          {shown.map((m, i) =>
            m.kind === "quote" ? (
              <QuoteCard
                key={m.id}
                quote={m}
                index={i}
                readOnly={past}
                hasDraft={!past && editDrafts.has(m.id)}
                highlighted={highlightId === m.id}
                markTerms={markTerms && markId === m.id ? markTerms : undefined}
                entering={enteringId === m.id}
                expanded={expanded.has(m.id)}
                onToggle={() => onToggle(m.id)}
                onPress={() => onOpen(m.id)}
                scope={`${L}.${past ? "past-records" : "with-quotes"}`}
                ariaKey={`card-aria-${past ? "past-quote" : "quote"}${memoAriaKey(m).slice("card-aria".length)}`}
              />
            ) : (
            <MemoCard
              key={m.id}
              memo={m}
              index={i}
              readOnly={past}
              hasDraft={!past && editDrafts.has(m.id)}
              highlighted={highlightId === m.id}
              markTerms={markTerms && markId === m.id ? markTerms : undefined}
              entering={enteringId === m.id}
              expanded={expanded.has(m.id)}
              onToggle={() => onToggle(m.id)}
              onPress={() => onOpen(m.id)}
            />
            ),
          )}
        </ul>
        )}
        {/* 카드가 1개 이상인 모든 목록의 맨 아래 출처 글자 줄 — 스크롤 끝에 붙는다 (design-rules 1-16 H) */}
        <ListSourceNote />
      </>
    );

  const showBar = !past && status !== "error" && status !== "loading";
  return (
    <>
      <div className="memo-flow__body memo-list" onScroll={(e) => onScrolled(e.currentTarget.scrollTop > 0)} data-testid="memo-list-body" data-past={past ? "" : undefined} data-state={status === "ok" ? (hasList ? "list" : "empty") : status}>
        <div className="inset-column">{body}</div>
      </div>
      {showBar && (
        <StickyActionBar testId="memo-action-bar" className="memo-flow__bar">
          <ActionButton ref={writeRef} variant="brandSolid" size="large" onClick={filter === "quote" ? onWriteQuote : onWrite} data-testid="memo-write-button">
            {t(`${L}.${filter === "quote" ? "filter-quote" : "default"}.write-button`)}
          </ActionButton>
        </StickyActionBar>
      )}
      {!showBar && <div className="memo-flow__bar-space" aria-hidden="true" />}
    </>
  );
}
