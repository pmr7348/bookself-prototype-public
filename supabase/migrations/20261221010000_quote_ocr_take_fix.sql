-- quote_ocr_take 수정 — 하네스 밖 작업 (코디네이터 · 2026-12-21)
-- 원인: 돌려주는 칸 이름(used)과 표의 칸 이름(used)이 겹쳐 `set used = used + 1` 이 「모호한 칸」 오류(42702)로 실패했다.
--       → 사진 요청이 모두 500 으로 끝나고, 같은 트랜잭션이 되돌려져 사용량도 0 으로 남았다 (운영 첫 시험 2026-12-21).
-- 수정: `#variable_conflict use_column` — 함수 안 SQL 문에서 겹치는 이름은 표의 칸으로 읽는다.
--       돌려주는 값은 레코드 r 과 대입(:=)으로만 채우므로 영향이 없다. 동작 · 한도 · 알림 기준은 그대로다.
create or replace function public.quote_ocr_take(p_month text, p_limit int)
returns table(used int, limit_hit boolean, cross_800 boolean, cross_950 boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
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
