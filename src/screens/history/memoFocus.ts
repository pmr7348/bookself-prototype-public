import { firstShown, shown } from "../../lib/focusReturn";

/** 「연 자리」 — 기록 목록을 마지막으로 연 줄 또는 묶음 머리와, 그때의 묶음 · 줄 차례 (design-rules 0-20d) */
export type MemoOpener = {
  kind: "row" | "head";
  /** 줄이면 메모 id · 머리면 묶음 key */
  key: string;
  groupKey: string;
  scope: "feed" | "search";
  groups: { key: string; bookId: string; rows: string[] }[];
};

const rootOf = (scope: MemoOpener["scope"]) => document.querySelector<HTMLElement>(scope === "search" ? '[data-testid="memo-search-list"]' : ".hist__content .memo-feed:not(.memo-feed--sk)");

/** 화면 밖이면 스크롤하지 않고 지금 보이는 첫 줄 · 머리를 고른다 */
function inView(el: HTMLElement, root: HTMLElement) {
  const main = document.querySelector<HTMLElement>(".shell__main")?.getBoundingClientRect();
  const top = main?.top ?? 0;
  const bottom = main?.bottom ?? window.innerHeight;
  const seen = (e: Element) => {
    const r = e.getBoundingClientRect();
    return r.top >= top && r.bottom <= bottom;
  };
  if (seen(el)) return el;
  return Array.from(root.querySelectorAll<HTMLElement>("[data-group-head], [data-memo-id]")).find((e) => shown(e) && seen(e)) ?? el;
}

/** `gone` — 그 책이 지워졌거나 「사고 싶은 책」이 되어 줄이 모두 빠졌다 */
export function pickMemoFocus(o: MemoOpener, gone: boolean): HTMLElement | null {
  const title = () =>
    o.scope === "search"
      ? firstShown('[data-testid="memo-search-count"], [data-testid="memo-search-empty"] p')
      : firstShown("h1.hist__head-title");
  const root = rootOf(o.scope);
  if (!root) return title();
  const head = (k: string) => root.querySelector<HTMLElement>(`[data-group-head="${CSS.escape(k)}"]`);
  const row = (id: string) => root.querySelector<HTMLElement>(`[data-memo-id="${CSS.escape(id)}"]`);
  const at = o.groups.findIndex((g) => g.key === o.groupKey);
  const own = o.groups[at];
  const after = o.groups.slice(at + 1);
  const before = o.groups.slice(0, Math.max(0, at)).reverse();
  const candidates: (() => HTMLElement | null)[] = [];
  if (!gone) {
    const first = o.kind === "row" ? row(o.key) : head(o.key);
    if (shown(first)) return first;
    if (o.kind === "row" && own) {
      const i = own.rows.indexOf(o.key);
      [...own.rows.slice(i + 1), ...own.rows.slice(0, i).reverse()].forEach((id) => candidates.push(() => row(id)));
    }
    [...after, ...before].forEach((g) => candidates.push(() => head(g.key)));
  } else [...after, ...before].filter((g) => g.bookId !== own?.bookId).forEach((g) => candidates.push(() => head(g.key)));
  for (const c of candidates) {
    const el = c();
    if (shown(el)) return inView(el, root);
  }
  return title();
}
