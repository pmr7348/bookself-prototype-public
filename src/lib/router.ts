import { useEffect, useRef, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let nonce = 0;
let beforeNavigate: ((to: string) => void) | null = null;

/** 개발 · 캡처 모드에서 msw 가 이동 때마다 그 화면의 기본 시나리오로 바꾸려고 건다 */
export function onBeforeNavigate(fn: (to: string) => void) {
  beforeNavigate = fn;
}

const emit = () => listeners.forEach((l) => l());

// ── 겹침 화면(시트 · 다이얼로그 · 팝오버)과 뒤로 (design-rules 1-3d · ft-17) ─────────────
// 겹침이 열리면 history 항목을 하나 더 쌓고, 뒤로(브라우저 · 기기)는 화면을 떠나지 않고 맨 위 겹침 하나만 닫는다.
type Entry = { close: () => void };
const overlays: Entry[] = [];
// 우리가 일부러 부른 history.back() 이 낳는 popstate 개수 — 화면 이동으로 읽지 않는다
let pendingPops = 0;
let queuedNavigation: (() => void) | null = null;
// 되살리는 겹침이 새 항목을 쌓지 않고 이미 있는 항목을 쓰게 하는 개수 (lib/photoReturn.ts)
let adopt = 0;

/** 지금 쌓여 있는 겹침 항목 수 */
export const overlayCount = () => overlays.length;
/** 앞으로 되살릴 겹침 n 개는 history 항목을 새로 쌓지 않는다 — 떠날 때 남은 항목이 이미 있다. 쓰이지 않은 몫은 잠시 뒤 버린다 */
export function adoptOverlays(n: number, ms: number) {
  adopt = n;
  window.setTimeout(() => (adopt = 0), ms);
}

window.addEventListener("popstate", () => {
  if (pendingPops > 0) {
    pendingPops--;
    if (pendingPops === 0 && queuedNavigation) {
      const run = queuedNavigation;
      queuedNavigation = null;
      run();
    }
    return;
  }
  // 「자세히」 왕복 복원 — 되돌아온 항목은 출발 화면의 모의 응답(시나리오)을 다시 건다 (design-rules 0-15a)
  if ((history.state as { photoReturn?: unknown } | null)?.photoReturn) beforeNavigate?.(`${location.pathname}${location.search}`);
  const top = overlays.pop();
  if (top) {
    // 사용자가 뒤로를 눌렀다 — history 는 이미 한 칸 돌아갔으니 겹침만 닫는다
    top.close();
    return;
  }
  nonce++;
  emit();
});

/** 겹침 화면이 열린 동안 쌓는 history 항목 — 돌려받은 함수로 정리한다 (UI 로 닫았을 때만 한 칸 되돌린다) */
function pushOverlay(entry: Entry) {
  overlays.push(entry);
  // 「자세히」에서 돌아와 겹침을 되살릴 때는 떠날 때 쌓여 있던 항목을 그대로 쓴다 — 항목이 불어나지 않는다
  if (adopt > 0) adopt--;
  else history.pushState({ overlay: true }, "", location.href);
  return () => {
    const i = overlays.indexOf(entry);
    if (i < 0) return; // 뒤로로 이미 닫혔거나, 화면 이동으로 버려졌다
    overlays.splice(i, 1);
    pendingPops++;
    history.back();
  };
}

/** open 이 true 인 동안 겹침 화면 하나로 등록한다. 뒤로를 누르면 onClose 가 불린다 */
export function useOverlayBack(open: boolean, onClose: () => void) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  // 개발 모드(StrictMode)는 마운트 직후 이펙트를 한 번 더 돌린다 — 곧바로 되살아나면 history 항목을 새로 쌓지 않고 그대로 쓴다(앞 항목을 되감는 back 이 뒤 항목을 지워 화면 밖으로 나가는 것을 막는다)
  const held = useRef<{ release: () => void; dropping: boolean } | null>(null);
  useEffect(() => {
    if (!open) return;
    let h = held.current;
    if (h) h.dropping = false;
    else {
      h = { release: pushOverlay({ close: () => closeRef.current() }), dropping: false };
      held.current = h;
    }
    const mine = h;
    return () => {
      mine.dropping = true;
      queueMicrotask(() => {
        if (!mine.dropping) return;
        mine.release();
        if (held.current === mine) held.current = null;
      });
    };
  }, [open]);
}

// 지금 화면 항목을 쌓으며 떠나온 경로 — 새로고침 · 주소로 바로 연 경우는 null
let entryFrom: string | null = null;

function go(to: string, replace: boolean) {
  beforeNavigate?.(to);
  delete document.documentElement.dataset.instant;
  // 이동하면 남은 겹침 화면 항목은 버린다 (화면이 통째로 바뀐다)
  overlays.length = 0;
  if (replace) history.replaceState(null, "", to);
  else {
    entryFrom = location.pathname;
    // app: true = 앱 안에서 이동해 들어온 항목 — 이 항목의 이전 항목도 앱 화면이다 (뒤로 가기의 갈 곳이 앱 안에 있다 · Q-16)
    history.pushState({ app: true }, "", to);
  }
  nonce++;
  emit();
}

export function navigate(to: string, opts?: { replace?: boolean }) {
  // 겹침을 닫느라 뒤로 가는 중이면 끝난 뒤에 이동한다 (먼저 이동하면 그 뒤로가 새 화면을 되돌린다)
  if (pendingPops > 0) {
    queuedNavigation = () => go(to, !!opts?.replace);
    return;
  }
  go(to, !!opts?.replace);
}

/** 쌓인 겹침 항목과 이 화면 항목을 한꺼번에 되감아 들어온 화면(from)으로 돌아간다. 들어온 곳이 from 이 아니면 replace 이동 */
export function leaveTo(to: string) {
  if (entryFrom === to && pendingPops === 0) {
    const n = overlays.length + 1;
    overlays.length = 0;
    entryFrom = null;
    pendingPops = 1;
    queuedNavigation = () => go(to, true);
    history.go(-n);
    return;
  }
  navigate(to, { replace: true });
}

export const goBack = () => history.back();

/** 앱 안에서 이동해 들어왔는가 — 주소로 바로 열었거나 앱 안 이동을 대체(replace)한 화면이면 false */
export const hasAppBack = () => (history.state as { app?: boolean } | null)?.app === true;

/**
 * 머리 ‹ — 앱 안 이전 화면이 있으면 그곳으로, 주소로 바로 열어 없으면 기본 화면으로 간다 (앱 밖 · 빈 페이지로 나가지 않는다 · Q-16)
 * fallback 은 화면 주소 또는 그것을 정하는 함수(로그인 전이면 로그인 같은)
 */
export function backOr(fallback: string | (() => Promise<string>)) {
  if (hasAppBack()) {
    history.back();
    return;
  }
  if (typeof fallback === "string") navigate(fallback, { replace: true });
  else void fallback().then((to) => navigate(to, { replace: true }));
}

export type Route = { screen: string; id: string | null; search: URLSearchParams; hash: string; key: string };

function snapshot() {
  return `${location.pathname}${location.search}${location.hash}#${nonce}`;
}

export function useRoute(): Route {
  const snap = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    snapshot,
  );
  const parts = location.pathname.split("/").filter(Boolean);
  return { screen: parts[0] ?? "", id: parts[1] ?? null, search: new URLSearchParams(location.search), hash: location.hash.replace(/^#/, ""), key: snap };
}
