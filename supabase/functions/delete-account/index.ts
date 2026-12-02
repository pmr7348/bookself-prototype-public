// 회원탈퇴 — 카카오 연결 끊기 + Supabase 사용자 삭제 (내 기록은 외래 키 cascade 로 함께 지워짐)
// 요청: POST (본문 없음) · 로그인 사용자 본인만
// 응답: 200 { ok: true } · 카카오 연결 끊기가 실패해도 계정 삭제는 진행하고 kakaoUnlinked: false 로 알린다
import { adminClient, cors, env, json, requireUser } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  const user = await requireUser(req);
  if (!user) return json({ error: "unauthorized" }, 401);

  const admin = adminClient();
  const { data: profile } = await admin.from("profiles").select("provider_user_id").eq("id", user.id).maybeSingle();

  let kakaoUnlinked = false;
  const kakaoId = profile?.provider_user_id;
  if (kakaoId) {
    try {
      const res = await fetch("https://kapi.kakao.com/v1/user/unlink", {
        method: "POST",
        headers: {
          Authorization: `KakaoAK ${env("KAKAO_ADMIN_KEY")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ target_id_type: "user_id", target_id: String(kakaoId) }),
      });
      kakaoUnlinked = res.ok;
    } catch { /* 계정 삭제는 계속한다 */ }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return json({ error: "delete_failed" }, 500);
  return json({ ok: true, kakaoUnlinked });
});
