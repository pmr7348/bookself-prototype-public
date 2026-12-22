import { ActionButton, Text } from "@seed-design/react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { t } from "../../../lib/content";
import { stagger } from "../../../lib/stagger";
import { memoMeta } from "../../../lib/memoMeta";
import type { Memo } from "../../../lib/types";
import { MarkedText } from "../MemoFeedGroup/MarkedText";
import { GlyphQuoteMark } from "../../../lib/glyphs";
import "./QuoteCard.css";

type Props = {
  quote: Memo;
  /** 이 문장을 고치던 쓰던 글이 이 기기에 있다 */
  hasDraft?: boolean;
  /** 지난 기록 — 눌림 · 포인터 없음 · 더보기만 */
  readOnly?: boolean;
  highlighted?: boolean;
  entering?: boolean;
  expanded: boolean;
  onToggle: () => void;
  onPress?: () => void;
  index?: number;
  markTerms?: string[];
  /** 카드 읽어 주는 이름의 키(메모 목록 화면 한 곳의 범위) */
  scope: string;
  ariaKey: string;
};

const DOT = String.fromCharCode(0xb7);

/** 문장 카드 — 메모 카드와 같은 면 · 모서리에 인용 모양(큰 인용 부호 + 굵기 medium 문장 + 구분선 뒤 내 생각) (design-rules 0-14e) */
export function QuoteCard({ quote, hasDraft = false, readOnly = false, highlighted = false, entering = false, expanded, onToggle, onPress, index = 0, markTerms, scope, ariaKey }: Props) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const measure = () => {
      if (expanded) {
        const lh = parseFloat(getComputedStyle(el).lineHeight) || 0;
        setOverflow(lh > 0 && el.scrollHeight > lh * 5 + 1);
        return;
      }
      setOverflow(el.scrollHeight - el.clientHeight > 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, quote.body, quote.thought]);
  const meta = memoMeta(scope, quote);
  const press = !readOnly && onPress;
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPress?.();
    }
  };
  const preview = quote.body.replace(/\s+/g, " ").slice(0, 24);
  const aria = t(`${scope}.${ariaKey}`, { preview, chapter: meta.chapter ?? "", page: quote.page ?? "" });
  return (
    <li className="quote-card" data-flip={quote.id} data-highlight={highlighted ? "" : undefined} data-entering={entering ? "" : undefined} style={stagger(Math.min(index, 8))} data-testid={`memo-card-${quote.id}`}>
      <div className="quote-card__face" data-press={press ? "" : undefined} data-testid={highlighted ? "quote-card-highlight" : undefined} {...(press ? { role: "button", tabIndex: 0, onClick: onPress, onKeyDown: onKey, "aria-label": aria } : {})}>
        <span className="quote-card__mark" aria-hidden="true">
          {GlyphQuoteMark}
        </span>
        <div ref={bodyRef} className="quote-card__text" data-expanded={expanded ? "" : undefined} data-testid="quote-card-body">
          <Text as="p" className="quote-card__quote" textStyle="t5Medium" color={readOnly ? "fg.neutralMuted" : "fg.neutral"}>
            {markTerms?.length ? <MarkedText text={quote.body} terms={markTerms} /> : quote.body}
          </Text>
          {quote.thought && (
            <>
              <hr className="quote-card__rule" aria-hidden="true" />
              <Text as="p" className="quote-card__thought" textStyle="t3Regular" color="fg.neutralMuted" data-testid="quote-card-thought">
                {markTerms?.length ? <MarkedText text={quote.thought} terms={markTerms} /> : quote.thought}
              </Text>
            </>
          )}
        </div>
        {overflow && (
          <span className="quote-card__expand-slot">
            <ActionButton
              variant="ghost"
              size="xsmall"
              className="quote-card__expand"
              aria-expanded={expanded}
              data-testid="memo-expand"
              onClick={(e) => {
                e.stopPropagation();
                onToggle();
              }}
            >
              {t(expanded ? "screens.memo-list.default.card-collapse" : "screens.memo-list.default.card-expand")}
            </ActionButton>
          </span>
        )}
        <div className="quote-card__meta">
          {hasDraft && (
            <span className="quote-card__draft" data-testid="memo-card-draft-mark">
              {t("screens.memo-list.default.card-draft-mark")}
            </span>
          )}
          <Text as="span" className="quote-card__date" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-card-meta">
            {meta.chapter ? (
              <>
                {meta.pre}
                <span className="quote-card__chapter">{meta.chapter}</span>
                {meta.post.split("·").map((s) => s.trim()).filter(Boolean).length > 0 && <span className="quote-card__dot">{DOT}</span>}
                {meta.post.split("·").map((s) => s.trim()).filter(Boolean).map((part, i, arr) => (
                  <span key={part} className="quote-card__rest">
                    {part}
                    {i < arr.length - 1 && <span className="quote-card__dot">{DOT}</span>}
                  </span>
                ))}
              </>
            ) : (
              meta.text
            )}
          </Text>
        </div>
      </div>
    </li>
  );
}
