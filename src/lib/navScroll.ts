import { useEffect, useSyncExternalStore, type RefObject } from "react";
import { motionOff } from "./hooks";

/**
 * 스크롤 내비게이션 — 모바일(폭 < 768)에서 목록을 아래로 훑으면 하단 바가 숨고, 위로 올리면 다시 나타난다 (design-rules 0-13).
 * 판정 값(문턱 · 짧은 내용)은 위임받아 정한 값이라 SEED 길이 토큰 값(x10 = 40 · x6 = 24)을 그대로 쓴다.
 * 바 상태는 이 모듈이 한 곳에서 가진다 — AppNav 가 data-nav-hidden 으로 읽고, 토스트 · 아래 고정 막대는 :root[data-nav-hidden] 로 따라간다.
 */

/** 모바일(폭 < 768) = 하단 바가 본문 위로 얹힌 배치(AppNav.css) — 폭 숫자를 코드에 두지 않고 바의 실제 배치로 읽는다 */
const isMobile = () => {
  const nav = document.querySelector<HTMLElement>('[data-testid="app-nav"]');
  return !!nav && getComputedStyle(nav).position === "absolute";
};
/** 숨김 문턱 · 맨 위 근처 = --seed-dimension-x10 (40) */
const HIDE_AT = 40;
const TOP_NEAR = 40;
/** 보임 문턱 = --seed-dimension-x6 (24) */
const SHOW_AT = 24;

let hidden = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function setHidden(next: boolean) {
  if (hidden === next) return;
  hidden = next;
  const root = document.documentElement;
  if (next) root.setAttribute("data-nav-hidden", "true");
  else root.removeAttribute("data-nav-hidden");
  emit();
}

/** 하단 바가 숨어 있는가 — AppNav 가 읽는다 */
export function useNavHidden() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => hidden,
    () => false,
  );
}

/** 상태 주소(?state=nav-hidden)가 응답으로 받은 모습 — 바를 숨긴 채 연다 (캡처 · 검수 전용 시작 모습) */
export function startNavHidden(next: boolean) {
  // 하단 바 숨김은 모바일(폭 < 768)에서만 — 768 이상은 바 · 사이드바가 늘 보인다 (design-rules 0-13a)
  if (next && !isMobile()) return;
  if (active) {
    active.last = clampTop(active.main);
    active.acc = 0;
  }
  setHidden(next);
}

type Active = { main: HTMLElement; last: number; acc: number; dir: number; clientH: number };
let active: Active | null = null;
/** 앱이 스크롤하는 동안(성능 시계 기준) — 이 사이의 스크롤 이벤트는 사용자 스크롤이 아니다 */
let appBusyUntil = 0;
let appBusyOpen = 0;

const clampTop = (main: HTMLElement) => Math.min(Math.max(main.scrollTop, 0), Math.max(0, main.scrollHeight - main.clientHeight));
const maxOf = (main: HTMLElement) => Math.max(0, main.scrollHeight - main.clientHeight);
const navHeight = () => document.querySelector<HTMLElement>('[data-testid="app-nav"]')?.offsetHeight ?? 76;

/** 바가 늘 보여야 하는 자리인가 — 맨 위 근처 · 맨 끝(남은 거리 ≤ 바 높이) · 짧은 내용(스크롤 여유 < 바 높이 + 120) */
function alwaysShown(main: HTMLElement) {
  const h = navHeight();
  const max = maxOf(main);
  const top = clampTop(main);
  return max < h + HIDE_AT * 3 || top <= TOP_NEAR || max - top <= h;
}

/** 얼리는 조건 — 시트 · 다이얼로그 · 메뉴가 열림 · 입력 중 · 행동 토스트 · 바 안 포커스 (0-13e) */
function frozen() {
  if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) return true;
  const a = document.activeElement as HTMLElement | null;
  if (a && (a.matches("input, textarea, select, [contenteditable='true']") || a.closest('[data-testid="app-nav"]'))) return true;
  if (document.querySelector(".seed-snackbar__actionButton")) return true;
  return false;
}

/**
 * 앱이 움직이는 스크롤은 이 한 길로만 부른다 — 그 동안의 스크롤 이벤트는 사용자 스크롤로 세지 않아 하단 바가 그대로다 (0-13e).
 * 부드러운 스크롤은 끝날 때까지 건너뛰고, 끝난 자리가 맨 위 근처 · 맨 끝이면 바를 보인다.
 */
export function scrollByApp(main: HTMLElement | null, move: () => void, opts: { smooth?: boolean } = {}) {
  if (!main) {
    move();
    return;
  }
  appBusyOpen++;
  appBusyUntil = performance.now() + (opts.smooth ? 1500 : 120);
  move();
  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    main.removeEventListener("scrollend", finish);
    appBusyOpen = Math.max(0, appBusyOpen - 1);
    if (appBusyOpen === 0) appBusyUntil = 0;
    if (active && active.main === main) {
      active.last = clampTop(main);
      active.acc = 0;
      if (hidden && alwaysShown(main)) setHidden(false);
    }
  };
  if (opts.smooth && !motionOff()) {
    main.addEventListener("scrollend", finish, { once: true });
    window.setTimeout(finish, 1500);
  } else {
    requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(finish, 0)));
  }
}

/** 화면을 처음 열었거나 다른 화면에서 돌아와 자리를 되찾았다 — 바는 보임 (공통 · pc-239) */
export function showNav() {
  if (active) {
    active.last = clampTop(active.main);
    active.acc = 0;
  }
  setHidden(false);
}

/** 탭 · 칩 · 기록 토글 · 보기를 바꿈 — 목록을 모션 없이 맨 위로 보내고 바는 보임 (0-13b 첫 상태) */
export function resetListToTop(main: HTMLElement | null) {
  if (!main) return;
  scrollByApp(main, () => main.scrollTo({ top: 0, behavior: "auto" }));
  showNav();
}

/** 하단 바 숨김 · 보임을 정하는 훅 — AppShell 이 본문(.shell__main)에 건다 */
export function useScrollNav(mainRef: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    const main = mainRef.current;
    setHidden(false);
    if (!main || !enabled) return;
    const st: Active = { main, last: clampTop(main), acc: 0, dir: 0, clientH: main.clientHeight };
    active = st;
    let raf = 0;
    const evaluate = () => {
      raf = 0;
      if (!isMobile()) {
        setHidden(false);
        return;
      }
      const top = clampTop(main);
      const ch = main.clientHeight;
      if (ch !== st.clientH) {
        // 키보드 · 회전 · 주소 막대로 높이가 바뀐 프레임은 건너뛴다
        st.clientH = ch;
        st.last = top;
        st.acc = 0;
        return;
      }
      const d = top - st.last;
      st.last = top;
      if (performance.now() < appBusyUntil || appBusyOpen > 0) {
        st.acc = 0;
        return;
      }
      if (frozen()) {
        st.acc = 0;
        return;
      }
      if (alwaysShown(main)) {
        st.acc = 0;
        st.dir = 0;
        setHidden(false);
        return;
      }
      if (d === 0) return;
      const dir = d > 0 ? 1 : -1;
      if (dir !== st.dir) {
        st.dir = dir;
        st.acc = 0;
      }
      // 이미 목표 상태면 누적하지 않는다
      if ((dir > 0 && hidden) || (dir < 0 && !hidden)) {
        st.acc = 0;
        return;
      }
      st.acc += Math.abs(d);
      if (dir > 0 && st.acc >= HIDE_AT) {
        setHidden(true);
        st.acc = 0;
      } else if (dir < 0 && st.acc >= SHOW_AT) {
        setHidden(false);
        st.acc = 0;
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(evaluate);
    };
    // 바 안으로 포커스가 들어오면 바로 나타난다 (낭독 · Tab)
    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('[data-testid="app-nav"]')) setHidden(false);
      else if (main.contains(e.target as Node)) {
        // 포커스 이동에 따른 브라우저 스크롤은 사용자 스크롤이 아니다
        appBusyUntil = Math.max(appBusyUntil, performance.now() + 120);
      }
    };
    main.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    const onMq = () => {
      if (!isMobile()) setHidden(false);
    };
    window.addEventListener("resize", onMq);
    return () => {
      main.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("resize", onMq);
      if (raf) cancelAnimationFrame(raf);
      if (active === st) active = null;
      setHidden(false);
    };
  }, [mainRef, enabled]);
}

/** CSS 길이 식(예: var(--op-history-bar-h))을 px 숫자로 — 숨은 상자를 하나 놓고 잰다 */
export function cssPx(expr: string): number {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:0;height:${expr}`;
  document.body.appendChild(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return h;
}
