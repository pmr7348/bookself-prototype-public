/**
 * 「다음 장」 제안 — 새 메모 입력에 미리 채운 챕터 값이 「…n장」 꼴이면 「…n+1장」을 제안한다 (design-rules 0-9f · screens.json memo-edit.purpose (2)).
 * 순수 함수 — 화면 · 저장소를 모른다. 꼴 판정은 엄격하다(앱이 장인지 부인지 추측하지 않는다): 앞뒤 공백만 지운 값의 끝이 「반각 숫자 + 장」일 때만.
 * 「3 장」(띄어쓰기) · 「３장」(전각) · 「3」 · 끝이 장이 아닌 값은 제안하지 않는다. 앞 글은 그대로 두고 끝 숫자만 올리며 앞 0 은 자릿수를 유지한다(「03장」 → 「04장」 · 「09장」 → 「10장」).
 */

/** 챕터 칸 글자 수 한도 — memo.ts 의 CHAPTER_MAX 와 같은 값 (이 파일은 다른 모듈에 기대지 않는다) */
const LIMIT = 20;

/** 「(앞 글)(반각 숫자)장」 — 앞 글은 비어도 된다 */
const FORM = /^(.*?)([0-9]+)(장)$/;

type Parts = { head: string; digits: string; unit: string };

function parse(value: string): Parts | null {
  const m = FORM.exec(value.trim());
  return m ? { head: m[1], digits: m[2], unit: m[3] } : null;
}

/** 챕터 글에서 앞 글 · 끝 숫자 값(앞 0 무시)을 뽑는다 — 꼴이 아니면 null (이미 있음 판정에 쓴다) */
export function chapterKey(value: string): string | null {
  const p = parse(value);
  return p ? `${p.head}\u0001${BigInt(p.digits)}` : null;
}

/** 다음 장 글 — 「제3장」 → 「제4장」 · 「2부 1장」 → 「2부 2장」 · 「09장」 → 「10장」. 꼴이 아니거나 20자를 넘으면 null */
export function nextChapterText(value: string): string | null {
  const p = parse(value);
  if (!p) return null;
  const next = (BigInt(p.digits) + 1n).toString().padStart(p.digits.length, "0");
  const out = `${p.head}${next}${p.unit}`;
  return [...out].length > LIMIT ? null : out;
}

/**
 * 칩 줄 맨 앞에 둘 「다음 장」 글 — 없으면 null.
 * @param prefilled 입력을 열 때 미리 채운 챕터 값(사용자가 직접 입력한 값 · 빈 값은 호출하지 않는다)
 * @param bookChapters 그 책 메모의 챕터 전체(칩 줄 4개 한도와 무관) — 앞 글이 같고 끝 숫자 값이 같은 챕터가 있으면 「이미 있음」이라 제안하지 않는다
 */
export function nextChapterChip(prefilled: string, bookChapters: string[]): string | null {
  const next = nextChapterText(prefilled);
  if (!next) return null;
  const want = chapterKey(next);
  return bookChapters.some((c) => chapterKey(c) === want) ? null : next;
}
