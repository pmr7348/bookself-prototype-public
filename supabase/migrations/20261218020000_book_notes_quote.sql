-- 로드맵 2-2b 문장 수집 — book_notes 에 「문장」 종류를 연다 (design-rules 0-14 · 사용자 결정 2026-12-18)
--  1) kind 허용 목록을 ('memo','quote') 로 넓힌다
--  2) quote_text(문장) 규칙 — kind='quote' 이면 필수(앞뒤 공백 없음 · 1자 이상), kind='memo' 이면 반드시 null
--     화면 한도는 500자(글자 단위 · grapheme). 이모지는 코드 포인트가 여럿일 수 있어 DB 는 넉넉한 상한(2,000)만 둔다(body 와 같은 방식 · 앱이 500자를 지킨다)
--  3) 문장의 「내 생각」은 body 에 둔다(메모와 같은 칸) — 문장은 생각이 없을 수 있어 빈 글('')을 허용한다. 메모는 그대로 빈 글 불가
--     앱 ↔ DB: Memo.body = quote_text · Memo.thought = body(빈 글이면 null) — 모의(msw)와 같은 모양
--  4) 고친 시각 · 이력 트리거가 문장 글(quote_text) 변경도 센다 — 같은 함수를 create or replace
--  5) memo_month_counts — 문장도 세고, kind_filter(null · 'memo' · 'quote')로 종류를 거른다. 낱말은 문장 글(quote_text)에서도 찾는다
--  6) RLS — 정책이 kind 를 가리지 않으므로 그대로 쓰인다(자기 것만 · 쓸 수 있는 책 · 숨김 · 보류 제외)
--
-- 적용 순서(배포 전 · 운영 DB 에는 아직 적용하지 않았다): 20261203010000_memo_events_hint_kinds.sql 뒤에 적용한다.
-- 앱은 환경 변수 VITE_QUOTE_ENABLED=true 일 때만 문장 기능을 켠다 — 이 마이그레이션 · quote-ocr 함수 배포 뒤에 켠다.
-- 기존 행 영향 없음 — 모든 기존 행은 kind='memo' · quote_text null 이라 새 제약을 그대로 만족한다.

-- ───────────────────────── 1) · 2) 제약 ─────────────────────────
alter table public.book_notes drop constraint if exists book_notes_kind_check;
alter table public.book_notes add constraint book_notes_kind_check check (kind in ('memo', 'quote'));

alter table public.book_notes drop constraint if exists book_notes_quote_empty;
alter table public.book_notes drop constraint if exists book_notes_quote_shape;
alter table public.book_notes
  add constraint book_notes_quote_shape
  check (
    (kind = 'quote' and quote_text is not null and quote_text <> '' and quote_text = btrim(quote_text) and char_length(quote_text) <= 2000)
    or (kind = 'memo' and quote_text is null)
  );

-- ───────────────────────── 3) 내 생각(body) — 문장은 빈 글 허용 ─────────────────────────
alter table public.book_notes drop constraint if exists book_notes_body_shape;
alter table public.book_notes
  add constraint book_notes_body_shape
  check (body = btrim(body) and char_length(body) <= 4000 and (kind <> 'memo' or body <> ''));

-- ───────────────────────── 4) 고친 시각 · 이력 ─────────────────────────
create or replace function public.book_notes_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  -- 복구(upsert · restore)가 원래 시각을 그대로 넣을 수 있게, 글 · 문장 · 챕터 · 쪽수가 바뀔 때만 고친 시각을 갱신한다
  if tg_op = 'UPDATE'
     and (new.body is distinct from old.body or new.quote_text is distinct from old.quote_text
          or new.chapter is distinct from old.chapter or new.page is distinct from old.page)
     and new.updated_at = old.updated_at then
    new.updated_at := now();
  end if;
  return new;
end $$;

create or replace function public.log_book_note_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.user_book_events (user_id, isbn13, kind) values (new.user_id, new.isbn13, 'memo_create');
    return new;
  elsif tg_op = 'UPDATE' then
    if new.body is distinct from old.body or new.quote_text is distinct from old.quote_text
       or new.chapter is distinct from old.chapter or new.page is distinct from old.page then
      insert into public.user_book_events (user_id, isbn13, kind) values (new.user_id, new.isbn13, 'memo_update');
    end if;
    return new;
  else
    if old.held_at is null and exists (select 1 from auth.users where id = old.user_id) then
      insert into public.user_book_events (user_id, isbn13, kind) values (old.user_id, old.isbn13, 'memo_delete');
    end if;
    return old;
  end if;
end $$;

-- ───────────────────────── 5) 달 목록 ─────────────────────────
-- 인자가 하나 늘어(kind_filter) 서명이 바뀐다 — 옛 서명을 지우고 새로 만든다(둘이 남으면 호출이 모호해진다).
-- security invoker — book_notes 의 RLS(본인 것만 · 숨김 · 보류 제외)가 그대로 걸린다.
drop function if exists public.memo_month_counts(text, text[], jsonb);
create or replace function public.memo_month_counts(
  tz text default 'Asia/Seoul',
  terms text[] default '{}',
  term_isbns jsonb default '[]'::jsonb,
  kind_filter text default null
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
  where (kind_filter is null or b.kind = kind_filter)
    and not exists (
      select 1
      from generate_subscripts(coalesce(terms, '{}'::text[]), 1) as i
      where not (
        b.body ilike '%' || replace(replace(replace(terms[i], '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or coalesce(b.quote_text, '') ilike '%' || replace(replace(replace(terms[i], '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or coalesce(b.chapter, '') ilike '%' || replace(replace(replace(terms[i], '\', '\\'), '%', '\%'), '_', '\_') || '%'
        or b.isbn13 in (select jsonb_array_elements_text(coalesce(term_isbns -> (i - 1), '[]'::jsonb)))
      )
    )
  group by 1
  order by 1 desc;
$$;

revoke all on function public.memo_month_counts(text, text[], jsonb, text) from public;
grant execute on function public.memo_month_counts(text, text[], jsonb, text) to authenticated;
