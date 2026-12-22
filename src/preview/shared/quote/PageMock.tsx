// 시안용 — 글자를 읽은 사진(2D 그림): 종이 쪽 위에 글줄을 막대로 그리고, 고른 줄 자리에 반투명 띠를 얹는다 (vis-20 강조 문법 · 눌러서 고르는 면은 아님)
import type { CSSProperties } from "react";
import { t } from "../../../lib/content";

const GAP = 30;
export function PageMock({ lines, sel, className = "", focus = -1, ratio }: { lines: string[]; sel: Set<number>; className?: string; focus?: number; ratio?: "strip" }) {
  const h = Math.max(lines.length * GAP + 36, 400);
  // strip(모바일 작은 사진): 고른 첫 줄 근처만 보이게 세로로 옮긴다 — 위로 올린 만큼 transform
  const shift = ratio === "strip" && focus >= 0 ? Math.max(0, Math.min(h - 120, focus * GAP - 36)) : 0;
  return (
    <div className={`pm ${className}`} role="img" aria-label={t("screens.quote-pick.default.photo-alt")}>
      <svg className="pm__svg" viewBox={`0 0 300 ${ratio === "strip" ? 120 : h}`} preserveAspectRatio={ratio === "strip" ? "xMidYMin slice" : "xMidYMin meet"} aria-hidden="true">
        <g style={{ transform: `translateY(${-shift}px)`, transition: "transform var(--seed-duration-d6) var(--seed-timing-function-easing)" } as CSSProperties}>
          <rect className="pm__page" x="14" y="6" width="272" height={h + 2000} rx="6" />
          {lines.map((l, i) => {
            const w = Math.min(236, Math.max(26, l.length * 8.2));
            const y = 30 + i * GAP;
            const num = /^\d+$/.test(l);
            return (
              <g key={i}>
                <rect className="pm__band" data-on={sel.has(i) ? "" : undefined} x="22" y={y - 10} width="256" height={GAP - 6} rx="3" />
                <rect className={num ? "pm__ink pm__ink--num" : "pm__ink"} x={num ? 138 : 32} y={y - 1} width={num ? 24 : w} height={7} rx="3.5" />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}
