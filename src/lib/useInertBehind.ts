import { useEffect, type RefObject } from "react";

/** 토스트 · 스낵바는 연출 위에서도 조작을 막지 않는다 (design-rules 0-10k ② · 1-6) · 문장 찍기 · 고르기 창 층(.qwl)은 늘 맨 위라 아래 틀이 막지 않는다 — 「자세히」에서 돌아와 한꺼번에 그려질 때도 (0-15a) */
const KEEP = ".toast-ghost, [class*='snackbar'], .qwl";

type Options = { /** 앱 뿌리(#root) 안만 막는다(토스트 제외) — 문서 뿌리에 놓였든 셸 안에 놓였든 위에 뜨는 문서 뿌리의 포털은 막지 않는다 */ appRootOnly?: boolean };

/**
 * 화면 전체를 덮는 오버레이(첫 등록 성공 연출 · 일괄 완료 · 메모 전체 화면)가 떠 있는 동안 그 뒤 본문 · 하단 탭바(사이드바)를 inert 로 둔다 —
 * 눌림 · 포커스 · 낭독이 뒤로 새지 않게. 오버레이에서 문서 맨 위까지 올라가며 각 단계의 형제를 막고, 닫히면 원래대로 되돌린다 (design-rules 0-10k ②).
 */
export function useInertBehind(ref: RefObject<HTMLElement | null>, active: boolean, { appRootOnly = false }: Options = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const app = document.getElementById("root");
    if (appRootOnly && el.parentElement === document.body && app) {
      // 셸 밖(문서 뿌리)에 놓인 전체 화면은 앱 뿌리 안만 막는다 — 그 위에 뜨는 책 관리 창 · 확인 창 · 찍기 창의 포털은 막지 않는다 (design-rules 0-19b).
      // 토스트 영역은 앱 뿌리 안에 있어, 뿌리를 통째로 막으면 「되돌리기」가 눌리지 않는다 — 뿌리의 자식 가운데 토스트만 남기고 막는다
      const behind = (Array.from(app.children) as HTMLElement[]).filter((c) => !c.hasAttribute("inert") && !c.matches(KEEP));
      behind.forEach((c) => c.setAttribute("inert", ""));
      return () => behind.forEach((c) => c.removeAttribute("inert"));
    }
    const held: HTMLElement[] = [];
    // 셸 안에 놓인 전체 화면도 막는 곳은 앱 뿌리(#root) 안까지다 — 문서 뿌리의 포털(책 관리 창 · 확인 창)은 위에 뜨므로 막지 않는다 (design-rules 0-19b)
    const stop = appRootOnly && app?.contains(el) ? app : document.documentElement;
    for (let node: HTMLElement | null = el; node && node !== stop; node = node.parentElement) {
      const parent: HTMLElement | null = node.parentElement;
      if (!parent) break;
      for (const sib of Array.from(parent.children) as HTMLElement[]) {
        if (sib === node || sib.hasAttribute("inert") || sib.matches(KEEP) || sib.tagName === "SCRIPT") continue;
        // 앱 뿌리는 통째로 막지 않는다 — 토스트 영역이 그 안에 있어 「되돌리기」가 눌리지 않는다. 자식 가운데 토스트만 남기고 막는다 (design-rules 0-10k · 0-19b)
        for (const part of sib === app ? (Array.from(sib.children) as HTMLElement[]) : [sib]) {
          if (part.hasAttribute("inert") || part.matches(KEEP)) continue;
          part.setAttribute("inert", "");
          held.push(part);
        }
      }
    }
    return () => held.forEach((s) => s.removeAttribute("inert"));
  }, [ref, active, appRootOnly]);
}
