/**
 * 기록 목록이 닫힌 뒤의 포커스 (design-rules 0-20d) — 목록 · 그 위의 창 · 확인 창이 모두 사라지고 뒤 화면이 그려진 뒤에 옮긴다.
 * 늘 preventScroll · 보이는 것만. 창이 스스로 돌려주려던 자리가 사라져 BODY 로 떨어지면 잠깐 동안 다시 잡는다(사용자가 손대면 그만둔다).
 */
const OVER = '.memo-flow[data-variant="feed"], [data-testid="book-manage-sheet"]:not(.manage--panel), .seed-content-dialog__content';

/** 화면에 보이는 것 — 숨긴 피드 · 검색 뒤의 같은 줄 · 빠지는 중 · inert 안은 제외 */
export function shown<T extends Element>(el: T | null | undefined): el is T {
  return !!el && el.isConnected && el.getClientRects().length > 0 && !el.closest("[inert], [data-leaving]") && getComputedStyle(el).visibility !== "hidden";
}
/** 지금 화면 안에 들어와 있는 것 — 스크롤하지 않고 고를 수 있는 자리 */
export function inViewport(el: Element) {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < window.innerHeight;
}
export const firstShown = (selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(selector)).find((e) => shown(e)) ?? null;

let stop: (() => void) | null = null;

/** `pick(late)` — 옮길 자리. 아직 그려지지 않았으면 null. `late` 는 기다릴 만큼 기다렸다는 뜻(이때는 제목으로) */
export function focusWhenClear(pick: (late: boolean) => HTMLElement | null) {
  stop?.();
  let timer = 0;
  let count = 0;
  let held = 0;
  const end = () => {
    window.clearTimeout(timer);
    document.removeEventListener("pointerdown", end, true);
    document.removeEventListener("keydown", end, true);
    if (stop === end) stop = null;
  };
  const step = () => {
    count += 1;
    if (count > 80) return end();
    // 목록 · 창이 닫히는 중이면 기다린다
    if (!document.querySelector(OVER)) {
      const active = document.activeElement;
      if (held === 0 || !active || active === document.body) {
        const el = pick(count > 25);
        if (el) {
          if (!el.hasAttribute("tabindex") && el.tabIndex < 0) el.setAttribute("tabindex", "-1");
          el.focus({ preventScroll: true });
          held = held || 1;
        }
      }
      if (held) held += 1;
      if (held > 12) return end();
    }
    timer = window.setTimeout(step, 50);
  };
  stop = end;
  document.addEventListener("pointerdown", end, true);
  document.addEventListener("keydown", end, true);
  timer = window.setTimeout(step, 50);
}
