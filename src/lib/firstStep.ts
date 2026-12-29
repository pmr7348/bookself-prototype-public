import { api } from "./api";
import { useSupabase } from "./dataSource";

/**
 * 첫 등록 단계 측정 (screens.json measurePoints 7지점 · design-rules 0-17 · 변경안 3-1)
 * - 등록 이력이 없는 동안만 남긴다(첫 등록 뒤에는 멈춘다)
 * - 남기는 값: 종류 · 화면 · 기기 종류 · 짧은 구분값(결과 · 탭 · 길) — 검색어 · ISBN · 책 정보 · 카메라 영상 · User-Agent 는 남기지 않는다
 * - 기록이 실패해도 화면은 모른다 · 기다리지 않는다
 * - 저장은 기존 app_events(실제 모드) / 모의 /api/app-events(모의 모드). 실제 모드는 표 제약 · 칸이 아직 없어 VITE_FIRST_STEP_EVENTS=on 일 때만 보낸다(마이그레이션 합의 뒤)
 */
export type FirstStepKind = "first_guide_seen" | "scan_start" | "title_find_start" | "camera_permission_result" | "isbn_manual_open" | "empty_tab_seen" | "first_register_done";
export type DeviceClass = "phone" | "tablet" | "pc";
export type FirstStepEvent = { kind: FirstStepKind; screen: "books" | "register" | "search"; deviceClass: DeviceClass; detail?: "granted" | "denied" | "borrowed" | "wish" | "scan" | "isbn-manual" | "title-search" | "bulk" };

const ENABLED = !useSupabase || import.meta.env.VITE_FIRST_STEP_EVENTS === "on";
const DEVICE_KEY = "bookself.first-step.device";

/** 화면 폭 3구간 — 768 미만 phone · 1280 이상 pc · 사이 tablet. 세션의 첫 기록 때 한 번만 재고 그 값을 계속 쓴다 */
function deviceClass(): DeviceClass {
  try {
    const kept = sessionStorage.getItem(DEVICE_KEY);
    if (kept === "phone" || kept === "tablet" || kept === "pc") return kept;
  } catch {
    /* 저장소를 못 쓰면 이 호출에서만 잰다 */
  }
  const w = window.innerWidth;
  const d: DeviceClass = w < 768 ? "phone" : w >= 1280 ? "pc" : "tablet";
  try {
    sessionStorage.setItem(DEVICE_KEY, d);
  } catch {
    /* 무시 */
  }
  return d;
}

// 등록 이력이 없는가 — 세션 안에서 한 번 알아 두고 이어 쓴다(null = 아직 모름). 검색 첫 안내 줄도 이 값 하나를 읽는다 (design-rules 0-18b)
let noHistory: boolean | null = null;
// 값이 바뀌거나 비워질 때마다 오른다 — 그 전에 물은 응답이 늦게 와서 새 값(첫 등록 · 다른 계정)을 덮지 않게
let version = 0;
let asking: { version: number; answer: Promise<boolean> } | null = null;
function keep(value: boolean | null) {
  noHistory = value;
  version++;
}
/** 지금 알고 있는 값 — 이력이 있는가(null = 아직 모름) */
export const knownHistory = (): boolean | null => (noHistory === null ? null : !noHistory);
/** 서재를 받은 화면이 이미 아는 값을 알려 준다(다시 묻지 않는다) */
export function setHistoryKnown(hadHistory: boolean) {
  keep(!hadHistory);
}
/** 로그아웃 · 탈퇴 · 새 로그인 — 이전 계정의 값을 비운다 */
export function forgetHistory() {
  keep(null);
}
/** 이력이 있는지 물어 기억한다 — 같은 때의 물음은 한 번만 보낸다. 답이 늦게 와도 기억해 둔다. 실패하면 던진다 */
export function askHistory(): Promise<boolean> {
  if (asking?.version === version) return asking.answer;
  const mine = { version, answer: Promise.resolve(false) };
  mine.answer = api.hadHistory().then(
    (had) => {
      if (version !== mine.version) return knownHistory() ?? had;
      keep(!had);
      return had;
    },
    (err: unknown) => {
      if (asking === mine) asking = null;
      throw err;
    },
  );
  asking = mine;
  return mine.answer;
}
/** 등록 이력을 아직 모르면 한 번 알아 둔다 — 첫 등록이 끝난 뒤에는 이력이 생겨 물어도 소용없으니 화면이 열릴 때 미리 */
export function learnHistory() {
  if (!ENABLED || noHistory !== null) return;
  void askHistory().catch(() => undefined);
}
/** 첫 등록이 끝났다 — 이 세션의 기록을 멈춘다 */
export function stopFirstSteps() {
  keep(false);
}

const once = new Set<string>();

export function recordFirstStep(kind: FirstStepKind, screen: FirstStepEvent["screen"], detail?: FirstStepEvent["detail"], opts?: { oncePerSession?: boolean }) {
  if (!ENABLED) return;
  const key = `${kind}:${screen}:${detail ?? ""}`;
  if (opts?.oncePerSession) {
    if (once.has(key)) return;
    once.add(key);
  }
  void (async () => {
    try {
      if (noHistory === null) await askHistory();
      if (!noHistory) return;
      await api.firstStepEvent({ kind, screen, deviceClass: deviceClass(), detail });
    } catch {
      /* 기록 실패는 동작을 막지 않는다 */
    }
  })();
}
