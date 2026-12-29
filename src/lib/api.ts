import { ApiError } from "./apiError";
import { authReal, UnauthorizedError } from "./authReal";
import { dataReal, setUnauthorizedHandler } from "./dataReal";
import { useSupabase } from "./dataSource";
import { navigate } from "./router";
import { recentSearches } from "./searchRecent";
import type { FirstStepEvent } from "./firstStep";
import { hintStore, HINT_AFTER_MS } from "./memoHint";
import type { AuthSession, Book, BulkResult, Memo, MemoContext, MemoEventKind, MemoFeedPage, MemoSearchContext, MemoSearchPage, MonthRow, ExternalSearchResponse, FilterId, QuoteOcrResponse, QuoteUsage, HistoryResponse, LibraryResponse, Me, Ownership, RegisterSession, ShelfCounts, TabId } from "./types";

/** 세션이 없으면(로그아웃 · 탈퇴 뒤) 로그인으로 돌려보낸다 — 보호된 화면이 남지 않게 (ft-07) */
function unauthorized() {
  // 세션 만료 — 이 기기의 최근 검색어도 지운다 (screens.json history.purpose (11) ⓔ)
  recentSearches.clearAccount();
  navigate("/login", { replace: true });
}

export { ApiError };

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...init });
  if (res.status === 401) unauthorized();
  if (!res.ok) throw new ApiError(res.status);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
setUnauthorizedHandler(unauthorized);
const body = (data: unknown): RequestInit => ({ body: JSON.stringify(data) });

/** 모의 카카오 인증 — 인증 중에 화면을 떠나면(signal 취소) 서버에도 취소를 알려 계정 상태가 바뀌지 않게 한다. 실제 모드는 카카오 화면으로 이동하므로 이 경로를 쓰지 않는다 */
function mockLogin(provider: "kakao", signal?: AbortSignal) {
  const cancel = () => void fetch("/api/auth/login/cancel", { method: "POST" }).catch(() => {});
  signal?.addEventListener("abort", cancel, { once: true });
  return call<AuthSession>("/api/auth/login", { method: "POST", ...body({ provider }), signal }).finally(() => signal?.removeEventListener("abort", cancel));
}

export const api = {
  library: () => (useSupabase ? dataReal.library() : call<LibraryResponse>("/api/books")),
  /** 마이 요약 권수 — books 와 같은 집계(shelfCountsOf) · 프로필(me)과 따로 불러온다 */
  shelfCounts: () => (useSupabase ? dataReal.shelfCounts() : call<ShelfCounts>("/api/books/counts")),
  saveView: (view: { tab: TabId; filter: FilterId | null }) => (useSupabase ? dataReal.saveView(view) : call<void>("/api/books/view", { method: "PUT", ...body(view) })),
  /** 고른 보기(목록 · 격자)를 기억한다 — 실제 모드는 profiles.last_view, 모의 모드는 이 기기에만 */
  saveMode: (mode: "list" | "grid") => (useSupabase ? dataReal.saveMode(mode) : Promise.resolve()),
  patchBook: (id: string, patch: Partial<Book>) => (useSupabase ? dataReal.patchBook(id,patch) : call<{ book: Book | null }>(`/api/books/${id}`, { method: "PATCH", ...body(patch) })),
  /** 반납 질문의 결과 — read: 읽었어요(내 책 · 없지만 읽음) · 아니면 서재에서 지움 */
  returnBook: (id: string, read: boolean, format: Book["format"]) => (useSupabase ? dataReal.returnBook(id,read,format) : call<{ book: Book | null }>(`/api/books/${id}/return`, { method: "POST", ...body({ read, format }) })),
  deleteBook: (id: string) => (useSupabase ? dataReal.deleteBook(id) : call<void>(`/api/books/${id}`, { method: "DELETE" })),
  registerBook: (id: string, ownership: Ownership) => (useSupabase ? dataReal.registerBook(id,ownership) : call<{ book: Book; first: boolean; already?: boolean }>("/api/books", { method: "POST", ...body({ id, ownership }) })),
  /** 서재에 있는 책의 예스24 상품 링크 채우기 — 책 관리 창을 열 때 한 권만. 못 찾으면 null (조용히 그대로 · 약관 6조 3항: 일괄 채움 없음) */
  fillYes24: (id: string): Promise<{ yes24Link: string } | null> =>
    (useSupabase ? dataReal.fillYes24(id) : call<{ yes24Link: string }>(`/api/books/${id}/fill-yes24`, { method: "POST" })).catch(() => null),
  restoreBook: (book: Book) => (useSupabase ? dataReal.restoreBook(book) : call<{ book: Book }>("/api/books/restore", { method: "POST", ...body(book) })),

  saveSearch: (query: string) => (useSupabase ? dataReal.saveSearch(query) : call<void>("/api/search/last", { method: "PUT", ...body({ query }) })),
  lastSearch: () => (useSupabase ? dataReal.lastSearch() : call<{ query: string }>("/api/search/last")),
  /** 서재 직접 검색 — 내 서재의 제목 · 저자 · ISBN. 외부 조회를 기다리지 않는다 */
  searchLibrary: (q: string) => (useSupabase ? dataReal.searchLibrary(q) : call<{ books: Book[] }>(`/api/search/library?q=${encodeURIComponent(q)}`).then((r) => r.books)),
  /** 외부(카카오 · 예스24) 검색 — 서버가 ISBN13 으로 합친 결과. 실패하면 ApiError · 한 곳만 실패했으면 partial */
  searchExternal: (q: string) => (useSupabase ? dataReal.searchExternal(q) : call<ExternalSearchResponse>(`/api/search/external?q=${encodeURIComponent(q)}`)),

  registerSession: () => (useSupabase ? dataReal.registerSession() : call<RegisterSession>("/api/register/session")),
  lookupIsbn: (isbn: string) => (useSupabase ? dataReal.lookupIsbn(isbn) : call<{ book: Book; alreadyRegistered: boolean }>(`/api/isbn/${encodeURIComponent(isbn)}`)),
  /** `at` 을 주면 「목록에서 빼기」 되돌리기 — 원래 차례(모의는 그 자리 번호 · 실제는 원래 added_at)로 돌려놓는다 (Q-25) */
  queueAdd: (book: Book, at?: number) => (useSupabase ? dataReal.queueAdd(book, at !== undefined) : call<void>(at === undefined ? "/api/register/queue" : `/api/register/queue?at=${at}`, { method: "POST", ...body(book) })),
  queueRemove: (id: string) => (useSupabase ? dataReal.queueRemove(id) : call<void>(`/api/register/queue/${id}`, { method: "DELETE" })),
  /** 일괄 등록 — 이미 서재에 있는 책은 건너뛰고 기존 기록은 그대로 둔다. 결과에 새로 넣은 권수 · 건너뛴 권수 · 되돌릴 묶음 번호가 온다 (PQ-09) */
  bulkRegister: (ids: string[], ownership: Ownership, status: Book["status"]) =>
    useSupabase ? dataReal.bulkRegister(ids, ownership, status) : call<BulkResult>("/api/register/bulk", { method: "POST", ...body({ ids, ownership, status }) }),
  /** 그 묶음 하나만, 한 번만 되돌린다 — 이미 되돌린 묶음이면 서버가 아무것도 하지 않는다 (PQ-13) */
  bulkUndo: (batchId: string) => (useSupabase ? dataReal.bulkUndo(batchId) : call<void>("/api/register/bulk/undo", { method: "POST", ...body({ batchId }) })),

  // ── 메모 (design-rules 1-15) — 저장은 바꾼 메모 · 바뀐 칸만 보낸다(CR-03) ──
  memos: (bookId: string) => (useSupabase ? dataReal.memos(bookId) : call<{ memos: Memo[] }>(`/api/books/${bookId}/memos`).then((r) => r.memos)),
  createMemo: (bookId: string, text: string, chapter: string | null, page: number | null, extra?: { kind?: "memo" | "quote"; thought?: string | null }) =>
    (useSupabase ? dataReal.createMemo(bookId, text, chapter, page, extra) : call<{ memo: Memo }>(`/api/books/${bookId}/memos`, { method: "POST", ...body({ body: text, chapter, page, ...extra }) }).then((r) => r.memo)).then((m) => {
      // 안내를 본 계정의 첫 메모 저장(본 뒤 7일 안) — 안내 → 첫 메모 전환 측정(내용 없음)
      void api.memoFirstAfterHint();
      return m;
    }),
  /** 메모 첫 안내 — 이 계정이 안내를 봤는가 · 지금 볼 수 있는 메모 수(0 이어야 자격). 실제 모드는 이 기기 기록 + 서버 개수 (design-rules 0-11b) */
  memoHint: (): Promise<{ seen: boolean; total: number }> => (useSupabase ? dataReal.memoTotal().then((total) => ({ seen: hintStore.seen(), total })) : call<{ seen: boolean; total: number }>("/api/memo-hint")),
  /** 안내가 화면에 보였을 때 한 번 — 본 것으로 기록 */
  memoHintSeen: () => (useSupabase ? Promise.resolve(hintStore.markSeen()) : call<void>("/api/memo-hint/seen", { method: "POST" })).catch(() => undefined),
  /** 첫 메모 저장 — 안내를 본 계정이면 한 번만 측정 */
  memoFirstAfterHint: async () => {
    if (!useSupabase) return void api.memoEvent("memo_first_after_hint");
    const at = hintStore.seenAt();
    if (!at || hintStore.afterSent() || Date.now() - at > HINT_AFTER_MS) return;
    hintStore.markAfterSent();
    void api.memoEvent("memo_first_after_hint");
  },
  /** 바뀐 칸만 보낸다. 원래 메모가 없으면(다른 기기에서 지워짐) ApiError 404 */
  updateMemo: (id: string, patch: { body?: string; chapter?: string | null; page?: number | null; thought?: string | null }) =>
    useSupabase ? dataReal.updateMemo(id, patch) : call<{ memo: Memo }>(`/api/memos/${id}`, { method: "PATCH", ...body(patch) }).then((r) => r.memo),
  deleteMemo: (id: string) => (useSupabase ? dataReal.deleteMemo(id) : call<void>(`/api/memos/${id}`, { method: "DELETE" })),
  restoreMemo: (memo: Memo) => (useSupabase ? dataReal.restoreMemo(memo) : call<{ memo: Memo }>("/api/memos/restore", { method: "POST", ...body(memo) }).then((r) => r.memo)),
  /** 메모 모아 보기 — 내 메모 전체를 최근 쓴 순으로 한 묶음씩(cursor 로 이어 받는다 · 숨김 · 보류 제외 · 지난 메모 포함 · design-rules 1-16) */
  memoFeed: (cursor: string | null) => (useSupabase ? dataReal.memoFeed(cursor) : call<MemoFeedPage>(`/api/memos/feed${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`)),
  /** 메모 찾기 — 내 메모에서 본문 · 책 제목 · 챕터로 찾는다(낱말 모두 · 대소문자 무시). 한 쪽씩 · cursor 로 이어 받는다 · 실제 모드는 서버가 그 계정 것만 찾는다 (design-rules 0-10) */
  memoSearch: (q: string, cursor: string | null, signal?: AbortSignal) =>
    useSupabase ? dataReal.memoSearch(q, cursor) : call<MemoSearchPage>(`/api/memos/search?q=${encodeURIComponent(q)}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`, { signal }),
  /** 메모가 있는 달 목록(최근 달부터 · 개수) — q 가 있으면 그 검색 결과가 있는 달만 */
  memoMonths: (q?: string, kind?: "quote" | "memo") => (useSupabase ? dataReal.memoMonths(q, kind) : call<{ months: MonthRow[] }>(`/api/memos/months${q || kind ? `?${[q ? `q=${encodeURIComponent(q)}` : "", kind ? `kind=${kind}` : ""].filter(Boolean).join("&")}` : ""}`).then((r) => r.months)),
  /** 모의 전용 — 주소 ?state= 로 연 메모 찾기의 시작 모습. 실제 모드는 늘 빈 값 */
  memoSearchContext: (): Promise<MemoSearchContext> => (useSupabase ? Promise.resolve({}) : call<MemoSearchContext>("/api/memo-search-context").catch(() => ({}))),
  /** 주소 ?state= 로 연 메모 화면의 시작 책 · 입력 (모의) */
  memoContext: () => call<MemoContext>("/api/memo-context"),
  /** 측정 — 문장 준비 중 누름 · 메모 입력 화면 열기 (글 내용 없음 · 실패해도 화면은 모른다) */
  memoEvent: (kind: MemoEventKind) => (useSupabase ? dataReal.memoEvent(kind) : call<void>("/api/memo-events", { method: "POST", ...body({ kind }) })).catch(() => undefined),

  // ── 문장 수집 (design-rules 0-14) — 사진은 저장하지 않는다 · 실제 모드는 서버 함수(quote-ocr)가 글자 읽기 · 월 사용량을 맡는다 ──
  /** 이번 달 사진 인식 몫 · 처음 사진 보내기 여부 — 입력을 열 때 한 번 받아 둔다 */
  quoteUsage: () => (useSupabase ? dataReal.quoteUsage() : call<QuoteUsage>("/api/quote/usage")),
  /** 사진 한 장의 글자 읽기 — 다시 시도도 한 장으로 센다. 한도를 다 쓰면 ApiError 429 */
  quoteOcr: (photo: Blob | null, signal?: AbortSignal) => (useSupabase && photo ? dataReal.quoteOcr(photo, signal) : call<QuoteOcrResponse>("/api/quote/ocr", { method: "POST", signal })),

  /** 측정 — 설문 입구 누름(종류 survey_entry_tap · 누른 화면). 기다리지 않고 보내며 실패해도 사용자에게 알리지 않는다 (design-rules 0-12a) */
  surveyEntryTap: (screen: "my" | "feedback") => (useSupabase ? dataReal.appEvent("survey_entry_tap", screen) : call<void>("/api/app-events", { method: "POST", ...body({ kind: "survey_entry_tap", screen }) })).catch(() => undefined),

  /** 등록 이력이 있는가(계정 기준 · 지운 뒤에도 남는 이력) — 첫 등록 단계 측정 · 검색 처음 안내가 「이력 없음」을 가르는 하나의 기준 (design-rules 0-17a) */
  hadHistory: () => (useSupabase ? dataReal.hadHistory() : call<LibraryResponse>("/api/books").then((r) => r.hadHistory)),
  /** 측정 — 첫 등록 단계(screens.json measurePoints). 종류 · 화면 · 기기 종류 · 짧은 구분값만 — 검색어 · ISBN · 책 정보 · 영상은 보내지 않는다. 호출 쪽(lib/firstStep.ts)이 실패를 삼킨다 */
  firstStepEvent: (ev: FirstStepEvent) => (useSupabase ? dataReal.firstStepEvent(ev) : call<void>("/api/app-events", { method: "POST", ...body(ev) })),

  /** 측정 — 온보딩 장 도착(slide 1~4 · total 4). 로그인 전이라 실제 모드는 서버에 보내지 않는다(기기 안에서만 · 모의는 응답만 받는다) */
  onboardingEvent: (slide: number, total: number) => (useSupabase ? Promise.resolve() : call<void>("/api/onboarding-events", { method: "POST", ...body({ slide, total }) })).catch(() => undefined),

  history: () => (useSupabase ? dataReal.history() : call<HistoryResponse>("/api/history")),

  // 로그인 · 계정 — 실제 모드(VITE_DATA_SOURCE=supabase)는 Supabase, 그 밖은 msw 모의 응답
  authSession: () => (useSupabase ? authReal.session() : call<AuthSession>("/api/auth/session")),
  login: (provider: "kakao", signal?: AbortSignal) => (useSupabase ? authReal.login() : mockLogin(provider, signal)),
  signup: () => (useSupabase ? authReal.signup() : call<void>("/api/auth/signup", { method: "POST" })),
  me: () =>
    useSupabase
      ? authReal.me().catch((e: unknown) => {
          if (e instanceof UnauthorizedError) unauthorized();
          throw e;
        })
      : call<Me>("/api/me"),
  logout: () => (useSupabase ? authReal.logout() : call<void>("/api/auth/logout", { method: "POST" })),
  // 회원탈퇴 — 실제 모드는 서버 함수(delete-account)가 카카오 연결 끊기 + 계정 · 기록 삭제를 하고, 성공하면 로그아웃
  withdraw: () => (useSupabase ? authReal.withdraw() : call<void>("/api/me", { method: "DELETE" })),
  // 의견 남기기 — 실제 모드는 feedback 테이블 insert · 초안은 이 브라우저 저장소(보낸 뒤 비움)
  feedbackDraft: () => (useSupabase ? dataReal.feedbackDraft() : call<{ text: string; sent: boolean }>("/api/feedback/draft")),
  saveFeedbackDraft: (text: string) => (useSupabase ? dataReal.saveFeedbackDraft(text) : Promise.resolve()),
  feedback: (text: string) => (useSupabase ? dataReal.feedback(text) : call<void>("/api/feedback", { method: "POST", ...body({ text }) })),
};
