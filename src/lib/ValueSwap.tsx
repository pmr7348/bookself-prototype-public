import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motionOff, tokenMs } from "./hooks";
import "./ValueSwap.css";

/**
 * 같은 칸에서 값이 바뀔 때의 짧은 교차 페이드 (design-rules 7-2 「책 관리 창 안」 · 8절) — 옛 값은 투명해지고(d3 · exit) 새 값은 진해진다(d3 · enter).
 * 두 값이 같은 칸에 겹쳐 있어 자리가 움직이지 않는다 · 옛 값은 눌리지 않고 읽히지 않는다 · 움직임 줄이기 · 상태 주소로 열 때는 즉시 바뀐다.
 * `id` 가 바뀌면 옛 `children` 을 잠깐 남긴다. 처음 그릴 때는 모션이 없다.
 */
export function ValueSwap({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const last = useRef({ id, node: children });
  const [ghost, setGhost] = useState<ReactNode>(null);
  useLayoutEffect(() => {
    if (last.current.id === id) return;
    const old = last.current.node;
    last.current = { id, node: children };
    if (motionOff()) return;
    setGhost(old);
    const tm = window.setTimeout(() => setGhost(null), tokenMs("--seed-duration-d3", 150));
    return () => window.clearTimeout(tm);
    
  }, [id]);
  useEffect(() => {
    last.current.node = children;
  });
  return (
    <span className={`vswap${className ? ` ${className}` : ""}`}>
      {ghost !== null && (
        <span className="vswap__ghost" aria-hidden="true" {...{ inert: true }}>
          {ghost}
        </span>
      )}
      <span className="vswap__cur" data-live={ghost !== null ? "" : undefined}>
        {children}
      </span>
    </span>
  );
}
