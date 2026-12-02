// Bookself 가짜 목 데이터 — 모든 책 · 저자 · 출판사 · ISBN 은 지어낸 것
import fs from "node:fs";
const isbn = (body12) => { const d = body12.split("").map(Number); const s = d.reduce((a, n, i) => a + n * (i % 2 ? 3 : 1), 0); return body12 + ((10 - (s % 10)) % 10); };
let n = 0; const mk = () => isbn("979119" + String(4210000 + (n++) * 137).padStart(6, "0"));
const B = (o) => ({ isbn13: mk(), coverUrl: o.cover === null ? null : `/mock/covers/${o.cover}.png`, sourceLink: "#", ...o, cover: undefined });
const books = [
  B({ cover: "night-library", title: "밤의 도서관", author: "서윤하", publisher: "달빛문고", pubDate: "2023.10", price: 16800 }),
  B({ cover: "slow-walk", title: "느리게 걷는 법", author: "한도윤", publisher: "초록길", pubDate: "2024.04", price: 15000 }),
  B({ cover: "sea-kitchen", title: "바다가 보이는 부엌", author: "이수아", publisher: "파도출판", pubDate: "2022.07", price: 14500 }),
  B({ cover: "tiny-habits", title: "작은 습관의 과학", author: "정민재", publisher: "매일북스", pubDate: "2021.11", price: 17500 }),
  B({ cover: "summer-end", title: "여름의 끝에서", author: "윤채원", publisher: "노을사", pubDate: "2024.08", price: 13800 }),
  B({ cover: "forest-sentences", title: "숲의 문장들", author: "김하람", publisher: "나무와책", pubDate: "2020.05", price: 14000 }),
  B({ cover: null, title: "도시의 새벽", author: "박지훈", publisher: "골목출판", pubDate: "2019.03", price: 12000 }),
  B({ cover: "mind-map", title: "마음의 지도", author: "최은서", publisher: "온기", pubDate: "2023.02", price: 16000 }),
  B({ cover: "quiet-time", title: "고요한 시간에 대하여: 바쁜 하루 속에서 나를 지키는 마흔 가지 방법", author: "오세린", publisher: "쉼표", pubDate: "2022.12", price: 18500 }),
  B({ cover: "old-star", title: "오래된 별의 노래", author: "노유진", publisher: "은하시선", pubDate: "2018.09", price: 10000 }),
  B({ cover: "money-flow", title: "돈의 흐름을 읽는 법", author: "강태오", publisher: "숫자와사람", pubDate: "2025.01", price: 18800 }),
  B({ cover: "space-child", title: "우주를 여행하는 아이", author: "문소희", publisher: "별빛어린이", pubDate: "2024.11", price: 15000 }),
  B({ cover: "thought-garden", title: "생각의 정원", author: "배준서", publisher: "뜰", pubDate: "2023.06", price: 22000 }),
];
const by = Object.fromEntries(books.map((b) => [b.title.split(":")[0], b.isbn13]));
const ub = (t, ownership, status, extra = {}) => ({ isbn13: by[t], ownership, status, format: ownership === "wish" ? null : "paper", rating: null, ...extra });
const userBooks = [
  ub("밤의 도서관", "own", "reading", { registeredAt: "2025-10-02" }),
  ub("느리게 걷는 법", "own", "reading", { format: "ebook", registeredAt: "2025-09-21" }),
  ub("바다가 보이는 부엌", "own", "reading", { rating: "good", registeredAt: "2025-08-14" }),
  ub("작은 습관의 과학", "borrowed", "renting", { registeredAt: "2025-10-28" }),
  ub("여름의 끝에서", "borrowed", "renting", { registeredAt: "2025-10-05" }),
  ub("숲의 문장들", "own", "before", { registeredAt: "2025-07-30" }),
  ub("도시의 새벽", "own", "before", { registeredAt: "2024-12-22" }),
  ub("마음의 지도", "own", "done", { rating: "good", registeredAt: "2024-12-08" }),
  ub("고요한 시간에 대하여", "own", "done", { rating: "difficult", registeredAt: "2024-03-17" }),
  ub("오래된 별의 노래", "own", "read_not_owned", { rating: "good", registeredAt: "2023-05-02" }),
  ub("돈의 흐름을 읽는 법", "wish", null, { registeredAt: "2025-11-01" }),
  ub("우주를 여행하는 아이", "wish", null, { registeredAt: "2025-10-19" }),
  ub("생각의 정원", "wish", null, { registeredAt: "2025-09-03" }),
];
const out = {
  $note: "가짜 목 데이터 — 책 · 저자 · 출판사 · ISBN · 표지는 모두 지어낸 것 (표지: design/assets/2d-claude/src/covers · 클로드 제작). 표시 규칙 테스트용 경우 포함: 흰 표지(느리게 걷는 법) · 긴 제목(고요한 시간에 대하여…) · 표지 없음(도시의 새벽) · 어두운 표지(밤의 도서관 · 오래된 별의 노래) · eBook · 평가 3종 · 없지만 읽음 · 대여중 · 살 책 3권 정가 합계 55,800원",
  books, userBooks,
};
fs.writeFileSync("C:/Users/user/Downloads/book/design/assets/mock-data/books.json", JSON.stringify(out, null, 2));
console.log(books.length, "books ·", userBooks.length, "userBooks · wish total", userBooks.filter(u => u.ownership === "wish").reduce((a, u) => a + books.find(b => b.isbn13 === u.isbn13).price, 0));
