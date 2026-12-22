import { DRAFT_KEEP_DAYS } from "./memo";

/**
 * 쓰던 메모 보관 — 이 기기(localStorage)에만 둔다 (design-rules 1-15 · screens.json memo-edit.purpose).
 * 키 = 계정 · 책 · 대상(새 메모 `new` / 메모 id) 마다 하나. 서로 덮지 않는다. 서버로 보내지 않고 다른 기기로 넘어가지 않는다.
 *
 * 모의 데이터가 시작 때 심는 글(put · batch)은 탭 저장소(sessionStorage)에 둔다 — 여러 탭이 같은 브라우저 저장소를 나눠 쓰는 검수 · 캡처에서
 * 한 탭의 시작이 다른 탭의 시작 데이터를 지우지 않게 한다. 사용자가 입력해 적는 글(set)은 localStorage 에 남는다. 읽을 때는 둘을 합쳐 본다(탭 저장소가 먼저).
 */
export type Draft = {
  body: string;
  /** 문장 모드 글 — 메모 칸 · 문장 칸은 따로 보관한다 (design-rules 0-14c) */
  quote?: string;
  /** 문장에 붙인 내 생각 */
  thought?: string;
  /** 보관할 때 열려 있던 모드 */
  kind?: "memo" | "quote";
  /** 빠른 담기 보관 칸 — 고른 책(없으면 책 미정) */
  bookId?: string | null; /** 챕터 글 — 옛 보관 글에는 없다(빈 값으로 본다) */ chapter?: string; page: string; updatedAt: string; /** 고치던 메모의 원래 쓴 시각 — 이 기기에서 시작한 시점의 값(다른 기기에서 바뀌었는지 가름) */ baseWrittenAt?: string };

const PREFIX = "bookself.memo-draft";
let account = "mock";
/** 지금 로그인한 계정 — 보관 키에 들어간다(세션이 바뀌어도 다른 계정 글을 건드리지 않게) */
export const setDraftAccount = (id: string) => {
  // 다른 계정으로 바뀌면 이전 계정의 이 기기 최근 검색어는 지운다 (screens.json history.purpose (11) ⓔ)
  if (id !== account) onAccountChange?.(id);
  account = id;
};
let onAccountChange: ((next: string) => void) | null = null;
/** 계정이 바뀔 때 부를 일(최근 검색어 정리) — 순환 불러오기를 피해 밖에서 건다 */
export const onDraftAccountChange = (fn: (next: string) => void) => {
  onAccountChange = fn;
};
export const draftAccount = () => account;

const key = (bookId: string, target: string) => `${PREFIX}:${account}:${bookId}:${target}`;
const NEW = "new";

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}
const stores = (): Storage[] => safe(() => [sessionStorage, localStorage], []);
const readRaw = (k: string) => safe(() => sessionStorage.getItem(k) ?? localStorage.getItem(k), null);
const removeKey = (k: string) => stores().forEach((s) => safe(() => s.removeItem(k), undefined));
const parse = (raw: string | null): Draft | null => {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Draft;
    return typeof d.body === "string" ? d : null;
  } catch {
    return null;
  }
};

/** 모의 데이터가 시작 때 한꺼번에 바꾸는 중 — 없던 키만 지우고 바뀐 키만 쓴다 */
let pending: Map<string, string> | null = null;

const entries = (all = false) =>
  safe(() => {
    const seen = new Set<string>();
    const out: { key: string; account: string; bookId: string; target: string; draft: Draft }[] = [];
    for (const s of stores()) {
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (!k || !k.startsWith(`${PREFIX}:`) || seen.has(k)) continue;
        seen.add(k);
        const [, acc, bookId, target] = k.split(":");
        if (!all && acc !== account) continue;
        const draft = parse(readRaw(k));
        if (draft) out.push({ key: k, account: acc, bookId, target, draft });
      }
    }
    return out;
  }, []);

export const draftStore = {
  NEW,
  get: (bookId: string, target: string): Draft | null => parse(readRaw(key(bookId, target))),
  /** 사용자가 입력해 적는 글 — 이 기기(localStorage)에 남는다 */
  set: (bookId: string, target: string, d: Omit<Draft, "updatedAt">) => {
    const k = key(bookId, target);
    safe(() => {
      sessionStorage.removeItem(k);
      localStorage.setItem(k, JSON.stringify({ ...d, updatedAt: new Date().toISOString() } satisfies Draft));
    }, undefined);
  },
  /** 모의 데이터가 날짜를 정해 둘 때 (탭 저장소) */
  put: (bookId: string, target: string, d: Draft) => {
    if (pending) pending.set(key(bookId, target), JSON.stringify(d));
    else safe(() => sessionStorage.setItem(key(bookId, target), JSON.stringify(d)), undefined);
  },
  /** put · clearAll 을 모아 한 번에 적용한다 */
  batch: (fn: () => void) => {
    pending = new Map();
    try {
      fn();
    } finally {
      const next = pending;
      pending = null;
      entries(true).forEach((e) => {
        if (!next.has(e.key)) removeKey(e.key);
      });
      next.forEach((v, k) =>
        safe(() => {
          if (sessionStorage.getItem(k) !== v) sessionStorage.setItem(k, v);
          localStorage.removeItem(k);
        }, undefined),
      );
    }
  },
  remove: (bookId: string, target: string) => removeKey(key(bookId, target)),
  /** 그 책의 이 계정 보관 글 전부(새 메모 · 고치던 메모) */
  ofBook: (bookId: string) => entries().filter((e) => e.bookId === bookId),
  /** 그 책에서 고치던 메모의 보관 글이 있는 메모 id 들 */
  editTargets: (bookId: string) => new Set(entries().filter((e) => e.bookId === bookId && e.target !== NEW).map((e) => e.target)),
  /** 그 책의 이 계정 보관 글 전부 지우기 (책 삭제 · 안 읽고 반납) */
  removeBook: (bookId: string) => entries().filter((e) => e.bookId === bookId).forEach((e) => removeKey(e.key)),
  hasNew: (bookId: string) => !!draftStore.get(bookId, NEW),
  hasAny: (bookId: string) => draftStore.ofBook(bookId).length > 0,
  /** 이 계정의 이 기기 보관 글 개수 (로그아웃 확인 창) */
  countAccount: () => entries().length,
  /** 로그아웃 · 탈퇴 — 이 계정의 보관 글만 지운다 (다른 계정 것은 그대로) */
  clearAccount: () => entries().forEach((e) => removeKey(e.key)),
  /** 모의 데이터 시작 — 모든 계정의 보관 글을 비운다 */
  clearAll: () => {
    if (pending) pending.clear();
    else entries(true).forEach((e) => removeKey(e.key));
  },
  /** 앱을 열 때 — 마지막으로 고친 뒤 14일 지난 글 정리(모든 계정 · 그 계정이 숨은 채라도), 대상 없는 글 정리(이 계정만) */
  cleanup: (exists: (bookId: string, target: string) => boolean) => {
    const limit = Date.now() - DRAFT_KEEP_DAYS * 86400000;
    entries(true).forEach((e) => {
      const old = new Date(e.draft.updatedAt).getTime() < limit;
      const orphan = e.account === account && !exists(e.bookId, e.target);
      if (old || orphan) removeKey(e.key);
    });
  },
  /** 남은 날 = 14 − 고친 뒤 지난 날 (0 이상) */
  daysLeft: (d: Draft) => Math.max(0, DRAFT_KEEP_DAYS - Math.floor((Date.now() - new Date(d.updatedAt).getTime()) / 86400000)),
  has: (bookId: string, target: string) => !!draftStore.get(bookId, target),
};
