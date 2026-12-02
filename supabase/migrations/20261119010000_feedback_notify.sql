-- 의견 알림 (하네스 밖 작업 · 코디네이터 · 2026-11-19)
-- 새 의견이 저장되면 서버 함수 feedback-notify 를 불러 운영 채널(디스코드 · 슬랙)로 알린다.
-- pg_net 은 비동기라 알림이 실패해도 의견 저장은 막지 않는다.

create extension if not exists pg_net with schema extensions;

-- 알린 시각 — 같은 의견을 두 번 알리지 않게 서버 함수가 선점한다
alter table public.feedback add column if not exists notified_at timestamptz;

create or replace function public.feedback_notify()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  perform net.http_post(
    url     := 'https://fijpkmdzzcghjghuhyjf.supabase.co/functions/v1/feedback-notify',
    body    := jsonb_build_object('id', new.id),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
end;
$$;

revoke all on function public.feedback_notify() from public, anon, authenticated;

drop trigger if exists feedback_notify on public.feedback;
create trigger feedback_notify
  after insert on public.feedback
  for each row execute function public.feedback_notify();
