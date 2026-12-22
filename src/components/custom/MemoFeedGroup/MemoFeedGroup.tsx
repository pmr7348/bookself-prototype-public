import { Badge, Skeleton, Text } from "@seed-design/react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { t } from "../../../lib/content";
import { dateLabel } from "../../../lib/dateLabel";
import { GlyphChevronDown, GlyphQuoteMark } from "../../../lib/glyphs";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { GROUP_FOLD_AT, GROUP_SHOWN, pad2, type FeedGroup } from "../../../lib/memoFeedGroups";
import { memoAriaKey, rowMeta } from "../../../lib/memoMeta";
import type { FeedMemo } from "../../../lib/types";
import { Cover } from "../BookCard/BookCard";
import { MarkedText } from "./MarkedText";
import "./MemoFeedGroup.css";

/** 새 줄 들어옴 지연이 붙는 최대 줄 수 (그 뒤는 같이) */
const ENTER_MAX = 6;

export type FeedSelected = { kind: "head" } | { kind: "row"; id: string } | null;

type Props = {
  group: FeedGroup;
  /** 이 화면에서 펼친 묶음인가 — 메모 목록에 갔다 와도 유지(화면이 쥐고 있다) */
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
  /** 태블릿 패널에 열린 것 — 머리 또는 줄 하나 */
  selected: FeedSelected;
  /** 이어 불러오기로 앞 묶음에 붙은 새 줄 → 들어오는 순서 */
  enterRows?: Map<string, number>;
  /** 새 묶음 면이 들어오는 순서 (없으면 움직임 없음) */
  enterGroup?: number;
  /** 4개 이하라 모두 보이던 묶음이 이어 붙어 5개 이상이 됨 — 더 보기 줄(「접기」)만 나타난다 */
  moreAppear?: boolean;
  /** 지워지는 중인 줄 · 묶음 전체 */
  leavingIds: Set<string>;
  leaving?: boolean;
  /** 줄 id → 겹침 열기가 누르는 testid */
  marks: Map<string, string>;
  headTestId?: string;
  /** 모의 데이터 첫 번째 여러 날 묶음의 표지 — 측정이 읽는다 (memo-feed-group-multiday) */
  multidayTestId?: string;
  onOpenRow: (item: FeedMemo) => void;
  onOpenBook: (group: FeedGroup) => void;
  /** search = 메모 찾기 결과 — 접지 않고(더 보기 · 접기 줄 없음) 찾은 낱말에 mark · 조각 · 줄임을 건다 (design-rules 0-10d) */
  mode?: "feed" | "search";
  /** 찾은 낱말(소문자) — mode="search" 일 때만 */
  terms?: string[];
  /** 가려진 보기(검색 중의 피드) — 같은 testid 가 둘 겹치지 않게 testid 를 달지 않는다 */
  quiet?: boolean;
};

/** 스크롤하는 가장 가까운 조상 */
function scroller(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

/** 줄 메타의 챕터 — 말줄임 칸이다. 메모 찾기에서는 걸린 낱말이 말줄임에 가려지면 낱말이 보이게 앞을 줄인다 (design-rules 0-10d) */
function ChapterText({ text, terms }: { text: string; terms: string[] }) {
  const box = useRef<HTMLSpanElement>(null);
  return (
    <span ref={box} className="mfg__chapter">
      {terms.length ? <MarkedText text={text} terms={terms} fit="line1" boxRef={box} /> : text}
    </span>
  );
}

/**
 * 모아 보기 묶음 한 면 — 머리(작은 표지 + 책 제목 + 오른쪽 끝 월.일 + 읽기 전이면 「지난 메모」) + 메모 줄들(옅은 선으로 갈림) + 5개 이상이면 앞 3개 + 「n개 더 보기 / 접기」 줄.
 * 머리를 누르면 그 책의 메모 목록이 맨 위에서, 줄을 누르면 그 메모 위치에서 열린다 (design-rules 0-8b · 0-8c).
 */
export function MemoFeedGroup({ group, expanded, onExpandedChange, selected, enterRows, enterGroup, moreAppear = false, leavingIds, leaving = false, marks, headTestId, multidayTestId, onOpenRow, onOpenBook, mode = "feed", terms = [], quiet = false }: Props) {
  const { book, rows, past } = group;
  const searching = mode === "search";
  /** 조각으로 줄여 그린 줄 — 그 줄에 memo-search-card-long 을 단다 */
  const [cutRows, setCutRows] = useState<Set<string>>(new Set());
  const titleBox = useRef<HTMLSpanElement>(null);
  // 메모 찾기 결과는 묶음을 접지 않는다 — 찾은 메모가 숨지 않게 (design-rules 0-10d · usability:이해가능성)
  const folded = !searching && rows.length >= GROUP_FOLD_AT;
  const hidden = rows.length - GROUP_SHOWN;
  const open = !folded || expanded;
  const shown = open ? rows : rows.slice(0, GROUP_SHOWN);
  const rowsId = useId();
  const moreRef = useRef<HTMLButtonElement>(null);
  const icoRef = useRef<HTMLSpanElement>(null);
  const hintId = useId();
  /** 펼침 표시의 옛 왼쪽 자리 — 글자 길이가 바뀌어 옮겨 가는 만큼 transform 으로 이어 보인다 (design-rules 0-9b) */
  const icoLeft = useRef<number | null>(null);
  /** 펼치는 동안 힌트가 투명도로 먼저 사라진다 · 접은 뒤에는 위 줄 사라짐이 끝난 다음 다시 나타난다 */
  const [hintOut, setHintOut] = useState(false);
  const [hintBack, setHintBack] = useState(false);
  /** 이 묶음에서 펼침 · 접기를 눌러 본 뒤에만 글자 교차 페이드가 켜진다(처음 그릴 때는 움직임 없음) */
  const [toggled, setToggled] = useState(false);
  const hintTimer = useRef<number | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  /** 펼치기로 들어오는 줄이 시작되는 자리 — 펼친 직후에만 줄이 하나씩 들어온다 */
  const [reveal, setReveal] = useState<number | null>(null);
  const [collapsing, setCollapsing] = useState(false);
  /** 펼친 · 접은 뒤 해야 할 일 (포커스 · 스크롤 보정) */
  const after = useRef<{ kind: "reveal" } | { kind: "collapse"; top: number } | null>(null);
  const timer = useRef<number | null>(null);

  // 머리 날짜 — 하루뿐이면 「11.30」 · 여러 날이면 범위 「11.25–11.30」(오래된 날–최근 날 · 날짜는 줄지 않고 제목이 먼저 줄어든다 · design-rules 0-9a)
  const { month, startDay, endDay, multiday } = group;
  const date = multiday
    ? t("common.memo-feed.group-date-range", { month: pad2(month), startDay: pad2(startDay), endDay: pad2(endDay) })
    : t("common.memo-feed.group-date", { month: pad2(month), day: pad2(endDay) });
  const dateName = multiday ? t("common.memo-feed.group-date-range-aria", { month, startDay, endDay }) : t("common.date.short-aria", { month, day: endDay });
  const groupName = t("common.memo-feed.group-aria", { title: book.title, date: dateName });
  const headName = t(`common.memo-feed.group-head-aria${past ? "-past" : ""}`, { title: book.title, date: dateName });
  // 이어 불러오기 · 지우기로 한 날 ↔ 여러 날이 바뀌면 머리 글자만 교차 페이드한다
  const wasMulti = useRef(multiday);
  const dateSwap = wasMulti.current !== multiday;
  useEffect(() => {
    wasMulti.current = multiday;
  }, [multiday]);
  /** 접힌 묶음의 힌트 — 숨은 첫 메모(4번째 줄) 본문 앞부분 (공백 · 줄바꿈은 한 칸) */
  const hintText = folded && rows[GROUP_SHOWN] ? t("common.memo-feed.group-more-hint", { preview: rows[GROUP_SHOWN].body.replace(/\s+/g, " ").trim().slice(0, 120) }) : "";

  useLayoutEffect(() => {
    const was = icoLeft.current;
    icoLeft.current = null;
    const ico = icoRef.current;
    if (was === null || !ico || motionOff()) return;
    const dx = was - ico.getBoundingClientRect().left;
    if (dx) ico.animate([{ translate: `${dx}px 0` }, { translate: "0 0" }], { duration: tokenMs("--seed-duration-d4", 200), easing: getComputedStyle(ico).getPropertyValue("--seed-timing-function-easing").trim() || "ease" });
  }, [expanded]);

  useLayoutEffect(() => {
    const todo = after.current;
    if (!todo) return;
    after.current = null;
    if (todo.kind === "reveal") {
      // 펼친 뒤 포커스는 새로 보인 첫 줄(4번째) — 붙은 월 머리에 가려지지 않게 scroll-padding-top 이 막는다
      listRef.current?.querySelectorAll<HTMLElement>(".mfg__row")[GROUP_SHOWN]?.focus({ preventScroll: true });
      return;
    }
    // 접은 뒤: 눌렀던 버튼이 화면에서 같은 자리에 남도록 같은 크기를 즉시 되감고 · 포커스는 그 자리 버튼에
    const btn = moreRef.current;
    if (!btn) return;
    const main = scroller(btn);
    const diff = btn.getBoundingClientRect().top - todo.top;
    if (main && diff) main.scrollTop += diff;
    btn.focus({ preventScroll: true });
  }, [expanded]);

  // 펼치기로 들어온 줄은 들어오는 동안 눌리지 않는다 — 「n개 더 보기」를 연달아 눌러도 같은 자리에 새로 생긴 줄이 눌려 메모 목록이 열리지 않게(들어오는 움직임이 끝나면 풀린다)
  useEffect(() => {
    if (reveal === null) return;
    const id = window.setTimeout(() => setReveal(null), motionOff() ? 0 : tokenMs("--seed-duration-d4", 200) + tokenMs("--seed-duration-d1", 50) * ENTER_MAX + 50);
    return () => window.clearTimeout(id);
  }, [reveal]);

  const toggle = () => {
    if (timer.current !== null) return;
    setToggled(true);
    if (!expanded) {
      after.current = { kind: "reveal" };
      icoLeft.current = icoRef.current?.getBoundingClientRect().left ?? null;
      setReveal(GROUP_SHOWN);
      if (!motionOff()) {
        setHintOut(true);
        if (hintTimer.current !== null) window.clearTimeout(hintTimer.current);
        hintTimer.current = window.setTimeout(() => setHintOut(false), tokenMs("--seed-duration-d2", 100));
      }
      onExpandedChange(true);
      return;
    }
    const top = moreRef.current?.getBoundingClientRect().top ?? 0;
    const finish = () => {
      timer.current = null;
      after.current = { kind: "collapse", top };
      icoLeft.current = icoRef.current?.getBoundingClientRect().left ?? null;
      setHintBack(true);
      setCollapsing(false);
      setReveal(null);
      onExpandedChange(false);
    };
    if (motionOff()) {
      finish();
      return;
    }
    // 4번째부터 줄이 투명도 1 → 0 + 위로 x1 로 사라진 뒤 떼어낸다(d3 · exit)
    setCollapsing(true);
    timer.current = window.setTimeout(finish, tokenMs("--seed-duration-d3", 150));
  };

  const isRowSel = (id: string) => selected?.kind === "row" && selected.id === id;

  return (
    <section
      className="mfg"
      role="group"
      aria-label={groupName}
      data-testid={quiet ? undefined : (multidayTestId ?? "memo-feed-group")}
      data-flip={group.key}
      data-multiday={multiday ? "" : undefined}
      data-entering={enterGroup !== undefined ? "" : undefined}
      data-leaving={leaving ? "" : undefined}
      style={enterGroup !== undefined ? ({ animationDelay: `calc(${Math.min(enterGroup, 2)} * var(--seed-duration-d1))` } as CSSProperties) : undefined}
    >
      <button
        type="button"
        className="mfg__head"
        data-selected={selected?.kind === "head" ? "" : undefined}
        aria-current={selected?.kind === "head" ? "true" : undefined}
        aria-label={headName}
        onClick={() => onOpenBook(group)}
        data-testid={quiet ? undefined : headTestId}
        data-group-head={group.key}
      >
        <Cover book={book} className="mfg__cover" />
        <span className="mfg__head-txt">
          <span className="mfg__head-line">
            <Text as="span" ref={titleBox} className="mfg__title" textStyle="t4Medium" color="fg.neutral" data-testid="memo-feed-group-title">
              {searching ? <MarkedText text={book.title} terms={terms} fit="line1" boxRef={titleBox} /> : book.title}
            </Text>
            {past && (
              <Badge variant="outline" tone="neutral" size="medium" className="mfg__past" data-testid="memo-feed-past-mark">
                {t("common.memo-feed.past-mark")}
              </Badge>
            )}
            {multiday ? (
              <Text as="span" className="mfg__date" data-swap={dateSwap ? "" : undefined} textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-feed-group-date" key="range">
                <span aria-hidden="true">{date}</span>
                <span className="sr-only">{dateName}</span>
              </Text>
            ) : (
              <Text as="span" className="mfg__date" data-swap={dateSwap ? "" : undefined} textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-feed-group-date" key="one">
                {date}
              </Text>
            )}
          </span>
        </span>
      </button>
      <ul className="mfg__rows" id={rowsId} ref={listRef}>
        {shown.map((m, i) => {
          // 여러 날 묶음에서만 줄 메타 끝에 쓴 날이 붙는다 — 한 날 묶음은 머리에 이미 있다 (design-rules 0-9a)
          const day = multiday ? dateLabel(m.writtenAt, { withYear: false }) : null;
          const meta = rowMeta(m, day?.text);
          const preview = m.body.replace(/\s+/g, " ").slice(0, 24);
          const isQuote = m.kind === "quote";
          const ariaKey = memoAriaKey(m, { row: true, past, day: multiday });
          const aria = t(`common.memo-feed.${isQuote ? `quote-${ariaKey}` : ariaKey}`, { preview, page: m.page ?? "", chapter: meta?.chapter ?? "", date: day?.aria ?? "" });
          const joined = enterRows?.get(m.id);
          const revealed = reveal !== null && i >= reveal;
          const order = revealed ? Math.min(i - GROUP_SHOWN, ENTER_MAX - 1) : joined !== undefined ? Math.min(joined, ENTER_MAX - 1) : undefined;
          return (
            <li
              key={m.id}
              className="mfg__item"
              data-flip={m.id}
              data-enter={order !== undefined ? "" : undefined}
              data-reveal={revealed ? "" : undefined}
              data-out={collapsing && i >= GROUP_SHOWN ? "" : undefined}
              data-leaving={leavingIds.has(m.id) ? "" : undefined}
              style={order !== undefined ? ({ animationDelay: `calc(${order} * var(--seed-duration-d1))` } as CSSProperties) : undefined}
            >
              <button type="button" className="mfg__row" data-selected={isRowSel(m.id) ? "" : undefined} aria-current={isRowSel(m.id) ? "true" : undefined} aria-label={aria} onClick={() => onOpenRow(m)} data-testid={quiet ? undefined : (marks.get(m.id) ?? (cutRows.has(m.id) ? "memo-search-card-long" : undefined))} data-memo-id={m.id} data-quote={isQuote ? "" : undefined}>
                {isQuote && (
                  <span className="mfg__qmark" aria-hidden="true">
                    {GlyphQuoteMark}
                  </span>
                )}
                <Text as="span" className="mfg__body" textStyle="t5Regular" color="fg.neutral" data-testid="memo-feed-card-body" data-search={searching ? "" : undefined}>
                  {searching ? (
                    <MarkedText
                      text={m.body}
                      terms={terms}
                      fit="line3"
                      onCut={(on) =>
                        setCutRows((c) => {
                          if (c.has(m.id) === on) return c;
                          const n = new Set(c);
                          if (on) n.add(m.id);
                          else n.delete(m.id);
                          return n;
                        })
                      }
                    />
                  ) : (
                    m.body.replace(/\s+/g, " ")
                  )}
                </Text>
                {isQuote && m.thought && (
                  <Text as="span" className="mfg__thought" textStyle="t3Regular" color="fg.neutralMuted" aria-label={t("common.record.thought-aria", { thought: m.thought })} data-testid="memo-feed-card-thought">
                    {searching ? <MarkedText text={m.thought} terms={terms} fit="line1" /> : m.thought.replace(/\s+/g, " ")}
                  </Text>
                )}
                {meta && (
                  <Text as="span" className="mfg__meta" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-feed-card-meta">
                    {meta.parts.map((p, k) =>
                      p.kind === "chapter" ? (
                        <ChapterText key={k} text={p.text} terms={searching ? terms : []} />
                      ) : p.kind === "date" ? (
                        <span key={k} className="mfg__rowdate" data-testid="memo-feed-card-date">
                          {p.text}
                        </span>
                      ) : (
                        <span key={k} className="mfg__rest">
                          {p.text}
                        </span>
                      ),
                    )}
                  </Text>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {folded && (
        <button
          ref={moreRef}
          type="button"
          className="mfg__more"
          aria-expanded={expanded}
          aria-controls={rowsId}
          aria-describedby={!expanded && hintText ? hintId : undefined}
          aria-label={expanded ? t("common.memo-feed.group-less-aria", { title: book.title }) : t("common.memo-feed.group-more-aria", { count: hidden, title: book.title })}
          data-appear={moreAppear ? "" : undefined}
          data-testid="memo-feed-group-more"
          onClick={toggle}
        >
          {/* 글자 → 펼침 표시 → 힌트 — 「글자 + 표시」가 한 덩어리로 앞에 서고 힌트는 그 뒤 낮은 무게 인용 글이다 (design-rules 0-9b) */}
          <Text as="span" className="mfg__more-txt" key={expanded ? "less" : "more"} data-swap={toggled ? "" : undefined} textStyle="t4Medium" color="fg.neutralMuted">
            {expanded ? t("common.memo-feed.group-less") : t("common.memo-feed.group-more", { count: hidden })}
          </Text>
          <span ref={icoRef} className="mfg__more-ico" data-open={expanded ? "" : undefined} aria-hidden="true">
            {GlyphChevronDown}
          </span>
          {hintText && (!expanded || hintOut) && (
            <Text as="span" id={hintId} className="mfg__hint" textStyle="t3Regular" color="fg.neutralMuted" data-out={expanded ? "" : undefined} data-back={hintBack && !expanded ? "" : undefined} data-testid="memo-feed-group-more-hint">
              {hintText}
            </Text>
          )}
        </button>
      )}
    </section>
  );
}

/** 월 머리 자리 — 실제 월 머리와 같은 상자(위 x2 · 아래 x2) 안에 막대 하나 */
export function MemoFeedMonthSkeleton() {
  return (
    <div className="mfg-sk__month" aria-hidden="true">
      <Skeleton width="calc(var(--seed-dimension-x16) + var(--seed-dimension-x8))" height="lineHeight.t4" radius="8" />
    </div>
  );
}

function SkRow({ lines }: { lines: number }) {
  return (
    <li className="mfg__item mfg__item--sk">
      <div className="mfg__row mfg__row--sk">
        <span className="mfg-sk__body">
          <Skeleton width="100%" height="lineHeight.t5" radius="8" />
          {lines === 2 ? (
            <Skeleton width="70%" height="lineHeight.t5" radius="8" />
          ) : (
            <>
              <Skeleton width="92%" height="lineHeight.t5" radius="8" />
              <Skeleton width="60%" height="lineHeight.t5" radius="8" />
            </>
          )}
        </span>
        <span className="mfg-sk__meta">
          <Skeleton width="30%" height="lineHeight.t3" radius="8" />
        </span>
      </div>
    </li>
  );
}

/** 실제 묶음과 같은 모양의 자리표시 — 머리(표지 40 × 58 · 제목 · 날짜) + 줄 3개 (design-rules 0-8d · 불러온 뒤 자리가 튀지 않게) */
export function MemoFeedGroupSkeleton() {
  return (
    <div className="mfg mfg--sk" aria-hidden="true">
      <div className="mfg__head mfg__head--sk">
        <Skeleton className="mfg__cover" width="var(--seed-dimension-x7)" height="var(--seed-dimension-x10)" radius="8" />
        <span className="mfg__head-txt">
          <span className="mfg-sk__head-line">
            <Skeleton width="55%" height="lineHeight.t4" radius="8" />
            <Skeleton width="var(--seed-dimension-x10)" height="lineHeight.t3" radius="8" />
          </span>
        </span>
      </div>
      <ul className="mfg__rows">
        <SkRow lines={3} />
        <SkRow lines={2} />
        <SkRow lines={3} />
      </ul>
    </div>
  );
}

/** 이어 불러오는 자리 — 줄 모양 하나 (앞 묶음에 줄로 붙을 때와 같은 높이) */
export function MemoFeedRowSkeleton() {
  return (
    <div className="mfg mfg--sk mfg--sk-more" aria-hidden="true">
      <ul className="mfg__rows">
        <SkRow lines={3} />
      </ul>
    </div>
  );
}
