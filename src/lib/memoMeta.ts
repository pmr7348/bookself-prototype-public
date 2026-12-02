import { t } from "./content";
import { dateLabel } from "./dateLabel";
import { normChapter } from "./memo";
import type { Memo } from "./types";

const MARK = "\u0001";

/**
 * 카드 메타 줄 「챕터 · 쪽수 · 날짜」(있는 것만) — 챕터만 말줄임이고 쪽수 · 날짜는 항상 보인다 (design-rules 1-15 C · 1-16 B).
 * 문구는 content.json 한 줄(`{chapter} · {page}쪽 · {date}`)이 정하고, 챕터 자리를 표시로 비워 앞 · 뒤로 나눠 챕터만 따로 그린다.
 * `scope` = 메모 목록 `screens.memo-list.default` · 모아 보기 `common.memo-feed`.
 */
export function memoMeta(scope: string, m: Pick<Memo, "chapter" | "page" | "writtenAt">): { chapter: string | null; pre: string; post: string; text: string } {
  const chapter = normChapter(m.chapter) || null;
  const date = dateLabel(m.writtenAt).text;
  const key = chapter ? (m.page !== null ? "card-meta-chapter-page" : "card-meta-chapter") : m.page !== null ? "card-meta-with-page" : "card-meta";
  const text = t(`${scope}.${key}`, { chapter: chapter ?? "", page: m.page ?? "", date });
  if (!chapter) return { chapter: null, pre: "", post: text, text };
  const [pre = "", post = ""] = t(`${scope}.${key}`, { chapter: MARK, page: m.page ?? "", date }).split(MARK);
  return { chapter, pre, post, text };
}

/** 카드 읽어 주는 이름의 키 꼬리 — 메모 목록 `card-aria` · 모아 보기 `card-aria`(지난 메모는 `-past`) */
export function memoAriaKey(m: Pick<Memo, "chapter" | "page">, opts: { feed?: boolean; row?: boolean; past?: boolean; day?: boolean } = {}): string {
  const chapter = !!normChapter(m.chapter);
  const page = m.page !== null;
  // 묶음 안 줄 — 책 제목 · 날짜는 묶음이 읽으므로 줄 이름에서 빠진다 (common.memo-feed.row-aria*)
  if (opts.row) return `row-aria${opts.day ? "-day" : ""}${opts.past ? "-past" : ""}${chapter ? "-chapter" : ""}${page ? (chapter ? "-page" : "-with-page") : ""}`;
  if (opts.feed) return `card-aria${opts.past ? "-past" : ""}${chapter ? "-chapter" : ""}${page ? (chapter ? "-page" : "-with-page") : ""}`;
  return `card-aria${chapter ? "-chapter" : ""}${page ? "-page" : ""}`;
}

/** 메타 줄의 조각 — 글(그대로) · 챕터(말줄임 대상) · 날짜(줄지 않는다) */
export type MetaPart = { kind: "text" | "chapter" | "date"; text: string };

const MARK_DATE = "\u0002";

/**
 * 묶음 안 메모 줄의 메타 — 위치(챕터 · 쪽수 중 있는 것) + (여러 날 묶음이면) 날짜. 한 날짜 묶음은 날짜가 머리에 있어 줄에는 없다. 모두 없으면 null(메타 줄을 만들지 않는다) (design-rules 0-8b · 0-9a).
 * 챕터만 말줄임 대상이고 쪽수 · 날짜는 줄지 않으므로 문구에서 챕터 · 날짜 자리를 표시로 비워 조각으로 나눈다. 문구 틀은 content.json 이 정한다.
 * @param date 여러 날 묶음일 때 그 줄을 쓴 날 글자(「11.25」) — 없으면 날짜 없는 줄
 */
export function rowMeta(m: Pick<Memo, "chapter" | "page">, date?: string): { parts: MetaPart[]; chapter: string | null; text: string } | null {
  const chapter = normChapter(m.chapter) || null;
  const base = chapter ? (m.page !== null ? "row-meta-chapter-page" : "row-meta-chapter") : m.page !== null ? "row-meta-page" : null;
  const key = date ? (base ? `${base}-date` : "row-meta-date") : base;
  if (!key) return null;
  const raw = t(`common.memo-feed.${key}`, { chapter: MARK, page: m.page ?? "", date: MARK_DATE });
  const parts: MetaPart[] = [];
  for (const seg of raw.split(/([\u0001\u0002])/)) {
    if (!seg) continue;
    if (seg === MARK) parts.push({ kind: "chapter", text: chapter ?? "" });
    else if (seg === MARK_DATE) parts.push({ kind: "date", text: date ?? "" });
    else parts.push({ kind: "text", text: seg });
  }
  return { parts, chapter, text: parts.map((p) => p.text).join("") };
}
