// 카카오 연결 해제 웹훅 — 사용자가 카카오 쪽에서 직접 연결을 끊으면 우리 계정과 기록을 지운다 (PRD 8장)
// 카카오가 보내는 요청: GET 또는 POST · 파라미터 app_id · user_id · referrer_type
//   · 헤더 Authorization: KakaoAK {어드민 키} — 이 값으로 진짜 카카오 요청인지 확인한다
// 배포: JWT 검사를 끈다 (supabase functions deploy kakao-unlink-webhook --no-verify-jwt)
import { adminClient, env, json } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.headers.get("Authorization") !== `KakaoAK ${env("KAKAO_ADMIN_KEY")}`) {
    return json({ error: "unauthorized" }, 401);
  }

  const params = new URL(req.url).searchParams;
  if (req.method === "POST") {
    const ct = req.headers.get("Content-Type") ?? "";
    const text = await req.text();
    const body = ct.includes("json") ? new URLSearchParams(Object.entries(JSON.parse(text || "{}"))) : new URLSearchParams(text);
    body.forEach((v, k) => params.set(k, v));
  }
  const kakaoId = params.get("user_id");
  if (!kakaoId) return json({ error: "no_user_id" }, 400);

  const admin = adminClient();
  const { data: profile } = await admin.from("profiles").select("id")
    .eq("provider", "kakao").eq("provider_user_id", kakaoId).maybeSingle();
  // 이미 지워졌거나 없는 사용자여도 카카오에는 200 으로 답한다 (재전송 방지)
  if (profile?.id) await admin.auth.admin.deleteUser(profile.id);
  return json({ ok: true });
});
