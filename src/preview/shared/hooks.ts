// 시안용 공통 훅 — 목록 상태 · 스크롤 시 탭/필터 숨김 · 카드 자리 이동(FLIP). 길이 · 곡선은 SEED 토큰 값을 읽어 쓴다
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { BOOKS, type Book } from "./data";

/** SEED 길이 토큰 값(".25s" · "50ms")을 밀리초로 — parseFloat 만 쓰면 .25s 가 0.25ms 가 된다 */
export const toMs = (v: string, fallback: number) => {
  const t = v.trim();
  const n = parseFloat(t);
  if (Number.isNaN(n)) return fallback;
  return t.endsWith("ms") ? n : t.endsWith("s") ? n * 1000 : n;
};

/** 책 목록 — 관리 창에서 바꾼 값이 카드에 바로 반영된다 */
export function useLibrary() {
  const [books, setBooks] = useState<Book[]>(BOOKS);
  const update = useCallback((id: string, patch: Partial<Book>) => setBooks((l) => l.map((b) => (b.id === id ? { ...b, ...patch } : b))), []);
  return { books, update };
}

/** 숫자가 올라가는 연출 — 길이는 SEED d6 의 2배(토큰 값을 읽어 씀) · 감속 · reduced-motion 이면 바로 값 */
export function useCountUp(target: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setV(target);
      return;
    }
    const d = toMs(getComputedStyle(document.documentElement).getPropertyValue("--seed-duration-d6"), 300);
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / (d * 2));
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

/** 아래로 스크롤하면 숨기고(PRD 8장 scrolled) 위로 올리면 다시 보인다. initial=true 면 숨긴 채 시작(캡처용 ?state=scrolled) */
export function useScrollHide(ref: RefObject<HTMLElement | null>, initial = false) {
  const [hidden, setHidden] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (initial) el.scrollTop = 320;
    let last = el.scrollTop;
    const on = () => {
      const y = el.scrollTop;
      const dy = y - last;
      if (Math.abs(dy) < 6) return;
      setHidden(dy > 0 && y > 96);
      last = y;
    };
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, [ref, initial]);
  return hidden;
}

/** 목록 안 [data-flip] 항목이 필터 · 상태 변경으로 자리가 바뀌면 transform 으로 이동한다 (탭이 바뀌면 건너뜀 — 그땐 목록이 새로 들어온다) */
export function useFlip(ref: RefObject<HTMLElement | null>, signature: string, group: string) {
  const prev = useRef<{ group: string; pos: Map<string, [number, number]> }>({ group, pos: new Map() });
  useLayoutEffect(() => {
    const root = ref.current;
    const next = new Map<string, [number, number]>();
    if (!root) {
      prev.current = { group, pos: next };
      return;
    }
    const items = [...root.querySelectorAll<HTMLElement>("[data-flip]")];
    items.forEach((el) => next.set(el.dataset.flip!, [el.offsetLeft, el.offsetTop]));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && prev.current.group === group) {
      const cs = getComputedStyle(root);
      const duration = toMs(cs.getPropertyValue("--seed-duration-d5"), 250);
      const easing = cs.getPropertyValue("--seed-timing-function-easing").trim() || "ease";
      items.forEach((el) => {
        const before = prev.current.pos.get(el.dataset.flip!);
        const after = next.get(el.dataset.flip!)!;
        if (!before) return;
        const dx = before[0] - after[0];
        const dy = before[1] - after[1];
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, easing });
      });
    }
    prev.current = { group, pos: next };
  }, [ref, signature, group]);
}
