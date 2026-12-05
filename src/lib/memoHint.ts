import { draftAccount } from "./memoDraft";

/**
 * 메모 첫 안내를 본 기록 — 실제 모드는 이 기기 · 이 계정(localStorage) (design-rules 0-11b · 「본 계정」 [가정]).
 * 안내가 화면에 실제로 보였을 때만 남긴다(pc-224). 모의 모드의 본 기록은 모의 응답이 정한다(api.memoHint).
 */
const KEY = "bookself.memo-first-hint";
const key = () => `${KEY}:${draftAccount()}`;

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

export const hintStore = {
  seen: (): boolean => safe(() => localStorage.getItem(key()) !== null, true),
  /** 본 것으로 기록 — 본 때(ms)를 함께(첫 메모 전환 측정은 본 뒤 7일 안 [가정]) */
  markSeen: () => safe(() => localStorage.setItem(key(), String(Date.now())), undefined),
  seenAt: (): number | null => safe(() => Number(localStorage.getItem(key())) || null, null),
  /** 첫 메모 전환 측정을 이미 보냈는가 */
  afterSent: (): boolean => safe(() => localStorage.getItem(`${key()}:after`) !== null, true),
  markAfterSent: () => safe(() => localStorage.setItem(`${key()}:after`, "1"), undefined),
  /** 로그아웃 · 탈퇴 */
  clearAll: () =>
    safe(() => {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith(`${KEY}:`)) localStorage.removeItem(k);
      }
    }, undefined),
};

/** 본 뒤 이 기간 안의 첫 메모 저장만 「안내 → 첫 메모」 전환으로 센다 */
export const HINT_AFTER_MS = 7 * 24 * 60 * 60 * 1000;
