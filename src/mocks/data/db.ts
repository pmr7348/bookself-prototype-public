import { draftStore } from "../../lib/memoDraft";
import raw from "../../../design/assets/mock-data/books.json";
import type { AuthSession, Book, FilterId, Me, Memo, MemoContext, Ownership, RegisterSession, TabId } from "../../lib/types";

type RawBook = (typeof raw.books)[number];

/** 서점에서 찾는 책 중 서재에 없는 것 — 가짜 데이터 (표지 없음) */
const EXTRA: RawBook[] = [
  { isbn13: "9788912345678", coverUrl: null, sourceLink: "#", title: "새벽 세 시의 서점", author: "백지우", publisher: "골목출판", pubDate: "2025.05", price: 15800 },
  { isbn13: "97911942117814", coverUrl: null, sourceLink: "#", title: "조용한 아침의 식탁", author: "류하은", publisher: "아침상", pubDate: "2024.01", price: 15500 },
  { isbn13: "97911942119184", coverUrl: null, sourceLink: "#", title: "바람이 지나간 자리", author: "송지안", publisher: "들꽃", pubDate: "2023.06", price: 14000 },
  // 출처 변형(계약의 msw ISBN) — 9788912345678 은 DB · 예스24 출처. 아래 셋은 책 관리 창의 출처 한 줄 세 모양을 보이는 책
  { isbn13: "9788901000001", coverUrl: null, sourceLink: "#", title: "카카오에서 찾은 책", author: "문서영", publisher: "다람출판", pubDate: "2024.09", price: 13500 },
  { isbn13: "9788901000002", coverUrl: null, sourceLink: "#", title: "예스24에서 찾은 책", author: "남도훈", publisher: "새길", pubDate: "2025.02", price: 17000 },
  { isbn13: "9788901000003", coverUrl: null, sourceLink: "#", title: "출처 주소가 없는 책", author: "오가은", publisher: "한결", pubDate: "2023.12", price: 12000 },
  // 서재에 들어 있는 책(initialLibrary 가 읽는 중 · 평가 있음으로 넣는다) — 지난 평가 표시를 보이는 책 (book-card-past-rating · PQ-05)
  { isbn13: "9788901000020", coverUrl: null, sourceLink: "#", title: "접어 둔 페이지의 지도", author: "한유진", publisher: "나루", pubDate: "2024.04", price: 16800 },
  // 메모 모의 책(읽는 중 · 지울 값 없음) — 책 관리 창 메모 줄 네 모양을 보이는 책 (book-card-memos · reading-no-memo · reading-draft-only · memos-draft)
  { isbn13: "9788901000031", coverUrl: null, sourceLink: "#", title: "밑줄 긋는 오후", author: "정서윤", publisher: "여백", pubDate: "2024.08", price: 15000 },
  { isbn13: "9788901000032", coverUrl: null, sourceLink: "#", title: "아직 펼치지 않은 계절", author: "고민재", publisher: "서랍", pubDate: "2025.03", price: 14500 },
  { isbn13: "9788901000033", coverUrl: null, sourceLink: "#", title: "책갈피가 끼워진 자리", author: "윤세아", publisher: "오후", pubDate: "2023.10", price: 16000 },
  { isbn13: "9788901000034", coverUrl: null, sourceLink: "#", title: "읽다가 멈춘 문장들", author: "임도윤", publisher: "나지막", pubDate: "2024.12", price: 13800 },
  // 문장 모의 책(읽는 중 · 문장 2개 + 메모 1개) — 책 관리 창 기록 줄이 문장이 섞인 모습을 보이는 책 (book-card-quotes)
  { isbn13: "9788901000035", coverUrl: null, sourceLink: "#", title: "모모의 시간 도서관", author: "서해린", publisher: "느린 걸음", pubDate: "2025.05", price: 14200 },
];

const hashId = (id: string) => [...id].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** 출처 · 링크 모의값 — 서버가 저장해 내려주는 source · link(카카오 책 소개) · yes24Link(예스24 상품 페이지)를 흉내낸다 */
const kakaoUrl = (isbn: string) => `https://search.daum.net/search?w=bookpage&q=${isbn}`;
export const yes24Url = (isbn: string) => `https://www.yes24.com/Product/Goods/${100000000 + (hashId(isbn) % 800000000)}`;
type Origin = { source: string; link: string; yes24Link: string | null };
const ORIGIN_OVERRIDE: Record<string, Origin> = {
  // 카카오에서만 찾음 — 카카오 소개 링크 있음 · 예스24 링크 없음 (예스24 검색 구매 링크)
  "9788901000001": { source: "kakao", link: kakaoUrl("9788901000001"), yes24Link: null },
  // 예스24에서만 찾음
  "9788901000002": { source: "yes24", link: "", yes24Link: yes24Url("9788901000002") },
  // 카카오 출처이나 링크 없음 — 글자만 있는 출처 줄
  "9788901000003": { source: "kakao", link: "", yes24Link: null },
  // 살 책 중 예스24 상품 페이지가 없는 책 — 구매 링크가 예스24 검색으로 간다
  "97911942116444": { source: "kakao", link: kakaoUrl("97911942116444"), yes24Link: null },
};
const originOf = (isbn: string): Origin => ORIGIN_OVERRIDE[isbn] ?? { source: "yes24", link: kakaoUrl(isbn), yes24Link: yes24Url(isbn) };

const RECENT = ["97911942102742", "97911942108223", "97911942109596", "9788901000020", "97911942100009", "97911942110963", "97911942101372", "97911942112332", "97911942106854", "97911942104111", "97911942105484", "97911942116444", "97911942113702", "97911942115074"];
const rank = (id: string) => {
  const i = RECENT.indexOf(id);
  return i < 0 ? 99 : i;
};

/** 표지 대표색 — design/assets/2d-claude/src/covers/*.svg 의 바탕(주)색. 서버가 표지에서 뽑아 내려주는 값을 흉내낸다 */
const COVER_COLOR: Record<string, string> = {
  "forest-sentences": "#2F5D4A",
  "mind-map": "#D64545",
  "money-flow": "#0F4C5C",
  "night-library": "#1F2850",
  "old-star": "#3A2A6B",
  "quiet-time": "#EFE7DA",
  "sea-kitchen": "#F6DCBE",
  "slow-walk": "#FAFAF6",
  "space-child": "#FFF4E0",
  "summer-end": "#FAD2B8",
  "thought-garden": "#F4F1EA",
  "tiny-habits": "#FFD43B",
};
/** 표지가 없어 색을 못 뽑은 책 — 로고 책등 색 6색에서 ISBN 해시로 고정 배정 */
export const FALLBACK_COLORS = ["#E5484D", "#F5B83D", "#F28C38", "#2A2D31", "#2E5E4E", "#2E3866"];
const coverColorOf = (b: RawBook) => {
  const slug = b.coverUrl?.match(/\/([\w-]+)\.\w+$/)?.[1];
  return (slug && COVER_COLOR[slug]) || FALLBACK_COLORS[hashId(b.isbn13) % FALLBACK_COLORS.length];
};

const fromRaw = (b: RawBook): Book => ({
  id: b.isbn13,
  title: b.title,
  author: b.author,
  publisher: b.publisher,
  pubDate: b.pubDate,
  price: b.price,
  coverUrl: b.coverUrl,
  link: originOf(b.isbn13).link,
  source: originOf(b.isbn13).source,
  yes24Link: originOf(b.isbn13).yes24Link,
  ownership: null,
  status: null,
  format: null,
  rating: null,
  registeredAt: null,
  coverColor: coverColorOf(b),
});

/** 서재에 이미 있는 책 중 출처가 카카오인 책(검색어 「카카오서재」로만 나온다) — 서재 책 관리 창의 카카오 출처 줄을 보인다 */
export const KAKAO_OWNED: Book = {
  id: "9788901000010", title: "카카오로 가져온 서재 책", author: "허진아", publisher: "소담", pubDate: "2022.11", price: 14800, coverUrl: null,
  link: kakaoUrl("9788901000010"), source: "kakao", yes24Link: null,
  ownership: "own", status: "before", format: "paper", rating: null, registeredAt: "2025-09-12", coverColor: "#2E5E4E",
};

export const catalog: Book[] = [...raw.books, ...EXTRA].map(fromRaw);
const catalogMap = new Map(catalog.map((b) => [b.id, b]));
export const findCatalog = (id: string) => catalogMap.get(id) ?? null;

// 같은 날 여러 권 등록한 모습을 보이려고 두 날짜에 책을 모았다 (권수 · 금액 합계는 그대로 13권)
const SAME_DAY: Record<string, string> = { "97911942104111": "2025-10-19", "97911942100009": "2025-10-05", "97911942101372": "2025-10-05" };

/** 읽는 중 · 평가가 남은 내 종이책 1권 — 책 관리 창 past-rating-line · 목록 카드 past-rating-tag 를 보이는 모의 책 (PQ-05) */
const PAST_RATING_BOOK_ID = "9788901000020";

/** 모의 한 줄 평 — 읽음 · 없지만 읽음(쓸 수 있는 글) · 읽는 중(지난 한 줄 평) · 빌린 책(숨겨 둔 값) 네 모양 (design-rules 1-13 · policy-matrix A-4a) */
export const ONE_LINERS: Record<string, { oneLiner: string; rating?: Book["rating"] }> = {
  // 읽음 · 한 줄에 들어가는 짧은 글
  "97911942109596": { oneLiner: "나를 돌아보게 만든 문장이 많았다" },
  // 없지만 읽음 · 50자 — 낱말 경계에서 끝나는 문장 (360 검색 카드는 두 줄에서 말줄임 · 375 이상은 다 보임)
  "97911942112332": { oneLiner: "문장이 담백하고 인물이 오래 남아 다음 권도 꼭 읽고 싶고 두고두고 곁에 두고 싶은 책이다" },
  // 읽는 중(밤의 도서관) · 지난 한 줄 평 (고칠 수 없음 · 목록 표시 없음)
  "97911942100009": { oneLiner: "걷는 속도로 읽으니 문장이 오래 남았다" },
  // 빌린 책 · 숨겨 둔 평가 + 한 줄 평 (내 책으로 돌아오면 되살아남 · 반납 기록 단계가 채워진 채 열린다)
  "97911942105484": { oneLiner: "여름이 끝날 때 다시 꺼내 읽고 싶다", rating: "difficult" },
};

export const MEMO_BOOK = {
  /** 읽는 중 · 메모 3개 (book-card-memos) */ memos: "9788901000031",
  /** 읽는 중 · 메모 0개 (book-card-reading-no-memo) */ none: "9788901000032",
  /** 읽는 중 · 메모 0개 + 새 메모 쓰던 글 (book-card-reading-draft-only) */ draftOnly: "9788901000033",
  /** 읽는 중 · 메모 2개 + 쓰던 글 (book-card-memos-draft) */ memosDraft: "9788901000034",
  /** 읽는 중 · 문장 2개 + 메모 1개 (book-card-quotes) */ quotes: "9788901000035",
  /** 읽기 전 · 지난 메모 2개 (book-card-past-memos) */ past: "97911942108223",
  /** 빌린 책 · 대여중 · 메모 2개 (book-card-borrowed-memos) */ borrowed: "97911942105484",
};
const MEMO_BOOK_IDS = [MEMO_BOOK.memos, MEMO_BOOK.none, MEMO_BOOK.draftOnly, MEMO_BOOK.memosDraft, MEMO_BOOK.quotes];

const withOneLiners = (b: Book): Book => {
  const o = ONE_LINERS[b.id];
  return o ? { ...b, oneLiner: o.oneLiner, ...(o.rating ? { rating: o.rating } : {}) } : b;
};

export const initialLibrary = (): Book[] => [
  ...raw.userBooks
    .map((u): Book => ({
      ...catalogMap.get(u.isbn13)!,
      ownership: u.ownership as Ownership,
      status: u.status as Book["status"],
      format: u.format as Book["format"],
      rating: u.rating as Book["rating"],
      registeredAt: SAME_DAY[u.isbn13] ?? u.registeredAt,
    })),
  { ...catalogMap.get(PAST_RATING_BOOK_ID)!, ownership: "own", status: "reading", format: "paper", rating: "difficult", registeredAt: "2025-06-14" } satisfies Book,
  // 메모 모의 책 — 읽는 중 · 형식 종이책(책 관리 창이 늘 보이는 값 · 사고 싶은 책으로 바꾸면 합친 한 문장 토스트 · design-rules 1-15 I · rv-174)
  ...MEMO_BOOK_IDS.map((id, i): Book => ({ ...catalogMap.get(id)!, ownership: "own", status: "reading", format: "paper", rating: null, registeredAt: `2025-0${i + 3}-1${i + 1}` })),
]
  .map(withOneLiners)
  .sort((a, b) => rank(a.id) - rank(b.id));

type Db = {
  library: Book[];
  /** 이 계정의 등록 이력 — 지금 0권이어도 한 번이라도 등록했다면 true (실제 모드는 user_book_events 로 판정) */
  hadHistory: boolean;
  view: { tab: TabId; filter: FilterId | null; scrolled: boolean; record?: boolean; scrollAt?: number; navHidden?: boolean };
  lastQuery: string;
  searchPick: string[];
  touched: string[];
  queue: Book[];
  register: Pick<RegisterSession, "camera" | "pendingIsbn" | "phase" | "bulkCount" | "bulkSkipped" | "bulkBatchId">;
  /** 일괄 등록 묶음 — 되돌리기는 묶음 번호로만 · 이미 되돌린 묶음이면 아무것도 하지 않는다 (PQ-13). addedIds = 새로 넣은 책(이미 있어 건너뛴 책은 없음) · firstBefore = 그 등록이 첫 등록이었는가 (PQ-19) */
  bulks: { id: string; addedIds: string[]; firstBefore: boolean; undone: boolean }[];
  removed: Book[];
  historySelected: string | null;
  auth: AuthSession;
  /** 로그인한 세션이 있는가 — 로그아웃 · 탈퇴 뒤에는 보호된 응답이 401 */
  session: boolean;
  me: Me;
  feedback: { text: string; sent: boolean };
  /** 메모 — 사고 싶은 책으로 바꾼 책의 메모는 지우지 않고 숨겨 둔다(목록 · 개수에서만 빠진다) */
  memos: Memo[];
  /** 안 읽고 반납으로 함께 내려간 메모 — 되돌리면 돌아온다 */
  removedMemos: Memo[];
  /** 주소(?state=)로 연 메모 화면의 시작 책 · 입력 */
  memoContext: MemoContext;
  /** 히스토리가 처음 열 보기 — 모의 시나리오(memos*)가 「메모」 보기로 시작할 때만 memos */
  historyView: "records" | "memos";
  /** history scrolled — 응답이 알려 주는 시작 자리 */
  historyScroll?: "year-row";
  /** 문장 사진 인식 — 한도 · 처음 쓸 때 · 카메라 권한 · 보낸 뒤 한도 (모의 · 시나리오가 정한다) */
  quote: { limit: boolean; firstUse: boolean; camera: "ready" | "denied"; afterSend: boolean };
};

const fresh = (): Db => ({
  library: initialLibrary(),
  hadHistory: true,
  view: { tab: "own", filter: null, scrolled: false },
  lastQuery: "",
  searchPick: [],
  touched: [],
  queue: [],
  register: { camera: "ready", pendingIsbn: null, phase: "scan", bulkCount: 0 },
  bulks: [],
  removed: [],
  historySelected: null,
  auth: { status: "signed-out", provider: null },
  session: true,
  me: { name: "민지", provider: "kakao" },
  feedback: { text: "", sent: false },
  memos: initialMemos(),
  removedMemos: [],
  memoContext: { bookId: MEMO_BOOK.memos, sort: "recent" },
  historyView: "records",
  quote: { limit: false, firstUse: false, camera: "ready", afterSend: false },
});



/** 서재 · 대기 · 히스토리 · 검색 기록이 비어 있는 새 계정의 데이터 (가입 · 탈퇴 뒤) */
export const emptyAccount = (): Partial<Db> => ({
  library: [],
  hadHistory: false,
  view: { tab: "own", filter: null, scrolled: false },
  lastQuery: "",
  searchPick: [],
  touched: [],
  queue: [],
  register: { camera: "ready", pendingIsbn: null, phase: "scan", bulkCount: 0 },
  bulks: [],
  removed: [],
  historySelected: null,
  feedback: { text: "", sent: false },
  memos: [],
  removedMemos: [],
});

/** 시나리오가 데이터를 바꿔 시작할 때 처음 값으로 되돌린다 */
export function resetDb(patch: Partial<Db> = {}) {
  Object.assign(db, fresh(), patch);
  seedDrafts();
}

/** 이 기기의 쓰던 메모 모의 데이터 — 책 관리 창 메모 줄 네 모양(쓰던 메모 · 「쓰던 글」 표시)이 보이는 책 둘 */
export function seedDrafts(extra?: () => void) {
  draftStore.batch(() => {
    draftStore.clearAll();
    draftStore.put(MEMO_BOOK.draftOnly, draftStore.NEW, { body: "아직 읽기 시작한 부분이 짧아서\n생각이 정리되면 다시 적을 것", page: "", updatedAt: ago(1, 22) });
    draftStore.put(MEMO_BOOK.memosDraft, draftStore.NEW, { body: "결말에서 다시 처음으로 돌아가는 구성이 좋았다", chapter: "프롤로그", page: "201", updatedAt: ago(2, 22) });
    extra?.();
  });
}

// ── 메모 모의 데이터 ──
const ago = (days: number, hour = 21) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 10, 0, 0);
  return d.toISOString();
};
export const memoAgo = ago;
// 오늘 쓴 모의 메모는 지금 − n분으로 심는다 — 방금 저장한 카드가 늘 맨 위에 서게(rv-173 · 캡처 시각과 상관없이)
const mk = (bookId: string, n: number, body: string, page: number | null, days: number, chapter: string | null = null): Memo => ({ id: `m-${bookId.slice(-3)}-${n}`, bookId, body, chapter, page, writtenAt: days === 0 ? new Date(Date.now() - (n + 1) * 60_000).toISOString() : ago(days, 9 + n) });
/** 1,000자에 가까운 긴 메모 (long-memo) — 5줄 접힘 · 더보기 */
export const LONG_BODY = Array.from({ length: 20 }, (_, i) => `${i + 1}장 끝에서 주인공이 창문을 열어 둔 장면을 한참 들여다보았다. 아무 말도 하지 않는데 그 방의 공기가 그대로 전해졌고, 나는 내가 놓쳐 온 작은 순간들을 하나씩 떠올렸다.`).join(" ").slice(0, 980);
export const initialMemos = (): Memo[] => [
  mk(MEMO_BOOK.memos, 1, "첫 문장이 오래 남는다. 천천히 읽어야 하는 책이라는 생각이 들어서 하루에 한 장만 읽기로 했다", null, 0, "2장"),
  mk(MEMO_BOOK.memos, 2, "표지가 마음에 들어서 샀는데 첫 장부터 좋다", null, 1, "1장"),
  mk(MEMO_BOOK.memos, 3, "3부에서 시간이 뒤섞이는 부분은 메모해 두고 다시 읽을 것.\n인물 관계도를 그려 보면 이해가 쉬울 듯하다. 특히 동생이 등장하는 장면의 대사가 앞부분의 장면과 겹친다.", null, 3, "10장"),
  mk(MEMO_BOOK.memos, 4, "걷는 속도로 읽으니 문장이 달라 보인다", 45, 6, "3장"),
  mk(MEMO_BOOK.memos, 5, "작가의 말을 먼저 읽을 걸 그랬다", 20, 9, "프롤로그"),
  mk(MEMO_BOOK.memos, 6, "친구에게 빌려주고 싶은 책. 돌려받으면 이 페이지부터 다시 읽자", null, 12),
  // 메모 모아 보기 — 한 책의 메모가 8개이고 중간(7번째)의 긴 본문이 피드에서 말줄임되는 카드(memo-feed-card-deep) · 누르면 그 책 목록 중간으로 스크롤된다 (사전 점검 54 pc-141)
  mk(MEMO_BOOK.memos, 7, "2부 도입의 긴 독백은 한 번에 읽지 말고 소리 내어 천천히 읽어 볼 것. 인물이 같은 말을 되풀이하는 이유가 뒤에서야 풀리는데, 그 부분을 미리 알고 다시 읽으면 처음에 지나쳤던 문장들이 전혀 다른 뜻으로 들린다", 120, 15, "7장 오래 남는 문장 모아 보기 노트"),
  mk(MEMO_BOOK.memos, 8, "책날개의 작가 소개가 본문보다 길다", null, 22, "서문"),
  // 위치 순(챕터별로 모음) 확인용 — 같은 챕터인데 쪽수가 없는 메모 · 챕터 없이 쪽수만 있는 메모 · 쪽수까지 같은 두 메모(최근 고친 순) · 가장 오래된 순으로 심어 앞 8개의 순서(피드 중간 카드)를 바꾸지 않는다
  mk(MEMO_BOOK.memos, 9, "같은 장 안에서 인물 이름이 두 번 바뀌어 표시해 두었다", null, 25, "3장"),
  mk(MEMO_BOOK.memos, 10, "여기서부터 문장이 짧아진다", 80, 27, "4장"),
  mk(MEMO_BOOK.memos, 11, "앞 장의 복선이 이 장에서 이어진다", 80, 28, "4장"),
  // 그해가 아닌 메모 하나 — 목록 날짜가 연도를 붙여 「2025.12.14」 꼴로 보인다 (design-rules 0-9d)
  { id: "m-031-12", bookId: MEMO_BOOK.memos, body: "쪽수만 적어 둔 메모, 이 부분은 다시 읽어 볼 것", chapter: null, page: 60, writtenAt: new Date(2025, 11, 14, 21, 10).toISOString() },
  mk(MEMO_BOOK.memosDraft, 1, "바다 장면이 나올 때마다 소리가 들리는 것 같다", 33, 2, "1장"),
  mk(MEMO_BOOK.memosDraft, 2, "결말을 알고 다시 읽으면 처음 장면이 달리 읽힌다", 201, 5, "프롤로그"),
  mk(MEMO_BOOK.past, 1, "읽기 전에 서점에서 훑어본 목차가 인상적이었다", null, 20),
  mk(MEMO_BOOK.past, 2, "추천받은 이유를 다 읽고 나서 다시 적어 보기", 7, 30),
  mk(MEMO_BOOK.borrowed, 1, "빌린 책이라 접지 않고 포스트잇으로 표시했다", 64, 4, "5장"),
  mk(MEMO_BOOK.borrowed, 2, "반납 전에 이 문단은 옮겨 적어 둘 것", 98, 8, "4장"),
  // 문장 모의 책 — 문장 2개(하나는 내 생각이 붙음) + 메모 1개
  { id: "q-035-1", bookId: MEMO_BOOK.quotes, kind: "quote", body: "시간은 쓰는 사람의 손에서만 길이를 갖는다.", thought: "하루를 어떻게 쓸지부터 적어 보기", chapter: "1장", page: 31, writtenAt: ago(1, 20) },
  { id: "q-035-2", bookId: MEMO_BOOK.quotes, kind: "quote", body: "빌려 온 시간이 아니라 남겨 둔 시간이 우리를 만든다.", thought: null, chapter: null, page: 58, writtenAt: ago(3, 20) },
  mk(MEMO_BOOK.quotes, 1, "도서관 장면이 나오는 장은 소리 내어 읽어 봐도 좋겠다", 64, 6, "2장"),
  // 한 줄 평 + 메모를 함께 가진 없지만 읽음 책(「기록 있음」 필터의 「둘 다」 · 히스토리 date-selected 의 첫 책은 아니어야 wish-undo-toast 표지가 그대로다) · 사고 싶은 책으로 숨겨 보관 중인 메모(필터 · 모아 보기에 나오지 않는다)
  mk("97911942112332", 1, "읽고 나서 한참 뒤에야 마지막 장면의 뜻이 와 닿았다", 301, 3),
  mk("97911942113702", 1, "사고 싶은 책으로 바꾸기 전에 적어 둔 메모", 18, 40),
];

/**
 * 히스토리 「메모」 보기 · 메모가 많을 때 — 월 머리 4개(해가 바뀌는 달 포함) · 같은 책 · 같은 달 묶음(날짜가 달라도 한 묶음) · 끼어든 같은 책 · 5개 이상 묶음(앞 3줄 + 「3개 더 보기」) ·
 * 지난 메모 묶음 · 10월에 쓰고 11월에 고친 메모 (design-rules 0-8 · 0-9a · screens.json history.purpose [메모가 많을 때] (8) · [메모 사용성 QA 수정] (g0) (g)).
 * 오늘 쓴 묶음만 지금 − n분이고 나머지는 날짜가 고정이다 — 캡처마다 월 · 묶음 구조가 같다. 시각은 모두 처음 쓴 시각(writtenAt)이다.
 * 맨 위 묶음(오늘 · 한 날 · 책 M 3줄)은 쓴 순서와 장 순서가 다르다(5장 · 1장 · 3장) — 태블릿에서 눌러 위치 순으로 열면 누른 메모가 맨 위가 아닌 자리에서 강조된다 (g0).
 * 그 아래 (g): ① 제목이 긴 책의 여러 날 묶음(3줄 · 11.25–11.29 · 위치 없는 줄 · 긴 챕터 줄) ② 책 M 의 6줄 묶음(여러 날 · 4번째 줄이 한 줄을 넘는 길이) ③ 같은 날 묶음(맨 위 · 빌린 책)
 * ④ 사이에 낀 다른 책 때문에 끊긴 같은 책 두 묶음(10월) ⑤ 같은 책이 다른 달(9월 · 2025년 12월)에 쓴 메모 · 지난 메모 + 여러 날(Badge 와 범위 날짜가 한 머리에).
 * first · past · deep 줄은 접히지 않는 앞 3줄 안에 있다(숨은 요소를 눌러 겹침 열기가 실패하지 않게).
 */
const at = (y: number, m: number, d: number, h: number, min = 0) => new Date(y, m - 1, d, h, min).toISOString();
const ago_min = (n: number) => new Date(Date.now() - n * 60_000).toISOString();
const fm = (id: string, bookId: string, body: string, chapter: string | null, page: number | null, writtenAt: string, editedAt?: string): Memo => ({ id, bookId, body, chapter, page, writtenAt, ...(editedAt ? { editedAt } : {}) });
/** 제목이 38자인 책(읽음) — 범위 머리에서 제목이 날짜 폭만큼 먼저 말줄임되는 모습 */
export const LONG_TITLE_BOOK = "97911942110963";
export const feedMemos = (): Memo[] => {
  const M = MEMO_BOOK.memos;
  const D = MEMO_BOOK.memosDraft;
  const R = "97911942112332";
  const L = LONG_TITLE_BOOK;
  return [
    // 오늘 · 책 M 3줄(한 날) — 가장 최근 묶음(memo-feed-group-head) · 맨 위 줄(memo-feed-card-first) · 쓴 순서(5장 · 1장 · 3장)와 장 순서가 다르다
    fm("mf-031-1", M, "첫 문장이 오래 남는다. 천천히 읽어야 하는 책이라는 생각이 들어서 하루에 한 장만 읽기로 했다", "5장", null, ago_min(2)),
    fm("mf-031-2", M, "표지가 마음에 들어서 샀는데 첫 장부터 좋다", "1장", null, ago_min(3)),
    fm("mf-031-3", M, "3부에서 시간이 뒤섞이는 부분은 메모해 두고 다시 읽을 것.\n인물 관계도를 그려 보면 이해가 쉬울 듯하다. 특히 동생이 등장하는 장면의 대사가 앞부분의 장면과 겹친다.", "3장", null, ago_min(4)),
    // ① 제목이 긴 책 3줄 · 세 날(11.29 · 11.27 · 11.25) — 첫 여러 날 묶음(memo-feed-group-multiday) · 줄 메타에 쓴 날 · 위치 없는 줄은 날짜만 · 긴 챕터는 말줄임
    fm("mf-963-1", L, "마흔 가지 방법 중 첫 번째는 아침에 십 분 일찍 일어나는 것이다. 해 보니 하루의 속도가 달라진다", "1부 느리게 읽는 사람들의 첫 번째 장", 88, at(2026, 11, 29, 21, 30)),
    fm("mf-963-2", L, "숨을 고르는 시간을 일정에 넣으라는 말이 오래 남는다", "2장", 134, at(2026, 11, 27, 22, 0)),
    fm("mf-963-3", L, "표지 안쪽의 짧은 글을 먼저 읽고 시작했다", null, null, at(2026, 11, 25, 20, 40)),
    // 11월 24일 · 메모 1개 묶음(줄 사이 선 없음)
    fm("mf-034-1", D, "바다 장면이 나올 때마다 소리가 들리는 것 같다", "1장", 33, at(2026, 11, 24, 20, 30)),
    // ② 책 M 6줄 · 여러 날(11.12–11.23) — 5개 이상이라 앞 3줄 + 「3개 더 보기」 · 2번째 줄이 그 책 목록 중간에 오는 긴 메모(memo-feed-card-deep) · 4번째 줄은 한 줄을 넘는 길이(힌트 말줄임)
    fm("mf-031-4", M, "걷는 속도로 읽으니 문장이 달라 보인다", "3장", 45, at(2026, 11, 23, 22, 10)),
    fm("mf-031-5", M, "2부 도입의 긴 독백은 한 번에 읽지 말고 소리 내어 천천히 읽어 볼 것. 인물이 같은 말을 되풀이하는 이유가 뒤에서야 풀리는데, 그 부분을 미리 알고 다시 읽으면 처음에 지나쳤던 문장들이 전혀 다른 뜻으로 들린다", "7장 오래 남는 문장 모아 보기 노트", 120, at(2026, 11, 21, 21, 40)),
    fm("mf-031-6", M, "작가의 말을 먼저 읽을 걸 그랬다", "프롤로그", 20, at(2026, 11, 19, 21, 20)),
    fm("mf-031-7", M, "친구에게 빌려주고 싶은 책. 돌려받으면 이 페이지부터 다시 읽자. 밑줄 친 문장들을 따로 옮겨 적어 두었다가 다음 모임에서 같이 이야기해 보면 좋겠다", "2장", null, at(2026, 11, 17, 21, 0)),
    fm("mf-031-8", M, "책날개의 작가 소개가 본문보다 길다", "서문", null, at(2026, 11, 14, 20, 30)),
    fm("mf-031-9", M, "같은 장 안에서 인물 이름이 두 번 바뀌어 표시해 두었다", "3장", null, at(2026, 11, 12, 20, 10)),
    // 11월 11일 · 빌린 책 2줄(한 날)
    fm("mf-105-1", MEMO_BOOK.borrowed, "빌린 책이라 접지 않고 포스트잇으로 표시했다", "5장", 64, at(2026, 11, 11, 21, 50)),
    fm("mf-105-2", MEMO_BOOK.borrowed, "반납 전에 이 문단은 옮겨 적어 둘 것", "4장", 98, at(2026, 11, 11, 21, 10)),
    // 11월 9일 · 11월 6일 · 읽기 전 책 2줄 — 지난 메모 묶음(memo-feed-card-past) · 지난 메모 Badge 와 범위 날짜가 한 머리에
    fm("mf-223-1", MEMO_BOOK.past, "읽기 전에 서점에서 훑어본 목차가 인상적이었다", null, null, at(2026, 11, 9, 15, 20)),
    fm("mf-223-2", MEMO_BOOK.past, "추천받은 이유를 다 읽고 나서 다시 적어 보기", null, 7, at(2026, 11, 6, 15, 5)),
    // 10월 30일 · 책 M → 책 R → 책 M — 같은 책이 사이에 끼어 따로 묶인다
    fm("mf-031-10", M, "앞 장의 복선이 이 장에서 이어진다", "4장", 80, at(2026, 10, 30, 21, 30)),
    fm("mf-332-1", R, "읽고 나서 한참 뒤에야 마지막 장면의 뜻이 와 닿았다", null, 301, at(2026, 10, 30, 21, 0)),
    fm("mf-031-11", M, "쪽수만 적어 둔 메모, 이 부분은 다시 읽어 볼 것", null, 60, at(2026, 10, 30, 20, 30)),
    // 10월 14일에 쓰고 11월 20일에 고친 메모 — 10월 묶음에 그대로 있다(memo-feed-card-month2)
    fm("mf-034-2", D, "결말을 알고 다시 읽으면 처음 장면이 달리 읽힌다", "프롤로그", 201, at(2026, 10, 14, 20, 0), at(2026, 11, 20, 22, 30)),
    // 9월 · 해가 바뀌는 달
    fm("mf-031-12", M, "문장 사이의 여백이 책값의 반은 한다", "5장", 130, at(2026, 9, 18, 21, 15)),
    fm("mf-031-13", M, "작년 연말에 시작한 책이라 아직 표시가 많이 남아 있다", "1장", 12, at(2025, 12, 28, 22, 0)),
    // 먼 달 — 피드 첫 쪽(24개) 밖에 있는 2025년 3월(달 목록 시트의 「안 불러온 달」 · memo-month-row-far) · 2025년 6월은 첫 쪽 끝에 걸쳐 이미 불러온 달이다 (screens.json history.purpose (7) (12))
    fm("mf-332-2", R, "그해 여름에 처음 이 책을 펼쳤다", null, 15, at(2025, 6, 21, 20, 0)),
    fm("mf-031-14", M, "처음 읽은 날에는 문장보다 표지가 먼저 눈에 들어왔다", "1장", 9, at(2025, 3, 22, 21, 0)),
    fm("mf-031-15", M, "봄에 시작해서 한 해를 넘겨 읽게 될 줄은 몰랐다", "서문", null, at(2025, 3, 15, 21, 30)),
    fm("mf-332-3", R, "빌려 읽다가 결국 한 권을 사 두었다", null, null, at(2025, 3, 8, 19, 40)),
    fm("mf-034-3", D, "연초에 시작한 책이라 첫 장에 접어 둔 자리가 많다", "1장", 21, at(2025, 3, 5, 21, 10)),
    fm("mf-031-16", M, "서문을 두 번 읽고 나서야 본문으로 넘어갔다", "서문", 6, at(2025, 3, 2, 20, 0)),
    fm("mf-332-4", R, "겨울 끝에 읽기 시작한 책이라 손이 시렸던 기억이 난다", null, 48, at(2025, 2, 24, 19, 30)),
    fm("mf-031-17", M, "처음 두 장은 천천히 읽는 것이 맞다", "1장", 18, at(2025, 2, 10, 21, 20)),
    fm("mf-034-4", D, "새해 첫 주에 펼친 책 한 줄 메모", null, null, at(2025, 1, 20, 22, 0)),
    // 사고 싶은 책으로 숨겨 보관 중인 메모 — 모아 보기에 나오지 않는다
    fm("mf-377-1", "97911942113702", "사고 싶은 책으로 바꾸기 전에 적어 둔 메모", null, 18, at(2026, 9, 2, 12, 0)),
  ];
};

/**
 * 메모 찾기 모의 데이터 — 모아 보기 데이터에 찾기 확인용 메모를 더한다 (screens.json history.purpose [메모 찾기] (7)).
 * 「문장」 = 여러 달(11월 · 10월 · 9월 · 2025년 3월) · 여러 책에 걸림 · 11월 책 M 묶음(3개) · 책 제목에서만 걸리는 책(「읽다가 멈춘 문장들」) ·
 * 「문장 노트」 = 낱말이 본문 앞 · 뒤에 흩어진 긴 메모(조각) + 챕터 뒤쪽에서 걸리는 메모 · 「서점」 = 지난 메모(읽기 전 책) 포함.
 */
export const searchExtras = (): Memo[] => {
  const M = MEMO_BOOK.memos;
  const L = LONG_TITLE_BOOK;
  return [
    // 「문장 노트」 — 짧은 줄 (첫 줄이 된다) · 본문 앞 · 뒤에 낱말이 흩어진 긴 줄(조각 · AND) · 챕터 뒤쪽에서만 걸리는 줄
    fm("sx-short", M, "노트에 옮겨 적은 문장은 모두 다시 읽어 볼 것", "4장", 66, at(2026, 11, 28, 21, 0)),
    fm("sx-and", L, "노트 첫 장에 적어 둔 물음은 책을 덮을 때까지 계속 이어졌다. 처음에는 대수롭지 않게 넘겼던 대목이 두 번째 장에서 다른 얼굴로 다시 나타났고, 세 번째 장에서는 인물들이 서로 다른 말로 같은 이야기를 되풀이했다. 그렇게 여러 장을 지나 마지막 장에 이르러서야 그 물음의 답이 한 문장으로 정리되었다는 것을 알게 되었다", "3장", 201, at(2026, 11, 19, 22, 30)),
    // 찾은 낱말(노트 · 문장)이 모두 본문 맨 뒤에서야 나온다 — 어떤 폭에서도 3줄 밖이라 조각으로 보인다(memo-search-card-long · 첫 낱말 기준)
    fm("sx-late", MEMO_BOOK.borrowed, "빌린 책이라 반납 날짜가 정해져 있어서 하루에 읽을 분량을 먼저 나눠 두었다. 앞부분은 설명이 길어서 속도가 나지 않았지만 중반부터는 장면이 빠르게 넘어가서 한 번 펼치면 쉽게 덮을 수 없었다. 인물이 같은 길을 세 번 걷는 대목에서는 걸음마다 달라지는 기분을 따라가느라 한참 걸렸다. 반납하기 전에 노트에 옮겨 적어 둘 한 문장을 마지막으로 골랐다", "9장", 301, at(2026, 11, 18, 21, 15)),
    fm("sx-chapter", L, "아침에 일어나 처음 한 장을 천천히 읽었다", "7부 느리게 읽는 사람들이 서로에게 건네는 문장 모음", 245, at(2026, 11, 13, 21, 40)),
    // 「서점」 — 읽기 전 책(지난 메모) 줄과 같이 나오는 보통 줄
    fm("sx-bookstore", M, "서점에서 사 온 책이라 겉표지에 영수증이 그대로 끼워져 있다", null, null, at(2026, 11, 27, 20, 0)),
  ];
};

/**
 * 모아 보기 · 오래 · 많이 쓴 경우(memos-many-years) — 고정 시드로 4년치 약 1,500개 · 책 약 120권 · 제목 길이 섞임 (screens.json history.purpose (16)).
 * 해마다 달 수를 섞고(2023 10~12월 · 2024 · 2025 12달 · 2026 1~11월) 달마다 메모 수 편차(1~100대). 이 시나리오에서만 만든다(다른 상태가 느려지지 않게).
 */
export const manyYears = (): { books: Book[]; memos: Memo[] } => {
  let seed = 20261130;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const base = catalogMap.get(MEMO_BOOK.memos)!;
  const words = ["달빛", "서점", "아침", "바람", "정원", "도시", "기억", "문장", "여름", "겨울", "골목", "바다", "별", "나무", "편지", "계절"];
  const books: Book[] = Array.from({ length: 120 }, (_, i) => {
    const a = words[i % words.length];
    const b = words[(i * 7 + 3) % words.length];
    const long = i % 4 === 0;
    const title = long ? `${a}이 지나간 자리에서 ${b}을 다시 읽는 사람들의 긴 이야기 ${i + 1}` : i % 3 === 0 ? `${a}의 ${b}` : `${a}과 ${b}의 하루 ${i + 1}`;
    return { ...base, id: `97900000${String(i).padStart(5, "0")}`, title, ownership: "own", status: "reading", format: "paper", rating: null, registeredAt: "2023-09-20", memoCount: 0 } as Book;
  });
  const memos: Memo[] = [];
  const months: [number, number][] = [];
  for (let m = 10; m <= 12; m++) months.push([2023, m]);
  for (let y = 2024; y <= 2025; y++) for (let m = 1; m <= 12; m++) months.push([y, m]);
  for (let m = 1; m <= 11; m++) months.push([2026, m]);
  let n = 0;
  for (const [y, m] of months) {
    const count = 1 + Math.floor(Math.pow(rnd(), 2) * 115);
    // 가장 오래된 해(2023)는 한 달 3개 안팎으로 짧게 — 목록 끝 짧은 해(pc-218)
    const c = y === 2023 ? 1 + Math.floor(rnd() * 3) : count;
    for (let k = 0; k < c; k++) {
      const book = books[Math.floor(rnd() * books.length)];
      const day = 1 + Math.floor(rnd() * 27);
      const writtenAt = new Date(y, m - 1, day, 9 + Math.floor(rnd() * 13), Math.floor(rnd() * 60)).toISOString();
      memos.push({ id: `my-${++n}`, bookId: book.id, body: `${y}년 ${m}월에 남긴 ${k + 1}번째 메모. 책의 한 장면이 오래 남아서 적어 둔다`, chapter: rnd() < 0.5 ? `${1 + Math.floor(rnd() * 12)}장` : null, page: rnd() < 0.5 ? 1 + Math.floor(rnd() * 400) : null, writtenAt });
    }
  }
  return { books, memos };
};

export const today = () => "2026-11-09";
export const withoutIds = (ids: string[]) => initialLibrary().filter((b) => !ids.includes(b.id));
export const QUEUE_IDS = ["97911942113702", "97911942115074", "97911942116444"];

export const db: Db = fresh();

// ── 문장 모의 데이터 — 책 속 문장처럼 보이게 쓴 짧은 글(저작물을 옮기지 않았다) ──
const qk = (bookId: string, n: number, text: string, thought: string | null, page: number | null, days: number, chapter: string | null = null): Memo => ({
  id: `q-${bookId.slice(-3)}-${n}`,
  bookId,
  kind: "quote",
  body: text,
  thought,
  chapter,
  page,
  writtenAt: days === 0 ? new Date(Date.now() - (n + 1) * 60_000 - 30_000).toISOString() : ago(days, 11 + n),
});
/** 문장 5.5개 — 한 줄 · 내 생각 붙은 것 · 5줄을 넘는 긴 것 · 지난 기록 · 숨은 문장(문장 칸에 글이 있는 메모) */
export const LONG_QUOTE =
  "걷는다는 것은 앞으로 나아가는 일이기 전에 지금 서 있는 자리를 알아 가는 일이다. 같은 길도 아침과 저녁의 얼굴이 다르고, 어제 지나친 가게가 오늘은 문득 눈에 들어온다. 그러니 서두를 까닭이 없다. 느리게 걷는 사람은 길 위에서 더 많은 것을 읽고, 읽은 것을 오래 기억한다. 책을 읽는 일도 그와 크게 다르지 않아서, 한 줄을 두 번 읽는 사람이 한 쪽을 훑는 사람보다 멀리 간다.";
export const quoteMemos = (): Memo[] => [
  qk(MEMO_BOOK.memos, 1, "좋은 문장은 읽는 사람의 시간을 조금 늦춘다.", "늦춰 읽으라는 말로 들렸다", 45, 0, "3장"),
  qk(MEMO_BOOK.memos, 2, "아무리 먼 길도 한 걸음부터 시작한다는 말은 너무 흔해서, 오히려 아무도 믿지 않는다.", null, 52, 2, "3장"),
  qk(MEMO_BOOK.memos, 3, "책장을 덮고 나서야 처음 읽은 줄의 뜻이 보였다.", "마지막 장을 읽고 다시 처음으로", null, 5),
  qk(MEMO_BOOK.memos, 4, LONG_QUOTE, "이 단락은 소리 내어 읽어 보기", 88, 8, "7장"),
  qk(MEMO_BOOK.past, 1, "읽기 전에 서점 한구석에서 펼친 쪽의 첫 문장이 오래 남았다.", null, 11, 14),
];
/** 문장이 섞인 목록의 시드 — 책 M 의 메모 사이에 문장을 끼운다 */
export const withQuotes = (): Memo[] => [...initialMemos(), ...quoteMemos()];
/** 히스토리 모아 보기 — 문장 몇 개를 최근 묶음 안에 섞는다 (한 묶음에 메모와 문장이 함께) */
export const feedQuotes = (): Memo[] => [
  { ...qk(MEMO_BOOK.memos, 21, "좋은 문장은 읽는 사람의 시간을 조금 늦춘다.", "늦춰 읽으라는 말로 들렸다", 45, 0, "3장"), id: "qf-031-1", writtenAt: ago_min(2) },
  { ...qk(MEMO_BOOK.memos, 22, "아무리 먼 길도 한 걸음부터 시작한다는 말은 너무 흔해서, 오히려 아무도 믿지 않는다.", null, 52, 0, "3장"), id: "qf-031-2", writtenAt: ago_min(4) },
  { ...qk(MEMO_BOOK.memosDraft, 23, "결말을 아는 사람만이 처음 장면을 두 번 읽는다.", null, 201, 3, "프롤로그"), id: "qf-034-1", writtenAt: at(2026, 12, 15, 20, 30) },
  { ...qk(MEMO_BOOK.borrowed, 24, "반납하기 전에 옮겨 적은 문단은 내 것이 된다.", "빌린 책이라 더 천천히 읽었다", 98, 9, "4장"), id: "qf-105-1", writtenAt: at(2026, 11, 10, 22, 5) },
];
