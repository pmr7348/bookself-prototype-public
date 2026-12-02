// 의견 알림 — feedback 표에 새 의견이 저장되면 운영 채널(디스코드 · 슬랙 웹훅)로 알린다 (하네스 밖 작업 · 코디네이터 · 2026-11-19)
// 호출: DB 트리거(public.feedback_notify · pg_net)가 POST { id } 로 부른다.
// 배포: JWT 검사를 끈다 (supabase functions deploy feedback-notify --no-verify-jwt)
//   — 대신 「5분 안에 저장됐고 아직 알리지 않은 의견」만 한 번 알린다(notified_at 으로 선점). 밖에서 불러도 같은 의견을 두 번 알리거나 없는 내용을 보낼 수 없다.
// 보내는 내용: 의견 본문 · 보낸 시각만. 보낸 사람(user_id · 닉네임)은 보내지 않는다 — 원본은 대시보드 feedback 표에서 본다.
// 비밀값: FEEDBACK_WEBHOOK_URL (supabase secrets)
import { adminClient, env, json } from "../_shared/common.ts";

const FRESH_MS = 5 * 60_000;
const DISCORD_LIMIT = 2000;

function payloadFor(url: string, text: string) {
  if (new URL(url).hostname.endsWith("slack.com")) return { text };
  // 디스코드: 본문에 @everyone 등이 있어도 아무도 부르지 않는다
  const content = text.length > DISCORD_LIMIT ? `${text.slice(0, DISCORD_LIMIT - 1)}…` : text;
  return { content, allowed_mentions: { parse: [] } };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const { id } = await req.json().catch(() => ({})) as { id?: unknown };
  if (typeof id !== "number" || !Number.isInteger(id)) return json({ error: "bad_id" }, 400);

  const admin = adminClient();
  const since = new Date(Date.now() - FRESH_MS).toISOString();
  // 선점: 아직 안 알렸고 최근에 저장된 의견만 notified_at 을 채우며 가져온다
  const { data: row, error } = await admin.from("feedback")
    .update({ notified_at: new Date().toISOString() })
    .eq("id", id).is("notified_at", null).gte("created_at", since)
    .select("body, created_at").maybeSingle();
  if (error) return json({ error: "db" }, 500);
  if (!row) return json({ ok: true, skipped: true });

  const at = new Date(row.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });
  const text = `📮 Bookself 새 의견 · ${at}\n\n${row.body}`;
  const url = env("FEEDBACK_WEBHOOK_URL");
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payloadFor(url, text)),
  });
  if (!res.ok) {
    // 보내지 못했으면 선점을 풀어 다시 시도할 수 있게 둔다
    await admin.from("feedback").update({ notified_at: null }).eq("id", id);
    return json({ error: "webhook", status: res.status }, 502);
  }
  return json({ ok: true });
});
