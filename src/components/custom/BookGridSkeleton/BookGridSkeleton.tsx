import { Skeleton } from "@seed-design/react";
import "./BookGridSkeleton.css";

/** 격자 로딩 자리표시 — 실제 격자와 같은 열 수(.grid-list) · 12칸 · 표지 비율 + 제목 줄 + 보조 줄 */
export function BookGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <ul className="grid-list" aria-hidden="true" data-testid="grid-skeleton">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="grid-skel">
          <Skeleton radius="0" className="grid-skel__cover" />
          <span className="grid-skel__info">
            <Skeleton height="lineHeight.t3" className="grid-skel__line grid-skel__line--title" />
            <Skeleton height="lineHeight.t3" className="grid-skel__line grid-skel__line--sub" />
          </span>
        </li>
      ))}
    </ul>
  );
}
