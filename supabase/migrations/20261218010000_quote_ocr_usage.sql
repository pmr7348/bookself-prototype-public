-- 문장 사진 읽기 월 사용량 — 하네스 밖 작업 (코디네이터 요청 · 2026-12-18)
-- 한 달(미국 태평양 시간 기준) 사진 장수만 센다. 사진 · 인식 글은 저장하지 않는다.
create table if not exists public.quote_ocr_usage (
  month_key text primary key,
  used int not null default 0,
  alerted_800 boolean not null default false,
  alerted_950 boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.quote_ocr_usage enable row level security;
-- 정책 없음: 서버 함수(서비스 권한)만 읽고 쓴다

-- 한도 안이면 1 올리고 새 값을 돌려준다. 한도를 넘으면 올리지 않고 limit_hit = true.
create or replace function public.quote_ocr_take(p_month text, p_limit int)
returns table(used int, limit_hit boolean, cross_800 boolean, cross_950 boolean)
language plpgsql security definer set search_path = public as $$
declare r public.quote_ocr_usage;
begin
  insert into public.quote_ocr_usage(month_key) values (p_month) on conflict do nothing;
  select * into r from public.quote_ocr_usage where month_key = p_month for update;
  if r.used >= p_limit then
    return query select r.used, true, false, false; return;
  end if;
  update public.quote_ocr_usage set used = used + 1, updated_at = now() where month_key = p_month returning * into r;
  cross_800 := false; cross_950 := false;
  if r.used >= 800 and not r.alerted_800 then
    update public.quote_ocr_usage set alerted_800 = true where month_key = p_month; cross_800 := true;
  end if;
  if r.used >= 950 and not r.alerted_950 then
    update public.quote_ocr_usage set alerted_950 = true where month_key = p_month; cross_950 := true;
  end if;
  return query select r.used, false, cross_800, cross_950;
end $$;
revoke all on function public.quote_ocr_take(text, int) from public, anon, authenticated;
