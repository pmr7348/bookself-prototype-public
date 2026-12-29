import type { RequestHandler } from "msw";
import { initialLibrary, resetDb, seedDrafts, withoutIds, findCatalog, QUEUE_IDS, initialMemos, feedMemos, manyYears, searchExtras, LONG_BODY, memoAgo, MEMO_BOOK, FALLBACK_COLORS, feedQuotes, LONG_QUOTE, withQuotes } from "./data/db";
import { EXISTING, EXISTING_LONG, HELD, faintOnlyLines, faintPageLines, groupsBothLines, headerOnlyLines, headerPageLines, longLines, quoteOcr, quoteOcrDefault, quoteOcrEmpty, quoteOcrError, quoteOcrPending, quoteUsageOk } from "./quoteMocks";
import { draftStore } from "../lib/memoDraft";
import { QUICK_BOOK } from "../lib/quote";
import type { Memo } from "../lib/types";
import type { Book } from "../lib/types";
import { inTab } from "../lib/labels";
import {
  authError, authPending, authSession,
  bulkRegisterError,
  documentsOk, feedbackDraft,
  historyError, historyOk, historyPending,
  isbnError, isbnOk, isbnPending,
  lastQuery, libraryError, libraryOk, libraryPending,
  meDeleteError, meError, meOk, mePending,
  memoContext, memoCreateError, memoHintStart, memoHintUnseen, memoFeedError, memoFeedExpanded, memoFeedFarError, memoFeedFarPending, memoFeedJumped, memoFeedKind, memoFeedMoreError, memoFeedMoreLoading, memoFeedOk, memoFeedPending, memoFeedScrolled, memoMonthsError, memoMonthsPending, memoSearchContext, memoSearchError, memoSearchOk, memoSearchPending, memosError, memosOk, memosPending,
  registerSession,
  searchExtError, searchExtNone, searchExtPending, searchExtStore, searchExtStrict,
  searchIdle, searchLibError, searchLibNone, searchLibPending, searchLibStore, searchLibStrict,
  shelfError, shelfOk,
  yes24FillFound,
} from "./handlers";

// screen id → state id → 그 상태를 만드는 msw 핸들러
// 모든 화면×필수 상태는 /{screen-id}?state={state-id} 로 열린다 (check-coverage · capture 가 이 주소로 들어온다)
/** 챕터 칩 모의 데이터 — 앞에서부터 최근 고친 순으로 한 메모씩(같은 글이 없게) */
const chapterSet = (chapters: string[]): Memo[] => chapters.map((chapter, i) => ({ id: `m-031-c${i + 1}`, bookId: MEMO_BOOK.memos, body: `${chapter} 읽다가 남긴 메모`, chapter, page: null, writtenAt: memoAgo(i + 1, 10) }));

/** 최근 검색어 5개 — 가장 긴 것은 한 줄을 넘는 길이(말줄임 확인 · design-rules 0-10c) */
const RECENT_SEED = ["문장", "밑줄 친 문장", "서점", "바다", "느리게 읽는 사람들의 첫 번째 장에서 이야기한 마흔 가지 방법 가운데 아침에 일찍 일어나기"];

export const scenarios = {
  // 장 내용은 기기 안에서만 정해진다(?state= 가 시작 장) — 불러올 데이터는 없고, 나간 뒤 로그인 화면이 묻는 계정 확인 응답만 건다
  onboarding: {
    default: [authSession],
    "slide-2": [authSession],
    "slide-3": [authSession],
    "slide-4": [authSession],
    "replay-slide-4": [authSession],
  },
  login: {
    default: [authSession],
    terms: [authSession],
    loading: [authPending],
    error: [authError],
  },
  books: {
    default: [libraryOk],
    // 메모 첫 안내 — 안내를 안 본 모의 계정(메모 0개) · 읽기 전 내 책을 읽는 중으로 바꾸면 「메모 쓰기」 줄 아래에 뜬다 (design-rules 0-11b)
    "memo-first-hint": [libraryOk, memoHintUnseen],
    loading: [libraryPending],
    "first-scan": [libraryOk],
    empty: [libraryOk],
    error: [libraryError],
    "tab-empty": [libraryOk],
    // 지금 읽는 중 목록(내 책 · 읽는 중 먼저 → 빌린 책 · 대여중) · 0권 안내
    "reading-now": [libraryOk],
    "reading-now-empty": [libraryOk],
    // 빠른 담기에 쓰던 글이 있는 「지금 읽는 중」 — 입구 곁에 「쓰던 글 이어 쓰기」 (seeds: books.reading-now-held)
    "reading-now-held": [libraryOk],
    "filter-empty": [libraryOk],
    scrolled: [libraryOk],
    // 스크롤 내비게이션 — 아래로 훑어 하단 바가 숨은 자리 · 위로 올려 다시 나온 자리 · 빌린 책 · 사고 싶은 책 탭의 숨은 자리 (design-rules 0-13 · 목록은 시나리오 전용 책을 더해 한 화면을 넉넉히 넘는다)
    "nav-hidden": [libraryOk],
    "nav-back": [libraryOk],
    "nav-hidden-borrowed": [libraryOk],
    "nav-hidden-wish": [libraryOk],
    "wish-tab": [libraryOk],
    grid: [libraryOk],
    "wish-tab-grid": [libraryOk],
    // 내 책 탭 · 「기록 있음」 칩 — 한 줄 평 · 메모가 지금 쓸 수 있는 책만 (design-rules 1-16 I)
    "filter-record": [libraryOk],
    // 상태 칩 「읽는 중」 + 「기록」 토글이 함께 걸림(AND) · 토글 켜진 채 스크롤로 개수 줄이 가려짐(칩 줄 끝 「기록 ✕」)
    "filter-record-with-status": [libraryOk],
    "filter-record-scrolled": [libraryOk],
    "filter-record-empty": [libraryOk],
  },
  search: {
    default: [searchIdle, searchLibStrict, searchExtStrict],
    // 등록 이력이 없는 동안의 시작 안내 한 줄(search-hint-first) — 데이터는 default 와 같고 이력만 없다(seeds)
    "default-first": [searchIdle, searchLibStrict, searchExtStrict],
    loading: [lastQuery("고전"), searchLibPending, searchExtPending],
    results: [lastQuery("고전"), searchLibStore, searchExtStore],
    "results-not-owned": [lastQuery("고전"), searchLibStore, searchExtStore],
    "results-first-register": [lastQuery("첫등록"), searchLibStore, searchExtStore],
    // 검색어 「한줄평」 — 「서재에 있는 책」 카드 한 줄 평 줄(한 줄 · 두 줄 · 없음 · 지난 한 줄 평은 안 보임 · design-rules 1-13 D)
    "results-one-liner": [lastQuery("한줄평"), searchLibStore, searchExtStore],
    empty: [lastQuery("없는책"), searchLibNone, searchExtNone],
    // 서재 결과 3권 + 외부(카카오 · 예스24) 조회만 실패 — 서재 탭이 열리고 안내 줄 + 「서재에 없는 책」 권수 「–」
    "results-partial-error": [lastQuery("고전"), searchLibStore, searchExtError],
    // 서재 조회까지 실패 — 화면 전체 오류
    error: [lastQuery("고전"), searchLibError, searchExtError],
  },
  register: {
    default: [registerSession, isbnOk],
    "permission-denied": [registerSession, isbnOk],
    loading: [registerSession, isbnPending],
    queue: [registerSession, isbnOk],
    "first-success": [registerSession, isbnOk],
    "bulk-select": [registerSession, isbnOk],
    "bulk-done": [registerSession, isbnOk],
    // 일괄 등록에 이미 서재에 있는 책이 섞임 — 새로 넣은 책 + 건너뜀 안내
    "bulk-done-partial": [registerSession, isbnOk],
    // 일괄 등록 요청이 실패 — 선택 · 상태는 그대로, 안내 + 다시 시도(다시 눌러도 계속 실패)
    "bulk-error": [registerSession, isbnOk, bulkRegisterError],
    "not-found": [registerSession, isbnOk],
    "already-registered": [registerSession, isbnOk],
    error: [registerSession, isbnError],
  },
  history: {
    default: [historyOk],
    "date-selected": [historyOk],
    // 아래로 내려온 모습 — 접힌 이전 해 연도 줄(expand-year)이 고정 상단 바 아래에 온전히 보이고 모바일 하단 바는 숨어 있다 (design-rules 0-13g)
    scrolled: [historyOk],
    loading: [historyPending],
    empty: [historyOk],
    error: [historyError],
    // 「메모」 보기 — 시작 보기는 history 응답이 정하고(seed), 카드는 모아 보기 응답이 준다 (design-rules 1-16)
    memos: [historyOk, memoFeedOk],
    "memos-one": [historyOk, memoFeedOk],
    "memos-long": [historyOk, memoFeedOk],
    "memos-empty": [historyOk, memoFeedOk],
    // 두 번째 월 구간 안으로 스크롤한 모습 · 5개 이상 묶음을 펼친 모습 — 시작 모습은 응답(start)이 정한다
    "memos-scrolled": [historyOk, memoFeedScrolled],
    "memos-group-expanded": [historyOk, memoFeedExpanded],
    "memos-loading": [historyOk, memoFeedPending],
    "memos-error": [historyOk, memoFeedError],
    "memos-loading-more": [historyOk, memoFeedMoreLoading],
    "memos-more-error": [historyOk, memoFeedMoreError],
    // 달 바로 가기 — 먼 달 이동을 마친 모습 · 달 목록 불러오는 중 · 실패 · 먼 달로 가는 중 · 이동 실패 (시트를 연 뒤 모습은 겹침 캡처가 증거 · screens.json (13))
    "memos-month-jumped": [historyOk, memoFeedJumped],
    // 오래 · 많이 쓴 경우 — 4년치 약 1,500개 · 첫 쪽은 최근 달 일부 · 먼 달은 그 달부터 받는다
    "memos-many-years": [historyOk, memoFeedOk],
    "memos-month-loading": [historyOk, memoFeedOk, memoMonthsPending],
    "memos-month-error": [historyOk, memoFeedOk, memoMonthsError],
    "memos-month-jump-loading": [historyOk, memoFeedFarPending],
    "memos-month-jump-error": [historyOk, memoFeedFarError],
    // 메모 찾기 — 검색이 열린 채 시작한다 · 검색어는 ?q= 로 덮어쓸 수 있다 · 막(keyboard)은 키보드가 올라온 모습에만 (design-rules 0-10b)
    "memo-search-recent": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, recent: RECENT_SEED }), memoSearchOk],
    "memo-search-recent-none": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, recent: [] }), memoSearchOk],
    "memo-search-loading": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, query: "문장" }), memoSearchPending],
    "memo-search-typing": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, query: "문장" }), memoSearchOk],
    "memo-search-results": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "문장" }), memoSearchOk],
    "memo-search-results-long": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "문장 노트" }), memoSearchOk],
    "memo-search-results-past": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "서점" }), memoSearchOk],
    "memo-search-empty": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, query: "없는낱말" }), memoSearchOk],
    "memo-search-error": [historyOk, memoFeedOk, memoSearchContext({ open: true, keyboard: true, query: "문장" }), memoSearchError],
    "memo-search-loading-more": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "문장" }), memoSearchOk],
    "memo-search-more-error": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "문장" }), memoSearchOk],
    // 문장이 섞인 「문장 · 메모」 보기 — 칩 · 문장 줄 · 칩별 빈 상태 · 찾기 결과 (design-rules 0-14e)
    "memos-with-quotes": [historyOk, memoFeedOk],
    "memos-filter-quote": [historyOk, memoFeedKind("quote")],
    "memos-filter-memo": [historyOk, memoFeedKind("memo")],
    "memos-filter-quote-empty": [historyOk, memoFeedKind("quote")],
    "memos-filter-memo-empty": [historyOk, memoFeedKind("memo")],
    "memo-search-results-quote": [historyOk, memoFeedOk, memoSearchContext({ open: true, query: "문장" }), memoSearchOk],
  },
  my: {
    default: [meOk, shelfOk],
    loading: [mePending, shelfOk],
    error: [meError, shelfOk],
    // 서재 0권 — 숫자 0 그대로 + 보조 링크 (seeds: my.shelf-empty)
    "shelf-empty": [meOk, shelfOk],
    // 권수 요청만 실패 — 요약 영역만 오류, 프로필 · 메뉴는 그대로
    "summary-error": [meOk, shelfError],
  },
  // 메모 — 어느 책 · 어떤 입력으로 시작하는지는 memo-context 응답이 정한다 (seeds: memo-list.* · memo-edit.*)
  "memo-list": {
    default: [memoContext, memosOk],
    loading: [memoContext, memosPending],
    empty: [memoContext, memosOk],
    "empty-draft": [memoContext, memosOk],
    error: [memoContext, memosError],
    one: [memoContext, memosOk],
    "sort-position": [memoContext, memosOk],
    "long-memo": [memoContext, memosOk],
    "past-memos": [memoContext, memosOk],
    "draft-line": [memoContext, memosOk],
    // 문장이 섞인 기록 목록 — 칩 · 문장 카드 · 칩별 빈 상태 · 지난 기록 (design-rules 0-14e)
    "with-quotes": [memoContext, memosOk],
    "filter-quote": [memoContext, memosOk],
    "filter-memo": [memoContext, memosOk],
    "filter-quote-empty": [memoContext, memosOk],
    "filter-memo-empty": [memoContext, memosOk],
    "long-quote": [memoContext, memosOk],
    "past-records": [memoContext, memosOk],
  },
  "memo-edit": {
    default: [memoContext, memosOk],
    typing: [memoContext, memosOk],
    "chapter-prefilled": [memoContext, memosOk],
    "chapter-chips": [memoContext, memosOk],
    "chapter-chips-match": [memoContext, memosOk],
    // 「다음 장」 제안 칩 — 미리 채운 값이 「n장」 꼴 · 앞 글이 있는 꼴 · 다음 장이 이미 있는 책 (design-rules 0-9f)
    "chapter-next": [memoContext, memosOk],
    "chapter-next-part": [memoContext, memosOk],
    "chapter-next-exists": [memoContext, memosOk],
    "chapter-limit": [memoContext, memosOk],
    "keyboard-open": [memoContext, memosOk],
    "near-limit": [memoContext, memosOk],
    editing: [memoContext, memosOk],
    "draft-loaded": [memoContext, memosOk],
    "draft-conflict": [memoContext, memosOk],
    "save-error": [memoContext, memosOk, memoCreateError],
    // 문장 입력 — 모드 구분 · 문장 칸 · 사진 · 내 생각 · 빠른 담기 (design-rules 0-14c)
    "quote-empty": [memoContext, memosOk],
    "quote-typing": [memoContext, memosOk],
    "quote-from-photo": [memoContext, memosOk],
    "quote-near-limit": [memoContext, memosOk],
    "quote-keyboard-open": [memoContext, memosOk],
    "quote-editing": [memoContext, memosOk],
    "quote-draft-loaded": [memoContext, memosOk],
    "quote-save-error": [memoContext, memosOk, memoCreateError],
    "quote-quick-from-photo": [memoContext, memosOk],
    "quote-quick-manual": [memoContext, memosOk],
    "quote-quick-no-book": [memoContext, memosOk],
    "quote-quick-book-has-draft": [memoContext, memosOk],
    "quote-quick-held-loaded": [memoContext, memosOk],
    "memo-with-hidden-quote": [memoContext, memosOk],
  },
  // 사진으로 문장 담기 — 이번 달 몫은 db.quote(seed)가 정하고, 인식 응답은 상태마다 다르다 (실제 호출 없음 · design-rules 0-14)
  "quote-capture": {
    default: [quoteUsageOk],
    "first-use": [quoteUsageOk],
    "permission-denied": [quoteUsageOk],
    "limit-reached": [quoteUsageOk],
    "permission-denied-first-use": [quoteUsageOk],
    "limit-reached-after-send": [quoteUsageOk],
  },
  "quote-pick": {
    loading: [quoteOcrPending],
    default: [quoteOcrDefault],
    selected: [quoteOcr({ preselect: [1, 2, 3] })],
    "selected-too-long": [quoteOcr({ lines: longLines(), preselect: Array.from({ length: 60 }, (_, i) => i) })],
    "selected-existing": [quoteOcr({ preselect: [5, 6], existing: EXISTING })],
    "selected-existing-held": [quoteOcr({ preselect: [5, 6], existing: HELD, held: HELD })],
    "selected-existing-long": [quoteOcr({ preselect: [5, 6, 7], existing: EXISTING_LONG })],
    "long-result": [quoteOcr({ lines: longLines() })],
    // 흐리게 읽힌 조각 — 접힌 채 · 펼친 채 · 보통 줄 없이 흐린 조각만 (design-rules 0-15b)
    "faint-collapsed": [quoteOcr({ lines: faintPageLines() })],
    "faint-expanded": [quoteOcr({ lines: faintPageLines(), faintOpen: true })],
    "faint-only": [quoteOcr({ lines: faintOnlyLines() })],
    "header-collapsed": [quoteOcr({ lines: headerPageLines() })],
    "header-expanded": [quoteOcr({ lines: headerPageLines(), headerOpen: true })],
    "groups-both": [quoteOcr({ lines: groupsBothLines() })],
    "header-only": [quoteOcr({ lines: headerOnlyLines() })],
    empty: [quoteOcrEmpty],
    error: [quoteOcrError],
  },
  settings: {
    default: [meOk],
    // 이 계정의 쓰던 메모 보관 글 3개가 있는 기기 — 로그아웃 확인 창 (그중 하나는 사고 싶은 책으로 숨긴 책의 글)
    "memo-drafts": [meOk],
  },
  feedback: {
    default: [feedbackDraft],
    filled: [feedbackDraft],
    sent: [feedbackDraft],
  },
  about: {
    default: [documentsOk],
  },
  legal: {
    default: [documentsOk],
    // 처리방침 5항에 바로 도착 — 주소 /legal?state=privacy-anchor&tab=privacy#privacy-5 (design-rules 0-15c)
    "privacy-anchor": [documentsOk],
  },
} satisfies Record<string, Record<string, RequestHandler[]>>;

/** 상태가 아니라 같은 상태 위에 얹는 응답 변형 — 주소 `?variant=withdraw-error` 로 연다 (화면 코드는 모른다 · 응답만 다르다) */
export const variants: Record<string, RequestHandler[]> = {
  // 회원탈퇴 요청이 실패 → 오류 토스트 (settings.default 위에 얹는다)
  "settings.withdraw-error": [meOk, meDeleteError],
  // 외부 조회가 오래 걸리는 모습 — 서재 결과는 먼저 보이고 「서재에 없는 책」 권수 자리가 로딩 점 · 탭 안은 스켈레톤 (search.results 위에 얹는다)
  "search.external-loading": [lastQuery("고전"), searchLibStore, searchExtPending],
  // 책 관리 창을 연 채 예스24 상품 링크가 채워지는 모습(books · search · history 어느 화면 위에든 얹는다) — 기본 모의는 「찾지 못함」이라 이 변형으로만 본다
  "books.yes24-found": [yes24FillFound],
  "search.yes24-found": [yes24FillFound],
  "history.yes24-found": [yes24FillFound],
};

/** 같은 상태 위에 얹는 시작 데이터 변형 — 주소 `?variant=` (상태 id 는 늘지 않는다). 지금 읽는 중 목록에서 빌린 책이 없는 모습(구성 줄 없음 · 0-1e) */
export const variantSeeds: Record<string, () => void> = {
  // 머리 줄 줄이기 단계 확인용(measure) — 기록 있는 책이 1,234권인 서재. 빌린 책 탭(기준 문구 「빌린 책 · 기록 있음 1,234권」) · 내 책 「없지만 읽음」 칩(「없지만 읽음 · 기록 있음 1,234권」)
  "books.record-many-borrowed": () => recordMany("borrowed"),
  "books.record-many-rno": () => recordMany("rno"),
  // 4~5자리 읽는 중 진입점 숫자(쉼표) 확인용(measure) — 읽는 중인 책이 1,234권 · 12,345권
  "books.reading-1234": () => readingMany(1234),
  "books.reading-12345": () => readingMany(12345),
  "books.reading-own-only": () => resetDb({ library: initialLibrary().filter((b) => b.ownership !== "borrowed") }),
};

function readingMany(n: number) {
  const tpl = initialLibrary().find((b) => b.ownership === "own")!;
  resetDb({ library: Array.from({ length: n }, (_, i): Book => ({ ...tpl, id: `reading-${n}-${i}`, title: `읽는 중 책 ${i + 1}`, ownership: "own", status: "reading", rating: null })) });
}

/** 기록 있는 책이 1,234권인 모의 서재 — 머리 줄 폭 계산(design-rules 1-16 I)을 가장 긴 문구로 확인한다 */
function recordMany(kind: "borrowed" | "rno") {
  const tpl = initialLibrary().find((b) => b.ownership === "own")!;
  const books: Book[] = Array.from({ length: 1234 }, (_, i) => ({ ...tpl, id: `many-${kind}-${i}`, title: `기록이 있는 책 ${i + 1}`, ownership: kind === "borrowed" ? "borrowed" : "own", status: kind === "borrowed" ? "renting" : "read_not_owned", rating: null, oneLiner: kind === "rno" ? "다시 읽고 싶다" : null }));
  const memos: Memo[] = kind === "borrowed" ? books.map((b, i) => ({ id: `m-many-${i}`, bookId: b.id, body: "반납 전에 옮겨 적어 둘 문장", chapter: null, page: null, writtenAt: memoAgo(1, 9) })) : [];
  resetDb({ library: books, memos, view: kind === "borrowed" ? { tab: "borrowed", filter: null, scrolled: false, record: true } : { tab: "own", filter: "read_not_owned", scrolled: false, record: true } });
}

/** 스크롤 내비게이션 상태(nav-*)가 여는 자리 — 머리 · 안내 줄이 지나가고 하단 바 문턱(40)을 넘은 자리 (design-rules 0-13h) */
const NAV_AT = 400;

/** 시나리오 전용 모의 책 — 서로 다른 책 24권 [제목, 저자, 값]. 기존 표지 그림에는 제목이 박혀 있어 다른 제목에 붙이면 어긋나므로 표지 없음(대표색 자리 이미지)으로 둔다 */
const PAD_POOL: [string, string, number][] = [
  ["밤의 서재에서 만난 사람들", "신재하", 15800],
  ["숲에서 주운 문장", "조은채", 14200],
  ["마음 사용 설명서", "한서진", 16500],
  ["월급의 길", "유태민", 17800],
  ["별이 남긴 편지", "백나윤", 13500],
  ["조용한 오후의 기술", "권다온", 15000],
  ["해변의 작은 부엌", "안지후", 14800],
  ["천천히 걷는 도시", "탁이준", 12800],
  ["달에 간 아이", "마서연", 11500],
  ["늦여름의 기억", "어소율", 13200],
  ["정원사의 질문", "채건우", 19800],
  ["하루 한 줄 습관", "표하린", 12000],
  ["새벽 도서관의 고양이", "봉예린", 16200],
  ["나무가 들려준 이야기", "지민호", 13900],
  ["감정 지도 그리기", "도아림", 15500],
  ["작은 돈의 복리", "방시우", 18200],
  ["은하수 아래에서", "엄채아", 14600],
  ["고요를 걷는 사람", "구해인", 16800],
  ["바다 식탁 레시피", "민도겸", 17200],
  ["산책자의 노트", "황수빈", 13000],
  ["우주가 궁금한 날", "석하준", 12500],
  ["여름 끝의 편지", "맹가은", 14400],
  ["생각을 가꾸는 시간", "제원우", 15900],
  ["사소한 변화의 힘", "차유나", 16000],
];
const PUBLISHERS = ["나루", "여백", "서랍", "오후", "들꽃", "아침상", "골목출판", "새길"];
const padBook = (tpl: Book, id: string, n: number): Book => {
  const [title, author, price] = PAD_POOL[n % PAD_POOL.length];
  return { ...tpl, id, title, author, price, publisher: PUBLISHERS[n % PUBLISHERS.length], pubDate: `${2021 + (n % 5)}.0${(n % 9) + 1}`, coverUrl: null, coverColor: FALLBACK_COLORS[n % FALLBACK_COLORS.length], oneLiner: null, memoCount: 0 };
};

/** 그 탭의 책이 total 권이 되게 시나리오 전용 책을 더한다 — 360×800 에서도 스크롤 여유가 짧은 내용 문턱(196)을 넘는다 (design-rules 0-13h 확인 상태) */
function navPad(tab: "own" | "borrowed" | "wish", total: number): Book[] {
  const lib = initialLibrary();
  const have = lib.filter((b) => inTab(b, tab));
  const tpl = have[0] ?? lib[0];
  const start = tab === "own" ? 0 : tab === "borrowed" ? 8 : 16;
  const extra = Array.from({ length: Math.max(0, total - have.length) }, (_, i) => padBook(tpl, `nav-pad-${tab}-${i}`, start + i));
  return [...lib, ...extra];
}

/** history scrolled 전용 — 이전 해(2013 ~ 2024)를 더해 접힌 연도 줄이 여럿이 되게 한다 (design-rules 0-13g · 시나리오 전용) */
function historyPad(): Book[] {
  const lib = initialLibrary();
  const tpl = lib.find((b) => b.ownership === "own" && b.status === "done") ?? lib[0];
  // 접힌 이전 해 연도 줄 아래로도 한 화면 넘게 이어져(맨 끝 구간 밖) 하단 바가 숨어 있을 수 있다 — 해마다 책 수가 다른 12개 해 (연도 수 · 첫 해 책은 그대로)
  const perYear = [1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1];
  const extra: Book[] = [];
  let n = 0;
  perYear.forEach((count, i) => {
    for (let k = 0; k < count; k++) {
      extra.push({ ...padBook(tpl, `hist-pad-${i}-${k}`, n + 3), registeredAt: `${2024 - i}-0${(k * 3) % 9 + 3}-1${(n % 9) + 1}` });
      n++;
    }
  });
  return [...lib, ...extra];
}

const WISH_IDS = ["97911942113702", "97911942115074", "97911942116444"];
const queueOf = (ids: string[]): Book[] => ids.map((id) => findCatalog(id)!);

/** 응답만으로 정해지지 않는 시작 데이터 — 그 상태의 서재 · 등록 세션 초깃값 (키: "화면.상태") */
export const seeds: Record<string, () => void> = {
  // 등록 이력 없음(계정 기준) 0권 = 첫 책 스캔 안내 · 이력 있는 0권(모두 지움) = 서재가 비어 있어요
  "books.first-scan": () => resetDb({ library: [], hadHistory: false }),
  "books.empty": () => resetDb({ library: [], hadHistory: true }),
  "books.memo-first-hint": () => {
    memoHintStart();
    resetDb({ memos: [] });
  },
  "books.tab-empty": () => resetDb({ library: initialLibrary().filter((b) => b.ownership !== "borrowed"), view: { tab: "borrowed", filter: null, scrolled: false } }),
  // 읽는 중인 내 책 · 대여중인 빌린 책이 0권 — 다른 책은 그대로(내 책 탭 · 사고 싶은 책 탭에는 책이 있다)
  "books.reading-now-empty": () => resetDb({ library: initialLibrary().filter((b) => !inTab(b, "reading")) }),
  "books.filter-empty": () => resetDb({ library: initialLibrary().filter((b) => !(b.ownership === "own" && b.status === "reading")), view: { tab: "own", filter: "reading", scrolled: false } }),
  "books.scrolled": () => resetDb({ view: { tab: "own", filter: null, scrolled: true } }),
  "books.nav-hidden": () => resetDb({ library: navPad("own", 18), view: { tab: "own", filter: null, scrolled: false, scrollAt: NAV_AT, navHidden: true } }),
  "books.nav-back": () => resetDb({ library: navPad("own", 18), view: { tab: "own", filter: null, scrolled: false, scrollAt: NAV_AT } }),
  "books.nav-hidden-borrowed": () => resetDb({ library: navPad("borrowed", 18), view: { tab: "borrowed", filter: null, scrolled: false, scrollAt: NAV_AT, navHidden: true } }),
  "books.nav-hidden-wish": () => resetDb({ library: navPad("wish", 18), view: { tab: "wish", filter: null, scrolled: false, scrollAt: NAV_AT, navHidden: true } }),
  "books.wish-tab": () => resetDb({ view: { tab: "wish", filter: null, scrolled: false } }),
  "books.grid": () => resetDb({ view: { tab: "own", filter: null, scrolled: false } }),
  "books.wish-tab-grid": () => resetDb({ view: { tab: "wish", filter: null, scrolled: false } }),
  "books.filter-record": () => resetDb({ view: { tab: "own", filter: null, scrolled: false, record: true } }),
  "books.filter-record-with-status": () => resetDb({ view: { tab: "own", filter: "reading", scrolled: false, record: true } }),
  // 기록 있는 책이 여러 권(목록이 개수 줄 아래로 스크롤될 만큼) — 아직 기록이 없는 읽는 중 · 읽음 · 없지만 읽음 책마다 메모를 하나씩 더한다
  "books.filter-record-scrolled": () => {
    const base = initialMemos();
    const lib = initialLibrary();
    const have = new Set(base.map((m) => m.bookId));
    const extra = lib.filter((b) => b.ownership === "own" && b.status !== "before" && !have.has(b.id) && !b.oneLiner).map((b, i): Memo => ({ id: `m-scroll-${i}`, bookId: b.id, body: "천천히 다시 읽어 볼 대목", chapter: null, page: null, writtenAt: memoAgo(i + 1, 9) }));
    resetDb({ library: lib, memos: [...base, ...extra], view: { tab: "own", filter: null, scrolled: true, record: true } });
  },
  // 기록이 한 권도 없는 서재 — 한 줄 평 · 메모를 모두 비운다
  "books.filter-record-empty": () => resetDb({ memos: [], library: initialLibrary().map((b) => ({ ...b, oneLiner: null })), view: { tab: "own", filter: null, scrolled: false, record: true } }),

  // 서점에서 본 책: 서재에는 내 책 · 빌린 책만 있고 살 책으로 담을 책은 아직 없다
  "search.results": () => resetDb({ library: withoutIds(WISH_IDS), searchPick: ["97911942100009", "97911942101372", "97911942104111"], lastQuery: "고전" }),
  // 서재에 있는 책 0권 · 없는 책 있음 → 「서재에 없는 책」 탭이 기본
  "search.results-not-owned": () => resetDb({ library: withoutIds(WISH_IDS), searchPick: [], lastQuery: "고전" }),
  // 서재 결과 3권 · 외부 조회 실패 — 서재에 있는 책 탭이 열린다
  "search.results-partial-error": () => resetDb({ library: withoutIds(WISH_IDS), searchPick: ["97911942100009", "97911942101372", "97911942104111"], lastQuery: "고전" }),
  // 등록 이력 없음(계정 기준) — 검색 시작 안내가 「찾은 책을 눌러 서재에 등록할 수 있어요」로 바뀐다
  "search.default-first": () => resetDb({ library: [], hadHistory: false, lastQuery: "" }),
  // 등록 0권 사용자
  "search.results-first-register": () => resetDb({ library: [], hadHistory: false, lastQuery: "첫등록" }),

  "register.permission-denied": () => resetDb({ register: { camera: "denied", pendingIsbn: null, phase: "scan", bulkCount: 0 } }),
  "register.loading": () => resetDb({ register: { camera: "ready", pendingIsbn: "9788912345678", phase: "scan", bulkCount: 0 } }),
  "register.queue": () => resetDb({ library: withoutIds(WISH_IDS), queue: queueOf(QUEUE_IDS), register: { camera: "ready", pendingIsbn: null, phase: "queue", bulkCount: 0 } }),
  "register.first-success": () => resetDb({ library: [], hadHistory: false, register: { camera: "ready", pendingIsbn: null, phase: "first-success", bulkCount: 1 } }),
  "register.bulk-select": () => resetDb({ library: withoutIds(WISH_IDS), queue: queueOf(QUEUE_IDS), register: { camera: "ready", pendingIsbn: null, phase: "bulk-select", bulkCount: 0 } }),
  // 방금 일괄 등록한 3권 — 되돌리면 이 책들이 등록 대기로 돌아온다 (묶음 번호 bulk-seed 로만)
  "register.bulk-done": () =>
    resetDb({ register: { camera: "ready", pendingIsbn: null, phase: "bulk-done", bulkCount: 3, bulkSkipped: 0, bulkBatchId: "bulk-seed" }, bulks: [{ id: "bulk-seed", addedIds: QUEUE_IDS, firstBefore: false, undone: false }] }),
  // 3권을 골랐으나 1권은 이미 서재에 있어 건너뜀 — 새로 넣은 2권만 되돌리기 대상
  "register.bulk-done-partial": () =>
    resetDb({ register: { camera: "ready", pendingIsbn: null, phase: "bulk-done", bulkCount: 2, bulkSkipped: 1, bulkBatchId: "bulk-seed" }, bulks: [{ id: "bulk-seed", addedIds: QUEUE_IDS.slice(0, 2), firstBefore: false, undone: false }] }),
  // 일괄 선택 화면 + 등록 실패 안내(선택 3권 · 상태 「내 책 · 읽음」 그대로)
  "register.bulk-error": () => resetDb({ library: withoutIds(WISH_IDS), queue: queueOf(QUEUE_IDS), register: { camera: "ready", pendingIsbn: null, phase: "bulk-error", bulkCount: 0 } }),
  "register.not-found": () => resetDb({ register: { camera: "ready", pendingIsbn: "9780000000000", phase: "scan", bulkCount: 0 } }),
  // 이미 서재에 있는 책 = 읽음 + 한 줄 평이 있는 책 — 책 관리 창이 현재 값(평가 · 한 줄 평 채워진 칸)으로 열린다 (design-rules 1-13 F)
  "register.already-registered": () => resetDb({ register: { camera: "ready", pendingIsbn: "97911942109596", phase: "scan", bulkCount: 0 } }),
  "register.error": () => resetDb({ register: { camera: "ready", pendingIsbn: "9788912345678", phase: "scan", bulkCount: 0 } }),

  // 가입 직후 0권 — 등록 이력 없음(칸을 누르면 books.first-scan)
  "my.shelf-empty": () => resetDb({ library: [], hadHistory: false }),

  // 고른 날짜에 한 줄 평이 있는 책(읽음 · 없지만 읽음) 두 권이 함께 있다 — 날짜 행의 표시(record-mark) · 창의 칸을 보인다
  "history.date-selected": () =>
    resetDb({ historySelected: "2025-10-19", library: initialLibrary().map((b) => (b.id === "97911942109596" || b.id === "97911942112332" ? { ...b, registeredAt: "2025-10-19" } : b)) }),
  "history.empty": () => resetDb({ library: [] }),
  "history.scrolled": () => resetDb({ library: historyPad(), historyScroll: "year-row" }),
  // 모아 보기 — 「메모」 보기로 시작한다 (응답 view)
  "history.memos": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-one": () => resetDb({ historyView: "memos", memos: feedMemos().filter((m) => m.id === "mf-031-2") }),
  // 본문이 길어 3줄 말줄임이 걸리는 줄(맨 위)이 섞인 여럿 — 중간의 긴 줄(memo-feed-card-deep)도 그대로 있다
  "history.memos-long": () =>
    resetDb({ historyView: "memos", memos: [...feedMemos(), { id: "m-031-long", bookId: MEMO_BOOK.memos, body: LONG_BODY, chapter: "8장", page: 87, writtenAt: new Date(Date.now() - 30_000).toISOString() } satisfies Memo] }),
  "history.memos-empty": () => resetDb({ historyView: "memos", memos: [] }),
  "history.memos-scrolled": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-group-expanded": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-loading": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-error": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  // 첫 묶음 2줄 + 이어 불러오는 중 / 이어 불러오기 실패
  "history.memos-loading-more": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-more-error": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-many-years": () => {
    const many = manyYears();
    resetDb({ historyView: "memos", library: [...initialLibrary(), ...many.books], memos: many.memos });
  },
  "history.memos-month-jumped": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-month-loading": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-month-error": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-month-jump-loading": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-month-jump-error": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  // 메모 찾기 — 모아 보기 데이터 + 찾기 확인용 메모 (db.ts searchExtras)
  ...Object.fromEntries(
    ["recent", "recent-none", "loading", "typing", "results", "results-long", "results-past", "empty", "error", "loading-more", "more-error"].map((k) => [`history.memo-search-${k}`, () => resetDb({ historyView: "memos", memos: [...feedMemos(), ...searchExtras()] })]),
  ),

  // ── 문장 ──
  "quote-capture.default": () => resetDb(),
  "quote-capture.first-use": () => resetDb({ quote: { limit: false, firstUse: true, camera: "ready", afterSend: false } }),
  "quote-capture.permission-denied": () => resetDb({ quote: { limit: false, firstUse: false, camera: "denied", afterSend: false } }),
  "quote-capture.limit-reached": () => resetDb({ quote: { limit: true, firstUse: false, camera: "ready", afterSend: false } }),
  "quote-capture.permission-denied-first-use": () => resetDb({ quote: { limit: false, firstUse: true, camera: "denied", afterSend: false } }),
  "quote-capture.limit-reached-after-send": () => resetDb({ quote: { limit: true, firstUse: false, camera: "ready", afterSend: true } }),

  "books.reading-now-held": () => {
    resetDb();
    seedDrafts(() => draftStore.put(QUICK_BOOK, draftStore.NEW, { body: "", quote: HELD, thought: "", kind: "quote", bookId: MEMO_BOOK.memos, page: "", updatedAt: memoAgo(1, 21) }));
  },

  // 문장이 섞인 모아 보기 — 문장은 최근 묶음 안에 메모와 섞인다
  "history.memos-with-quotes": () => resetDb({ historyView: "memos", memos: [...feedMemos(), ...feedQuotes()] }),
  "history.memos-filter-quote": () => resetDb({ historyView: "memos", memos: [...feedMemos(), ...feedQuotes()] }),
  "history.memos-filter-memo": () => resetDb({ historyView: "memos", memos: [...feedMemos(), ...feedQuotes()] }),
  "history.memos-filter-quote-empty": () => resetDb({ historyView: "memos", memos: feedMemos() }),
  "history.memos-filter-memo-empty": () => resetDb({ historyView: "memos", memos: feedQuotes() }),
  "history.memo-search-results-quote": () => resetDb({ historyView: "memos", memos: [...feedMemos(), ...searchExtras(), ...feedQuotes()] }),

  // ── 메모 ──
  "memo-list.default": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  "memo-list.loading": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  "memo-list.error": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  "memo-list.one": () => resetDb({ memos: initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos || m.id.endsWith("-2")), memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  "memo-list.sort-position": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "position" } }),
  "memo-list.long-memo": () =>
    resetDb({
      memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos || m.id.endsWith("-2") || m.id.endsWith("-4")), { id: "m-031-long", bookId: MEMO_BOOK.memos, body: LONG_BODY, chapter: "8장", page: 87, writtenAt: memoAgo(0, 8) } satisfies Memo],
      memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" },
    }),
  "memo-list.past-memos": () =>
    resetDb({
      memos: [...initialMemos(), { id: "m-308-3", bookId: MEMO_BOOK.past, body: "읽기 시작하면 첫 장을 소리 내어 읽어 볼 것", chapter: null, page: null, writtenAt: memoAgo(41, 10) } satisfies Memo],
      memoContext: { bookId: MEMO_BOOK.past, sort: "recent" },
    }),
  "memo-list.empty": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent" } }),
  // 마지막 메모를 지운 뒤 모습 — 저장한 메모 0개 + 이 책의 새 메모 쓰던 글 하나(쓰던 글 몇 줄 + 마지막으로 고친 날)
  "memo-list.empty-draft": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.draftOnly, sort: "recent" } });
  },
  // 여럿 + 새 메모 쓰던 메모 줄 + 고치던 메모 카드 하나에 「쓰던 글」 표시
  "memo-list.draft-line": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } });
    seedDrafts(() => {
      draftStore.put(MEMO_BOOK.memos, draftStore.NEW, { body: "마지막 장을 읽고 나서 처음 장면이 떠올랐다\n그 장면에서 주인공이 하던 말을 옮겨 적어 두기", page: "", updatedAt: memoAgo(2, 21) });
      draftStore.put(MEMO_BOOK.memos, "m-031-4", { body: "걷는 속도로 읽으니 문장이 달라 보인다. 같은 문단을 두 번 읽었다", chapter: "3장", page: "45", updatedAt: memoAgo(1, 20), baseWrittenAt: initialMemos().find((m) => m.id === "m-031-4")!.writtenAt });
    });
  },
  // ── 문장이 섞인 기록 목록 ──
  "memo-list.with-quotes": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  "memo-list.filter-quote": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", kind: "quote" } }),
  "memo-list.filter-memo": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", kind: "memo" } }),
  // 메모만 있는 책에서 「책 속 문장」 칩 · 문장만 있는 책에서 「내 메모」 칩 — 칩은 그대로 두고 본문에 이유 한 줄
  "memo-list.filter-quote-empty": () => resetDb({ memoContext: { bookId: MEMO_BOOK.borrowed, sort: "recent", kind: "quote" } }),
  "memo-list.filter-memo-empty": () => resetDb({ memos: initialMemos().filter((m) => m.bookId !== MEMO_BOOK.quotes || m.kind === "quote"), memoContext: { bookId: MEMO_BOOK.quotes, sort: "recent", kind: "memo" } }),
  "memo-list.long-quote": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.memos, sort: "position", kind: "quote" } }),
  "memo-list.past-records": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.past, sort: "recent" } }),

  // ── 문장 입력 ──
  "memo-edit.quote-empty": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: "" } } }),
  "memo-edit.quote-typing": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: "책을 덮고 나서야 처음 읽은 줄의 뜻이 보였다." } } }),
  "memo-edit.quote-from-photo": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: EXISTING, fromPhoto: true } } }),
  "memo-edit.quote-near-limit": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: `${LONG_QUOTE} ${LONG_QUOTE}`.slice(0, 462) } } }),
  "memo-edit.quote-keyboard-open": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: "좋은 문장은 읽는 사람의 시간을 조금 늦춘다." }, focus: "body", keyboard: true } }),
  "memo-edit.quote-editing": () => resetDb({ memos: withQuotes(), memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", edit: "q-031-1" } }),
  "memo-edit.quote-draft-loaded": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } });
    seedDrafts(() => draftStore.put(MEMO_BOOK.memos, draftStore.NEW, { body: "", quote: "결말을 아는 사람만이 처음 장면을 두 번 읽는다.", thought: "다시 읽을 때 달라 보이는 장면", kind: "quote", chapter: "10장", page: "148", updatedAt: memoAgo(2, 21) }));
  },
  "memo-edit.quote-save-error": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", quote: { text: "책을 덮고 나서야 처음 읽은 줄의 뜻이 보였다." }, autoSave: true } }),
  // 빠른 담기 — 책 화면에서 책을 거치지 않고 곧장 · 책 줄이 입력 위에 있다
  "memo-edit.quote-quick-from-photo": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", quick: { bookId: MEMO_BOOK.memos }, quote: { text: HELD, fromPhoto: true } } }),
  "memo-edit.quote-quick-manual": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", quick: { bookId: MEMO_BOOK.memos } } }),
  "memo-edit.quote-quick-no-book": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", quick: { bookId: null }, quote: { text: HELD, fromPhoto: true } } }),
  // 미리 고른 책에 쓰던 글이 따로 있다 — 입력에는 빠른 담기 글만 보이고 그 책의 쓰던 글은 그대로
  "memo-edit.quote-quick-book-has-draft": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memosDraft, sort: "recent", quick: { bookId: MEMO_BOOK.memosDraft }, quote: { text: HELD, fromPhoto: true } } });
  },
  "memo-edit.quote-quick-held-loaded": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", quick: { bookId: MEMO_BOOK.memos } } });
    seedDrafts(() => draftStore.put(QUICK_BOOK, draftStore.NEW, { body: "", quote: HELD, thought: "", kind: "quote", bookId: MEMO_BOOK.memos, page: "", updatedAt: memoAgo(1, 21) }));
  },
  // 메모 모드로 열렸지만 보이지 않는 문장 칸에 글이 있다 — 저장하면 메모만 저장되고 문장은 쓰던 글로 남는다
  "memo-edit.memo-with-hidden-quote": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent", prefill: { body: "표지가 마음에 들어서 샀는데", chapter: "3장", page: "12" }, quote: { text: "숨겨 둔 문장 한 줄", hidden: true } } }),

  // 챕터가 하나도 없는 책(메모 0개) — 위치 줄 · 본문만 있고 보조 줄 · 칩 줄이 없다
  "memo-edit.default": () => resetDb({ memoContext: { bookId: MEMO_BOOK.none, sort: "recent" } }),
  "memo-edit.typing": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: "표지가 마음에 들어서 샀는데", chapter: "3장", page: "12" } } }),
  // 이 책에 챕터가 적힌 메모 둘 — 새 메모 챕터 칸이 마지막 챕터로 미리 채워지고(본문 빈 칸) 칩 둘 · 첫 칩이 선택됨
  "memo-edit.chapter-prefilled": () => resetDb({ memoContext: { bookId: MEMO_BOOK.borrowed, sort: "recent" } }),
  // 챕터 여섯(표기가 섞임 · 최근 고친 순) — 칩은 4개만 · 「프롤로그」 · 가장 오래된 「4장」은 칩 밖 · 20자 챕터 칩은 최대 폭에서 말줄임
  //   미리 채운 「3장」의 다음 장 「4장」이 칩 4개 밖에 이미 있어 다음 장 칩은 나오지 않는다(칩 줄이 이 상태의 원래 모습 그대로)
  "memo-edit.chapter-chips": () =>
    resetDb({
      memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos), ...chapterSet(["3장", "제2장", "2부 1장", "7장 오래 남는 문장 모아 보기 노트", "프롤로그", "4장"])],
      memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" },
    }),
  // 「다음 장」 — 마지막 메모 챕터 「3장」(미리 채움) · 4장은 아직 없다 → 칩 줄 맨 앞 「+ 4장 │ ✓ 3장 · 2장 · 1장」
  "memo-edit.chapter-next": () =>
    resetDb({ memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos), ...chapterSet(["3장", "2장", "1장"])], memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  // 앞 글이 있는 꼴 — 「제3장」 → 「제4장」(가장 흔한 표기가 경계)
  "memo-edit.chapter-next-part": () =>
    resetDb({ memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos), ...chapterSet(["제3장", "제2장", "프롤로그"])], memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  // 다음 장이 이미 있다 — 「3장」 다음 장이 「04장」(앞 0 무시 · 같은 장) 으로 적혀 있어 다음 장 칩 · 구분선이 없다
  "memo-edit.chapter-next-exists": () =>
    resetDb({ memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos), ...chapterSet(["3장", "04장", "2장"])], memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } }),
  // 챕터 칸에 「3」을 직접 입력하는 중 — 첫 숫자가 같은 「제3장」 · 「3장」 칩이 맨 앞으로 올라온다
  "memo-edit.chapter-chips-match": () =>
    resetDb({
      memos: [...initialMemos().filter((m) => m.bookId !== MEMO_BOOK.memos), ...chapterSet(["프롤로그", "2장", "제3장", "3장"])],
      memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: "", chapter: "3", page: "" }, focus: "chapter" },
    }),
  // 챕터 칸이 20자에 닿아 더 입력되지 않는다 — 한도 줄 · 본문 몇 줄 · 저장 활성
  "memo-edit.chapter-limit": () =>
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: "한 장이 이렇게 길 줄은 몰랐다.\n그래도 끝까지 읽어 볼 생각이다", chapter: "7장 오래 남는 문장 모아 보기 노트", page: "" } } }),
  // 화면 키보드가 올라온 모습 — 본문 포커스 · 글 몇 줄 · 앱이 키보드 자리를 흉내 낸다(칩 줄은 한 줄 그대로 · 챕터는 미리 채움)
  "memo-edit.keyboard-open": () =>
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: "표지가 마음에 들어서 샀는데 첫 장부터 좋다.\n하루에 한 장씩 읽으며 밑줄을 긋고 있다.\n오늘은 둘째 장의 마지막 문단이 오래 남았다", page: "" }, focus: "body", keyboard: true } }),
  "memo-edit.near-limit": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: LONG_BODY.slice(0, 960), chapter: "3장", page: "87" } } }),
  "memo-edit.editing": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", edit: "m-031-4" } }),
  "memo-edit.draft-loaded": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" } });
    seedDrafts(() => draftStore.put(MEMO_BOOK.memos, draftStore.NEW, { body: "마지막 장을 읽고 나서 처음 장면이 떠올랐다\n그 장면에서 주인공이 하던 말을 옮겨 적어 두기", chapter: "10장", page: "148", updatedAt: memoAgo(2, 21) }));
  },
  // 고치던 메모가 그 사이 지워진 보관 글 — 충돌(원래 메모 없음)
  "memo-edit.draft-conflict": () => {
    resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", edit: "m-031-gone" } });
    seedDrafts(() => draftStore.put(MEMO_BOOK.memos, "m-031-gone", { body: "이 메모는 다른 기기에서 지워졌지만 글은 여기 남아 있다", chapter: "3장", page: "33", updatedAt: memoAgo(3, 21), baseWrittenAt: memoAgo(9, 10) }));
  },
  "memo-edit.save-error": () => resetDb({ memoContext: { bookId: MEMO_BOOK.memos, sort: "recent", prefill: { body: "표지가 마음에 들어서 샀는데 첫 장부터 좋다", chapter: "3장", page: "12" }, autoSave: true } }),
  // 이 계정의 쓰던 메모 3개 — 새 메모(읽는 중 책) · 고치던 메모 · 사고 싶은 책으로 숨긴 책의 글(화면에서는 볼 수 없다)
  "settings.memo-drafts": () => {
    resetDb();
    seedDrafts(() => draftStore.put("97911942113702", draftStore.NEW, { body: "사고 싶은 책으로 바꾸기 전에 쓰던 글", page: "", updatedAt: memoAgo(5, 21) }));
  },

  "login.terms": () => resetDb({ auth: { status: "pending-terms", provider: "kakao" } }),

  "feedback.filled": () => resetDb({ feedback: { text: "책등 색으로 책을 모아 볼 수 있으면 좋겠어요", sent: false } }),
  "feedback.sent": () => resetDb({ feedback: { text: "", sent: true } }),
};
