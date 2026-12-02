/**
 * 메모 찾기 — 순수 함수 (design-rules 0-10 · screens.json history.purpose [메모 찾기] (2) (3) (11))
 * 이 파일은 다른 모듈을 불러오지 않는다 — 단위 검사(design/04-build/unit/memo-search.test.mjs)가 Node 로 바로 읽는다.
 *
 * 찾는 곳 = 본문 · 책 제목 · 챕터. 대소문자 · 앞뒤 공백을 무시하고 한 글자부터 찾으며 띄어 쓴 여러 낱말은 모두 들어 있어야 한다(AND).
 */

export type SearchFields = { body: string; chapter: string | null; bookTitle: string };

/** 검색 칸 글자 → 낱말들 (앞뒤 공백 무시 · 소문자 · 같은 낱말은 한 번) */
export function termsOf(query: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of query.trim().toLowerCase().split(/\s+/)) {
    if (!w || seen.has(w)) continue;
    seen.add(w);
    out.push(w);
  }
  return out;
}

/** 두 검색어가 같은 검색인가(최근 검색어 중복 · 같은 요청 판정) */
export const sameQuery = (a: string, b: string) => termsOf(a).join(" ") === termsOf(b).join(" ");

/** 모든 낱말이 본문 · 책 제목 · 챕터 중 어딘가에 들어 있나 */
export function matchesAll(f: SearchFields, terms: string[]): boolean {
  if (!terms.length) return false;
  const hay = [f.body, f.chapter ?? "", f.bookTitle].map((s) => s.toLowerCase());
  return terms.every((t) => hay.some((h) => h.includes(t)));
}

/** 글 안에서 찾은 낱말 자리들 — 겹치거나 맞닿은 자리는 하나로 합친다 */
export function markRanges(text: string, terms: string[]): [number, number][] {
  if (!terms.length || !text) return [];
  const low = text.toLowerCase();
  // 소문자로 바꿔 글자 수가 달라지는 드문 글자는 강조하지 않는다(자리가 어긋나 엉뚱한 곳이 칠해지지 않게)
  if (low.length !== text.length) return [];
  const spans: [number, number][] = [];
  for (const t of terms) {
    if (!t) continue;
    for (let i = low.indexOf(t); i >= 0; i = low.indexOf(t, i + t.length)) spans.push([i, i + t.length]);
  }
  spans.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
    else merged.push([s[0], s[1]]);
  }
  return merged;
}

export type Segment = { text: string; mark: boolean };

/** 글 → 강조 조각들 (찾은 낱말 = mark) */
export function segments(text: string, terms: string[]): Segment[] {
  const ranges = markRanges(text, terms);
  if (!ranges.length) return [{ text, mark: false }];
  const out: Segment[] = [];
  let at = 0;
  for (const [s, e] of ranges) {
    if (s > at) out.push({ text: text.slice(at, s), mark: false });
    out.push({ text: text.slice(s, e), mark: true });
    at = e;
  }
  if (at < text.length) out.push({ text: text.slice(at), mark: false });
  return out;
}

/** 공백(줄바꿈 포함)을 한 칸으로 */
export const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/**
 * 앞을 자르는 조각 — `idx`(찾은 낱말의 첫 글자) 앞 `lead` 글자쯤에서 공백 경계로 자른다(낱말을 쪼개지 않는다).
 * 자를 곳이 없으면(공백이 없는 긴 글) 글자 수대로 자른다. 앞이 잘렸는지(leading)를 함께 돌려준다 — 화면이 앞 「…」를 붙인다.
 */
export function clipFrom(text: string, idx: number, lead: number): { text: string; leading: boolean } {
  if (idx <= lead) return { text, leading: false };
  const want = idx - lead;
  // 원하는 자리(want) 뒤 첫 공백 다음에서 시작 — 낱말(idx)보다 앞이어야 한다
  const sp = text.indexOf(" ", want);
  const start = sp >= 0 && sp + 1 <= idx ? sp + 1 : want;
  return { text: text.slice(start), leading: start > 0 };
}

/** 본문에서 처음 나오는 낱말 자리 — 없으면 -1 (여러 낱말은 본문에서 가장 앞에 나오는 것) */
export function firstBodyHit(body: string, terms: string[]): number {
  const r = markRanges(body, terms);
  return r.length ? r[0][0] : -1;
}

/** 본문 조각 — 3줄 안에 찾은 낱말이 없을 때 쓴다(낱말 앞 약 20자부터). 본문에 낱말이 없으면 null(본문은 앞 3줄 그대로) */
export function bodySnippet(body: string, terms: string[], lead = 20): { text: string; leading: boolean } | null {
  const text = squash(body);
  const idx = firstBodyHit(text, terms);
  if (idx < 0) return null;
  return clipFrom(text, idx, lead);
}

/** 한 줄 말줄임 글(챕터 · 책 제목)에서 찾은 낱말이 보이게 줄인 글 — 낱말 앞 약 4자부터. 낱말이 없으면 null */
export function lineClip(text: string, terms: string[], lead = 4): { text: string; leading: boolean } | null {
  const idx = markRanges(text, terms)[0]?.[0];
  if (idx === undefined) return null;
  return clipFrom(text, idx, lead);
}

// ── 달 ──

export type MonthCount = { key: string; year: number; month: number; count: number };

const pad = (n: number) => String(n).padStart(2, "0");
/** 쓴 시각 → 「2026-11」 (기기 시간대) */
export const monthKeyOf = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

/** 쓴 시각들 → 달별 개수(최근 달부터) */
export function countMonths(times: string[]): MonthCount[] {
  const map = new Map<string, MonthCount>();
  for (const iso of times) {
    const d = new Date(iso);
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
    const m = map.get(key) ?? { key, year: d.getFullYear(), month: d.getMonth() + 1, count: 0 };
    m.count += 1;
    map.set(key, m);
  }
  return [...map.values()].sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0));
}

/** 메모가 있는 해(최근 해부터) */
export const yearsOf = (rows: MonthCount[]): number[] => [...new Set(rows.map((r) => r.year))].sort((a, b) => b - a);

/** 달 줄 → 연도 묶음 — 메모가 있는 해가 2개 이상이면 연도 머리로 묶는다(줄 수 무관 · design-rules 0-10m) */
export function groupYears(rows: MonthCount[]): { year: number | null; rows: MonthCount[] }[] {
  if (yearsOf(rows).length < 2) return [{ year: null, rows }];
  const out: { year: number | null; rows: MonthCount[] }[] = [];
  for (const r of rows) {
    const last = out[out.length - 1];
    if (last && last.year === r.year) last.rows.push(r);
    else out.push({ year: r.year, rows: [r] });
  }
  return out;
}

// ── 최근 검색어 ──

export const RECENT_MAX = 5;

/** 같은 말은 맨 위로 올리고 최대 5개 (결과가 1개 이상일 때만 부른다) */
export function pushRecent(list: string[], term: string): string[] {
  const q = squash(term);
  if (!q) return list;
  return [q, ...list.filter((x) => !sameQuery(x, q))].slice(0, RECENT_MAX);
}

/** 서버 함수 memo_month_counts 결과 [{ ym: '2026-11', n }] → 달 줄(최근 달부터 · countMonths 와 같은 모양) — n 이 문자열(bigint)로 와도 숫자로 */
export function monthsFromRpc(rows: { ym: string; n: number | string }[]): MonthCount[] {
  const out: MonthCount[] = [];
  for (const r of rows) {
    const m = /^(\d{4})-(\d{2})$/.exec(r.ym);
    const n = Number(r.n);
    if (!m || !Number.isFinite(n) || n <= 0) continue;
    out.push({ key: r.ym, year: Number(m[1]), month: Number(m[2]), count: n });
  }
  return out.sort((a, b) => (a.key < b.key ? 1 : a.key > b.key ? -1 : 0));
}
