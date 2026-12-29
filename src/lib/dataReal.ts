/**
 * 실제 모드(VITE_DATA_SOURCE=supabase)의 책 데이터 — 서재 · 검색 · 등록 · 책 관리 (라운드 23)
 * api.ts 의 모의(msw) 호출과 같은 모양의 결과를 돌려준다. 화면은 어느 쪽인지 모른다.
 * DB 규칙: user_books(내 기록 · RLS) ⨝ books(공유) · 서버 함수는 supabase.functions.invoke 로 호출만 한다.
 */
import { ApiError } from "./apiError";
import type { FirstStepEvent } from "./firstStep";
import { photoSent, quoteEnabled } from "./quote";
import { normalizeOneLiner, shelfCountsOf, shelfPriceOf } from "./labels";
import { supabase } from "./supabase";
import { countMonths, monthsFromRpc, termsOf } from "./memoSearch";
import type { Book, BulkResult, FeedMemo, Memo, MemoEventKind, MemoFeedPage, MemoSearchPage, MonthRow, ExternalSearchResponse, FilterId, Format, QuoteOcrResponse, QuoteUsage, HistoryDate, HistoryResponse, HistoryYear, LibraryResponse, Ownership, RegisterSession, ShelfCounts, Status, TabId } from "./types";

// ───────── 행 ↔ 앱 ─────────
type BookRow = { isbn13: string; title: string; author: string; publisher: string; pub_date: string; price: number; cover_url: string | null; cover_color: string | null; link: string; source?: string | null; yes24_link?: string | null };
type RecordRow = { isbn13: string; ownership: Ownership; status: Exclude<Status, "returned_read" | "returned_unread">; format: Format; rating: Book["rating"]; borrow_returned: boolean; registered_at: string; one_liner?: string | null; one_liner_updated_at?: string | null };
type JoinedRow = RecordRow & { books: BookRow | null };

/** 기록 시각(전체)을 기억해 둔다 — 지웠다가 되돌릴 때 등록한 날을 그대로 돌려 놓는다 */
const registeredAtOf = new Map<string, string>();
/** 등록 대기 항목이 들어온 때(서버 added_at) — 「목록에서 빼기」를 되돌릴 때 원래 차례로 돌려놓는 데 쓴다 (Q-25) */
const queueAddedAtOf = new Map<string, string>();
/** 방금 뺀 항목의 원래 added_at — 되돌리기 한 번에 쓰고 지운다 */
const queueRemovedAt = new Map<string, string>();

/** 등록한 날짜 — 한국 시간(Asia/Seoul) 기준 YYYY-MM-DD. 서재 · 히스토리 날짜 묶음이 같은 기준을 쓴다 */
const KST_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" });
const localDate = (iso: string) => KST_DATE.format(new Date(iso));

/** 책마다 지금 보이는 메모 개수 — 서재를 불러올 때 · 메모를 바꿀 때 갱신한다(patch · 반납 응답의 책에도 같은 값을 얹는다) */
const memoCountOf = new Map<string, number>();
/** 그중 문장 개수 — 책 카드가 「문장 n」을 구분한다 (모의의 quoteCount 와 같다) */
const quoteCountOf = new Map<string, number>();
/**
 * book_notes 한 줄 — 문장(kind quote)은 quote_text 가 문장 · body 가 「내 생각」(빈 글 가능)이다 (마이그레이션 20261218020000_book_notes_quote.sql).
 * 앱 모양(Memo)은 모의와 같다: 문장 → body = quote_text · thought = body(빈 글이면 null)
 */
type NoteRow = { id: string; isbn13: string; kind?: "memo" | "quote"; body: string; quote_text?: string | null; chapter: string | null; page: number | null; created_at: string; updated_at: string };
const NOTE_COLS = "id, isbn13, kind, body, quote_text, chapter, page, created_at, updated_at";
const toMemo = (r: NoteRow): Memo =>
  r.kind === "quote"
    ? { id: r.id, bookId: r.isbn13, body: r.quote_text ?? "", chapter: r.chapter, page: r.page, writtenAt: r.created_at, editedAt: r.updated_at, kind: "quote", thought: r.body || null }
    : { id: r.id, bookId: r.isbn13, body: r.body, chapter: r.chapter, page: r.page, writtenAt: r.created_at, editedAt: r.updated_at };
/** 보이는 기록 종류 — 문장 기능이 꺼져 있으면(VITE_QUOTE_ENABLED 아님) 메모만 */
const KINDS = (): string[] => (quoteEnabled ? ["memo", "quote"] : ["memo"]);
/** 책마다 메모 · 문장 개수를 센다 — 같은 규칙(보이는 기록 전체가 memoCount · 그중 문장이 quoteCount) */
const countKinds = (rows: { isbn13: string; kind?: string }[]) => {
  const memo = new Map<string, number>();
  const quote = new Map<string, number>();
  rows.forEach((n) => {
    memo.set(n.isbn13, (memo.get(n.isbn13) ?? 0) + 1);
    if (n.kind === "quote") quote.set(n.isbn13, (quote.get(n.isbn13) ?? 0) + 1);
  });
  return { memo, quote };
};

function toBook(row: BookRow, rec?: RecordRow | null): Book {
  if (rec) registeredAtOf.set(rec.isbn13, rec.registered_at);
  return {
    id: row.isbn13,
    title: row.title,
    author: row.author,
    publisher: row.publisher,
    pubDate: row.pub_date,
    price: row.price,
    coverUrl: row.cover_url,
    link: row.link ?? "",
    source: row.source ?? null,
    yes24Link: row.yes24_link ?? null,
    coverColor: row.cover_color,
    ownership: rec?.ownership ?? null,
    status: rec?.status ?? null,
    format: rec?.format ?? null,
    rating: rec?.rating ?? null,
    registeredAt: rec ? localDate(rec.registered_at) : null,
    borrowReturned: rec?.borrow_returned ?? false,
    oneLiner: rec?.one_liner ?? null,
    oneLinerUpdatedAt: rec?.one_liner_updated_at ?? null,
    memoCount: memoCountOf.get(row.isbn13) ?? 0,
    quoteCount: quoteCountOf.get(row.isbn13) ?? 0,
  };
}
const fromJoined = (r: JoinedRow): Book => toBook(r.books!, r);

const defaultStatus = (o: Ownership): Book["status"] => (o === "own" ? "before" : o === "borrowed" ? "renting" : null);
const defaultFormat = (o: Ownership): Format => (o === "wish" ? null : "paper");
/** 그 소유에서 쓸 수 있는 독서 상태로 맞춘다 (DB 제약: wish 는 없음 · borrowed 는 대여중만) */
const statusFor = (o: Ownership, s: Book["status"] | undefined): Book["status"] => {
  if (o === "wish") return null;
  if (o === "borrowed") return "renting";
  return s === "before" || s === "reading" || s === "done" || s === "read_not_owned" ? s : "before";
};

// ───────── 오류 · 사용자 ─────────
let onUnauthorized: () => void = () => {};
/** 세션이 없을 때(만료 · 로그아웃) 부를 동작 — api.ts 가 로그인으로 돌려보내는 함수를 건다 */
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

/** Supabase API 는 한 번에 최대 1,000줄 — 그보다 많을 수 있는 읽기는 range 로 나눠 끝까지 받는다(DB 변경 없음) */
const PAGE = 1000;
async function readAll<T>(make: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null; status?: number }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const part = must(await make(from, from + PAGE - 1)) ?? [];
    out.push(...part);
    if (part.length < PAGE) return out;
  }
}

function must<T>(res: { data: T | null; error: { message: string } | null; status?: number }): T {
  if (res.error) {
    const status = res.status && res.status >= 400 ? res.status : 500;
    if (status === 401) onUnauthorized();
    throw new ApiError(status);
  }
  return res.data as T;
}

async function uid(): Promise<string> {
  const { data, error } = await supabase().auth.getSession();
  if (error || !data.session) {
    onUnauthorized();
    throw new ApiError(401);
  }
  return data.session.user.id;
}

function fnStatus(error: unknown): number {
  const ctx = (error as { context?: unknown } | null)?.context;
  return ctx instanceof Response ? ctx.status : 500;
}

async function invoke<T>(name: string, body?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase().functions.invoke(name, body === undefined ? undefined : { body });
  if (error) {
    const status = fnStatus(error);
    if (status === 401) onUnauthorized();
    throw new ApiError(status);
  }
  return data as T;
}

/** 서버 함수 호출(회원탈퇴 등) — 실패하면 ApiError */
export const invokeFunction = invoke;

// ───────── 화면 상태 기억(profiles.last_view · last_search) ─────────
type ViewMemo = { tab?: TabId; filter?: FilterId | null; mode?: "list" | "grid" };
let viewCache: ViewMemo | null = null;
const TABS: TabId[] = ["reading", "own", "borrowed", "wish"];
const FILTERS: FilterId[] = ["before", "reading", "done", "read_not_owned"];

async function readView(): Promise<ViewMemo> {
  if (viewCache) return viewCache;
  const id = await uid();
  const raw = must(await supabase().from("profiles").select("last_view").eq("id", id).maybeSingle()) as { last_view: ViewMemo | null } | null;
  const v = raw?.last_view ?? {};
  viewCache = {
    tab: TABS.includes(v.tab as TabId) ? v.tab : "own",
    filter: FILTERS.includes(v.filter as FilterId) ? (v.filter as FilterId) : null,
    mode: v.mode === "grid" ? "grid" : v.mode === "list" ? "list" : undefined,
  };
  return viewCache;
}
async function writeView(patch: ViewMemo) {
  const id = await uid();
  const next = { ...(await readView()), ...patch };
  viewCache = next;
  must(await supabase().from("profiles").update({ last_view: next }).eq("id", id));
}

/** 로그아웃 · 탈퇴 뒤에는 남지 않는다 */
export function resetRealCache() {
  viewCache = null;
  registeredAtOf.clear();
  queueAddedAtOf.clear();
  queueRemovedAt.clear();
}

const SELECT_JOINED = "*, books(*)";
/** 이 계정의 등록 이력 수 — user_book_events(트리거가 쌓는 이력 · 지운 뒤에도 남는다). 「첫 등록」 · 첫 책 스캔 안내 판정 기준 */
const countHistory = async () => {
  const res = await supabase().from("user_book_events").select("id", { count: "exact", head: true });
  if (res.error) throw new ApiError(res.status || 500);
  return res.count ?? 0;
};

const FEEDBACK_DRAFT_KEY = "bookself.feedback-draft";

/** 날짜 · 위쪽 이어 받기 커서를 다루는 쿼리 모양(필요한 메서드만) */
type WQ = {
  or(f: string): WQ;
  lt(c: string, v: string): WQ;
  order(c: string, o: { ascending: boolean }): WQ;
  limit(n: number): WQ;
} & PromiseLike<{ data: unknown; error: { message: string } | null; status?: number; count?: number | null }>;

/**
 * 모아 보기 · 찾기의 한 쪽 — cursor: 없음 = 맨 처음 · 「at|id」 = 그 뒤(더 옛) 아래로 · 「m:2025-03」 = 그 달(기기 시간대) 끝부터(그 달 첫 쪽 · 구간은 늘 하나) · 「u:at|id」 = 그 위(더 최근) 한 쪽
 * (created_at 커서 · DB 변경 없음 · design-rules 0-10m ④). dir = up 이면 rows 는 오름차순으로 받은 것이라 뒤집어 돌려준다.
 */
async function windowed(make: () => WQ, cursor: string | null, limit: number) {
  let q = make();
  let dir: "down" | "up" = "down";
  if (cursor?.startsWith("u:")) {
    dir = "up";
    const [at, id] = cursor.slice(2).split("|");
    q = q.or(`created_at.gt.${at},and(created_at.eq.${at},id.gt.${id})`).order("created_at", { ascending: true }).order("id", { ascending: true }).limit(limit + 1);
  } else {
    if (cursor?.startsWith("m:")) {
      const [y, m] = (cursor.slice(2).match(/\d+/g) ?? []).map(Number);
      q = q.lt("created_at", new Date(y, m, 1).toISOString());
    } else if (cursor) {
      const [at, id] = cursor.split("|");
      q = q.or(`created_at.lt.${at},and(created_at.eq.${at},id.lt.${id})`);
    }
    q = q.order("created_at", { ascending: false }).order("id", { ascending: false }).limit(limit + 1);
  }
  const res = await q;
  let rows = must(res as { data: unknown[] | null; error: { message: string } | null; status?: number }) as unknown as NoteRow[];
  const more = rows.length > limit;
  rows = rows.slice(0, limit);
  if (dir === "up") rows = rows.reverse();
  // 위쪽 커서 — 그 달부터 받은 첫 쪽은 맨 위 줄 위로 · 위로 받은 쪽은 아직 더 있을 때만 맨 위 줄 위로
  const upFrom = dir === "up" ? (more ? rows[0] : null) : cursor?.startsWith("m:") ? rows[0] : null;
  return { rows: rows as unknown as Record<string, unknown>[], dir, more, upFrom: upFrom ? `u:${upFrom.created_at}|${upFrom.id}` : null, count: res.count };
}

/** 메모 모아 보기 · 찾기가 같이 쓰는 묶음 만들기 — 책 기록 · 메모 개수를 얹어 FeedMemo 로 */
async function feedPageOf(rows: (NoteRow & { books: BookRow | null })[], _limit: number, dir: "down" | "up" = "down", upCursor: string | null = null, more = false): Promise<MemoFeedPage> {
  const page = rows;
  const ids = [...new Set(page.map((r) => r.isbn13))];
  const recs = ids.length ? (must(await supabase().from("user_books").select("*").in("isbn13", ids)) as unknown as RecordRow[]) : [];
  const recOf = new Map(recs.map((r) => [r.isbn13, r]));
  // 책 관리를 열 때 「메모 n」 줄이 맞도록 이 묶음 책들의 보이는 메모 개수를 센다
  if (ids.length) {
    const counted = (await readAll((a, b) => supabase().from("book_notes").select("isbn13, kind").in("kind", KINDS()).in("isbn13", ids).order("id").range(a, b))) as unknown as { isbn13: string; kind?: string }[];
    const c = countKinds(counted);
    ids.forEach((id) => {
      memoCountOf.set(id, c.memo.get(id) ?? 0);
      quoteCountOf.set(id, c.quote.get(id) ?? 0);
    });
  }
  const items: FeedMemo[] = [];
  for (const r of page) {
    const rec = recOf.get(r.isbn13);
    if (!r.books || !rec) continue;
    items.push({ ...toMemo(r), book: toBook(r.books, rec) });
  }
  const last = page[page.length - 1];
  // 아래로 받는 쪽만 next · 위로 받는 쪽은 next 없음(up 커서만)
  return { items, next: dir === "down" && more && last ? `${last.created_at}|${last.id}` : null, up: upCursor };
}

/** 내 서재 책 제목 — 책 제목에서 걸리는 메모를 isbn13 로 맞춘다 */
async function ownTitles(): Promise<{ id: string; title: string }[]> {
  const rows = (await readAll((a, b) => supabase().from("user_books").select("isbn13, books(title)").order("isbn13").range(a, b))) as unknown as { isbn13: string; books: { title: string } | null }[];
  return rows.filter((r) => r.books).map((r) => ({ id: r.isbn13, title: r.books!.title }));
}

/** PostgREST or() 값 — 따옴표로 감싸고 ilike 와일드카드 · 따옴표 · 역슬래시는 글자 그대로 찾게 이스케이프 */
const likeValue = (term: string) => `"*${term.replace(/[\\%_]/g, (c) => (c === "\\" ? "\\\\\\\\" : "\\\\") + c).replace(/"/g, '\\"')}*"`;
/** 낱말마다 (본문 ilike OR 챕터 ilike OR 책 제목이 맞는 isbn13) — 낱말끼리는 AND (or() 를 낱말마다 한 번씩 겹쳐 건다) */
function searchFilter<T extends { or: (filters: string) => T }>(q: T, query: string, titles: { id: string; title: string }[]): T {
  let out = q;
  for (const term of termsOf(query)) {
    const ids = titles.filter((b) => b.title.toLowerCase().includes(term)).map((b) => b.id);
    const parts = [`body.ilike.${likeValue(term)}`, `quote_text.ilike.${likeValue(term)}`, `chapter.ilike.${likeValue(term)}`];
    if (ids.length) parts.push(`isbn13.in.(${ids.join(",")})`);
    out = out.or(parts.join(","));
  }
  return out;
}

export const dataReal = {
  // ── 문장 사진 읽기 ── 서버 함수 quote-ocr(Google Cloud Vision · 월 사용량 · 사진은 저장하지 않음). 키 · 웹훅은 서버 환경 변수에만 있다
  async quoteUsage(): Promise<QuoteUsage> {
    await uid();
    const r = await invoke<{ limitReached: boolean }>("quote-ocr", { action: "usage" });
    return { limitReached: !!r.limitReached, firstUse: !photoSent.seen() };
  },
  async quoteOcr(photo: Blob, signal?: AbortSignal): Promise<QuoteOcrResponse> {
    await uid();
    const { data, error } = await supabase().functions.invoke("quote-ocr", { body: photo, headers: { "Content-Type": "image/jpeg" } });
    if (signal?.aborted) throw new ApiError(499);
    if (error) {
      const status = fnStatus(error);
      if (status === 401) onUnauthorized();
      throw new ApiError(status);
    }
    photoSent.mark();
    return data as QuoteOcrResponse;
  },
  // ── 의견 남기기 ── feedback.insert(body) · user_id 는 서버 기본값(auth.uid()) · 읽기 정책이 없어 앱에서는 못 읽는다
  async feedback(text: string): Promise<void> {
    await uid();
    must(await supabase().from("feedback").insert({ body: text }));
    try {
      localStorage.removeItem(FEEDBACK_DRAFT_KEY);
    } catch {
      // 저장소를 못 써도 보낸 것은 그대로다
    }
  },
  /** 쓰던 의견 초안 — 이 브라우저 저장소에만 둔다 */
  async feedbackDraft(): Promise<{ text: string; sent: boolean }> {
    try {
      return { text: localStorage.getItem(FEEDBACK_DRAFT_KEY) ?? "", sent: false };
    } catch {
      return { text: "", sent: false };
    }
  },
  async saveFeedbackDraft(text: string): Promise<void> {
    try {
      if (text) localStorage.setItem(FEEDBACK_DRAFT_KEY, text);
      else localStorage.removeItem(FEEDBACK_DRAFT_KEY);
    } catch {
      // 저장소를 못 써도 입력은 그대로 된다
    }
  },

  // ── 히스토리 ── 내 기록 전부(권수는 살 책 포함 · 금액은 내 책 실물만 — 모의 응답과 같은 규칙 · PQ-11) · 기준 = registered_at 의 한국 날짜 · 연도 · 날짜 모두 최근이 앞
  async history(): Promise<HistoryResponse> {
    await uid();
    const rows = (await readAll((a, b) => supabase().from("user_books").select(SELECT_JOINED).order("registered_at", { ascending: false }).order("isbn13").range(a, b))) as unknown as JoinedRow[];
    const books = rows.filter((r) => r.books).map(fromJoined);
    const years = new Map<number, HistoryYear>();
    for (const b of books) {
      const date = b.registeredAt!;
      const year = Number(date.slice(0, 4));
      const y = years.get(year) ?? { year, count: 0, price: 0, dates: [] as HistoryDate[] };
      y.count += 1;
      y.price += shelfPriceOf([b]);
      const d = y.dates.find((x) => x.date === date);
      if (d) d.books.push(b);
      else y.dates.push({ date, books: [b] });
      years.set(year, y);
    }
    return {
      total: books.length,
      price: shelfPriceOf(books),
      years: [...years.values()].sort((a, b) => b.year - a.year),
      selectedDate: null,
    };
  },

  // ── 메모 ── book_notes(kind memo · RLS 자기 것만 · 읽기 전 책은 읽기만 · 사고 싶은 책 · 되돌리기 대기는 보이지 않음) — 마이그레이션 20261127000000_book_notes.sql
  async memos(bookId: string): Promise<Memo[]> {
    await uid();
    const rows = (await readAll((a, b) => supabase().from("book_notes").select(NOTE_COLS).eq("isbn13", bookId).in("kind", KINDS()).order("created_at", { ascending: false }).order("id", { ascending: false }).range(a, b))) as unknown as NoteRow[];
    memoCountOf.set(bookId, rows.length);
    quoteCountOf.set(bookId, rows.filter((r) => r.kind === "quote").length);
    return rows.map(toMemo);
  },
  /**
   * 메모 모아 보기 — 내 메모 전체를 처음 쓴 시각(created_at) 최근순으로 한 묶음씩 — 고쳐도 자리가 바뀌지 않는다(design-rules 0-8). RLS 가 숨김(hidden_at) · 보류(held_at)를 빼 준다.
   * cursor = 마지막 카드의 `created_at|id` (같은 시각 메모도 id 로 빠짐없이 이어 받는다 · 인덱스 book_notes_user_recent). books 를 조인해 표지 · 제목을 얹는다.
   * 서재에 없는 책(지워진 책)의 메모는 보류 상태라 오지 않는다 — user_books 가 없으면 건너뛴다.
   */
  async memoFeed(cursor: string | null): Promise<MemoFeedPage> {
    await uid();
    const res = await windowed(() => supabase().from("book_notes").select(`${NOTE_COLS}, books(*)`).in("kind", KINDS()) as unknown as WQ, cursor, 20);
    return feedPageOf(res.rows as unknown as (NoteRow & { books: BookRow | null })[], 20, res.dir, res.upFrom, res.more);
  },
  /**
   * 메모 찾기 — 서버가 그 계정 메모만 찾는다(DB 구조 변경 없음 · RLS 가 숨김 · 보류를 빼 준다 · 지난 메모는 들어간다). 낱말마다 본문 · 챕터 · 책 제목 중 어디든 들어 있어야 한다(AND · 대소문자 무시 · ilike).
   * 책 제목은 내 서재의 책 제목으로 맞추고(isbn13 in …) 본문 · 챕터는 ilike. 정렬 · 이어 받기는 모아 보기와 같다(cursor = created_at|id). total = 서버가 센 수(첫 쪽만 · 이어 받는 쪽은 -1).
   */
  async memoSearch(query: string, cursor: string | null): Promise<MemoSearchPage> {
    await uid();
    const titles = await ownTitles();
    const res = await windowed(() => searchFilter(supabase().from("book_notes").select(`${NOTE_COLS}, books(*)`, cursor ? undefined : { count: "exact" }).in("kind", KINDS()), query, titles) as unknown as WQ, cursor, 20);
    const page = await feedPageOf(res.rows as unknown as (NoteRow & { books: BookRow | null })[], 20, res.dir, res.upFrom, res.more);
    return { ...page, total: cursor ? -1 : (res.count ?? page.items.length) };
  },
  /**
   * 메모가 있는 달 — 서버 함수 memo_month_counts(tz · terms · term_isbns)가 달별 개수를 바로 센다(최근 달부터 · RLS 로 본인 · 숨김/보류 제외).
   * 함수가 없거나 실패하면 예전 방식(쓴 시각을 range 로 나눠 끝까지 받아 앱에서 세기)으로 대신한다. q 가 있으면 그 검색 결과의 달만.
   */
  async memoMonths(query?: string, kind?: "quote" | "memo"): Promise<MonthRow[]> {
    await uid();
    const terms = query ? termsOf(query) : [];
    const titles = terms.length ? await ownTitles() : [];
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const term_isbns = terms.map((t) => titles.filter((b) => b.title.toLowerCase().includes(t)).map((b) => b.id));
      const kind_filter = kind ?? (quoteEnabled ? null : "memo");
      const res = await supabase().rpc("memo_month_counts", { tz, terms, term_isbns, kind_filter });
      if (res.error) throw new Error(res.error.message);
      return monthsFromRpc((res.data ?? []) as { ym: string; n: number | string }[]);
    } catch {
      const rows = (await readAll((a, b) => {
        let q = supabase().from("book_notes").select("created_at").in("kind", kind ? [kind] : KINDS());
        if (terms.length) q = searchFilter(q, query!, titles);
        return q.order("created_at", { ascending: false }).order("id", { ascending: false }).range(a, b);
      })) as unknown as { created_at: string }[];
      return countMonths(rows.map((r) => r.created_at));
    }
  },
  /** 메모 · 문장 저장 — 문장(extra.kind quote)은 quote_text = 문장 · body = 내 생각(없으면 빈 글) */
  async createMemo(bookId: string, body: string, chapter: string | null, page: number | null, extra?: { kind?: "memo" | "quote"; thought?: string | null }): Promise<Memo> {
    const userId = await uid();
    const isQuote = extra?.kind === "quote";
    const fields = isQuote ? { kind: "quote", quote_text: body.trim(), body: (extra?.thought ?? "").trim() } : { kind: "memo", body: body.trim() };
    const row = must(await supabase().from("book_notes").insert({ user_id: userId, isbn13: bookId, ...fields, chapter, page }).select(NOTE_COLS).single()) as unknown as NoteRow;
    memoCountOf.set(bookId, (memoCountOf.get(bookId) ?? 0) + 1);
    if (isQuote) quoteCountOf.set(bookId, (quoteCountOf.get(bookId) ?? 0) + 1);
    return toMemo(row);
  },
  /** 바뀐 칸만 보낸다(CR-03). 지워진 메모면 404 — 화면이 충돌 처리로 보낸다. 문장이면 patch.body = 문장 글(quote_text) · patch.thought = 내 생각(body) */
  async updateMemo(id: string, patch: { body?: string; chapter?: string | null; page?: number | null; thought?: string | null }): Promise<Memo> {
    await uid();
    const cur = must(await supabase().from("book_notes").select("kind").eq("id", id).maybeSingle()) as unknown as { kind: "memo" | "quote" } | null;
    if (!cur) throw new ApiError(404);
    const set: Record<string, unknown> = {};
    if (cur.kind === "quote") {
      if (patch.body !== undefined) set.quote_text = patch.body.trim();
      if (patch.thought !== undefined) set.body = (patch.thought ?? "").trim();
    } else if (patch.body !== undefined) set.body = patch.body.trim();
    if (patch.chapter !== undefined) set.chapter = patch.chapter;
    if (patch.page !== undefined) set.page = patch.page;
    const row = must(await supabase().from("book_notes").update(set).eq("id", id).select(NOTE_COLS).maybeSingle()) as unknown as NoteRow | null;
    if (!row) throw new ApiError(404);
    return toMemo(row);
  },
  async deleteMemo(id: string): Promise<void> {
    await uid();
    const row = must(await supabase().from("book_notes").delete().eq("id", id).select("isbn13, kind").maybeSingle()) as unknown as { isbn13: string; kind?: string } | null;
    if (!row) return;
    memoCountOf.set(row.isbn13, Math.max(0, (memoCountOf.get(row.isbn13) ?? 1) - 1));
    if (row.kind === "quote") quoteCountOf.set(row.isbn13, Math.max(0, (quoteCountOf.get(row.isbn13) ?? 1) - 1));
  },
  /** 삭제 되돌리기 — 같은 id · 같은 시각으로 다시 넣는다 (문장은 문장 칸 · 내 생각 칸까지) */
  async restoreMemo(memo: Memo): Promise<Memo> {
    const userId = await uid();
    const isQuote = memo.kind === "quote";
    const fields = isQuote ? { kind: "quote", quote_text: memo.body, body: memo.thought ?? "" } : { kind: "memo", quote_text: null, body: memo.body };
    const row = must(
      await supabase().from("book_notes").upsert({ id: memo.id, user_id: userId, isbn13: memo.bookId, ...fields, chapter: memo.chapter, page: memo.page, created_at: memo.writtenAt, updated_at: memo.editedAt ?? memo.writtenAt }).select(NOTE_COLS).single(),
    ) as unknown as NoteRow;
    memoCountOf.set(memo.bookId, (memoCountOf.get(memo.bookId) ?? 0) + 1);
    if (isQuote) quoteCountOf.set(memo.bookId, (quoteCountOf.get(memo.bookId) ?? 0) + 1);
    return toMemo(row);
  },
  /** 지금 볼 수 있는 내 메모 · 문장 수 — 메모 첫 안내 자격(0개)에 쓴다 (RLS 가 숨김 · 보류를 뺀다) */
  async memoTotal(): Promise<number> {
    await uid();
    const res = await supabase().from("book_notes").select("id", { count: "exact", head: true }).in("kind", KINDS());
    must(res as { data: unknown; error: { message: string } | null; status?: number });
    return res.count ?? 0;
  },
  /** 측정 이벤트 — 글 내용 없음 */
  async memoEvent(kind: MemoEventKind): Promise<void> {
    const userId = await uid();
    must(await supabase().from("memo_events").insert({ user_id: userId, kind }));
  },

  /** 일반 이벤트 — 종류 · 누른 화면만(글 내용 · 외부 주소 없음 · app_events) */
  async appEvent(kind: "survey_entry_tap", screen: "my" | "feedback"): Promise<void> {
    const userId = await uid();
    must(await supabase().from("app_events").insert({ user_id: userId, kind, screen }));
  },

  /** 첫 등록 단계 측정 — app_events 에 넣는다. 종류 · 화면 · 기기 종류 · 짧은 구분값만(검색어 · ISBN · 책 정보 없음). 표 제약이 아직 이 값들을 받지 않으면 넣기가 실패하고 호출 쪽이 삼킨다 */
  async firstStepEvent(ev: FirstStepEvent): Promise<void> {
    const userId = await uid();
    must(await supabase().from("app_events").insert({ user_id: userId, kind: ev.kind, screen: ev.screen, device_class: ev.deviceClass, detail: ev.detail ?? null }));
  },
  /** 등록 이력이 있는가 — 이력 표(트리거가 쌓음 · 지운 뒤에도 남는다) 한 번 세기. 읽기만 */
  async hadHistory(): Promise<boolean> {
    await uid();
    return (await countHistory()) > 0;
  },

  // ── 서재 · 책 관리 ──
  async library(): Promise<LibraryResponse> {
    await uid();
    const [rows, view] = await Promise.all([readAll((a, b) => supabase().from("user_books").select(SELECT_JOINED).order("registered_at", { ascending: false }).order("isbn13").range(a, b)), readView()]);
    // 메모 개수 — 사고 싶은 책으로 숨긴 것 · 되돌리기 대기 중인 것은 RLS 가 빼 준다
    const notes = (await readAll((a, b) => supabase().from("book_notes").select("isbn13, kind").in("kind", KINDS()).order("id").range(a, b))) as unknown as { isbn13: string; kind?: string }[];
    const counts = countKinds(notes);
    memoCountOf.clear();
    quoteCountOf.clear();
    counts.memo.forEach((n, id) => memoCountOf.set(id, n));
    counts.quote.forEach((n, id) => quoteCountOf.set(id, n));
    const books = (rows as unknown as JoinedRow[]).filter((r) => r.books).map(fromJoined);
    // 0권이어도 등록 이력이 있으면(모두 지운 서재) 첫 책 스캔 안내가 아니라 「이력 있는 0권」이다 — 책이 있으면 물을 필요가 없다
    const hadHistory = books.length > 0 || (await countHistory()) > 0;
    return { books, hadHistory, view: { tab: view.tab ?? "own", filter: view.filter ?? null, scrolled: false, mode: view.mode } };
  },
  /** 마이 요약 권수 — 책 화면과 같은 서재 목록을 같은 함수(shelfCountsOf)로 센다 */
  async shelfCounts(): Promise<ShelfCounts> {
    return shelfCountsOf((await dataReal.library()).books);
  },
  async saveView(view: { tab: TabId; filter: FilterId | null }) {
    await writeView({ tab: view.tab, filter: view.filter });
  },
  async saveMode(mode: "list" | "grid") {
    await writeView({ mode });
  },

  async patchBook(id: string, patch: Partial<Book>): Promise<{ book: Book | null }> {
    const set: Record<string, unknown> = {};
    if (patch.ownership !== undefined) set.ownership = patch.ownership;
    if (patch.status !== undefined) set.status = patch.status;
    if (patch.format !== undefined) set.format = patch.format;
    if (patch.rating !== undefined) set.rating = patch.rating;
    // 한 줄 평 — 줄바꿈 · 앞뒤 공백 없이 저장하고 비면 null · 사고 싶은 책은 한 줄 평이 없다(DB 제약 user_books_wish_has_no_detail) — 고친 시각은 트리거가 채운다
    if (patch.oneLiner !== undefined) set.one_liner = normalizeOneLiner(patch.oneLiner);
    if (patch.ownership === "wish") set.one_liner = null;
    // 소유가 바뀌면(빌린 책 · 살 책으로) 「읽고 반납」 대여 기록 표시를 지운다 — 히스토리는 마지막 상태를 우선해 보인다 (PQ-15)
    if (patch.ownership !== undefined && patch.ownership !== "own") set.borrow_returned = false;
    const row = must(await supabase().from("user_books").update(set).eq("isbn13", id).select(SELECT_JOINED).maybeSingle()) as unknown as JoinedRow | null;
    if (!row?.books) throw new ApiError(404);
    return { book: fromJoined(row) };
  },

  /** 읽었어요 = 내 책 · 없지만 읽음 · 대여 기록(borrow_returned) / 안 읽었어요 = 기록 삭제 */
  async returnBook(id: string, read: boolean, format: Book["format"]): Promise<{ book: Book | null }> {
    if (!read) {
      // 기록 삭제 — 이력에는 일반 삭제와 구분해 「안 읽고 반납」(return_unread)으로 남는다 (PQ-08)
      must(await supabase().rpc("return_book_unread", { p_isbn: id }));
      return { book: null };
    }
    // 없지만 읽음에는 eBook 이 없다(PRD 4장) — 반납한 책은 종이책으로 남긴다
    const row = must(
      await supabase()
        .from("user_books")
        .update({ ownership: "own", status: "read_not_owned", borrow_returned: true, format: format === "ebook" ? "paper" : (format ?? "paper") })
        .eq("isbn13", id)
        .select(SELECT_JOINED)
        .maybeSingle(),
    ) as unknown as JoinedRow | null;
    if (!row?.books) throw new ApiError(404);
    return { book: fromJoined(row) };
  },

  async deleteBook(id: string): Promise<void> {
    must(await supabase().from("user_books").delete().eq("isbn13", id));
    // 책 삭제는 되돌릴 수 없다 — 함께 내려간 메모를 바로 지운다
    must(await supabase().rpc("purge_held_notes", { p_isbn: id }));
    memoCountOf.delete(id);
    quoteCountOf.delete(id);
  },

  /** 내 기록 한 권(없으면 null) — 이미 서재에 있는 책인지 가를 때 */
  async recordOf(id: string): Promise<Book | null> {
    const row = must(await supabase().from("user_books").select(SELECT_JOINED).eq("isbn13", id).maybeSingle()) as unknown as JoinedRow | null;
    return row?.books ? fromJoined(row) : null;
  },

  /**
   * 소유 상태를 고르면 등록 — 첫 등록인지는 내 기록이 0권이었는지로 가른다.
   * 오래된 화면에서 이미 서재에 있는 책이면 등록하지 않고 그 책의 현재 값을 돌려준다(already) · 대기에 있었다면 뺀다 (PQ-10)
   */
  async registerBook(id: string, ownership: Ownership): Promise<{ book: Book; first: boolean; already?: boolean }> {
    const userId = await uid();
    const already = async () => {
      const cur = await dataReal.recordOf(id);
      if (!cur) return null;
      await supabase().from("register_queue").delete().eq("isbn13", id);
      return { book: cur, first: false, already: true as const };
    };
    const had = await already();
    if (had) return had;
    const first = (await countHistory()) === 0;
    const res = await supabase()
      .from("user_books")
      .insert({ user_id: userId, isbn13: id, ownership, status: defaultStatus(ownership), format: defaultFormat(ownership) })
      .select(SELECT_JOINED)
      .single();
    if (res.error) {
      // 그 사이 다른 기기 · 화면에서 먼저 등록됐다(유니크 위반) — 같은 안내로 처리한다
      if ((res.error as { code?: string }).code === "23505") {
        const raced = await already();
        if (raced) return raced;
      }
      must(res);
    }
    await supabase().from("register_queue").delete().eq("isbn13", id);
    return { book: fromJoined(res.data as unknown as JoinedRow), first };
  },

  /** 되돌리기 — 같은 값으로 다시 넣는다(이미 있으면 값만 되돌린다). 이력에는 「되돌리기」(restore)로 남는다 (PQ-08) */
  async restoreBook(book: Book): Promise<{ book: Book }> {
    if (!book.ownership) throw new ApiError(400);
    await uid();
    must(
      await supabase().rpc("restore_book", {
        p_isbn: book.id,
        p_ownership: book.ownership,
        p_status: book.status,
        p_format: book.format,
        p_rating: book.rating,
        p_one_liner: normalizeOneLiner(book.oneLiner),
        p_one_liner_updated_at: book.oneLinerUpdatedAt ?? null,
        p_borrow_returned: !!book.borrowReturned,
        p_registered_at: registeredAtOf.get(book.id) ?? null,
      }),
    );
    const row = must(await supabase().from("user_books").select(SELECT_JOINED).eq("isbn13", book.id).single()) as unknown as JoinedRow;
    return { book: fromJoined(row) };
  },

  // ── 검색 ──
  async saveSearch(query: string): Promise<void> {
    const id = await uid();
    must(await supabase().from("profiles").update({ last_search: query }).eq("id", id));
  },
  async lastSearch(): Promise<{ query: string }> {
    const id = await uid();
    const row = must(await supabase().from("profiles").select("last_search").eq("id", id).maybeSingle()) as { last_search: string } | null;
    return { query: row?.last_search ?? "" };
  },
  /** 서재 직접 검색 — user_books ⨝ books 에서 제목 · 저자 · ISBN 으로 찾는다 (RLS 로 내 기록만 · 외부 조회와 따로 불러 기다리지 않는다) */
  async searchLibrary(q: string): Promise<Book[]> {
    await uid();
    // PostgREST or 필터 값에 들어가면 안 되는 글자(쉼표 · 괄호 · 따옴표 · 와일드카드)는 지운다 — 앞뒤 `*` 가 PostgREST 의 부분 일치(ilike) 표시 — 검색어를 문법으로 읽지 않게
    const term = q.replace(/[,()"\%*_]/g, " ").replace(/\s+/g, " ").trim();
    if (!term) return [];
    const digits = term.replace(/[-\s]/g, "");
    const conds = [`title.ilike."*${term}*"`, `author.ilike."*${term}*"`];
    if (/^\d{4,}$/.test(digits)) conds.push(`isbn13.ilike."*${digits}*"`);
    const rows = must(
      await supabase().from("user_books").select("*, books!inner(*)").or(conds.join(","), { referencedTable: "books" }).order("registered_at", { ascending: false }),
    ) as unknown as JoinedRow[];
    return rows.filter((r) => r.books).map(fromJoined);
  },
  /** 예스24 상품 링크 한 칸 채우기 — 서버가 DB 의 그 책에 링크가 비었을 때만 예스24 상세(ISBN)를 한 번 조회해 채운다. 채워지지 않으면 null */
  async fillYes24(isbn: string): Promise<{ yes24Link: string } | null> {
    const res = await invoke<{ book: BookRow; yes24Filled?: boolean }>("book-lookup", { isbn, fillYes24: true });
    return res.yes24Filled && res.book.yes24_link ? { yes24Link: res.book.yes24_link } : null;
  },
  /** 외부(카카오 · 예스24) 검색 — 서버 함수가 두 곳을 불러 ISBN13 으로 합친다(표지 · 정가 · 상품 링크는 예스24 우선). 서버 키는 브라우저로 오지 않는다 */
  async searchExternal(q: string): Promise<ExternalSearchResponse> {
    const res = await invoke<{ books: BookRow[]; partial?: boolean }>("book-search", { query: q, page: 1 });
    return { books: res.books.map((b) => toBook(b)), partial: !!res.partial };
  },

  // ── 등록 ──
  async registerSession(): Promise<RegisterSession> {
    const rows = (await readAll((a, b) => supabase().from("register_queue").select("isbn13, added_at, books(*)").order("added_at", { ascending: true }).order("isbn13").range(a, b))) as unknown as { isbn13: string; added_at: string; books: BookRow | null }[];
    queueAddedAtOf.clear();
    for (const r of rows) queueAddedAtOf.set(r.isbn13, r.added_at);
    return { camera: "ready", pendingIsbn: null, queue: rows.filter((r) => r.books).map((r) => toBook(r.books!)), phase: "scan", bulkCount: 0 };
  },
  async lookupIsbn(isbn: string): Promise<{ book: Book; alreadyRegistered: boolean }> {
    let res: { book: BookRow };
    try {
      res = await invoke<{ book: BookRow }>("book-lookup", { isbn });
    } catch (e) {
      // 잘못된 ISBN(400)도 사용자에게는 「찾을 수 없어요」다
      if (e instanceof ApiError && e.status === 400) throw new ApiError(404);
      throw e;
    }
    const rec = must(await supabase().from("user_books").select("*").eq("isbn13", res.book.isbn13).maybeSingle()) as RecordRow | null;
    return { book: toBook(res.book, rec), alreadyRegistered: !!rec };
  },
  /** 등록 대기에 담는다. `restore` 이면 「목록에서 빼기」를 되돌리는 것 — 빼기 전 added_at 으로 넣어 새로고침해도 원래 차례다 (Q-25 · register_queue RLS 는 added_at 을 클라이언트가 넣게 둔다) */
  async queueAdd(book: Book, restore = false): Promise<void> {
    const userId = await uid();
    const row: { user_id: string; isbn13: string; added_at?: string } = { user_id: userId, isbn13: book.id };
    const original = restore ? queueRemovedAt.get(book.id) : undefined;
    if (original) row.added_at = original;
    queueRemovedAt.delete(book.id);
    const res = must(await supabase().from("register_queue").upsert(row, { onConflict: "user_id,isbn13", ignoreDuplicates: true }).select("added_at")) as { added_at: string }[] | null;
    const at = res?.[0]?.added_at ?? original;
    if (at) queueAddedAtOf.set(book.id, at);
  },
  async queueRemove(id: string): Promise<void> {
    const at = queueAddedAtOf.get(id);
    if (at) queueRemovedAt.set(id, at);
    queueAddedAtOf.delete(id);
    must(await supabase().from("register_queue").delete().eq("isbn13", id));
  },
  /**
   * 일괄 등록 — 이미 서재에 있는 책은 건너뛰고 기존 기록은 그대로 둔다(PQ-09). 새로 넣을 책이 있으면 묶음(bulk_batches)을 만들고 같은 묶음 번호로 넣는다.
   * 결과: 새로 넣은 권수(count) · 건너뛴 권수(skipped) · 되돌릴 묶음 번호(batchId — 새로 넣은 책이 없으면 null)
   */
  async bulkRegister(ids: string[], ownership: Ownership, status: Book["status"]): Promise<BulkResult> {
    if (ids.length === 0) return { count: 0, skipped: 0, first: false, batchId: null, addedIds: [] };
    const userId = await uid();
    const have = new Set((must(await supabase().from("user_books").select("isbn13").in("isbn13", ids)) as { isbn13: string }[]).map((r) => r.isbn13));
    const fresh = ids.filter((id) => !have.has(id));
    const first = fresh.length > 0 && (await countHistory()) === 0;
    if (fresh.length === 0) {
      must(await supabase().from("register_queue").delete().in("isbn13", ids));
      return { count: 0, skipped: ids.length, first: false, batchId: null, addedIds: [] };
    }
    const batch = must(await supabase().from("bulk_batches").insert({ user_id: userId }).select("id").single()) as { id: string };
    // 스캔한 차례가 남도록 1ms 씩 어긋나게 기록한다 (되돌릴 때 같은 차례로 대기에 돌아온다)
    const base = Date.now();
    const st = statusFor(ownership, status);
    const rows = fresh.map((isbn, i) => ({ user_id: userId, isbn13: isbn, ownership, status: st, format: defaultFormat(ownership), batch_id: batch.id, registered_at: new Date(base + i).toISOString() }));
    const inserted = must(await supabase().from("user_books").upsert(rows, { onConflict: "user_id,isbn13", ignoreDuplicates: true }).select("isbn13")) as { isbn13: string }[];
    const added = new Set(inserted.map((r) => r.isbn13));
    const addedIds = fresh.filter((id) => added.has(id));
    if (addedIds.length === 0) await supabase().from("bulk_batches").delete().eq("id", batch.id);
    must(await supabase().from("register_queue").delete().in("isbn13", ids));
    return { count: addedIds.length, skipped: ids.length - addedIds.length, first: first && addedIds.length > 0, batchId: addedIds.length > 0 ? batch.id : null, addedIds };
  },
  /** 일괄 되돌리기 — 이 묶음 하나만, 한 번만. 서버(bulk_undo)가 한 트랜잭션으로 기록 삭제 · 되돌림 표시 · 대기 복귀를 하고, 이미 되돌린 묶음이면 아무것도 하지 않는다 (PQ-13) */
  async bulkUndo(batchId: string): Promise<void> {
    await uid();
    must(await supabase().rpc("bulk_undo", { p_batch: batchId }));
  },
};
