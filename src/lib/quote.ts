import { useSupabase } from "./dataSource";
import { graphemesOf } from "./labels";
import type { Memo, QuoteLine } from "./types";

/** 문장 칸 글자 수 한도 — 글자(grapheme) 단위 (design-rules 0-14b · 0-14c) */
export const QUOTE_MAX = 500;
/** 남은 글자 수가 보이기 시작하는 남은 개수 */
export const QUOTE_COUNTER_AT = 50;
/**
 * 빠른 담기 보관 칸의 책 자리 — 어느 책의 쓰던 글도 읽거나 덮지 않는 계정마다 하나인 칸 (screens.json memo-edit.purpose (1))
 * 실제 책 id(ISBN)와 겹치지 않는 값
 */
export const QUICK_BOOK = "__quick__";
/**
 * 문장 기능을 켜는가 — 모의 모드(개발 · 캡처 · 검수)는 늘 켠다.
 * 실제 모드는 환경 변수 VITE_QUOTE_ENABLED === "true" 일 때만 켠다(기본 꺼짐) — 마이그레이션(20261218020000_book_notes_quote.sql) 적용 ·
 * 서버 함수 quote-ocr 배포 전에 운영에 나가도 깨지지 않게 한다.
 */
export const quoteEnabled = !useSupabase || import.meta.env.VITE_QUOTE_ENABLED === "true";

export const isQuote = (m: Pick<Memo, "kind">) => m.kind === "quote";
export const quoteLen = (s: string) => graphemesOf(s).length;

/** 줄 끝 띄어쓰기를 정리하고 줄바꿈은 공백으로 이어 한 문단으로 (design-rules 0-14b · 줄 끝 어긋남 대비) */
export const joinLines = (texts: string[]) => texts.map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean).join(" ");

/** 지금 글 뒤에 붙인다 — 비어 있으면 그대로 · 아니면 한 칸 띄어 */
export const appendText = (existing: string, add: string) => (existing.trim() ? `${existing.trim()} ${add}` : add);

// 사진 글 판정(흐림 · 쪽 머리말 · 문장 나누기)과 그 상수는 lib/quoteJudge.ts 한 곳에 있다 (design-rules 0-16a)
export { QUOTE_FAINT, QUOTE_HEADER, QUOTE_SPLIT, isFaintLine, lineCharCount } from "./quoteJudge";

// ── 사진 흐름 → 입력 되돌려 주기 (route 로 이어지는 흐름에서만 쓴다 · 한 번 읽으면 비운다) ──
export type QuoteInsert = { text: string; mode: "append" | "replace" | "fill" };
let insert: QuoteInsert | null = null;
export const quoteInsert = {
  set: (v: QuoteInsert) => {
    insert = v;
  },
  take: (): QuoteInsert | null => {
    const v = insert;
    insert = null;
    return v;
  },
};

// ── 처음 사진을 보냈는가 — 실제 모드는 이 기기 기록 · 모의 모드는 서버(msw)가 정한다 ──
const SENT_KEY = "bookself.quote-photo-sent";
export const photoSent = {
  seen: () => {
    try {
      return localStorage.getItem(SENT_KEY) === "1";
    } catch {
      return false;
    }
  },
  mark: () => {
    try {
      localStorage.setItem(SENT_KEY, "1");
    } catch {
      /* 저장소를 못 쓰면 다음에도 한 번 더 보인다 */
    }
  },
};

/** 사진을 긴 변 3,000px 안팎 JPEG 로 줄인다 — 서버로 보내기 전에 앱이 한다 (사진은 저장하지 않는다) */
export async function shrinkPhoto(file: Blob, longSide = 3000): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, longSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return await new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("encode"))), "image/jpeg", 0.85));
}

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * 모의 사진 — 카메라 · 사진첩이 없는 모의 모드(개발 · 캡처)에서 인식 결과 줄 자리에 맞춰 책 한 쪽 그림을 그린다.
 * 색은 SEED 토큰을 읽어 쓴다. 화면을 떠나면 URL 을 해제한다.
 */
export async function mockPhoto(lines: QuoteLine[]): Promise<string> {
  const w = 600;
  const h = 800;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) return "";
  g.fillStyle = cssVar("--seed-color-palette-gray-100");
  g.fillRect(0, 0, w, h);
  const ink = cssVar("--seed-color-palette-gray-500");
  lines.forEach((l, i) => {
    const y = l.top * h;
    const bar = Math.max(6, l.height * h * 0.5);
    g.fillStyle = ink;
    const width = (0.55 + ((i * 37) % 40) / 100) * (w - 120);
    g.globalAlpha = 0.85;
    g.fillRect(60, y + (l.height * h - bar) / 2, width, bar);
  });
  g.globalAlpha = 1;
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  return blob ? URL.createObjectURL(blob) : "";
}
