import type { Book, Memo } from "./types";

/** 메모 글자 수 한도 — 글자(grapheme) 단위 (design-rules 1-15 E) */
export const MEMO_MAX = 1000;
/** 남은 글자 수가 보이기 시작하는 남은 개수 (900자부터) */
export const MEMO_COUNTER_AT = 100;
/** 쪽수 최대 자리 수 [가정] */
export const PAGE_DIGITS = 5;
/** 마지막으로 고친 뒤 이 기기에 남겨 두는 날 수 [가정] */
export const DRAFT_KEEP_DAYS = 14;
/** 쓰던 글이 곧 지워진다고 말하기 시작하는 남은 날 (3일 이하) */
export const DRAFT_WARN_DAYS = 3;

/** 책에서 메모를 쓸 수 있는가 — write: 읽는 중 · 읽음 · 없지만 읽음 · 빌린 책(대여중) / past: 읽기 전(읽기만) / none: 사고 싶은 책 · 미등록 */
export function memoAccess(b: Pick<Book, "ownership" | "status">): "write" | "past" | "none" {
  if (b.ownership === "own") {
    if (b.status === "reading" || b.status === "done" || b.status === "read_not_owned") return "write";
    if (b.status === "before") return "past";
    return "none";
  }
  if (b.ownership === "borrowed" && b.status === "renting") return "write";
  return "none";
}

/** 지금 쓸 수 있는 메모가 하나라도 있는 책 — 「기록 있음」 표시용 (지난 메모 · 숨긴 메모는 세지 않는다 · 1-15 H) */
export const hasCurrentMemo = (b: Pick<Book, "ownership" | "status" | "memoCount">) => memoAccess(b) === "write" && (b.memoCount ?? 0) > 0;

/** 날짜 값 — 등록일과 같은 점 표기(2026.11.25). 「오늘 · 어제」 같은 말은 「에 고침」 앞에서 어색해 쓰지 않는다 */
export const dottedDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
};

export type MemoSort = "recent" | "position";

/** 챕터 칸 글자 수 한도 — 글자(grapheme) 단위 (design-rules 1-15 E2 ②) */
export const CHAPTER_MAX = 20;
/** 챕터 칩 줄이 보이는 최대 개수 */
export const CHAPTER_CHIPS_MAX = 4;

/** 챕터 값 정리 — 앞뒤 공백을 지우고 공백만이면 빈 값 (값 정리 규칙 (e) · 같은 이름 묶기 · 칩 합치기가 같은 글로 맞게) */
export const normChapter = (s: string | null | undefined): string => (s ?? "").replace(/[\r\n]+/g, " ").trim();

const byRecent = (a: Memo, b: Memo) => (a.writtenAt < b.writtenAt ? 1 : a.writtenAt > b.writtenAt ? -1 : 0);

/** 새 메모 챕터 칸 미리 채움 — 그 책에서 챕터가 적힌 메모 중 가장 최근에 고친 메모의 챕터 (챕터 없는 메모는 건너뛴다 · 지운 메모는 목록에 없으므로 저절로 빠진다 · 하나도 없으면 빈 칸) */
export function lastChapter(memos: Memo[]): string {
  for (const m of [...memos].sort(byRecent)) {
    const c = normChapter(m.chapter);
    if (c) return c;
  }
  return "";
}

/** 「이 책에서 쓴 챕터」 칩 — 그 책 메모의 챕터를 최근 고친 순으로 · 같은 글은 하나로 합쳐 · 최대 4개 */
export function chapterChips(memos: Memo[]): string[] {
  const out: string[] = [];
  for (const m of [...memos].sort(byRecent)) {
    const c = normChapter(m.chapter);
    if (c && !out.includes(c)) out.push(c);
    if (out.length >= CHAPTER_CHIPS_MAX) break;
  }
  return out;
}

/** 글 안 첫 숫자(연속한 숫자 한 덩어리) — 「제3장」 → 3 · 「2부 1장」 → 2 · 숫자가 없으면 null */
const firstNumber = (s: string): number | null => {
  const m = s.match(/\d+/);
  return m ? Number(m[0]) : null;
};

/** 챕터 칸에 직접 입력하는 중 — 입력의 첫 숫자와 같은 첫 숫자를 가진 칩을 앞으로 올린다(최근 고친 순 유지 · 입력을 지우면 원래 순서) */
export function liftMatchingChips(chips: string[], typed: string): string[] {
  const n = firstNumber(typed);
  if (n === null) return chips;
  const hit = chips.filter((c) => firstNumber(c) === n);
  return hit.length ? [...hit, ...chips.filter((c) => firstNumber(c) !== n)] : chips;
};

type Unit = { memos: Memo[]; name: string; nums: number[] | null; minPage: number | null; recent: string };
const byPageThenRecent = (a: Memo, b: Memo) => {
  if (a.page === null && b.page === null) return byRecent(a, b);
  if (a.page === null) return 1;
  if (b.page === null) return -1;
  return a.page - b.page || byRecent(a, b);
};
const numsOf = (s: string): number[] | null => {
  const m = s.match(/\d+/g);
  return m ? m.map(Number) : null;
};
const cmpNums = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
};
const korean = new Intl.Collator("ko");

/**
 * 위치 순 — 챕터별로 모은다 (screens.json memo-list · 사용자 결정 2026-11-27 위치 순 ①)
 * ① 숫자가 든 챕터는 챕터 글 안 숫자 순(쪽수 유무와 관계없이) ② 숫자 없는 챕터 · 챕터 없이 쪽수만 있는 메모는 쪽수를 아는 숫자 장과만 비교해
 *   자기 쪽수보다 가장 앞 쪽수가 큰 첫 장의 앞쪽 끝(그 앞 장과 사이에 쪽수 모르는 숫자 장이 있으면 그들보다 앞)에 선다 · 더 큰 장이 없으면 숫자 장들의 끝
 *   숫자가 같고 이름이 다른 챕터(「3장」 · 「제3장」)는 가장 앞 쪽수 순 → 쪽수 없는 쪽이 뒤 → 가나다 ③ 쪽수도 숫자도 없는 챕터는 챕터 묶음 끝에 가나다
 *   ④ 한 챕터 안: 쪽수 순 → 쪽수 없는 메모 → 같은 값은 최근 고친 순 ⑤ 위치가 없는 메모는 맨 끝에 최근 고친 순
 */
export function positionOrder(list: Memo[]): Memo[] {
  const groups = new Map<string, Memo[]>();
  const loose: Memo[] = []; // 챕터 없이 쪽수만 있는 메모
  const none: Memo[] = []; // 위치가 없는 메모
  for (const m of list) {
    const c = normChapter(m.chapter);
    if (c) groups.set(c, [...(groups.get(c) ?? []), m]);
    else if (m.page !== null) loose.push(m);
    else none.push(m);
  }
  const units: Unit[] = [...groups].map(([name, ms]) => {
    const sorted = [...ms].sort(byPageThenRecent);
    const pages = sorted.map((m) => m.page).filter((p): p is number => p !== null);
    return { memos: sorted, name, nums: numsOf(name), minPage: pages.length ? Math.min(...pages) : null, recent: [...ms].sort(byRecent)[0].writtenAt };
  });
  const numeric = units
    .filter((u) => u.nums)
    .sort((a, b) => {
      const d = cmpNums(a.nums!, b.nums!);
      if (d) return d;
      if (a.minPage !== null && b.minPage !== null) return a.minPage - b.minPage || korean.compare(a.name, b.name);
      if (a.minPage !== null) return -1;
      if (b.minPage !== null) return 1;
      return korean.compare(a.name, b.name);
    });
  const floaters: Unit[] = [
    ...units.filter((u) => !u.nums && u.minPage !== null),
    ...loose.map((m): Unit => ({ memos: [m], name: "", nums: null, minPage: m.page, recent: m.writtenAt })),
  ];
  const tail = units.filter((u) => !u.nums && u.minPage === null).sort((a, b) => korean.compare(a.name, b.name));
  // 떠 있는 것이 설 자리 — 쪽수를 아는 숫자 장 가운데 자기 쪽수보다 가장 앞 쪽수가 큰 첫 장의 앞쪽 끝
  const slotOf = (page: number) => {
    const at = numeric.findIndex((u) => u.minPage !== null && u.minPage > page);
    if (at < 0) return numeric.length;
    for (let i = at - 1; i >= 0; i--) if (numeric[i].minPage !== null) return i + 1;
    return 0;
  };
  const slots: Unit[][] = Array.from({ length: numeric.length + 1 }, () => []);
  floaters.forEach((u) => slots[slotOf(u.minPage!)].push(u));
  const out: Memo[] = [];
  for (let i = 0; i <= numeric.length; i++) {
    slots[i].sort((a, b) => a.minPage! - b.minPage! || (a.recent < b.recent ? 1 : a.recent > b.recent ? -1 : 0)).forEach((u) => out.push(...u.memos));
    if (i < numeric.length) out.push(...numeric[i].memos);
  }
  tail.forEach((u) => out.push(...u.memos));
  return [...out, ...none.sort(byRecent)];
}

/** 최근 쓴 순 · 위치 순(챕터별로 모음) */
export function sortMemos(list: Memo[], sort: MemoSort): Memo[] {
  return sort === "recent" ? [...list].sort(byRecent) : positionOrder(list);
}

/** 쪽수 칸 글 → 숫자 (숫자만 · 비면 null) */
export const parsePage = (s: string): number | null => {
  const d = s.replace(/\D/g, "").slice(0, PAGE_DIGITS);
  return d ? Number(d) : null;
};
