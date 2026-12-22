import { delay, http, HttpResponse, type RequestHandler } from "msw";
import { countMonths, matchesAll, monthKeyOf, termsOf } from "../lib/memoSearch";
import type { Book, FeedMemo, HistoryYear, Memo, MemoFeedPage, MemoSearchContext, Ownership } from "../lib/types";
import { isEbookReadNotOwnedConflict, normalizeOneLiner, shelfCountsOf, shelfPriceOf } from "../lib/labels";
import { quoteOcrDefault, quoteUsageOk } from "./quoteMocks";
import { catalog, db, emptyAccount, findCatalog, KAKAO_OWNED, today, yes24Url } from "./data/db";

const json = (data: unknown, init?: ResponseInit) => HttpResponse.json(data as Record<string, unknown>, init);
const fail = () => new HttpResponse(null, { status: 500 });
const noContent = () => new HttpResponse(null, { status: 204 });
/** 로그아웃 · 탈퇴 뒤 보호된 응답 — 화면이 로그인으로 돌려보낸다 */
const unauthorized = () => new HttpResponse(null, { status: 401 });

// ── 메모 ──────────────────────────────────────────────
/** 보이는 메모 — 사고 싶은 책으로 바꾼 책의 메모는 지우지 않고 숨겨 둔다 (design-rules 1-15) */
const visibleMemos = (bookId: string) => {
  const b = db.library.find((x) => x.id === bookId);
  return b && b.ownership !== "wish" ? db.memos.filter((m) => m.bookId === bookId) : [];
};
/** 책 응답에 메모 개수를 얹는다 */
export const withMemo = (b: Book): Book => {
  const list = visibleMemos(b.id);
  return { ...b, memoCount: list.length, quoteCount: list.filter((m) => m.kind === "quote").length };
};
const MEMO_MAX_SERVER = 2000;
/** 서버가 챕터를 받는 모양 — 앞뒤 공백 없음 · 빈 글은 null · 줄바꿈 없음 · 넉넉한 상한 80(화면은 20) · 어긋나면 false (DB 제약 book_notes_chapter_shape 와 같다) */
const serverChapter = (c: string | null | undefined): string | null | false => {
  if (c === undefined || c === null) return null;
  const v = String(c).trim();
  if (!v) return null;
  return v.length <= 80 && !/[\r\n]/.test(v) ? v : false;
};
const memoNow = () => new Date().toISOString();

export const memosOk = http.get("/api/books/:id/memos", ({ params }) => (db.session ? json({ memos: visibleMemos(String(params.id)) }) : unauthorized()));
export const memosPending = http.get("/api/books/:id/memos", async () => {
  await delay("infinite");
  return json({});
});
export const memosError = http.get("/api/books/:id/memos", fail);
const memoCreate = http.post("/api/books/:id/memos", async ({ params, request }) => {
  const { body, chapter, page, kind, thought } = (await request.json()) as { body: string; chapter?: string | null; page: number | null; kind?: "memo" | "quote"; thought?: string | null };
  const text = body.trim();
  const ch = serverChapter(chapter);
  if (!text || text.length > MEMO_MAX_SERVER || ch === false) return new HttpResponse(null, { status: 422 });
  const bookId = String(params.id);
  const memo: Memo = {
    id: `${kind === "quote" ? "q" : "m"}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
    bookId,
    body: text,
    chapter: ch,
    page: page ?? null,
    writtenAt: memoNow(),
    ...(kind === "quote" ? { kind: "quote" as const, thought: thought?.trim() || null } : {}),
  };
  db.memos = [...db.memos, memo];
  return json({ memo });
});
/** 저장이 실패하는 응답 (memo-edit.save-error) */
export const memoCreateError = http.post("/api/books/:id/memos", fail);
export const memoUpdateError = http.patch("/api/memos/:id", fail);
const memoUpdate = http.patch("/api/memos/:id", async ({ params, request }) => {
  const patch = (await request.json()) as { body?: string; chapter?: string | null; page?: number | null; thought?: string | null };
  const cur = db.memos.find((m) => m.id === String(params.id));
  // 다른 기기에서 지워진 메모 — 화면이 충돌 처리(새 메모로 저장)로 보낸다
  if (!cur) return new HttpResponse(null, { status: 404 });
  const ch = "chapter" in patch ? serverChapter(patch.chapter) : undefined;
  if (ch === false) return new HttpResponse(null, { status: 422 });
  const next: Memo = { ...cur, ...("body" in patch ? { body: String(patch.body).trim() } : {}), ...(ch !== undefined ? { chapter: ch } : {}), ...("page" in patch ? { page: patch.page ?? null } : {}), ...("thought" in patch ? { thought: patch.thought?.trim() || null } : {}), editedAt: memoNow() };
  db.memos = db.memos.map((m) => (m.id === cur.id ? next : m));
  return json({ memo: next });
});
const memoDelete = http.delete("/api/memos/:id", ({ params }) => {
  db.memos = db.memos.filter((m) => m.id !== String(params.id));
  return noContent();
});
const memoRestore = http.post("/api/memos/restore", async ({ request }) => {
  const memo = (await request.json()) as Memo;
  if (!db.memos.some((m) => m.id === memo.id)) db.memos = [...db.memos, memo];
  return json({ memo });
});
// ── 메모 모아 보기 (히스토리 「메모」 보기 · design-rules 1-16) ──
/** 모아 보기 한 묶음 크기 — 서버가 정한다 [가정] */
const FEED_PAGE = 24;
/** 이어 불러오기를 보이는 시나리오의 첫 묶음 장 수 */
const FEED_FIRST_SHORT = 2;
/** 내 메모 전체를 처음 쓴 시각 최근 순으로 · 사고 싶은 책(숨김) · 지운 책(보류) · 쓰던 글(기기 보관)은 오지 않는다. 읽기 전 책의 메모(지난 메모)는 섞여 나온다 */
const feedItems = (): FeedMemo[] =>
  db.memos
    .map((m) => ({ m, b: db.library.find((x) => x.id === m.bookId) }))
    .filter((x): x is { m: Memo; b: Book } => !!x.b && x.b.ownership !== "wish")
    .sort((a, b) => (a.m.writtenAt < b.m.writtenAt ? 1 : a.m.writtenAt > b.m.writtenAt ? -1 : 0))
    .map(({ m, b }) => ({ ...m, book: withMemo(b) }));
/**
 * 한 쪽 자르기 — cursor: 없음 = 맨 처음 · 「12」 = 12개 지나온 곳부터 아래로 · 「m:2025-03」 = 그 달 끝부터(그 달 첫 쪽 · 위쪽 이어 받기 커서 u 가 함께 온다) · 「u12」 = 12번째 줄 위쪽 한 쪽(더 최근)
 * (실제 서버는 created_at|id 커서 — 모의는 줄 번호로 같은 뜻을 낸다 · design-rules 0-10m ④)
 */
function pageOf<T>(all: T[], cursor: string | null, limit: number, monthOf: (x: T) => string): { items: T[]; next: string | null; up: string | null } {
  if (cursor?.startsWith("u")) {
    const at = Number(cursor.slice(1)) || 0;
    const from = Math.max(0, at - limit);
    return { items: all.slice(from, at), next: null, up: from > 0 ? `u${from}` : null };
  }
  let from = 0;
  let up: string | null = null;
  if (cursor?.startsWith("m:")) {
    const key = cursor.slice(2);
    from = Math.max(0, all.findIndex((x) => monthOf(x) <= key));
    up = from > 0 ? `u${from}` : null;
  } else if (cursor) from = Number(cursor) || 0;
  return { items: all.slice(from, from + limit), next: from + limit < all.length ? String(from + limit) : null, up };
}
const feedPage = (cursor: string | null, limit: number, start?: MemoFeedPage["start"]): MemoFeedPage => {
  const p = pageOf(feedItems(), cursor, limit, (m) => monthKeyOf(m.writtenAt));
  return { items: p.items, next: p.next, up: p.up, ...(start && !cursor ? { start } : {}) };
};
const feedUrl = "/api/memos/feed";
const feedCursor = (request: Request) => new URL(request.url).searchParams.get("cursor");
export const memoFeedOk = http.get(feedUrl, ({ request }) => (db.session ? json(feedPage(feedCursor(request), FEED_PAGE)) : unauthorized()));
/** 두 번째 월 구간 안으로 스크롤한 모습으로 연다 (memos-scrolled) */
export const memoFeedScrolled = http.get(feedUrl, ({ request }) => (db.session ? json(feedPage(feedCursor(request), FEED_PAGE, { scroll: "month2" })) : unauthorized()));
/** 기록 종류 칩을 고른 모습으로 연다 (memos-filter-quote · memos-filter-memo · 칩별 빈 상태) */
export const memoFeedKind = (kind: "quote" | "memo") => http.get(feedUrl, ({ request }) => (db.session ? json(feedPage(feedCursor(request), FEED_PAGE, { kind })) : unauthorized()));
/** 5개 이상 묶음을 펼친(「접기」로 바뀐) 모습으로 연다 (memos-group-expanded) */
export const memoFeedExpanded = http.get(feedUrl, ({ request }) => (db.session ? json(feedPage(feedCursor(request), FEED_PAGE, { expand: "long-group", scroll: "expanded-group" })) : unauthorized()));
export const memoFeedPending = http.get(feedUrl, async () => {
  await delay("infinite");
  return json({});
});
export const memoFeedError = http.get(feedUrl, fail);
/** 한 묶음(2장 — 캡처 한 화면 안에서 자리표시까지 보이도록)만 받고 다음 묶음을 부르는 동안 — 맨 아래 자리표시가 계속 보인다 (memos-loading-more) */
export const memoFeedMoreLoading = http.get(feedUrl, async ({ request }) => {
  const cursor = feedCursor(request);
  if (cursor) {
    await delay("infinite");
    return json({});
  }
  return json(feedPage(null, FEED_FIRST_SHORT));
});
/** 첫 묶음은 받고 다음 묶음 요청이 실패한다 (memos-more-error) */
export const memoFeedMoreError = http.get(feedUrl, ({ request }) => {
  const cursor = feedCursor(request);
  return cursor ? fail() : json(feedPage(null, FEED_FIRST_SHORT));
});
/** 먼 달 이동을 마친 모습으로 연다 — 그 달(2025-03)까지 이어 불러온 뒤 그 달 머리가 맨 위에 선다 (memos-month-jumped) */
export const memoFeedJumped = http.get(feedUrl, ({ request }) => (db.session ? json(feedPage(feedCursor(request), FEED_PAGE, { jump: "2025-03" })) : unauthorized()));
/** 첫 쪽은 받고 이어 받는 요청이 끝나지 않는다 — 먼 달을 고르면 줄에 진행 표시가 계속 보인다 (memos-month-jump-loading) */
export const memoFeedFarPending = http.get(feedUrl, async ({ request }) => {
  const cursor = feedCursor(request);
  if (cursor) {
    await delay("infinite");
    return json({});
  }
  return json(feedPage(null, FEED_PAGE));
});
/** 첫 쪽은 받고 이어 받는 요청이 실패한다 — 먼 달을 고르면 시트 안 실패 줄 (memos-month-jump-error) */
export const memoFeedFarError = http.get(feedUrl, ({ request }) => (feedCursor(request) ? fail() : json(feedPage(null, FEED_PAGE))));

// ── 메모 찾기 (design-rules 0-10 · 검색어는 서버가 본문 · 챕터 · 책 제목에서 찾는다) ──
const searchUrl = "/api/memos/search";
const monthsUrl = "/api/memos/months";
const searchItems = (q: string): FeedMemo[] => {
  const terms = termsOf(q);
  return feedItems().filter((m) => matchesAll({ body: m.thought ? `${m.body} ${m.thought}` : m.body, chapter: m.chapter, bookTitle: m.book.title }, terms));
};
const searchPage = (q: string, cursor: string | null): { items: FeedMemo[]; next: string | null; up: string | null; total: number } => {
  const all = searchItems(q);
  return { ...pageOf(all, cursor, FEED_PAGE, (m) => monthKeyOf(m.writtenAt)), total: all.length };
};
const qOf = (request: Request) => new URL(request.url).searchParams.get("q") ?? "";
export const memoSearchOk = http.get(searchUrl, ({ request }) => (db.session ? json(searchPage(qOf(request), feedCursor(request))) : unauthorized()));
/** 찾는 중에서 끝나지 않는다 (memo-search-loading) */
export const memoSearchPending = http.get(searchUrl, async () => {
  await delay("infinite");
  return json({});
});
export const memoSearchError = http.get(searchUrl, fail);
/** 메모가 있는 달 목록 — q 가 있으면 그 검색 결과의 달만 */
export const memoMonthsOk = http.get(monthsUrl, ({ request }) => {
  if (!db.session) return unauthorized();
  const q = qOf(request);
  const kind = new URL(request.url).searchParams.get("kind");
  const base = q ? searchItems(q) : feedItems();
  const items = kind ? base.filter((m) => (kind === "quote") === (m.kind === "quote")) : base;
  return json({ months: countMonths(items.map((m) => m.writtenAt)) });
});
export const memoMonthsPending = http.get(monthsUrl, async () => {
  await delay("infinite");
  return json({});
});
export const memoMonthsError = http.get(monthsUrl, fail);
/** 주소 ?state= 로 연 메모 찾기의 시작 모습 — 검색어는 상태마다 정해 둔 기본값이고 ?q= 로 덮어쓸 수 있다 */
export const memoSearchContext = (ctx: MemoSearchContext = {}) =>
  http.get("/api/memo-search-context", () => {
    const q = new URLSearchParams(location.search).get("q");
    return json(q !== null && ctx.open ? { ...ctx, query: q } : ctx);
  });
export const memoSearchContextNone = memoSearchContext();
export const memoContext = http.get("/api/memo-context", () => json(db.memoContext));
const memoEvent = http.post("/api/memo-events", () => noContent());
const appEvent = http.post("/api/app-events", () => noContent());
const onboardingEvent = http.post("/api/onboarding-events", () => noContent());
// 메모 첫 안내 — 모의 계정은 기본으로 이미 본 것(다른 상태의 캡처에 안내가 끼지 않게) · memo-first-hint 상태만 안 본 계정(메모 0개) (design-rules 0-11b)
let hintSeenMock = true;
export const memoHintUnseen = http.get("/api/memo-hint", () => json({ seen: hintSeenMock, total: db.memos.filter((m) => visibleMemos(m.bookId).some((x) => x.id === m.id)).length }));
export const memoHintStart = () => {
  hintSeenMock = false;
};
const memoHintDefault = http.get("/api/memo-hint", () => json({ seen: true, total: 0 }));
const memoHintSeenPost = http.post("/api/memo-hint/seen", () => {
  hintSeenMock = true;
  return noContent();
});

const defaultStatus = (o: Ownership): Book["status"] => (o === "own" ? "before" : o === "borrowed" ? "renting" : null);

function register(book: Book, ownership: Ownership): Book {
  const next: Book = {
    ...book,
    ownership,
    status: defaultStatus(ownership),
    format: ownership === "wish" ? null : "paper",
    rating: null,
    registeredAt: today(),
  };
  db.library = [next, ...db.library.filter((b) => b.id !== book.id)];
  db.hadHistory = true;
  db.touched.push(book.id);
  db.queue = db.queue.filter((b) => b.id !== book.id);
  return next;
}

// ── 서재 ──────────────────────────────────────────────
export const libraryOk = http.get("/api/books", () => (db.session ? json({ books: db.library.map(withMemo), hadHistory: db.hadHistory, view: db.view }) : unauthorized()));
export const libraryPending = http.get("/api/books", async () => {
  await delay("infinite");
  return json({});
});
export const libraryError = http.get("/api/books", fail);

// 마이 요약 권수 — books 탭 머리 권수와 같은 함수(shelfCountsOf)로 센다
export const shelfOk = http.get("/api/books/counts", () => (db.session ? json(shelfCountsOf(db.library)) : unauthorized()));
export const shelfError = http.get("/api/books/counts", fail);

const viewPut = http.put("/api/books/view", async ({ request }) => {
  const v = (await request.json()) as { tab: typeof db.view.tab; filter: typeof db.view.filter };
  db.view = { ...db.view, tab: v.tab, filter: v.filter, scrolled: false, scrollAt: undefined, navHidden: undefined };
  return noContent();
});

/** 책 한 권의 값을 그대로 저장한다 — 소유 · 독서 · 형식 · 평가는 창이 닫힐 때 확정한 값이 한꺼번에 온다 */
const bookPatch = http.patch("/api/books/:id", async ({ params, request }) => {
  const id = String(params.id);
  const patch = (await request.json()) as Partial<Book>;
  const cur = db.library.find((b) => b.id === id);
  // 검색어 「카카오서재」로만 나오는 서재 책은 모의 서재 목록 밖이라 값만 되돌려 준다
  if (!cur && id === KAKAO_OWNED.id) return json({ book: { ...KAKAO_OWNED, ...patch } });
  if (!cur) return new HttpResponse(null, { status: 404 });
  const next: Book = { ...cur, ...patch };
  // 한 줄 평은 줄바꿈 · 앞뒤 공백 없이 저장하고 비면 없음 · 사고 싶은 책은 한 줄 평이 없다 — 실제 DB 제약과 같은 규칙 (design-rules 1-13 · PQ-04)
  if ("oneLiner" in patch || next.ownership === "wish") next.oneLiner = next.ownership === "wish" ? null : normalizeOneLiner(next.oneLiner);
  // 소유가 바뀌면(빌린 책 · 살 책으로) 「읽고 반납」 대여 기록 표시를 지운다 — 히스토리는 마지막 상태를 우선해 보인다 (PQ-15)
  if (patch.ownership && patch.ownership !== "own") next.borrowReturned = false;
  // 없지만 읽음은 종이책만 기록한다 — 실제 DB 제약과 같은 규칙 (PQ-02)
  if (isEbookReadNotOwnedConflict(next)) return new HttpResponse(null, { status: 422 });
  db.library = db.library.map((b) => (b.id === id ? next : b));
  return json({ book: withMemo(next) });
});

/** 반납 질문의 결과 — 읽었어요 = 내 책 · 없지만 읽음(대여 기록 남김) / 안 읽었어요 = 등록 삭제 (PRD 4장) */
const bookReturn = http.post("/api/books/:id/return", async ({ params, request }) => {
  const id = String(params.id);
  const { read, format } = (await request.json()) as { read: boolean; format?: Book["format"] };
  const cur = db.library.find((b) => b.id === id);
  if (!cur) return new HttpResponse(null, { status: 404 });
  if (!read) {
    db.removed.push(cur);
    db.library = db.library.filter((b) => b.id !== id);
    // 메모도 함께 내려간다 — 되돌리면 돌아온다
    db.removedMemos = [...db.removedMemos, ...db.memos.filter((m) => m.bookId === id)];
    db.memos = db.memos.filter((m) => m.bookId !== id);
    return json({ book: null });
  }
  // 없지만 읽음에는 eBook 이 없다 — eBook 으로 빌린 책은 종이책으로 바꿔 「내 책 · 없지만 읽음」으로 남긴다 (PQ-02 · 실제와 같은 규칙)
  const kept = format ?? cur.format;
  const next: Book = { ...cur, ownership: "own", status: "read_not_owned", format: kept === "ebook" ? "paper" : kept, borrowReturned: true };
  db.library = db.library.map((b) => (b.id === id ? next : b));
  return json({ book: withMemo(next) });
});

const bookDelete = http.delete("/api/books/:id", ({ params }) => {
  db.library = db.library.filter((b) => b.id !== String(params.id));
  // 책을 지우면 메모도 바로 지워진다 (되돌릴 수 없음)
  db.memos = db.memos.filter((m) => m.bookId !== String(params.id));
  return noContent();
});

const bookRegister = http.post("/api/books", async ({ request }) => {
  const { id, ownership } = (await request.json()) as { id: string; ownership: Ownership };
  // 오래된 화면에서 이미 서재에 있는 책을 다시 등록하려 한다 — 기존 기록을 덮어쓰지 않고 현재 값을 돌려준다. 대기에 있었다면 뺀다 (PQ-10)
  const existing = db.library.find((b) => b.id === id);
  if (existing) {
    db.queue = db.queue.filter((b) => b.id !== id);
    return json({ book: existing, first: false, already: true });
  }
  const found = findCatalog(id);
  if (!found) return new HttpResponse(null, { status: 404 });
  // 「첫 등록」 = 등록 이력 없음 (지금 0권이어도 이력이 있으면 첫 등록이 아니다 · flows 공통 규칙)
  const first = !db.hadHistory;
  return json({ book: register(found, ownership), first });
});

const bookRestore = http.post("/api/books/restore", async ({ request }) => {
  const book = (await request.json()) as Book;
  db.removed = db.removed.filter((b) => b.id !== book.id);
  // 같이 내려갔던 메모가 돌아온다
  db.memos = [...db.memos, ...db.removedMemos.filter((m) => m.bookId === book.id)];
  db.removedMemos = db.removedMemos.filter((m) => m.bookId !== book.id);
  // 이미 있으면 제자리에서 값만 되돌리고, 지워졌던 책은 맨 위로 돌아온다
  db.library = db.library.some((b) => b.id === book.id) ? db.library.map((b) => (b.id === book.id ? book : b)) : [book, ...db.library];
  return json({ book: withMemo(book) });
});

// ── 검색 ──────────────────────────────────────────────
/** 예스24 상품 링크 채우기 — 모의 기본은 늘 「찾지 못함」(창 · 목록 · 겹침 캡처가 흔들리지 않게). 채워진 모습은 시나리오가 따로 건다 */
export const yes24FillNone = http.post("/api/books/:id/fill-yes24", () => new HttpResponse(null, { status: 404 }));
export const yes24FillFound = http.post("/api/books/:id/fill-yes24", async ({ params }) => {
  await delay(400);
  const link = yes24Url(String(params.id));
  const own = db.library.find((b) => b.id === params.id);
  if (own) own.yes24Link = link;
  return json({ yes24Link: link });
});

export const lastQuery = (q: string) => http.get("/api/search/last", () => json({ query: q }));
export const searchIdle = http.get("/api/search/last", () => json({ query: db.lastQuery }));
/** 마지막 검색어를 기억한다 — 돌아오면 같은 검색어로 연다 (ft-18) */
const searchLastPut = http.put("/api/search/last", async ({ request }) => {
  const { query } = (await request.json()) as { query: string };
  db.lastQuery = query;
  return noContent();
});

const squash = (s: string) => s.replace(/[-\s]/g, "").toLowerCase();
const matches = (b: Book, q: string) => [b.title, b.author, b.id].some((s) => squash(s).includes(squash(q)));
const queryOf = (request: Request) => new URL(request.url).searchParams.get("q")?.trim() ?? "";

/** 검색어 키워드 — 책 관리 창의 출처 줄을 캡처하는 겹침 화면이 쓴다 (계약 screens.json search.results · results-not-owned) */
const KAKAO_OWNED_KEYWORD = "카카오서재";
const KAKAO_ONLY_KEYWORD = "카카오만";
/** 검색어 「한줄평」 — 서재 책 네 모양(한 줄 평 없음 · 읽음 한 줄 · 없지만 읽음 두 줄 · 읽는 중 지난 한 줄 평)이 한 목록에 섞여 나온다. 지난 한 줄 평 · 없음은 글 줄이 없다 (search.results-one-liner) */
const ONE_LINER_KEYWORD = "한줄평";
const ONE_LINER_IDS = ["97911942110963", "97911942109596", "97911942112332", "97911942100009"];
const oneLinerPick = () => ONE_LINER_IDS.map((id) => db.library.find((b) => b.id === id)).filter((b): b is Book => !!b).map(withMemo);

/** 서재 직접 검색 — 내 서재의 제목 · 저자 · ISBN 으로 찾는다. 외부 조회를 기다리지 않는다 (기본) */
export const searchLibStrict = http.get("/api/search/library", ({ request }) => {
  const q = queryOf(request);
  if (!q) return json({ books: [] });
  if (q === KAKAO_OWNED_KEYWORD) return json({ books: [KAKAO_OWNED] });
  if (q === ONE_LINER_KEYWORD) return json({ books: oneLinerPick() });
  return json({ books: db.library.filter((b) => matches(b, q)).map(withMemo) });
});
/** 서점에서 본 책 시나리오 — 검색어와 관계없이 서재에 있는 책 몇 권을 준다 */
export const searchLibStore = http.get("/api/search/library", ({ request }) => {
  const q = queryOf(request);
  if (q === KAKAO_OWNED_KEYWORD) return json({ books: [KAKAO_OWNED] });
  if (q === KAKAO_ONLY_KEYWORD) return json({ books: [] });
  if (q === ONE_LINER_KEYWORD) return json({ books: oneLinerPick() });
  return json({ books: db.library.filter((b) => db.searchPick.includes(b.id) || db.touched.includes(b.id)).map(withMemo) });
});
export const searchLibNone = http.get("/api/search/library", () => json({ books: [] }));
export const searchLibPending = http.get("/api/search/library", async () => {
  await delay("infinite");
  return json({});
});
export const searchLibError = http.get("/api/search/library", fail);

/** 외부(카카오 · 예스24) 검색 — 서재에 있는 책을 빼고 서재에 없는 책 후보를 준다. 한 곳이 실패해도 찾은 것은 주고 partial 로 알린다 (기본: 검색어 그대로) */
export const searchExtStrict = http.get("/api/search/external", ({ request }) => {
  const q = queryOf(request);
  if (!q) return json({ books: [], partial: false });
  const owned = new Set(db.library.map((b) => b.id));
  return json({ books: catalog.filter((b) => !owned.has(b.id) && matches(b, q)), partial: false });
});
export const searchExtStore = http.get("/api/search/external", ({ request }) => {
  const q = queryOf(request);
  if (q === KAKAO_OWNED_KEYWORD || q === ONE_LINER_KEYWORD) return json({ books: [], partial: false });
  if (q === KAKAO_ONLY_KEYWORD) return json({ books: [findCatalog("9788901000001")], partial: false });
  const owned = new Set(db.library.map((b) => b.id));
  return json({ books: catalog.filter((b) => !owned.has(b.id) && b.coverUrl), partial: false });
});
export const searchExtNone = http.get("/api/search/external", () => json({ books: [], partial: false }));
export const searchExtPending = http.get("/api/search/external", async () => {
  await delay("infinite");
  return json({});
});
/** 외부 조회만 실패 — 서재 결과는 그대로 (search.results-partial-error) */
export const searchExtError = http.get("/api/search/external", fail);

// ── 등록 ──────────────────────────────────────────────
export const registerSession = http.get("/api/register/session", () => json({ ...db.register, queue: db.queue }));

const normalizeIsbn = (s: string) => s.replace(/[-\s]/g, "");
export const isbnOk = http.get("/api/isbn/:isbn", async ({ params }) => {
  await delay(120);
  const id = normalizeIsbn(String(params.isbn));
  const found = db.library.find((b) => b.id === id) ?? findCatalog(id);
  if (!found) return new HttpResponse(null, { status: 404 });
  return json({ book: found, alreadyRegistered: db.library.some((b) => b.id === id) });
});
export const isbnPending = http.get("/api/isbn/:isbn", async () => {
  await delay("infinite");
  return json({});
});
export const isbnError = http.get("/api/isbn/:isbn", fail);

const queueAdd = http.post("/api/register/queue", async ({ request }) => {
  const book = (await request.json()) as Book;
  // `?at=` 이 있으면 「목록에서 빼기」 되돌리기 — 원래 차례로 (Q-25 · 실제는 원래 added_at)
  const at = new URL(request.url).searchParams.get("at");
  if (!db.queue.some((b) => b.id === book.id)) db.queue = at === null ? [...db.queue, book] : [...db.queue.slice(0, Number(at)), book, ...db.queue.slice(Number(at))];
  return noContent();
});
const queueRemove = http.delete("/api/register/queue/:id", ({ params }) => {
  db.queue = db.queue.filter((b) => b.id !== String(params.id));
  return noContent();
});
const bulkRegister = http.post("/api/register/bulk", async ({ request }) => {
  const { ids, ownership, status } = (await request.json()) as { ids: string[]; ownership: Ownership; status: Book["status"] };
  const first = !db.hadHistory;
  const addedIds: string[] = [];
  for (const id of ids) {
    // 이미 서재에 있는 책은 건너뛴다 — 기존 상태 · 평가 · 등록일을 그대로 둔다 (PQ-09)
    if (db.library.some((x) => x.id === id)) continue;
    const b = db.queue.find((x) => x.id === id) ?? findCatalog(id);
    if (!b) continue;
    const next = register(b, ownership);
    db.library = db.library.map((x) => (x.id === id ? { ...next, status: status ?? next.status } : x));
    addedIds.push(id);
  }
  db.queue = db.queue.filter((b) => !ids.includes(b.id));
  const batchId = addedIds.length ? `bulk-${db.bulks.length + 1}` : null;
  if (batchId) db.bulks.push({ id: batchId, addedIds, firstBefore: first, undone: false });
  return json({ count: addedIds.length, skipped: ids.length - addedIds.length, first, batchId, addedIds });
});
/** 일괄 등록 실패 — 선택 · 상태는 그대로 남는다 (register.bulk-error) */
export const bulkRegisterError = http.post("/api/register/bulk", fail);
const bulkUndo = http.post("/api/register/bulk/undo", async ({ request }) => {
  // 이번에 새로 넣은 그 묶음 하나만, 한 번만 — 없거나 이미 되돌린 묶음이면 아무것도 하지 않는다 (PQ-13)
  const { batchId } = (await request.json()) as { batchId: string };
  const batch = db.bulks.find((b) => b.id === batchId);
  if (!batch || batch.undone) return noContent();
  batch.undone = true;
  // 스캔한 차례 그대로 대기로 돌아온다 (ft-19)
  const ids = batch.addedIds;
  db.library = db.library.filter((b) => !ids.includes(b.id));
  db.queue = [...db.queue, ...ids.map((id) => findCatalog(id)!).filter((b) => b && !db.queue.some((q) => q.id === b.id))];
  // 첫 등록이었고 되돌린 결과 서재가 0권이면 「첫 책 스캔」 안내로 돌아간다 (PQ-19)
  if (batch.firstBefore && db.library.length === 0) db.hadHistory = false;
  return noContent();
});

// ── 히스토리 ──────────────────────────────────────────
export const historyOk = http.get("/api/history", () => {
  if (!db.session) return unauthorized();
  const years = new Map<number, HistoryYear>();
  const dated = db.library.map(withMemo).filter((x) => x.registeredAt).sort((a, b) => (b.registeredAt! > a.registeredAt! ? 1 : -1));
  for (const b of dated) {
    const year = Number(b.registeredAt!.slice(0, 4));
    const y = years.get(year) ?? { year, count: 0, price: 0, dates: [] };
    y.count += 1;
    y.price += shelfPriceOf([b]);
    const d = y.dates.find((x) => x.date === b.registeredAt);
    if (d) d.books.push(b);
    else y.dates.push({ date: b.registeredAt!, books: [b] });
    years.set(year, y);
  }
  const list = [...years.values()].sort((a, b) => b.year - a.year);
  return json({
    total: db.library.length,
    price: shelfPriceOf(db.library),
    years: list,
    selectedDate: db.historySelected,
    view: db.historyView,
    scroll: db.historyScroll,
  });
});
export const historyPending = http.get("/api/history", async () => {
  await delay("infinite");
  return json({});
});
export const historyError = http.get("/api/history", fail);

// ── 로그인 · 계정 ─────────────────────────────────────
export const authSession = http.get("/api/auth/session", () => json(db.auth));
export const authPending = http.get("/api/auth/session", async () => {
  await delay("infinite");
  return json({});
});
export const authError = http.get("/api/auth/session", fail);

let loginSeq = 0;
let cancelledSeq = 0;
const authLogin = http.post("/api/auth/login", async ({ request }) => {
  const { provider } = (await request.json()) as { provider: "kakao" };
  const seq = ++loginSeq;
  await delay(300);
  // 인증 중에 화면을 떠났다(소개로 뒤로가기) — 취소된 인증은 계정을 바꾸지 않는다
  if (cancelledSeq >= seq) return new HttpResponse(null, { status: 499 });
  db.auth = { status: "pending-terms", provider };
  return json(db.auth);
});
const authLoginCancel = http.post("/api/auth/login/cancel", () => {
  cancelledSeq = loginSeq;
  return noContent();
});
// 가입 = 새 계정 — 서재 · 대기 · 히스토리가 비어 시작한다 (ft-03 · flows F7 4단계)
const authSignup = http.post("/api/auth/signup", async () => {
  await delay(200);
  const provider = db.auth.provider;
  Object.assign(db, emptyAccount());
  if (provider) db.me = { ...db.me, provider };
  db.auth = { status: "signed-out", provider: null };
  db.session = true;
  return noContent();
});
const authLogout = http.post("/api/auth/logout", () => {
  db.session = false;
  return noContent();
});

export const meOk = http.get("/api/me", () => (db.session ? json(db.me) : unauthorized()));
export const mePending = http.get("/api/me", async () => {
  await delay("infinite");
  return json({});
});
export const meError = http.get("/api/me", fail);
// 탈퇴 = 서재 · 대기 · 히스토리 · 검색 기록이 실제로 지워진다 (탈퇴 확인이 약속한 대로 · ft-03)
const meDelete = http.delete("/api/me", () => {
  Object.assign(db, emptyAccount());
  db.session = false;
  return noContent();
});

// 탈퇴 요청 실패 — 서버 오류 응답 (rv-98 · 오류 토스트)
export const meDeleteError = http.delete("/api/me", fail);

export const feedbackDraft = http.get("/api/feedback/draft", () => json(db.feedback));
// 보냈다는 사실은 저장하지 않는다 — 완료 화면은 그 작성 흐름 안에서만 보이고, 다시 열면 빈 입력칸이다 (ft-02)
const feedbackSend = http.post("/api/feedback", async () => {
  await delay(300);
  db.feedback = { text: "", sent: false };
  return noContent();
});
export const documentsOk = http.get("/api/documents", () => json({ effective: today() }));

/** 모든 화면이 공통으로 쓰는 기본 응답 (상태별 응답은 scenarios.ts) */
export const handlers: RequestHandler[] = [
  quoteUsageOk,
  quoteOcrDefault,
  libraryOk,
  shelfOk,
  viewPut,
  bookPatch,
  bookReturn,
  bookDelete,
  bookRegister,
  bookRestore,
  memosOk,
  memoFeedOk,
  memoSearchOk,
  memoMonthsOk,
  memoSearchContextNone,
  memoCreate,
  memoUpdate,
  memoDelete,
  memoRestore,
  memoContext,
  memoEvent,
  onboardingEvent,
  appEvent,
  memoHintDefault,
  memoHintSeenPost,
  yes24FillNone,
  searchIdle,
  searchLastPut,
  searchLibStrict,
  searchExtStrict,
  registerSession,
  isbnOk,
  queueAdd,
  queueRemove,
  bulkRegister,
  bulkUndo,
  historyOk,
  authSession,
  authLogin,
  authLoginCancel,
  authSignup,
  authLogout,
  meOk,
  meDelete,
  feedbackDraft,
  feedbackSend,
  documentsOk,
];
