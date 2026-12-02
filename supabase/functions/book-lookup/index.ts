// 바코드(ISBN) → 책 한 권. 조회 순서: Bookself DB → 카카오 책 검색 → 예스24 itemDetail(ISBN13) → DB 저장 (PRD 4장 · 2026-11-19)
// 요청: POST { "isbn": "9788954682152", "fillYes24"?: true }  (ISBN-10 도 받는다 · fillYes24 = DB 에 있는 책의 예스24 상품 링크가 비었으면 한 번 채운다)
// 응답: 200 { book, source: "db" | "kakao" | "yes24" } · 404 { error: "not_found" } · 400 { error: "bad_isbn" } · 502 { error: "upstream_failed" }
// 404(not_found)는 조회한 모든 곳이 정상 응답했는데 어디에도 없을 때만이다 — 한 곳이라도 실패했고 어디서도 못 찾았으면 502(앱은 「다시 시도」를 보인다).
// 한 곳이 실패해도 다른 곳에서 찾았으면 찾은 것으로 돌려준다.
import { adminClient, cors, json, kakaoSearch, requireUser, saveBooks, toBookRow, toIsbn13, yes24ByIsbn, yes24ToBookRow } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (!(await requireUser(req))) return json({ error: "unauthorized" }, 401);

  let isbnRaw = "";
  let fillYes24 = false;
  try {
    const body = await req.json();
    isbnRaw = String(body.isbn ?? "");
    fillYes24 = body.fillYes24 === true;
  } catch { /* 아래에서 거른다 */ }
  const isbn13 = toIsbn13(isbnRaw);
  if (!isbn13) return json({ error: "bad_isbn" }, 400);

  const admin = adminClient();
  const { data: hit } = await admin.from("books").select("*").eq("isbn13", isbn13).maybeSingle();
  if (hit) {
    // 예스24 링크 채우기 (2026-11-22 사용자 결정) — 예스24 연동 전에 저장된 책은 상품 링크가 없다.
    // 앱이 그 책의 관리 창을 열 때만 fillYes24 로 한 권씩 부른다(일괄로 채우지 않음 — 예스24 약관 6조 3항: 대량 DB 구축 금지).
    // 상품 링크 한 칸만 채운다. 다른 값(표지 · 정가 · 출처)은 바꾸지 않는다. 실패하거나 없으면 그대로 돌려준다.
    if (fillYes24 && !hit.yes24_link) {
      try {
        const item = await yes24ByIsbn(isbn13);
        const row = item ? yes24ToBookRow(item) : null;
        const link = row?.isbn13 === isbn13 ? row.yes24_link : null;
        if (link) {
          const { data: updated } = await admin.from("books").update({ yes24_link: link }).eq("isbn13", isbn13).is("yes24_link", null).select("*").maybeSingle();
          return json({ book: updated ?? { ...hit, yes24_link: link }, source: "db", yes24Filled: true });
        }
      } catch { /* 채우지 못해도 책은 돌려준다 */ }
    }
    return json({ book: hit, source: "db" });
  }

  let failed = false;

  // 2) 카카오 책 검색
  try {
    const { documents } = await kakaoSearch(isbn13, "isbn", 1, 5);
    const row = documents.map(toBookRow).find((r) => r?.isbn13 === isbn13) ?? null;
    if (row) {
      const [saved] = await saveBooks(admin, [row]);
      return json({ book: saved, source: "kakao" });
    }
  } catch {
    failed = true;
  }

  // 3) 예스24 상품 상세(ISBN13) — 못 찾음(404 · GOODS_002)은 정상 응답, 한도(429) · 서버 오류 · 키 없음은 실패
  try {
    const item = await yes24ByIsbn(isbn13);
    const row = item ? yes24ToBookRow(item) : null;
    if (row && row.isbn13 === isbn13) {
      const [saved] = await saveBooks(admin, [row]);
      return json({ book: saved, source: "yes24" });
    }
  } catch {
    failed = true;
  }

  return failed ? json({ error: "upstream_failed" }, 502) : json({ error: "not_found" }, 404);
});
