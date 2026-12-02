import { useLayoutEffect, useRef, type RefObject } from "react";
import { motionOff, toMs } from "./hooks";

type Pos = { y: number; h: number };

/** 가장 가까운 스크롤 조상 */
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

/**
 * 모아 보기 — 지운 줄 · 묶음 · 월 구간이 빠진 뒤 아래 것들이 올라오는 움직임 (design-rules 0-8d · d5 · easing).
 * [data-flip] 요소(월 구간 · 묶음 · 줄)의 스크롤 안 세로 자리를 매번 적어 두고, signature 가 바뀐 그림에서만 옛 자리에서 제자리로 옮긴다.
 * 안쪽 요소는 바깥 요소가 움직인 만큼을 뺀 나머지만 움직인다. 높이는 애니메이션하지 않는다(면은 즉시 새 높이 · transform 만 · rv-210).
 */
export function useFeedFlip(ref: RefObject<HTMLElement | null>, signature: string) {
  const prev = useRef<{ sig: string; pos: Map<string, Pos> }>({ sig: signature, pos: new Map() });
  useLayoutEffect(() => {
    const root = ref.current;
    const next = new Map<string, Pos>();
    if (!root) {
      prev.current = { sig: signature, pos: next };
      return;
    }
    const main = scrollerOf(root);
    const base = main ? main.getBoundingClientRect().top - main.scrollTop : 0;
    const els = [...root.querySelectorAll<HTMLElement>("[data-flip]")];
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      next.set(el.dataset.flip!, { y: r.top - base, h: r.height });
    });
    if (prev.current.sig !== signature && !motionOff()) {
      const cs = getComputedStyle(root);
      const duration = toMs(cs.getPropertyValue("--seed-duration-d5"), 250);
      const easing = cs.getPropertyValue("--seed-timing-function-easing").trim() || "ease";
      const delta = new Map<string, number>();
      els.forEach((el) => {
        const key = el.dataset.flip!;
        const before = prev.current.pos.get(key);
        const now = next.get(key)!;
        if (!before) return;
        const own = before.y - now.y;
        delta.set(key, own);
        const parent = el.parentElement?.closest<HTMLElement>("[data-flip]");
        const dy = own - (parent ? (delta.get(parent.dataset.flip!) ?? 0) : 0);
        if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration, easing });
      });
    }
    prev.current = { sig: signature, pos: next };
  });
}
