export type Ownership = "own" | "borrowed" | "wish";
export type Status = "before" | "reading" | "done" | "read_not_owned" | "renting" | "returned_read" | "returned_unread" | null;
export type Rating = "good" | "difficult" | "bad" | null;
export type Format = "paper" | "ebook" | null;

/** 책 한 권 — ownership 이 null 이면 아직 서재에 없는 책 */
export type Book = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  pubDate: string;
  price: number;
  coverUrl: string | null;
  /** 카카오 책 소개 페이지 주소 (없으면 빈 문자열) */
  link: string;
  /** 저장된 도서 정보 출처 — "kakao" | "yes24" (책 관리 창 출처 줄 · plain 변형의 이름) */
  source?: string | null;
  /** 예스24 상품 상세 페이지 주소 — 있으면 출처 줄 · 구매 링크가 이 주소로 간다 */
  yes24Link?: string | null;
  ownership: Ownership | null;
  status: Status;
  format: Format;
  rating: Rating;
  registeredAt: string | null;
  /** 표지의 대표색(#RRGGBB) — 책장 책등 색. 서버가 표지에서 뽑아 내려준다 (없으면 책등이 고정 팔레트로 배정) */
  coverColor?: string | null;
  /** 빌렸다가 읽고 반납한 책 — 히스토리에 「빌린 책 · 읽고 반납」으로 남긴다 (PRD 4장) */
  borrowReturned?: boolean;
  /** 한 줄 평 — 줄바꿈 · 앞뒤 공백 없이 최대 50자(글자 단위). 없으면 null. 읽음 · 없지만 읽음에서만 보이고, 그 밖의 상태에서는 지난 한 줄 평 · 숨긴 값으로 남는다 (design-rules 1-13) */
  oneLiner?: string | null;
  /** 한 줄 평을 마지막으로 고친 시각 — 되돌리기가 그대로 복원한다 (실제 모드) */
  oneLinerUpdatedAt?: string | null;
  /** 이 책에 남긴 메모 개수 — 지금 보이는 것만(사고 싶은 책으로 숨긴 메모는 세지 않는다 · design-rules 1-15) */
  memoCount?: number;
  /** memoCount 중 문장 개수 */
  quoteCount?: number;
};

export type TabId = "reading" | "own" | "borrowed" | "wish";
export type FilterId = "before" | "reading" | "done" | "read_not_owned";

export type LibraryResponse = {
  books: Book[];
  /** 이 계정에 등록 이력이 있는가 — 지금 0권이어도 한 번이라도 등록했다면 true (books.first-scan ↔ books.empty 를 가른다 · 계정 기준) */
  hadHistory: boolean;
  /** 마지막으로 보던 화면 상태 — 탭 · 필터 · 스크롤 위치를 다시 열 때 되살린다 */
  view: { tab: TabId; filter: FilterId | null; scrolled: boolean; /** 모의 시나리오만 — 이 자리(scrollTop)로 열고, navHidden 이면 하단 바를 숨긴 채 연다 (books nav-hidden · nav-back 계열 · design-rules 0-13) */ scrollAt?: number; navHidden?: boolean; /** 모의 시나리오만 — 「기록」 토글이 켜진 채 시작(토글은 저장하지 않는 화면 상태 · design-rules 1-16 I) */ record?: boolean; /** 실제 모드에서만 — 마지막으로 고른 보기(목록 · 격자) */ mode?: "list" | "grid" };
};

/** 마이 요약 — books 각 탭 머리 권수와 같은 집계(labels.shelfCountsOf). total 은 서재 전체 권수(0이면 shelf-empty) */
export type ShelfCounts = { own: number; borrowed: number; wish: number; reading: number; total: number };

export type SearchResponse = { registered: Book[]; unregistered: Book[] };

/** 외부(카카오 · 예스24) 검색 결과 — partial: 한 곳은 실패했으나 다른 곳에서 찾은 결과(부분 실패 플래그) */
export type ExternalSearchResponse = { books: Book[]; partial: boolean };

export type QueueItem = Book;

export type RegisterSession = {
  camera: "ready" | "denied";
  pendingIsbn: string | null;
  queue: QueueItem[];
  /** bulk-error = 일괄 선택 화면 + 등록 실패 안내(선택 · 상태 그대로) — 응답이 주는 시작 상태 */
  phase: "scan" | "queue" | "bulk-select" | "bulk-error" | "first-success" | "bulk-done";
  bulkCount: number;
  /** bulk-done 으로 열 때 이미 서재에 있어 건너뛴 권수 · 되돌릴 묶음 번호(없으면 되돌리기 없음) */
  bulkSkipped?: number;
  bulkBatchId?: string | null;
};

/** 일괄 등록 결과 — 새로 넣은 권수(count) · 이미 서재에 있어 건너뛴 권수(skipped) · 되돌릴 묶음 번호(새로 넣은 책이 없으면 null) */
export type BulkResult = { count: number; skipped: number; first: boolean; batchId: string | null; addedIds: string[] };

export type HistoryDate = { date: string; books: Book[] };
export type HistoryYear = { year: number; count: number; price: number; dates: HistoryDate[] };
export type HistoryResponse = { total: number; price: number; years: HistoryYear[]; selectedDate: string | null; /** 처음 열 보기 — 모의 시나리오가 「메모」 보기로 시작할 때만 memos (실제 모드는 늘 records · design-rules 1-16 A) */ view?: "records" | "memos"; /** 모의 시나리오만 — 이 자리로 열고(접힌 이전 해 연도 줄이 고정 상단 바 아래에 온전히 보이게) 하단 바는 숨긴 채 연다 (history scrolled · design-rules 0-13g) */ scroll?: "year-row" };

export type AuthSession = { status: "signed-out" | "pending-terms" | "signed-in"; provider: "kakao" | null };
export type Me = { name: string; provider: "kakao"; avatarUrl?: string | null };

/** 메모 한 개 — 글(최대 1,000자 · 줄바꿈 허용) · 위치(챕터 글 · 쪽수 · 둘 다 선택) · 마지막으로 쓴 시각 (design-rules 1-15) */
export type Memo = {
  id: string;
  bookId: string;
  body: string;
  chapter: string | null;
  page: number | null;
  /** 처음 쓴 시각(created_at) — 정렬 · 월 구간 · 묶음 날짜의 기준. 고쳐도 바뀌지 않는다 (design-rules 0-8 · screens.json memo-list 「정렬 기준 통일」) */
  writtenAt: string;
  /** 마지막으로 고친 시각(updated_at) — 다른 기기에서 바뀌었는지 가르는 데만 쓴다. 없으면 writtenAt 과 같다 */
  editedAt?: string;
  /** 기록 종류 — 없으면 메모. 문장(quote)은 body 가 문장 · thought 가 내 생각이다 (design-rules 0-14) */
  kind?: "memo" | "quote";
  /** 문장에 붙인 내 생각(선택 · 최대 1,000자) — 문장 종류만 */
  thought?: string | null;
};

/** 주소(?state=)로 연 메모 화면이 어느 책 · 어떤 입력으로 시작하는지 — 응답이 정한다 (모의 모드 전용 · 실제 모드는 책 id 를 주소 ?book= 으로 준다) */
export type MemoContext = {
  bookId: string;
  sort: "recent" | "position";
  /** 목록을 연 모습의 기록 종류 칩 (없으면 전체) */
  kind?: "quote" | "memo";
  /** 수정으로 열 메모 id (없으면 새로 쓰기) */
  edit?: string;
  /** 입력이 채워진 채 시작 (타이핑 중 모습) */
  prefill?: { body: string; page: string; /** 없으면 새 메모는 그 책 마지막 고친 메모의 챕터를 미리 채운다 */ chapter?: string };
  /** 열 때 포커스가 가 있는 칸 — 주소(?state=)로 연 화면은 평소 포커스가 없어, 포커스가 모습의 일부인 상태만 응답이 정한다 */
  focus?: "chapter" | "body";
  /** 화면 키보드가 올라온 모습을 앱이 스스로 흉내 낸다(캡처 전용 · 실기기에서는 쓰지 않는다) */
  keyboard?: boolean;
  /** 열자마자 저장을 한 번 시도한다 (저장 실패 상태가 응답으로 정해진다) */
  autoSave?: boolean;
  /** 문장 모드로 시작 — 모의 전용. fromPhoto = 사진에서 가져온 글 · hidden = 메모 모드로 열되 보이지 않는 문장 칸에 글이 있다(memo-with-hidden-quote) */
  quote?: { text: string; thought?: string; fromPhoto?: boolean; hidden?: boolean };
  /** 빠른 담기 입력 — bookId 가 정해져 있으면 그 책 · null 이면 책 미정. 보관 글은 빠른 담기 보관 칸(draftStore)에 심는다 */
  quick?: { bookId: string | null };
};

/** 메모 모아 보기의 한 장 — 메모 + 그 책(표지 · 제목 · 책 관리를 열 때 쓰는 값). 읽기 전 책의 메모는 지난 메모다 (design-rules 1-16 B) */
export type FeedMemo = Memo & { book: Book };
/** 모아 보기 한 묶음 — next 가 null 이면 끝까지 받은 것 (최근 쓴 순 · 이어 불러오기) */
export type MemoFeedPage = {
  items: FeedMemo[];
  next: string | null;
  /** 「그 달부터 받기」로 받은 구간의 위쪽(더 최근) 이어 받기 커서 — 가장 최근 메모에 닿았으면 null/없음 */
  up?: string | null;
  /** 모의 시나리오만 — 이 상태 주소가 열 때 맞춰 둘 화면 모습(스크롤 위치 · 펼친 묶음). 화면은 이 값만 보고 그린다 (books.view.scrolled 와 같은 방식) */
  start?: { kind?: "quote" | "memo"; scroll?: "month2" | "expanded-group"; expand?: "long-group"; /** 먼 달 이동을 마친 모습으로 연다 — 그 달(「2025-03」)까지 이어 불러온 뒤 그 달 머리가 맨 위에 선다 (memos-month-jumped) */ jump?: string };
};

/** 메모 찾기 한 쪽 — 최근 쓴 순 · total = 서버가 센 찾은 메모 수 (design-rules 0-10c · 0-10d) */
export type MemoSearchPage = { items: FeedMemo[]; next: string | null; total: number; /** 위쪽(더 최근) 이어 받기 커서 — 가장 최근 메모에 닿았으면 null/없음 (design-rules 0-10m ④) */ up?: string | null };
/** 메모가 있는 달 한 줄 (피드 · 검색 결과 안) */
export type MonthRow = { key: string; year: number; month: number; count: number };
/** 모의 전용 — 주소(?state=)로 연 「메모 찾기」의 시작 모습 (검색 열림 · 검색어 · 모의 키보드 막 · 심어 둔 최근 검색어) */
export type MemoSearchContext = { open?: boolean; query?: string; keyboard?: boolean; recent?: string[] };
/** 측정 이벤트 종류 — 검색어 내용은 수집하지 않는다 (screens.json history.purpose (8)) */
export type MemoEventKind = "quote_coming_tap" | "edit_open" | "search_open" | "search_query" | "search_result_tap" | "month_open" | "month_pick" | "memo_first_hint_shown" | "memo_first_hint_closed" | "memo_first_after_hint";

// ── 문장 수집 (design-rules 0-14) ─────────────────────────────

/** 글자 인식 결과의 한 줄 — top · height 는 사진 높이에 대한 비율(0~1) · confidence 는 서버(quote-ocr)가 준 인식 확신도(0~1 · 소수 둘째 자리 · 없으면 1) */
export type QuoteLine = { id: string; text: string; top: number; height: number; confidence?: number };
/**
 * 사진 글자 읽기 응답 — lines 가 비면 「글자를 못 찾음」. 항목(lines)은 서버가 돌려준 문단 단위 조각이고, 문장 나누기 · 흐림 · 쪽 머리말 판정은 앱이 한다 (lib/quoteJudge.ts).
 * 아래 모의 전용 값은 주소(?state=)로 연 줄 고르기 화면의 시작 모습만 정한다: preselect = 이미 고른 본문 문장 번호(읽은 순서 · 0부터) · existing = 문장 칸에 이미 있는 글 · held = 빠른 담기 보관 글 첫 줄 · faintOpen = 흐리게 읽힌 조각 묶음을 펼친 채 시작 · headerOpen = 쪽 머리말 묶음을 펼친 채 시작
 */
export type QuoteOcrResponse = { lines: QuoteLine[]; preselect?: number[]; existing?: string; held?: string; faintOpen?: boolean; headerOpen?: boolean };
/** 사진 인식 사용 정보 — limitReached: 이번 달 한도를 다 씀 · firstUse: 이 계정 · 기기에서 아직 사진을 보낸 적 없음 · camera: 모의 전용(권한 거부 모습) */
export type QuoteUsage = { limitReached: boolean; firstUse: boolean; camera?: "ready" | "denied"; afterSend?: boolean };
