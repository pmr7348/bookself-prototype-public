-- 로드맵 2-1 한 줄 평 (PRD 4장 「한 줄 평 규칙」 · 8장 데이터 · 사용자 결정 2026-11-23 · 2026-11-24)
--  1) user_books 에 한 줄 평 · 공개 여부 · 고친 시각을 더한다 (공개 여부는 이번에 private 하나만)
--  2) 이력: 한 줄 평 작성 · 수정 · 삭제를 종류와 시각만 남긴다 (글 내용은 이력에 넣지 않는다)
--  3) 되돌리기(restore_book)가 한 줄 평까지 되살린다 (안 읽고 반납 · 일괄 되돌리기 뒤 복구)

-- ───────────────────────── 1) 열 ─────────────────────────
alter table public.user_books
  add column if not exists one_liner text,
  add column if not exists one_liner_visibility text not null default 'private',
  add column if not exists one_liner_updated_at timestamptz;

alter table public.user_books drop constraint if exists user_books_one_liner_visibility_check;
alter table public.user_books
  add constraint user_books_one_liner_visibility_check check (one_liner_visibility in ('private'));

-- 글 규칙: 비어 있으면 null · 줄바꿈 없음 · 앞뒤 공백 없음 · 길이 상한
-- 화면 한도는 50자(글자 단위 · grapheme). 이모지는 코드 포인트가 여럿일 수 있어 DB 는 넉넉한 상한(200)만 둔다.
alter table public.user_books drop constraint if exists user_books_one_liner_shape;
alter table public.user_books
  add constraint user_books_one_liner_shape check (
    one_liner is null or (
      one_liner <> ''
      and one_liner = btrim(one_liner)
      and position(E'\n' in one_liner) = 0
      and position(E'\r' in one_liner) = 0
      and char_length(one_liner) <= 200
    )
  );

-- 사고 싶은 책은 한 줄 평이 없다 (형식 · 평가와 같은 규칙 · PQ-04)
alter table public.user_books drop constraint if exists user_books_wish_has_no_detail;
alter table public.user_books
  add constraint user_books_wish_has_no_detail check (
    ownership <> 'wish' or (format is null and rating is null and one_liner is null)
  );

-- ───────────────────────── 2) 이력 ─────────────────────────
alter table public.user_book_events drop constraint if exists user_book_events_kind_check;
alter table public.user_book_events
  add constraint user_book_events_kind_check
  check (kind in ('register', 'update', 'delete', 'return_unread', 'restore',
                  'one_liner_create', 'one_liner_update', 'one_liner_delete'));

create or replace function public.log_user_book_event()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  forced text := nullif(current_setting('app.event_kind', true), '');
begin
  if tg_op = 'INSERT' then
    insert into user_book_events (user_id, isbn13, to_ownership, to_status, kind)
    values (new.user_id, new.isbn13, new.ownership, new.status, coalesce(forced, 'register'));
    return new;
  elsif tg_op = 'UPDATE' then
    if new.ownership is distinct from old.ownership or new.status is distinct from old.status then
      insert into user_book_events (user_id, isbn13, from_ownership, from_status, to_ownership, to_status, kind)
      values (new.user_id, new.isbn13, old.ownership, old.status, new.ownership, new.status, coalesce(forced, 'update'));
    end if;
    -- 한 줄 평: 종류와 시각만 (글 내용은 남기지 않는다 · 되돌리기 중에는 restore 로 이미 남았으므로 건너뜀)
    if new.one_liner is distinct from old.one_liner and forced is distinct from 'restore' then
      insert into user_book_events (user_id, isbn13, to_ownership, to_status, kind)
      values (new.user_id, new.isbn13, new.ownership, new.status,
              case when old.one_liner is null then 'one_liner_create'
                   when new.one_liner is null then 'one_liner_delete'
                   else 'one_liner_update' end);
    end if;
    return new;
  else
    -- 탈퇴로 지워지는 중이면(사용자 행이 이미 없음) 기록하지 않는다 — 남기면 외래 키 오류로 탈퇴가 실패한다
    if exists (select 1 from auth.users where id = old.user_id) then
      insert into user_book_events (user_id, isbn13, from_ownership, from_status, kind)
      values (old.user_id, old.isbn13, old.ownership, old.status, coalesce(forced, 'delete'));
    end if;
    return old;
  end if;
end $$;

-- 한 줄 평 글이 바뀌면 고친 시각을 채운다 (앱이 보내지 않아도 맞게)
create or replace function public.touch_one_liner()
returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.one_liner is not null and new.one_liner_updated_at is null then
      new.one_liner_updated_at := now();
    end if;
  elsif new.one_liner is distinct from old.one_liner
        and coalesce(nullif(current_setting('app.event_kind', true), ''), '') <> 'restore' then
    new.one_liner_updated_at := case when new.one_liner is null then null else now() end;
  end if;
  return new;
end $$;

drop trigger if exists user_books_touch_one_liner on public.user_books;
create trigger user_books_touch_one_liner before insert or update on public.user_books
  for each row execute function public.touch_one_liner();

-- ───────────────────────── 3) 되돌리기가 한 줄 평까지 ─────────────────────────
drop function if exists public.restore_book(text, public.ownership, public.read_status, public.book_format, public.rating, boolean, timestamptz);

create or replace function public.restore_book(
  p_isbn text,
  p_ownership public.ownership,
  p_status public.read_status,
  p_format public.book_format,
  p_rating public.rating,
  p_borrow_returned boolean,
  p_registered_at timestamptz,
  p_one_liner text default null,
  p_one_liner_updated_at timestamptz default null
)
returns void language plpgsql set search_path = public as $$
begin
  perform set_config('app.event_kind', 'restore', true);
  insert into public.user_books (user_id, isbn13, ownership, status, format, rating, borrow_returned, registered_at,
                                 one_liner, one_liner_updated_at)
  values (auth.uid(), p_isbn, p_ownership, p_status, p_format, p_rating, coalesce(p_borrow_returned, false),
          coalesce(p_registered_at, now()), p_one_liner, p_one_liner_updated_at)
  on conflict (user_id, isbn13) do update
    set ownership = excluded.ownership,
        status = excluded.status,
        format = excluded.format,
        rating = excluded.rating,
        borrow_returned = excluded.borrow_returned,
        registered_at = excluded.registered_at,
        one_liner = excluded.one_liner,
        one_liner_updated_at = excluded.one_liner_updated_at;
end $$;

grant execute on function public.restore_book(text, public.ownership, public.read_status, public.book_format, public.rating, boolean, timestamptz, text, timestamptz) to authenticated;
