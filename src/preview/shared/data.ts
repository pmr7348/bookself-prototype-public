// 시안용 임시 문구 · 목 데이터는 design/assets/mock-data/books.json (가짜 책 13권 · 표지 public/mock/covers)
import raw from "../../../design/assets/mock-data/books.json";

export type Ownership = "own" | "borrowed" | "wish";
export type Status = "before" | "reading" | "done" | "read_not_owned" | "renting" | "returned_read" | "returned_unread" | null;
export type Rating = "good" | "difficult" | "bad" | null;
export type Format = "paper" | "ebook" | null;

export type Book = {
  id: string;
  title: string;
  author: string;
  publisher: string;
  pubDate: string;
  price: number;
  coverUrl: string | null;
  ownership: Ownership;
  status: Status;
  format: Format;
  rating: Rating;
  registeredAt: string;
};

const byIsbn = new Map(raw.books.map((b) => [b.isbn13, b]));

/**
 * 시안용 목 정렬 = 「최근 변경순」 (앱이 마지막으로 만진 책이 위로).
 * 평가한 책 · 표지 없음 · 긴 제목이 첫 화면에 보이도록 정했다 — 목 데이터 파일은 건드리지 않는다.
 */
const RECENT = ["97911942102742", "97911942108223", "97911942109596", "97911942100009", "97911942110963", "97911942101372", "97911942112332", "97911942106854", "97911942104111", "97911942105484", "97911942113702", "97911942115074", "97911942116444"];
const rank = (id: string) => {
  const i = RECENT.indexOf(id);
  return i < 0 ? 99 : i;
};

export const BOOKS: Book[] = raw.userBooks
  .map((u) => {
    const b = byIsbn.get(u.isbn13)!;
    return {
      id: u.isbn13,
      title: b.title,
      author: b.author,
      publisher: b.publisher,
      pubDate: b.pubDate,
      price: b.price,
      coverUrl: b.coverUrl,
      ownership: u.ownership as Ownership,
      status: u.status as Status,
      format: u.format as Format,
      rating: u.rating as Rating,
      registeredAt: u.registeredAt,
    };
  })
  .sort((a, b) => rank(a.id) - rank(b.id));

export const TABS = [
  { id: "reading", label: "읽는 책" },
  { id: "own", label: "내 책" },
  { id: "borrowed", label: "빌린 책" },
  { id: "wish", label: "살 책" },
] as const;
export type TabId = (typeof TABS)[number]["id"];

/** 상태 필터 — 「내 책」 탭에만 있다 (읽는 책 = 읽는 중 · 대여중뿐, 빌린 책 = 대여중뿐, 살 책 = 상태 없음) */
export const OWN_FILTERS = [
  { id: "before", label: "읽기 전" },
  { id: "reading", label: "읽는 중" },
  { id: "done", label: "읽음" },
  { id: "read_not_owned", label: "없지만 읽음" },
] as const;
export type FilterId = (typeof OWN_FILTERS)[number]["id"];

/** 표시 규칙(PRD 4장): 읽는 책 = 내 책·읽는 중 + 빌린 책·대여중 / 빌린 책 = 대여중만 */
export function inTab(b: Book, tab: TabId) {
  if (tab === "reading") return (b.ownership === "own" && b.status === "reading") || (b.ownership === "borrowed" && b.status === "renting");
  if (tab === "borrowed") return b.ownership === "borrowed" && b.status === "renting";
  return b.ownership === tab;
}
export const booksIn = (tab: TabId, list: Book[] = BOOKS) => list.filter((b) => inTab(b, tab));
export const countOf = (tab: TabId, list: Book[] = BOOKS) => booksIn(tab, list).length;
export const applyFilter = (list: Book[], filter: FilterId | null) => (filter ? list.filter((b) => b.status === filter) : list);
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const wishTotal = (list: Book[] = BOOKS) => booksIn("wish", list).reduce((s, b) => s + b.price, 0);

export const STATUS_LABEL: Record<string, string> = {
  before: "읽기 전",
  reading: "읽는 중",
  done: "읽음",
  read_not_owned: "없지만 읽음",
  renting: "대여중",
  returned_read: "읽고 반납",
  returned_unread: "안 읽고 반납",
};
export const RATING_LABEL: Record<string, string> = { good: "좋아요", difficult: "어려워요", bad: "싫어요" };

/** 평가 칩이 관리 창에 나오는 상태 — 읽은 책(읽음 · 없지만 읽음 · 읽고 반납) 이거나 이미 평가한 책 */
export const canRate = (b: Pick<Book, "status" | "rating">) => b.status === "done" || b.status === "read_not_owned" || b.status === "returned_read" || !!b.rating;

/** 카드에 보이는 배지 — 읽기 전은 없음 · 종이책은 없음 · eBook 만 */
export function badgesOf(b: Book): string[] {
  const out: string[] = [];
  if (b.ownership !== "wish" && b.status && b.status !== "before") out.push(STATUS_LABEL[b.status]);
  if (b.format === "ebook") out.push("eBook");
  return out;
}

// ---------- 히스토리 (A안 다시 그림) — 등록 권수 · 정가 누적 · 날짜별 등록 책 (PRD 히스토리 범위) ----------
export type HistoryDay = { date: string; weekday: string; books: Book[]; price: number };
export type HistoryYear = { year: number; count: number; price: number; days: HistoryDay[] };
const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
export const weekdayOf = (date: string) => WEEK[new Date(`${date}T00:00:00`).getDay()];

/** 등록일 기준으로 연도 → 날짜 묶음 (최근이 위). 부분의 합 = 전체 (ui-detail I) */
export function historyOf(list: Book[]): { total: number; price: number; first: string; years: HistoryYear[] } {
  const byDay = new Map<string, Book[]>();
  [...list].sort((a, b) => (a.registeredAt < b.registeredAt ? 1 : -1)).forEach((b) => byDay.set(b.registeredAt, [...(byDay.get(b.registeredAt) ?? []), b]));
  const years = new Map<number, HistoryYear>();
  for (const [date, books] of byDay) {
    const y = Number(date.slice(0, 4));
    const price = books.reduce((s, b) => s + b.price, 0);
    const cur = years.get(y) ?? { year: y, count: 0, price: 0, days: [] };
    cur.count += books.length;
    cur.price += price;
    cur.days.push({ date, weekday: weekdayOf(date), books, price });
    years.set(y, cur);
  }
  const first = [...list].map((b) => b.registeredAt).sort()[0] ?? "";
  return { total: list.length, price: list.reduce((s, b) => s + b.price, 0), first, years: [...years.values()].sort((a, b) => b.year - a.year) };
}
