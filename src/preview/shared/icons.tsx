// 시안용 2D 아이콘 — 24 격자 · 선 두께 2 · currentColor (SEED 아이콘 패키지는 아직 설치되지 않음)
import type { ReactNode } from "react";

const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const wrap = (children: ReactNode) => (
  <svg {...base} aria-hidden="true">
    {children}
  </svg>
);

export const IconBooks = wrap(
  <>
    <path d="M5 4v16" />
    <path d="M10 4v16" />
    <path d="m14.5 5.5 4.2 14.2" />
  </>,
);
export const IconSearch = wrap(
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </>,
);
export const IconScan = wrap(
  <>
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" />
    <path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" />
    <path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16" />
    <path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
    <path d="M8 9v6M11 9v6M14 9v6M16.5 9v6" />
  </>,
);
export const IconHistory = wrap(
  <>
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </>,
);
export const IconPerson = wrap(
  <>
    <circle cx="12" cy="8.5" r="3.5" />
    <path d="M5 20c.8-3.6 3.4-5.5 7-5.5s6.2 1.9 7 5.5" />
  </>,
);

/** 로고 — 서로 다른 높이의 책등 4개 (빨강 · 노랑 · 검정 · 주황) */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="3" y="9" width="5" height="16" rx="1.2" fill="#EB003B" />
      <rect x="9.5" y="4" width="5" height="21" rx="1.2" fill="#F5B400" />
      <rect x="16" y="7" width="5" height="18" rx="1.2" fill="#1B1B1B" />
      <rect x="22.2" y="11" width="3.6" height="14" rx="1.2" fill="#F27A1A" />
    </svg>
  );
}

export const IconThumbUp = wrap(
  <>
    <path d="M8 11v9H5a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Z" />
    <path d="M8 11l3.5-6.5a1.8 1.8 0 0 1 3.3 1.2L14 9h4.6a1.6 1.6 0 0 1 1.6 1.9l-1.2 6.6a2 2 0 0 1-2 1.6H8" />
  </>,
);
export const IconThumbDown = wrap(
  <>
    <path d="M8 13V4H5a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h3Z" />
    <path d="M8 13l3.5 6.5a1.8 1.8 0 0 0 3.3-1.2L14 15h4.6a1.6 1.6 0 0 0 1.6-1.9L19 6.5A2 2 0 0 0 17 4.900H8" />
  </>,
);
export const IconFrown = wrap(
  <>
    <circle cx="12" cy="12" r="8" />
    <path d="M9 15.500c.8-1 1.800-1.500 3-1.500s2.200.5 3 1.500M9.500 10v.5M14.500 10v.5" />
  </>,
);
export const IconTrash = wrap(
  <>
    <path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.400L17 7" />
    <path d="M10 11v5M14 11v5" />
  </>,
);
export const IconBookOutline = wrap(
  <>
    <path d="M6 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6" />
    <path d="M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2" />
    <path d="M9 8h6" />
  </>,
);
export const IconExternal = wrap(<path d="m9 6 6 6-6 6" />);
