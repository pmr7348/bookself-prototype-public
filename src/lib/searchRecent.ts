import { draftAccount, onDraftAccountChange } from "./memoDraft";
import { pushRecent, RECENT_MAX } from "./memoSearch";

/**
 * 최근 검색어 — 이 기기(localStorage)에만 · 계정별 키 · 최대 5 · 같은 말은 맨 위 (screens.json history.purpose (2) (11) ⓔ · design-rules 0-10c).
 * 결과가 1개 이상일 때만 저장한다(저장은 화면이 정한다). 로그아웃 · 탈퇴 · 세션 만료 · 다른 계정 로그인에 지운다.
 */
const PREFIX = "bookself.memo-search-recent";
const key = (account: string) => `${PREFIX}:${account}`;

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

const read = (account = draftAccount()): string[] =>
  safe(() => {
    const raw = localStorage.getItem(key(account));
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, RECENT_MAX) : [];
  }, []);

const write = (list: string[]) => safe(() => (list.length ? localStorage.setItem(key(draftAccount()), JSON.stringify(list)) : localStorage.removeItem(key(draftAccount()))), undefined);

export const recentSearches = {
  list: (): string[] => read(),
  /** 결과가 1개 이상일 때 부른다 — 같은 말은 맨 위로 */
  save: (term: string): string[] => {
    const next = pushRecent(read(), term);
    write(next);
    return next;
  },
  remove: (term: string): string[] => {
    const next = read().filter((x) => x !== term);
    write(next);
    return next;
  },
  /** 모의 데이터가 시작 때 심는다 */
  seed: (list: string[]) => write(list.slice(0, RECENT_MAX)),
  /** 이 계정의 것만 — 로그아웃 · 탈퇴 · 세션 만료 */
  clearAccount: () => safe(() => localStorage.removeItem(key(draftAccount())), undefined),
  /** 모든 계정의 것 */
  clearAll: () =>
    safe(() => {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith(`${PREFIX}:`)) localStorage.removeItem(k);
      }
    }, undefined),
};

// 다른 계정으로 로그인하면 이전 계정의 최근 검색어는 지운다(같은 기기의 다음 사람에게 남지 않게)
onDraftAccountChange((next) => {
  safe(() => {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${PREFIX}:`) && k !== key(next)) localStorage.removeItem(k);
    }
  }, undefined);
});
