import { Text } from "@seed-design/react";
import { useLayoutEffect, useRef, useState } from "react";
import { t } from "../../../lib/content";
import { GlyphClose } from "../../../lib/glyphs";
import { motionOff, tokenMs } from "../../../lib/hooks";
import "./MemoSearchRecentList.css";

type Props = {
  /** 최대 5 · 최근 순 */
  items: string[];
  /** 입력에 넣고 바로 찾는다(Enter 와 같다 · 키보드 내려감) */
  onPick: (term: string) => void;
  onRemove: (term: string) => void;
  /** 줄이 모두 사라지면 포커스를 입력으로 */
  focusInput: () => void;
};

/**
 * 최근 검색어 — 줄마다 [그 말로 찾기] + [그 줄만 지우기] (눌림 44 두 개가 겹치지 않는다).
 * 지우면 그 줄이 투명도로 사라지고(d4 exit) 아래 줄이 올라온다(FLIP d5). 포커스는 다음 줄 → 앞 줄 → 입력 (design-rules 0-10c).
 */
export function MemoSearchRecentList({ items, onPick, onRemove, focusInput }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  /** 지운 뒤 포커스 갈 곳 — undefined = 할 일 없음 · null = 입력 */
  const after = useRef<string | null | undefined>(undefined);
  const tops = useRef<Map<string, number>>(new Map());

  // 줄이 빠진 뒤 — 아래 줄은 빠진 높이만큼 아래에서 올라오고(FLIP d5) 포커스를 옮긴다
  useLayoutEffect(() => {
    const ul = listRef.current;
    if (!ul) return;
    const prev = tops.current;
    const now = new Map<string, number>();
    ul.querySelectorAll<HTMLElement>("[data-term]").forEach((li) => now.set(li.dataset.term!, li.getBoundingClientRect().top));
    if (!motionOff() && prev.size) {
      ul.querySelectorAll<HTMLElement>("[data-term]").forEach((li) => {
        const was = prev.get(li.dataset.term!);
        const dy = was === undefined ? 0 : was - now.get(li.dataset.term!)!;
        if (dy) li.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: tokenMs("--seed-duration-d5", 250), easing: getComputedStyle(li).getPropertyValue("--seed-timing-function-easing").trim() || "ease" });
      });
    }
    tops.current = new Map();
    const want = after.current;
    if (want !== undefined) {
      after.current = undefined;
      if (want === null) focusInput();
      else ul.querySelector<HTMLElement>(`[data-term="${CSS.escape(want)}"] .mrl__pick`)?.focus({ preventScroll: true });
    }
  }, [items, focusInput]);

  const remove = (term: string) => {
    const i = items.indexOf(term);
    const next = items[i + 1] ?? items[i - 1] ?? null;
    const run = () => {
      after.current = next;
      // 지우기 직전의 자리를 기억해 둔다(FLIP 출발점)
      const m = new Map<string, number>();
      listRef.current?.querySelectorAll<HTMLElement>("[data-term]").forEach((li) => m.set(li.dataset.term!, li.getBoundingClientRect().top));
      tops.current = m;
      setLeaving(null);
      onRemove(term);
    };
    if (motionOff()) return run();
    setLeaving(term);
    window.setTimeout(run, tokenMs("--seed-duration-d4", 200));
  };

  return (
    <ul className="mrl" ref={listRef} data-testid="memo-search-recent">
      {items.map((term) => (
        <li key={term} className="mrl__item" data-term={term} data-leaving={leaving === term ? "" : undefined}>
          <button type="button" className="mrl__pick" aria-label={t("common.memo-search.recent-item-aria", { term })} onClick={() => onPick(term)} data-testid="memo-search-recent-item">
            <Text as="span" className="mrl__term" textStyle="t5Regular" color="fg.neutral">
              {term}
            </Text>
          </button>
          <button type="button" className="mrl__remove" aria-label={t("common.memo-search.recent-remove-aria", { term })} onClick={() => remove(term)} data-testid="memo-search-recent-remove">
            <span className="mrl__remove-ico" aria-hidden="true">
              {GlyphClose}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
