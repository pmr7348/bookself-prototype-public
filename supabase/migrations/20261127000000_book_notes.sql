-- 로드맵 2-2a 메모 (PRD 4장 「메모 규칙」 · 8장 데이터 · design-rules 1-15 · 사용자 결정 2026-11-26)
--  1) book_notes 표 — 책 한 권에 메모 여러 개 (kind = memo · 글 · 쪽수(선택) · 공개 여부 private 하나)
--  2) RLS — 자기 것만 · 읽기 전 책은 읽기만(쓰기 · 고치기 · 지우기 불가) · 사고 싶은 책으로 숨긴 메모 · 되돌리기 대기 중인 메모는 보이지 않는다
--  3) 사고 싶은 책으로 바꾸면 메모를 지우지 않고 숨겨 보관(hidden_at) · 다른 소유로 돌아오면 다시 보인다
--  4) 책을 지우면(안 읽고 반납 · 삭제) 메모는 곧바로 지우지 않고 보류(held_at)한다 — restore_book 이 되살리고, 되돌릴 수 없는 책 삭제는 앱이 purge_held_notes 로 바로 지운다
--  5) 이력: 메모 작성 · 수정 · 삭제를 종류와 시각만 남긴다 (글 내용은 이력에 넣지 않는다)
--  6) 측정 이벤트(문장 준비 중 누름 · 메모 입력 화면 열기) — memo_events (글 내용 없음)
--  7) 서버 대량 상한 — 책 한 권 메모 1,000개 · 계정 전체 10,000개
--
-- 적용 순서(배포 전 · 원격에는 아직 적용하지 않았다): 이 파일을 20261124000000_one_liner.sql 뒤에 적용한다. 앱 코드(dataReal)는 이 표 · 함수가 있어야 메모가 동작한다.
-- 기존 restore_book 은 같은 서명으로 create or replace 하므로 one_liner 마이그레이션이 먼저 적용돼 있어야 한다.

-- ───────────────────────── 1) 표 ─────────────────────────
create table if not exists public.book_notes (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  isbn13        text not null references public.books (isbn13),
  kind          text not null default 'memo',
  body          text not null,
  page          integer,
  -- 「문장」 저장(2-2b 준비 중)을 위한 자리 — 지금은 비어 있어야 한다
  quote_text    text,
  visibility    text not null default 'private',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- 사고 싶은 책으로 숨겨 보관한 시각(다른 소유로 돌아오면 null)
  hidden_at     timestamptz,
  -- 책을 지울 때 함께 내려가 되돌리기를 기다리는 시각(restore_book 이 null 로)
  held_at       timestamptz,
  constraint book_notes_kind_check check (kind in ('memo')),
  constraint book_notes_visibility_check check (visibility in ('private')),
  constraint book_notes_quote_empty check (quote_text is null),
  -- 화면 한도는 1,000자(글자 단위 · grapheme). 이모지는 코드 포인트가 여럿일 수 있어 DB 는 넉넉한 상한(4,000)만 둔다.
  constraint book_notes_body_shape check (body <> '' and body = btrim(body) and char_length(body) <= 4000),
  constraint book_notes_page_range check (page is null or (page >= 1 and page <= 99999))
);
create index if not exists book_notes_user_book on public.book_notes (user_id, isbn13, updated_at desc);
-- 메모 모아 보기(히스토리 「메모」 보기) — 내 메모 전체를 고친 시각 최근순 · 같은 시각은 id 로 이어 받는다(keyset). 숨김 · 보류는 RLS 가 빼므로 보이는 것만 담는다
create index if not exists book_notes_user_recent on public.book_notes (user_id, updated_at desc, id desc) where hidden_at is null and held_at is null;

create or replace function public.book_notes_touch()
returns trigger language plpgsql set search_path = public as $$
begin
  -- 복구(upsert · restore)가 원래 시각을 그대로 넣을 수 있게, 글 · 쪽수가 바뀔 때만 고친 시각을 갱신한다
  if tg_op = 'UPDATE' and (new.body is distinct from old.body or new.page is distinct from old.page) and new.updated_at = old.updated_at then
    new.updated_at := now();
  end if;
  return new;
end $$;
drop trigger if exists book_notes_touch on public.book_notes;
create trigger book_notes_touch before update on public.book_notes
  for each row execute function public.book_notes_touch();

-- ───────────────────────── 7) 대량 상한 ─────────────────────────
-- security definer: 숨긴 · 보류한 메모도 상한에 센다 (invoker 이면 RLS 읽기 정책 때문에 보이는 메모만 세어 상한이 느슨해진다)
create or replace function public.book_notes_cap()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.book_notes where user_id = new.user_id and isbn13 = new.isbn13) >= 1000 then
    raise exception 'memo_limit_per_book' using errcode = 'P0001';
  end if;
  if (select count(*) from public.book_notes where user_id = new.user_id) >= 10000 then
    raise exception 'memo_limit_per_user' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists book_notes_cap on public.book_notes;
create trigger book_notes_cap before insert on public.book_notes
  for each row execute function public.book_notes_cap();

-- ───────────────────────── 2) RLS ─────────────────────────
alter table public.book_notes enable row level security;

-- 메모를 쓸 수 있는 책: 내 책(읽는 중 · 읽음 · 없지만 읽음) · 빌린 책(대여중). 읽기 전은 지난 메모를 읽기만, 사고 싶은 책은 숨김
create or replace function public.can_write_note(p_isbn text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_books ub
    where ub.user_id = auth.uid() and ub.isbn13 = p_isbn
      and ((ub.ownership = 'own' and ub.status in ('reading', 'done', 'read_not_owned'))
        or (ub.ownership = 'borrowed' and ub.status = 'renting'))
  );
$$;

drop policy if exists "book_notes: 보이는 내 것 읽기" on public.book_notes;
create policy "book_notes: 보이는 내 것 읽기" on public.book_notes
  for select to authenticated using (user_id = auth.uid() and hidden_at is null and held_at is null);

drop policy if exists "book_notes: 쓸 수 있는 책에 쓰기" on public.book_notes;
create policy "book_notes: 쓸 수 있는 책에 쓰기" on public.book_notes
  for insert to authenticated with check (user_id = auth.uid() and hidden_at is null and held_at is null and public.can_write_note(isbn13));

drop policy if exists "book_notes: 쓸 수 있는 책에서 고치기" on public.book_notes;
create policy "book_notes: 쓸 수 있는 책에서 고치기" on public.book_notes
  for update to authenticated
  using (user_id = auth.uid() and hidden_at is null and held_at is null and public.can_write_note(isbn13))
  with check (user_id = auth.uid() and hidden_at is null and held_at is null and public.can_write_note(isbn13));

drop policy if exists "book_notes: 쓸 수 있는 책에서 지우기" on public.book_notes;
create policy "book_notes: 쓸 수 있는 책에서 지우기" on public.book_notes
  for delete to authenticated using (user_id = auth.uid() and hidden_at is null and held_at is null and public.can_write_note(isbn13));

-- ───────────────────────── 3) · 4) 책 기록이 바뀔 때 메모를 따라가게 ─────────────────────────
create or replace function public.book_notes_follow_book()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    -- 책이 지워졌다(안 읽고 반납 · 삭제) — 메모는 곧바로 지우지 않고 보류한다. 되돌리면 restore_book 이 되살린다
    -- (탈퇴로 사용자 행이 이미 없으면 건너뛴다 — 메모는 사용자 삭제 cascade 로 지워진다)
    if exists (select 1 from auth.users where id = old.user_id) then
      update public.book_notes set held_at = now() where user_id = old.user_id and isbn13 = old.isbn13 and held_at is null;
    end if;
    return old;
  end if;
  if new.ownership = 'wish' and old.ownership is distinct from 'wish' then
    -- 사고 싶은 책으로 바뀜 — 메모는 지우지 않고 숨겨 보관한다
    update public.book_notes set hidden_at = now() where user_id = new.user_id and isbn13 = new.isbn13 and hidden_at is null;
  elsif old.ownership = 'wish' and new.ownership <> 'wish' then
    -- 다시 소유로 돌아옴 — 숨긴 메모가 보인다
    update public.book_notes set hidden_at = null where user_id = new.user_id and isbn13 = new.isbn13 and hidden_at is not null;
  end if;
  return new;
end $$;
drop trigger if exists user_books_notes_follow on public.user_books;
create trigger user_books_notes_follow after update of ownership or delete on public.user_books
  for each row execute function public.book_notes_follow_book();

-- 책 삭제(되돌릴 수 없음) 뒤 · 오래 남은 보류분 정리 — 앱이 부른다 (p_isbn 이 null 이면 하루 지난 보류분 전부)
create or replace function public.purge_held_notes(p_isbn text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.book_notes
  where user_id = auth.uid() and held_at is not null
    and ((p_isbn is not null and isbn13 = p_isbn) or (p_isbn is null and held_at < now() - interval '1 day'));
end $$;
grant execute on function public.purge_held_notes(text) to authenticated;

-- ───────────────────────── 5) 이력 ─────────────────────────
alter table public.user_book_events drop constraint if exists user_book_events_kind_check;
alter table public.user_book_events
  add constraint user_book_events_kind_check
  check (kind in ('register', 'update', 'delete', 'return_unread', 'restore',
                  'one_liner_create', 'one_liner_update', 'one_liner_delete',
                  'memo_create', 'memo_update', 'memo_delete'));

-- 메모 이력: 종류와 시각만 (글 내용 없음). 보류 · 정리로 지워지는 것과 탈퇴 cascade 는 기록하지 않는다
create or replace function public.log_book_note_event()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into public.user_book_events (user_id, isbn13, kind) values (new.user_id, new.isbn13, 'memo_create');
    return new;
  elsif tg_op = 'UPDATE' then
    if new.body is distinct from old.body or new.page is distinct from old.page then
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
drop trigger if exists book_notes_log on public.book_notes;
create trigger book_notes_log after insert or update or delete on public.book_notes
  for each row execute function public.log_book_note_event();

-- ───────────────────────── 3) 되돌리기(restore_book)가 메모까지 ─────────────────────────
-- 보류(held_at)한 메모를 되살린다. 보류된 행은 RLS 고치기 정책(held_at is null)에 걸려 invoker 로는 0건이 되므로 definer 로 둔다.
-- 자기 메모만(auth.uid()) · 그 책이 내 서재에 다시 있을 때만 · 보류 해제만 한다(글 · 쪽수는 건드리지 않는다).
-- (되살린 책이 사고 싶은 책이면 hidden_at 은 그대로라 메모는 계속 숨은 채 보관된다)
create or replace function public.unhold_notes(p_isbn text)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.book_notes n set held_at = null
  where n.user_id = auth.uid() and n.isbn13 = p_isbn and n.held_at is not null
    and exists (select 1 from public.user_books ub where ub.user_id = auth.uid() and ub.isbn13 = p_isbn);
end $$;
revoke all on function public.unhold_notes(text) from public;
grant execute on function public.unhold_notes(text) to authenticated;

-- 서명은 one_liner 마이그레이션과 같다 — 같은 본문에 보류된 메모를 되살리는 호출 한 줄만 더한다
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
  -- 안 읽고 반납 · 삭제로 함께 내려갔던 메모(보류)를 되살린다 — 이 함수는 security invoker 라 RLS(고치기 정책의 held_at is null)에 막히므로
  -- 보류분만 되살리는 작은 security definer 함수(unhold_notes)로 분리해 부른다
  perform public.unhold_notes(p_isbn);
end $$;
grant execute on function public.restore_book(text, public.ownership, public.read_status, public.book_format, public.rating, boolean, timestamptz, text, timestamptz) to authenticated;

-- ───────────────────────── 6) 측정 이벤트 ─────────────────────────
-- 문장 「준비 중」 누름 · 메모 입력 화면 열기 — 글 내용 없이 종류와 시각만. 읽기 정책이 없어 앱에서는 못 읽는다(집계는 서버에서)
create table if not exists public.memo_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind        text not null check (kind in ('quote_coming_tap', 'edit_open')),
  created_at  timestamptz not null default now()
);
create index if not exists memo_events_kind on public.memo_events (kind, created_at desc);
alter table public.memo_events enable row level security;
drop policy if exists "memo_events: 내 것 넣기" on public.memo_events;
create policy "memo_events: 내 것 넣기" on public.memo_events
  for insert to authenticated with check (user_id = auth.uid());
