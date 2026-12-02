import { ApiError } from "./apiError";
import { invokeFunction, resetRealCache } from "./dataReal";
import { setDraftAccount } from "./memoDraft";
import { supabase } from "./supabase";
import type { AuthSession, Me } from "./types";

type ProfileRow = { nickname: string; avatar_url: string | null; provider: string; terms_agreed_at: string | null };

let cached: AuthSession | null = null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 앱을 그리기 전에 한 번 — 카카오에서 돌아온 주소(?code=)를 세션으로 바꾼다. 클라이언트는 이 주소를 보기 전에 만들어져 있어야 한다 */
export async function initAuth() {
  const sb = supabase();
  const url = new URL(location.href);
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  const failed = url.searchParams.has("error") || hash.has("error");
  if (failed) {
    // 취소 · 거부 · 공급자 오류 — 주소를 정리하고 로그인의 오류 상태로 알린다
    failureFromUrl = true;
    history.replaceState(null, "", "/login");
    return;
  }
  await sb.auth.getSession();
}
let failureFromUrl = false;
/** 로그인 오류에서 다시 시도 */
export const clearAuthFailure = () => {
  failureFromUrl = false;
};

async function readProfile(userId: string): Promise<ProfileRow> {
  // 가입 트리거가 프로필을 만드는 데 잠깐 걸릴 수 있다 — 짧게 다시 시도
  for (let i = 0; i < 5; i++) {
    const { data, error } = await supabase().from("profiles").select("nickname, avatar_url, provider, terms_agreed_at").eq("id", userId).maybeSingle();
    if (error) throw error;
    if (data) return data as ProfileRow;
    await wait(400);
  }
  throw new Error("profile not found");
}

export const authReal = {
  async session(): Promise<AuthSession> {
    // 다시 시도를 누를 때까지 유지한다 (개발 StrictMode 에서 확인이 두 번 불려도 오류가 사라지지 않게)
    if (failureFromUrl) throw new Error("oauth failed");
    if (cached) return cached;
    const { data, error } = await supabase().auth.getSession();
    if (error) throw error;
    if (!data.session) return { status: "signed-out", provider: null };
    setDraftAccount(data.session.user.id);
    const profile = await readProfile(data.session.user.id);
    const next: AuthSession = profile.terms_agreed_at ? { status: "signed-in", provider: "kakao" } : { status: "pending-terms", provider: "kakao" };
    cached = next;
    return next;
  },

  /** 카카오 인증 화면으로 나간다 — 돌아오면 initAuth 가 세션을 읽는다. 이메일은 요청하지 않는다 */
  async login(): Promise<AuthSession> {
    cached = null;
    failureFromUrl = false;
    const { error } = await supabase().auth.signInWithOAuth({ provider: "kakao", options: { redirectTo: location.origin, scopes: "profile_nickname profile_image" } });
    if (error) throw error;
    return new Promise<AuthSession>(() => {}); // 페이지가 이동한다
  },

  /** 약관 동의 완료 — 내 프로필의 동의 시각을 지금으로 */
  async signup(): Promise<void> {
    const { data, error } = await supabase().auth.getUser();
    if (error || !data.user) throw error ?? new Error("no user");
    const now = new Date().toISOString();
    const { error: upErr } = await supabase().from("profiles").update({ terms_agreed_at: now, privacy_agreed_at: now }).eq("id", data.user.id);
    if (upErr) throw upErr;
    cached = { status: "signed-in", provider: "kakao" };
  },

  async me(): Promise<Me> {
    const { data, error } = await supabase().auth.getSession();
    if (error) throw error;
    if (!data.session) throw new UnauthorizedError();
    const p = await readProfile(data.session.user.id);
    // 가입 트리거가 메타 키를 못 읽어 프로필 사진이 비었을 수 있다 — 세션의 카카오 메타 정보(avatar_url · picture)로 대신한다
    const meta = (data.session.user.user_metadata ?? {}) as Record<string, unknown>;
    const fromMeta = [meta.avatar_url, meta.picture].find((v): v is string => typeof v === "string" && v.length > 0) ?? null;
    return { name: p.nickname, avatarUrl: p.avatar_url || fromMeta, provider: "kakao" };
  },

  async logout(): Promise<void> {
    cached = null;
    resetRealCache();
    const { error } = await supabase().auth.signOut();
    if (error) throw error;
  },

  /** 회원탈퇴 — 서버 함수가 카카오 연결 끊기 + 계정 삭제(기록은 cascade). 성공하면 이 기기의 세션도 지운다. 실패하면 던진다(로그아웃하지 않음) */
  async withdraw(): Promise<void> {
    const res = await invokeFunction<{ ok?: boolean }>("delete-account");
    if (!res?.ok) throw new ApiError(500);
    cached = null;
    resetRealCache();
    // 계정이 이미 없으므로 서버 호출 없이 이 기기의 세션만 지운다
    await supabase().auth.signOut({ scope: "local" }).catch(() => {});
  },
};

export class UnauthorizedError extends Error {}
