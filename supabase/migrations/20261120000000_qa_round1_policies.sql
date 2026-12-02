-- QA 1회차 정책 반영 (2026-11-20 · 사용자 결정 「제안대로」 · PRD 4장 「QA 1회차 정책 결정」)
-- 하네스 밖 작업 — 코디네이터가 확인한 뒤 적용한다(대시보드 SQL Editor 에 붙여 넣고 Run 또는 `supabase db push`). 앱 배포보다 먼저 적용한다.
--
--  1) PQ-08 상태 변경 이력의 종류를 더 구분한다: 안 읽고 반납(return_unread) · 되돌리기(restore)
--  2) PQ-13 일괄 되돌리기는 묶음 번호로만 · 이미 되돌린 묶음이면 아무것도 하지 않는다 · 한 번의 호출(트랜잭션)로 원자 처리
--  3) PQ-19 첫 등록을 되돌려 서재가 0권이 되고 남은 이력이 그 묶음뿐이면 이력도 비워 「첫 책 스캔」 안내로 돌아가게 한다

-- ───────────────────────── 1) 이력 종류 ─────────────────────────
alter table public.user_book_events drop constraint if exists user_book_events_kind_check;
alter table public.user_book_events
  add constraint user_book_events_kind_check
  check (kind in ('register', 'update', 'delete', 'return_unread', 'restore'));

-- 이력 트리거: 아래 함수들이 같은 트랜잭션에서 app.event_kind 를 정해 두면 그 종류로 남긴다(정하지 않으면 전과 같다)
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

-- 안 읽고 반납 = 기록 삭제(이력 종류 return_unread)
create or replace function public.return_book_unread(p_isbn text)
returns void language plpgsql set search_path = public as $$
begin
  perform set_config('app.event_kind', 'return_unread', true);
  delete from public.user_books where user_id = auth.uid() and isbn13 = p_isbn;
end $$;

-- 되돌리기 = 같은 값으로 다시 넣기(이미 있으면 값만 되돌린다 · 이력 종류 restore · 등록일은 넘겨준 값)
create or replace function public.restore_book(
  p_isbn text,
  p_ownership public.ownership,
  p_status public.read_status,
  p_format public.book_format,
  p_rating public.rating,
  p_borrow_returned boolean,
  p_registered_at timestamptz
)
returns void language plpgsql set search_path = public as $$
begin
  perform set_config('app.event_kind', 'restore', true);
  insert into public.user_books (user_id, isbn13, ownership, status, format, rating, borrow_returned, registered_at)
  values (auth.uid(), p_isbn, p_ownership, p_status, p_format, p_rating, coalesce(p_borrow_returned, false), coalesce(p_registered_at, now()))
  on conflict (user_id, isbn13) do update
    set ownership = excluded.ownership,
        status = excluded.status,
        format = excluded.format,
        rating = excluded.rating,
        borrow_returned = excluded.borrow_returned,
        registered_at = excluded.registered_at;
end $$;

-- ───────────────────────── 2) 일괄 되돌리기 (묶음 번호) ─────────────────────────
-- 이 묶음 하나만 · 한 번만. 없거나 남의 묶음이거나 이미 되돌린 묶음이면 아무것도 하지 않고 0 을 돌려준다.
-- 처리: 묶음의 기록 삭제 → 되돌림 표시 → 스캔한 차례 그대로 등록 대기로 돌려보냄 (한 트랜잭션)
create or replace function public.bulk_undo(p_batch uuid)
returns integer language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  b record;
  isbns text[];
  n integer := 0;
begin
  if me is null then
    raise exception 'unauthorized' using errcode = '28000';
  end if;

  select * into b from public.bulk_batches where id = p_batch and user_id = me for update;
  if not found or b.undone_at is not null then
    return 0;
  end if;

  select coalesce(array_agg(isbn13 order by registered_at), '{}') into isbns
  from public.user_books where batch_id = p_batch and user_id = me;

  delete from public.user_books where batch_id = p_batch and user_id = me;
  get diagnostics n = row_count;

  update public.bulk_batches set undone_at = now() where id = p_batch;

  -- 스캔한 차례가 남도록 1ms 씩 어긋나게 대기로 돌려보낸다
  insert into public.register_queue (user_id, isbn13, added_at)
  select me, x.isbn, clock_timestamp() + (x.ord * interval '1 millisecond')
  from unnest(isbns) with ordinality as x(isbn, ord)
  on conflict (user_id, isbn13) do nothing;

  -- PQ-19: 서재가 0권이고 남은 이력이 되돌린 묶음의 책뿐이면 이력을 비워 「첫 책 스캔」으로 돌아간다
  if not exists (select 1 from public.user_books where user_id = me)
     and not exists (select 1 from public.user_book_events where user_id = me and not (isbn13 = any (isbns))) then
    delete from public.user_book_events where user_id = me;
  end if;

  return n;
end $$;

revoke all on function public.bulk_undo(uuid) from public;
grant execute on function public.bulk_undo(uuid) to authenticated;
grant execute on function public.return_book_unread(text) to authenticated;
grant execute on function public.restore_book(text, public.ownership, public.read_status, public.book_format, public.rating, boolean, timestamptz) to authenticated;
