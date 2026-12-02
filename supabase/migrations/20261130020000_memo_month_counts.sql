-- 메모 「달 목록」 — 달별 메모 개수를 서버에서 바로 센다 (사용자 결정 2026-11-30 · 오래 · 많이 쓴 경우).
-- 이유: 앱이 메모의 쓴 시각을 전부 받아 세던 방식은 API 한 번에 최대 1,000줄 한도에 걸려
--       메모가 1,000개를 넘으면 오래된 달이 빠지고 개수가 줄어든다 · 오래 쓸수록 느려진다.
-- 보안: security invoker — book_notes 의 RLS(본인 것만 · 숨김 hidden_at · 보류 held_at 제외)가 그대로 걸린다.
-- 검색 결과 안 달 목록도 같은 함수로: 낱말마다 (본문 OR 챕터 OR 그 낱말이 제목에 든 책) · 낱말끼리 AND —
--   앱의 searchFilter 와 같은 규칙. 제목 → isbn13 목록은 앱이 낱말 순서대로 넘긴다(term_isbns[i]).
-- 기존 표 · 행은 바꾸지 않는다(함수 추가만).
create or replace function public.memo_month_counts(
  tz text default 'Asia/Seoul',
  terms text[] default '{}',
  term_isbns jsonb default '[]'::jsonb
)
returns table (ym text, n bigint)
language sql
stable
security invoker
set search_path = public
as $$
  with zone as (
    select case when exists (select 1 from pg_timezone_names z where z.name = tz) then tz else 'Asia/Seoul' end as name
  )
  select to_char(b.created_at at time zone (select name from zone), 'YYYY-MM') as ym,
         count(*)::bigint as n
  from public.book_notes b
  where b.kind = 'memo'
    and not exists (
      select 1
      from generate_subscripts(coalesce(terms, '{}'::text[]), 1) as i
      where not (
        b.body ilike '%' || replace(replace(replace(terms[i], '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or coalesce(b.chapter, '') ilike '%' || replace(replace(replace(terms[i], '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or b.isbn13 in (select jsonb_array_elements_text(coalesce(term_isbns -> (i - 1), '[]'::jsonb)))
      )
    )
  group by 1
  order by 1 desc;
$$;

revoke all on function public.memo_month_counts(text, text[], jsonb) from public;
grant execute on function public.memo_month_counts(text, text[], jsonb) to authenticated;
