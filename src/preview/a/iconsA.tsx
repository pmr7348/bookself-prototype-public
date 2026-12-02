// 시안용 — 24 격자 인라인 SVG (SEED 아이콘 패키지 미설치) · currentColor
const svg = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);
export const IconChevronDown = svg(<path d="m6 9 6 6 6-6" />);
export const IconClose = svg(<path d="M6 6l12 12M18 6 6 18" />);
export const IconTrashA = svg(
  <>
    <path d="M4 7h16M10 11v6M14 11v6" />
    <path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
  </>,
);

// 보기 전환 아이콘(목록 · 격자) · 구매(가방)
export const IconViewList = svg(
  <>
    <rect x="3.5" y="4.5" width="4.5" height="4.5" rx="1" />
    <path d="M12 7h8.5" />
    <rect x="3.5" y="10.25" width="4.5" height="4.5" rx="1" />
    <path d="M12 12.5h8.5" />
    <rect x="3.5" y="16" width="4.5" height="4.5" rx="1" />
    <path d="M12 18.25h8.5" />
  </>,
);
export const IconViewGrid = svg(
  <>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </>,
);
export const IconBag = svg(
  <>
    <path d="M5.5 8h13l-1 11.2a1.5 1.5 0 0 1-1.5 1.3H8a1.5 1.5 0 0 1-1.5-1.3L5.5 8Z" />
    <path d="M9 10.5V7a3 3 0 0 1 6 0v3.5" />
  </>,
);
