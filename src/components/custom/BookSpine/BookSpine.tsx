import type { CSSProperties } from "react";
import "./BookSpine.css";

/** ISBN(책 id) 해시 — 같은 책은 늘 같은 폭 · 높이 · 띠 (새로 그려도 흔들리지 않는다) */
export const spineHash = (id: string) => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
/** 폭 칸 번호(0~2) — 일반 · 얇은 폭 모두 같은 번호를 쓴다 */
export const spineWidthIndex = (id: string) => spineHash(id) % 3;

/** 표지 색이 없을 때 — 로고 책등 6색(프로젝트 변수 --op-spine-1~6 · brand.css)에서 해시로 고정 배정 */
const FALLBACK = ["var(--op-spine-1)", "var(--op-spine-2)", "var(--op-spine-3)", "var(--op-spine-4)", "var(--op-spine-5)", "var(--op-spine-6)"];

/** #RRGGBB 의 상대 휘도(0~1) — 연한 표지 판별용 */
function luminance(hex: string): number | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

type Props = {
  id: string;
  /** Book.coverColor (#RRGGBB) — null · 없으면 6색 해시 배정 */
  color?: string | null;
  tier: "normal" | "thin";
  /** full = 펼친 선반(높이 x8~x12 · 3톤 · 띠) · mini = 접힌 띠(높이 x2~x3 · 평면) */
  variant: "full" | "mini";
  /** 선반당 최대 1권 — 앞 책에 기대어 선 책 (full · k=1 일반 폭만) */
  lean?: boolean;
  /** 낙하 시작 지연(CSS calc 문자열 · full 만) */
  delay?: string;
};

/** 책 한 권의 책등 — 장식(aria-hidden). 색 3톤은 CSS color-mix, 책 색은 inline color(데이터)로만 넘긴다 */
export function BookSpine({ id, color, tier, variant, lean, delay }: Props) {
  const h = spineHash(id);
  const light = color ? (luminance(color) ?? 0) > 0.6 : false;
  const style: CSSProperties = { color: color || FALLBACK[h % FALLBACK.length] };
  if (delay) style.animationDelay = delay;
  return (
    <i
      className="spine"
      aria-hidden="true"
      data-tier={tier}
      data-v={variant}
      data-w={h % 3}
      data-h={variant === "full" ? (h >>> 3) % 4 : (h >>> 3) % 3}
      data-band={variant === "full" && (h >>> 5) % 3 === 0 ? "" : undefined}
      data-light={light ? "" : undefined}
      data-lean={lean ? "" : undefined}
      style={style}
    />
  );
}
