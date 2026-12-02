// 서버 함수 공통 — 하네스 밖 작업(코디네이터 · 2026-11-17)
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

export function env(name: string): string {
  const v = Deno.env.get(name);
  if (!v) throw new Error(`missing env ${name}`);
  return v;
}

/** 관리자 권한 클라이언트 — books 쓰기 · 사용자 삭제에만 쓴다 */
export function adminClient(): SupabaseClient {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });
}

/** 요청한 사용자 권한 클라이언트 — RLS 가 그대로 걸린다 */
export function userClient(req: Request): SupabaseClient {
  return createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), {
    auth: { persistSession: false },
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
}

export async function requireUser(req: Request) {
  const { data, error } = await userClient(req).auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

// ───────── ISBN ─────────
export function toIsbn13(raw: string): string | null {
  const s = raw.replace(/[^0-9Xx]/g, "").toUpperCase();
  if (/^97[89]\d{10}$/.test(s)) return checksum13(s.slice(0, 12)) === s[12] ? s : null;
  if (/^\d{9}[\dX]$/.test(s)) {
    const base = "978" + s.slice(0, 9);
    return base + checksum13(base);
  }
  return null;
}
function checksum13(d12: string): string {
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(d12[i]) * (i % 2 === 0 ? 1 : 3);
  return String((10 - (sum % 10)) % 10);
}

// ───────── 카카오 책 검색 ─────────
export type KakaoDoc = {
  title: string; contents: string; url: string; isbn: string; datetime: string;
  authors: string[]; publisher: string; translators: string[]; price: number; sale_price: number;
  thumbnail: string; status: string;
};

export type BookRow = {
  isbn13: string; title: string; author: string; publisher: string; pub_date: string;
  price: number; cover_url: string | null; link: string; source: string;
  /** 예스24 상품 상세 주소 — 있으면 앱의 출처 줄 · 구매 링크가 이 주소로 간다 */
  yes24_link: string | null;
};

export async function kakaoSearch(query: string, target: "isbn" | "title" | null, page = 1, size = 20) {
  const u = new URL("https://dapi.kakao.com/v3/search/book");
  u.searchParams.set("query", query);
  if (target) u.searchParams.set("target", target);
  u.searchParams.set("page", String(page));
  u.searchParams.set("size", String(size));
  const res = await fetch(u, { headers: { Authorization: `KakaoAK ${env("KAKAO_REST_API_KEY")}` } });
  if (!res.ok) throw new Error(`kakao ${res.status}`);
  const body = await res.json() as { documents: KakaoDoc[]; meta: { is_end: boolean; pageable_count: number } };
  return body;
}

/** 카카오 썸네일(120×174)은 작다 — fname 에 담긴 원본 이미지 주소가 있으면 그걸 쓴다 */
export function coverFrom(thumbnail: string): string | null {
  if (!thumbnail) return null;
  try {
    const fname = new URL(thumbnail).searchParams.get("fname");
    if (fname) return decodeURIComponent(fname).replace(/^http:\/\//, "https://");
  } catch { /* 그대로 쓴다 */ }
  return thumbnail.replace(/^http:\/\//, "https://");
}

export function toBookRow(d: KakaoDoc): BookRow | null {
  const isbn13 = d.isbn.split(/\s+/).map(toIsbn13).find((x): x is string => !!x && x.length === 13) ?? null;
  if (!isbn13) return null;
  const dt = d.datetime ? new Date(d.datetime) : null;
  const pub = dt && !isNaN(dt.getTime())
    ? `${dt.getUTCFullYear()}.${String(dt.getUTCMonth() + 1).padStart(2, "0")}` : "";
  return {
    isbn13,
    title: d.title.trim(),
    author: d.authors.join(", "),
    publisher: d.publisher ?? "",
    pub_date: pub,
    price: Math.max(0, d.price ?? 0),
    cover_url: coverFrom(d.thumbnail),
    link: d.url ?? "",
    source: "kakao",
    yes24_link: null,
  };
}

// ───────── 예스24 도서 API (2026-11-19 · 서버에서만 부른다 — 키는 브라우저로 보내지 않는다) ─────────
export type Yes24Item = {
  itemId?: number | string; title?: string; author?: string; publisher?: string; isbn13?: string;
  shopPrice?: number; salePrice?: number; publishDate?: string; cover?: string; link?: string;
};

/** 예스24 호출 실패(한도 · 서버 오류 · 키 없음 · 네트워크) — 「없음」과 구별한다. 없음(SEARCH_001 · GOODS_002 · 404)은 빈 결과로 돌려준다 */
export class UpstreamError extends Error {}

const YES24_NOT_FOUND = new Set(["SEARCH_001", "GOODS_002"]);

async function yes24Get(path: string, params: Record<string, string>): Promise<Yes24Item[]> {
  const key = Deno.env.get("YES24_API_KEY");
  if (!key) throw new UpstreamError("yes24 key missing");
  const u = new URL(`https://apis.yes24.com/v1/goods/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  let res: Response;
  try {
    res = await fetch(u, { headers: { "X-Api-Key": key } });
  } catch {
    throw new UpstreamError("yes24 network");
  }
  let body: { success?: boolean; data?: { items?: Yes24Item[] }; error?: { code?: string }; code?: string } | null = null;
  try { body = await res.json(); } catch { /* 본문이 없을 수 있다 */ }
  const code = body?.error?.code ?? body?.code ?? "";
  if (res.status === 404 || YES24_NOT_FOUND.has(code)) return [];
  if (!res.ok || body?.success === false) throw new UpstreamError(`yes24 ${res.status} ${code}`);
  return body?.data?.items ?? [];
}

/** 예스24 제목 · 키워드 검색 (pageSize 최대 100) */
export const yes24Search = (query: string, pageSize = 20) => yes24Get("itemList", { query, pageSize: String(Math.min(100, Math.max(1, pageSize))) });
/** 예스24 ISBN13 상세 조회 — 못 찾으면 null(실패는 UpstreamError) */
export async function yes24ByIsbn(isbn13: string): Promise<Yes24Item | null> {
  const items = await yes24Get("itemDetail", { searchType: "ISBN13", query: isbn13 });
  return items.find((i) => toIsbn13(String(i.isbn13 ?? "")) === isbn13) ?? items[0] ?? null;
}

/** 예스24 한 건 → books 행. 표지 · 정가 · 상품 링크는 예스24 값 */
export function yes24ToBookRow(i: Yes24Item): BookRow | null {
  const isbn13 = toIsbn13(String(i.isbn13 ?? ""));
  if (!isbn13) return null;
  const digits = String(i.publishDate ?? "").replace(/\D/g, "");
  const pub = digits.length >= 6 ? `${digits.slice(0, 4)}.${digits.slice(4, 6)}` : "";
  const link = typeof i.link === "string" && /^https?:\/\//.test(i.link) ? i.link : (i.itemId ? `https://www.yes24.com/Product/Goods/${i.itemId}` : null);
  const cover = i.cover ? String(i.cover).replace(/^http:\/\//, "https://") : null;
  return {
    isbn13,
    title: String(i.title ?? "").trim(),
    author: String(i.author ?? "").trim(),
    publisher: String(i.publisher ?? "").trim(),
    pub_date: pub,
    price: Math.max(0, Number(i.shopPrice ?? 0) || 0),
    cover_url: cover,
    link: "",
    source: "yes24",
    yes24_link: link,
  };
}

/** 같은 ISBN13 을 한 권으로 합친다 — 표지 · 정가 · 상품 링크는 예스24 우선, 나머지 빈 값은 카카오로 채운다 */
export function mergeRows(kakao: BookRow[], yes24: BookRow[]): BookRow[] {
  const out = new Map<string, BookRow>();
  for (const k of kakao) out.set(k.isbn13, k);
  for (const y of yes24) {
    const k = out.get(y.isbn13);
    out.set(y.isbn13, k ? {
      ...k,
      title: k.title || y.title,
      author: k.author || y.author,
      publisher: k.publisher || y.publisher,
      pub_date: k.pub_date || y.pub_date,
      price: y.price || k.price,
      cover_url: y.cover_url ?? k.cover_url,
      link: k.link,
      source: "yes24",
      yes24_link: y.yes24_link,
    } : y);
  }
  return [...out.values()];
}

/**
 * books 에 쌓는다 — 새 책은 넣고, 이미 있는 책은 수동 보정을 지키되 예스24 링크가 비어 있으면 예스24 값(링크 · 표지 · 정가)만 채운다.
 * 반환: 저장된 행(DB 기준)
 */
export async function saveBooks(admin: SupabaseClient, rows: BookRow[]): Promise<BookRow[]> {
  if (!rows.length) return [];
  const { data: have } = await admin.from("books").select("*").in("isbn13", rows.map((r) => r.isbn13));
  const byIsbn = new Map<string, BookRow>((have ?? []).map((h: BookRow) => [h.isbn13, h]));
  const fresh = rows.filter((r) => !byIsbn.has(r.isbn13));
  if (fresh.length) await admin.from("books").upsert(fresh, { onConflict: "isbn13", ignoreDuplicates: true });
  for (const r of rows) {
    const cur = byIsbn.get(r.isbn13);
    if (cur && !cur.yes24_link && r.yes24_link) {
      const patch = { yes24_link: r.yes24_link, cover_url: r.cover_url ?? cur.cover_url, price: r.price || cur.price };
      await admin.from("books").update(patch).eq("isbn13", r.isbn13);
      byIsbn.set(r.isbn13, { ...cur, ...patch });
    }
  }
  return rows.map((r) => byIsbn.get(r.isbn13) ?? r);
}
