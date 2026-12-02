import { t } from "./content";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * 메모 날짜 — 어디서나 같은 모양 하나: 「11.30」(그해가 아니면 「2025.11.30」). 월 · 일은 두 자리로 채운다 (design-rules 0-9d · content.json common.date.*).
 * 피드는 월 머리가 연도를 맡으므로 `withYear: false` 로 늘 짧은 꼴을 쓴다.
 */
export function dateLabel(iso: string, opts: { withYear?: boolean; now?: Date } = {}): { text: string; aria: string } {
  const d = new Date(iso);
  const year = d.getFullYear();
  const thisYear = (opts.now ?? new Date()).getFullYear();
  const long = (opts.withYear ?? true) && year !== thisYear;
  const p = { year, month: pad(d.getMonth() + 1), day: pad(d.getDate()) };
  const ariaP = { year, month: d.getMonth() + 1, day: d.getDate() };
  return long
    ? { text: t("common.date.with-year", p), aria: t("common.date.with-year-aria", ariaP) }
    : { text: t("common.date.short", p), aria: t("common.date.short-aria", ariaP) };
}
