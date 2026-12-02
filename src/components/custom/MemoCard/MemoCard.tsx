import { ActionButton, Badge, Text } from "@seed-design/react";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { t } from "../../../lib/content";
import { stagger } from "../../../lib/stagger";
import { memoAriaKey, memoMeta } from "../../../lib/memoMeta";
import type { Memo } from "../../../lib/types";
import { MarkedText } from "../MemoFeedGroup/MarkedText";
import "./MemoCard.css";

type Props = {
  memo: Memo;
  /** 이 메모를 고치던 쓰던 글이 이 기기에 있다 */
  hasDraft?: boolean;
  /** 지난 메모 — 눌림 · 호버 · 포인터 · 포커스 이동 없음 · 더보기만 */
  readOnly?: boolean;
  highlighted?: boolean;
  /** 저장 · 되돌리기로 새로 들어온 카드 */
  entering?: boolean;
  expanded: boolean;
  onToggle: () => void;
  onPress?: () => void;
  index?: number;
  /** 메모 찾기에서 눌러 연 그 메모 — 찾은 낱말(소문자)을 본문 · 챕터에 같은 강조로 칠한다. 다른 메모에는 없다 (design-rules 0-10d) */
  markTerms?: string[];
};

/** 메모 카드 — 본문 5줄 접힘 + 「더보기 · 접기」 + 메타 한 줄(챕터 · 쪽수 · 날짜 · 챕터만 말줄임) + 「쓰던 글」 표시 + 저장 뒤 면 강조 (design-rules 1-15 C) */
/** 메타 항목 사이 구분점(값의 형식 — 문구 아님) */
const DOT = String.fromCharCode(0xb7);

export function MemoCard({ memo, hasDraft = false, readOnly = false, highlighted = false, entering = false, expanded, onToggle, onPress, index = 0, markTerms }: Props) {
  const bodyRef = useRef<HTMLParagraphElement>(null);
  const chapterRef = useRef<HTMLSpanElement>(null);
  // 접힌 모습에서 5줄을 넘는지 — 접힌 카드에만 「더보기」가 있다(펼친 뒤에도 「접기」로 되돌릴 수 있게 한 번 알면 유지)
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    // 접힌 모습은 잘린 만큼, 펼친 모습은 전문이 5줄을 넘는가로 본다 — 피드에서 펼친 채 열려도 5줄 이하면 「접기」가 없다 (design-rules 1-16 F)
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
  }, [expanded, memo.body]);
  const meta = memoMeta("screens.memo-list.default", memo);
  const press = !readOnly && onPress;
  const onKey = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPress?.();
    }
  };
  const preview = memo.body.replace(/\s+/g, " ").slice(0, 24);
  return (
    <li className="memo-card" data-flip={memo.id} data-highlight={highlighted ? "" : undefined} data-entering={entering ? "" : undefined} style={stagger(Math.min(index, 8))} data-testid={`memo-card-${memo.id}`}>
      <div
        className="memo-card__face"
        data-press={press ? "" : undefined}
        data-testid={highlighted ? "memo-card-highlight" : undefined}
        {...(press ? { role: "button", tabIndex: 0, onClick: onPress, onKeyDown: onKey, "aria-label": t(`screens.memo-list.default.${memoAriaKey(memo)}`, { preview, chapter: meta.chapter ?? "", page: memo.page ?? "" }) } : {})}
      >
        <Text as="p" ref={bodyRef} className="memo-card__body" textStyle="t5Regular" color={readOnly ? "fg.neutralMuted" : "fg.neutral"} data-expanded={expanded ? "" : undefined} data-testid="memo-card-body">
          {markTerms?.length ? <MarkedText text={memo.body} terms={markTerms} /> : memo.body}
        </Text>
        {overflow && (
          <span className="memo-card__expand-slot">
            <ActionButton
              variant="ghost"
              size="xsmall"
              className="memo-card__expand"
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
        <div className="memo-card__meta">
          {hasDraft && (
            <Badge variant="outline" tone="neutral" size="medium" className="memo-card__draft" data-testid="memo-card-draft-mark" aria-label={t("screens.memo-list.default.card-draft-mark-aria")}>
              {t("screens.memo-list.default.card-draft-mark")}
            </Badge>
          )}
          <Text as="span" className="memo-card__date" textStyle="t3Regular" color="fg.neutralMuted" data-testid="memo-card-meta">
            {meta.chapter ? (
              <>
                {meta.pre}
                {/* 구분점 「·」 은 앞 항목 끝에 붙는다 — 줄이 바뀌어도 새 줄은 글자로 시작한다 (design-rules 0-6h md2-08) */}
                {(() => {
                  const rest = meta.post.split("·").map((s) => s.trim()).filter(Boolean);
                  return (
                    <>
                      <span className="memo-card__item">
                        <span ref={chapterRef} className="memo-card__chapter" data-testid="memo-card-chapter">
                          {markTerms?.length ? <MarkedText text={meta.chapter} terms={markTerms} fit="line1" boxRef={chapterRef} /> : meta.chapter}
                        </span>
                        {rest.length > 0 && <span className="memo-card__dot">{DOT}</span>}
                      </span>
                      {rest.map((part, i) => (
                        <span key={part} className="memo-card__item memo-card__rest">
                          {part}
                          {i < rest.length - 1 && <span className="memo-card__dot">{DOT}</span>}
                        </span>
                      ))}
                    </>
                  );
                })()}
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
