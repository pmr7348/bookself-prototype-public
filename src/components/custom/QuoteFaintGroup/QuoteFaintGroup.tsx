import { Badge } from "@seed-design/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motionOff, tokenMs } from "../../../lib/hooks";
import { GlyphChevronDown, GlyphChevronUp } from "../../../lib/glyphs";
import "./QuoteFaintGroup.css";

type Props = {
  /** 어느 묶음인가 — faint: 흐리게 읽힌 조각 · header: 쪽 머리말 · 쪽수(QuoteHeaderGroup). 구조 · 모양 · 동작은 같고 testid 만 다르다 (design-rules 0-16e) */
  kind?: "faint" | "header";
  /** 접힌 머리의 왼쪽 글 — 「흐리게 읽힌 조각 n개」 */
  title: string;
  /** 머리 단추 이름(펼치기 · 접기 · 고른 조각 포함) */
  toggleAria: string;
  /** 묶음 이름(행 영역) */
  groupAria: string;
  /** 고른 조각 개수 */
  selectedCount: number;
  /** 접힌 머리 오른쪽 배지 글 · 읽는 이름 */
  countLabel: string;
  countAria: string;
  /** 펼친 때의 안내 한 줄 (없으면 두지 않음 — faint-only) */
  hint?: string;
  expanded: boolean;
  onToggle: () => void;
  /** 흐린 줄 행(읽은 순서) */
  children: ReactNode;
};

/**
 * 흐리게 읽힌 조각 묶음 — 머리 단추 + 행 영역만 가진 얇은 부품 (design-rules 0-15b ② ③).
 * 접어도 행을 지우지 않고 가려만 둔다(고른 상태 · 상태 줄 · 사진 띠 그대로) — 접힌 머리의 고른 개수가 숨은 선택을 알린다.
 */
export function QuoteFaintGroup({ kind = "faint", title, toggleAria, groupAria, selectedCount, countLabel, countAria, hint, expanded, onToggle, children }: Props) {
  const rowsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // 접히는 동안(투명도 1 → 0) 행은 아직 보인다 — 끝난 뒤 hidden
  const [closing, setClosing] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (expanded) {
      setClosing(false);
      // 머리가 목록 아래쪽 절반에 있으면 머리가 위로 오도록 부드럽게 — 포커스는 머리에 남는다
      const box = rootRef.current?.closest<HTMLElement>("[data-qfg-scroll]");
      const head = toggleRef.current;
      if (box && head) {
        const top = head.getBoundingClientRect().top - box.getBoundingClientRect().top;
        if (top > box.clientHeight / 2) box.scrollTo({ top: box.scrollTop + top, behavior: motionOff() ? "auto" : "smooth" });
      }
      return;
    }
    // 접힘 — 포커스가 행 안에 있었으면 머리 단추로
    if (rootRef.current?.querySelector("[role=group]")?.contains(document.activeElement)) toggleRef.current?.focus({ preventScroll: true });
    if (motionOff()) return;
    setClosing(true);
    const timer = window.setTimeout(() => setClosing(false), tokenMs("--seed-duration-d4", 200));
    return () => window.clearTimeout(timer);
  }, [expanded]);

  const shown = expanded || closing;
  return (
    <div ref={rootRef} className="qfg" data-expanded={expanded ? "" : undefined} data-testid={`quote-${kind}-group`}>
      <button type="button" ref={toggleRef} className="qfg__head" aria-expanded={expanded} aria-controls={rowsId} aria-label={toggleAria} onClick={onToggle} data-testid={`quote-${kind}-toggle`}>
        <span className="qfg__title">{title}</span>
        {!expanded && selectedCount > 0 && (
          <Badge variant="weak" tone="neutral" size="medium" className="qfg__count" aria-label={countAria} data-testid={`quote-${kind}-count`}>
            {countLabel}
          </Badge>
        )}
        {/* 화살표 — 평소엔 아래 화살표가 돌아 위가 된다 · 움직임 줄이기에서는 돌리지 않고 위쪽 화살표로 바꾼다 */}
        <span className="qfg__chev" aria-hidden="true">
          <span className="qfg__chev-down">{GlyphChevronDown}</span>
          <span className="qfg__chev-up">{GlyphChevronUp}</span>
        </span>
      </button>
      {expanded && hint && (
        <p className="qfg__hint" data-testid={`quote-${kind}-hint`}>
          {hint}
        </p>
      )}
      <div id={rowsId} role="group" aria-label={groupAria} className="qfg__rows" data-closing={closing && !expanded ? "" : undefined} hidden={!shown}>
        {children}
      </div>
    </div>
  );
}
