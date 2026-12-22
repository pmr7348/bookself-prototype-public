// 문장 사진 읽기 — Google Cloud Vision 글자 인식 (하네스 밖 작업 · 코디네이터 요청 · 2026-12-18)
// 비밀값(supabase secrets): GOOGLE_VISION_API_KEY · QUOTE_OCR_WEBHOOK_URL(디스코드 알림)
// 호출: { action: "usage" } (JSON) → { limitReached } · 그 밖에는 본문이 사진(image/jpeg)
// 월 한도 1,000장: 800 · 950 장째에 알림, 1,000장이면 429. 다시 읽기도 한 장으로 센다. 사진 · 인식 글은 저장하지 않는다.
import { adminClient, env, json, requireUser } from "../_shared/common.ts";

const LIMIT = 1000;
const MAX_BYTES = 6 * 1024 * 1024;

// Vision 무료 구간은 미국 태평양 시간 달력 월 기준
function monthKey(): string {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit" }).format(new Date());
  return p.slice(0, 7);
}

async function notify(text: string) {
  const url = Deno.env.get("QUOTE_OCR_WEBHOOK_URL");
  if (!url) return;
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text, allowed_mentions: { parse: [] } }),
  }).catch(() => {});
}

function toBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

type Vertex = { x?: number; y?: number };
type Para = { boundingBox?: { vertices?: Vertex[] }; text: string; confidence?: number };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return json({ ok: true });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const user = await requireUser(req);
  if (!user) return json({ error: "unauthorized" }, 401);
  const admin = adminClient();
  const month = monthKey();
  const ctype = req.headers.get("Content-Type") ?? "";

  if (ctype.includes("application/json")) {
    const body = await req.json().catch(() => ({})) as { action?: string };
    if (body.action !== "usage") return json({ error: "bad_request" }, 400);
    const { data } = await admin.from("quote_ocr_usage").select("used").eq("month_key", month).maybeSingle();
    return json({ limitReached: (data?.used ?? 0) >= LIMIT });
  }

  const buf = await req.arrayBuffer();
  if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) return json({ error: "bad_image" }, 400);

  // 보내기 전에 한 장을 센다 — 인식에 실패해도, 다시 읽기여도 한 장
  const { data: take, error } = await admin.rpc("quote_ocr_take", { p_month: month, p_limit: LIMIT });
  if (error || !take?.[0]) return json({ error: "db" }, 500);
  const t = take[0] as { used: number; limit_hit: boolean; cross_800: boolean; cross_950: boolean };
  if (t.limit_hit) return json({ error: "limit_reached" }, 429);
  if (t.cross_800) await notify(`Bookself 문장 사진 읽기 800장 도달 (${month}) · 한도 ${LIMIT}장`);
  if (t.cross_950) await notify(`Bookself 문장 사진 읽기 950장 도달 (${month}) · 한도 ${LIMIT}장 — 곧 막힙니다`);

  const res = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${encodeURIComponent(env("GOOGLE_VISION_API_KEY"))}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      requests: [{
        image: { content: toBase64(buf) },
        features: [{ type: "DOCUMENT_TEXT_DETECTION" }],
        imageContext: { languageHints: ["ko", "en"] },
      }],
    }),
  });
  if (!res.ok) return json({ error: "vision" }, 502);
  const out = await res.json() as { responses?: Array<{ fullTextAnnotation?: { pages?: Array<{ height?: number; blocks?: Array<{ paragraphs?: Array<{ boundingBox?: { vertices?: Vertex[] }; confidence?: number; words?: Array<{ symbols?: Array<{ text: string; property?: { detectedBreak?: { type?: string } } }> }> }> }> }> } }> };
  const page = out.responses?.[0]?.fullTextAnnotation?.pages?.[0];
  const H = page?.height || 1;
  const paras: Para[] = [];
  for (const b of page?.blocks ?? []) for (const p of b.paragraphs ?? []) {
    let text = "";
    for (const w of p.words ?? []) for (const s of w.symbols ?? []) {
      text += s.text;
      const br = s.property?.detectedBreak?.type;
      if (br === "SPACE" || br === "EOL_SURE_SPACE") text += " ";
    }
    text = text.trim();
    if (text) paras.push({ boundingBox: p.boundingBox, text, confidence: p.confidence });
  }
  // 줄 = 문단 안을 줄바꿈 단위로 나눌 수 없으므로 문단을 한 줄 항목으로 돌려준다 (사진 위 위치는 0~1 비율)
  // confidence = Vision 이 매긴 문단 인식 확신도(0~1 · 없으면 1) — 앱이 흐리게 읽힌 조각을 목록 아래로 내릴 때 쓴다 (quote-r4 · 2026-12-21)
  const lines = paras.map((p, i) => {
    const ys = (p.boundingBox?.vertices ?? []).map((v) => v.y ?? 0);
    const top = ys.length ? Math.min(...ys) : 0;
    const bottom = ys.length ? Math.max(...ys) : 0;
    return { id: `l${i + 1}`, text: p.text, top: top / H, height: Math.max(0, bottom - top) / H, confidence: Math.round((p.confidence ?? 1) * 100) / 100 };
  }).sort((a, b) => a.top - b.top);
  return json({ lines });
});
