import { useEffect, useRef, useState, type ReactNode } from "react";
import "./StickyHead.css";

type Props = {
  /** 막대 맨 아래에 붙는 순간 1px 선을 켤지 — 탭 바닥선이 맨 아래면 false */
  showLine?: boolean;
  className?: string;
  testId?: string;
  /** 함수로 주면 붙은 여부(stuck)를 받는다 — 월 머리 버튼의 testid 가 붙으면 memo-month-open-stuck 으로 바뀐다 (design-rules 0-10e) */
  children: ReactNode | ((stuck: boolean) => ReactNode);
};

/** 가장 가까운 스크롤 조상 — 없으면 null(뷰포트) */
function scroller(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

/** 스크롤하는 본문 위에 늘 붙는 막대 — 붙은 순간에만 아래 1px 선이 d3 로 나타난다 (높이 · 위치는 그대로) */
export function StickyHead({ showLine = true, className = "", testId, children }: Props) {
  const sentinel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  /** 감시 요소가 위로 지나갔다 */
  const [above, setAbove] = useState(false);
  /** 막대가 아직 화면 안에 있다 — 월 구간이 끝나 다음 머리에 완전히 밀려 올라간 머리는 붙은 것이 아니다 (히스토리 「메모」 월 머리) */
  const [shown, setShown] = useState(true);
  const stuck = above && shown;
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const root = scroller(el);
    // 붙는 자리가 맨 위가 아니면(고정 상단 바 아래 · 검색 머리 아래) 붙음 판정 기준선도 그만큼 내린다 — 막대가 실제로 붙는 순간에 맞춘다 (design-rules 0-13g)
    const off = Math.max(0, Math.round(parseFloat(getComputedStyle(bar.current ?? el).top) || 0));
    const io = new IntersectionObserver(
      ([e]) => {
        const top = e.rootBounds?.top ?? 0;
        setAbove(!e.isIntersecting && e.boundingClientRect.top < top);
      },
      { root, rootMargin: off ? `-${off}px 0px 0px 0px` : undefined, threshold: 0 },
    );
    io.observe(el);
    const bel = bar.current;
    const io2 = new IntersectionObserver(([e]) => setShown(e.isIntersecting), { root, rootMargin: off ? `-${off}px 0px 0px 0px` : undefined, threshold: 0 });
    if (bel) io2.observe(bel);
    return () => {
      io.disconnect();
      io2.disconnect();
    };
  }, []);
  return (
    <>
      <div ref={sentinel} className="sticky-head__sentinel" aria-hidden="true" />
      <div ref={bar} className={`sticky-head ${className}`} data-stuck={stuck && showLine ? "" : undefined} data-testid={testId}>
        {typeof children === "function" ? children(stuck) : children}
      </div>
    </>
  );
}
