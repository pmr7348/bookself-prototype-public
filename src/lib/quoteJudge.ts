/**
 * 사진 글 판정 모듈 — 항목(서버 문단) 하나를 흐림 → 쪽 머리말 → 본문 순서로 가르고 본문은 문장으로 나눈다 (design-rules 0-16a).
 * 세 판정 상수(QUOTE_FAINT · QUOTE_SPLIT · QUOTE_HEADER)가 이 파일 한 곳에만 있다 — 값을 바꾸려면 여기만 고치면 된다(서버 배포 · 화면 코드 수정 없음).
 * 판정은 앱이 기기에서 한다. 서버 · 사진 전송 계약은 그대로이고 글은 저장하지 않는다.
 * 무손실 원칙: 나눈 문장 · 조각을 모두 읽은 순서로 잇기 함수(joinParts — 보통 공백 하나 · 「붙여 잇기」 자리는 공백 없이)로 이으면 항목 원문(연속 공백 · 줄바꿈을 공백 하나로 정리한 글)과 글자까지 같다 (0-16a · rv-266).
 * 이 파일은 화면 · 브라우저 없이 불러올 수 있어야 한다(단위 시험: design/04-build/unit/quote-split-run.mjs).
 */
import type { QuoteLine } from "./types";

/**
 * 흐리게 읽힌 조각 판정 상수 (design-rules 0-15b ①).
 * 값은 실사진 5장 · 34줄 확인(2026-12-22)으로 그대로 둔다 — 어긋나면 이 값만 고친다.
 */
export const QUOTE_FAINT = {
  /** 글자가 모두 숫자일 때 「쪽수 · 장 번호」로 보는 최대 길이 */
  digitMaxLen: 3,
  /** 숫자만 있는 줄 — 확신도가 이보다 낮으면 흐림 */
  digitMinConf: 0.6,
  /** 아주 짧은 줄의 경계(글자 수 이하) */
  tinyMaxLen: 2,
  /** 아주 짧은 줄 — 확신도가 이보다 낮으면 흐림 */
  tinyMinConf: 0.9,
  /** 짧은 줄의 경계(글자 수 이하) */
  shortMaxLen: 6,
  /** 짧은 줄 — 확신도가 이보다 낮으면 흐림 */
  shortMinConf: 0.75,
  /** 긴 줄 — 확신도가 이보다 낮으면 흐림 */
  longMinConf: 0.6,
} as const;

/** 문장 나누기 상수 (design-rules 0-16b · 0-16d) — 모두 llm-inferred 판단 값 */
export const QUOTE_SPLIT = {
  /** 끝 부호(전각 포함) — 이어진 것(?! · ... · ……)은 끝 부호 하나로 본다 */
  endMarks: ".?!…。？！",
  /** 끝 부호 바로 뒤에 붙으면 앞 문장에 같이 두는 닫는 부호 */
  closers: "”’\"」』)]》〉}",
  /** 각주 표지 문자 — 위첨자 숫자 · * · † (그리고 `[3]` 꼴 · 끝 부호 바로 뒤 숫자 1~2자리는 코드가 따로 본다) */
  footnoteMarks: "¹²³⁴⁵⁶⁷⁸⁹⁰*†",
  /** 끝 부호 바로 뒤 각주 숫자의 최대 자릿수 */
  footnoteDigits: 2,
  /** 숫자만으로 된 낱말 뒤 마침표를 번호로 보고 나누지 않는 최대 자릿수(4자리 이상은 연도라 문장 끝) */
  numberWordDigits: 3,
  /** 마침표 앞 영문 낱말이 이 글자 수 이하면 약어로 보고 나누지 않는다 */
  abbrevMaxLetters: 2,
  /** 나눈 조각의 글자 수(n)가 이 값 미만이면 앞 조각에 붙인다(첫 조각이면 뒤 조각에) */
  minPiece: 3,
  /** 한 문장 최대 글자 수(공백 포함 · 상태 줄 m자와 같은 센 방법) — 넘으면 500자 나눔 */
  maxLen: 500,
  /** 쉼표 창 — 목표 길이 ± 목표 × 이 값 안의 쉼표만 후보 */
  commaWindow: 0.25,
  /** 나눔 후보 쉼표 */
  commas: ",、，",
} as const;

/** 쪽 머리말 · 쪽수 판별 상수 (design-rules 0-16e) */
export const QUOTE_HEADER = {
  /** 흐리지 않은 항목의 읽은 순서 첫 · 마지막(사진 높이 비율 edge 는 쓰지 않는다) */
  position: "firstOrLast",
  /** 글자 수 n(공백 제외 글자 + 숫자)이 이 값 이하 */
  maxChars: 24,
  /** 숫자를 하나 이상 포함 */
  needDigit: true,
  /** 끝 부호로 끝나지 않음 */
  noEndMark: true,
} as const;

// ── 글자 세기 ──
const SEGMENTER = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ko", { granularity: "grapheme" }) : null;
const graphemes = (s: string): string[] => (SEGMENTER ? [...SEGMENTER.segment(s)].map((x) => x.segment) : [...s]);
/** 글자(grapheme) 수 — 상태 줄 m자 · 문장 칸 한도와 같은 센 방법 */
export const textLen = (s: string) => graphemes(s).length;

/** 글자 수 n — 공백 · 기호 · 부호를 빼고 글자(\p{L})와 숫자(\p{N})만 센다 */
export function lineCharCount(text: string): { n: number; digitsOnly: boolean } {
  const chars = text.match(/[\p{L}\p{N}]/gu) ?? [];
  return { n: chars.length, digitsOnly: chars.every((c) => /\p{N}/u.test(c)) };
}

/** 흐리게 읽힌 조각인가 — 위에서부터 처음 맞는 한 줄로 정한다 (design-rules 0-15b ① · 확신도가 없으면 1) */
export function isFaintLine(line: Pick<QuoteLine, "text" | "confidence">): boolean {
  const F = QUOTE_FAINT;
  const { n, digitsOnly } = lineCharCount(line.text);
  const c = line.confidence ?? 1;
  if (n === 0) return true;
  if (n === 1 && !digitsOnly) return true;
  if (digitsOnly && n <= F.digitMaxLen) return c < F.digitMinConf;
  if (n <= F.tinyMaxLen) return c < F.tinyMinConf;
  if (n <= F.shortMaxLen) return c < F.shortMinConf;
  return c < F.longMinConf;
}

// ── 문장 나누기 ──
const S = QUOTE_SPLIT;
const isEnd = (ch: string | undefined) => !!ch && S.endMarks.includes(ch);
const isCloser = (ch: string | undefined) => !!ch && S.closers.includes(ch);
const OPEN_TO_CLOSE: Record<string, string> = { "“": "”", "‘": "’", "「": "」", "『": "』" };
const isSpace = (ch: string | undefined) => ch === " ";
const isDigit = (ch: string | undefined) => !!ch && /\p{N}/u.test(ch);

/** 줄바꿈 · 연속 공백을 공백 하나로 · 앞뒤 공백 제거 */
export const normalizeItemText = (s: string) => s.replace(/\s+/g, " ").trim();

/** 끝 부호 바로 뒤에 붙은 닫는 부호 · 각주 표지를 뗀 뒤 마지막 글자가 끝 부호인가 (design-rules 0-16b 1 · 3) */
export function endsWithEndMark(text: string): boolean {
  let s = text.trimEnd();
  for (;;) {
    const before = s;
    s = s.replace(/\[\d+\]$/u, "");
    const last = s[s.length - 1];
    if (isCloser(last) || (last && S.footnoteMarks.includes(last))) s = s.slice(0, -1);
    const dig = s.match(new RegExp(`(?<![\\p{N}])([${escapeSet(S.endMarks)}])\\d{1,${S.footnoteDigits}}$`, "u"));
    if (dig) s = s.slice(0, s.length - (dig[0].length - 1));
    if (s === before) break;
  }
  return isEnd(s[s.length - 1]);
}
const escapeSet = (set: string) => set.replace(/[\\\]^-]/g, "\\$&");

/** 따옴표 짝이 맞는 글인가 — 안 맞으면 그 항목은 따옴표 규칙을 끈다 (0-16b 7) */
function quotesBalanced(s: string): boolean {
  const stack: string[] = [];
  for (const ch of s) {
    if (OPEN_TO_CLOSE[ch]) stack.push(OPEN_TO_CLOSE[ch]);
    else if (ch === "”" || ch === "’" || ch === "」" || ch === "』") {
      if (stack[stack.length - 1] !== ch) return false;
      stack.pop();
    } else if (ch === '"') {
      if (stack[stack.length - 1] === '"') stack.pop();
      else stack.push('"');
    }
  }
  return stack.length === 0;
}

/** 끝 부호 덩어리 뒤에 붙은 닫는 부호 · 각주 표지의 끝(포함하지 않는 위치)을 돌려준다 */
function trailEnd(s: string, from: number): number {
  let k = from;
  for (;;) {
    const ch = s[k];
    if (isCloser(ch) || (ch && S.footnoteMarks.includes(ch))) {
      k += 1;
      continue;
    }
    const br = s.slice(k).match(/^\[\d+\]/u);
    if (br) {
      k += br[0].length;
      continue;
    }
    const dg = s.slice(k).match(new RegExp(`^\\d{1,${S.footnoteDigits}}(?= |$)`, "u"));
    if (dg) {
      k += dg[0].length;
      continue;
    }
    return k;
  }
}

/** 끝 부호 덩어리가 문장 끝이 아닌 경우(숫자 사이 · 번호 · 영문 약어) */
function notRealEnd(s: string, start: number, end: number): boolean {
  const run = s.slice(start, end);
  if (run !== ".") return false;
  const prev = s[start - 1];
  const next = s[end];
  // 숫자 사이 마침표 — 3.14 · 1.5배 · 2.6.1
  if (isDigit(prev) && isDigit(next)) return true;
  // 숫자만으로 된 1 ~ 3자리 낱말 뒤 마침표(번호 · 목록 「2.」)
  let w = start;
  while (w > 0 && s[w - 1] !== " ") w -= 1;
  const word = s.slice(w, start);
  if (new RegExp(`^\\d{1,${S.numberWordDigits}}$`, "u").test(word)) return true;
  // 영문 약어 — 마침표 앞 영문이 2자 이하(J. · Mr. · Dr. · St.)
  const abbr = s.slice(0, start).match(/[A-Za-z]+$/);
  if (abbr && abbr[0].length <= S.abbrevMaxLetters) return true;
  return false;
}

/** 본문 항목 하나를 문장으로 나눈다(500자 나눔 전) — 조각을 공백 하나로 이으면 정리본 원문과 같다 */
function splitPieces(text: string): string[] {
  const s = normalizeItemText(text);
  if (!s) return [];
  const useQuotes = quotesBalanced(s);
  const stack: string[] = [];
  const pieces: string[] = [];
  let start = 0;
  const push = (endExclusive: number) => {
    const p = s.slice(start, endExclusive).trim();
    if (p) pieces.push(p);
    // 다음 조각은 공백을 건너뛴다
    start = endExclusive;
    while (isSpace(s[start])) start += 1;
  };
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (useQuotes) {
      if (OPEN_TO_CLOSE[ch]) {
        stack.push(OPEN_TO_CLOSE[ch]);
        i += 1;
        continue;
      }
      if (ch === '"') {
        if (stack[stack.length - 1] === '"') {
          stack.pop();
          i = onQuoteClose(i);
        } else {
          stack.push('"');
          i += 1;
        }
        continue;
      }
      if ((ch === "”" || ch === "’" || ch === "」" || ch === "』") && stack[stack.length - 1] === ch) {
        stack.pop();
        i = onQuoteClose(i);
        continue;
      }
    }
    if (isEnd(ch) && (!useQuotes || stack.length === 0)) {
      let e = i;
      while (isEnd(s[e])) e += 1;
      // 항목이 말줄임표로 시작하면 그 말줄임표에서는 나누지 않는다
      const leading = s.slice(start, i).trim() === "";
      if (leading || notRealEnd(s, i, e)) {
        i = e;
        continue;
      }
      const k = trailEnd(s, e);
      if (k >= s.length || isSpace(s[k])) {
        if (k < s.length) push(k);
        i = k;
        continue;
      }
      i = e;
      continue;
    }
    i += 1;
  }
  // 닫는 따옴표를 만난 뒤 — 다음 글이 여는 따옴표(또는 항목 끝)이고 따옴표 안이 끝 부호로 끝났으면 거기서 나눈다. 서술이 이어지면 그 서술의 끝 부호까지 한 문장
  function onQuoteClose(at: number): number {
    if (stack.length > 0) return at + 1;
    const k = trailEnd(s, at + 1);
    const inner = s.slice(start, at); // 닫는 따옴표 앞까지
    const endedWithMark = endsWithEndMark(inner.replace(/[“‘「『"]+$/, ""));
    let n = k;
    while (isSpace(s[n])) n += 1;
    if (endedWithMark && n < s.length && n > k && (OPEN_TO_CLOSE[s[n]] !== undefined || s[n] === '"')) {
      push(k);
      return k;
    }
    return at + 1;
  }
  const tail = s.slice(start).trim();
  if (tail) pieces.push(tail);
  return mergeShort(pieces);
}

/** 너무 짧은 조각(n < minPiece)은 앞 조각에 붙인다 · 첫 조각이면 뒤 조각에 붙인다 (0-16b 9) */
function mergeShort(pieces: string[]): string[] {
  const short = (p: string) => lineCharCount(p).n < S.minPiece;
  const out: string[] = [];
  for (const p of pieces) {
    if (out.length > 0 && short(p)) out[out.length - 1] = `${out[out.length - 1]} ${p}`;
    else out.push(p);
  }
  while (out.length > 1 && short(out[0])) out.splice(0, 2, `${out[0]} ${out[1]}`);
  return out;
}

/** 500자 나눔 조각 — joinNext: 뒤 조각과의 사이에 원문 공백이 없었다(붙여 잇기 · 0-16a) */
export type LongPiece = { text: string; joinNext: boolean };

/** 500자가 넘는 문장을 쉼표 → 띄어쓰기 → 자름 순으로 고르게 나눈다 (0-16d) — 마지막 조각 말고는 모두 앞 조각(cut) */
export function splitLongPieces(sentence: string): LongPiece[] {
  const g = graphemes(sentence);
  const L = g.length;
  if (L <= S.maxLen) return [{ text: sentence, joinNext: false }];
  const k = Math.ceil(L / S.maxLen);
  const out: LongPiece[] = [];
  let rest = g;
  for (let p = 0; p < k - 1; p += 1) {
    const left = k - p; // 남은 조각 수(이번 조각 포함)
    const remLen = rest.length;
    const target = remLen / left;
    const fits = (cut: number, restLen: number) => cut >= 1 && cut <= S.maxLen && restLen <= (left - 1) * S.maxLen;
    let best = -1;
    let bestDist = Infinity;
    // 1) 쉼표 뒤(쉼표는 앞 조각에) — 목표 ± 쉼표 창 (뒤에 공백이 없던 쉼표는 붙여 잇기 표지가 붙는다)
    rest.forEach((c, j) => {
      if (!S.commas.includes(c) || j + 1 >= remLen) return;
      const cut = j + 1;
      const d = Math.abs(cut - target);
      if (fits(cut, remLen - cut) && d <= target * S.commaWindow && d < bestDist) {
        best = cut;
        bestDist = d;
      }
    });
    let at = best;
    let drop = 0;
    // 2) 띄어쓰기 — 공백은 앞 조각 끝에 두지 않는다
    if (at < 0) {
      bestDist = Infinity;
      rest.forEach((c, j) => {
        if (c !== " " || j === 0) return;
        const d = Math.abs(j - target);
        if (fits(j, remLen - j - 1) && d < bestDist) {
          at = j;
          bestDist = d;
          drop = 1;
        }
      });
    }
    // 3) 공백도 쉼표도 없으면 목표 위치에서 자른다
    if (at < 0) {
      const lo = Math.max(1, remLen - (left - 1) * S.maxLen);
      at = Math.min(S.maxLen, Math.max(lo, Math.round(target)));
      drop = 0;
    }
    const head = rest.slice(0, at).join("");
    let tail = rest.slice(at + drop);
    // 자른 자리에서 실제로 지워진 공백이 있었는가 — 없으면 붙여 잇기 표지
    let removed = drop;
    while (tail[0] === " ") {
      tail = tail.slice(1);
      removed += 1;
    }
    const trimmed = head.trimEnd();
    removed += head.length - trimmed.length;
    out.push({ text: trimmed, joinNext: removed === 0 });
    rest = tail;
  }
  out.push({ text: rest.join("").trim(), joinNext: false });
  return out;
}

/** 500자 나눔 조각 글만 (표지 없이) */
export const splitLong = (sentence: string): string[] => splitLongPieces(sentence).map((p) => p.text);

// ── 판정 결과 ──
export type QuoteSentence = {
  /** 고름 집합에 담는 번호 — `{항목 id}#{n}` */
  id: string;
  text: string;
  /** 「이어지는 글」 표시를 다는가 (0-16d) */
  cut: boolean;
  /** 항목 id · 항목 안 번호 — 잇기 함수가 바로 다음 조각인지 알아보는 데 쓴다 */
  itemId: string;
  idx: number;
  /** 붙여 잇기 — 바로 뒤 조각(같은 문장 500자 나눔)과 공백 없이 이어진다 (0-16a · rv-266) */
  joinNext: boolean;
};
export type QuotePara = {
  item: QuoteLine;
  /** 본문 문단 번호(1부터 · 문장 하나뿐인 문단도 센다) */
  index: number;
  sentences: QuoteSentence[];
};
export type QuoteJudged = {
  /** 읽은 순서로 세운 항목 전체 */
  ordered: QuoteLine[];
  paras: QuotePara[];
  headers: QuoteLine[];
  faints: QuoteLine[];
};

/** 본문 항목 하나 → 문단(문장 목록 · 이어지는 글 표시) */
export function paragraphOf(item: QuoteLine, index: number): QuotePara {
  const pieces = splitPieces(item.text);
  const sentences: QuoteSentence[] = [];
  pieces.forEach((piece, si) => {
    const isLastSentence = si === pieces.length - 1;
    const parts = splitLongPieces(piece);
    parts.forEach(({ text, joinNext }, pi) => {
      const lastPart = pi === parts.length - 1;
      // (b) 500자 나눔 조각 중 마지막이 아닌 것 · (a) 문단의 마지막 문장이 끝 부호로 끝나지 않음(마지막 조각만)
      const cut = !lastPart || (isLastSentence && !endsWithEndMark(text));
      const idx = sentences.length;
      sentences.push({ id: `${item.id}#${idx}`, text, cut, itemId: item.id, idx, joinNext });
    });
  });
  return { item, index, sentences };
}

/** 읽은 순서 — 위치(top)가 모두 있으면 위 → 아래(같으면 서버 순서) · 없으면 서버 항목 순서 */
export function readingOrder(items: QuoteLine[]): QuoteLine[] {
  const ok = items.every((l) => Number.isFinite(l.top));
  if (!ok) return items.slice();
  return items.map((l, i) => ({ l, i })).sort((a, b) => a.l.top - b.l.top || a.i - b.i).map((x) => x.l);
}

/** 쪽 머리말 · 쪽수 조건 ②~④ (0-16e) */
export function headerShape(text: string): { n: number; digit: boolean; endMark: boolean; ok: boolean } {
  const H = QUOTE_HEADER;
  const { n } = lineCharCount(text);
  const digit = /\p{N}/u.test(text);
  const endMark = endsWithEndMark(text);
  return { n, digit, endMark, ok: n <= H.maxChars && (!H.needDigit || digit) && (!H.noEndMark || !endMark) };
}

/** 항목 전체를 흐림 → 쪽 머리말 → 본문 순서로 가른다 (0-16a) */
export function judgeItems(items: QuoteLine[]): QuoteJudged {
  const ordered = readingOrder(items);
  const faintSet = new Set(ordered.filter(isFaintLine).map((l) => l.id));
  const rest = ordered.filter((l) => !faintSet.has(l.id));
  const headerSet = new Set<string>();
  if (rest.length > 0) {
    const first = rest[0];
    const last = rest[rest.length - 1];
    if (headerShape(first.text).ok) headerSet.add(first.id);
    if (headerShape(last.text).ok) headerSet.add(last.id);
  }
  const paras: QuotePara[] = [];
  const headers: QuoteLine[] = [];
  const faints: QuoteLine[] = [];
  for (const l of ordered) {
    if (faintSet.has(l.id)) faints.push(l);
    else if (headerSet.has(l.id)) headers.push(l);
    else {
      const p = paragraphOf(l, paras.length + 1);
      if (p.sentences.length > 0) paras.push(p);
      else faints.push(l);
    }
  }
  return { ordered, paras, headers, faints };
}

/** 잇기 조각 — 고른 문장 · 항목을 읽은 순서로 세운 것 */
export type JoinPart = { text: string; itemId: string; idx: number; joinNext: boolean };

/**
 * 잇기 함수 한 곳 (0-16a · rv-266) — 고른 조각을 읽은 순서로 이어 문장 칸 글 · 상태 줄 m자 · 500 한도 판정 · 단위 시험이 모두 이 결과를 쓴다.
 * 보통 공백 하나. 바로 앞 조각이 `joinNext` 이고 이 조각이 같은 항목의 바로 다음 조각이면 공백 없이 붙인다(둘 중 하나만 골랐거나 사이가 비면 공백 하나).
 */
export function joinParts(parts: JoinPart[]): string {
  let out = "";
  parts.forEach((p, i) => {
    const prev = parts[i - 1];
    const glued = !!prev && prev.joinNext && prev.itemId === p.itemId && prev.idx + 1 === p.idx;
    out += i === 0 ? p.text : glued ? p.text : ` ${p.text}`;
  });
  return out;
}

/** 문장 목록 → 잇기 조각 */
export const partsOf = (sentences: QuoteSentence[]): JoinPart[] => sentences.map((s) => ({ text: s.text, itemId: s.itemId, idx: s.idx, joinNext: s.joinNext }));

/** 읽은 순서로 고른 것을 이은 글 — 묶음 · 문단이 달라도 같다 (0-16a · 잇기 함수 joinParts) */
export function joinPicked(j: QuoteJudged, picked: Set<string>): string {
  const parts: JoinPart[] = [];
  const byItem = new Map(j.paras.map((p) => [p.item.id, p]));
  for (const item of j.ordered) {
    const p = byItem.get(item.id);
    if (p) partsOf(p.sentences.filter((s) => picked.has(s.id))).forEach((x) => parts.push(x));
    else if (picked.has(item.id)) parts.push({ text: normalizeItemText(item.text), itemId: item.id, idx: 0, joinNext: false });
  }
  return joinParts(parts);
}

/** 본문 문장을 읽은 순서로 편 목록 */
export const bodySentences = (j: QuoteJudged): QuoteSentence[] => j.paras.flatMap((p) => p.sentences);

/** 지금 고른 개수(문장 · 조각 1개씩) */
export const pickedCount = (j: QuoteJudged, picked: Set<string>): number => {
  const ids = new Set<string>([...bodySentences(j).map((s) => s.id), ...j.headers.map((l) => l.id), ...j.faints.map((l) => l.id)]);
  let n = 0;
  picked.forEach((id) => ids.has(id) && (n += 1));
  return n;
};
