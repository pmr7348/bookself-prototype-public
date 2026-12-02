import { useEffect, type RefObject } from "react";

/** 토스트 · 스낵바는 연출 위에서도 조작을 막지 않는다 (design-rules 0-10k ② · 1-6) */
const KEEP = ".toast-ghost, [class*='snackbar']";

/**
 * 화면 전체를 덮는 오버레이(첫 등록 성공 연출 · 일괄 완료 · 메모 전체 화면)가 떠 있는 동안 그 뒤 본문 · 하단 탭바(사이드바)를 inert 로 둔다 —
 * 눌림 · 포커스 · 낭독이 뒤로 새지 않게. 오버레이에서 문서 맨 위까지 올라가며 각 단계의 형제를 막고, 닫히면 원래대로 되돌린다 (design-rules 0-10k ②).
 */
export function useInertBehind(ref: RefObject<HTMLElement | null>, active: boolean) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const held: HTMLElement[] = [];
    for (let node: HTMLElement | null = el; node && node !== document.documentElement; node = node.parentElement) {
      const parent: HTMLElement | null = node.parentElement;
      if (!parent) break;
      for (const sib of Array.from(parent.children) as HTMLElement[]) {
        if (sib === node || sib.hasAttribute("inert") || sib.matches(KEEP) || sib.tagName === "SCRIPT") continue;
        sib.setAttribute("inert", "");
        held.push(sib);
      }
    }
    return () => held.forEach((s) => s.removeAttribute("inert"));
  }, [ref, active]);
}
