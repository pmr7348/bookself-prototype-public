import type { ReactNode } from "react";
import "./StickyActionBar.css";

/** 하단 고정 주 행동 바 — 안전 영역 안 (탭바가 있는 화면에서는 탭바 바로 위). 보조가 있으면 row(가로) · 기본은 세로로 쌓는다 · 토스트는 ToastProvider 가 이 막대 위로 올린다(rv-73) */
export function StickyActionBar({ children, row = false, testId = "sticky-action-bar", className = "" }: { children: ReactNode; row?: boolean; testId?: string; className?: string }) {
  return (
    <div className={`sticky-action${row ? " sticky-action--row" : ""}${className ? ` ${className}` : ""}`} data-testid={testId}>
      {children}
    </div>
  );
}
