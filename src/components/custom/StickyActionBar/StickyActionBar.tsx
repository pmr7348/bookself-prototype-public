import type { ReactNode } from "react";
import "./StickyActionBar.css";

/** 하단 고정 주 행동 바 — 안전 영역 안 (탭바가 있는 화면에서는 탭바 바로 위). 보조가 있으면 row(가로) · 기본은 세로로 쌓는다 · 토스트는 이 막대(data-toast-anchor) 위에 앉는다(design-rules 0-20a) */
export function StickyActionBar({ children, row = false, testId = "sticky-action-bar", className = "", aboveNav = false }: { children: ReactNode; row?: boolean; testId?: string; className?: string; /** 모바일에서 하단 바(탭바) 위에 얹히는 막대 — 하단 바가 숨으면 화면 맨 아래로 내려오고 나타나면 그 위로 올라간다(위치만 · transform · design-rules 0-13f). 하단 바가 없는 화면(일괄 선택 · 하위 화면)은 거짓 */ aboveNav?: boolean }) {
  return (
    <div data-toast-anchor="" data-above-nav={aboveNav ? "" : undefined} className={`sticky-action${row ? " sticky-action--row" : ""}${className ? ` ${className}` : ""}`} data-testid={testId}>
      {children}
    </div>
  );
}
