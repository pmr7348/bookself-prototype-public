import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/** SEED 길이 토큰 값(".25s" · "50ms")을 밀리초로 — parseFloat 만 쓰면 .25s 가 0.25ms 가 된다 */
export const toMs = (v: string, fallback: number) => {
  const t = v.trim();
  const n = parseFloat(t);
  if (Number.isNaN(n)) return fallback;
  return t.endsWith("ms") ? n : t.endsWith("s") ? n * 1000 : n;
};

/** SEED 길이 토큰(--seed-duration-d4 등)을 밀리초로 읽는다 */
export const tokenMs = (name: string, fallback: number) => toMs(getComputedStyle(document.documentElement).getPropertyValue(name), fallback);

/** 움직임 줄이기 · 상태 주소(?state=)로 연 캡처 화면이면 모션을 건너뛴다 */
export const motionOff = () => matchMedia("(prefers-reduced-motion: reduce)").matches || "instant" in document.documentElement.dataset;

/** 숫자가 올라가는 연출 — 길이는 SEED d6 의 2배(토큰 값을 읽어 씀) · 감속 · 움직임 줄이기면 바로 값 */
export function useCountUp(target: number, enabled = true, delayMs = 0) {
  const [v, setV] = useState(() => (enabled && !motionOff() ? 0 : target));
  useEffect(() => {
    if (!enabled || motionOff()) {
      setV(target);
      return;
    }
    const d = toMs(getComputedStyle(document.documentElement).getPropertyValue("--seed-duration-d6"), 300);
    const t0 = performance.now() + delayMs;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / (d * 2)));
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, enabled]);
  return v;
}

export function useMedia(query: string) {
  const [m, setM] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    on();
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

const flipKey = (el: HTMLElement) => el.dataset.flip ?? el.dataset.card ?? "";

/** 목록 안 [data-flip] 항목이 필터 · 상태 변경으로 자리가 바뀌면 transform 으로 이동한다 (탭이 바뀌면 건너뜀 — 그땐 목록이 새로 들어온다) */
export function useFlip(ref: RefObject<HTMLElement | null>, signature: string, group: string, live = false, selector = "[data-flip]") {
  const prev = useRef<{ group: string; sig: string; pos: Map<string, [number, number]> }>({ group, sig: signature, pos: new Map() });
  useLayoutEffect(() => {
    const root = ref.current;
    const next = new Map<string, [number, number]>();
    if (!root) {
      prev.current = { group, sig: signature, pos: next };
      return;
    }
    const items = [...root.querySelectorAll<HTMLElement>(selector)];
    items.forEach((el) => next.set(flipKey(el), [el.offsetLeft, el.offsetTop]));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || "instant" in document.documentElement.dataset;
    // live: 매 그림마다 자리를 기록하고 signature 가 바뀐 그림에서만 옮긴다 (그 사이 다른 이유로 생긴 자리 변화가 옛 자리로 남지 않게)
    if (!reduce && prev.current.group === group && (!live || prev.current.sig !== signature)) {
      const cs = getComputedStyle(root);
      const duration = toMs(cs.getPropertyValue("--seed-duration-d5"), 250);
      const easing = cs.getPropertyValue("--seed-timing-function-easing").trim() || "ease";
      items.forEach((el) => {
        const before = prev.current.pos.get(flipKey(el));
        const after = next.get(flipKey(el))!;
        if (!before) return;
        const dx = before[0] - after[0];
        const dy = before[1] - after[1];
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration, easing });
      });
    }
    prev.current = { group, sig: signature, pos: next };
  }, live ? undefined : [ref, signature, group]);
}
