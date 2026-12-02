import { memoAccess } from "./memo";
import type { FeedMemo } from "./types";

/** 한 묶음의 줄이 이 수 이상이면 앞 3개만 보이고 「n개 더 보기」가 나온다 (design-rules 0-8c — 4개까지는 모두 보임) */
export const GROUP_FOLD_AT = 5;
/** 접힌 묶음에서 보이는 줄 수 */
export const GROUP_SHOWN = 3;

/** 묶음 하나 — 같은 책 · 같은 달(기기 시간대) · 최근 쓴 순에서 바로 이어지는 메모들. 순서는 바꾸지 않는다 (책별 묶어 보기가 아니다 · design-rules 0-9a · screens.json history.purpose (a)) */
export type FeedGroup = {
  /** 책 id + 달 + 맨 앞 줄 id — 이어 불러와 줄이 뒤에 붙어도 바뀌지 않는다 */
  key: string;
  book: FeedMemo["book"];
  rows: FeedMemo[];
  /** 묶음 안 메모를 쓴 달 */
  month: number;
  /** 묶음 안 가장 옛 날 · 가장 최근 날 (그 달의 일) — 머리 날짜 「11.30」 또는 범위 「11.25–11.30」. 줄이 빠지면 다시 센다 (design-rules 0-9a · 0-8d) */
  startDay: number;
  endDay: number;
  /** 둘 이상의 날에 걸친 묶음 — 머리가 범위가 되고 줄 메타에 날짜가 붙는다 */
  multiday: boolean;
  /** 읽기 전 책 — 묶음 전체가 지난 메모 */
  past: boolean;
};

/** 월 구간 — 월 머리 + 그 달의 묶음들 */
export type FeedMonth = { key: string; year: number; month: number; groups: FeedGroup[] };

const pad = (n: number) => String(n).padStart(2, "0");
const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;

/** 줄들에서 머리 날짜 값을 다시 센다 (처음 쓴 시각 기준 · 기기 시간대) */
function derive(g: Pick<FeedGroup, "rows">): Pick<FeedGroup, "startDay" | "endDay" | "multiday"> {
  const days = g.rows.map((r) => new Date(r.writtenAt).getDate());
  const startDay = Math.min(...days);
  const endDay = Math.max(...days);
  return { startDay, endDay, multiday: startDay !== endDay };
}

/** 최근 쓴 순(처음 쓴 시각) 줄 목록 → 월 구간 · 묶음. 달이 바뀌거나 다른 책 메모가 끼면 묶음이 끊긴다 — 날짜가 달라도 같은 달 · 같은 책이면 한 묶음이다 */
export function buildMonths(items: FeedMemo[]): FeedMonth[] {
  const months: FeedMonth[] = [];
  let cur: FeedGroup | null = null;
  for (const it of items) {
    const d = new Date(it.writtenAt);
    const mkey = monthKey(d);
    let m = months[months.length - 1];
    if (!m || m.key !== mkey) {
      m = { key: mkey, year: d.getFullYear(), month: d.getMonth() + 1, groups: [] };
      months.push(m);
      cur = null;
    }
    if (cur && cur.book.id === it.book.id) {
      cur.rows.push(it);
      Object.assign(cur, derive(cur));
      continue;
    }
    cur = { key: `${it.book.id}|${mkey}|${it.id}`, book: it.book, rows: [it], month: d.getMonth() + 1, ...derive({ rows: [it] }), past: memoAccess(it.book) === "past" };
    m.groups.push(cur);
  }
  return months;
}

/** 지운 줄을 빼고 남은 메모로 머리 날짜 범위 · 여러 날 여부를 다시 센다 — 묶음 · 월 구간의 자리(키)는 그대로이고 비게 된 묶음 · 구간은 빠진다 (design-rules 0-8d · 0-9a · 지울 때) */
export function withoutRows(months: FeedMonth[], gone: Set<string>): FeedMonth[] {
  if (!gone.size) return months;
  return months
    .map((m) => ({
      ...m,
      groups: m.groups
        .map((g) => {
          const rows = g.rows.filter((r) => !gone.has(r.id));
          return rows.length === g.rows.length ? g : { ...g, rows, ...(rows.length ? derive({ rows }) : null) };
        })
        .filter((g) => g.rows.length > 0),
    }))
    .filter((m) => m.groups.length > 0);
}

/** 접혀 시작하는 묶음인가 — 줄이 5개 이상 */
export const foldable = (g: FeedGroup) => g.rows.length >= GROUP_FOLD_AT;

export const pad2 = pad;
