import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useInertBehind } from "../../../lib/useInertBehind";
import "./QuoteWindowLayer.css";

type Props = {
  /** 폭 ≥ 768 — 어둡게 층 · 가운데 창 (모바일은 전체 화면이라 어둡게 층이 없다) */
  wide: boolean;
  /** 닫히는 중 — 어둡게 층 · 창이 투명해진다 (d5 exit) */
  closing?: boolean;
  /** 닫기 · Esc · 어둡게 층 누르기 공통 (고른 줄이 있으면 확인 창이 먼저 — 호출한 쪽이 정한다) */
  onRequestClose: () => void;
  /** 창 위에 확인 창 · 시트가 떠 있을 때는 Esc · 어둡게 층 누르기를 받지 않는다 */
  closeActive?: boolean;
  children: ReactNode;
};

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * 문장 찍기 · 고르기 창 층 (design-rules 0-15a) — 어디서 열든(책 관리 패널 · 히스토리 메모 패널 · 빠른 입구 · 단독 화면)
 * `document.body` 바로 아래 포털 루트 하나에 그린다. 패널의 transform · contain 안에 갇히지 않는다.
 * 찍기 창 ↔ 고르기 창을 갈아끼워도 이 층(어둡게 층)은 그대로다. 떠 있는 동안 셸은 inert · 포커스는 창 안에 가둔다.
 */
export function QuoteWindowLayer({ wide, closing = false, onRequestClose, closeActive = true, children }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  // 창을 연 단추 — 닫으면 그 단추로 돌아간다. 사라졌으면 가까운 보이는 조상으로 한 번만 (포커스가 BODY 로 떨어지지 않게)
  const [origin] = useState(() => {
    const el = document.activeElement as HTMLElement | null;
    const chain: HTMLElement[] = [];
    for (let n: HTMLElement | null = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) chain.push(n);
    return chain;
  });
  useInertBehind(rootRef, true);
  // 이 층은 늘 맨 위다 — 아래에서 열린 시트 · 창의 낭독 가림(aria-hidden · inert)이 이 층을 덮지 못하게 한다. 「자세히」에서 돌아와 시트와 한꺼번에 그려질 때 필요하다 (design-rules 0-15a)
  useEffect(() => {
    const layer = rootRef.current;
    if (!layer) return;
    const clear = () => {
      layer.removeAttribute("inert");
      layer.removeAttribute("aria-hidden");
    };
    clear();
    const mo = new MutationObserver(clear);
    mo.observe(layer, { attributes: true, attributeFilter: ["inert", "aria-hidden"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const layer = rootRef.current;
    // 포커스를 창 안으로 — 안에 아무것도 없으면(셸이 inert 가 되며 BODY 로 떨어진 때) 층 자신이 받아 Esc · Tab 이 이 창 안에서 돈다. 창 제목으로 가는 일은 호출한 쪽이 이어서 한다
    if (layer && !layer.contains(document.activeElement)) layer.focus({ preventScroll: true });
    return () => {
      // 개발 모드(StrictMode)가 효과를 껐다 켜는 동안에는 층이 아직 붙어 있다 — 진짜로 닫힐 때만 돌려준다
      if (layer?.isConnected) return;
      const active = document.activeElement;
      // 닫힘 직후 다른 곳(문장 칸)이 이미 포커스를 받았으면 건드리지 않는다
      if (active && active !== document.body && active !== document.documentElement) return;
      const target = origin.find((n) => n.isConnected && n.getClientRects().length > 0);
      if (!target) return;
      if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
  }, [origin]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    // 창 위 확인 창 · 시트(포털)에서 올라온 키는 그쪽 몫이다
    if (!root || !root.contains(e.target as Node)) return;
    if (e.key === "Escape" && closeActive) {
      e.preventDefault();
      onRequestClose();
      return;
    }
    if (e.key !== "Tab" || !closeActive) return;
    // 포커스 가둠 — 창 안에서만 돈다
    const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getClientRects().length > 0 && !n.closest("[hidden], [inert]"));
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (active === last || !items.includes(active as HTMLElement))) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div ref={rootRef} className="qwl" tabIndex={-1} data-wide={wide ? "" : undefined} data-closing={closing ? "" : undefined} onKeyDown={onKeyDown} data-testid="quote-window-root">
      {wide && <div className="qwl__scrim" aria-hidden="true" onClick={() => closeActive && onRequestClose()} data-testid="quote-capture-scrim" />}
      {children}
    </div>,
    document.body,
  );
}
