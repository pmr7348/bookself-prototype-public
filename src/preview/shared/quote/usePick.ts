// 시안용 — 줄 고르기 상태 (?state=loading|default|selected|too-long|existing|empty|error|long-result) · 캡처 기본은 selected
import { useCallback, useMemo, useState } from "react";
import { LONG_LINES, MAX, OCR_LINES } from "./data";

export type PickView = "loading" | "default" | "selected" | "too-long" | "existing" | "empty" | "error" | "long-result";

/** 줄 하나가 이어 고른 줄 묶음의 첫 줄 · 끝 줄인지 (면이 이어지게 모서리를 정한다) */
export const runEdges = (sel: Set<number>, i: number) => ({ first: !sel.has(i - 1), last: !sel.has(i + 1) });

export function usePick() {
  const raw = new URLSearchParams(location.search).get("state") ?? "selected";
  const view = (["loading", "default", "selected", "too-long", "existing", "empty", "error", "long-result"].includes(raw) ? raw : "selected") as PickView;
  const lines = view === "long-result" || view === "too-long" ? LONG_LINES : OCR_LINES;
  const initial = useMemo(() => {
    if (view === "default" || view === "long-result") return new Set<number>();
    if (view === "too-long") return new Set(lines.map((_, i) => i).filter((i) => i !== 0 && i !== lines.length - 1 && i !== 9));
    return new Set([4, 5, 6]);
  }, [view, lines]);
  const [sel, setSel] = useState<Set<number>>(initial);
  const [mergeOpen, setMergeOpen] = useState(view === "existing");

  const toggle = useCallback((i: number) => setSel((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; }), []);
  const selectable = useMemo(() => lines.map((_, i) => i), [lines]);
  const allOn = selectable.every((i) => sel.has(i));
  const toggleAll = useCallback(() => setSel(allOn ? new Set() : new Set(selectable)), [allOn, selectable]);

  const ordered = [...sel].sort((a, b) => a - b);
  const text = ordered.map((i) => lines[i]).join(" ");
  const chars = text.length;
  return { view, lines, sel, toggle, toggleAll, allOn, count: ordered.length, chars, over: chars > MAX, text, first: ordered[0] ?? -1, mergeOpen, setMergeOpen, max: MAX };
}

/** 시안 전용 — 「넣기」를 누르면 같은 안의 문장 입력 시안(사진에서 가져온 모습)으로 간다 */
export const goInput = (variant: "a" | "b") => { location.href = `/src/preview/${variant}/index.html?screen=memo-edit&state=from-photo`; };
