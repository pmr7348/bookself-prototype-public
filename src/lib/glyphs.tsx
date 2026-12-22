// UI 글리프 — 24 격자 · 선 두께 2 · currentColor (SEED 아이콘 패키지는 아직 설치되지 않아 인라인으로 둔다)
import type { ReactNode } from "react";

const base = { className: "glyph", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const wrap = (children: ReactNode) => (
  <svg {...base} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const GlyphTrash = wrap(
  <>
    <path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7" />
    <path d="M10 11v5M14 11v5" />
  </>,
);
export const GlyphBook = wrap(
  <>
    <path d="M6 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6" />
    <path d="M6 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2" />
    <path d="M9 8h6" />
  </>,
);
export const GlyphChevronRight = wrap(<path d="m9 6 6 6-6 6" />);
export const GlyphChevronLeft = wrap(<path d="m15 6-6 6 6 6" />);
export const GlyphClose = wrap(<path d="M6 6l12 12M18 6 6 18" />);
export const GlyphSearch = wrap(
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </>,
);
export const GlyphScanFrame = wrap(
  <>
    <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8" />
    <path d="M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8" />
    <path d="M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16" />
    <path d="M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
    <path d="M8 9v6M11 9v6M14 9v6M16.5 9v6" />
  </>,
);
export const GlyphExternal = wrap(
  <>
    <path d="M14 5h5v5" />
    <path d="M19 5 11 13" />
    <path d="M18 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />
  </>,
);
export const GlyphCamera = wrap(
  <>
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.2-2h6.6L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5Z" />
    <circle cx="12" cy="13" r="3.2" />
  </>,
);
export const GlyphChevronDown = wrap(<path d="m6 9 6 6 6-6" />);
export const GlyphChevronUp = wrap(<path d="m6 15 6-6 6 6" />);

// 보기 전환(목록 · 격자) · 구매(가방) — 클로드 제작 인라인 SVG
export const GlyphViewList = wrap(
  <>
    <rect x="3.5" y="4.5" width="4.5" height="4.5" rx="1" />
    <path d="M12 7h8.5" />
    <rect x="3.5" y="10.25" width="4.5" height="4.5" rx="1" />
    <path d="M12 12.5h8.5" />
    <rect x="3.5" y="16" width="4.5" height="4.5" rx="1" />
    <path d="M12 18.25h8.5" />
  </>,
);
export const GlyphViewGrid = wrap(
  <>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </>,
);
export const GlyphBag = wrap(
  <>
    <path d="M5.5 8h13l-1 11.2a1.5 1.5 0 0 1-1.5 1.3H8a1.5 1.5 0 0 1-1.5-1.3L5.5 8Z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </>,
);

// 해석 카드 글리프 — 늘어남 · 줄어듦 · 같음 · 처음 (24 격자 · stroke)
export const GlyphTrendUp = wrap(
  <>
    <path d="m4 16 6-6 4 4 6-7" />
    <path d="M15 7h5v5" />
  </>,
);
export const GlyphTrendDown = wrap(
  <>
    <path d="m4 8 6 6 4-4 6 7" />
    <path d="M15 17h5v-5" />
  </>,
);
export const GlyphEqual = wrap(<path d="M5 9h14M5 15h14" />);
export const GlyphSpark = wrap(
  <>
    <path d="M12 4v5M12 15v5M4 12h5M15 12h5" />
    <path d="m7 7 1.5 1.5M15.5 15.5 17 17M17 7l-1.5 1.5M8.5 15.5 7 17" />
  </>,
);

// 마이 메뉴 아이콘 5종 — 24 격자 · 선 두께 2 · 같은 한 세트 (design-rules 1-10 · visual-spec my.menu.iconCover)
export const GlyphGear = wrap(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M18 6l-1.4 1.4M7.4 16.6 6 18" />
    <circle cx="12" cy="12" r="6.5" />
  </>,
);
export const GlyphInfo = wrap(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.5" />
    <path d="M12 7.6v.01" />
  </>,
);
export const GlyphChat = wrap(
  <>
    <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V16h-.5A1.5 1.5 0 0 1 5 14.5Z" />
    <path d="M9 9.5h6M9 12.5h4" />
  </>,
);
export const GlyphDocument = wrap(
  <>
    <path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5A1.5 1.5 0 0 1 7 3.5Z" />
    <path d="M14 3.5V8h4M9 12.5h6M9 16h6" />
  </>,
);
export const GlyphShield = wrap(
  <>
    <path d="M12 3.5 5.5 6v5.5c0 4 2.7 7 6.5 9 3.8-2 6.5-5 6.5-9V6Z" />
    <path d="m9 12 2.2 2.2L15.2 10" />
  </>,
);
/** 설문 입구 — 체크 목록(클립보드 윤곽 + 체크 표시 두 줄 · design-rules 0-12f) */
export const GlyphSurvey = wrap(
  <>
    <path d="M9 4.5h6M9.5 3h5a1 1 0 0 1 1 1v1.5h1.5A1.5 1.5 0 0 1 18.5 7v12a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 19V7A1.5 1.5 0 0 1 7 5.5h1.5V4a1 1 0 0 1 1-1Z" />
    <path d="m8.5 11 1.2 1.2L12 9.9M8.5 16l1.2 1.2L12 14.9M14 11.5h2.5M14 16.5h2.5" />
  </>,
);

/** 체크 — 정렬 시트의 지금 값 표시 (24 격자) */
export const GlyphCheck = wrap(<path d="m5.5 12.5 4.2 4.2 8.8-9.4" />);
/** 더하기 — 「다음 장」 제안 칩의 앞 표시 (24 격자 · 선 두께는 GlyphCheck 와 같다) */
export const GlyphPlus = wrap(<path d="M12 5v14M5 12h14" />);

/** 「메모 찾기」 — 종이(접힌 모서리) + 줄 둘 + 오른쪽 아래 작은 돋보기. 탭 「검색」 돋보기(GlyphSearch)와 구별된다 (design-rules 0-10l ⑥) */
export const GlyphMemoFind = wrap(
  <>
    <path d="M6 3h8l4 4v3M6 3v18h5" />
    <path d="M9 9h4M9 13h2" />
    <circle cx="16" cy="16" r="3" />
    <path d="m18.2 18.2 2.3 2.3" />
  </>,
);
/** 인용 부호 — 문장 카드 머리 (채운 모양) */
export const GlyphQuoteMark = wrap(
  <>
    <path fill="currentColor" stroke="none" d="M6.2 17.5c-1.3-1.1-2-2.7-2-4.8 0-3.6 2.1-6.3 5.6-7.7l.9 1.4c-2 1-3 2.4-3.1 4h2.6v7.1H6.2Z" />
    <path fill="currentColor" stroke="none" d="M15.4 17.5c-1.3-1.1-2-2.7-2-4.8 0-3.6 2.1-6.3 5.6-7.7l.9 1.4c-2 1-3 2.4-3.1 4h2.6v7.1h-4Z" />
  </>,
);
