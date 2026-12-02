import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** 실제 모드에서만 부른다. 주소 · 공개 키는 .env.local 의 VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY */
export function supabase(): SupabaseClient {
  if (!client) {
    const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
    if (!url || !key) throw new Error("Supabase 환경 변수가 없습니다 (VITE_SUPABASE_URL · VITE_SUPABASE_ANON_KEY)");
    client = createClient(url, key, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true, autoRefreshToken: true } });
  }
  return client;
}
