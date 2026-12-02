import { t } from "./content";
import { hasCurrentMemo } from "./memo";
import type { Book, FilterId, Ownership, Rating, ShelfCounts, Status, TabId } from "./types";

const STATUS_KEY: Record<Exclude<Status, null>, string> = {
  before: "before",
  reading: "reading",
  done: "done",
  read_not_owned: "readNotOwned",
  renting: "renting",
  returned_read: "returnedRead",
  returned_unread: "returnedUnread",
};

export const statusLabel = (s: Exclude<Status, null>) => t(`common.status.${STATUS_KEY[s]}`);
export const ownershipLabel = (o: Ownership) => t(`common.ownership.${o}`);
export const ratingLabel = (r: Exclude<Rating, null>) => t(`common.rating.${r}`);
export const pastRatingLine = (r: Exclude<Rating, null>) => t("common.rating.past-label", { rating: ratingLabel(r) });
export const pastRatingTag = (r: Exclude<Rating, null>) => t("common.rating.past-tag", { rating: ratingLabel(r) });
export const pastRatingAria = (r: Exclude<Rating, null>) => t("common.rating.past-aria", { rating: ratingLabel(r) });
export const tabLabel = (tab: TabId) => (tab === "reading" ? t("common.ownership.reading-tab") : ownershipLabel(tab));
export const priceLabel = (n: number) => t("common.format.price", { price: n.toLocaleString("ko-KR") });
export const countLabel = (n: number) => t("common.format.count", { count: n });

/** 카드에 보이는 배지 — 읽기 전 · 종이책은 없음, eBook 만 */
export function badgesOf(b: Book): string[] {
  const out: string[] = [];
  if (b.ownership && b.ownership !== "wish" && b.status && b.status !== "before") out.push(statusLabel(b.status));
  if (b.format === "ebook") out.push(t("screens.books.default.ebook-badge"));
  return out;
}

/** 평가 선택 칸이 책 관리 창에 나오는 때 — 현재 독서 상태가 읽음 · 없지만 읽음일 때만 (PQ-05 · 평가 값 유무와 상관없음) */
export const canRate = (b: Pick<Book, "status">) => b.status === "done" || b.status === "read_not_owned";

/** 남은 평가를 지난 기록으로 보이는 때 — 내 책 · 읽는 중 · 읽기 전 + 저장된 평가 (책 관리 창 past-rating-line · 목록 카드 past-rating-tag). 빌린 책 · 살 책은 없다 (PQ-03 · PQ-05) */
export const hasPastRating = (b: Pick<Book, "ownership" | "status" | "rating">) => b.ownership === "own" && (b.status === "reading" || b.status === "before") && !!b.rating;

/** 책 관리 창 평가 자리 — choose 선택 칸 / past 지난 평가 줄 / none 없음 */
export const ratePhaseOf = (b: Pick<Book, "ownership" | "status" | "rating">): "choose" | "past" | "none" => (b.ownership !== "own" ? "none" : canRate(b) ? "choose" : hasPastRating(b) ? "past" : "none");

/** 한 줄 평 글자 수 한도 — 글자(grapheme) 단위 (design-rules 1-13 A · 사용자 결정 2026-11-24 한도 50) */
export const ONE_LINER_MAX = 50;
const SEGMENTER = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ko", { granularity: "grapheme" }) : null;
/** 글자(grapheme) 목록 — 이모지 · 합친 글자를 1자로 센다 */
export const graphemesOf = (s: string): string[] => (SEGMENTER ? [...SEGMENTER.segment(s)].map((x) => x.segment) : [...s]);
export const sliceGraphemes = (s: string, max: number) => graphemesOf(s).slice(0, max).join("");
/** 줄바꿈 → 공백 하나 (붙여 넣기 · 끌어다 놓기) */
export const flattenLines = (s: string) => s.replace(/[\r\n]+/g, " ");
/** 저장하는 한 줄 평 — 줄바꿈을 공백으로 · 앞뒤 공백을 지우고 · 비면 null (없음) */
export const normalizeOneLiner = (s: string | null | undefined): string | null => {
  const v = flattenLines(s ?? "").trim();
  return v ? v : null;
};
/** 지금 쓸 수 있는 한 줄 평 — 내 책 · 읽음 / 없지만 읽음일 때만 (카드 표시 · 검색 글 줄 · 창의 칸 값) */
/** 「기록 있음」 — 지금 쓸 수 있는 한 줄 평이나 메모가 있는 책 (카드의 기록 표시와 같은 기준 · 지난 · 숨긴 것은 세지 않는다 · design-rules 1-15 H · 1-16 I) */
export const hasRecord = (b: Pick<Book, "ownership" | "status" | "oneLiner" | "memoCount">): boolean => !!currentOneLiner(b) || hasCurrentMemo(b);
/** 독서 상태 칩 하나가 그 책을 보이는가 — 상태가 같을 때 */
export const matchesFilter = (b: Book, f: FilterId): boolean => b.status === f;
/** 상태 칩 + 「기록」 토글이 함께 걸린 목록에 그 책이 보이는가 — 두 조건은 기준이 달라 AND (design-rules 1-16 I) */
export const matchesView = (b: Book, f: FilterId | null, record: boolean): boolean => (!f || matchesFilter(b, f)) && (!record || hasRecord(b));

export const currentOneLiner = (b: Pick<Book, "ownership" | "status" | "oneLiner">): string | null => (b.ownership === "own" && canRate(b) ? normalizeOneLiner(b.oneLiner) : null);
/** 지난 한 줄 평 — 내 책 · 읽는 중 · 읽기 전에 남은 글 (고칠 수 없음 · 목록 표시 없음). 빌린 책 · 살 책은 숨긴 값이라 보이지 않는다 */
export const pastOneLiner = (b: Pick<Book, "ownership" | "status" | "oneLiner">): string | null => (b.ownership === "own" && (b.status === "reading" || b.status === "before") ? normalizeOneLiner(b.oneLiner) : null);

/** 목록 카드가 지금 평가(아이콘 + 글자)를 보이는 때 — 평가가 있고 지난 기록도 아니고 빌린 책(대여중)도 아닐 때 */
export const showsCurrentRating = (b: Pick<Book, "ownership" | "status" | "rating">) => !!b.rating && !hasPastRating(b) && b.ownership !== "borrowed" && b.ownership !== "wish";

/** 히스토리 「소장 책 정가 합계」에 더하는 책 — 내 책(실물)만. 살 책 · 빌린 책 · 없지만 읽음(실물 없음)은 뺀다 (PQ-11) */
export const countsInShelfPrice = (b: Pick<Book, "ownership" | "status">) => b.ownership === "own" && b.status !== "read_not_owned";
export const shelfPriceOf = (books: Pick<Book, "ownership" | "status" | "price">[]) => books.filter(countsInShelfPrice).reduce((sum, b) => sum + b.price, 0);

/** 형식 · 독서 상태 조합 규칙(PRD 4장 · PQ-02) — 「없지만 읽음」은 종이책만 기록한다. eBook 이면 「읽음」으로 기록 */
export const isEbookReadNotOwnedConflict = (b: Pick<Book, "status" | "format">) => b.status === "read_not_owned" && b.format === "ebook";

/** 표시 규칙(PRD 4장): 읽는 책 = 내 책·읽는 중 + 빌린 책·대여중 / 빌린 책 = 대여중만 */
export function inTab(b: Pick<Book, "ownership" | "status">, tab: TabId) {
  if (tab === "reading") return (b.ownership === "own" && b.status === "reading") || (b.ownership === "borrowed" && b.status === "renting");
  if (tab === "borrowed") return b.ownership === "borrowed" && b.status === "renting";
  return b.ownership === tab;
}

/** 지금 읽는 중 목록의 순서 — 내 책 · 읽는 중 먼저, 그다음 빌린 책 · 대여중(같은 묶음 안은 받은 순서 그대로 = 최근 갱신 순) · 구분선 · 소제목 없음 (design-rules 0-1e) */
export const orderReading = <T extends Pick<Book, "ownership">>(books: T[]): T[] => [...books.filter((b) => b.ownership === "own"), ...books.filter((b) => b.ownership !== "own")];

/** 마이 요약 권수 — books 각 탭 머리 권수와 같은 함수(inTab)로 센다. 모의(msw) · 실제(Supabase) 둘 다 이 함수를 쓴다 */
export function shelfCountsOf(books: Pick<Book, "ownership" | "status">[]): ShelfCounts {
  const n = (tab: TabId) => books.filter((b) => inTab(b, tab)).length;
  return { own: n("own"), borrowed: n("borrowed"), wish: n("wish"), reading: n("reading"), total: books.length };
}

/** 예스24 ISBN 검색 주소 — 상품 링크가 아직 없는 책의 구매 링크 (PRD 4장 · 구매 링크 예스24 통일) */
const yes24SearchUrl = (isbn: string) => `https://www.yes24.com/Product/Search?domain=ALL&query=${isbn}`;

/** 살 책 구매 링크 — 예스24 상품 페이지 우선, 없으면 예스24 ISBN 검색 (design-rules 7-2) */
export const buyLinkOf = (b: Pick<Book, "id" | "yes24Link">): { href: string; dest: "yes24" | "yes24-search" } => (b.yes24Link ? { href: b.yes24Link, dest: "yes24" } : { href: yes24SearchUrl(b.id), dest: "yes24-search" });

/** 책 관리 창 출처 한 줄의 모양 — 예스24 링크 > 카카오 링크 > 링크 없는 글자(저장된 출처 이름) (design-rules 1-3e) */
export function sourceLineOf(b: Pick<Book, "source" | "link" | "yes24Link">): { variant: "yes24" | "kakao" | "plain"; href?: string; sourceName: string } {
  const sourceName = b.source === "yes24" ? t("common.provider.yes24") : t("common.provider.kakao");
  if (b.yes24Link) return { variant: "yes24", href: b.yes24Link, sourceName };
  if (b.link && /^https?:\/\//.test(b.link)) return { variant: "kakao", href: b.link, sourceName };
  return { variant: "plain", sourceName };
}
