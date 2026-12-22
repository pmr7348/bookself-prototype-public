// 시안용 2D 아이콘 — 24 격자 · 선 두께 2 · currentColor (SEED 아이콘 패키지는 설치되지 않음)
import type { ReactNode } from "react";
const base = { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const w = (c: ReactNode) => <svg {...base} aria-hidden="true">{c}</svg>;
export const IBack = w(<path d="m15 5-7 7 7 7" />);
export const IClose = w(<path d="M6 6l12 12M18 6 6 18" />);
export const ICheck = w(<path d="m5 12.5 4.5 4.5L19 7.5" />);
export const ICamera = w(<><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="13" r="3.5" /></>);
export const IImage = w(<><rect x="4" y="5" width="16" height="14" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="m5 17 5-4.5 3 2.5 3-3 3 3" /></>);
export const IChevron = w(<path d="m9 6 6 6-6 6" />);
export const IQuote = <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M6 21.5C6 15 9 10.5 14.5 8.5l1 2C12.3 12 10.8 14 10.6 16.2c2.4.2 4 1.8 4 4.1 0 2.4-1.9 4.2-4.5 4.2C7.6 24.500 6 23.200 6 21.500Zm12.500 0c0-6.500 3-11 8.500-13l1 2c-3.200 1.500-4.700 3.500-4.900 5.700 2.400.2 4 1.800 4 4.100 0 2.400-1.900 4.200-4.500 4.200-2.500 0-4.100-1.300-4.100-3Z" /></svg>;
export const IRetake = w(<><path d="M4 12a8 8 0 0 1 14-5.300L20 9" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 0 1-14 5.300L4 15" /><path d="M4 20v-5h5" /></>);
