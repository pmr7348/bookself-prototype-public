// 외부(카카오 · 예스24) 제목 검색 (PRD 핵심 과업 1 · flows F1 · 예스24 연동 2026-11-19)
// 요청: POST { "query": "불편한", "page": 1 }
// 응답: 200 { books: BookRow[], partial: boolean, isEnd }
//   books   = 카카오(title) + 예스24(itemList) 결과를 ISBN13 으로 합친 목록 — 표지 · 정가 · 상품 링크는 예스24 우선. 도서 정보는 공유 DB 에 쌓는다.
//   partial = 한 곳은 실패했으나 다른 곳에서 찾은 결과 (앱은 결과를 보이고 「다시 시도」 안내 줄을 띄운다)
//   502 { error: "upstream_failed" } = 한 곳이라도 실패했고 아무 데서도 못 찾았음 (결과 없음을 「없다」로 단정하지 않는다)
//   두 곳 모두 정상 응답했는데 결과가 없으면 200 { books: [], partial: false } (정상 응답의 빈 결과)
// 「서재에 있는 책」은 앱이 내 서재(user_books ⨝ books)를 직접 검색한다 — 이 함수는 외부 결과만 준다. 서재와 합치기(ISBN13)도 앱이 한다.
import { adminClient, cors, json, kakaoSearch, mergeRows, requireUser, saveBooks, toBookRow, yes24Search, yes24ToBookRow, type BookRow } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await requireUser(req))) return json({ error: "unauthorized" }, 401);

  let query = "", page = 1;
  try {
    const b = await req.json();
    query = String(b.query ?? "").trim();
    page = Math.min(50, Math.max(1, Number(b.page ?? 1) || 1));
  } catch { /* 아래에서 거른다 */ }
  if (!query) return json({ error: "empty_query" }, 400);

  const [kakao, yes24] = await Promise.allSettled([
    kakaoSearch(query, "title", page, 20),
    yes24Search(query, 20),
  ]);

  const kakaoRows: BookRow[] = kakao.status === "fulfilled" ? kakao.value.documents.map(toBookRow).filter((r): r is BookRow => !!r) : [];
  const yes24Rows: BookRow[] = yes24.status === "fulfilled" ? yes24.value.map(yes24ToBookRow).filter((r): r is BookRow => !!r) : [];
  const failedCount = Number(kakao.status === "rejected") + Number(yes24.status === "rejected");

  const merged = mergeRows(kakaoRows, yes24Rows);
  if (merged.length === 0 && failedCount > 0) return json({ error: "upstream_failed" }, 502);

  // 도서 정보는 공유 DB 에 쌓는다 (이미 있으면 수동 보정을 지키고 예스24 링크만 채운다)
  const books = await saveBooks(adminClient(), merged);

  return json({
    books,
    partial: failedCount > 0,
    isEnd: kakao.status === "fulfilled" ? kakao.value.meta.is_end : true,
  });
});
